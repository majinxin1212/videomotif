import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { AccountFrame, control, panel } from "@/components/account/frame";
import { dateText } from "@/components/account/product";
import { pageNumber, listFilters } from "@/lib/account/list-links";
import { requireAccount } from "@/lib/auth/server";
import { operationsPath, queues, workList } from "@/lib/payments/operations";
import { Controls } from "./controls";

export const metadata = {
  title: "Payment operations",
  robots: { index: false, follow: false },
};
const labels: Record<string, string> = {
  attention: "Needs attention",

  all: "All orders & exceptions",
  confirming: "Confirming over 15 min",
  overdue: "Checkout past due",
  dispute: "Open dispute",
  ledger: "Payment ledger mismatch",
  eligibility: "Listing or sponsor conflict",
  refund_review: "Refund review",
  late_charge: "Charged after cancellation",
  failed: "Failed webhook",
  delayed: "Delayed webhook",
  order: "Order",
};
const money = (value: number | null, currency = "USD") =>
  value == null ? "—" : currency + " " + (value / 100).toFixed(2);
export default async function Payments({
  searchParams,
}: {
  searchParams: Promise<{ queue?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const { q } = listFilters(params);
  const queue = queues.find((v) => v === params.queue) ?? "attention";
  const page = pageNumber(params.page);
  const user = await requireAccount(operationsPath);
  const result = await workList(user.id, page, queue, q).catch(() => undefined);
  if (result === null) notFound();
  if (!result)
    return (
      <AccountFrame section="review" title="Payment operations">
        <p role="alert">
          Unable to load payment records. Refresh to try again.
        </p>
      </AccountFrame>
    );
  const { items, mode, count } = result;
  const url = (queue: string, page = 1, term = q) =>
    operationsPath +
    "?" +
    new URLSearchParams({ queue, q: term, page: String(page) });
  return (
    <AccountFrame
      section="review"
      title="Payment operations"
      mobileTitle="Payments"
      badge={
        <span className="rounded-full bg-warning-container px-3 py-1 font-medium text-warning-text">
          {mode === "test" ? "Sandbox" : "Live payments"}
        </span>
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-1" aria-label="Payment queues">
          {queues.map((key) => (
            <Link
              key={key}
              href={url(key)}
              aria-current={key === queue ? "page" : undefined}
              className={
                "rounded-lg px-3 py-2.5 font-medium " +
                (key === queue
                  ? "border bg-elevated shadow-card"
                  : "text-ink-2 hover:text-link")
              }
            >
              {labels[key]}
            </Link>
          ))}
        </nav>
        <form className="flex w-full gap-2 sm:w-auto">
          <input type="hidden" name="queue" value={queue} />
          <input
            name="q"
            className="min-w-0 flex-1 rounded-lg border bg-elevated px-3 sm:w-72"
            type="search"
            defaultValue={q}
            maxLength={80}
            placeholder="Order, transaction, event or issue"
            aria-label="Search this queue"
          />
          <button className={control}>
            <Search size={15} />
            Search
          </button>
        </form>
      </div>
      <div className="min-w-0">
        <section className={panel + " min-w-0 divide-y"}>
          <h2 className="px-5 py-4 text-base font-semibold">
            {labels[queue]} · {count}
          </h2>
          {!items.length && (
            <div className="p-8 text-center text-ink-2">
              {q
                ? "No matching records."
                : page > 1
                  ? "No more records."
                  : "No items in this queue."}{" "}
              <Link className="text-link" href={url("all", 1, "")}>
                Browse all orders
              </Link>
            </div>
          )}
          {items.map((item) => (
            <details key={item.target} className="group">
              <summary className="flex min-h-20 cursor-pointer list-none items-center gap-3 px-5 py-4 hover:bg-subtle">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{item.order_no ?? "Unlinked receipt"}</strong>
                    <span
                      className={
                        "rounded-full px-2 py-1 text-xs font-medium " +
                        (item.queue === "attention"
                          ? "bg-warning-container text-warning-text"
                          : "bg-secondary-active text-ink-2")
                      }
                    >
                      {item.issue === "order" && item.queue === "attention"
                        ? "Check discrepancy"
                        : labels[item.issue]}
                    </span>
                  </div>
                  <p className="mt-1 break-all text-xs leading-5 text-ink-2">
                    {item.event_key ?? item.sku} · {dateText(item.since, true)}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <b>
                    {money(
                      item.charged_cents ?? item.amount_cents,
                      item.currency ?? "USD",
                    )}
                  </b>
                  <p className="text-xs text-ink-2">
                    {item.status?.replaceAll("_", " ")}
                  </p>
                </div>
                <ChevronDown
                  className="shrink-0 group-open:rotate-180"
                  size={16}
                />
              </summary>
              <div className="bg-subtle px-5 py-4">
                <dl className="grid gap-3 sm:grid-cols-3">
                  {[
                    ["Plan price", money(item.amount_cents)],
                    ["Collected", money(item.charged_cents)],
                    ["Refunded", money(item.refunded_cents)],
                    [
                      "Last scheduled or user check",
                      item.checked_at && dateText(item.checked_at, true),
                    ],
                    ["Settled payments", item.settled],
                    [
                      "Payment total",
                      item.ledger_paid == null ? null : money(item.ledger_paid),
                    ],
                    [
                      "Payment refunds",
                      item.ledger_refunded == null
                        ? null
                        : money(item.ledger_refunded),
                    ],
                    ["Attempts", item.attempts],
                    ["Last error", item.last_error?.replaceAll("_", " ")],
                    [
                      "Retry due",
                      item.issue === "delayed" && item.due_at
                        ? dateText(item.due_at, true)
                        : null,
                    ],
                  ].map(
                    ([k, v]) =>
                      v != null && (
                        <div key={k}>
                          <dt className="text-xs text-ink-2">{k}</dt>
                          <dd className="mt-1 font-medium">{v}</dd>
                        </div>
                      ),
                  )}
                </dl>
                {item.references_text?.trim() && (
                  <p className="mt-3 break-all text-xs text-ink-2">
                    Waffo references · {item.references_text}
                  </p>
                )}
                {item.event_key && item.order_no && (
                  <Link
                    href={url("all", 1, item.order_no)}
                    className="mt-3 inline-block text-link"
                  >
                    View order and related receipts →
                  </Link>
                )}
                <p className="mt-3 leading-6 text-ink-2">
                  {item.issue === "late_charge"
                    ? "Check the charge and any refund in Waffo. A canceled order cannot be reactivated here."
                    : item.event_key
                      ? "Retry uses the original verified event."
                      : "Sync applies verified transactions and refunds. It cannot initiate a payment or issue a refund."}
                </p>
                {item.queue !== "resolved" && (
                  <Controls
                    target={item.target}
                    mode={mode}
                    revision={item.revision}
                    stamp={item.stamp}
                    issue={item.issue}
                  />
                )}
              </div>
            </details>
          ))}
          <nav
            className="flex items-center justify-between p-4"
            aria-label="Pagination"
          >
            <span>Page {page}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link className={control} href={url(queue, page - 1)}>
                  Previous
                </Link>
              )}
              {page * 15 < count && (
                <Link className={control} href={url(queue, page + 1)}>
                  Next
                </Link>
              )}
            </div>
          </nav>
        </section>
      </div>
    </AccountFrame>
  );
}
