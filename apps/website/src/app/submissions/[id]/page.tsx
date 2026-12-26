import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Files } from "lucide-react";
import { AccountFrame, control, panel } from "@/components/account/frame";
import { SubmissionDetailsLayout } from "../submission-details";
import { dateText } from "@/components/account/product";
import {
  isSubmissionId,
  listFilters,
  listUrl,
  pageNumber,
  submissionDestination,
  type ListSearch,
} from "@/lib/account/list-links";
import { requireAccount } from "@/lib/auth/server";
import { pageMetadata } from "@/lib/metadata";
import { orderDestination } from "@/lib/payments/order-links";
import { mySubmission, type SubmissionRow } from "@/lib/submissions/list";
import { submissionPresentation } from "@/lib/submissions/presentation";
import { ownerOptions } from "@/lib/submissions/review";
import { Badge } from "../../payment/order";
import { EditControls } from "../edit-controls";
import { SwitchToFree } from "../switch-to-free";
import { ReviewBadge } from "../review-badge";
import { DeliveryStatus } from "../delivery-status";

export const metadata = pageMetadata(
  "/submissions",
  "Submission details | VideoMotif",
  "View your submission and editorial feedback.",
  { noIndex: true },
);

function guidance(
  row: SubmissionRow,
  state: ReturnType<typeof submissionPresentation>,
) {
  if (
    row.refund_review &&
    row.orders.some(
      (o) => o.status === "paid" || o.status === "partially_refunded",
    )
  )
    return "Refund review in progress. Check your order for updates.";
  if (state.upgradePending)
    return "Your free listing keeps its review status until the upgrade is paid.";
  switch (row.status) {
    case "draft":
      return state.status === "confirming"
        ? "Check the order before paying again."
        : state.status === "pending"
          ? "Complete payment to send this draft for review."
          : "Review hasn’t started. Check your order for details.";
    case "reviewing":
      return "Editing is paused during review.";
    case "rejected":
      return ownerOptions(row).resubmit
        ? null
        : "This decision is final. Resubmission is closed.";
    default:
      return null;
  }
}

function ReviewSummary({
  row,
  state,
}: {
  row: SubmissionRow;
  state: ReturnType<typeof submissionPresentation>;
}) {
  const { order, status, canSwitchToFree } = state;
  const hint = guidance(row, state);
  const pay = status === "pending";
  const orderLink = order && (
    <Link
      href={orderDestination(order.id, order.order_no)}
      prefetch={false}
      className={
        (pay
          ? "btn-brand inline-flex items-center justify-center gap-2 rounded-lg font-semibold"
          : control) + " min-h-11 w-full"
      }
    >
      {pay ? "Payment options" : "View order"}
      <ArrowRight aria-hidden size={16} />
    </Link>
  );
  return (
    <>
      <h2 className="text-lg font-semibold">
        {row.review_note ? "Reviewer feedback" : "Review summary"}
      </h2>
      {row.review_note && (
        <p className="mt-3 whitespace-pre-wrap leading-6 text-ink-2 [overflow-wrap:anywhere]">
          {row.review_note}
        </p>
      )}
      {hint && <p className="mt-3 leading-6 text-ink-2">{hint}</p>}
      {row.status === "approved" && <DeliveryStatus row={row} />}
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
            <dd>{dateText(row.resubmitted_at)}</dd>
          </div>
        )}
        {order && (
          <>
            <div>
              <dt>Payment</dt>
              <dd>
                <Badge status={status} />
              </dd>
            </div>
            <div>
              <dt>Order number</dt>
              <dd className="font-mono text-[13px]">{order.order_no}</dd>
            </div>
          </>
        )}
      </dl>
      <div className="mt-5 grid gap-2 border-t border-dashed pt-5 empty:hidden">
        {pay && orderLink}
        <EditControls row={row} key={row.revision}>
          {!pay && orderLink}
          {canSwitchToFree && order && (
            <SwitchToFree id={row.id} orderId={order.id} />
          )}
        </EditControls>
      </div>
    </>
  );
}

export default async function SubmissionDetails({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<ListSearch>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!isSubmissionId(id)) notFound();
  const filters = listFilters(query);
  const page = pageNumber(query.page);
  const back = listUrl("submissions", filters, page);
  const destination = submissionDestination(id, filters, page);
  const account = await requireAccount(destination);
  let row;
  try {
    row = await mySubmission(account.id, id);
  } catch {
    row = undefined;
  }
  if (!row)
    return (
      <AccountFrame
        section="submissions"
        back={back}
        title="Submission unavailable"
      >
        <div
          className={
            panel + " flex flex-col items-center gap-4 px-5 py-14 text-center"
          }
        >
          <Files className="text-ink-2" size={32} />
          <p className="max-w-md leading-6 text-ink-2">
            {row === undefined
              ? "We couldn’t load this submission. Please try again."
              : "Check the submission link and sign in to the account that submitted this tool."}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href={back} className={control}>
              <ArrowLeft size={16} />
              My submissions
            </Link>
            {row === undefined && (
              <a href={destination} className={control}>
                Try again
              </a>
            )}
          </div>
        </div>
      </AccountFrame>
    );
  const state = submissionPresentation(row);
  return (
    <AccountFrame
      section="submissions"
      title="Submission details"
      mobileTitle="Submission"
      back={back}
      reference={row.name}
      badge={<ReviewBadge status={row.status} />}
    >
      <SubmissionDetailsLayout
        row={row}
        state={state}
        summary={<ReviewSummary row={row} state={state} />}
      />
    </AccountFrame>
  );
}
