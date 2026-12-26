import { serializeJsonLd } from "@/lib/json-ld";
import { requestTime } from "@/lib/request-time";
import { publishedListings } from "@/lib/submissions/published";
import { toListingCard } from "@/lib/submissions/publication";
import {
  isEditorFeatured,
  compareDefaultDirectoryOrder,
} from "@/data/featured";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  SlidersHorizontal,
  Target,
} from "lucide-react";
import { site } from "@/config/site";
import {
  SOFTWARE_CATEGORIES,
  getCategoryBySlug,
  getEditorsForCategory,
} from "@/data/categories";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { CompareTable } from "@/components/directory/compare-table";
import { FaqAccordion } from "@/components/directory/faq-accordion";
import { SoftwareCard } from "@/components/directory/software-card";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  return pageMetadata(
    `/categories/${category.slug}`,
    category.seoTitle,
    category.seoDescription,
  );
}

export default async function CategoryDetailPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const curated = getEditorsForCategory(category);
  const listings = (await publishedListings()) ?? [];
  const editors = [
    ...curated,
    ...listings.map(toListingCard).filter(category.matches),
  ].sort((a, b) => compareDefaultDirectoryOrder(a, b, requestTime()));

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
            name: "Categories",
            item: canonicalUrl("/categories"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.label,
            item: canonicalUrl(`/categories/${category.slug}`),
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: category.h1,
        description: category.seoDescription,
        url: canonicalUrl(`/categories/${category.slug}`),
        mainEntity: {
          "@type": "ItemList",
          name: category.h1,
          numberOfItems: editors.length,
          itemListElement: editors.map((ed, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: ed.name,
            url: canonicalUrl(`/software/${ed.slug}`),
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: category.faqs.map((faq) => ({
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
    <div className="min-h-screen bg-subtle pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />

      {/* Top Warm-Ivory Editorial Band (matches CollectionPage Hero UI) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/75 via-elevated to-elevated dark:from-brand-500/[0.08] dark:via-page dark:to-page">
        <div
          className="hero-editorial-grid pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="layout-frame relative mx-auto flex max-w-[1360px] flex-col gap-3 py-7">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.8px] text-ink-2"
          >
            <Link
              href={localePath("/")}
              className="transition-colors hover:text-link"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={localePath("/categories")}
              className="transition-colors hover:text-link"
            >
              Categories
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{category.label}</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex max-w-2xl flex-col gap-2">
              <h1 className="text-balance text-foreground">{category.h1}</h1>
              <p className="text-sm leading-[22px] text-pretty text-ink-2">
                {category.intro}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-xs text-muted-foreground">
                <Link
                  href={localePath("/how-we-pick")}
                  className="inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors hover:text-link"
                >
                  <BadgeCheck
                    size={15}
                    className="shrink-0 text-success-text"
                    aria-hidden="true"
                  />
                  <span>
                    Verified · {editors.length} tools · {site.lastUpdated}
                  </span>
                </Link>
                <Link
                  href={localePath("/software")}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-elevated px-2.5 py-1 font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
                >
                  <SlidersHorizontal size={12} aria-hidden="true" />
                  <span>Multi-spec filters</span>
                </Link>
              </div>
            </div>

            {/* Companion Buying Check Card (1:1 swappable with targeted sponsor slot) */}
            <div className="flex w-full shrink-0 items-start gap-3 rounded-xl border border-border bg-elevated p-4 shadow-sm lg:w-[400px]">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                <Target size={17} aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs font-semibold tracking-[0.8px] text-primary uppercase">
                  Buyer&apos;s Check
                </span>
                <p className="text-[13px] leading-5 font-medium text-pretty text-foreground">
                  {category.buyingTip}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] space-y-10 pt-6">
        {/* Sibling Category Switcher Pills */}
        <nav
          aria-label="Switch software category"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {SOFTWARE_CATEGORIES.map((item) => {
            const active = item.slug === category.slug;
            return (
              <Link
                key={item.slug}
                href={localePath(`/categories/${item.slug}`)}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                    : "bg-elevated text-ink-2 hover:border-border-strong hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Category Tool Cards */}
        <section
          aria-label={`${category.label} software list`}
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>
              All {category.label} ({editors.length})
            </h2>
            <Link
              href={localePath("/compare")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
            >
              <span>Compare any 2–3 tools side by side</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {editors.map((editor) => (
              <SoftwareCard
                key={editor.slug}
                editor={editor}
                isFeatured={isEditorFeatured(editor, requestTime())}
              />
            ))}
          </div>
        </section>

        {/* Quick Spec Comparison Matrix */}
        {curated.length >= 2 && (
          <section className="space-y-4">
            <div>
              <h2>{category.label} Spec Comparison</h2>
              <p className="mt-1 text-xs sm:text-sm text-ink-2">
                Side-by-side free export resolution, watermark conditions, and
                OS support across {category.label.toLowerCase()}.
              </p>
            </div>
            <CompareTable editors={curated.slice(0, 8)} />
          </section>
        )}

        {/* Category FAQs */}
        {category.faqs.length > 0 && (
          <section className="max-w-3xl space-y-4">
            <h2>{category.label} — Frequently Asked Questions</h2>
            <FaqAccordion items={category.faqs} />
          </section>
        )}
      </div>
    </div>
  );
}
