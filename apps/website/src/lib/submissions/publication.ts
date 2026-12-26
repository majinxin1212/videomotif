import type {
  CategorySlug,
  Platform,
  PricingModel,
  FreeExportMax,
  WatermarkStatus,
  AccountRequirement,
} from "@/data/software";
import type { DirectoryEditor } from "@/data/software-summary";
import { toolWebsite } from "./presentation";

export type Listing = {
  slug: string;
  name: string;
  official_url: string;
  tagline: string;
  published_at: string;
  description: string | null;
  pricing_url: string | null;
  category: string | null;
  platforms: Platform[] | null;
  pricing_model: PricingModel | null;
  free_export_max: FreeExportMax | null;
  watermark: WatermarkStatus | null;
  account_required: AccountRequirement | null;
  ai_editing: boolean | null;
  auto_captions: boolean | null;
  beginner_friendly: boolean | null;
  featured_until: string | null;
};
export type ListingCard = Omit<
  Listing,
  "description" | "pricing_url" | "published_at"
>;

const categories: Record<string, CategorySlug> = {
  "AI Video Editor": "ai",
  "Online / Browser Editor": "online",
  "Screen Recording": "screen-recording",
  "AI Video Generator": "ai-generator",
  "Mobile Video App": "mobile",
  "Open Source": "open-source",
};
export function toListingCard(row: ListingCard): DirectoryEditor {
  const platforms = row.platforms ?? [];
  const category =
    row.category && Object.hasOwn(categories, row.category)
      ? categories[row.category]
      : null;
  return {
    slug: row.slug,
    name: row.name,
    officialUrl: row.official_url,
    tagline: row.tagline,
    monogram: row.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase(),
    accentColor: "#37426c",
    categories: category ? [category] : [],
    platforms,
    pricingModel: row.pricing_model ?? "Not verified",
    hasFreePlan:
      row.pricing_model === "Free" || row.pricing_model === "Freemium",
    freeExportMax: row.free_export_max ?? "Not verified",
    watermark: row.watermark ?? "Not verified",
    accountRequired: row.account_required ?? "Not verified",
    browserSupported: platforms.includes("Web"),
    aiEditing: !!row.ai_editing,
    autoCaptions: !!row.auto_captions,
    beginnerFriendly: !!row.beginner_friendly,
    supports4k: row.free_export_max === "4K",
    aliases: [],
    bestFor: row.category ?? "",
    featuredUntil: row.featured_until ?? undefined,
    submitted: true,
  };
}
export function publicSponsor(row: {
  ad_slot: number;
  ad_end: string;
  name: string;
  tagline: string;
  official_url: string;
  accent: string | null;
}) {
  const site = toolWebsite(row.official_url);
  if (
    !site ||
    ![1, 2, 3].includes(row.ad_slot) ||
    !Number.isFinite(Date.parse(row.ad_end))
  )
    return null;
  return {
    slot: row.ad_slot,
    end: row.ad_end,
    name: row.name,
    tagline: row.tagline,
    url: site.href,
    host: site.host,
    accent:
      row.accent && /^#[0-9a-f]{6}$/i.test(row.accent) ? row.accent : "#ff5a36",
  };
}
