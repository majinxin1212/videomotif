import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
} from "lucide-react";
import type { SoftwareEditor } from "@/data/software";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { LEAD_PICK_CONFIG, type BentoPickResolved } from "@/data/home";
import { localePath } from "@/lib/i18n";
import { StoreRatingChip } from "@/components/directory/ratings-board";
import { SoftwareMonogram } from "@/components/directory/software-card";

export function FeaturedBentoSection({
  leadPick,
  secondaryPicks,
}: {
  leadPick: SoftwareEditor;
  secondaryPicks: BentoPickResolved[];
}) {
  return (
    <section id="top-picks" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-foreground">
          Featured Video Tools
        </h2>
        <Link
          prefetch={false}
          href={localePath("/best-free-video-editing-software")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:underline"
        >
          <span>Browse curated shortlists</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* #1 Featured Light Editorial Spotlight Card (DaVinci Resolve) */}
        <article className="flex flex-col justify-between rounded-3xl border border-border bg-gradient-to-br from-brand-50/70 via-elevated to-elevated shadow-sm dark:from-brand-500/10 dark:via-elevated dark:to-elevated lg:col-span-5">
          <div className="flex flex-1 flex-col justify-between gap-6 p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-4 py-1 text-xs font-semibold text-white">
                  <BadgeCheck size={14} aria-hidden="true" />
                  <span>{LEAD_PICK_CONFIG.badge}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-ink-2 tabular-nums">
                  {LEAD_PICK_CONFIG.priceLabel}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <SoftwareMonogram
                  slug={leadPick.slug}
                  name={leadPick.name}
                  monogram={leadPick.monogram}
                  accentColor={leadPick.accentColor}
                  size="md"
                />
                <div>
                  <h3 className="text-foreground">
                    <Link
                      prefetch={false}
                      href={localePath(`/software/${leadPick.slug}`)}
                      className="hover:text-link transition-colors"
                    >
                      {leadPick.name}
                    </Link>
                  </h3>
                  <p className="text-[13px] text-ink-2">
                    {LEAD_PICK_CONFIG.platformsLabel}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-[22px] text-ink-2 text-pretty">
                {leadPick.description}
              </p>

              <ul className="flex flex-col gap-2 pt-1">
                {LEAD_PICK_CONFIG.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-2 text-[13px] text-foreground"
                  >
                    <CheckCircle2
                      size={16}
                      className="shrink-0 text-link"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-4">
              <Link
                prefetch={false}
                href={localePath(`/software/${leadPick.slug}`)}
                className="btn-brand flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                <span>Inspect Full Specs</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href={getOutboundUrl(leadPick.slug, leadPick.officialUrl)}
                target="_blank"
                rel={getOutboundRel(leadPick.slug)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-input bg-elevated px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
              >
                <span>Official Site</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        {/* 4 Focused Scenario Cards (2x2 Bento Right Side) */}
        <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:col-span-7">
          {secondaryPicks.map(({ editor, kicker, verdict, specs }) => (
            <article
              key={editor.slug}
              className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-border bg-subtle p-6 transition-colors hover:border-brand-500"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <SoftwareMonogram
                    slug={editor.slug}
                    name={editor.name}
                    monogram={editor.monogram}
                    accentColor={editor.accentColor}
                    size="sm"
                  />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.8px] text-link text-right">
                    {kicker}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 pt-1">
                  <h3 className="truncate text-foreground transition-colors group-hover:text-link">
                    <Link
                      prefetch={false}
                      href={localePath(`/software/${editor.slug}`)}
                    >
                      {editor.name}
                    </Link>
                  </h3>
                  <StoreRatingChip slug={editor.slug} />
                </div>

                <p className="line-clamp-2 text-[13px] leading-5 text-ink-2 text-pretty">
                  {verdict}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3">
                <span className="truncate font-mono text-xs text-ink-2 tabular-nums">
                  {specs.slice(0, 2).join(" · ")}
                </span>
                <Link
                  prefetch={false}
                  href={localePath(`/software/${editor.slug}`)}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-link hover:underline"
                >
                  <span>Details</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
