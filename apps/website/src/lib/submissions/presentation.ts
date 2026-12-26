import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { orderProduct } from "@/lib/payments/order-view";
import { paymentStatus } from "@/lib/payments/status";
import type { PaymentSku } from "@/lib/payments/types";
import type { SubmissionSummary } from "./list";
import { listingPlan } from "./plans";

const paymentLabels = {
  paid: "Paid",
  partially_refunded: "Partial refund",
  pending: "Unpaid",
  confirming: "Confirming",
  expired: "Expired",
  canceled: "Canceled",
  refunded: "Refunded",
  review: "Under review",
  unknown: "Unconfirmed",
};

export function toolWebsite(value: string) {
  try {
    const url = new URL(value);
    if (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
      return { href: url.href, host: url.hostname.replace(/^www\./i, "") };
  } catch {
    // Legacy submissions can be missing a usable URL.
  }
  return null;
}

// A pending upgrade has its own payment status, while the current listing
// keeps its original plan and editorial stage until the upgrade is effective.
export function submissionPresentation(
  row: Pick<SubmissionSummary, "tier" | "orders" | "status">,
) {
  const active = row.orders.find((o) =>
    ["paid", "partially_refunded", "pending"].includes(o.status),
  );
  const order = active ?? (row.tier === "free" ? null : row.orders[0]);
  const status = paymentStatus(order ?? null);
  const tier = listingPlan(row.tier, row.orders);
  const key = tier === "sponsored" ? order?.sku : "submit:" + tier;
  const sku: PaymentSku | undefined =
    key && Object.hasOwn(PAYMENT_CATALOG, key) ? key : undefined;
  const label = sku
    ? orderProduct(sku).title
    : tier === "sponsored"
      ? "Sponsor Slot"
      : "Free Listing";
  return {
    order,
    status,
    sku,
    label,
    paymentLabel: order
      ? paymentLabels[status]
      : tier === "free"
        ? "Free"
        : "—",
    upgradePending: row.tier === "free" && active?.status === "pending",
    canSwitchToFree:
      row.status === "draft" &&
      ["fastpass", "featured"].includes(row.tier) &&
      !!order &&
      ["pending", "expired", "canceled"].includes(status),
  } as const;
}
