import type { FormEvent } from "react";
import { Check, CheckCircle2, WandSparkles } from "lucide-react";
import { FIELD_CLASS, LABEL_CLASS } from "../directory-form-controls";

const ALL_PLATFORMS = [
  "Windows",
  "macOS",
  "Web",
  "Linux",
  "iOS",
  "Android",
  "iPadOS",
] as const;

export const emptyInfo = {
  name: "",
  officialUrl: "",
  tagline: "",
  category: "",
  pricingModel: "",
  contactEmail: "",
};

function getDomain(url: string) {
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.hostname : "";
  } catch {
    return "";
  }
}

type Information = typeof emptyInfo;

export function SoftwareInformation({
  info,
  setInfo,
  platforms,
  togglePlatform,
  fillSample,
}: {
  info: Information;
  setInfo: (info: Information) => void;
  platforms: string[];
  togglePlatform: (platform: string) => void;
  fillSample: () => void;
}) {
  function bind(key: keyof typeof emptyInfo) {
    return {
      value: info[key],
      onChange: (event: FormEvent<HTMLInputElement | HTMLSelectElement>) => {
        setInfo({ ...info, [key]: event.currentTarget.value });
      },
    };
  }
  const domain = getDomain(info.officialUrl);
  const complete =
    info.name.trim().length >= 2 &&
    domain &&
    info.tagline.trim().length >= 10 &&
    info.category &&
    info.pricingModel &&
    platforms.length > 0;

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="flex w-full items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase">
          <span
            className={`grid size-5 shrink-0 place-items-center rounded-full text-background ${complete ? "bg-success text-white" : "bg-foreground"}`}
          >
            {complete ? <Check size={14} aria-label="Complete" /> : 1}
          </span>
          Software Information
        </span>
        <button
          type="button"
          onClick={fillSample}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border bg-subtle px-2.5 font-mono text-[11px] text-ink-2 hover:border-brand-500 hover:text-link"
        >
          <WandSparkles size={13} />
          Fill sample
        </button>
      </legend>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className={LABEL_CLASS}>
          Software Name *
          <input
            type="text"
            required
            minLength={2}
            maxLength={80}
            placeholder="e.g. DaVinci Resolve"
            name="name"
            {...bind("name")}
            className={FIELD_CLASS}
          />
        </label>
        <label className={LABEL_CLASS}>
          Official Website URL *
          {domain && (
            <span className="float-right inline-flex max-w-1/2 items-center gap-1 text-success-text">
              <CheckCircle2 size={12} />
              <span className="truncate">{domain}</span>
            </span>
          )}
          <input
            type="url"
            maxLength={300}
            required
            placeholder="https://example.com"
            name="officialUrl"
            {...bind("officialUrl")}
            className={FIELD_CLASS}
          />
        </label>
      </div>
      <label className={LABEL_CLASS}>
        <span
          className={`float-right font-mono ${info.tagline.trim().length >= 10 ? "text-success-text" : "text-ink-2"}`}
        >
          {info.tagline.length}/160
        </span>
        Short Tagline *{" "}
        <span className="font-normal text-muted-foreground">
          (10–160 characters)
        </span>
        <input
          type="text"
          required
          minLength={10}
          maxLength={160}
          placeholder="e.g. Edit videos together in your browser."
          name="tagline"
          {...bind("tagline")}
          className={FIELD_CLASS}
        />
      </label>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className={LABEL_CLASS}>
          Primary Category *
          <select
            required
            name="category"
            {...bind("category")}
            className={`${FIELD_CLASS} appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236C7282' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            }}
          >
            <option disabled value="">
              Select category
            </option>
            <option>Video Editing</option>
            <option>AI Video Editor</option>
            <option>Online / Browser Editor</option>
            <option>Screen Recording</option>
            <option>AI Video Generator</option>
            <option>Mobile Video App</option>
            <option>Open Source</option>
            <option>3D &amp; VFX</option>
          </select>
        </label>
        <label className={LABEL_CLASS}>
          Pricing Model *
          <select
            required
            name="pricingModel"
            {...bind("pricingModel")}
            className={`${FIELD_CLASS} appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236C7282' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            }}
          >
            <option disabled value="">
              Select pricing model
            </option>
            <option value="Free">Free (Forever)</option>
            <option value="Freemium">Freemium</option>
            <option value="One-time">One-Time Purchase</option>
            <option value="Paid">Paid Subscription</option>
          </select>
        </label>
      </div>
      <div className="space-y-2.5">
        <span className={LABEL_CLASS}>
          Supported Platforms *{" "}
          <span className="font-normal text-muted-foreground">
            (select all that apply)
          </span>
        </span>
        <div className="flex flex-wrap gap-2">
          {ALL_PLATFORMS.map((p) => {
            const active = platforms.includes(p);
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => togglePlatform(p)}
                className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? "border-transparent bg-foreground text-background"
                    : "border-border bg-subtle text-ink-2 hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                <Check
                  size={13}
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className={active ? "shrink-0" : "hidden"}
                />
                <span>{p}</span>
              </button>
            );
          })}
        </div>
      </div>
    </fieldset>
  );
}
