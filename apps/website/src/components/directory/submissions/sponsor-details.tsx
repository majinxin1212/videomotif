import { Check } from "lucide-react";
import { FIELD_CLASS, LABEL_CLASS } from "../directory-form-controls";

const ACCENT_PRESETS = [
  "#ff5a36",
  "#7c3aed",
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#111827",
];

export const defaultSponsorDetails = {
  name: "Your Video Tool",
  officialUrl: "https://example.com",
  tagline:
    "Edit 4K videos, auto-generate captions, and export without watermarks in minutes.",
  accent: ACCENT_PRESETS[0],
};

export type SponsorDetails = typeof defaultSponsorDetails;

export function SponsorDetailsFields({
  details,
  onChange,
}: {
  details: SponsorDetails;
  onChange: (details: SponsorDetails) => void;
}) {
  const { name: toolName, officialUrl: toolUrl, tagline, accent } = details;
  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase">
        <span className="grid size-5 place-items-center rounded-full bg-foreground text-background">
          1
        </span>
        Ad Details
      </legend>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className={LABEL_CLASS}>
          Product Name *
          <input
            type="text"
            required
            minLength={2}
            maxLength={40}
            value={toolName}
            onChange={(e) => onChange({ ...details, name: e.target.value })}
            className={FIELD_CLASS}
          />
        </label>
        <label className={LABEL_CLASS}>
          Destination URL *
          <input
            type="url"
            required
            value={toolUrl}
            onChange={(e) =>
              onChange({ ...details, officialUrl: e.target.value })
            }
            className={FIELD_CLASS}
          />
        </label>
      </div>

      <label className={LABEL_CLASS}>
        <span className="float-right font-mono text-ink-2">
          {tagline.length}/110
        </span>
        Short Tagline *{" "}
        <span className="font-normal text-muted-foreground">
          (10–110 characters)
        </span>
        <textarea
          rows={2}
          required
          minLength={10}
          maxLength={110}
          value={tagline}
          onChange={(e) => onChange({ ...details, tagline: e.target.value })}
          className={`${FIELD_CLASS} h-auto py-2.5`}
        />
      </label>

      <div className="space-y-2">
        <span className={LABEL_CLASS}>Brand Accent Color</span>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_PRESETS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange({ ...details, accent: hex })}
              aria-label={`Select accent color ${hex}`}
              aria-pressed={accent === hex}
              className={`grid size-8 place-items-center rounded-full border border-black/10 text-white transition-shadow hover:ring-2 hover:ring-input ${accent === hex ? "ring-2 ring-foreground ring-offset-2 ring-offset-elevated" : ""}`}
              style={{ backgroundColor: hex }}
            >
              {accent === hex && <Check size={16} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
