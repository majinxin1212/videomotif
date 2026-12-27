import { notifyPaidOrder } from "@/lib/notifications/paid-order";
import { notifyPaymentWebhook } from "@/lib/notifications/webhook";
import { paymentDatabase, type PaymentDatabase } from "./database";
import { getPaymentAdapter } from "./registry";
import type { NormalizedWebhookEvent, PaymentProviderAdapter } from "./types";
import type { FulfillmentResult } from "./fulfill";

type HookResult = FulfillmentResult & { notify?: () => Promise<void> };

export async function processPaymentHook(
  db: PaymentDatabase,
  adapter: PaymentProviderAdapter,
  incoming: NormalizedWebhookEvent,
): Promise<HookResult> {
  if (incoming.mode !== adapter.mode || incoming.provider !== adapter.id)
    throw new Error("Webhook environment mismatch");
  const { data: job, error } = await db.rpc("claim_payment_hook", {
    evt: incoming,
  });
  if (error || !job) throw new Error("Webhook storage unavailable");
  if (job.state === "done") return { updated: false, reason: "duplicate" };
  if (job.state !== "processing") throw new Error("Webhook deferred");
  return finishClaimedHook(db, adapter, job);
}

export async function finishClaimedHook(
  db: PaymentDatabase,
  adapter: PaymentProviderAdapter,
  job: { event: NormalizedWebhookEvent; attempt: number },
): Promise<HookResult> {
  const incoming = job.event;
  if (incoming.mode !== adapter.mode || incoming.provider !== adapter.id)
    throw new Error("Claim environment mismatch");
  // Always process the first verified envelope, even on provider retries.
  let event: NormalizedWebhookEvent = job.event;
  let stage = "fulfillment";
  let result: FulfillmentResult;
  try {
    if (
      event.kind === "payment.succeeded" ||
      event.kind === "payment.refunded"
    ) {
      stage = "lookup";
      if (!event.orderId || !event.providerOrderId)
        throw new Error("Missing order");
      const snapshot = await adapter.lookupPayment(
        event.orderId,
        event.providerOrderId,
      );
      if (
        !snapshot ||
        (event.providerPaymentId &&
          event.providerPaymentId !== snapshot.providerPaymentId) ||
        (event.kind === "payment.refunded" && !snapshot.refundedCents)
      )
        throw new Error("Snapshot unavailable");
      event = {
        ...snapshot,
        eventId: event.eventId,
        rawEventType: event.rawEventType,
      };
    }
    stage = "fulfillment";
    const reply = await db.rpc("finish_payment_hook", {
      evt: event,
      claim: job.attempt,
    });
    if (reply.error || typeof reply.data?.updated !== "boolean")
      throw new Error("Fulfillment unavailable");
    result = reply.data;
  } catch (error) {
    // A lost response after commit cannot undo a completed job.
    await db.rpc("finish_payment_hook", {
      evt: incoming,
      claim: job.attempt,
      failure: stage,
    });
    throw error;
  }
  if (
    result.updated &&
    result.orderId &&
    event.kind !== "ignored" &&
    event.kind !== "payment.case"
  ) {
    const notification = {
      kind: event.kind,
      provider: adapter.id,
      orderId: result.orderId,
      paymentId: result.paymentId,
      amountCents: event.refundedCents || event.amountCents,
      currency: event.currency,
      rawEventType: event.rawEventType,
    };
    return {
      ...result,
      async notify() {
        await Promise.all([
          notifyPaymentWebhook(notification),
          notification.kind === "payment.succeeded" &&
            notifyPaidOrder(db, notification.orderId, adapter.mode),
        ]);
      },
    };
  }
  return result;
}

export async function recoverPaymentHooks(
  mode: "test" | "prod",
  db: PaymentDatabase = paymentDatabase(),
) {
  const deadline = Date.now() + 25000;
  const { data, error, count } = await db
    .from("payment_inbox")
    .select("event", { count: "exact" })
    .eq("mode", mode)
    .in("state", ["pending", "processing"])
    .lte("due_at", new Date().toISOString())
    .order("due_at")
    .limit(25);
  if (error || !data || count == null)
    throw new Error("Cannot read webhook queue");
  let scanned = 0;
  let failures = 0;
  // Take one snapshot so failed or busy jobs cannot starve the next batch.
  while (scanned < data.length && Date.now() < deadline) {
    const settled = await Promise.allSettled(
      data.slice(scanned, scanned + 5).map(async (row) => {
        const adapter = getPaymentAdapter(row.event.provider);
        if (!adapter || adapter.mode !== mode)
          throw new Error("Missing adapter");
        const result = await processPaymentHook(db, adapter, row.event);
        if ("notify" in result && typeof result.notify === "function")
          await result.notify();
      }),
    );
    scanned += settled.length;
    failures += settled.filter((r) => r.status === "rejected").length;
  }
  return { scanned, deferred: Math.max(0, count - scanned), failures };
}
