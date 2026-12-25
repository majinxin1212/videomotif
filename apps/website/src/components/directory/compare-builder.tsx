"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  X,
} from "lucide-react";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { COMPARISON_PAIRS } from "@/data/seo-hubs";
import {
  SOFTWARE_LIST,
  getSoftwareListBySlugs,
} from "@/data/software";
import { localePath } from "@/lib/i18n";
import { COMPARE_ROWS, MAX_COMPARE } from "./compare-dialog";
import { useCompare } from "./compare-context";
import { SoftwareMonogram } from "./software-card";

const DEFAULT_PREVIEW_SLUGS = ["capcut", "davinci-resolve"];

const QUICK_PRESETS = [
  {
    label: "CapCut vs DaVinci Resolve",
    slugs: ["capcut", "davinci-resolve"],
  },
  {
    label: "Premiere Pro vs DaVinci Resolve",
    slugs: ["adobe-premiere", "davinci-resolve"],
  },
  {
    label: "Final Cut Pro vs Premiere Pro",
    slugs: ["final-cut-pro", "adobe-premiere"],
  },
  {
    label: "Descript vs CapCut",
    slugs: ["descript", "capcut"],
  },
];

const SORTED_SOFTWARE = [...SOFTWARE_LIST].sort((a, b) =>
  a.name.localeCompare(b.name),
);

