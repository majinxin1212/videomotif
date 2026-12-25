import type { PaymentSku, PaymentSkuSpec } from "./types";

export const PAYMENT_CATALOG: Record<PaymentSku, PaymentSkuSpec> = {
  "submit:fastpass": {
    sku: "submit:fastpass",
    label: "VideoMotif Fastpass Listing",
    amountCents: 1900,
    currency: "USD",
    kind: "submission",
    slaLabel: "48 hours",
  },
  "submit:featured": {
    sku: "submit:featured",
    label: "VideoMotif Featured Listing (30 Days)",
    amountCents: 4900,
    currency: "USD",
    kind: "submission",
    slaLabel: "24 hours",
  },
  "sponsor:1m": {
    sku: "sponsor:1m",
    label: "VideoMotif Sponsor Slot (1 Month)",
    amountCents: 9900,
    currency: "USD",
    kind: "sponsor",
    slaLabel: "24 hours",
  },
  "sponsor:3m": {
    sku: "sponsor:3m",
    label: "VideoMotif Sponsor Slot (3 Months)",
    amountCents: 24900,
    currency: "USD",
    kind: "sponsor",
    slaLabel: "24 hours",
  },
  "sponsor:6m": {
    sku: "sponsor:6m",
    label: "VideoMotif Sponsor Slot (6 Months)",
    amountCents: 44900,
    currency: "USD",
    kind: "sponsor",
    slaLabel: "24 hours",
  },
};

export function resolveSubmitSku(tier: string): PaymentSku | null {
  if (tier === "fastpass") return "submit:fastpass";
  if (tier === "featured") return "submit:featured";
  return null;
}

export function resolveSponsorSku(duration: string): PaymentSku | null {
  if (duration === "1m") return "sponsor:1m";
  if (duration === "3m") return "sponsor:3m";
  if (duration === "6m") return "sponsor:6m";
  return null;
}
