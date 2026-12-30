import { freePlatformLabel, platformLabel, supportLabel } from "@/data/editor-limits";
import { site } from "@/config/site";
import { SOFTWARE_CATEGORIES } from "@/data/categories";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import {
  ALTERNATIVES_HUB_SLUGS,
  COMPARISON_PAIRS,
  EDITORIAL_GUIDES,
} from "@/data/seo-hubs";
import { SOFTWARE_LIST, getSoftware } from "@/data/software";
import { canonicalUrl } from "@/lib/metadata";

export async function GET() {
  const fullTxtUrl = new URL("/llms-full.txt", site.url).href;

  const categoriesSection = SOFTWARE_CATEGORIES.map(
    (cat) =>
      `- [${cat.h1}](${canonicalUrl(`/categories/${cat.slug}`)}): ${cat.seoDescription}`,
  ).join("\n");

  const collectionsSection = Object.values(BEST_PICK_COLLECTIONS)
    .map(
      (col) =>
        `- [${col.h1}](${canonicalUrl(col.path)}): ${col.seoDescription}`,
    )
    .join("\n");

  const comparisonsSection = COMPARISON_PAIRS.map((pair) => {
    const left = getSoftware(pair.leftSlug);
    const right = getSoftware(pair.rightSlug);
    const title =
      left && right ? `${left.name} vs ${right.name}` : pair.seoTitle;
    return `- [${title}](${canonicalUrl(`/compare/${pair.slug}`)}): ${pair.verdictSummary}`;
  }).join("\n");

  const alternativesSection = ALTERNATIVES_HUB_SLUGS.map((slug) => {
    const ed = getSoftware(slug);
    if (!ed) return null;
    return `- [Best ${ed.name} Alternatives](${canonicalUrl(`/alternatives/${ed.slug}`)}): Verified replacements for ${ed.name} compared by export resolution, watermark policy, and cost.`;
  })
    .filter(Boolean)
    .join("\n");

  const guidesSection = EDITORIAL_GUIDES.map(
    (g) => `- [${g.title}](${canonicalUrl(`/blog/${g.slug}`)}): ${g.excerpt}`,
  ).join("\n");

  const softwareSection = SOFTWARE_LIST.map(
    (ed) =>
      `- [${ed.name}](${canonicalUrl(`/software/${ed.slug}`)}): ${ed.pricingModel} | ${ed.limitedFreeAccess ? "Free access: Limited account" : `Permanent free: ${freePlatformLabel(ed) ?? supportLabel(ed.hasFreePlan)}`} | Free output: ${ed.freeExportMax} | Watermark: ${ed.watermark === "None" && ed.hasFreePlan === false ? "None on paid exports" : ed.watermark} | Platforms: ${ed.platforms.map(p => platformLabel(p, ed.appleSiliconOnly)).join(", ")}`,
  ).join("\n");

  const content = `# ${site.name} — Best Video Editing Software Directory

> ${site.name} is an independent video editing software comparison directory auditing ${SOFTWARE_LIST.length} video editors, AI video studios, and screen recorders by permanent free export limits, watermark trigger rules, account requirements, OS support, and 3-year total cost. Expiring free trials never qualify as free plans. Last verified: ${site.lastUpdated}.

For complete machine-readable specifications, pricing tiers, pros/trade-offs, and FAQ answers across all ${SOFTWARE_LIST.length} tools, read:
- [Complete Software Specification Matrix (llms-full.txt)](${fullTxtUrl})
- [How We Compare Video Editors (Editorial Methodology)](${canonicalUrl("/how-we-pick")})
- [Full Interactive Software Directory](${canonicalUrl("/software")})

## Software Categories

- [All Video Software Categories](${canonicalUrl("/categories")})
${categoriesSection}

## Curated Best Picks by Use Case

- [Best Video Editing Software (Homepage Shortlist)](${canonicalUrl("/")}): Compare top video editors by device, budget, free export resolution, and watermark policies.
${collectionsSection}

## Head-to-Head Comparisons

- [All Video Software Comparisons](${canonicalUrl("/compare")})
${comparisonsSection}

## Switching & Alternatives Guides

- [All Video Software Alternatives](${canonicalUrl("/alternatives")})
${alternativesSection}

## Blog, Buying Guides & Playbooks

- [All Blog Posts, Guides & Workflows](${canonicalUrl("/blog")})
${guidesSection}

## Software Profiles (${SOFTWARE_LIST.length} Tools)

${softwareSection}
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