export function CompareBuilder() {
  const { selectedSlugs, setSlugs, clearAll } = useCompare();
  const [localFallbackSlugs, setLocalFallbackSlugs] = useState<string[]>(
    DEFAULT_PREVIEW_SLUGS,
  );

  const usingTray = selectedSlugs.length > 0;
  const activeSlugs = usingTray ? selectedSlugs : localFallbackSlugs;
  const editors = useMemo(
    () => getSoftwareListBySlugs(activeSlugs),
    [activeSlugs],
  );

  const matchingEditorialPair = useMemo(() => {
    if (activeSlugs.length !== 2) return null;
    const [a, b] = activeSlugs;
    return (
      COMPARISON_PAIRS.find(
        (p) =>
          (p.leftSlug === a && p.rightSlug === b) ||
          (p.leftSlug === b && p.rightSlug === a),
      ) ?? null
    );
  }, [activeSlugs]);

  function handleSlotChange(slotIndex: number, nextSlug: string) {
    const next = [...activeSlugs];
    if (!nextSlug) {
      next.splice(slotIndex, 1);
    } else {
      const existingIdx = next.indexOf(nextSlug);
      if (existingIdx !== -1 && existingIdx !== slotIndex) {
        next[existingIdx] = next[slotIndex] ?? "";
      }
      next[slotIndex] = nextSlug;
    }
    const cleaned = Array.from(new Set(next.filter(Boolean))).slice(
      0,
      MAX_COMPARE,
    );
    setLocalFallbackSlugs(cleaned);
    setSlugs(cleaned);
  }

  function handleApplyPreset(slugs: string[]) {
    setLocalFallbackSlugs(slugs);
    setSlugs(slugs);
  }

  function handleReset() {
    clearAll();
    setLocalFallbackSlugs(DEFAULT_PREVIEW_SLUGS);
  }

  return (
    <section
      aria-label="Interactive side-by-side comparison tool"
      className="rounded-3xl border bg-elevated p-5 sm:p-6 shadow-card space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Interactive Spec Matrix
          </span>
          <h2 className="mt-1 text-foreground">
            Build Your Side-by-Side Comparison
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-2">
            Pick any 2 to {MAX_COMPARE} video tools below to compare real free
            export resolution, watermark triggers, OS support, and pricing.
          </p>
        </div>

        {usingTray && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-subtle px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw size={13} />
            <span>Reset tray</span>
          </button>
        )}
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Popular pairs:
        </span>
        {QUICK_PRESETS.map((preset) => {
          const isCurrent =
            activeSlugs.length === preset.slugs.length &&
            preset.slugs.every((s) => activeSlugs.includes(s));
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleApplyPreset(preset.slugs)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                isCurrent
                  ? "border-primary bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                  : "bg-subtle text-ink-2 hover:border-border-strong hover:text-foreground"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* 3 Slot Selectors */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((slotIdx) => {
          const value = activeSlugs[slotIdx] ?? "";
          const isOptional = slotIdx === 2;
          return (
            <div key={slotIdx} className="space-y-1">
              <label
                htmlFor={`compare-slot-${slotIdx}`}
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {isOptional ? "Tool 3 (Optional)" : `Tool ${slotIdx + 1}`}
              </label>
              <select
                id={`compare-slot-${slotIdx}`}
                value={value}
                onChange={(e) => handleSlotChange(slotIdx, e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-subtle px-3 text-xs sm:text-sm font-medium text-foreground transition-colors focus:border-primary focus:bg-elevated focus:outline-none"
              >
                <option value="">
                  {isOptional ? "+ Add a 3rd tool to compare..." : "Select a video tool..."}
                </option>
                {SORTED_SOFTWARE.map((ed) => (
                  <option
                    key={ed.slug}
                    value={ed.slug}
                    disabled={
                      activeSlugs.includes(ed.slug) && value !== ed.slug
                    }
                  >
                    {ed.name} ({ed.pricingModel})
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      {matchingEditorialPair && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-xs dark:border-brand-500/30 dark:bg-brand-500/10">
          <span className="inline-flex items-center gap-2 font-medium text-foreground">
            <ArrowLeftRight size={14} className="shrink-0 text-primary" />
            <span>
              We also published a full side-by-side editorial matchup for these
              two tools.
            </span>
          </span>
          <Link
            href={localePath(`/compare/${matchingEditorialPair.slug}`)}
            className="inline-flex items-center gap-1 font-semibold text-link hover:underline"
          >
            <span>Read full verdict &amp; FAQs</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {editors.length < 2 ? (
        <div className="rounded-2xl border border-dashed bg-subtle p-8 text-center text-sm text-muted-foreground">
          Select at least 2 tools above to compare specifications side by side.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b bg-subtle">
                <th className="w-44 p-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Specification
                </th>
                {editors.map((ed, idx) => (
                  <th key={ed.slug} className="p-3.5 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <SoftwareMonogram
                          slug={ed.slug}
                          name={ed.name}
                          monogram={ed.monogram}
                          accentColor={ed.accentColor}
                          size="sm"
                        />
                        <div>
                          <Link
                            href={localePath(`/software/${ed.slug}`)}
                            className="font-semibold text-foreground hover:text-link"
                          >
                            {ed.name}
                          </Link>
                          <p className="font-mono text-[11px] font-normal text-muted-foreground">
                            {ed.pricingModel}
                          </p>
                        </div>
                      </div>
                      {editors.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleSlotChange(idx, "")}
                          aria-label={`Remove ${ed.name} from comparison`}
                          className="rounded-md p-1 text-muted-foreground hover:bg-elevated hover:text-foreground"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <Link
                        href={localePath(`/software/${ed.slug}`)}
                        className="text-xs font-semibold text-link hover:underline"
                      >
                        Specs &amp; pricing
                      </Link>
                      <a
                        href={getOutboundUrl(ed.slug, ed.officialUrl)}
                        target="_blank"
                        rel={getOutboundRel(ed.slug)}
                        className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        Visit site <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {COMPARE_ROWS.map((row) => (
                <tr key={row.label} className="align-top">
                  <th className="bg-subtle/50 p-3.5 text-xs font-semibold text-muted-foreground">
                    {row.label}
                  </th>
                  {editors.map((ed) => (
                    <td
                      key={ed.slug}
                      className="p-3.5 text-xs leading-5 text-ink-2"
                    >
                      {row.render(ed)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
