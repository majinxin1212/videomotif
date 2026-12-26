import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  Layers3,
  Megaphone,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react";
import { SPONSOR_DURATIONS, SUBMIT_TIERS } from "@/config/pricing";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/pricing",
  "Listing & Sponsorship Pricing | VideoMotif",
  "Compare review times, one-time listing fees and sponsored placement options for software publishers on VideoMotif.",
);

const icons = { free: Layers3, fastpass: Zap, featured: Star };

export default function PricingPage() {
  return (
    <div className="relative isolate">
      <div
        aria-hidden
        className="hero-ambient-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[580px]"
      >
        <div className="hero-editorial-grid absolute inset-x-0 top-0 h-[360px]" />
      </div>
      <div className="layout-frame mx-auto max-w-[1160px] pb-16">
        <header className="mx-auto max-w-4xl pt-9 pb-8 text-center sm:pt-14 sm:pb-12">
          <p className="font-mono text-xs font-semibold tracking-[0.12em] text-link uppercase">
            For software publishers
          </p>
          <h1 className="mt-3 text-[32px] tracking-[-0.04em] text-balance sm:text-[44px] lg:text-5xl">
            Listing and sponsorship pricing
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-6 text-balance text-ink-2">
            Browse and list your tool for free, pay for a faster review, or
            sponsor a placement. All prices are in USD. Paid plans are one-time
            purchases with no automatic renewal.
          </p>
        </header>

        <section
          aria-labelledby="listings"
          className="grid items-center gap-4 sm:grid-cols-[1fr_auto] sm:gap-5"
        >
          <h2 id="listings">Directory listings</h2>
          <Link
            href="/submit"
            className="order-last inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-5 text-sm font-semibold text-page transition-opacity hover:opacity-85 sm:order-none"
          >
            Submit a tool <ArrowRight size={16} aria-hidden />
          </Link>
          <div className="grid gap-4 sm:col-span-2 md:grid-cols-3">
            {SUBMIT_TIERS.map((tier) => {
              const featured = tier.id === "featured";
              const Icon = icons[tier.id];
              return (
                <article
                  key={tier.id}
                  className={`rounded-2xl border bg-elevated p-5 shadow-card lg:p-6 ${featured ? "border-brand-300 bg-linear-to-br from-brand-50 via-brand-50/40 to-elevated dark:border-brand-400/65 dark:from-brand-500/10 dark:via-transparent" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2 md:block">
                    <h3 className="flex items-center gap-2.5 text-lg">
                      <Icon
                        size={20}
                        aria-hidden
                        className={
                          tier.id === "free" ? "text-ink-2" : "text-link"
                        }
                      />
                      {tier.name}
                    </h3>
                    <p className="flex items-baseline gap-2 md:mt-5">
                      <span className="text-3xl font-bold tracking-[-0.045em] tabular-nums md:text-[40px] md:leading-none">
                        {tier.price}
                      </span>
                      <span className="hidden text-sm text-ink-2 md:inline">
                        {tier.requiresBadge ? "free" : "one-time"}
                      </span>
                    </p>
                  </div>
                  <ul className="mt-4 space-y-2 border-t pt-4 text-sm leading-5 text-ink-2 md:mt-5 md:space-y-3 md:pt-5">
                    <li className="flex gap-2.5">
                      <Clock3
                        size={16}
                        aria-hidden
                        className="mt-0.5 shrink-0"
                      />
                      <span>
                        Editorial review {tier.requiresBadge ? "in" : "within"}{" "}
                        <strong className="font-semibold text-foreground">
                          {tier.slaLabel}
                        </strong>
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <BadgeCheck
                        size={16}
                        aria-hidden
                        className="mt-0.5 shrink-0"
                      />
                      {tier.requiresBadge
                        ? "Add a VideoMotif badge to your site before publication."
                        : "No website badge required"}
                    </li>
                    {featured && (
                      <li className="flex gap-2.5">
                        <Star
                          size={16}
                          aria-hidden
                          className="mt-0.5 shrink-0 text-link"
                        />
                        <span>
                          30-day highlight in the directory and categories if
                          approved
                        </span>
                      </li>
                    )}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="sponsors"
          className="mt-8 grid items-center gap-5 rounded-2xl border bg-subtle p-5 sm:mt-10 sm:p-7 md:grid-cols-[1fr_1.2fr] md:gap-x-10 lg:p-8"
        >
          <div>
            <h2 id="sponsors" className="flex items-center gap-3">
              <Megaphone size={22} aria-hidden className="shrink-0 text-link" />{" "}
              Sponsored placements
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-ink-2">
              Your ad runs on the homepage, in the software directory and on
              alternatives pages. We label each ad as sponsored. Your term
              starts when the approved ad goes live.
            </p>
          </div>
          <dl className="divide-y rounded-xl border bg-elevated px-4 sm:px-5 md:col-start-2 md:row-span-2 md:row-start-1">
            {SPONSOR_DURATIONS.map((term) => (
              <div
                key={term.id}
                className="flex items-center justify-between gap-2 py-3.5"
              >
                <dt className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                  {term.label}
                  {term.id !== "1m" && (
                    <span className="rounded-md bg-success-container px-2 py-1 font-mono text-xs font-semibold text-success-text">
                      {term.badge}
                    </span>
                  )}
                </dt>
                <dd className="shrink-0 text-xl font-semibold tracking-tight tabular-nums">
                  {term.price}{" "}
                  <span className="text-xs font-normal tracking-normal text-ink-2">
                    total
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <Link
            href="/advertise"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-elevated px-5 text-sm font-semibold transition-colors hover:border-brand-400 md:justify-self-start"
          >
            Request a placement <ArrowRight size={16} aria-hidden />
          </Link>
        </section>

        <section
          aria-labelledby="refunds"
          className="mt-10 grid gap-4 border-t pt-8 text-sm leading-6 text-ink-2 md:grid-cols-[1fr_2fr]"
        >
          <h2
            id="refunds"
            className="flex scroll-mt-24 items-start gap-2 text-lg text-foreground"
          >
            <ShieldCheck size={20} className="mt-1 shrink-0" aria-hidden />{" "}
            Payment and refunds
          </h2>
          <div className="space-y-3">
            <p>
              Sign in to submit a tool or request an ad. For paid plans, check
              the total and any taxes at Waffo Pancake checkout. Review starts
              when payment is confirmed. Payment does not guarantee editorial
              approval.
            </p>
            <p>
              We give a full refund if we issue a final rejection of a paid
              listing or sponsorship. We review voluntary withdrawals and refund
              requests after publication individually.
            </p>
            <p>
              Email{" "}
              <a
                href={`mailto:${site.contactEmail}`}
                className="break-words text-link hover:underline"
              >
                {site.contactEmail}
              </a>{" "}
              with your order reference or read our{" "}
              <Link href="/terms#refunds" className="text-link hover:underline">
                cancellation and refund policy
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
