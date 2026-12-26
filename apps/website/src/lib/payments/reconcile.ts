import { paymentDatabase } from "./database";
import { getPaymentAdapter } from "./registry";
import { applyPaymentWebhookEvent } from "./fulfill";

const fields =
  "id, order_no, status, sku, mode, amount_cents, charged_cents, refunded_cents, currency, payment_cases, payments(provider, mode)";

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
  const providers = new Set(
    order.payments.filter((p) => p.mode === order.mode).map((p) => p.provider),
  );
  const adapter = [...providers]
    .map(getPaymentAdapter)
    .find((a) => a && a.mode === order.mode);
  if (!adapter) return null;
  if (
    !adapter.isConfigured() ||
    !["pending", "paid", "partially_refunded", "expired"].includes(order.status)
  )
    return order;
  try {
    // Conditional update is a cross-instance throttle for reloads and cron.
    const cutoff = new Date(
      Date.now() - (order.status === "pending" ? 5000 : 60000),
    ).toISOString();
    const claim = await db
      .from("orders")
      .update({ checked_at: new Date().toISOString() })
      .eq("id", id)
      .or(`checked_at.is.null,checked_at.lt.${cutoff}`)
      .select("id")
      .maybeSingle();
    if (claim.error) throw claim.error;
    if (!claim.data) return order;
    const event = await adapter.lookupPayment(id);
    if (event) {
      await applyPaymentWebhookEvent(event);
      if (adapter.lookupCases) {
        try {
          const cases = await adapter.lookupCases(event);
          for (const item of cases) await applyPaymentWebhookEvent(item);
        } catch {
          console.error("[payments] Case lookup failed", id);
          if (strict) throw new Error("Case lookup failed");
        }
      }
    }
    return await read();
  } catch {
    console.error("[payments] Reconciliation failed", id);
    if (strict) throw new Error("Reconciliation failed");
    return await read().catch(() => order);
  }
}
