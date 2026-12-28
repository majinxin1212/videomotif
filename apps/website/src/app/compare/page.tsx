import { comparisonFaqs } from "@/data/choice-guide";
import { FaqAccordion } from "@/components/directory/faq-accordion";
import { faqSchema, serializeJsonLd } from "@/lib/json-ld";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight, ArrowRightLeft } from "lucide-react";
import { COMPARISON_PAIRS } from "@/data/seo-hubs";
import { getSoftware, SOFTWARE_LIST } from "@/data/software";
import { toComparisonEditor } from "@/data/software-summary";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { CompareBuilder } from "@/components/directory/compare-builder";
import { SoftwareMonogram } from "@/components/directory/software-card";

const COMPARE_TITLE =
  "Video Editing Software Comparison by Feature | VideoMotif";
const COMPARE_DESCRIPTION =
  "Head-to-head comparisons of the most popular video editors, screen recorders, and AI video generators — export limits, watermarks, and total cost.";

export const metadata = pageMetadata(
  "/compare",
  COMPARE_TITLE,
  COMPARE_DESCRIPTION,
);

export default function CompareHubPage() {
  const resolvedPairs = COMPARISON_PAIRS.map((pair) => {
    const left = getSoftware(pair.leftSlug);
    const right = getSoftware(pair.rightSlug);
    if (!left || !right) return null;
    return { pair, left, right };
  }).filter(
    (
      item,
    ): item is {
      pair: (typeof COMPARISON_PAIRS)[number];
      left: NonNullable<ReturnType<typeof getSoftware>>;
      right: NonNullable<ReturnType<typeof getSoftware>>;
    } => item !== null,
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      faqSchema(comparisonFaqs),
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
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Compare Video Software Head-to-Head",
        description: COMPARE_DESCRIPTION,
        url: canonicalUrl("/compare"),
        mainEntity: {
          "@type": "ItemList",
          name: "Video Software Head-to-Head Comparisons",
          numberOfItems: resolvedPairs.length,
          itemListElement: resolvedPairs.map(({ pair, left, right }, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: `${left.name} vs ${right.name}`,
            url: canonicalUrl(`/compare/${pair.slug}`),
          })),
        },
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
        <div className="layout-frame mx-auto flex max-w-[1360px] flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex max-w-3xl flex-col gap-1.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
            >
              <Link href={localePath("/")} className="hover:text-link">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">Compare</span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span className="font-normal text-muted-foreground tabular-nums">
                {COMPARISON_PAIRS.length} head-to-head matchups
              </span>
            </nav>

            <h1>Compare Video Software Head-to-Head</h1>
            <p className="text-sm leading-[22px] text-ink-2 text-pretty">
              Compare free export resolution, watermark conditions, OS support,
              AI features, and 3-year total cost side by side.
            </p>
          </div>

          <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-xl border border-border bg-elevated/95 px-4 py-3.5 shadow-2xs lg:w-[380px]">
            <div className="min-w-0 space-y-0.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.8px] text-primary">
                <ArrowLeftRight size={12} aria-hidden="true" />
                Most Viewed Matchup
              </span>
              <p className="truncate text-[13px] font-semibold text-foreground">
                CapCut vs DaVinci Resolve
              </p>
              <p className="truncate text-xs text-muted-foreground">
                Free 4K exports, watermarks &amp; pricing math
              </p>
            </div>
            <Link
              href={localePath("/compare/capcut-vs-davinci-resolve")}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
            >
              <span>Read</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] space-y-12 pt-7">
        <CompareBuilder
          options={SOFTWARE_LIST.map(toComparisonEditor).sort((a, b) =>
            a.name.localeCompare(b.name),
          )}
          pairs={resolvedPairs.map(
            ({ pair: { slug, leftSlug, rightSlug } }) => ({
              slug,
              leftSlug,
              rightSlug,
            }),
          )}
        />

        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Editorial Matchups
              </span>
              <h2 className="mt-1">Popular Head-to-Head Comparisons</h2>
            </div>
            <Link
              href={localePath("/alternatives")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-link hover:underline"
            >
              <ArrowRightLeft size={13} />
              <span>Browse tool alternatives &amp; switching guides</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {resolvedPairs.map(({ pair, left, right }) => {
              return (
                <Link
                  key={pair.slug}
                  href={localePath(`/compare/${pair.slug}`)}
                  className="group flex flex-col justify-between rounded-2xl border bg-elevated p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <SoftwareMonogram
                        slug={left.slug}
                        name={left.name}
                        monogram={left.monogram}
                        accentColor={left.accentColor}
                        size="sm"
                      />
                      <span className="grid size-6 place-items-center rounded-full bg-brand-gradient text-[10px] font-extrabold text-white">
                        VS
                      </span>
                      <SoftwareMonogram
                        slug={right.slug}
                        name={right.name}
                        monogram={right.monogram}
                        accentColor={right.accentColor}
                        size="sm"
                      />
                    </div>

                    <h3 className="mt-3.5 text-foreground group-hover:text-primary">
                      {left.name} vs {right.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-2">
                      {pair.verdictSummary}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-link">
                    View full comparison <ArrowRight size={13} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
        <div className="max-w-3xl space-y-4">
          <FaqAccordion items={comparisonFaqs} />
          <p className="text-sm leading-6 text-ink-2">
            Find more candidates in the{" "}
            <Link className="text-link hover:underline" href={localePath("/software")}>
              video editing software list
            </Link>{" "}
            or see our{" "}
            <Link className="text-link hover:underline" href={localePath("/blog/one-time-purchase-vs-subscription-video-editors")}>
              three-year cost comparison
            </Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
