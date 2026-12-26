import { staleUpgrade, type RelatedListing } from "@/lib/submissions/plans";
import { paymentDatabase, type PaymentDatabase } from "./database";
import { applyPaymentWebhookEvent } from "./fulfill";
import { getPaymentAdapter } from "./registry";
import { closeCheckout, retryClosedRequest } from "./checkout-control";
import { readAccountOrder } from "./history";
import type { PaymentOrderIdentity } from "./types";

export interface OrderSnapshot extends PaymentOrderIdentity {
  status: string;
  listing?: RelatedListing;
  user_id: string | null;
  confirming_at: string | null;
  expires_at: string | null;
  payments: {
    id: string;
    provider: string;
    mode: string;
    status: string;
    checkout_session_id: string | null;
    checkout_url?: string | null;
    expires_at?: string | null;
  }[];
}

// The status page, sponsor inventory and cron read the trusted identity once. The
// fulfillment RPC rechecks it against the locked rows at the point of write.
export async function checkOrder(
  db: PaymentDatabase,
  order: OrderSnapshot,
  hold?: { checked_at: string | null },
): Promise<"checked" | "skipped" | "unavailable"> {
  const adapter = order.payments
    .filter((p) => p.mode === order.mode)
    .map((p) => getPaymentAdapter(p.provider))
    .find((a) => a?.mode === order.mode);
  if (!adapter) return "unavailable";
  if (
    !["pending", "paid", "partially_refunded", "expired"].includes(order.status)
  )
    return "skipped";
  if (!adapter.isConfigured()) throw new Error("Payment provider unavailable");

  const now = Date.now();
  const cutoff = new Date(
    now - (order.status === "pending" ? 5000 : 60000),
  ).toISOString();
  const query = db
    .from("orders")
    .update({ checked_at: new Date(now).toISOString() })
    .eq("id", order.id)
    .eq("mode", order.mode)
    .eq("status", order.status)
    .or(`checked_at.is.null,checked_at.lt.${cutoff}`);
  // Several inventory readers can observe the same overdue checkout. Only
  // the first may claim it, even if another reader stalls beyond the cutoff.
  if (hold) {
    query
      .is("confirming_at", null)
      .lte("expires_at", new Date(now).toISOString());
    if (hold.checked_at === null) query.is("checked_at", null);
    else query.eq("checked_at", hold.checked_at);
  }
  const claim = await query.select("id").maybeSingle();
  if (claim.error) throw claim.error;
  if (!claim.data) return "skipped";

  const event = await adapter.lookupPayment(order.id, undefined, order);
  if (event) {
    await applyPaymentWebhookEvent(event, db);
    if (adapter.lookupCases) {
      const cases = await adapter.lookupCases(event);
      for (const item of cases) await applyPaymentWebhookEvent(item, db);
    }
  } else if (order.status === "expired") {
    await retryClosedRequest(db, order);
  } else if (
    order.status === "pending" &&
    !order.confirming_at &&
    order.user_id &&
    staleUpgrade(order)
  ) {
    await closeCheckout(db, order, "canceled");
  } else if (
    order.status === "pending" &&
    !order.confirming_at &&
    order.expires_at &&
    Date.parse(order.expires_at) <= now
  ) {
    await closeCheckout(db, order, "expired");
  }
  return "checked";
}

export async function reconcileOrder(
  id: string,
  orderNo: string,
  userId: string,
) {
  const db = paymentDatabase();
  const read = () => readAccountOrder(db, userId, id, orderNo);
  const order = await read();
  if (!order) return null;
  try {
    const result = await checkOrder(db, order);
    if (result === "unavailable") throw new Error("Provider unavailable");
    if (result === "skipped") return order;
    return await read();
  } catch {
    console.error("[payments] Reconciliation failed", id);
    // A webhook may have settled this order during the timeout.
    const latest = (await read().catch(() => null)) ?? order;
    return latest.status === "pending"
      ? { ...latest, checkFailed: true }
      : latest;
  }
}
