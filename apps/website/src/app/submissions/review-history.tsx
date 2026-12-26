import type { SubmissionRow } from "@/lib/submissions/list";

import { ChevronDown } from "lucide-react";
import { dateText } from "@/components/account/product";
const labels: Record<string, string> = {
  unpublish: "Taken offline",
  start: "Review started",
  approve: "Approved",
  request_changes: "Changes requested",
  reject: "Rejected",
  edit: "Details updated",
  withdraw: "Withdrawn",
  resubmit: "Resubmitted",
  switch_free: "Submitted for free review",
};
export function ReviewHistory({ row }: { row: SubmissionRow }) {
  if (!row.submission_events.length) return null;
  // Edits may increment the revision without changing the current feedback.
  const latestFeedback = row.submission_events.find((event) => event.feedback);
  return (
    <details className="group text-ink-2">
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium text-foreground hover:text-link [&::-webkit-details-marker]:hidden">
        Recent activity
        <ChevronDown
          size={16}
          className="transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <ol className="ml-1 mt-2 space-y-4 border-l pl-4">
        {row.submission_events.map((event) => {
          const fields = (event.changed_fields as string[])
            .filter((key) => !["intent_key", "browser_supported"].includes(key))
            .map((key) => key.replaceAll("_", " "));
          return (
            <li
              key={event.revision}
              className="relative before:absolute before:-left-[21px] before:top-1.5 before:size-2 before:rounded-full before:bg-border-strong"
            >
              <div className="flex flex-wrap items-center gap-x-3">
                <strong className="font-medium text-foreground">
                  {labels[event.action] ?? "Previous delivery update"}
                </strong>
                <time className="text-xs">
                  {dateText(event.created_at, true)}
                </time>
              </div>
              {event.feedback &&
                (event !== latestFeedback ||
                  event.feedback !== row.review_note) && (
                  <p className="mt-1 whitespace-pre-wrap break-words">
                    {event.feedback}
                  </p>
                )}
              {!!fields.length && (
                <p className="mt-1 text-xs capitalize">{fields.join(", ")}</p>
              )}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
