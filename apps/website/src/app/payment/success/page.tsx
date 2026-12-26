import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { site } from "@/config/site";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { reconcileOrder } from "@/lib/payments/reconcile";
import { RefreshPending } from "./refresh";
import type { PaymentSku, OrderStatus } from "@/lib/payments/types";
import { localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/payment/success",
  "Payment Status | VideoMotif",
  "Check your VideoMotif payment status.",
  { noIndex: true },
);

const messages = {
  review: [
    "Payment under review",
    "Please contact support with your order reference for an update.",
  ],
  partially_refunded: [
    "Partial refund issued",
    "Part of your payment has been refunded.",
  ],
  paid: [
    "Payment Received",
    "Thank you! Your submission is in our priority editorial queue.",
  ],
  pending: [
    "Confirming payment",
    "Confirmation can take a moment. Refresh this page before trying to pay again.",
  ],
  refunded: ["Payment refunded", "Your payment has been refunded."],
  expired: ["Checkout expired", "This checkout session has expired."],
  canceled: ["Order canceled", "This order has been canceled."],
  unknown: [
    "Payment not confirmed",
    "We could not verify this order. If you were charged, contact support before trying again.",
  ],
};

async function getOrder(id: unknown, orderNo: unknown) {
  if (
    typeof id !== "string" ||
    typeof orderNo !== "string" ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) ||
    !/^VM-\d{8}-[A-F0-9]{6}$/.test(orderNo)
  )
    return null;
  try {
    return await reconcileOrder(id, orderNo);
  } catch {
    console.error("[payment] Unable to read order status.");
    return null;
  }
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNo?: string; id?: string }>;
}) {
  const { id, orderNo } = await searchParams;
  const order = await getOrder(id, orderNo);
  const underReview = Object.values(order?.payment_cases ?? {}).some(
    (entry) =>
      !["resolved", "closed", "won"].includes(
        String((entry as { status: string }).status).toLowerCase(),
      ),
  );
  const status: OrderStatus | "unknown" | "review" =
    underReview && order?.status !== "refunded"
      ? "review"
      : (order?.status ?? "unknown");
  const [title, description] = messages[status];
  const skuSpec = order ? PAYMENT_CATALOG[order.sku as PaymentSku] : undefined;
  const orderRef = order?.order_no;

  return (
    <div className="min-h-[70vh] bg-subtle py-14 sm:py-20">
      <div className="layout-frame mx-auto max-w-2xl">
        <div className="rounded-3xl border bg-elevated p-6 sm:p-10 shadow-card space-y-6">
          <div className="flex items-start gap-4">
            {status === "paid" ? (
              <CheckCircle2 size={36} className="shrink-0 text-success-text" />
            ) : (
              <ShieldCheck
                size={36}
                className="shrink-0 text-muted-foreground"
              />
            )}
            <div className="space-y-1.5">
              {status === "pending" && <RefreshPending />}
              <h1>{title}</h1>
              <p className="text-sm leading-6 text-ink-2">{description}</p>
              {status === "pending" && (
                <a
                  href={`/payment/success?id=${id}&orderNo=${orderRef}`}
                  className="text-link underline"
                >
                  Refresh payment status
                </a>
              )}
            </div>
          </div>

          {order && (
            <div className="rounded-2xl border bg-subtle p-4 space-y-2.5 text-xs">
              {skuSpec && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Selected plan</span>
                  <span className="font-semibold text-foreground">
                    {skuSpec.label} (${(order.amount_cents / 100).toFixed(2)}{" "}
                    {order.currency} catalog price)
                  </span>
                </div>
              )}
              {order.charged_cents != null && (
                <p>
                  Charged: ${(order.charged_cents / 100).toFixed(2)}{" "}
                  {order.currency}
                </p>
              )}
              {order.refunded_cents > 0 && (
                <p>
                  Refunded: ${(order.refunded_cents / 100).toFixed(2)}{" "}
                  {order.currency}
                </p>
              )}
              {status === "paid" && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Review SLA</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Clock size={12} className="text-primary" />
                    {skuSpec?.slaLabel ?? "24–48 hours"}
                  </span>
                </div>
              )}
              {orderRef && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Order reference</span>
                  <span className="font-mono font-semibold text-foreground">
                    {orderRef}
                  </span>
                </div>
              )}
            </div>
          )}
          <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-page px-4 py-3 text-xs text-ink-2">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-primary" />
            <p>
              Need to update a URL, logo, or receipt details? Reply directly to{" "}
              <a
                href={`mailto:${site.contactEmail}`}
                className="font-semibold text-link hover:underline"
              >
                {site.contactEmail}
              </a>{" "}
              with your reference ID.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={localePath("/software")}
              className="btn-brand inline-flex h-10 items-center gap-1.5 rounded-lg px-5 text-xs font-semibold"
            >
              <span>Browse Directory</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href={localePath("/")}
              className="inline-flex h-10 items-center rounded-lg border bg-subtle px-4 text-xs font-semibold text-foreground hover:border-border-strong"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
