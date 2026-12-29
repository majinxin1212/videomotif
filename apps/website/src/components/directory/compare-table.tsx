"use client";

import { platformLabel } from "@/data/editor-limits";
import Link from "next/link";
import { Check } from "lucide-react";
import type { SoftwareEditor } from "@/data/software";
import { localePath } from "@/lib/i18n";
import { useCompare } from "./compare-context";
import { WatermarkBadge } from "./software-card";

/** Near-black brand accents (e.g. CapCut) get an ink tile like the design. */
function isInkAccent(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return false;
  const linear = (channel: string) => {
    const c = parseInt(channel, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const luminance =
    0.2126 * linear(value.slice(0, 2)) +
    0.7152 * linear(value.slice(2, 4)) +
    0.0722 * linear(value.slice(4, 6));
  return luminance < 0.05;
}

export function CompareTable({
  editors,
  caption,
}: {
  editors: SoftwareEditor[];
  caption?: string;
}) {
  const { isSelected, toggleSlug, selectedSlugs, openModal } = useCompare();

  return (
    <div className="space-y-3">
      {selectedSlugs.length >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50/80 px-4 py-3 text-sm dark:border-brand-500/30 dark:bg-brand-500/10">
          <span className="font-medium text-brand-700 dark:text-brand-300">
            {selectedSlugs.length} editors ready for side-by-side comparison.
          </span>
          <button
            type="button"
            onClick={openModal}
            className="btn-brand rounded-lg px-3.5 py-1.5 text-xs font-semibold"
          >
            Compare now
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-border bg-elevated shadow-sm">
        <table className="w-full min-w-[780px] border-collapse text-left">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="bg-subtle/60 font-mono text-xs text-muted-foreground uppercase">
              <th className="sticky left-0 z-10 bg-subtle px-4 py-3 font-medium">
                Software
              </th>
              <th className="px-4 py-3 font-medium">Platforms</th>
              <th className="px-4 py-3 font-medium">Free Output</th>
              <th className="px-4 py-3 font-medium">Watermark</th>
              <th className="px-4 py-3 font-medium">Main Trade-off</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="text-[13px]">
            {editors.map((ed, index) => {
              const active = isSelected(ed.slug);
              const tileClass =
                index === 0
                  ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                  : isInkAccent(ed.accentColor)
                    ? "bg-foreground text-background"
                    : "border border-border bg-subtle text-foreground";

              return (
                <tr
                  key={ed.slug}
                  className="group transition-colors hover:bg-subtle/40"
                >
                  <td className="sticky left-0 z-10 bg-elevated px-4 py-3.5 transition-colors group-hover:bg-subtle">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-semibold ${tileClass}`}
                        aria-hidden="true"
                      >
                        {ed.monogram}
                      </span>
                      <div>
                        <Link
                          href={localePath(`/software/${ed.slug}`)}
                          className="block font-semibold text-foreground transition-colors hover:text-link"
                        >
                          {ed.name}
                        </Link>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {ed.pricingModel}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-ink-2">
                    {ed.platforms.map(p => platformLabel(p, ed.appleSiliconOnly)).join(", ")}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-sm font-semibold text-foreground tabular-nums">
                    {ed.freeExportMax}
                  </td>
                  <td className="px-4 py-3.5">
                    {ed.watermark === "Not verified" ? (
                      <span className="text-muted-foreground">{ed.watermark}</span>
                    ) : (
                      <WatermarkBadge watermark={ed.watermark} />
                    )}
                  </td>
                  <td className="max-w-[260px] px-4 py-3.5 leading-5 text-ink-2">
                    {ed.cons[0]}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSlug(ed.slug)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                            : "border-border bg-elevated text-foreground hover:border-brand-500"
                        }`}
                      >
                        <Check
                          size={12}
                          aria-hidden="true"
                          className={active ? "shrink-0" : "hidden"}
                        />
                        <span>{active ? "Added" : "Compare"}</span>
                      </button>
                      <Link
                        href={localePath(`/software/${ed.slug}`)}
                        className="text-xs font-semibold text-link hover:underline"
                      >
                        Details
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
  );
}
