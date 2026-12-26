"use client";
import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateReview } from "./review-actions";

const messages: Record<string, string> = {
  unpublish: "Taken offline",
  edit: "Changes saved",
  resubmit: "Submission updated",
  withdraw: "Submission withdrawn",
  start: "Review started",
  approve: "Submission approved",
  reject: "Submission rejected",
  request_changes: "Changes requested",
};

export function ActionForm({
  id,
  revision,
  children,
  confirm,
  footer,
  successHref,
}: {
  id: string;
  revision: number;
  children: ReactNode;
  confirm?: string;
  footer?: ReactNode;
  successHref?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <form
      method="post"
      className={footer ? "flex min-h-0 flex-col" : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = new FormData(
          event.currentTarget,
          (event.nativeEvent as SubmitEvent).submitter,
        );
        setError("");
        start(async () => {
          try {
            const result = await updateReview(form);
            if (result) setError(result);
            else {
              toast.success(messages[String(form.get("operation"))]);
              if (successHref) router.replace(successHref);
            }
          } catch {
            setError("Unable to save. Check your connection and refresh.");
          }
        });
      }}
    >
      <input type="hidden" name="sid" value={id} />
      <input type="hidden" name="revision" value={revision} />
      <div
        className={
          footer ? "min-h-0 overflow-y-auto overscroll-contain" : "contents"
        }
      >
        <fieldset disabled={pending} className="min-w-0 disabled:opacity-60">
          {children}
        </fieldset>
      </div>
      {footer && (
        <fieldset
          disabled={pending}
          className="min-w-0 shrink-0 disabled:opacity-60"
        >
          {footer}
        </fieldset>
      )}
      {pending && (
        <p
          role="status"
          className={
            footer ? "px-5 pb-3 text-xs text-ink-2" : "mt-2 text-xs text-ink-2"
          }
        >
          Saving…
        </p>
      )}
      {error && (
        <p
          role="alert"
          className={
            footer
              ? "px-5 pb-3 text-sm text-danger-text"
              : "mt-2 text-sm text-danger-text"
          }
        >
          {error}
        </p>
      )}
    </form>
  );
}
