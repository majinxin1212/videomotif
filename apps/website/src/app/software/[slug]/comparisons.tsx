import type { SoftwareEditor } from "@/data/software";
import Link from "next/link";
import { localePath } from "@/lib/i18n";
import { ArrowRight, ArrowLeftRight } from "lucide-react";
import { card, mono, frame } from "./detail-styles";
import type { RelatedContent } from "./related-content";

export function Comparisons({
  editor,
  matchingComparisons,
}: {
  editor: SoftwareEditor;
  matchingComparisons: RelatedContent["matchingComparisons"];
}) {
  if (!matchingComparisons.length) return null;
  return (
    <section id="comparisons" className={`${frame} scroll-mt-24 pt-2 pb-4`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2>{editor.name} Head-to-Head Comparisons</h2>
          <p className="text-ink-2">
            Side-by-side export limits, watermark rules, and 3-year cost
            verdicts.
          </p>
        </div>
        <Link
          href={localePath("/compare")}
          className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
        >
          Compare any tools side by side <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {matchingComparisons.map((item) => (
          <Link
            key={item.slug}
            href={localePath(`/compare/${item.slug}`)}
            className={`${card} group flex flex-col justify-between p-5 transition-colors hover:border-primary`}
          >
            <div>
              <span
                className={`${mono} inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-400`}
              >
                <ArrowLeftRight size={13} />
                VS Matchup
              </span>
              <h3 className="mt-2 text-ink group-hover:text-link">
                {item.label}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-ink-2">
                {item.verdictSummary}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-link">
              Read full comparison <ArrowRight size={13} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
