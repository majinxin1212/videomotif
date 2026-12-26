import { PAYMENT_CATALOG } from "./catalog";
import type { PaymentSku } from "./types";

// The checkout snapshot stores "<plan> — <submitted name>". Keep additional
// dashes in the submitted name and fall back to the plan for older orders.
export function orderProduct(sku: PaymentSku, item?: string | null) {
  const plan = PAYMENT_CATALOG[sku].label
    .replace("VideoMotif ", "")
    .replace(/ \((.+)\)$/, " · $1");
  const name = item?.split(" — ").slice(1).join(" — ").trim();
  return { title: name || plan, subtitle: name ? plan : "VideoMotif" };
}

type OrderAmounts = {
  amount_cents: number;
  charged_cents: number | null;
  refunded_cents: number;
};

export function paymentAmounts(order: OrderAmounts) {
  const refund = order.refunded_cents ?? 0;
  const charged = order.charged_cents;
  const net = charged == null ? null : charged - refund;
  return {
    refund,
    charged,
    total: net ?? order.amount_cents,
    label:
      net == null ? "Order total" : refund > 0 ? "Net paid" : "Amount paid",
  };
}

export function paymentSummary(order: OrderAmounts) {
  const { charged, refund, total, label } = paymentAmounts(order);
  const items: { name: string; amount: number }[] = [];
  const adjusted = charged != null && charged !== order.amount_cents;
  // Without a refund the total already represents the actual charge.
  if (adjusted || refund > 0)
    items.push({ name: "Plan price", amount: order.amount_cents });
  if (adjusted && refund > 0) items.push({ name: "Charged", amount: charged });
  if (refund > 0) items.push({ name: "Refunded", amount: -refund });
  return { items, total, label };
}
