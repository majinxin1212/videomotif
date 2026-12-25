"use client";

import Link from "next/link";
import { Check, ExternalLink, X } from "lucide-react";
import { localePath } from "@/lib/i18n";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import {
  SOFTWARE_LIST,
  getSoftwareListBySlugs,
  type SoftwareEditor,
} from "@/data/software";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const MAX_COMPARE = 3;

export const COMPARE_ROWS: {
  label: string;
  render: (ed: SoftwareEditor) => string;
}[] = [
  { label: "Best for", render: (ed) => ed.bestFor },
  { label: "Skip if", render: (ed) => ed.notFor },
  { label: "Platforms", render: (ed) => ed.platforms.join(", ") },
  { label: "Pricing model", render: (ed) => ed.pricingModel },
  {
    label: "Permanent free plan",
    render: (ed) => (ed.hasFreePlan ? "Yes" : "No (trial / paid)"),
  },
  { label: "Free export max", render: (ed) => ed.freeExportMax },
  {
    label: "Watermark",
    render: (ed) => `${ed.watermark} — ${ed.watermarkConditions}`,
  },
  { label: "Account required", render: (ed) => ed.accountRequired },
  {
    label: "Browser version",
    render: (ed) => (ed.browserSupported ? "Yes" : "No"),
  },
  {
    label: "AI editing",
    render: (ed) => (ed.aiEditing ? "Yes" : "No"),
  },
  {
    label: "Auto captions",
    render: (ed) => (ed.autoCaptions ? "Yes" : "No"),
  },
  { label: "AI quota / limits", render: (ed) => ed.aiQuota },
  {
    label: "Beginner friendly",
    render: (ed) => (ed.beginnerFriendly ? "Yes" : "Moderate / Pro"),
  },
];

export function CompareDialog({
  open,
  onOpenChange,
  selectedSlugs,
  onToggle,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedSlugs: string[];
  onToggle: (slug: string) => void;
  onClear: () => void;
}) {
  const editors = getSoftwareListBySlugs(selectedSlugs);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] w-[95vw] sm:max-w-5xl overflow-y-auto bg-elevated">
        <DialogHeader>
          <DialogTitle>
            Compare Video Editors Side by Side
          </DialogTitle>
          <DialogDescription>
            Select 2 to 3 video editors to compare free export limits,
            watermarks, platforms, and pricing side by side.{" "}
            <Link
              href={localePath("/compare/capcut-vs-davinci-resolve")}
              onClick={() => onOpenChange(false)}
              className="text-link underline underline-offset-4"
            >
              Read our full CapCut vs DaVinci Resolve guide
            </Link>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Pick up to {MAX_COMPARE} editors ({editors.length}/{MAX_COMPARE}{" "}
                selected)
              </p>
              {editors.length > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2"
                >
                  Clear selection
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SOFTWARE_LIST.map((ed) => {
                const active = selectedSlugs.includes(ed.slug);
                return (
                  <button
                    key={ed.slug}
                    type="button"
                    onClick={() => onToggle(ed.slug)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                        : "bg-subtle text-ink-2 hover:border-border-strong"
                    }`}
                  >
                    <Check
                      size={12}
                      aria-hidden="true"
                      className={active ? "shrink-0" : "hidden"}
                    />
                    <span>{ed.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {editors.length < 2 ? (
            <div className="rounded-lg border border-dashed bg-subtle p-8 text-center text-sm text-muted-foreground">
              Select at least 2 editors above to view a side-by-side comparison.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-subtle">
                    <th className="w-40 p-3 font-semibold text-muted-foreground">
                      Attribute
                    </th>
                    {editors.map((ed) => (
                      <th key={ed.slug} className="p-3 align-top">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={localePath(`/software/${ed.slug}`)}
                            onClick={() => onOpenChange(false)}
                            className="font-semibold text-foreground hover:text-link"
                          >
                            {ed.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => onToggle(ed.slug)}
                            aria-label={`Remove ${ed.name}`}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Link
                            href={localePath(`/software/${ed.slug}`)}
                            onClick={() => onOpenChange(false)}
                            className="text-xs font-medium text-link hover:underline"
                          >
                            View details
                          </Link>
                          <a
                            href={getOutboundUrl(ed.slug, ed.officialUrl)}
                            target="_blank"
                            rel={getOutboundRel(ed.slug)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                          >
                            Website <ExternalLink size={11} />
                          </a>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((row) => (
                    <tr key={row.label} className="align-top">
                      <th className="bg-subtle/50 p-3 text-xs font-semibold text-muted-foreground">
                        {row.label}
                      </th>
                      {editors.map((ed) => (
                        <td
                          key={ed.slug}
                          className="p-3 text-xs leading-5 text-ink-2"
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
