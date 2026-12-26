import { cache } from "react";
import { paymentDatabase } from "@/lib/payments/database";
import { toolWebsite } from "./presentation";
import type { Listing } from "./publication";

const fields =
  "slug,name,official_url,tagline,published_at,description,pricing_url,category,platforms,pricing_model,free_export_max,watermark,account_required,ai_editing,auto_captions,beginner_friendly,featured_until";
export const requirePublishedListings = cache(
  async (slug?: string): Promise<Listing[]> => {
    if (
      slug !== undefined &&
      (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80)
    )
      return [];
    const db = paymentDatabase();
    const rows: Listing[] = [];
    for (let offset = 0; ; offset += 500) {
      const query = db.from("live_listings").select(fields).order("slug");
      if (slug) query.eq("slug", slug);
      const { data, error } = await query
        .range(offset, offset + 499)
        .abortSignal(AbortSignal.timeout(3500));
      if (error || !data) throw new Error("Database unavailable");
      rows.push(...data.filter((row) => toolWebsite(row.official_url)));
      if (data.length < 500) return rows;
    }
  },
);

export const publishedListings = cache(async (slug?: string) => {
  try {
    return await requirePublishedListings(slug);
  } catch {
    console.error("Could not load published listings");
    return [];
  }
});
