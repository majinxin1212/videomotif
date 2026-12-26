import { serializeJsonLd } from "@/lib/json-ld";
import { SponsorStrip } from "@/components/directory/sponsor-strip";
import Link from "next/link";
import { ArrowRight, ArrowRightLeft } from "lucide-react";
import {
  ALTERNATIVES_HUB_SLUGS,
  getAlternativesForEditor,
} from "@/data/seo-hubs";
import { getSoftwareListBySlugs } from "@/data/software";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { SoftwareMonogram } from "@/components/directory/software-card";

const ALTERNATIVES_TITLE =
  "Best Video Editing Software Alternatives | VideoMotif";
const ALTERNATIVES_DESCRIPTION =
  "Find verified alternatives to CapCut, Adobe Premiere Pro, Final Cut Pro, DaVinci Resolve, Descript, Filmora, Loom, and more.";

export const metadata = pageMetadata(
  "/alternatives",
  ALTERNATIVES_TITLE,
  ALTERNATIVES_DESCRIPTION,
);

export default function AlternativesHubPage() {
  const editors = getSoftwareListBySlugs(ALTERNATIVES_HUB_SLUGS);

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
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Best Video Software Alternatives",
        description: ALTERNATIVES_DESCRIPTION,
        url: canonicalUrl("/alternatives"),
        mainEntity: {
          "@type": "ItemList",
          name: "Video Software Alternatives Switching Guides",
          numberOfItems: editors.length,
          itemListElement: editors.map((ed, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: `Best ${ed.name} Alternatives`,
            url: canonicalUrl(`/alternatives/${ed.slug}`),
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
          <div className="flex max-w-2xl flex-col gap-1.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
            >
              <Link href={localePath("/")} className="hover:text-link">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">Alternatives</span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span className="font-normal text-muted-foreground tabular-nums">
                {editors.length} switching guides
              </span>
            </nav>

            <h1>Best Video Software Alternatives</h1>
            <p className="text-sm leading-[22px] text-ink-2 text-pretty">
              Escaping subscription creep, export watermarks, or heavy hardware
              demands? Pick the tool you are leaving to compare verified
              replacements.
            </p>
          </div>

          <div className="w-full shrink-0 rounded-xl border border-border bg-elevated/95 px-4 py-3.5 shadow-2xs lg:w-[380px]">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.8px] text-primary">
              <ArrowRightLeft size={12} aria-hidden="true" />
              Popular Escape Routes
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { slug: "capcut", label: "CapCut" },
                { slug: "adobe-premiere", label: "Premiere" },
                { slug: "descript", label: "Descript" },
                { slug: "loom", label: "Loom" },
              ].map((item) => (
                <Link
                  key={item.slug}
                  href={localePath(`/alternatives/${item.slug}`)}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-subtle px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
                >
                  <span>{item.label}</span>
                  <ArrowRight size={11} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] space-y-8 pt-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {editors.map((ed) => {
            const alts = getAlternativesForEditor(ed.slug);
            return (
              <Link
                key={ed.slug}
                href={localePath(`/alternatives/${ed.slug}`)}
                className="group flex flex-col justify-between rounded-2xl border bg-elevated p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <SoftwareMonogram
                      slug={ed.slug}
                      name={ed.name}
                      monogram={ed.monogram}
                      accentColor={ed.accentColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <h2 className="text-foreground group-hover:text-primary">
                        {ed.name} Alternatives
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {alts.length} verified replacements
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-ink-2">
                    Top picks:{" "}
                    {alts
                      .slice(0, 3)
                      .map((a) => a.name)
                      .join(", ")}
                    .
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-link">
                  Compare alternatives <ArrowRight size={13} />
                </span>
              </Link>
            );
          })}
        </div>
        <SponsorStrip />
      </div>
    </div>
  );
}
