import { platformLabel } from "@/data/editor-limits";
import { EditorChoices } from "@/components/directory/choice-guide";
import { faqSchema, serializeJsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import {
  ALTERNATIVES_HUB_SLUGS,
  COMPARISON_PAIRS,
  getComparisonPair,
} from "@/data/seo-hubs";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { getSoftware } from "@/data/software";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import {
  SoftwareMonogram,
  WatermarkBadge,
} from "@/components/directory/software-card";
import { FaqAccordion } from "@/components/directory/faq-accordion";

type Props = { params: Promise<{ pair: string }> };

export function generateStaticParams() {
  return COMPARISON_PAIRS.map((p) => ({ pair: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pair: slug } = await params;
  const pair = getComparisonPair(slug);
  if (!pair) return {};
  return pageMetadata(
    `/compare/${pair.slug}`,
    pair.seoTitle,
    pair.seoDescription,
  );
}

export default async function DynamicComparePage({ params }: Props) {
  const { pair: slug } = await params;
  const pair = getComparisonPair(slug);
  if (!pair) notFound();

  const left = getSoftware(pair.leftSlug);
  const right = getSoftware(pair.rightSlug);
  if (!left || !right) notFound();

  const rows = [
    { label: "Best for", left: left.bestFor, right: right.bestFor },
    {
      label: "Platforms",
      left: left.platforms.map(p => platformLabel(p, left.appleSiliconOnly)).join(", "),
      right: right.platforms.map(p => platformLabel(p, right.appleSiliconOnly)).join(", "),
    },
    {
      label: "Pricing model",
      left: pair.pricingComparison?.left ?? left.pricingModel,
      right: pair.pricingComparison?.right ?? right.pricingModel,
    },
    {
      label: "Free output",
      left: left.freeExportMax,
      right: right.freeExportMax,
    },
    {
      label: "Watermark rule",
      left: left.watermarkConditions,
      right: right.watermarkConditions,
    },
    {
      label: "Account required",
      left: left.accountRequired,
      right: right.accountRequired,
    },
    {
      label: "Browser supported",
      left: left.browserSupported ? "Yes (Web app)" : "Desktop / App only",
      right: right.browserSupported ? "Yes (Web app)" : "Desktop / App only",
    },
    {
      label: "AI & Auto Captions",
      left: left.aiQuota,
      right: right.aiQuota,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: canonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Compare",
            item: canonicalUrl("/compare"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${left.name} vs ${right.name}`,
            item: canonicalUrl(`/compare/${pair.slug}`),
          },
        ],
      },
      faqSchema(pair.faqs),
    ],
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <section className="hero-ambient-glow py-7">
        <div className="layout-frame mx-auto flex max-w-[1240px] flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-2">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
            >
              <Link href={localePath("/")} className="hover:text-link">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href={localePath("/compare")} className="hover:text-link">
                Compare
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">
                {left.name} vs {right.name}
              </span>
            </nav>

            <h1>
              {left.name} vs {right.name}
            </h1>
            <p className="text-sm leading-[22px] text-ink-2 text-pretty">
              {pair.intro}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 font-mono text-xs text-muted-foreground">
              <Link
                href={localePath("/how-we-pick")}
                className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-link"
              >
                <ShieldCheck size={14} className="text-primary" />
                Updated {pair.updatedAt ?? site.lastUpdated}
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 self-start rounded-2xl border border-border bg-elevated/95 px-4 py-3 shadow-2xs lg:self-center">
            <div className="flex items-center gap-2.5">
              <SoftwareMonogram
                slug={left.slug}
                name={left.name}
                monogram={left.monogram}
                accentColor={left.accentColor}
                size="sm"
              />
              <span className="text-xs font-bold text-foreground">
                {left.name}
              </span>
            </div>
            <span className="grid size-7 place-items-center rounded-full bg-brand-gradient text-[10px] font-extrabold text-white shadow-xs">
              VS
            </span>
            <div className="flex items-center gap-2.5">
              <SoftwareMonogram
                slug={right.slug}
                name={right.name}
                monogram={right.monogram}
                accentColor={right.accentColor}
                size="sm"
              />
              <span className="text-xs font-bold text-foreground">
                {right.name}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1240px] space-y-12 pt-8">
        {/* Quick Verdict Cards */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border bg-elevated p-6 shadow-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2>Choose {left.name} if…</h2>
              <WatermarkBadge watermark={left.watermark} />
            </div>
            <p className="text-sm leading-6 text-ink-2">{pair.leftWinsFor}</p>
            <ul className="space-y-1.5 pt-1 text-xs text-ink-2">
              {left.pros.slice(0, 3).map((pro) => (
                <li key={pro} className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href={localePath(`/software/${left.slug}`)}
                className="inline-flex h-9 items-center rounded-lg border bg-subtle px-3.5 text-xs font-semibold text-foreground hover:bg-secondary-active"
              >
                Full {left.name} Profile
              </Link>
              {ALTERNATIVES_HUB_SLUGS.includes(left.slug) && (
                <Link
                  href={localePath(`/alternatives/${left.slug}`)}
                  className="inline-flex h-9 items-center rounded-lg border bg-subtle px-3.5 text-xs font-semibold text-foreground hover:bg-secondary-active"
                >
                  {left.name} Alternatives
                </Link>
              )}
              <a
                href={getOutboundUrl(left.slug, left.officialUrl)}
                target="_blank"
                rel={getOutboundRel(left.slug)}
                className="btn-brand inline-flex h-9 items-center gap-1 rounded-lg px-3.5 text-xs font-semibold"
              >
                Visit {left.name} <ArrowUpRight size={13} />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border bg-elevated p-6 shadow-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2>Choose {right.name} if…</h2>
              <WatermarkBadge watermark={right.watermark} />
            </div>
            <p className="text-sm leading-6 text-ink-2">{pair.rightWinsFor}</p>
            <ul className="space-y-1.5 pt-1 text-xs text-ink-2">
              {right.pros.slice(0, 3).map((pro) => (
                <li key={pro} className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href={localePath(`/software/${right.slug}`)}
                className="inline-flex h-9 items-center rounded-lg border bg-subtle px-3.5 text-xs font-semibold text-foreground hover:bg-secondary-active"
              >
                Full {right.name} Profile
              </Link>
              {ALTERNATIVES_HUB_SLUGS.includes(right.slug) && (
                <Link
                  href={localePath(`/alternatives/${right.slug}`)}
                  className="inline-flex h-9 items-center rounded-lg border bg-subtle px-3.5 text-xs font-semibold text-foreground hover:bg-secondary-active"
                >
                  {right.name} Alternatives
                </Link>
              )}
              <a
                href={getOutboundUrl(right.slug, right.officialUrl)}
                target="_blank"
                rel={getOutboundRel(right.slug)}
                className="btn-brand inline-flex h-9 items-center gap-1 rounded-lg px-3.5 text-xs font-semibold"
              >
                Visit {right.name} <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </section>

        {/* Full Spec Table */}
        <EditorChoices guide={pair.choices} />

        <section className="space-y-4">
          <h2>
            Spec-by-Spec Comparison
          </h2>
          <div className="overflow-x-auto rounded-2xl border bg-elevated shadow-card">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-subtle text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="w-44 px-5 py-3.5 font-semibold">Feature</th>
                  <th className="px-5 py-3.5 font-bold text-foreground">
                    {left.name}
                  </th>
                  <th className="px-5 py-3.5 font-bold text-foreground">
                    {right.name}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="align-top">
                    <td className="px-5 py-3.5 text-xs font-semibold text-foreground">
                      {row.label}
                    </td>
                    <td className="px-5 py-3.5 text-xs leading-5 text-ink-2">
                      {row.left}
                    </td>
                    <td className="px-5 py-3.5 text-xs leading-5 text-ink-2">
                      {row.right}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs */}
        <section className="pt-10">
          <FaqAccordion items={pair.faqs} />
        </section>
      </div>
    </div>
  );
}
