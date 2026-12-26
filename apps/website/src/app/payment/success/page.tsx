import {
  AccountDetails,
  detailLink,
  infoGrid,
} from "@/components/account/details";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RefreshCw, ReceiptText } from "lucide-react";
import { requireAccount } from "@/lib/auth/server";
import { isSubmissionId } from "@/lib/account/list-links";
import { pageMetadata } from "@/lib/metadata";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { activeAttempt } from "@/lib/payments/checkout-control";
import { closeRequest, pendingMessage } from "@/lib/payments/closure-request";
import { paymentDatabase } from "@/lib/payments/database";
import {
  historyUrl,
  orderDestination,
  orderFilters,
  pageNumber,
} from "@/lib/payments/order-links";
import { paymentSummary } from "@/lib/payments/order-view";
import { reconcileOrder } from "@/lib/payments/reconcile";
import { getPaymentAdapter } from "@/lib/payments/registry";
import type { PaymentSku } from "@/lib/payments/types";
import {
  control,
  dateText,
  money,
  OrderFrame,
  panel,
  paymentStatus,
  Product,
} from "../order";
import { CheckoutActions } from "./checkout-actions";
import { CopyReference } from "@/components/account/copy-reference";

import { RefreshPending } from "./refresh";

export const metadata = pageMetadata(
  "/payment/success",
  "Order details | VideoMotif",
  "Check your VideoMotif payment status.",
  { noIndex: true },
);

type Order = NonNullable<Awaited<ReturnType<typeof reconcileOrder>>>;

function orderGuidance(order: Order, status: ReturnType<typeof paymentStatus>) {
  const listing = Array.isArray(order.listing)
    ? order.listing[0]
    : order.listing;
  switch (status) {
    case "paid":
      if (order.sku.startsWith("sponsor:") && listing?.status === "approved")
        return "Your ad was approved. Check My submissions for its live dates.";
      if (listing && !["pending", "reviewing"].includes(listing.status))
        return null;
      return `Editorial review takes up to ${PAYMENT_CATALOG[order.sku as PaymentSku].slaLabel}.`;
    case "pending":
      if (order.sku.startsWith("sponsor:"))
        return "This reservation holds a sponsor slot. To change the duration, cancel this order first, then choose a new term.";
      return listing?.tier === "free"
        ? "Your free listing keeps its review status until the upgrade is paid."
        : "Complete payment to activate this plan.";
    case "review":
      return "Contact support with your order number for an update.";
    case "confirming":
      return "Please don’t pay again while we check your payment.";
    default:
      return null;
  }
}

async function getOrder(id: string, orderNo: string, userId: string) {
  try {
    return await reconcileOrder(id, orderNo, userId);
  } catch {
    console.error("[payment] Unable to read order status.");
    return null;
  }
}

