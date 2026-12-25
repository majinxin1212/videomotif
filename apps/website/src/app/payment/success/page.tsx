import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { site } from "@/config/site";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import type { PaymentSku } from "@/lib/payments/types";
import { localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/payment/success",
  "Payment Received — Submission Confirmed | VideoMotif",
  "Your VideoMotif listing or sponsor payment has been submitted and queued for priority editorial review.",
  { noIndex: true },
);

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    orderNo?: string;
    id?: string;
    sku?: string;
    tool?: string;
    provider?: string;
  }>;
}) {
  const params = await searchParams;
  const skuKey = params.sku as PaymentSku | undefined;
  const skuSpec = skuKey ? PAYMENT_CATALOG[skuKey] : undefined;
  const toolName = params.tool?.trim() || "your software";
  const orderRef = params.orderNo?.trim() || params.id?.trim();

  return (
    <div className="min-h-[70vh] bg-subtle py-14 sm:py-20">
      <div className="layout-frame mx-auto max-w-2xl">
        <div className="rounded-3xl border bg-elevated p-6 sm:p-10 shadow-card space-y-6">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-success-container text-success-text">
              <CheckCircle2 size={24} />
            </span>
            <div className="space-y-1.5">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-success-text">
                Checkout Completed
              </span>
              <h1>Payment Received</h1>
              <p className="text-sm leading-6 text-ink-2">
                Thank you! Your submission for{" "}
                <strong className="text-foreground">{toolName}</strong> is now
                in our priority editorial queue. We automatically confirm
                payment via secure server webhook and will follow up by email.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border bg-subtle p-4 space-y-2.5 text-xs">
            {skuSpec && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Selected plan</span>
                <span className="font-semibold text-foreground">
                  {skuSpec.label} (${(skuSpec.amountCents / 100).toFixed(0)}{" "}
                  {skuSpec.currency})
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Review SLA</span>
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Clock size={12} className="text-primary" />
                {skuSpec?.slaLabel ?? "24–48 hours"}
              </span>
            </div>
            {orderRef && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Order reference</span>
                <span className="font-mono font-semibold text-foreground">
                  {orderRef}
                </span>
              </div>
            )}
          </div>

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
