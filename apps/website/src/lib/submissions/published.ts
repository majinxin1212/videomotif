import { cache } from "react";
import { paymentDatabase } from "@/lib/payments/database";
import { toolWebsite } from "./presentation";
import type { Listing, ListingCard } from "./publication";

const cardFields =
  "slug,name,official_url,tagline,category,platforms,pricing_model,free_export_max,watermark,account_required,ai_editing,auto_captions,beginner_friendly,featured_until";

async function loadListings<T extends { official_url: string }>(
  fields: string,
  slug?: string,
): Promise<T[]> {
  const db = paymentDatabase();
  const rows: T[] = [];
  for (let offset = 0; ; offset += 500) {
    const query = db.from("live_listings").select(fields).order("slug");
    if (slug) query.eq("slug", slug);
    const { data, error } = await query
      .range(offset, offset + 499)
      .abortSignal(AbortSignal.timeout(3500))
      .overrideTypes<T[], { merge: false }>();
    if (error || !data) throw new Error("Database unavailable");
    for (const row of data) {
      if (toolWebsite(row.official_url)) rows.push(row);
    }
    if (data.length < 500) return rows;
  }
}

export function isListingSlug(slug: string) {
  return typeof slug === "string" && slug.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}

export const requirePublishedListings = cache(async (slug: string) => {
  if (!isListingSlug(slug)) return [];
  return loadListings<Listing>(
    cardFields + ",published_at,description,pricing_url",
    slug,
  );
});

export function sitemapListings() {
  return loadListings<Pick<Listing, "slug" | "published_at" | "official_url">>(
    "slug,published_at,official_url",
  );
}

export const publishedListings = cache(async () => {
  try {
    return await loadListings<ListingCard>(cardFields);
  } catch {
    console.error("Could not load published listings");
    return null;
  }
});
