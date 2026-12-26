"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { site } from "@/config/site";
import {
  SPONSOR_DURATIONS,
  type SponsorDurationConfig,
} from "@/config/pricing";
import { FIELD_CLASS, LABEL_CLASS } from "./directory-form-controls";
import {
  SponsorDetailsFields,
  defaultSponsorDetails,
} from "./submissions/sponsor-details";
import { SponsorDuration } from "./submissions/sponsor-duration";
import { SponsorPreview } from "./submissions/sponsor-preview";
import { useSubmission } from "./submissions/use-submission";

type ReservationResult = {
  id: string;
  toolName: string;
  durationLabel: string;
  durationPrice: string;
  slaLabel: string;
};

export function AdvertiseFormClient() {
  const [details, setDetails] = useState(defaultSponsorDetails);
  const [selectedDuration, setDuration] = useState<SponsorDurationConfig>(
    SPONSOR_DURATIONS[0],
  );
  const { submit, submitting, errorMsg, setErrorMsg } = useSubmission();
  const [result, setResult] = useState<ReservationResult | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const id = await submit(
      {
        ...fields,
        ...details,
        submissionType: "sponsor_slot",
        duration: selectedDuration.id,
      },
      true,
    );
    if (id) {
      setResult({
        id,
        toolName: details.name.trim(),
        durationLabel: selectedDuration.label,
        durationPrice: selectedDuration.price,
        slaLabel: selectedDuration.slaLabel,
      });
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
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <SponsorDetailsFields details={details} onChange={setDetails} />
        <SponsorDuration selected={selectedDuration} onSelect={setDuration} />

        <label className={LABEL_CLASS}>
          Work Email *{" "}
          <span className="font-normal text-muted-foreground">
            (for invoice &amp; go-live confirmation)
          </span>
          <input
            type="email"
            required
            placeholder="founder@yourvideotool.com"
            name="contactEmail"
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
              within {result.slaLabel} with invoice &amp; logo upload details.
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
              We’ll email your invoice within {selectedDuration.slaLabel}.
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

      <SponsorPreview details={details} />
    </div>
  );
}
