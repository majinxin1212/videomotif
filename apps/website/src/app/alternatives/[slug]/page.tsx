import { serializeJsonLd } from "@/lib/json-ld";
import { SponsorStrip } from "@/components/directory/sponsor-strip";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  Compass,
  ShieldCheck,
} from "lucide-react";
import {
  ALTERNATIVES_HUB_SLUGS,
  getAlternativesForEditor,
} from "@/data/seo-hubs";
import { getAlternativeGuide } from "@/data/alternatives-content";
import { getSoftware } from "@/data/software";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { CompareTable } from "@/components/directory/compare-table";
import {
  SoftwareCard,
  SoftwareMonogram,
} from "@/components/directory/software-card";
import { FaqAccordion } from "@/components/directory/faq-accordion";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ALTERNATIVES_HUB_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) return {};
  const guide = getAlternativeGuide(slug);
  return pageMetadata(
    `/alternatives/${editor.slug}`,
    guide?.seoTitle ??
      `Best ${editor.name} Alternatives (Free, No Watermark & Pro) | VideoMotif`,
    guide?.seoDescription ??
      `Compare the top ${editor.name} alternatives by free export resolution, watermark policy, OS support, and pricing.`,
  );
}

export default async function DynamicAlternativesPage({ params }: Props) {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) notFound();

  const guide = getAlternativeGuide(editor.slug);
  const alternatives = getAlternativesForEditor(editor.slug);

  const faqs = guide?.faqs ?? [
    {
      question: `What is the best free alternative to ${editor.name}?`,
      answer: `${alternatives[0]?.name ?? "DaVinci Resolve"} is a leading alternative to ${editor.name} depending on your platform and workflow.`,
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
            name: "Alternatives",
            item: canonicalUrl("/alternatives"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${editor.name} Alternatives`,
            item: canonicalUrl(`/alternatives/${editor.slug}`),
          },
        ],
      },
      {
        "@type": "ItemList",
        name: `Best ${editor.name} Alternatives`,
        itemListElement: alternatives.map((alt, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: alt.name,
          url: canonicalUrl(`/software/${alt.slug}`),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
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

      <section className="hero-ambient-glow py-7">
        <div className="layout-frame mx-auto max-w-[1360px] space-y-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
          >
            <Link href={localePath("/")} className="hover:text-link">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={localePath("/alternatives")}
              className="hover:text-link"
            >
              Alternatives
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{editor.name} Alternatives</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <SoftwareMonogram
                slug={editor.slug}
                name={editor.name}
                monogram={editor.monogram}
                accentColor={editor.accentColor}
                size="lg"
              />
              <div className="max-w-2xl space-y-1.5">
                <h1>Best {editor.name} Alternatives</h1>
                <p className="text-sm leading-[22px] text-ink-2 text-pretty">
                  {guide?.heroIntro ??
                    `Compare the top ${alternatives.length} verified replacements for ${editor.name} by export resolution, watermark policy, and total cost.`}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-1.5 rounded-xl border border-border bg-elevated/95 px-4 py-3 font-mono text-xs shadow-2xs lg:w-[320px]">
              <Link
                href={localePath("/how-we-pick")}
                className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-link"
              >
                <ShieldCheck size={14} className="shrink-0 text-primary" />
                <span>Specs verified · {site.lastUpdated}</span>
              </Link>
              <Link
                href={localePath(`/software/${editor.slug}`)}
                className="inline-flex items-center gap-1 font-semibold text-link hover:underline"
              >
                <span>Read full {editor.name} profile</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] space-y-14 pt-8">
        {/* Bespoke "Why Creators Leave" + Migration Reality Check */}
        {guide && (
          <section className="space-y-5">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Workflow Trade-offs
              </p>
              <h2>
                When Creators Look for {editor.name} Alternatives
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {guide.whyPeopleLeave.map((reason) => (
                <div
                  key={reason.title}
                  className="rounded-2xl border border-border/80 bg-elevated p-5 space-y-2"
                >
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-warning-text">
                    <AlertTriangle size={14} className="shrink-0" />
                    <span>{reason.title}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-6 text-ink-2">
                    {reason.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border bg-subtle/80 p-5">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-elevated border text-primary">
                <ArrowRightLeft size={16} />
              </div>
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Before You Switch — Migration Reality Check
                </p>
                <p className="text-xs sm:text-sm leading-6 text-ink-2">
                  {guide.migrationNote}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Bespoke Best Replacement by Switching Goal */}
        {guide && guide.scenarioPicks.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Compass size={18} className="text-primary" />
              <h2>
                Best {editor.name} Replacement by Goal
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {guide.scenarioPicks.map((pick) => {
                const target = getSoftware(pick.slug);
                if (!target) return null;
                return (
                  <Link
                    key={pick.slug + pick.goal}
                    href={localePath(`/software/${target.slug}`)}
                    className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-elevated p-5 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-card"
                  >
                    <div className="space-y-3">
                      <span className="inline-block font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                        {pick.goal}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <SoftwareMonogram
                          slug={target.slug}
                          name={target.name}
                          monogram={target.monogram}
                          accentColor={target.accentColor}
                          size="sm"
                        />
                        <h3 className="text-foreground group-hover:text-primary">
                          {target.name}
                        </h3>
                      </div>
                      <p className="text-xs leading-5 text-ink-2">
                        {pick.reason}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-foreground group-hover:text-primary">
                      Inspect specs <ArrowRight size={13} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Full Alternative Cards */}
        <section className="space-y-4 pt-10">
          <h2>
            All {alternatives.length} Verified {editor.name} Alternatives
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {alternatives.map((alt) => (
              <SoftwareCard key={alt.slug} editor={alt} />
            ))}
          </div>
        </section>

        <SponsorStrip />

        {/* Side-by-Side Spec Table */}
        <section className="space-y-4 pt-10">
          <h2>
            Side-by-Side Spec Comparison
          </h2>
          <CompareTable editors={[editor, ...alternatives.slice(0, 5)]} />
        </section>

        {/* Bespoke FAQs */}
        <section className="pt-10">
          <FaqAccordion items={faqs} />
        </section>
      </div>
    </div>
  );
}
