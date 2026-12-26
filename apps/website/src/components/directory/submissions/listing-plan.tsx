import { memo, useState } from "react";
import { Check, ChevronDown, Copy, Zap } from "lucide-react";
import { SUBMIT_TIERS, type SubmitTierConfig } from "@/config/pricing";
import { site } from "@/config/site";
import { FIELD_CLASS, LABEL_CLASS, PlanCard } from "../directory-form-controls";

const BADGE_HTML = `<a href="${site.url.origin}" target="_blank" rel="nofollow noopener"><img src="${site.url.origin}/videomotif-icon.svg" alt="" width="20" height="20" style="vertical-align:middle;margin-right:6px" />Listed on VideoMotif</a>`;

export const ListingPlan = memo(function ListingPlan({
  selectedTier,
  setTier,
  setErrorMsg,
}: {
  selectedTier: SubmitTierConfig;
  setTier: (tier: SubmitTierConfig) => void;
  setErrorMsg: (error: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  async function copyBadge() {
    try {
      await navigator.clipboard.writeText(BADGE_HTML);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg(
        "Could not copy the badge. Open Badge HTML to copy it manually.",
      );
    }
  }
  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-3 flex w-full items-center justify-between gap-2 pt-5 font-mono text-xs font-semibold">
        <span className="inline-flex items-center gap-2 tracking-wider uppercase">
          <span className="grid size-5 place-items-center rounded-full border bg-subtle">
            2
          </span>
          Listing Plan
        </span>
        <span className="text-right text-ink-2">One-time fee or free</span>
      </legend>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {SUBMIT_TIERS.map((tierOption) => (
          <PlanCard
            key={tierOption.id}
            {...tierOption}
            active={selectedTier.id === tierOption.id}
            onSelect={() => setTier(tierOption)}
          />
        ))}
      </div>

      {!selectedTier.requiresBadge && (
        <p className="flex items-center gap-2 rounded-xl border bg-subtle p-4 text-[13px]">
          <Zap size={16} className="shrink-0 text-brand-500" />
          <span>{selectedTier.perkSummary}</span>
        </p>
      )}
      <div hidden={!selectedTier.requiresBadge}>
        <div className="space-y-3 rounded-xl border border-dashed border-input bg-subtle p-4">
          <p className="text-[13px] leading-5 text-ink-2">
            Free listings require a VideoMotif badge on your site before
            publication. You can submit now and add it later. A link is
            optional. You can remove the surrounding anchor tags.
          </p>
          <div className="flex flex-wrap items-start gap-3">
            <button
              type="button"
              onClick={copyBadge}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-input bg-elevated px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Badge HTML Copied!" : "Copy Badge HTML"}
            </button>

            <details className="group min-w-0 text-xs text-ink-2">
              <summary className="flex cursor-pointer list-none items-center gap-1 py-2.5 font-medium transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                Badge HTML
                <ChevronDown
                  size={13}
                  aria-hidden
                  className="transition-transform duration-150 group-open:rotate-180"
                />
              </summary>
              <pre className="mt-1 max-w-full overflow-x-auto rounded-lg border bg-elevated p-3 font-mono text-[11px] leading-4 break-all whitespace-pre-wrap text-ink-2">
                {BADGE_HTML}
              </pre>
            </details>
            <span className="inline-flex items-center gap-1.5 self-center rounded-lg border bg-elevated px-3 py-1.5 text-xs font-semibold sm:ml-auto">
              <span className="grid size-5 place-items-center rounded-md bg-brand-500 text-[10px] text-white">
                ▶
              </span>
              Listed on VideoMotif
            </span>
          </div>
          <label className={LABEL_CLASS}>
            Badge Page URL{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
            <input
              type="url"
              maxLength={300}
              placeholder="https://example.com/about"
              name="backlinkUrl"
              disabled={!selectedTier.requiresBadge}
              className={FIELD_CLASS}
            />
          </label>
        </div>
      </div>
    </fieldset>
  );
});
