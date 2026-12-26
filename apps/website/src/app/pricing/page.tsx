import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SPONSOR_DURATIONS, SUBMIT_TIERS } from "@/config/pricing";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/pricing",
  "Listing & Sponsorship Pricing | VideoMotif",
  "Compare review times, one-time listing fees and sponsored placement options for software publishers on VideoMotif.",
);

export default function PricingPage() {
  return (
    <div className="layout-frame mx-auto max-w-[1120px] space-y-10 py-8 sm:py-12">
      <header className="space-y-3">
        <p className="text-sm font-semibold text-link">For software publishers</p>
        <h1>Listing and sponsorship pricing</h1>
        <p className="max-w-3xl text-base leading-7 text-ink-2">
          Browsing VideoMotif is free. Publishers can pay for faster editorial
          review or sponsor a placement in the directory. All prices are in
          USD. Pay once per order, with no subscription or automatic renewal.
        </p>
      </header>

      <section aria-labelledby="listings" className="space-y-4">
        <h2 id="listings">Directory listings</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {SUBMIT_TIERS.map((tier) => (
            <article key={tier.id} className="space-y-3 rounded-2xl border bg-elevated p-5 shadow-card">
              <h3 className="text-base font-semibold">{tier.name}</h3>
              <p className="text-3xl font-semibold tracking-tight">{tier.price}</p>
              <p className="text-sm leading-6 text-ink-2">{tier.perkSummary}</p>
            </article>
          ))}
        </div>
        <Link href="/submit" className="btn-brand inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold">
          Submit a tool <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section aria-labelledby="sponsors" className="space-y-4">
        <h2 id="sponsors">Sponsored placements</h2>
        <p className="max-w-3xl text-sm leading-6 text-ink-2">
          Your approved ad appears on our homepage, software directory and
          alternatives pages. Each placement is labeled as sponsored. The
          selected term starts when your ad goes live.
        </p>
        <dl className="grid divide-y rounded-2xl border bg-elevated sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {SPONSOR_DURATIONS.map((term) => (
            <div key={term.id} className="flex items-center justify-between gap-2 p-5">
              <dt className="font-medium">{term.label}</dt>
              <dd className="text-xl font-semibold">{term.price} <span className="text-sm font-normal text-ink-2">total</span></dd>
            </div>
          ))}
        </dl>
        <Link href="/advertise" className="inline-flex h-10 items-center gap-2 rounded-xl border bg-elevated px-4 text-sm font-semibold hover:bg-subtle">
          Request a placement <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section aria-labelledby="refunds" className="space-y-3 border-t pt-6 text-sm leading-6 text-ink-2">
        <h2 id="refunds" className="text-foreground">Payment and refunds</h2>
        <p>
          Sign in to submit a tool or sponsorship request. For paid plans,
          check the total and any taxes at Waffo Pancake checkout. Review
          starts when payment is confirmed. Payment does not guarantee
          editorial approval.
        </p>
        <p>
          We give a full refund if we issue a final rejection of any paid
          listing or sponsorship. We review voluntary withdrawals and refund
          requests after publication individually. Email{" "}
          <a href={`mailto:${site.contactEmail}`} className="text-link hover:underline">{site.contactEmail}</a>
          {" "}with your order reference. Read our{" "}
          <Link href="/terms#refunds" className="text-link hover:underline">cancellation and refund policy</Link>.
        </p>
      </section>
    </div>
  );
}
