import Link from "next/link";
import { ArrowLeftRight, ArrowRight, BookOpen } from "lucide-react";
import type { EditorialGuide } from "@/data/seo-hubs";
import type { ResolvedComparisonRow } from "@/data/home";
import { localePath } from "@/lib/i18n";
import { SoftwareMonogram } from "@/components/directory/software-card";

export function MatchupsAndGuidesSection({
  topComparisons,
  totalComparisonsCount,
  topGuides,
}: {
  topComparisons: ResolvedComparisonRow[];
  totalComparisonsCount: number;
  topGuides: EditorialGuide[];
}) {
  return (
    <section className="space-y-5">
      <h2>Head-to-Head Matchups &amp; Buying Guides</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Clean Editorial VS Matchup Rows */}
        <div className="rounded-2xl border border-border/80 bg-elevated p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <div className="flex items-center gap-2">
              <ArrowLeftRight
                size={16}
                className="text-primary"
                aria-hidden="true"
              />
              <h3>Popular Comparisons</h3>
            </div>
            <Link
              href={localePath("/compare")}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              All {totalComparisonsCount} matchups →
            </Link>
          </div>

          <div>
            {topComparisons.map(({ pair, left, right }) => (
              <Link
                key={pair.slug}
                href={localePath(`/compare/${pair.slug}`)}
                className="group flex items-center justify-between gap-4 py-3.5 transition-colors"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex shrink-0 items-center -space-x-2">
                    <SoftwareMonogram
                      slug={left.slug}
                      name={left.name}
                      monogram={left.monogram}
                      accentColor={left.accentColor}
                      size="sm"
                    />
                    <SoftwareMonogram
                      slug={right.slug}
                      name={right.name}
                      monogram={right.monogram}
                      accentColor={right.accentColor}
                      size="sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold sm:truncate text-foreground transition-colors group-hover:text-primary">
                      {left.name}{" "}
                      <span className="font-mono text-xs font-normal text-muted-foreground">
                        vs
                      </span>{" "}
                      {right.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pair.verdictSummary}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Magazine-Style Editorial Guides */}
        <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-elevated p-6 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <BookOpen
                  size={16}
                  className="text-primary"
                  aria-hidden="true"
                />
                <h3>Editorial Playbooks</h3>
              </div>
              <Link
                href={localePath("/blog")}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                All posts →
              </Link>
            </div>

            <div>
              {topGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={localePath(`/blog/${guide.slug}`)}
                  className="group block py-4"
                >
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    <span className="font-semibold text-primary">
                      {guide.category}
                    </span>
                    <span>·</span>
                    <span>{guide.readTime}</span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                    {guide.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-2">
                    {guide.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-2 pt-4">
            <Link
              href={localePath("/alternatives")}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-subtle px-4 py-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary-active"
            >
              <span>Switching away from CapCut, Premiere or Loom?</span>
              <span className="inline-flex items-center gap-1 text-primary">
                Alternatives <ArrowRight size={13} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
