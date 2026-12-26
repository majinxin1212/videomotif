import type { PaymentSku } from "@/lib/payments/types";

export type ListingSku = Extract<PaymentSku, `submit:${string}`>;

// Only used to reconcile legacy checkouts. New upgrades cannot be created.
function canUpgrade(status: string, sku: ListingSku) {
  return (
    status === "pending" ||
    (sku === "submit:featured" && ["reviewing", "approved"].includes(status))
  );
}

export function listingPlan(
  tier: string,
  orders: {
    status: string;
    sku: string;
    payment_cases?: { listing_eligibility?: { status?: string } };
  }[],
) {
  const paid = orders.find(
    (o) =>
      ["paid", "partially_refunded"].includes(o.status) &&
      o.payment_cases?.listing_eligibility?.status !== "open" &&
      o.sku.startsWith("submit:"),
  );
  return tier === "free" && paid ? paid.sku.slice(7) : tier;
}

type ListingStatus = { tier: string; status: string };
export type RelatedListing = ListingStatus | ListingStatus[] | null;
export function staleUpgrade(order: { sku: string; listing?: RelatedListing }) {
  const listing = Array.isArray(order.listing)
    ? order.listing[0]
    : order.listing;
  return (
    listing?.tier === "free" &&
    (order.sku === "submit:fastpass" || order.sku === "submit:featured") &&
    !canUpgrade(listing.status, order.sku)
  );
}
