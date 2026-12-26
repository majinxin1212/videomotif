import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { Check, FileSearch } from "lucide-react";
import { control } from "@/components/account/frame";
import { FIELD_CLASS } from "@/components/directory/directory-form-controls";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { SubmissionRow } from "@/lib/submissions/list";
import { ActionForm } from "../action-form";

const primary =
  "btn-brand inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold";

export function Decisions({ row, back }: { row: SubmissionRow; back: string }) {
  const props = { id: row.id, revision: row.revision };
  const pending = row.status === "pending";
  return (
    <div className="mt-5 grid gap-2 border-t border-dashed pt-5">
      {row.user_id && detectWaffoMode() === "prod" && (
        <p className="text-xs leading-5 text-ink-2">
          Decisions and feedback are shared with the submitter and queued for
          email to their verified account address.
        </p>
      )}
      {pending && (
        <ActionForm {...props}>
          <button
            className={primary + " w-full"}
            name="operation"
            value="start"
          >
            <FileSearch size={16} aria-hidden />
            Start review
          </button>
        </ActionForm>
      )}
      {row.user_id && (row.tier !== "free" || detectWaffoMode() === "prod") && (
        <Dialog>
          <DialogTrigger className={pending ? control + " min-h-11" : primary}>
            <Check size={16} aria-hidden />
            Approve submission
          </DialogTrigger>
          <DialogContent className="rounded-2xl text-sm">
            <DialogHeader className="pr-6 text-left">
              <DialogTitle>Approve submission?</DialogTitle>
              <DialogDescription className="leading-6 [overflow-wrap:anywhere]">
                {detectWaffoMode() !== "prod"
                  ? "Test approval only. Nothing will be published."
                  : row.tier === "sponsored"
                    ? "The ad will go live immediately for the purchased term. An existing profile will be kept."
                    : "The profile will go live immediately. Verify the website and any required backlink before approving."}
              </DialogDescription>
            </DialogHeader>
            <ActionForm {...props} successHref={back}>
              <div className="flex flex-wrap justify-end gap-2">
                <DialogClose type="button" className={control}>
                  Cancel
                </DialogClose>
                <button name="operation" value="approve" className={primary}>
                  Approve
                </button>
              </div>
            </ActionForm>
          </DialogContent>
        </Dialog>
      )}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        {(["request_changes", "reject"] as const).map((operation) => {
          const reject = operation === "reject";
          const label = reject ? "Reject" : "Request changes";
          return (
            <Dialog key={operation}>
              <DialogTrigger
                className={
                  control + " min-h-11" + (reject ? " text-danger-text" : "")
                }
              >
                {label}
              </DialogTrigger>
              <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 text-sm">
                <DialogHeader className="border-b p-5 pr-12 text-left sm:px-6 sm:pr-12">
                  <DialogTitle>
                    {reject ? "Reject submission" : label}
                  </DialogTitle>
                  <DialogDescription className="truncate">
                    {row.name}
                  </DialogDescription>
                </DialogHeader>
                <ActionForm
                  {...props}
                  successHref={back}
                  footer={
                    <div className="flex flex-wrap justify-end gap-2 border-t p-4 sm:px-6">
                      <DialogClose type="button" className={control}>
                        Cancel
                      </DialogClose>
                      <button
                        name="operation"
                        value={operation}
                        className={
                          reject
                            ? control + " min-h-11 text-danger-text"
                            : primary
                        }
                      >
                        {label}
                      </button>
                    </div>
                  }
                >
                  <div className="space-y-4 p-5 sm:p-6">
                    <label className="block font-medium">
                      Feedback for the submitter
                      <textarea
                        name="note"
                        className={FIELD_CLASS + " min-h-32 py-2"}
                        maxLength={1000}
                        required
                        placeholder={
                          reject
                            ? "Explain why this submission was declined."
                            : "Describe the changes needed before the next review."
                        }
                      />
                    </label>
                    {reject && (
                      <div>
                        <label className="flex items-center gap-2 font-medium">
                          <input
                            className="size-4 accent-primary"
                            type="checkbox"
                            name="retry"
                            defaultChecked
                          />
                          Allow resubmission
                        </label>
                        <p className="mt-2 text-[13px] leading-5 text-ink-2">
                          Unchecking this makes the rejection final and flags
                          paid orders for refund review.
                        </p>
                      </div>
                    )}
                  </div>
                </ActionForm>
              </DialogContent>
            </Dialog>
          );
        })}
      </div>
    </div>
  );
}
