import { createClient } from "@supabase/supabase-js";
import { formatBeijingTime } from "@/lib/time";
import type {
  NormalizedWebhookEvent,
  OrderStatus,
  PaymentAttemptStatus,
} from "./types";

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface FulfillmentResult {
  updated: boolean;
  orderId?: string;
  paymentId?: string;
  reason?: string;
}

/**
 * Provider-agnostic, idempotent webhook fulfillment across `public.payments`
 * and `public.orders`.
 *
 * Lookup priority:
 *  1. `payments` by `checkout_session_id`
 *  2. `payments` by `provider_order_id`
 *  3. `payments` by `order_id` (latest attempt for that order)
 *
 * Never downgrades an already-paid order on late `checkout.expired` events.
 */
export async function applyPaymentWebhookEvent(
  event: NormalizedWebhookEvent,
): Promise<FulfillmentResult> {
  if (event.kind === "ignored") {
    return { updated: false, reason: `ignored:${event.rawEventType}` };
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required to fulfill payment webhooks.",
    );
  }

  let paymentRow:
    | {
        id: string;
        order_id: string;
        status: string;
        last_webhook_event_id: string | null;
      }
    | null = null;

  if (event.checkoutSessionId) {
    const { data } = await supabase
      .from("payments")
      .select("id, order_id, status, last_webhook_event_id")
      .eq("checkout_session_id", event.checkoutSessionId)
      .maybeSingle();
    paymentRow = data;
  }

  if (!paymentRow && event.providerOrderId) {
    const { data } = await supabase
      .from("payments")
      .select("id, order_id, status, last_webhook_event_id")
      .eq("provider_order_id", event.providerOrderId)
      .maybeSingle();
    paymentRow = data;
  }

  if (!paymentRow && event.orderId) {
    const { data } = await supabase
      .from("payments")
      .select("id, order_id, status, last_webhook_event_id")
      .eq("order_id", event.orderId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    paymentRow = data;
  }

  const resolvedOrderId = paymentRow?.order_id ?? event.orderId;
  if (!resolvedOrderId) {
    return { updated: false, reason: "order_not_found" };
  }

  if (paymentRow?.last_webhook_event_id === event.eventId) {
    return {
      updated: false,
      orderId: resolvedOrderId,
      paymentId: paymentRow.id,
      reason: "duplicate_event",
    };
  }

  const { data: orderRow } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", resolvedOrderId)
    .maybeSingle();

  if (!orderRow) {
    return { updated: false, reason: "order_not_found" };
  }

  if (event.kind === "checkout.expired" && orderRow.status === "paid") {
    return {
      updated: false,
      orderId: orderRow.id,
      paymentId: paymentRow?.id,
      reason: "already_paid",
    };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const nowBj = formatBeijingTime(now);
  const nextPaymentStatus: PaymentAttemptStatus =
    event.kind === "payment.succeeded"
      ? "succeeded"
      : event.kind === "payment.refunded"
        ? "refunded"
        : "expired";

  const nextOrderStatus: OrderStatus =
    event.kind === "payment.succeeded"
      ? "paid"
      : event.kind === "payment.refunded"
        ? "refunded"
        : "expired";

  if (paymentRow) {
    const paymentPatch: Record<string, unknown> = {
      status: nextPaymentStatus,
      last_webhook_event_id: event.eventId,
      updated_at: nowIso,
    };
    if (event.providerOrderId)
      paymentPatch.provider_order_id = event.providerOrderId;
    if (event.checkoutSessionId)
      paymentPatch.checkout_session_id = event.checkoutSessionId;
    if (event.mode) paymentPatch.mode = event.mode;
    if (event.rawPayload) paymentPatch.raw_webhook_payload = event.rawPayload;
    if (nextPaymentStatus === "succeeded") {
      paymentPatch.paid_at = nowIso;
      paymentPatch.paid_at_bj = nowBj;
    }

    const { error: payErr } = await supabase
      .from("payments")
      .update(paymentPatch)
      .eq("id", paymentRow.id);

    if (payErr) {
      throw new Error(`Supabase payments update failed: ${payErr.message}`);
    }
  } else {
    // Edge case: webhook arrived without a pre-existing payment attempt row
    const { error: insertPayErr } = await supabase.from("payments").insert({
      order_id: orderRow.id,
      provider: event.provider,
      mode: event.mode ?? "prod",
      checkout_session_id: event.checkoutSessionId ?? null,
      provider_order_id: event.providerOrderId ?? null,
      amount_cents: event.amountCents ?? 1,
      currency: event.currency ?? "USD",
      status: nextPaymentStatus,
      last_webhook_event_id: event.eventId,
      raw_webhook_payload: event.rawPayload ?? null,
      created_at_bj: nowBj,
      paid_at: nextPaymentStatus === "succeeded" ? nowIso : null,
      paid_at_bj: nextPaymentStatus === "succeeded" ? nowBj : null,
    });
    if (insertPayErr) {
      throw new Error(
        `Supabase payments insert failed: ${insertPayErr.message}`,
      );
    }
  }

  const orderPatch: Record<string, unknown> = {
    status: nextOrderStatus,
    updated_at: nowIso,
  };
  if (nextOrderStatus === "paid") {
    orderPatch.paid_at = nowIso;
    orderPatch.paid_at_bj = nowBj;
  }

  const { error: orderErr } = await supabase
    .from("orders")
    .update(orderPatch)
    .eq("id", orderRow.id);

  if (orderErr) {
    throw new Error(`Supabase orders update failed: ${orderErr.message}`);
  }

  return {
    updated: true,
    orderId: orderRow.id,
    paymentId: paymentRow?.id,
  };
}
