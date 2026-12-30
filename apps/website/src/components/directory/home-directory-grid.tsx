"use client";

import { freePlatformLabel, platformLabel } from "@/data/editor-limits";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LayoutGrid,
  Star,
  TableProperties,
} from "lucide-react";
import type { SoftwareCardData } from "@/data/software-summary";
import { isEditorFeatured } from "@/data/featured";
import { getBestStoreRating } from "@/data/market-ratings";
import { localePath } from "@/lib/i18n";
import { useFeaturedReferenceTime } from "@/lib/use-featured-time";
import { CardCompareButton } from "./card-compare-button";
import {
  FeaturedBadge,
  SoftwareCard,
  SoftwareMonogram,
  WatermarkBadge,
} from "./software-card";

type ViewMode = "cards" | "matrix";

export function HomeDirectoryGrid({
  items,
  totalCount,
}: {
  items: SoftwareCardData[];
  totalCount: number;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const nowMs = useFeaturedReferenceTime();

  return (
    <section id="directory" className="scroll-mt-20 space-y-6">
      {/* Section Header + Cards / Spec Matrix View Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="text-foreground">
          Popular Video Tools
        </h2>

        <div
          role="tablist"
          aria-label="Directory view mode"
          className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-subtle p-1"
        >
          <button
            type="button"
            role="tab"
            id="view-cards-btn"
            aria-selected={viewMode === "cards"}
            aria-controls="panel-cards"
            onClick={() => setViewMode("cards")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === "cards"
                ? "bg-elevated text-foreground shadow-xs"
                : "text-ink-2 hover:text-foreground"
            }`}
          >
            <LayoutGrid
              size={15}
              className={viewMode === "cards" ? "text-link" : ""}
              aria-hidden="true"
            />
            <span>Cards</span>
          </button>
          <button
            type="button"
            role="tab"
            id="view-matrix-btn"
            aria-selected={viewMode === "matrix"}
            aria-controls="panel-matrix"
            onClick={() => setViewMode("matrix")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === "matrix"
                ? "bg-elevated text-foreground shadow-xs"
                : "text-ink-2 hover:text-foreground"
            }`}
          >
            <TableProperties
              size={15}
              className={viewMode === "matrix" ? "text-link" : ""}
              aria-hidden="true"
            />
            <span>Spec Matrix</span>
          </button>
        </div>
      </div>

      {/* Directory Content: Cards Grid or Spec Matrix Table */}
      {viewMode === "cards" ? (
        <div
          id="panel-cards"
          role="tabpanel"
          aria-labelledby="view-cards-btn"
          className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((ed) => (
            <SoftwareCard
              key={ed.slug}
              editor={ed}
              isFeatured={isEditorFeatured(ed, nowMs)}
            />
          ))}
        </div>
      ) : (
        <div
          id="panel-matrix"
          role="tabpanel"
          aria-labelledby="view-matrix-btn"
        >
          <div className="overflow-x-auto rounded-2xl border border-border bg-elevated shadow-sm">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-subtle font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-2">
                <tr>
                  <th className="px-4 py-3">Software</th>
                  <th className="px-4 py-3">Pricing</th>
                  <th className="px-4 py-3">Watermark</th>
                  <th className="px-4 py-3">Free Output</th>
                  <th className="px-4 py-3">Platforms</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((ed) => {
                  const rating = getBestStoreRating(ed.slug);
                  const featured = isEditorFeatured(ed, nowMs);
                  return (
                    <tr
                      key={ed.slug}
                      className="transition-colors hover:bg-subtle/60"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={localePath(`/software/${ed.slug}`)}
                          className="flex items-center gap-2.5"
                        >
                          <SoftwareMonogram
                            slug={ed.slug}
                            name={ed.name}
                            monogram={ed.monogram}
                            accentColor={ed.accentColor}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate font-semibold text-foreground hover:text-link">
                                {ed.name}
                              </p>
                              {featured && <FeaturedBadge variant="inline" />}
                            </div>
                            <p className="max-w-[240px] truncate text-xs text-muted-foreground">
                              {ed.tagline}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-ink-2 whitespace-nowrap">
                        {ed.pricingModel}
                      </td>
                      <td className="px-4 py-3">
                        <WatermarkBadge watermark={ed.watermark} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground whitespace-nowrap">
                        {ed.hasFreePlan === false ? "Paid only" : (
                          <>
                            {ed.freeExportMax === "Not verified" ? "See export notes" : ed.freeExportMax}
                            {ed.freePlatforms?.length ? (
                              <span className="block text-ink-2">{freePlatformLabel(ed)}</span>
                            ) : null}
                          </>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-2">
                        {ed.platforms.slice(0, 3).map(p => platformLabel(p, ed.appleSiliconOnly)).join(", ")}
                        {ed.platforms.length > 3
                          ? ` +${ed.platforms.length - 3}`
                          : ""}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-foreground whitespace-nowrap">
                        {rating ? (
                          <span className="inline-flex items-center gap-1">
                            <Star
                              size={11}
                              className="fill-amber-400 text-amber-400"
                            />
                            {rating.rating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <CardCompareButton slug={ed.slug} compact />
                          <Link
                            href={localePath(`/software/${ed.slug}`)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
                          >
                            <span>Details</span>
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CTA to full /software directory */}
      <div className="flex justify-center pt-2">
        <Link
          href={localePath("/software")}
          className="inline-flex items-center gap-2 rounded-xl border border-input bg-elevated px-6 py-2.5 text-sm font-semibold text-foreground shadow-2xs transition-colors hover:border-brand-500 hover:text-link"
        >
          <span>Browse all {totalCount} video tools</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
