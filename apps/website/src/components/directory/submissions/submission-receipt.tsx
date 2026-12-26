import Link from "next/link";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { site } from "@/config/site";

export type SubmissionResult = {
  id: string;
  name: string;
  tierName: string;
  tierPrice: string;
  isPaid: boolean;
  slaLabel: string;
};

export function SubmissionReceipt({
  result,
  resetForm,
}: {
  result: SubmissionResult;
  resetForm: () => void;
}) {
  return (
    <div className="lg:col-span-12 min-w-0 space-y-5 rounded-3xl border border-success/30 bg-elevated p-5 shadow-card sm:p-8">
      <div className="inline-flex size-11 items-center justify-center rounded-full bg-success-container text-success-text">
        <CheckCircle2 size={24} />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-foreground">Submission Received — {result.name}</h2>
        <p className="text-sm leading-[22px] text-ink-2">
          Your video software profile has been saved directly to the VideoMotif
          review queue. Our editorial team will verify export limits,
          watermarks, and pricing within{" "}
          <span className="font-semibold text-foreground">
            {result.slaLabel}
          </span>
          {result.isPaid
            ? ` and email your ${result.tierPrice} payment link from ${site.contactEmail}.`
            : " once your VideoMotif badge is visible."}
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

      <Link
        prefetch={false}
        href="/submissions"
        className="mr-4 inline-flex min-h-11 items-center text-sm font-semibold text-link"
      >
        My submissions
      </Link>
      <button
        type="button"
        onClick={resetForm}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-input bg-elevated px-4 text-xs font-semibold text-foreground transition-colors hover:bg-secondary-active"
      >
        <RotateCcw size={13} />
        Submit another video tool
      </button>
    </div>
  );
}
