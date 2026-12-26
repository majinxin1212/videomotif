import { memo } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PAYMENT_CATALOG, formatUsd } from "@/lib/payments/catalog";
import type { SponsorDetails } from "./sponsor-details";

const featured = PAYMENT_CATALOG["submit:featured"];

export const SponsorPreview = memo(function SponsorPreview({
  details,
}: {
  details: SponsorDetails;
}) {
  const { name: toolName, officialUrl: toolUrl, tagline, accent } = details;
  const monogram =
    toolName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "VT";
  return (
    <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:col-span-4">
      <section className="space-y-3.5 rounded-2xl border bg-elevated/95 p-5 shadow-sm backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <span className="rounded-full border bg-subtle px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase">
            Live Preview
          </span>
          <span className="text-[11px] text-muted-foreground">
            Updates as you type
          </span>
        </div>
        <h2>Sponsor Card Preview</h2>
        <div className="rounded-xl border border-brand-200 bg-elevated p-4 shadow-sm dark:border-brand-500/35">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="grid size-9 shrink-0 place-items-center rounded-lg text-xs font-bold text-white shadow-2xs"
                style={{ backgroundColor: accent }}
              >
                {monogram}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {toolName || "Your Video Tool"}
                  </p>
                  <span className="shrink-0 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                    AD
                  </span>
                </div>
                <p className="truncate text-[11px] text-muted-foreground">
                  {toolUrl.replace(/^https?:\/\//, "") || "example.com"}
                </p>
              </div>
            </div>
            <ArrowUpRight
              size={14}
              className="shrink-0 text-muted-foreground"
            />
          </div>
          <p className="mt-2.5 break-words text-xs leading-5 text-ink-2">
            {tagline ||
              "Your concise 2-line pitch appears right above the fold on the VideoMotif homepage."}
          </p>
        </div>
      </section>
      <section className="relative isolate grid gap-2 overflow-hidden rounded-2xl border border-brand-200 bg-linear-to-br/srgb from-brand-50 via-white to-brand-100/80 p-5 text-[#101217] shadow-sm dark:brightness-90">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[url('/submit-silk.jpg')] bg-cover bg-bottom opacity-35"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-b/srgb from-white/80 via-brand-50/75 to-brand-100/80"
        />
        <span className="inline-block w-fit rounded-full border border-brand-200 bg-brand-100 px-2.5 py-0.5 font-mono text-xs font-semibold tracking-wider uppercase">
          Sponsorship
        </span>
        <h2>What’s Included</h2>
        <ul className="space-y-3 pt-1 text-[13px] leading-5 text-[#3f4451]">
          <li className="flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0 text-primary" />
            Homepage, directory &amp; alternatives top placement
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0 text-primary" />
            {featured.reviewHours}h fast-tracked permanent profile included
            (saves {formatUsd(featured.amountCents)})
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0 text-primary" />
            Limited to 3 active partners for high-intent CTR
          </li>
        </ul>
      </section>
    </aside>
  );
});
