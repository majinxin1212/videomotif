"use client";

import { useAccountEmail } from "@/components/auth/account";
import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { SUBMIT_TIERS, type SubmitTierConfig } from "@/config/pricing";
import { FIELD_CLASS, LABEL_CLASS } from "./directory-form-controls";
import { SubmitReview } from "./submit-review";
import {
  SoftwareInformation,
  emptyInfo,
} from "./submissions/software-information";
import { AdditionalInformation } from "./submissions/additional-information";
import { ListingPlan } from "./submissions/listing-plan";
import {
  SubmissionReceipt,
  type SubmissionResult,
} from "./submissions/submission-receipt";
import { useSubmission } from "./submissions/use-submission";

export function SubmitToolClient() {
  const details = useRef<HTMLDetailsElement>(null);
  const [info, setInfo] = useState(emptyInfo);
  const [selectedTier, setTier] = useState<SubmitTierConfig>(SUBMIT_TIERS[0]);
  const [platforms, setPlatforms] = useState<string[]>(["Windows", "macOS"]);
  const { submit, submitting, errorMsg, setErrorMsg } = useSubmission(
    (draft) => {
      setInfo({
        ...emptyInfo,
        name: draft.name,
        officialUrl: draft.officialUrl,
        tagline: draft.tagline,
        category: draft.category,
        pricingModel: draft.pricingModel,
        contactEmail: draft.contactEmail,
      });
      setTier(SUBMIT_TIERS.find((t) => t.id === draft.tier) ?? SUBMIT_TIERS[0]);
      if (Array.isArray(draft.platforms)) setPlatforms(draft.platforms);
      details.current
        ?.closest("form")
        ?.querySelectorAll<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >('details [name], [name="backlinkUrl"]')
        .forEach((field) => {
          if (typeof draft[field.name] === "string")
            field.value = draft[field.name];
        });
    },
  );
  const account = useAccountEmail();

  const [result, setResult] = useState<SubmissionResult | null>(null);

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
  function togglePlatform(platform: string) {
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((item) => item !== platform)
        : [...prev, platform],
    );
  }

  function resetForm() {
    setInfo(emptyInfo);
    setPlatforms(["Windows", "macOS"]);
    setTier(SUBMIT_TIERS[0]);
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
    const id = await submit(
      { ...fields, tier: selectedTier.id, platforms },
      selectedTier.sku !== null,
    );
    if (!id) return;
    setResult({
      id,
      name: String(fields.name),
      tierName: selectedTier.name,
      tierPrice: selectedTier.price,
      isPaid: selectedTier.priceAmount > 0,
      slaLabel: selectedTier.slaLabel,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {result ? (
        <SubmissionReceipt result={result} resetForm={resetForm} />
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

          <SoftwareInformation
            info={info}
            setInfo={setInfo}
            platforms={platforms}
            togglePlatform={togglePlatform}
            fillSample={fillSample}
          />
          <ListingPlan
            selectedTier={selectedTier}
            setTier={setTier}
            setErrorMsg={setErrorMsg}
          />
          <AdditionalInformation details={details} />

          <label className={LABEL_CLASS}>
            Contact Email *
            <input
              type="email"
              autoComplete="email"
              maxLength={120}
              required
              placeholder="founder@yourcompany.com"
              name="contactEmail"
              value={info.contactEmail}
              onChange={(e) =>
                setInfo({ ...info, contactEmail: e.target.value })
              }
              className={FIELD_CLASS}
            />
            <span
              key={account ? "member" : "guest"}
              className="mt-2 block font-normal text-ink-2"
            >
              {account
                ? "Track this listing in My submissions."
                : "Sign in to submit. Your form will be saved during sign-in."}
            </span>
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
              Human-verified within {selectedTier.slaLabel}.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="btn-brand inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 sm:px-7 text-sm font-semibold tracking-[-0.01em] disabled:opacity-60"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              <span key={submitting ? "pending" : selectedTier.id}>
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
