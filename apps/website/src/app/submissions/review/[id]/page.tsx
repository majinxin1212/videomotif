import { notFound } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { AccountFrame, control, panel } from "@/components/account/frame";
import { SubmissionFacts } from "../../submission-facts";
import {
  listUrl,
  pageNumber,
  reviewFilters,
  submissionDestination,
  type ListSearch,
  type ReviewQueue,
} from "@/lib/account/list-links";
import { requireAccount } from "@/lib/auth/server";
import { pageMetadata } from "@/lib/metadata";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { reviewSubmission, type SubmissionRow } from "@/lib/submissions/list";
import { submissionPresentation } from "@/lib/submissions/presentation";
import { DeliveryStatus } from "../../delivery-status";
import { ActionForm } from "../../action-form";
import { SubmissionDetailsLayout } from "../../submission-details";
import { Decisions } from "../decisions";
import { ReviewBadge } from "../../review-badge";
import { TestNotice } from "../queue";

export const metadata = pageMetadata(
  "/submissions/review",
  "Review details | VideoMotif",
  "Review a submission and its history.",
  { noIndex: true },
);

const titles = {
  review: "Decision",
  live: "Publication",
  refund: "Refund review",
  eligibility: "Payment on hold",
};

function QueueSummary({
  row,
  state,
  queue,
  back,
}: {
  row: SubmissionRow;
  state: ReturnType<typeof submissionPresentation>;
  queue: ReviewQueue;
  back: string;
}) {
  const test = detectWaffoMode() === "test";

  const help = {
    review:
      row.status === "pending"
        ? "Starting a review pauses edits."
        : "Editing is paused during review.",
    live: "Taking this offline removes the profile and ad without issuing a refund.",
    refund: "Check the order and issue any refund in Waffo.",
    eligibility: "Check delivery eligibility. Handle refunds in Waffo.",
  };

  return (
    <>
      <h2 className="text-lg font-semibold">{titles[queue]}</h2>
      <p className="mt-3 leading-6 text-ink-2">{help[queue]}</p>
      {test && <TestNotice />}
      {row.review_note && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">Reviewer feedback</h3>
          <p className="mt-1.5 whitespace-pre-wrap leading-5 text-ink-2 [overflow-wrap:anywhere]">
            {row.review_note}
          </p>
        </div>
      )}
      <SubmissionFacts row={row} state={state} reviewer />
      {queue === "review" && <Decisions row={row} back={back} />}
      {queue === "live" && !test && (
        <>
          <DeliveryStatus row={row} />
          <ActionForm
            id={row.id}
            revision={row.revision}
            successHref={back}
            confirm="Take this profile and any associated ad offline? This does not issue a refund."
          >
            <button
              className={control + " min-h-11 w-full"}
              name="operation"
              value="unpublish"
            >
              Take offline
            </button>
          </ActionForm>
        </>
      )}
    </>
  );
}

export default async function ReviewDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<ListSearch>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const filters = reviewFilters(query);
  const page = pageNumber(query.page);
  const back = listUrl("review", filters, page);
  const destination = submissionDestination(id, filters, page);
  const account = await requireAccount(destination);
  const result = await reviewSubmission(account.id, id, filters.queue).catch(
    () => undefined,
  );
  if (result === null) notFound();
  const row = result?.row;
  if (!row)
    return (
      <AccountFrame section="review" title="Review unavailable" back={back}>
        <div
          className={
            panel + " flex flex-col items-center gap-4 px-5 py-14 text-center"
          }
        >
          <ClipboardCheck className="text-ink-2" size={32} />
          <p className="max-w-md leading-6 text-ink-2">
            {result
              ? "This submission is no longer in this queue."
              : "We couldn’t load the submission. Please try again."}
          </p>
          {!result && (
            <a href={destination} className={control}>
              Try again
            </a>
          )}
        </div>
      </AccountFrame>
    );
  const state = submissionPresentation(row);
  return (
    <AccountFrame
      section="review"
      title="Review details"
      mobileTitle="Submission"
      back={back}
      badge={<ReviewBadge status={row.status} />}
    >
      <SubmissionDetailsLayout
        reviewer
        row={row}
        state={state}
        summary={
          <QueueSummary
            key={row.id + ":" + row.revision}
            row={row}
            state={state}
            queue={filters.queue}
            back={back}
          />
        }
      />
    </AccountFrame>
  );
}
