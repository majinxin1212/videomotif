import type { MetadataRoute } from "next";
import { SOFTWARE_LIST } from "@/data/software";
import { SOFTWARE_CATEGORIES } from "@/data/categories";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import {
  ALTERNATIVES_HUB_SLUGS,
  COMPARISON_PAIRS,
  EDITORIAL_GUIDES,
} from "@/data/seo-hubs";
import { canonicalUrl } from "@/lib/metadata";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultLastModified = new Date(site.lastUpdated);

  const staticPaths = [
    { path: "/", priority: 1.0, lastModified: defaultLastModified },
    { path: "/categories", priority: 0.9, lastModified: defaultLastModified },
    { path: "/software", priority: 0.85, lastModified: defaultLastModified },
    ...Object.values(BEST_PICK_COLLECTIONS).map((col) => ({
      path: col.path,
      priority: 0.9,
      lastModified: defaultLastModified,
    })),
    { path: "/compare", priority: 0.85, lastModified: defaultLastModified },
    { path: "/alternatives", priority: 0.85, lastModified: defaultLastModified },
    { path: "/blog", priority: 0.85, lastModified: defaultLastModified },
    { path: "/how-we-pick", priority: 0.7, lastModified: defaultLastModified },
    // /submit stays: it is the paid-listing funnel and an indexable landing page.
    { path: "/submit", priority: 0.6, lastModified: defaultLastModified },
    // /advertise is noindex (sponsor sales page) — intentionally excluded.
  ];

  const categoryPaths = SOFTWARE_CATEGORIES.map((cat) => ({
    path: `/categories/${cat.slug}`,
    priority: 0.85,
    lastModified: defaultLastModified,
  }));

  const softwarePaths = SOFTWARE_LIST.map((ed) => ({
    path: `/software/${ed.slug}`,
    priority: 0.8,
    lastModified: new Date(ed.checkedAt),
  }));

  const alternativePaths = ALTERNATIVES_HUB_SLUGS.map((slug) => ({
    path: `/alternatives/${slug}`,
    priority: 0.8,
    lastModified: defaultLastModified,
  }));

  const comparePaths = COMPARISON_PAIRS.map((pair) => ({
    path: `/compare/${pair.slug}`,
    priority: 0.8,
    lastModified: defaultLastModified,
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
