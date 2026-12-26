import { requirePublishedListings } from "@/lib/submissions/published";
import { PublishedProfile } from "./published-profile";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSoftware } from "@/data/software";
import { pageMetadata } from "@/lib/metadata";
import { frame } from "./detail-styles";
import { softwareStructuredData } from "./structured-data";
import { relatedContent } from "./related-content";
import { DetailHero } from "./detail-hero";
import {
  Overview,
  ExportLimits,
  Features,
  Workflow,
  Tradeoffs,
} from "./software-overview";
import { Pricing, Faq } from "./pricing-and-faq";
import { SpecSheet } from "./spec-sheet";
import { Comparisons } from "./comparisons";
import { Alternatives } from "./alternatives";

type Props = { params: Promise<{ slug: string }> };

// Refunds can arrive via callbacks, reconciliation or manual operations.
// Never serve an old published profile while regenerating in the background.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) {
    const [row] = await requirePublishedListings(slug);
    return row
      ? pageMetadata(
          "/software/" + slug,
          row.name + " | VideoMotif",
          row.tagline,
        )
      : {};
  }

  const fullTitle = `${editor.name}: Pricing, Watermark & Limits | VideoMotif`;
  const title =
    fullTitle.length <= 60
      ? fullTitle
      : `${editor.name}: Pricing & Limits | VideoMotif`;

  const platformsList = editor.platforms.slice(0, 3).join(", ");
  const rawDescription = `Check ${editor.name} free plan rules, ${editor.freeExportMax} export limits, watermark policy, pricing tiers, OS support (${platformsList}), and alternatives.`;
  const description =
    rawDescription.length <= 158
      ? rawDescription
      : `${rawDescription.slice(0, 155).trimEnd()}...`;

  return pageMetadata(`/software/${editor.slug}`, title, description, {
    image: `/previews/${editor.slug}.jpg`,
    imageAlt: `${editor.name} interface preview`,
  });
}

export default async function SoftwareDetailPage({ params }: Props) {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) {
    const [row] = await requirePublishedListings(slug);
    if (!row) notFound();
    return <PublishedProfile row={row} />;
  }

  const {
    sectionTabs,
    links,
    matchingComparisons,
    alternatives,
    hasAlternativesHub,
  } = relatedContent(editor);
  const jsonLd = softwareStructuredData(editor);
  return (
    <div className="bg-subtle pb-12 text-[13px] leading-5 text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <DetailHero editor={editor} sectionTabs={sectionTabs} />
      <div
        className={`${frame} grid grid-cols-1 items-start gap-6 py-8 lg:grid-cols-12`}
      >
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
          <Overview editor={editor} />
          <ExportLimits editor={editor} />
          <Features editor={editor} />
          <Workflow editor={editor} />
          <Tradeoffs editor={editor} />
          <Pricing editor={editor} />
          <Faq editor={editor} />
        </div>
        <SpecSheet editor={editor} links={links} />
      </div>
      <Comparisons editor={editor} matchingComparisons={matchingComparisons} />
      <Alternatives
        editor={editor}
        alternatives={alternatives}
        hasAlternativesHub={hasAlternativesHub}
      />
    </div>
  );
}
