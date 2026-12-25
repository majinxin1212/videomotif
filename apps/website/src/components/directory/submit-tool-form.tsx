"use client";

import { SubmitReview } from "./submit-review";
import { useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  WandSparkles,
  ShieldCheck,
  Zap,
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { site } from "@/config/site";
import { SUBMIT_TIERS } from "@/config/pricing";

import { FIELD_CLASS, LABEL_CLASS, PlanCard } from "./directory-form-controls";

const ALL_PLATFORMS = [
  "Windows",
  "macOS",
  "Web",
  "Linux",
  "iOS",
  "Android",
  "iPadOS",
] as const;

const BADGE_HTML = `<a href="${site.url.origin}" target="_blank" rel="noopener"><img src="${site.url.origin}/videomotif-icon.svg" alt="Listed on VideoMotif" width="20" height="20" style="vertical-align:middle;margin-right:6px" />Listed on VideoMotif</a>`;

type SubmissionResult = {
  id: string;
  name: string;
  tierName: string;
  tierPrice: string;
  isPaid: boolean;
  slaLabel: string;
};

const emptyInfo = {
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

export function SubmitToolClient() {
  const details = useRef<HTMLDetailsElement>(null);
  const [info, setInfo] = useState(emptyInfo);
  function bind(key: keyof typeof emptyInfo) {
    return {
      value: info[key],
      onChange: (event: FormEvent<HTMLInputElement | HTMLSelectElement>) => {
        setInfo({ ...info, [key]: event.currentTarget.value });
      },
    };
  }
  function fillSample() {
    setInfo({
      name: "CapCut Desktop",
      officialUrl: "https://www.capcut.com",
      tagline:
        "Fast multi-track video editor with auto-captions, keyframes, and 4K export.",
      category: "Video Editing",
      pricingModel: "Freemium",
      contactEmail: info.contactEmail || "founder@example.com",
    });
    setPlatforms(["Windows", "macOS"]);
    setErrorMsg(null);
  }
  function jumpToField(field: string) {
    const panel = details.current;
    if (!panel) return;
    panel.open = true;
    const input = panel.querySelector<HTMLElement>(`[name="${field}"]`);
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
  }
  const [tier, setTier] = useState("free");

  const [platforms, setPlatforms] = useState<string[]>(["Windows", "macOS"]);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const selectedTier =
    SUBMIT_TIERS.find((t) => t.id === tier) ?? SUBMIT_TIERS[0];

  const domain = getDomain(info.officialUrl);
  const complete =
    info.name.trim().length >= 2 &&
    domain &&
    info.tagline.trim().length >= 10 &&
    info.category &&
    info.pricingModel &&
    platforms.length > 0;

  function togglePlatform(platform: string) {
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((item) => item !== platform)
        : [...prev, platform],
    );
  }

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

  function resetForm() {
    setInfo(emptyInfo);
    setPlatforms(["Windows", "macOS"]);
    setTier("free");
    setErrorMsg(null);
    setResult(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (platforms.length === 0) {
      setErrorMsg("Please select at least one supported platform.");
      return;
    }

    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, tier, platforms }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        checkoutUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.id) {
        setErrorMsg(
          data.error || "Could not submit your tool. Please check all fields.",
        );
        return;
      }

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }

      setResult({
        id: data.id,
        name: String(fields.name),
        tierName: selectedTier.name,
        tierPrice: selectedTier.price,
        isPaid: selectedTier.priceAmount > 0,
        slaLabel: selectedTier.slaLabel,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {result ? (
        <div className="lg:col-span-12 min-w-0 space-y-5 rounded-3xl border border-success/30 bg-elevated p-5 shadow-card sm:p-8">
          <div className="inline-flex size-11 items-center justify-center rounded-full bg-success-container text-success-text">
            <CheckCircle2 size={24} />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-foreground">
              Submission Received — {result.name}
            </h2>
            <p className="text-sm leading-[22px] text-ink-2">
              Your video software profile has been saved directly to the
              VideoMotif review queue. Our editorial team will verify export
              limits, watermarks, and pricing within{" "}
              <span className="font-semibold text-foreground">
                {result.slaLabel}
              </span>
              {result.isPaid
                ? ` and email your ${result.tierPrice} payment link from ${site.contactEmail}.`
                : " once your backlink badge is live."}
            </p>
          </div>

          <dl className="grid gap-3 rounded-xl border bg-subtle p-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                Submission ID
              </dt>
              <dd className="mt-1 font-mono font-semibold text-foreground">
                {result.id.slice(0, 8)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                Selected Plan
              </dt>
              <dd className="mt-1 font-semibold text-foreground">
                {result.tierName} ({result.tierPrice})
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                Status
              </dt>
              <dd className="mt-1 font-semibold text-success-text">
                Queued for verification
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={resetForm}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-input bg-elevated px-4 text-xs font-semibold text-foreground transition-colors hover:bg-secondary-active"
          >
            <RotateCcw size={13} />
            Submit another video tool
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 min-w-0 flex flex-col gap-5 rounded-2xl border bg-elevated/95 backdrop-blur-sm p-5 shadow-[0_14px_40px_-14px_rgba(16,18,23,0.10)] sm:p-6"
        >
          {/* Honeypot field hidden from human users */}
          <input
            type="text"
            name="websiteHp"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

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

          <fieldset className="min-w-0 space-y-3">
            <legend className="mb-3 flex w-full items-center justify-between gap-2 pt-5 font-mono text-xs font-semibold">
              <span className="inline-flex items-center gap-2 tracking-wider uppercase">
                <span className="grid size-5 place-items-center rounded-full border bg-subtle">
                  2
                </span>
                Listing Plan
              </span>
              <span className="text-right text-ink-2">
                One-time fee or free
              </span>
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {SUBMIT_TIERS.map((tierOption) => (
                <PlanCard
                  key={tierOption.id}
                  {...tierOption}
                  active={tier === tierOption.id}
                  onSelect={() => setTier(tierOption.id)}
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
                  publication. You can submit now and add it later.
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
                  Backlink Page URL{" "}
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

          <details
            ref={details}
            className="group rounded-xl border border-input bg-elevated"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
              <span>
                Additional Information{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </span>
              <span className="ml-auto hidden text-xs font-normal text-muted-foreground sm:block">
                Export limits, store links &amp; promo
              </span>
              <ChevronDown
                size={16}
                aria-hidden
                className="shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
              />
            </summary>
            <div className="grid gap-4 px-4 pt-4 pb-5 sm:grid-cols-2">
              <label className={LABEL_CLASS}>
                Max Free Export
                <select name="freeExportMax" className={FIELD_CLASS}>
                  <option value="">Select resolution</option>
                  <option value="1080p">1080p Full HD</option>
                  <option value="4K">4K UHD</option>
                  <option value="720p">720p HD</option>
                  <option value="Trial only">Trial only</option>
                </select>
              </label>
              <label className={LABEL_CLASS}>
                Watermark Policy
                <select name="watermark" className={FIELD_CLASS}>
                  <option value="">Select policy</option>
                  <option value="None">No watermark</option>
                  <option>Conditional</option>
                  <option value="Always on free">Watermark on free plan</option>
                  <option value="Trial only">Trial watermark only</option>
                </select>
              </label>
              <label className={LABEL_CLASS}>
                Official Pricing Page URL
                <input
                  type="url"
                  maxLength={300}
                  placeholder="https://example.com/pricing"
                  name="pricingUrl"
                  className={FIELD_CLASS}
                />
              </label>
              <label className={LABEL_CLASS}>
                Logo URL
                <input
                  type="url"
                  maxLength={300}
                  placeholder="https://.../logo.svg"
                  name="logoUrl"
                  className={FIELD_CLASS}
                />
              </label>

              <label className={LABEL_CLASS}>
                Screenshot URL
                <input
                  type="url"
                  maxLength={300}
                  placeholder="https://.../editor-ui.png"
                  name="screenshotUrl"
                  className={FIELD_CLASS}
                />
              </label>

              <label className={LABEL_CLASS}>
                Demo Video URL
                <input
                  type="url"
                  maxLength={300}
                  placeholder="https://youtu.be/..."
                  name="demoVideoUrl"
                  className={FIELD_CLASS}
                />
              </label>
              <label className={LABEL_CLASS}>
                Promo Code
                <input
                  type="text"
                  maxLength={80}
                  placeholder="e.g. VIDEOMOTIF20 (20% off)"
                  name="promoCode"
                  className={FIELD_CLASS}
                />
              </label>
              <label className={`${LABEL_CLASS} sm:col-span-2`}>
                Free Plan Limits &amp; Key Features
                <textarea
                  rows={3}
                  maxLength={1500}
                  placeholder="Share exact free export caps, watermark triggers, or standout capabilities."
                  name="description"
                  className={`${FIELD_CLASS} h-auto py-2.5`}
                />
              </label>
            </div>
          </details>

          <label className={LABEL_CLASS}>
            Contact Email *
            <input
              type="email"
              autoComplete="email"
              maxLength={120}
              required
              placeholder="founder@yourcompany.com"
              name="contactEmail"
              {...bind("contactEmail")}
              className={FIELD_CLASS}
            />
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs leading-[18px] font-medium text-danger-text"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-ink-2">
              <ShieldCheck size={16} className="shrink-0 text-success-text" />
              Human-verified within 24–48h (paid) or 1–4 weeks (free).
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="btn-brand inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 sm:px-7 text-sm font-semibold tracking-[-0.01em] disabled:opacity-60"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              <span>
                {submitting
                  ? "Submitting to VideoMotif..."
                  : `Submit Software (${selectedTier.name} · ${selectedTier.price})`}
              </span>
              {!submitting && <ArrowRight size={18} />}
            </button>
          </div>
        </form>
      )}
      {!result && <SubmitReview onFill={jumpToField} />}
    </div>
  );
}
