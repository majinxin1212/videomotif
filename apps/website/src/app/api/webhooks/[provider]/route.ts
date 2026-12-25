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

  try {
    const normalizedEvent = await adapter.verifyAndParseWebhook(
      rawBody,
      request.headers,
    );

    const result = await applyPaymentWebhookEvent(normalizedEvent);

    if (
      result.updated &&
      result.orderId &&
      normalizedEvent.kind !== "ignored"
    ) {
      const kind = normalizedEvent.kind;
      const orderId = result.orderId;
      after(() =>
        notifyPaymentWebhook({
          kind,
          provider: adapter.id,
          orderId,
          paymentId: result.paymentId,
          amountCents: normalizedEvent.amountCents,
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
    const message =
      err instanceof Error ? err.message : "Webhook verification failed";
    console.error(`[webhooks/${provider}] error:`, message);
    const isVerificationError =
      /signature|invalid|missing|expired|timestamp|malformed/i.test(message);
    return NextResponse.json(
      { ok: false, error: message },
      { status: isVerificationError ? 400 : 500 },
    );
  }
}
