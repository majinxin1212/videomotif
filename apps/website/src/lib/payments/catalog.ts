import type { PaymentSku, PaymentSkuSpec } from "./types";

function product<S extends PaymentSku>(
  sku: S,
  label: string,
  amountCents: number,
  reviewHours: number,
) {
  return {
    sku,
    label,
    amountCents,
    currency: "USD",
    kind: sku.startsWith("submit:") ? "submission" : "sponsor",
    reviewHours,
    slaLabel: `${reviewHours} hours`,
  } as const;
}

// Public checkout facts only. Provider credentials and IDs stay server-side.
export const PAYMENT_CATALOG = {
  "submit:fastpass": product(
    "submit:fastpass",
    "VideoMotif Fastpass Listing",
    1900,
    48,
  ),
  "submit:featured": product(
    "submit:featured",
    "VideoMotif Featured Listing (30 Days)",
    4900,
    24,
  ),
  "sponsor:1m": product(
    "sponsor:1m",
    "VideoMotif Sponsor Slot (1 Month)",
    9900,
    24,
  ),
  "sponsor:3m": product(
    "sponsor:3m",
    "VideoMotif Sponsor Slot (3 Months)",
    24900,
    24,
  ),
  "sponsor:6m": product(
    "sponsor:6m",
    "VideoMotif Sponsor Slot (6 Months)",
    44900,
    24,
  ),
} satisfies { [K in PaymentSku]: PaymentSkuSpec & { sku: K } };

export function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}
