import { requestTime } from "@/lib/request-time";
import { SponsorStrip } from "@/components/directory/sponsor-strip";
import { publishedListings } from "@/lib/submissions/published";
import { toListingCard } from "@/lib/submissions/publication";
import { SPONSOR_FROM_MONTHLY } from "@/config/pricing";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Sparkles } from "lucide-react";
import { site } from "@/config/site";
import { SOFTWARE_LIST } from "@/data/software";
import { toDirectoryEditor } from "@/data/software-summary";
import {
  isEditorFeatured,
  compareDefaultDirectoryOrder,
} from "@/data/featured";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { SoftwareCard } from "@/components/directory/software-card";
import { SoftwareDirectoryClient } from "@/components/directory/software-directory-client";

const DIRECTORY_TITLE = "Browse Video Editing Software Directory | VideoMotif";
const DIRECTORY_DESCRIPTION = `Search and filter video editing software profiles by platform, free plan, watermark rules, 4K export, browser support, AI editing, and auto captions.`;

export const metadata = pageMetadata(
  "/software",
  DIRECTORY_TITLE,
  DIRECTORY_DESCRIPTION,
);

export const dynamic = "force-dynamic";
export default async function SoftwareDirectoryPage() {
  const editors = [
    ...SOFTWARE_LIST.map(toDirectoryEditor),
    ...(await publishedListings()).map(toListingCard),
  ];
  const sorted = [...editors].sort((a, b) =>
    compareDefaultDirectoryOrder(a, b, requestTime()),
  );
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
            name: "Browse Editors",
            item: canonicalUrl("/software"),
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Browse Video Editing Software",
        description: DIRECTORY_DESCRIPTION,
        url: canonicalUrl("/software"),
        mainEntity: {
          "@type": "ItemList",
          name: "All Verified Video Editing Software Profiles",
          numberOfItems: sorted.length,
          itemListElement: sorted.map((ed, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: ed.name,
            url: canonicalUrl(`/software/${ed.slug}`),
          })),
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-subtle pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\u003c"),
        }}
      />

      {/* Top Directory Header Band: Warm-Ivory Editorial Backdrop + Right Partner Slot */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/80 via-elevated to-elevated dark:from-brand-500/10 dark:via-page dark:to-page">
        <div
          className="hero-editorial-grid pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative layout-frame mx-auto flex max-w-[1360px] flex-col justify-between gap-8 py-10 sm:py-12 lg:flex-row lg:items-center">
          {/* Left Title Block */}
          <div className="flex max-w-2xl flex-col gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
            >
              <Link href={localePath("/")} className="hover:text-link">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">Browse Editors</span>
            </nav>
            <h1 className="text-foreground">Browse Video Editing Software</h1>
            <p className="max-w-xl text-sm leading-6 text-ink-2 text-pretty sm:text-[15px]">
              Filter all {editors.length} documented editors by platform, free
              export resolution, watermark conditions, and AI tools.
            </p>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-1 font-mono text-xs text-muted-foreground">
              <Link
                prefetch={false}
                href={localePath("/how-we-pick")}
                className="inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors hover:text-link"
              >
                <BadgeCheck
                  size={15}
                  className="shrink-0 text-success-text"
                  aria-hidden="true"
                />
                <span>Verified from official docs · {site.lastUpdated}</span>
              </Link>
              <span aria-hidden="true" className="hidden text-input sm:inline">
                •
              </span>
              <span>Free trials never match &ldquo;Free plan&rdquo;</span>
            </div>
          </div>

          {/* Right Dedicated Slot: Full-Sized Sponsor Card Footprint */}
          <SponsorStrip>
            <aside
              aria-label="Directory partner slot"
              className="flex w-full shrink-0 flex-col justify-between gap-3.5 rounded-2xl border border-dashed border-input bg-elevated/95 p-5 shadow-2xs transition-colors hover:border-brand-300 lg:w-[420px] dark:hover:border-brand-500/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-xl border border-dashed border-brand-300 bg-brand-50/80 text-brand-600 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-300"
                  >
                    <Sparkles size={17} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        Partner Slot
                      </span>
                      <span className="shrink-0 rounded bg-brand-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.6px] text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                        Sponsor
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      Featured placement for video tools
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-[13px] leading-5 text-ink-2 text-pretty">
                Showcase your brand logo, 2-line product pitch, and direct link
                above all {editors.length} directory listings.
              </p>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-muted-foreground">
                  <span
                    className="size-1.5 rounded-full bg-success"
                    aria-hidden="true"
                  />
                  Slot available · From {SPONSOR_FROM_MONTHLY}
                </span>
                <Link
                  href={localePath("/advertise")}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-500 hover:bg-elevated hover:text-link"
                >
                  <span>Sponsor</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </SponsorStrip>
        </div>
      </section>

      {/* Main Directory Workspace on Subtle Surface */}
      <section className="layout-frame mx-auto max-w-[1360px] pt-8">
        <Suspense
          fallback={
            <div className="space-y-4">
              <p className="px-1 text-[13px] text-ink-2">
                Showing all{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {sorted.length}
                </strong>{" "}
                verified video editors
              </p>
              <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sorted.map((ed) => (
                  <SoftwareCard
                    key={ed.slug}
                    editor={ed}
                    isFeatured={isEditorFeatured(ed, requestTime())}
                  />
                ))}
              </div>
            </div>
          }
        >
          <SoftwareDirectoryClient editors={editors} />
        </Suspense>
      </section>
    </div>
  );
}
