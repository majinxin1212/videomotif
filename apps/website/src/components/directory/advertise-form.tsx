"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  Check,
} from "lucide-react";
import { site } from "@/config/site";
import { SPONSOR_DURATIONS } from "@/config/pricing";

import { FIELD_CLASS, LABEL_CLASS, PlanCard } from "./directory-form-controls";

const ACCENT_PRESETS = [
  "#ff5a36",
  "#7c3aed",
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#111827",
];

type ReservationResult = {
  id: string;
  toolName: string;
  durationLabel: string;
  durationPrice: string;
};

export function AdvertiseFormClient() {
  const [toolName, setToolName] = useState("Your Video Tool");
  const [toolUrl, setToolUrl] = useState("https://example.com");
  const [tagline, setTagline] = useState(
    "Edit 4K videos, auto-generate captions, and export without watermarks in minutes.",
  );
  const [email, setEmail] = useState("");
  const [duration, setDuration] = useState("1m");
  const [accent, setAccent] = useState("#ff5a36");
  const [websiteHp, setWebsiteHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ReservationResult | null>(null);

  const selectedDuration =
    SPONSOR_DURATIONS.find((d) => d.id === duration) ?? SPONSOR_DURATIONS[0];
  const monogram =
    toolName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "VT";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionType: "sponsor_slot",
          name: toolName,
          officialUrl: toolUrl,
          tagline,
          duration,
          accent,
          contactEmail: email,
          websiteHp,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        checkoutUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error || "Unable to submit reservation. Please try again.",
        );
        return;
      }

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }

      setResult({
        id: data.id ?? "",
        toolName: toolName.trim(),
        durationLabel: selectedDuration.label,
        durationPrice: selectedDuration.price,
      });
    } catch {
      setErrorMsg(
        "Network error while submitting your reservation. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetReservation() {
    setResult(null);
    setErrorMsg(null);
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 min-w-0 flex flex-col gap-5 rounded-2xl border bg-elevated/95 backdrop-blur-sm p-5 shadow-[0_14px_40px_-14px_rgba(16,18,23,0.10)] sm:p-6"
      >
        {/* Honeypot for spam bots */}
        <input
          type="text"
          name="websiteHp"
          value={websiteHp}
          onChange={(e) => setWebsiteHp(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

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
                onChange={(e) => setToolName(e.target.value)}
                className={FIELD_CLASS}
              />
            </label>
            <label className={LABEL_CLASS}>
              Destination URL *
              <input
                type="url"
                required
                value={toolUrl}
                onChange={(e) => setToolUrl(e.target.value)}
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
              onChange={(e) => setTagline(e.target.value)}
              className={`${FIELD_CLASS} h-auto py-2.5`}
            />
          </label>

          <div className="space-y-2">
            <span className={LABEL_CLASS}>
              Brand Accent Color
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccent(hex)}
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

        <fieldset className="min-w-0">
          <legend className="mb-3 flex w-full items-center justify-between gap-2 pt-5 font-mono text-xs font-semibold">
            <span className="inline-flex items-center gap-2 tracking-wider uppercase">
              <span className="grid size-5 shrink-0 place-items-center rounded-full border bg-subtle">
                2
              </span>
              Sponsorship Duration
            </span>
            <span className="text-right text-ink-2">One-time payment</span>
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {SPONSOR_DURATIONS.map((d) => (
              <PlanCard
                key={d.id}
                tone={d.tone}
                tag={d.badge}
                name={d.label}
                price={d.price}
                note={d.monthlySub}
                active={duration === d.id}
                onSelect={() => setDuration(d.id)}
              />
            ))}
          </div>
        </fieldset>

        <label className={LABEL_CLASS}>
          Work Email *{" "}
          <span className="font-normal text-muted-foreground">
            (for invoice &amp; go-live confirmation)
          </span>
          <input
            type="email"
            required
            placeholder="founder@yourvideotool.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={FIELD_CLASS}
          />
        </label>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {result ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-success-text space-y-2.5">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 size={16} />
              Reservation submitted for {result.toolName} (
              {result.durationLabel} · {result.durationPrice})
            </div>
            {result.id && (
              <p className="font-mono text-[11px] text-ink-2">
                Reference ID: {result.id}
              </p>
            )}
            <p className="text-xs leading-5 text-ink-2">
              We&apos;ve logged your homepage sponsor request and will reply
              from <span className="font-semibold">{site.contactEmail}</span>{" "}
              within 24 hours with invoice &amp; logo upload details.
            </p>
            <button
              type="button"
              onClick={resetReservation}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-medium text-foreground hover:bg-subtle"
            >
              <RotateCcw size={13} />
              Submit Another Reservation
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-ink-2">
              <ShieldCheck size={16} className="shrink-0 text-success-text" />
              We’ll email your invoice within 24 hours.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="btn-brand inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 sm:px-7 text-sm font-semibold tracking-[-0.01em] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Submitting
                  Reservation…
                </>
              ) : (
                <>
                  Reserve Sponsor Slot ({selectedDuration.price}){" "}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        )}
      </form>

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
              24h fast-tracked permanent profile included (saves $49)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0 text-primary" />
              Limited to 3 active partners for high-intent CTR
            </li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
