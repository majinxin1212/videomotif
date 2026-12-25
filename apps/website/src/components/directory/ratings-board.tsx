import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { getSoftware } from "@/data/software";
import {
  EDITORIAL_PICKS,
  EDITORIAL_PICKS_BY_SLUG,
} from "@/data/editorial-picks";
import {
  MARKET_RATINGS,
  MOST_REVIEWED_EDITORS,
  TOP_USER_RATED_EDITORS,
  formatRatingCount,
  getBestStoreRating,
} from "@/data/market-ratings";
import { localePath } from "@/lib/i18n";

/** Compact verified store-rating chip used on home cards. */
export function StoreRatingChip({ slug }: { slug: string }) {
  const record = getBestStoreRating(slug);
  if (!record) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
      <Star size={11} className="fill-amber-400 text-amber-400" />
      {record.rating.toFixed(1)}
      <span className="text-muted-foreground">
        ({formatRatingCount(record.ratingCount)})
      </span>
    </span>
  );
}

const STORE_LABEL: Record<string, string> = {
  "app-store": "App Store",
  "google-play": "Google Play",
};

export function RatingsBoard() {
  const scoredPicks = EDITORIAL_PICKS.filter((pick) => pick.score).slice(0, 5);
  const topRated = TOP_USER_RATED_EDITORS.slice(0, 6);
  const mostReviewed = MOST_REVIEWED_EDITORS.slice(0, 6);

  return (
    <section className="space-y-6 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2>
            What Critics &amp; App Stores Say
          </h2>
          <p className="max-w-2xl text-xs sm:text-sm leading-6 text-ink-2">
            Third-party critic awards alongside App Store and Google Play user
            ratings. Every number links to its source and was checked on{" "}
            <strong className="font-mono font-semibold text-foreground">
              {MARKET_RATINGS.checkedAt}
            </strong>
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-muted-foreground">
          <span className="rounded-md border border-border/80 bg-subtle px-2.5 py-1">
            Apple iTunes API
          </span>
          <span className="rounded-md border border-border/80 bg-subtle px-2.5 py-1">
            Google Play
          </span>
          <span className="rounded-md border border-border/80 bg-subtle px-2.5 py-1">
            PCMag
          </span>
          <span className="rounded-md border border-border/80 bg-subtle px-2.5 py-1">
            TechRadar
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Critics' awards */}
        <div className="rounded-2xl border border-border/80 bg-elevated p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3>Editor&apos;s Choice Awards</h3>
            <span className="text-[11px] text-muted-foreground">
              PCMag · TechRadar
            </span>
          </div>
          <ul className="space-y-2.5">
            {scoredPicks.map((pick) => {
              const editor = getSoftware(pick.slug);
              if (!editor) return null;
              return (
                <li
                  key={`${pick.outlet}-${pick.slug}`}
                  className="flex items-start justify-between gap-2 rounded-lg bg-subtle px-3 py-2"
                >
                  <div className="min-w-0">
                    <Link
                      href={localePath(`/software/${editor.slug}`)}
                      className="text-xs font-semibold text-foreground hover:text-link"
                    >
                      {editor.name}
                    </Link>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {pick.award}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold text-primary">
                      {pick.score?.split(" ")[0]}
                    </p>
                    <a
                      href={pick.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-foreground"
                      aria-label={`${pick.outlet} review of ${editor.name}`}
                    >
                      {pick.outlet} <ArrowUpRight size={10} />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-[11px] leading-4 text-muted-foreground">
            Plus TechRadar picks:{" "}
            {EDITORIAL_PICKS_BY_SLUG["capcut"]?.[0] && (
              <a
                href={EDITORIAL_PICKS_BY_SLUG["capcut"][0].url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="hover:text-foreground"
              >
                CapCut (Best for social media)
              </a>
            )}
            .
          </p>
        </div>

        {/* Highest App Store ratings */}
        <div className="rounded-2xl border border-border/80 bg-elevated p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3>Top App Store Ratings</h3>
            <span className="text-[11px] text-muted-foreground">
              US · ≥20K ratings
            </span>
          </div>
          <ol className="space-y-2.5">
            {topRated.map(({ slug, record }, index) => {
              const editor = getSoftware(slug);
              if (!editor) return null;
              return (
                <li
                  key={slug}
                  className="flex items-center justify-between gap-2 rounded-lg bg-subtle px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-4 text-[11px] font-semibold text-muted-foreground">
                      {index + 1}.
                    </span>
                    <Link
                      href={localePath(`/software/${editor.slug}`)}
                      className="truncate text-xs font-semibold text-foreground hover:text-link"
                    >
                      {editor.name}
                    </Link>
                  </div>
                  <a
                    href={record.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground hover:text-link"
                    aria-label={`App Store rating for ${editor.name}`}
                  >
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {record.rating.toFixed(1)}
                    <span className="font-normal text-muted-foreground">
                      ({formatRatingCount(record.ratingCount)})
                    </span>
                    <ArrowUpRight size={10} className="text-muted-foreground" />
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Most reviewed / downloads */}
        <div className="rounded-2xl border border-border/80 bg-elevated p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3>Most Reviewed &amp; Downloaded</h3>
            <span className="text-[11px] text-muted-foreground">
              App Store + Google Play
            </span>
          </div>
          <ol className="space-y-2.5">
            {mostReviewed.map(({ slug, record }) => {
              const editor = getSoftware(slug);
              if (!editor) return null;
              return (
                <li
                  key={slug}
                  className="flex items-center justify-between gap-2 rounded-lg bg-subtle px-3 py-2"
                >
                  <div className="min-w-0">
                    <Link
                      href={localePath(`/software/${editor.slug}`)}
                      className="block truncate text-xs font-semibold text-foreground hover:text-link"
                    >
                      {editor.name}
                    </Link>
                    <span className="text-[10px] text-muted-foreground">
                      {STORE_LABEL[record.store]}
                      {record.downloads ? ` · ${record.downloads} downloads` : ""}
                    </span>
                  </div>
                  <a
                    href={record.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground hover:text-link"
                    aria-label={`${STORE_LABEL[record.store]} reviews for ${editor.name}`}
                  >
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {record.rating.toFixed(1)}
                    <span className="font-normal text-muted-foreground">
                      ({formatRatingCount(record.ratingCount)})
                    </span>
                    <ArrowUpRight size={10} className="text-muted-foreground" />
                  </a>
                </li>
              );
            })}
          </ol>
          <p className="text-[11px] leading-4 text-muted-foreground">
            Ratings reflect mobile apps where offered; desktop-only editors are
            covered in the directory and critic awards above.
          </p>
        </div>
      </div>
    </section>
  );
}
