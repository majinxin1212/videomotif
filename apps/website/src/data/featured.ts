/**
 * Centralized 30-day Featured placements by software slug ($49 Featured plan).
 *
 * How to activate a 30-day Featured badge & directory/category pinning:
 *   1. Add `"tool-slug": "YYYY-MM-DD"` below (30 days from publish date, inclusive UTC), OR
 *   2. Set `featuredUntil: "YYYY-MM-DD"` directly on the tool's SoftwareEditor entry.
 *
 * Once the date passes, both the Featured badge and top-of-directory pinning
 * expire automatically with zero manual cleanup required.
 */
export const FEATURED_UNTIL_BY_SLUG: Partial<Record<string, string>> = {
  // Preview sample (comment out or remove before going live if no paid Featured slot is active):
  "screen-studio": "2027-01-24",
};

export const FEATURED_DURATION_DAYS = 30;

const BUILD_REFERENCE_MS = (() => {
  const iso = process.env.NEXT_PUBLIC_BUILD_TIME;
  if (iso) {
    const parsed = Date.parse(iso);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
})();

export function getBuildReferenceTime(): number {
  return BUILD_REFERENCE_MS;
}

/**
 * Computes an inclusive `YYYY-MM-DD` UTC expiration date `days` after `startDate`.
 */
export function computeFeaturedUntilDate(
  startDate: string | Date = new Date(),
  days: number = FEATURED_DURATION_DAYS,
): string {
  const base =
    typeof startDate === "string"
      ? new Date(startDate)
      : new Date(startDate.getTime());
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

export function parseFeaturedUntilEndMs(until?: string | null): number | null {
  const clean = until?.trim();
  if (!clean) return null;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(clean)
    ? `${clean}T23:59:59.999Z`
    : clean;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

export function getFeaturedUntil(editor: {
  slug: string;
  featuredUntil?: string;
}): string | undefined {
  return (
    FEATURED_UNTIL_BY_SLUG[editor.slug]?.trim() ||
    editor.featuredUntil?.trim() ||
    undefined
  );
}

export function isEditorFeatured(
  editor: { slug: string; featuredUntil?: string },
  nowMs: number = BUILD_REFERENCE_MS,
): boolean {
  const endMs = parseFeaturedUntilEndMs(getFeaturedUntil(editor));
  return endMs !== null && nowMs <= endMs;
}

/**
 * Default directory & category sort order:
 * 1. Active 30-day Featured tools first (if multiple, later expiration date first)
 * 2. Permanent Free + Watermark-free score
 * 3. Alphabetical A–Z
 */
export function compareDefaultDirectoryOrder(
  a: {
    slug: string;
    name: string;
    hasFreePlan: boolean | null;
    watermark: string;
    featuredUntil?: string;
  },
  b: {
    slug: string;
    name: string;
    hasFreePlan: boolean | null;
    watermark: string;
    featuredUntil?: string;
  },
  nowMs: number = BUILD_REFERENCE_MS,
): number {
  const aFeatured = isEditorFeatured(a, nowMs);
  const bFeatured = isEditorFeatured(b, nowMs);
  if (aFeatured !== bFeatured) return aFeatured ? -1 : 1;

  if (aFeatured && bFeatured) {
    const aEnd = parseFeaturedUntilEndMs(getFeaturedUntil(a)) ?? 0;
    const bEnd = parseFeaturedUntilEndMs(getFeaturedUntil(b)) ?? 0;
    if (aEnd !== bEnd) return bEnd - aEnd;
  }

  const aScore = (a.hasFreePlan ? 2 : 0) + (a.watermark === "None" ? 2 : 0);
  const bScore = (b.hasFreePlan ? 2 : 0) + (b.watermark === "None" ? 2 : 0);
  return bScore - aScore || a.name.localeCompare(b.name);
}
