import { paymentDatabase, type PaymentDatabase } from "./database";
import { applyPaymentWebhookEvent } from "./fulfill";
import { getPaymentAdapter } from "./registry";
import type { PaymentOrderIdentity } from "./types";

const fields =
  "id, order_no, submission_id, status, sku, mode, created_at, paid_at, amount_cents, charged_cents, refunded_cents, currency, payment_cases, payments(provider, mode)";

export interface OrderSnapshot extends PaymentOrderIdentity {
  status: string;
  payments: { provider: string; mode: string }[];
}

// Both the status page and the cron read the trusted identity once. The
// fulfillment RPC rechecks it against the locked rows at the point of write.
export async function checkOrder(
  db: PaymentDatabase,
  order: OrderSnapshot,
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
  const claim = await db
    .from("orders")
    .update({ checked_at: new Date(now).toISOString() })
    .eq("id", order.id)
    .eq("mode", order.mode)
    .eq("status", order.status)
    .or(`checked_at.is.null,checked_at.lt.${cutoff}`)
    .select("id")
    .maybeSingle();
  if (claim.error) throw claim.error;
  if (!claim.data) return "skipped";

  const event = await adapter.lookupPayment(order.id, undefined, order);
  if (event) {
    await applyPaymentWebhookEvent(event, db);
    if (adapter.lookupCases) {
      const cases = await adapter.lookupCases(event);
      for (const item of cases) await applyPaymentWebhookEvent(item, db);
    }
  }
  return "checked";
}

export async function reconcileOrder(
  id: string,
  orderNo: string,
  strict = false,
) {
  const db = paymentDatabase();
  const read = async () => {
    const { data, error } = await db
      .from("orders")
      .select(fields)
      .eq("id", id)
      .eq("order_no", orderNo)
      .maybeSingle();
    if (error) throw error;
    return data;
  };
  const order = await read();
  if (!order) return null;
  try {
    const result = await checkOrder(db, order);
    if (result === "unavailable") return null;
    if (result === "skipped") return order;
    return await read();
  } catch {
    console.error("[payments] Reconciliation failed", id);
    if (strict) throw new Error("Reconciliation failed");
    return await read().catch(() => order);
  }
}
