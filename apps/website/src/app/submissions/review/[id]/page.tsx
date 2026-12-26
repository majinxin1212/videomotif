import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { AccountFrame, control, panel } from "@/components/account/frame";
import { CopyReference } from "@/components/account/copy-reference";
import { dateText } from "@/components/account/product";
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
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { orderProduct } from "@/lib/payments/order-view";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { reviewSubmission, type SubmissionRow } from "@/lib/submissions/list";
import { submissionPresentation } from "@/lib/submissions/presentation";
import { Badge } from "../../../payment/order";
import { DeliveryStatus } from "../../delivery-status";
import { ActionForm } from "../../action-form";
import { SubmissionDetailsLayout } from "../../submission-details";
import { Decisions } from "../decisions";
import { ReviewBadge } from "../../review-badge";
import { queueHelp, TestNotice } from "../queue";

export const metadata = pageMetadata(
  "/submissions/review",
  "Review details | VideoMotif",
  "Review a submission and its history.",
  { noIndex: true },
);

const titles = {
  review: "Review decision",
  live: "Live submission",
  refund: "Refund review",
  eligibility: "Payment on hold",
};

function QueueSummary({
  row,
  queue,
  back,
}: {
  row: SubmissionRow;
  queue: ReviewQueue;
  back: string;
}) {
  const test = detectWaffoMode() === "test";

  const help =
    queueHelp[queue] ||
    (row.status === "pending"
      ? "Start the review to pause edits while you check the submission."
      : "Editing is paused. Check the details and links before making a decision.");
  return (
    <>
      <h2 className="text-lg font-semibold">{titles[queue]}</h2>
      <p className="mt-3 leading-6 text-ink-2">{help}</p>
      {test && <TestNotice />}
      {row.review_note && (
        <div className="mt-4 rounded-xl border bg-subtle p-4">
          <h3 className="text-sm font-semibold">Reviewer feedback</h3>
          <p className="mt-1.5 whitespace-pre-wrap leading-5 text-ink-2 [overflow-wrap:anywhere]">
            {row.review_note}
          </p>
        </div>
      )}
      <dl className="mt-5 space-y-3 text-ink-2 [&>div]:flex [&>div]:flex-wrap [&>div]:items-center [&>div]:justify-between [&>div]:gap-2 [&_dd]:font-medium [&_dd]:text-foreground">
        <div>
          <dt>Submitted on</dt>
          <dd>
            <time dateTime={row.created_at}>{dateText(row.created_at)}</time>
          </dd>
        </div>
        {row.resubmitted_at && (
          <div>
            <dt>Resubmitted on</dt>
            <dd>{dateText(row.resubmitted_at, true)}</dd>
          </div>
        )}
        {!row.orders.length && (
          <div>
            <dt>Payment</dt>
            <dd>Free listing</dd>
          </div>
        )}
      </dl>
      {row.orders.map((order) => (
        <div key={order.id} className="mt-3 space-y-3 border-t pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-ink-2">
              {Object.hasOwn(PAYMENT_CATALOG, order.sku)
                ? orderProduct(order.sku).title
                : order.sku}
            </span>
            <Badge status={order.status} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-ink-2">Order number</span>
            <div className="min-w-0">
              <CopyReference value={order.order_no} />
            </div>
          </div>
          {order.paid_at && (
            <p className="text-[13px] text-ink-2">
              Paid on{" "}
              <time dateTime={order.paid_at}>
                {dateText(order.paid_at, true)}
              </time>
            </p>
          )}
        </div>
      ))}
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
            <button className={control} name="operation" value="unpublish">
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
              ? "This submission is no longer in this queue. It may have already been reviewed."
              : "We couldn’t load the submission. Please try again."}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href={back} className={control}>
              <ArrowLeft size={16} />
              Back to queue
            </Link>
            {!result && (
              <a href={destination} className={control}>
                Try again
              </a>
            )}
          </div>
        </div>
      </AccountFrame>
    );
  return (
    <AccountFrame
      section="review"
      title="Review details"
      mobileTitle="Review"
      back={back}
      reference={row.name}
      badge={<ReviewBadge status={row.status} />}
    >
      <SubmissionDetailsLayout
        reviewer
        row={row}
        state={submissionPresentation(row)}
        summary={
          <QueueSummary
            key={row.id + ":" + row.revision}
            row={row}
            queue={filters.queue}
            back={back}
          />
        }
      />
    </AccountFrame>
  );
}
