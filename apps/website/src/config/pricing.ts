import { PAYMENT_CATALOG, formatUsd } from "@/lib/payments/catalog";

export type PlanTone = "neutral" | "gold" | "peach" | "orange";

type ListingId = "fastpass" | "featured";

function listing(id: ListingId) {
  const sku = `submit:${id}` as const;
  const { amountCents, slaLabel, reviewHours } = PAYMENT_CATALOG[sku];
  return {
    id,
    sku,
    price: formatUsd(amountCents),
    priceAmount: amountCents / 100,
    slaLabel,
    reviewHours,
    requiresBadge: false,
  };
}

const fastpass = listing("fastpass");
const featured = listing("featured");

export const FREE_REVIEW_RANGE = "1–4 weeks";

export const SUBMIT_TIERS = [
  {
    id: "free",
    sku: null,
    tag: "Standard",
    tone: "neutral",
    name: "Free Listing",
    price: "$0",
    priceAmount: 0,
    note: `${FREE_REVIEW_RANGE.replace("weeks", "wk")} editorial queue`,
    slaLabel: FREE_REVIEW_RANGE,
    requiresBadge: true,
    perkSummary:
      "Standard editorial queue. Requires a VideoMotif badge on your site before publication.",
  },
  {
    ...fastpass,
    tag: "Express",
    tone: "gold",
    name: "Fastpass",
    note: `${fastpass.reviewHours}h review · No badge`,
    perkSummary: `${fastpass.reviewHours}-hour expedited editorial review — no backlink badge required. Full refund if not approved.`,
  },
  {
    ...featured,
    tag: "Popular",
    tone: "orange",
    name: "Featured",
    note: `${featured.reviewHours}h + 30d Featured badge`,
    perkSummary: `${featured.reviewHours}-hour priority review + 30-day Featured highlight in directory & category views — no backlink badge required.`,
  },
] as const;

export type SubmitTierConfig = (typeof SUBMIT_TIERS)[number];

function sponsor(months: 1 | 3 | 6, tone: PlanTone) {
  const id = `${months}m` as const;
  const sku = `sponsor:${id}` as const;
  const { amountCents, slaLabel, reviewHours } = PAYMENT_CATALOG[sku];
  const monthlyAmount = Math.round(amountCents / 100 / months);
  const fullPrice = months * PAYMENT_CATALOG["sponsor:1m"].amountCents;
  const discount = Math.round(100 * (1 - amountCents / fullPrice));
  return {
    id,
    sku,
    label: `${months} Month${months === 1 ? "" : "s"}`,
    price: formatUsd(amountCents),
    priceAmount: amountCents / 100,
    monthlyAmount,
    monthlySub: `$${monthlyAmount} / mo`,
    badge: discount > 0 ? `Save ${discount}%` : "Standard",
    tone,
    slaLabel,
    reviewHours,
  };
}

export const SPONSOR_DURATIONS = [
  sponsor(1, "neutral"),
  sponsor(3, "peach"),
  sponsor(6, "orange"),
] as const;

export type SponsorDurationConfig = (typeof SPONSOR_DURATIONS)[number];

const paidReviewHours = [featured.reviewHours, fastpass.reviewHours];
export const PAID_REVIEW_RANGE = `${Math.min(...paidReviewHours)}–${Math.max(...paidReviewHours)}h`;
export const SPONSOR_FROM_MONTHLY = `$${Math.min(...SPONSOR_DURATIONS.map((d) => d.monthlyAmount))}/mo`;