function PaymentSummary({
  order,
  status,
  refreshUrl,
}: {
  order: Order;
  status: ReturnType<typeof paymentStatus>;
  refreshUrl: string;
}) {
  const { items, label, total } = paymentSummary(order);
  const price = (amount: number) => money(amount, order.currency);
  const providers = new Set(
    order.payments.filter((p) => p.mode === order.mode).map((p) => p.provider),
  );
  const provider =
    providers.size === 1 ? getPaymentAdapter([...providers][0])?.label : null;
  return (
    <>
      <h2 className="text-lg font-semibold">Payment summary</h2>
      <dl className="mt-5 space-y-3 text-ink-2 tabular-nums empty:hidden [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-x-3 [&_dd]:font-medium [&_dd]:text-foreground">
        {provider && (
          <div>
            <dt>Provider</dt>
            <dd>{provider}</dd>
          </div>
        )}
        {items.map(({ name, amount }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{price(amount)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-t border-dashed pt-5">
        <span className="font-semibold">{label}</span>
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-medium text-ink-2">
            {order.currency}
          </span>
          <span className="text-[26px] font-semibold leading-tight tracking-tight tabular-nums">
            {price(total)}
          </span>
        </div>
      </div>
      {status === "pending" ? (
        <CheckoutActions
          id={order.id}
          orderNo={order.order_no}
          resumable={!!activeAttempt(order)?.checkout_url}
        />
      ) : status === "confirming" ? (
        <>
          <RefreshPending
            key={order.id}
            orderNo={order.order_no}
            failed={"checkFailed" in order && !!order.checkFailed}
          />
          <a
            href={refreshUrl}
            className={control + " mt-5 min-h-11 w-full print:hidden"}
          >
            <RefreshCw size={16} />
            Refresh payment status
          </a>
        </>
      ) : null}
    </>
  );
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    orderNo?: string;
    id?: string;
    returned?: string;
    page?: string;
    q?: string;
    group?: string;
  }>;
}) {
  const params = await searchParams;
  const { id, orderNo } = params;
  const filters = orderFilters(params);
  const page = pageNumber(params.page);
  const returned = params.returned === "1";
  const target = orderDestination(id, orderNo, { filters, page, returned });
  const { id: userId } = await requireAccount(target);
  const back = historyUrl(filters, page);
  const order =
    target !== "/payment" && id && orderNo
      ? await getOrder(id, orderNo, userId)
      : null;
  if (!order)
    return (
      <OrderFrame back={back} title="Order unavailable">
        <div
          className={
            panel + " flex flex-col items-center gap-4 px-5 py-14 text-center"
          }
        >
          <ReceiptText className="text-ink-2" size={32} />
          <p className="max-w-md leading-6 text-ink-2">
            Check the order link and sign in to the account that placed the
            order. If you were charged, contact support before trying again.
          </p>
          <Link href={back} className={control}>
            <ArrowLeft size={16} />
            My orders
          </Link>
        </div>
      </OrderFrame>
    );
  const resolved = paymentStatus(order, returned);
  const active = activeAttempt(order);
  const request =
    order.status === "pending" && resolved !== "review" && active
      ? await closeRequest(paymentDatabase(), order, active.id).catch(
          () => undefined,
        )
      : null;
  const status = request !== null ? "confirming" : resolved;
  const submission = isSubmissionId(order.submission_id)
    ? "/submissions/" + order.submission_id
    : null;
  const orderedOn = dateText(order.created_at, true);
  const paidOn = order.paid_at ? dateText(order.paid_at, true) : null;

  return (
    <article>
      <OrderFrame
        back={back}
        title="Order details"
        status={status}
        reference={order.order_no}
      >
        <AccountDetails
          product={<Product sku={order.sku} item={order.item_name} large />}
          description={
            request ? pendingMessage(request) : orderGuidance(order, status)
          }
          link={
            <Link
              href={submission ?? "/submissions"}
              prefetch={false}
              className={detailLink}
            >
              {submission ? "View submission" : "My submissions"}
              <ArrowRight size={15} />
            </Link>
          }
          summary={
            <PaymentSummary order={order} status={status} refreshUrl={target} />
          }
        >
          <h2 className="text-lg font-semibold">Order information</h2>
          <dl className={infoGrid}>
            <div>
              <dt>Order number</dt>
              <dd>
                <CopyReference value={order.order_no} />
              </dd>
            </div>
            <div>
              <dt>Billing email</dt>
              <dd className="break-all">{order.buyer_email}</dd>
            </div>
            <div>
              <dt>{orderedOn === paidOn ? "Ordered & paid" : "Ordered on"}</dt>
              <dd>{orderedOn}</dd>
            </div>
            {paidOn && paidOn !== orderedOn ? (
              <div>
                <dt>Paid on</dt>
                <dd>{paidOn}</dd>
              </div>
            ) : !paidOn &&
              order.expires_at &&
              (status === "pending" || status === "expired") ? (
              <div>
                <dt>
                  {status === "expired" ? "Expired on" : "Payment due by"}
                </dt>
                <dd>{dateText(order.expires_at, true)}</dd>
              </div>
            ) : null}
          </dl>
        </AccountDetails>
      </OrderFrame>
    </article>
  );
}
