export type PlanTone = "neutral" | "gold" | "peach" | "orange";

export interface SubmitTierConfig {
  id: "free" | "fastpass" | "featured";
  tag: string;
  tone: PlanTone;
  name: string;
  price: string;
  priceAmount: number;
  note: string;
  slaLabel: string;
  requiresBadge: boolean;
  perkSummary: string;
}

export interface SponsorDurationConfig {
  id: "1m" | "3m" | "6m";
  label: string;
  price: string;
  priceAmount: number;
  monthlySub: string;
  badge: string;
  tone: PlanTone;
}

/**
 * `/submit` — One-time editorial review & directory listing tiers.
 * Strictly separated from ongoing `/advertise` sponsor slots so the two pages never cannibalize each other.
 */
export const SUBMIT_TIERS: readonly SubmitTierConfig[] = [
  {
    id: "free",
    tag: "Standard",
    tone: "neutral",
    name: "Free Listing",
    price: "$0",
    priceAmount: 0,
    note: "1–4 wk editorial queue",
    slaLabel: "1–4 weeks",
    requiresBadge: true,
    perkSummary:
      "Standard editorial queue. Requires a VideoMotif badge on your site before publication.",
  },
  {
    id: "fastpass",
    tag: "Express",
    tone: "gold",
    name: "Fastpass",
    price: "$19",
    priceAmount: 19,
    note: "48h review · No badge",
    slaLabel: "48 hours",
    requiresBadge: false,
    perkSummary:
      "48-hour expedited editorial review — no backlink badge required. Full refund if not approved.",
  },
  {
    id: "featured",
    tag: "Popular",
    tone: "orange",
    name: "Featured",
    price: "$49",
    priceAmount: 49,
    note: "24h + 30d Featured badge",
    slaLabel: "24 hours",
    requiresBadge: false,
    perkSummary:
      "24-hour priority review + 30-day Featured highlight in directory & category views — no backlink badge required.",
  },
] as const;

export const SUBMIT_TIER_IDS = new Set<string>(
  SUBMIT_TIERS.map((tier) => tier.id),
);

/**
 * `/advertise` — Multi-month sponsor placements across Homepage, Directory Partner Slot & Alternatives pages.
 */
export const SPONSOR_DURATIONS: readonly SponsorDurationConfig[] = [
  {
    id: "1m",
    label: "1 Month",
    price: "$99",
    priceAmount: 99,
    monthlySub: "$99 / mo",
    badge: "Standard",
    tone: "neutral",
  },
  {
    id: "3m",
    label: "3 Months",
    price: "$249",
    priceAmount: 249,
    monthlySub: "$83 / mo",
    badge: "Save 16%",
    tone: "peach",
  },
  {
    id: "6m",
    label: "6 Months",
    price: "$449",
    priceAmount: 449,
    monthlySub: "$75 / mo",
    badge: "Save 24%",
    tone: "orange",
  },
] as const;

export const SPONSOR_DURATION_MAP: Record<
  string,
  { label: string; price: string; monthlySub: string }
> = Object.fromEntries(
  SPONSOR_DURATIONS.map((d) => [
    d.id,
    { label: d.label, price: d.price, monthlySub: d.monthlySub },
  ]),
);
