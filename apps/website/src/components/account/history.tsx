import type { ReactNode } from "react";
import Link from "next/link";
import {
  ChevronRight,
  RefreshCw,
  Search,
  X,
  ReceiptText,
  Files,
  ClipboardCheck,
  SearchX,
} from "lucide-react";
import {
  listUrl,
  queues,
  accountPaths,
  type ReviewFilters,
  type ListFilters,
  type AccountSection,
} from "@/lib/account/list-links";
import { control, panel } from "./frame";
import { dateText } from "./product";

type Props = {
  section: AccountSection;
  filters: ListFilters | ReviewFilters;
  page: number;
};
const groups = ["all", "listing", "sponsor"] as const;

const queueLabels = {
  review: ["Editorial", "Review"],
  live: ["Live", "Live"],
  refund: ["Refund review", "Refunds"],
  eligibility: ["Payment holds", "Holds"],
};

function Toolbar({ section, filters, page }: Props) {
  const orders = section === "orders";
  const labels = {
    all: "All",
    listing: "Listings",
    sponsor: "Sponsorships",
  };
  const review = "queue" in filters;
  const active = review ? filters.queue : filters.group;
  const tabs = review
    ? queues.map((queue) => ({
        key: queue,
        href: listUrl(section, { ...filters, queue }),
        label: (
          <>
            <span className="lg:hidden">{queueLabels[queue][1]}</span>
            <span className="hidden lg:inline">{queueLabels[queue][0]}</span>
          </>
        ),
      }))
    : groups.map((group) => ({
        key: group,
        href: listUrl(section, { ...filters, group }),
        label: labels[group],
      }));
  const searchLabel = review ? "Search review queue" : "Search " + section;
  const refreshLabel = review ? "Refresh review queue" : "Refresh " + section;
  return (
    <div className="flex flex-col-reverse justify-between gap-2 border-b px-4 pt-4 sm:px-6 md:flex-row md:items-center md:gap-4 md:pt-0">
      <nav
        aria-label={
          review ? "Review queues" : orders ? "Order type" : "Submission type"
        }
        className={`flex items-stretch sm:justify-start ${review ? "justify-between gap-2 max-[360px]:gap-1 sm:gap-3 lg:gap-6" : "gap-6"}`}
      >
        {tabs.map(({ key, href, label }) => (
          <Link
            key={key}
            prefetch={false}
            href={href}
            aria-current={active === key ? "page" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center border-b-2 text-[13px] font-medium sm:text-sm md:min-h-[72px] ${review ? "max-[360px]:text-xs" : ""} ${active === key ? "border-primary text-foreground" : "border-transparent text-ink-2 hover:border-border-strong hover:text-foreground"}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <form
          action={accountPaths[section]}
          role="search"
          aria-label={searchLabel}
          className={`relative min-w-0 flex-1 ${review ? "md:w-60 xl:w-72" : "md:w-72"}`}
        >
          {review
            ? filters.queue !== "review" && (
                <input type="hidden" name="queue" value={filters.queue} />
              )
            : filters.group !== "all" && (
                <input type="hidden" name="group" value={filters.group} />
              )}
          <input
            key={filters.q}
            defaultValue={filters.q}
            name="q"
            type="text"
            inputMode="search"
            maxLength={80}
            aria-label={orders ? "Tool or order number" : "Tool or website"}
            placeholder={orders ? "Tool name or order #" : "Tool or website"}
            className={`h-10 w-full rounded-lg border bg-page pl-10 text-base placeholder:text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 sm:text-sm ${filters.q ? "pr-9" : "pr-2"}`}
          />
          <button
            aria-label={searchLabel}
            className="absolute inset-y-0 left-0 grid w-10 place-items-center text-ink-2 hover:text-link"
          >
            <Search size={16} />
          </button>
          {filters.q && (
            <Link
              prefetch={false}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 grid w-9 place-items-center hover:text-link"
              href={listUrl(section, { ...filters, q: "" })}
            >
              <X size={16} />
            </Link>
          )}
        </form>
        <a
          href={listUrl(section, filters, page)}
          aria-label={refreshLabel}
          title={refreshLabel}
          className={control}
        >
          <RefreshCw size={16} />
        </a>
      </div>
    </div>
  );
}

const columns =
  "md:grid-cols-[minmax(0,1fr)_132px_158px_76px_16px] md:gap-x-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(162px,1fr)_minmax(110px,0.8fr)_minmax(166px,0.9fr)_100px_16px] lg:gap-x-5";

export function AccountHistory({
  section,
  filters,
  page,
  hasNext,
  failed,
  children,
}: Props & { hasNext?: boolean; failed: boolean; children: ReactNode }) {
  const orders = section === "orders";
  const review = "queue" in filters;
  const filtered =
    !!filters.q || (!review && filters.group !== "all") || page > 1;
  const statusHeading = orders ? "Payment status" : "Review status";
  const Icon = review ? ClipboardCheck : orders ? ReceiptText : Files;
  const title = review ? "Review queue" : orders ? "Orders" : "Submissions";
  return (
    <section
      className={panel + " overflow-hidden"}
      aria-label={
        review
          ? "Review queue"
          : orders
            ? "Order history"
            : "Submission history"
      }
    >
      {(review || children || failed || filtered) && (
        <Toolbar section={section} filters={filters} page={page} />
      )}
      {children ? (
        <>
          <div
            aria-hidden
            className={`hidden border-b bg-subtle/70 px-6 py-3 text-xs font-medium text-ink-2 md:grid ${columns}`}
          >
            <span>Tool &amp; plan</span>
            <span className="lg:hidden">
              {orders ? "Order & date" : "Website & date"}
            </span>
            <span className="hidden lg:block">
              {orders ? "Order number" : "Website"}
            </span>
            <span className="hidden lg:block">
              {orders ? "Order date" : "Submitted"}
            </span>
            <span>{statusHeading}</span>
            <span className="text-right">{orders ? "Amount" : "Payment"}</span>
          </div>
          <ul aria-label={title} className="divide-y">
            {children}
          </ul>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 px-5 py-14 text-center sm:py-20">
          {filtered && !failed ? (
            <SearchX size={32} className="text-muted-foreground" />
          ) : (
            <Icon size={36} strokeWidth={1.6} className="text-link" />
          )}
          <h2>
            {failed
              ? title + " unavailable"
              : review
                ? filtered
                  ? "No matching submissions"
                  : "This queue is empty"
                : filtered
                  ? "No matching " + section
                  : "No " + section + " yet"}
          </h2>
          <p className="max-w-sm text-ink-2 leading-6">
            {failed
              ? `We couldn’t load ${review ? "the review queue" : "your " + section}. Please try again.`
              : review
                ? filtered
                  ? "Try a different tool name or website, or return to the full queue."
                  : "Check another queue or refresh to see new submissions."
                : filtered
                  ? orders
                    ? "Try a different tool name, order number or order type."
                    : "Try a different tool name, website or submission type."
                  : orders
                    ? "Your paid listings and sponsorships will appear here when you start checkout. Free listings are in My submissions."
                    : "Submit a tool to track its review, read feedback and manage your listing here."}
          </p>
          {failed ? (
            <a href={listUrl(section, filters, page)} className={control}>
              Try again
            </a>
          ) : filtered ? (
            <Link
              href={
                review
                  ? listUrl("review", { ...filters, q: "" })
                  : accountPaths[section]
              }
              className={control}
            >
              {review ? "Show full queue" : "Show all " + section}
            </Link>
          ) : review ? null : (
            <Link
              href="/submit"
              className="btn-brand mt-2 inline-flex min-h-11 items-center rounded-lg px-5 font-semibold"
            >
              Submit a tool
            </Link>
          )}
        </div>
      )}
      {!failed && (page > 1 || hasNext) && (
        <nav
          aria-label={
            review ? "Queue pages" : orders ? "Order pages" : "Submission pages"
          }
          className="flex items-center justify-between gap-3 border-t px-4 py-3 sm:px-6"
        >
          <span className="text-ink-2">Page {page}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                prefetch={false}
                className={control}
                href={listUrl(section, filters, page - 1)}
              >
                {review ? "Previous" : "Newer"}
              </Link>
            )}
            {hasNext && (
              <Link
                prefetch={false}
                className={control}
                href={listUrl(section, filters, page + 1)}
              >
                {review ? "Next" : "Older"}
              </Link>
            )}
          </div>
        </nav>
      )}
    </section>
  );
}

export function AccountRow({
  href,
  product,
  reference,
  createdAt,
  badge,
  trailing,
}: {
  href: string;
  product: ReactNode;
  reference: ReactNode;
  createdAt: string;
  badge: ReactNode;
  trailing: ReactNode;
}) {
  return (
    <li>
      <Link
        prefetch={false}
        href={href}
        className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 px-4 py-4 transition-colors hover:bg-subtle/70 focus-visible:outline-offset-[-3px] max-[360px]:px-3 sm:px-6 ${columns}`}
      >
        {product}
        <div className="col-span-2 flex items-center justify-between gap-2 text-[13px] text-ink-2 md:contents">
          <div className="flex min-w-0 flex-col gap-1 sm:max-md:flex-row sm:max-md:gap-4 lg:contents">
            {reference}
            <time dateTime={createdAt} className="text-xs lg:text-sm">
              {dateText(createdAt)}
            </time>
          </div>
          {badge}
        </div>
        <div className="col-start-2 row-start-1 flex items-center gap-1 md:contents">
          {trailing}
          <ChevronRight
            aria-hidden
            size={16}
            className="text-muted-foreground group-hover:text-link"
          />
        </div>
      </Link>
    </li>
  );
}
