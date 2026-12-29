import { platformLabel } from "@/data/editor-limits";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSoftware, SOFTWARE_LIST } from "@/data/software";
import { serializeJsonLd } from "@/lib/json-ld";
import { pageMetadata } from "@/lib/metadata";
import { frame } from "./detail-styles";
import { softwareStructuredData } from "./structured-data";
import { relatedContent } from "./related-content";
import { SectionNav } from "./section-nav";
import { DetailHero } from "./detail-hero";
import {
  Overview,
  ExportLimits,
  Features,
  Workflow,
  Tradeoffs,
} from "./software-overview";
import { Pricing, Requirements, Faq } from "./pricing-and-faq";
import { SpecSheet } from "./spec-sheet";
import { Comparisons } from "./comparisons";
import { Alternatives } from "./alternatives";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SOFTWARE_LIST.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) notFound();

  const fullTitle = editor.detailIntro?.seoTitle
    ? `${editor.detailIntro.seoTitle} | VideoMotif`
    : `${editor.name}: Pricing, Watermark & Limits | VideoMotif`;
  const title =
    editor.detailIntro?.seoTitle || fullTitle.length <= 60
      ? fullTitle
      : `${editor.name}: Pricing & Limits | VideoMotif`;

  const platformsList = editor.platforms.slice(0, 3).map(p => platformLabel(p, editor.appleSiliconOnly)).join(", ");
  const rawDescription = editor.detailIntro?.seoTitle
    ? editor.detailIntro.summary
    : editor.freeExportMax === "No free plan"
      ? `${editor.name} pricing and supported devices. ${editor.tagline}`
      : `Compare ${editor.name} plans on ${platformsList}. Check free access, output limits, watermarks and alternatives before you edit.`;
  const description =
    rawDescription.length <= 158
      ? rawDescription
      : `${rawDescription.slice(0, 155).trimEnd()}...`;

  return pageMetadata(`/software/${editor.slug}`, title, description, {
    image: `/previews/${editor.slug}.jpg`,
    imageAlt: `${editor.name} preview`,
  });
}

export default async function SoftwareDetailPage({ params }: Props) {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) notFound();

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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <DetailHero editor={editor} />
      <SectionNav name={editor.name} tabs={sectionTabs} />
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
          <Requirements editor={editor} />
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
