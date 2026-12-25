import rawRatings from "./market-ratings.json";

export type StoreId = "app-store" | "google-play";

export interface StoreRating {
  store: StoreId;
  appId: string;
  appName: string;
  publisher: string | null;
  rating: number;
  ratingCount: number | null;
  downloads: string | null;
  version: string | null;
  updatedAt: string | null;
  price: string | null;
  url: string;
}

interface MarketRatingsFile {
  checkedAt: string;
  method: string;
  stores: Record<StoreId, string>;
  bySlug: Record<string, StoreRating[]>;
}

export const MARKET_RATINGS = rawRatings as unknown as MarketRatingsFile;

export function getStoreRatings(slug: string): StoreRating[] {
  return MARKET_RATINGS.bySlug[slug] ?? [];
}

/** Highest-signal single store rating for a card: App Store first, then Google Play. */
export function getBestStoreRating(slug: string): StoreRating | undefined {
  const records = getStoreRatings(slug);
  return (
    records.find((r) => r.store === "app-store") ??
    records.find((r) => r.store === "google-play")
  );
}

export function formatRatingCount(count: number | null): string {
  if (count === null) return "—";
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1_000) return `${Math.round(count / 1_000)}K`;
  return count.toLocaleString("en-US");
}

export interface RankedRating {
  slug: string;
  record: StoreRating;
}

/** Ranked by store user count (most-reviewed first), one entry per editor. */
export const MOST_REVIEWED_EDITORS: RankedRating[] = Object.entries(
  MARKET_RATINGS.bySlug,
)
  .map(([slug, records]) => {
    const record =
      records.find((r) => r.store === "google-play" && (r.ratingCount ?? 0) > 0) ??
      records.find((r) => r.store === "app-store");
    return record ? { slug, record } : null;
  })
  .filter((item): item is RankedRating => item !== null)
  .sort((a, b) => (b.record.ratingCount ?? 0) - (a.record.ratingCount ?? 0));

/** Top user-rated editors, requiring at least 20,000 ratings for stability. */
export const TOP_USER_RATED_EDITORS: RankedRating[] = Object.entries(
  MARKET_RATINGS.bySlug,
)
  .map(([slug, records]) => {
    const record = records.find(
      (r) => r.store === "app-store" && (r.ratingCount ?? 0) >= 20_000,
    );
    return record ? { slug, record } : null;
  })
  .filter((item): item is RankedRating => item !== null)
  .sort((a, b) => b.record.rating - a.record.rating || (b.record.ratingCount ?? 0) - (a.record.ratingCount ?? 0));
