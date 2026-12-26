import { Fragment } from "react";
import { CopyReference } from "@/components/account/copy-reference";
import { dateText } from "@/components/account/product";
import type { SubmissionRow } from "@/lib/submissions/list";
import {
  reviewPaymentLabel,
  type submissionPresentation,
} from "@/lib/submissions/presentation";
import { Badge } from "../payment/order";

export function SubmissionFacts({
  row,
  state,
  reviewer = false,
}: {
  row: SubmissionRow;
  state: ReturnType<typeof submissionPresentation>;
  reviewer?: boolean;
}) {
  // The queue can include multiple receipts. Owners see the relevant order only.
  const orders = reviewer ? row.orders : state.order ? [state.order] : [];
  return (
    <dl className="mt-5 space-y-3 text-ink-2 [&>div]:flex [&>div]:flex-wrap [&>div]:items-center [&>div]:justify-between [&>div]:gap-2 [&_dd]:min-w-0 [&_dd]:font-medium [&_dd]:text-foreground">
      <div>
        <dt>Submitted on</dt>
        <dd>
          <time dateTime={row.created_at}>{dateText(row.created_at)}</time>
        </dd>
      </div>
      {row.resubmitted_at && (
        <div>
          <dt>Resubmitted on</dt>
          <dd>
            <time dateTime={row.resubmitted_at}>
              {dateText(row.resubmitted_at, reviewer)}
            </time>
          </dd>
        </div>
      )}
      {orders.map((order) => (
        <Fragment key={order.id}>
          <div className={orders.length > 1 ? "border-t pt-3" : undefined}>
            <dt>
              {reviewer
                ? reviewPaymentLabel(order.sku, state.sku, orders.length)
                : "Payment"}
            </dt>
            <dd>
              <Badge status={reviewer ? order.status : state.status} />
            </dd>
          </div>
          {!reviewer && state.closeAction && order.expires_at && (
            <div>
              <dt>Checkout expiry</dt>
              <dd>
                <time dateTime={order.expires_at}>
                  {dateText(order.expires_at, true)}
                </time>
              </dd>
            </div>
          )}
          <div>
            <dt>Order number</dt>
            <dd>
              {reviewer ? (
                <CopyReference value={order.order_no} />
              ) : (
                <span className="font-mono text-[13px]">{order.order_no}</span>
              )}
            </dd>
          </div>
          {reviewer && order.paid_at && (
            <div>
              <dt>Paid on</dt>
              <dd>
                <time dateTime={order.paid_at}>
                  {dateText(order.paid_at, true)}
                </time>
              </dd>
            </div>
          )}
        </Fragment>
      ))}
    </dl>
  );
}
