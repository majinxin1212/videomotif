"use client";
import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { handlePayment } from "./actions";

const success: Record<string, string> = {
  synced: "Verified payment applied.",
  matched: "The local and Waffo totals match.",
  no_payment: "No successful payment found. Order unchanged.",
  processed: "Receipt processed.",
  returned: "Waffo confirms a full refund. The order remains canceled.",
};
const problems: Record<string, string> = {
  denied: "Payment access required.",
  invalid: "Enter a reason of 3–500 characters and select an available action.",
  stale:
    "The record changed or could not be saved. Refresh and verify the order.",
  configuration: "Waffo is not configured for this environment.",
  unavailable:
    "Waffo lookup failed verification or was unavailable. Check the transaction in Waffo.",
  mismatch:
    "The payment and order do not agree. Check Waffo before taking further action.",
  blocked: "The payment failed local checks. No payment changes were applied.",
  cases_unavailable: "Payment checked. Dispute status could not be refreshed.",
  retry_failed:
    "Retry could not be confirmed. Check the receipt before retrying.",
};
export function Controls({
  target,
  revision,
  stamp,
  mode,
  issue,
}: {
  target: string;
  revision: number;
  stamp: string;
  mode: string;
  issue: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  if (issue === "late_charge" && !target.startsWith("order:")) return null;
  const order = target.startsWith("order:");
  return (
    <form
      className="mt-4 grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const form = e.currentTarget;
        const body = new FormData(
          form,
          (e.nativeEvent as SubmitEvent).submitter,
        );
        if (
          !window.confirm(
            "Apply verified payment changes to this record? This can change review eligibility and delivery.",
          )
        )
          return;
        setError("");
        start(async () => {
          try {
            const outcome = await handlePayment(body);
            if (success[outcome]) {
              toast.success(success[outcome]);
              form.reset();
            } else {
              const message =
                problems[outcome] ?? "Verify the order before retrying.";
              setError(message);
              toast.error(message);
            }
            router.refresh();
          } catch {
            setError(
              "Connection lost. Refresh and check the order before retrying.",
            );
          }
        });
      }}
    >
      {Object.entries({ target, revision, stamp, mode }).map(
        ([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ),
      )}
      <label className="grid gap-1.5 font-medium">
        Reason or Waffo case reference
        <textarea
          className="rounded-lg border bg-elevated p-3 font-normal"
          required
          minLength={3}
          maxLength={500}
          rows={2}
          disabled={pending}
          name="reason"
          placeholder="Record the evidence. Do not include card details or credentials."
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          name="op"
          value={order ? "check" : "retry"}
          disabled={pending}
          className="min-h-10 rounded-lg bg-foreground px-4 font-medium text-background disabled:opacity-50"
        >
          {order ? "Check & sync Waffo" : "Retry receipt"}
        </button>
      </div>
      {pending && <p role="status">Checking the latest record…</p>}
      {error && (
        <p role="alert" className="text-warning-text">
          {error}
        </p>
      )}
    </form>
  );
}
