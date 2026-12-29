import { platformLabel } from "@/data/editor-limits";
import { EditorChoices } from "@/components/directory/choice-guide";
import { faqSchema, serializeJsonLd } from "@/lib/json-ld";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Globe,
  Target,
} from "lucide-react";
import type { CollectionPageData } from "@/data/collections";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { SOFTWARE_LIST, getSoftware, getSoftwareListBySlugs } from "@/data/software";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";
import { canonicalUrl } from "@/lib/metadata";
import { CompareTable } from "./compare-table";
import { SoftwareCard, WatermarkBadge } from "./software-card";
import { FaqAccordion } from "./faq-accordion";

export function CollectionPage({
  collection,
  showWebLaunch = false,
}: {
  collection: CollectionPageData;
  showWebLaunch?: boolean;
}) {
  const pickedEditors = getSoftwareListBySlugs(
    collection.picks.map((p) => p.slug),
  );
  const extraEditors = collection.extraSection
    ? getSoftwareListBySlugs(collection.extraSection.slugs)
    : [];

  const shortlistLabel =
    collection.shortlistLabel ?? `${pickedEditors.length} shortlisted editors`;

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
            name: collection.h1,
            item: canonicalUrl(collection.path),
          },
        ],
      },
      {
        "@type": "ItemList",
        name: collection.h1,
        itemListElement: pickedEditors.map((ed, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: ed.name,
          url: canonicalUrl(`/software/${ed.slug}`),
        })),
      },
      faqSchema(collection.faqs),
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* Top Warm-Ivory Editorial Band */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/75 via-elevated to-elevated dark:from-brand-500/[0.08] dark:via-page dark:to-page">
        <div
          className="hero-editorial-grid pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="layout-frame relative mx-auto flex max-w-[1360px] flex-col gap-3 py-7">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.8px] text-ink-2"
          >
            <Link
              href={localePath("/")}
              className="transition-colors hover:text-link"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{collection.navLabel}</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex max-w-2xl flex-col gap-2">
              <h1 className="text-balance text-foreground">
                {collection.h1}
              </h1>
              <p className="text-sm leading-[22px] text-pretty text-ink-2">
                {collection.intro}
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
                  <span>{collection.exportTest ? "Official sources and browser test" : "Official sources"} · Updated {collection.updatedAt ?? site.lastUpdated}</span>
                </Link>
                {collection.extraSection && (
                  <a
                    href={`#${collection.extraSection.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-elevated px-2.5 py-1 font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
                  >
                    <span>Jump to no-watermark picks</span>
                    <ArrowDown size={13} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {/* Core Decision Callout Card */}
            <div className="flex w-full shrink-0 items-start gap-3 rounded-xl border border-border bg-elevated p-4 shadow-sm lg:w-[400px]">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                <Target size={17} aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs font-semibold tracking-[0.8px] text-primary uppercase">
                  Core Decision This Guide Answers
                </span>
                <p className="text-[13px] leading-5 font-semibold text-pretty text-foreground">
                  {collection.decisionQuestion}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace on Soft Surface */}
      <div className="bg-subtle">
        <div className="layout-frame mx-auto flex max-w-[1360px] flex-col gap-8 py-8">
          <EditorChoices guide={collection.choices} />

          {collection.exportTest && (
            <section
              id="no-sign-up"
              className="scroll-mt-24 space-y-2 rounded-xl border bg-elevated p-5"
            >
              <h2>{collection.exportTest.heading}</h2>
              <p className="max-w-3xl text-sm leading-6">{collection.exportTest.result}</p>
              <p className="max-w-3xl text-[13px] leading-[22px] text-ink-2">
                {collection.exportTest.scope}
              </p>
              <a
                className="inline-block text-sm font-semibold text-link hover:underline"
                href={collection.exportTest.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {collection.exportTest.label}
              </a>
            </section>
          )}

          {/* 1. Quick Side-by-Side Comparison */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-foreground">
                Quick Side-by-Side Comparison
              </h2>
              <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                {shortlistLabel}
              </span>
            </div>
            <CompareTable
              editors={pickedEditors}
              caption={`Comparison table for ${collection.h1}`}
            />
          </section>

          {/* 2. Top Picks & When to Skip Each */}
          <section className="flex flex-col gap-4">
            <div>
              <h2 className="text-foreground">
                Top Picks &amp; When to Skip Each
              </h2>
              <p className="mt-1 text-[13px] leading-5 text-ink-2">
                Every recommendation pairs a clear reason to choose it with an
                honest reason to look elsewhere.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {collection.picks.map((pick, index) => {
                const editor = getSoftware(pick.slug);
                if (!editor) return null;
                const featured = index === 0;

                return (
                  <article
                    key={pick.slug}
                    className={
                      featured
                        ? "grid grid-cols-1 items-stretch overflow-hidden rounded-xl border border-brand-500/35 bg-gradient-to-br from-brand-50/75 via-elevated to-elevated shadow-sm lg:grid-cols-12 dark:from-brand-500/10 dark:via-elevated dark:to-elevated"
                        : "grid grid-cols-1 items-stretch overflow-hidden rounded-xl border border-border bg-elevated shadow-sm transition-colors hover:border-border-strong lg:grid-cols-12"
                    }
                  >
                    {/* Full-bleed Preview Thumbnail */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-subtle lg:col-span-5 lg:aspect-auto">
                      <Link
                        href={localePath(`/software/${editor.slug}`)}
                        className="absolute inset-0 block"
                        aria-label={`Inspect ${editor.name}`}
                      >
                        <Image
                          src={`/previews/${editor.slug}.jpg`}
                          alt={`${editor.name} preview`}
                          width={800}
                          height={500}
                          sizes="(min-width: 1024px) 540px, 100vw"
                          className="size-full object-cover object-center"
                        />
                      </Link>
                    </div>

                    {/* Pick Details */}
                    <div className="flex flex-col gap-4 p-5 lg:col-span-7 lg:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                              #{index + 1}
                            </span>
                            <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50/70 px-2.5 py-1 text-xs leading-4 font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300">
                              {pick.badge}
                            </span>
                          </div>
                          <h3>
                            <Link
                              href={localePath(`/software/${editor.slug}`)}
                              className="transition-colors hover:text-link"
                            >
                              {editor.name}
                            </Link>
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <WatermarkBadge watermark={editor.watermark} />
                          <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                            Free output: {editor.freeExportMax}
                          </span>
                        </div>
                      </div>

                      <div className="grid gap-3.5 md:grid-cols-2">
                        <div className="rounded-lg border border-success/20 bg-success-container/50 p-4">
                          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-success-text uppercase">
                            <CheckCircle2 size={14} aria-hidden="true" /> Why
                            pick it
                          </p>
                          <p className="mt-1.5 text-[13px] leading-[22px] text-pretty text-ink-2">
                            {pick.summary}
                          </p>
                        </div>
                        <div className="rounded-lg border border-warning/20 bg-warning-container/60 p-4">
                          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-warning-text uppercase">
                            <AlertTriangle size={14} aria-hidden="true" /> Skip
                            it if
                          </p>
                          <p className="mt-1.5 text-[13px] leading-[22px] text-pretty text-ink-2">
                            {pick.skipIf}
                          </p>
                        </div>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                        <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-muted-foreground">
                          <span>
                            <strong className="font-semibold text-foreground">
                              Platforms:
                            </strong>{" "}
                            {editor.platforms.map(p => platformLabel(p, editor.appleSiliconOnly)).join(", ")}
                          </span>
                          <span>
                            <strong className="font-semibold text-foreground">
                              Account:
                            </strong>{" "}
                            {editor.accountRequired}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Link
                            href={localePath(`/software/${editor.slug}`)}
                            className="inline-flex h-9 items-center rounded-lg border border-border bg-elevated px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-500"
                          >
                            Features &amp; limits
                          </Link>
                          {showWebLaunch && editor.webAppUrl ? (
                            <a
                              href={editor.webAppUrl}
                              target="_blank"
                              rel={getOutboundRel(editor.slug)}
                              className="btn-brand inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
                            >
                              <Globe size={13} aria-hidden="true" /> Launch web
                              editor
                            </a>
                          ) : (
                            <a
                              href={getOutboundUrl(
                                editor.slug,
                                editor.officialUrl,
                              )}
                              target="_blank"
                              rel={getOutboundRel(editor.slug)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
                            >
                              <span>Visit website</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 3. Not Recommended / Watch Out Callout */}
          <section className="flex items-start gap-3.5 rounded-xl border border-warning/30 bg-warning-container/70 p-5 sm:p-6">
            <AlertTriangle
              size={20}
              className="mt-0.5 shrink-0 text-warning-text"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-foreground">
                {collection.notRecommendedNote.title}
              </h2>
              <p className="mt-1.5 text-[13px] leading-[22px] text-ink-2">
                {collection.notRecommendedNote.body}
              </p>
              {collection.notRecommendedNote.links && (
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {collection.notRecommendedNote.links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={localePath(href)} className="font-semibold text-link hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* 4. Optional #no-watermark Section */}
          {collection.extraSection && extraEditors.length > 0 && (
            <section
              id={collection.extraSection.id}
              className="scroll-mt-24 flex flex-col gap-4"
            >
              <div>
                <h2 className="text-foreground">
                  {collection.extraSection.heading}
                </h2>
                <p className="mt-1.5 max-w-3xl text-[13px] leading-[22px] text-ink-2">
                  {collection.extraSection.intro}
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {extraEditors.map((ed) => (
                  <SoftwareCard
                    key={ed.slug}
                    editor={ed}
                    showWebLaunch={showWebLaunch}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 5. FAQ Accordion */}
          <FaqAccordion items={collection.faqs} />

          {/* 6. Bottom CTA */}
          <section className="flex flex-col gap-4 rounded-xl border border-brand-500/30 bg-gradient-to-br from-brand-50/75 via-elevated to-elevated p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7 dark:from-brand-500/10 dark:via-elevated dark:to-elevated">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-primary uppercase">
                Keep comparing
              </p>
              <h2 className="mt-1 text-foreground">
                Want to filter all {SOFTWARE_LIST.length} video editors
                yourself?
              </h2>
              <p className="mt-1 text-[13px] leading-5 text-ink-2">
                Filter by OS, free 4K export, watermark rules, auto captions,
                and browser support in the full directory.
              </p>
            </div>
            <Link
              href={localePath("/software")}
              className="btn-brand inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-lg px-5 text-sm font-semibold sm:self-auto"
            >
              Browse all editors <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
