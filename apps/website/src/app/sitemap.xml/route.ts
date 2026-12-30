import { isListingSlug, sitemapListings } from "@/lib/submissions/published";
import type { MetadataRoute } from "next";
import { SOFTWARE_LIST } from "@/data/software";
import { getAlternativeGuide } from "@/data/alternatives-content";
import { SOFTWARE_CATEGORIES } from "@/data/categories";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import {
  ALTERNATIVES_HUB_SLUGS,
  COMPARISON_PAIRS,
  EDITORIAL_GUIDES,
} from "@/data/seo-hubs";
import { canonicalUrl } from "@/lib/metadata";
import { site } from "@/config/site";
import { directoryUpdatedAt } from "@/data/directory-dates";

export const dynamic = "force-dynamic";
async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const defaultLastModified = new Date(site.lastUpdated);

  const staticPaths = [
    { path: "/", priority: 1.0, lastModified: defaultLastModified },
    { path: "/categories", priority: 0.9, lastModified: new Date(directoryUpdatedAt.categories) },
    { path: "/software", priority: 0.85, lastModified: new Date(directoryUpdatedAt.software) },
    ...Object.values(BEST_PICK_COLLECTIONS).map((col) => ({
      path: col.path,
      priority: 0.9,
      lastModified: new Date(col.updatedAt ?? site.lastUpdated),
    })),
    { path: "/compare", priority: 0.85, lastModified: new Date(directoryUpdatedAt.compare) },
    {
      path: "/alternatives",
      priority: 0.85,
      lastModified: defaultLastModified,
    },
    { path: "/blog", priority: 0.85, lastModified: defaultLastModified },
    { path: "/how-we-pick", priority: 0.7, lastModified: new Date(directoryUpdatedAt.methodology) },
    { path: "/pricing", priority: 0.6, lastModified: defaultLastModified },
    { path: "/submit", priority: 0.6, lastModified: defaultLastModified },
    // /advertise is noindex (sponsor sales page) — intentionally excluded.
  ];

  const categoryPaths = SOFTWARE_CATEGORIES.map((cat) => ({
    path: `/categories/${cat.slug}`,
    priority: 0.85,
    lastModified: new Date(cat.updatedAt ?? site.lastUpdated),
  }));

  const softwarePaths = SOFTWARE_LIST.map((ed) => ({
    path: `/software/${ed.slug}`,
    priority: 0.8,
    lastModified: new Date(ed.updatedAt ?? ed.checkedAt),
  }));

  // Match the beforeFiles rewrite. Built-in pages own their URLs.
  const seen = new Set(SOFTWARE_LIST.map(editor => editor.slug));
  for (const { slug, published_at } of await sitemapListings()) {
    if (!isListingSlug(slug) || seen.has(slug)) continue;
    seen.add(slug);
    softwarePaths.push({
      path: `/software/${slug}`,
      priority: 0.8,
      lastModified: new Date(published_at),
    });
  }

  const alternativePaths = ALTERNATIVES_HUB_SLUGS.map((slug) => ({
    path: `/alternatives/${slug}`,
    priority: 0.8,
    lastModified: new Date(getAlternativeGuide(slug)?.updatedAt ?? site.lastUpdated),
  }));

  const comparePaths = COMPARISON_PAIRS.map((pair) => ({
    path: `/compare/${pair.slug}`,
    priority: 0.8,
    lastModified: new Date(pair.updatedAt ?? site.lastUpdated),
  }));

  const guidePaths = EDITORIAL_GUIDES.map((g) => ({
    path: `/blog/${g.slug}`,
    priority: 0.8,
    lastModified: new Date(g.updatedAt),
  }));

  return [
    ...staticPaths,
    ...categoryPaths,
    ...softwarePaths,
    ...alternativePaths,
    ...comparePaths,
    ...guidePaths,
  ].map(({ path, priority, lastModified }) => ({
    url: canonicalUrl(path),
    lastModified,
    changeFrequency: "weekly",
    priority,
  }));
}

export async function GET() {
  try {
    const rows = await sitemap();
    const urls = rows.map(
      ({ url, lastModified, changeFrequency, priority }) => {
        const loc = url
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;");
        const modified = new Date(lastModified!).toISOString();
        return `<url><loc>${loc}</loc><lastmod>${modified}</lastmod><changefreq>${changeFrequency}</changefreq><priority>${priority}</priority></url>`;
      },
    );
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`,
      {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=0, must-revalidate",
        },
      },
    );
  } catch {
    // Never submit a partial directory as an authoritative removal list.
    console.error("[sitemap] Cannot build complete sitemap");
    return new Response("Sitemap temporarily unavailable.", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
}
