import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { orderProduct } from "@/lib/payments/order-view";
import { closingLabels, paymentStatus } from "@/lib/payments/status";
import type { PaymentSku } from "@/lib/payments/types";
import type { SubmissionRow, SubmissionSummary } from "./list";
import { listingPlan } from "./plans";

const paymentLabels = {
  ...closingLabels,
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

export function reviewPaymentLabel(
  orderSku: string,
  listingSku: PaymentSku | undefined,
  orderCount: number,
) {
  if (orderCount === 1 && orderSku === listingSku) return "Payment";
  return Object.hasOwn(PAYMENT_CATALOG, orderSku)
    ? orderProduct(orderSku as PaymentSku).title
    : orderSku;
}

export function submissionLinks(
  row: Pick<
    SubmissionRow,
    | "official_url"
    | "pricing_url"
    | "logo_url"
    | "screenshot_url"
    | "demo_video_url"
    | "backlink_url"
  >,
  reviewer: boolean,
) {
  const website = toolWebsite(row.official_url);
  const websiteRoles: string[] = [];
  const links = new Map<string, { labels: string[]; href: string | null }>();
  for (const [label, value] of [
    ["Pricing", row.pricing_url],
    ["Logo", row.logo_url],
    ["Screenshot", row.screenshot_url],
    ["Demo video", row.demo_video_url],
    ["Backlink", row.backlink_url],
  ] as const) {
    if (!value) continue;
    const href = toolWebsite(value)?.href ?? null;
    if (!href && !reviewer) continue;
    if (href === website?.href) {
      websiteRoles.push(label);
      continue;
    }
    // Keep each purpose visible even when the same URL serves several roles.
    const key = href ?? value;
    const existing = links.get(key);
    if (existing) existing.labels.push(label);
    else links.set(key, { labels: [label], href });
  }
  return { website, websiteRoles, links };
}

// Only compact the generated reservation when the product already shows its term.
// Preserve legacy text and mismatched terms for the reviewer to inspect.
export function sponsorBookingPrice(
  description: string | null,
  sku: PaymentSku | undefined,
) {
  const booking = description?.match(
    /^Sponsor Slot reservation — (\d+) Months? \(([^()]+)\), Brand Accent: #[a-f0-9]{6}$/i,
  );
  if (!booking || sku !== `sponsor:${booking[1]}m`) return null;
  const price = booking[2];
  const total = price.split(" · ")[0];
  return booking[1] === "1" && price === `${total} · ${total} / mo`
    ? total
    : price;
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
  const closeAction =
    order?.status === "pending" || order?.status === "expired"
      ? (order.closeAction ?? null)
      : null;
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
    closeAction,
    sku,
    label,
    paymentLabel: order
      ? paymentLabels[status]
      : tier === "free"
        ? "Free"
        : "—",
    upgradePending:
      !closeAction && row.tier === "free" && active?.status === "pending",
    canSwitchToFree:
      row.status === "draft" &&
      ["fastpass", "featured"].includes(row.tier) &&
      !!order &&
      ["pending", "expired", "canceled"].includes(status),
  } as const;
}
