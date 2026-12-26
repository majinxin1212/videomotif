import { paymentDatabase } from "@/lib/payments/database";
import type { NormalizedWebhookEvent } from "@/lib/payments/types";
import { NextResponse, after } from "next/server";
import { processPaymentHook } from "@/lib/payments/inbox";
import { getPaymentAdapter } from "@/lib/payments/registry";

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
    const result = await processPaymentHook(
      paymentDatabase(),
      adapter,
      normalizedEvent,
    );
    if ("notify" in result && typeof result.notify === "function")
      after(result.notify);
    return NextResponse.json({
      ok: true,
      received: true,
      message: "success",
      provider: adapter.id,
      eventType: normalizedEvent.rawEventType,
      updated: result.updated,
      reason: result.reason,
    });
  } catch {
    console.error(
      `[webhooks/${provider}] fulfillment deferred`,
      normalizedEvent.rawEventType,
    );
    return NextResponse.json(
      { ok: false, error: "Payment processing failed." },
      { status: 503, headers: { "Retry-After": "5" } },
    );
  }
}
