import { serializeJsonLd } from "@/lib/json-ld";
import { SponsorStrip } from "@/components/directory/sponsor-strip";
import { site } from "@/config/site";
import { getHomePageData } from "@/data/home";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { HomeDirectoryGrid } from "@/components/directory/home-directory-grid";
import { RatingsBoard } from "@/components/directory/ratings-board";
import { HomeHero } from "@/components/home/home-hero";
import { FeaturedBentoSection } from "@/components/home/featured-bento-section";
import { FounderCtaBar } from "@/components/home/founder-cta-bar";
import { MatchupsAndGuidesSection } from "@/components/home/matchups-and-guides-section";
import { WorkflowIndexSection } from "@/components/home/workflow-index-section";

const HOME_TITLE = "Best Video Editing Software Compared | VideoMotif";
const HOME_DESCRIPTION =
  "Compare video editing software by price, platform, features, and free export limits. See which editors let you export without a watermark.";

export const metadata = pageMetadata("/", HOME_TITLE, HOME_DESCRIPTION);

export default function HomePage() {
  const {
    totalToolsCount,
    leadPick,
    secondaryPicks,
    directoryPreviewItems,
    shortcutCounts,
    topComparisons,
    totalComparisonsCount,
    topGuides,
    categoryIndexGroups,
  } = getHomePageData();

  const homeUrl = canonicalUrl("/");
  const featuredTools = [leadPick, ...secondaryPicks.map((p) => p.editor)];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        name: site.name,
        url: homeUrl,
        description: HOME_DESCRIPTION,
        publisher: { "@id": `${homeUrl}#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${canonicalUrl("/software")}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${homeUrl}#organization`,
        name: site.name,
        url: homeUrl,
        logo: {
          "@type": "ImageObject",
          url: new URL("/videomotif-icon.svg", site.url).href,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${homeUrl}#featured-tools`,
        name: "Featured Video Editing Software",
        numberOfItems: featuredTools.length,
        itemListElement: featuredTools.map((ed, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: ed.name,
          url: canonicalUrl(`/software/${ed.slug}`),
        })),
      },
    ],
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <HomeHero totalToolsCount={totalToolsCount} counts={shortcutCounts} />

      <div className="layout-frame mx-auto max-w-[1360px] space-y-16 pt-8">
        <FeaturedBentoSection
          leadPick={leadPick}
          secondaryPicks={secondaryPicks}
        />

        <SponsorStrip />

        <HomeDirectoryGrid
          items={directoryPreviewItems}
          totalCount={totalToolsCount}
        />

        <FounderCtaBar />

        <MatchupsAndGuidesSection
          topComparisons={topComparisons}
          totalComparisonsCount={totalComparisonsCount}
          topGuides={topGuides}
        />

        <RatingsBoard />

        <WorkflowIndexSection
          groups={categoryIndexGroups}
          totalToolsCount={totalToolsCount}
        />
      </div>
    </div>
  );
}
