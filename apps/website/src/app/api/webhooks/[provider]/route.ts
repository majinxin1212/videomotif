import type { NormalizedWebhookEvent } from "@/lib/payments/types";
import { NextResponse, after } from "next/server";
import { applyPaymentWebhookEvent } from "@/lib/payments/fulfill";
import { getPaymentAdapter } from "@/lib/payments/registry";
import { notifyPaymentWebhook } from "@/lib/notifications/webhook";

/**
 * Unified multi-provider webhook receiver:
 * - /api/webhooks/waffo  -> Waffo Pancake (active)
 * - /api/webhooks/creem  -> Creem (when adapter registered)
 * - /api/webhooks/stripe -> Stripe (when adapter registered)
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  const adapter = getPaymentAdapter(provider);

  if (!adapter) {
    return NextResponse.json(
      { ok: false, error: `Unsupported payment provider: ${provider}` },
      { status: 404 },
    );
  }

  const rawBody = await request.text();
  if (!rawBody) {
    return NextResponse.json(
      { ok: false, error: "Empty webhook payload." },
      { status: 400 },
    );
  }

  let normalizedEvent: NormalizedWebhookEvent;
  try {
    normalizedEvent = await adapter.verifyAndParseWebhook(
      rawBody,
      request.headers,
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid payment event." },
      { status: 400 },
    );
  }

  try {
    // Load cumulative refunds and the authoritative price instead of adding
    // webhook deltas. Delayed deliveries and polling use the same transaction.
    if (
      normalizedEvent.kind === "payment.succeeded" ||
      normalizedEvent.kind === "payment.refunded"
    ) {
      if (!normalizedEvent.orderId || !normalizedEvent.providerOrderId)
        throw new Error("Missing payment identity");
      const snapshot = await adapter.lookupPayment(
        normalizedEvent.orderId,
        normalizedEvent.providerOrderId,
      );
      if (
        !snapshot ||
        (normalizedEvent.providerPaymentId &&
          normalizedEvent.providerPaymentId !== snapshot.providerPaymentId) ||
        (normalizedEvent.kind === "payment.refunded" && !snapshot.refundedCents)
      ) {
        throw new Error("Payment snapshot not yet available");
      }
      normalizedEvent = {
        ...snapshot,
        rawEventType: normalizedEvent.rawEventType,
      };
    }
    const result = await applyPaymentWebhookEvent(normalizedEvent);

    if (
      result.updated &&
      result.orderId &&
      normalizedEvent.kind !== "ignored" &&
      normalizedEvent.kind !== "payment.case"
    ) {
      const kind = normalizedEvent.kind;
      const orderId = result.orderId;
      after(() =>
        notifyPaymentWebhook({
          kind,
          provider: adapter.id,
          orderId,
          paymentId: result.paymentId,
          amountCents:
            normalizedEvent.refundedCents || normalizedEvent.amountCents,
          currency: normalizedEvent.currency,
          rawEventType: normalizedEvent.rawEventType,
        }),
      );
    }

    return NextResponse.json({
      ok: true,
      received: true,
      message: "success",
      provider: adapter.id,
      eventType: normalizedEvent.rawEventType,
      updated: result.updated,
      reason: result.reason,
    });
  } catch (err) {
    console.error(`[webhooks/${provider}] fulfillment failed`, err);
    return NextResponse.json(
      { ok: false, error: "Payment processing failed." },
      { status: 500 },
    );
  }
}
