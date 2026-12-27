import { notifyPaidOrder } from "@/lib/notifications/paid-order";
import { paymentDatabase, type PaymentDatabase } from "./database";
import { finishClaimedHook } from "./inbox";
import { detectWaffoMode } from "./providers/waffo-config";
import { getPaymentAdapter } from "./registry";
import type { NormalizedWebhookEvent, PaymentProviderAdapter } from "./types";
import { searchPattern } from "@/lib/account/search";

export const operationsPath = "/submissions/payments";
export const queues = ["attention", "all"] as const;
export type WorkItem = {
  target: string;
  order_id: string | null;
  order_no: string | null;
  status: string | null;
  sku: string | null;
  currency: string | null;
  amount_cents: number | null;
  ledger_paid: number | null;
  ledger_refunded: number | null;
  settled: number | null;
  charged_cents: number | null;
  refunded_cents: number | null;
  issue: string;
  event_key: string | null;
  attempts: number | null;
  last_error: string | null;
  since: string;
  due_at: string | null;
  checked_at: string | null;
  queue: string;
  stamp: string;
  revision: number;
  references_text: string | null;
};
export async function isOperator(
  id: string,
  db: PaymentDatabase = paymentDatabase(),
) {
  if (!id) return false;
  const { data, error } = await db
    .from("payment_operators")
    .select("user_id")
    .eq("user_id", id)
    .maybeSingle();
  return !error && data?.user_id === id;
}
export async function workList(
  id: string,
  page: number,
  queue: string,
  q: string,
  db: PaymentDatabase = paymentDatabase(),
) {
  if (!(await isOperator(id, db))) return null;
  const mode = detectWaffoMode();
  let query = db
    .from("payment_work")
    .select("*", { count: "exact" })
    .eq("mode", mode);
  if (queue !== "all") query = query.eq("queue", queue);
  if (q) {
    const term = searchPattern(q);
    query = query.or(
      ["order_no", "event_key", "references_text", "issue"]
        .map((k) => k + ".ilike." + term)
        .join(","),
    );
  }
  const start = (page - 1) * 15;
  const { data, error, count } = await query
    .order("since")
    .order("target")
    .range(start, start + 14);
  if (error || !data || count == null) throw Error("Queue unavailable");
  const items = data as WorkItem[];
  return { items, count, mode };
}

export async function operate(
  id: string,
  form: FormData,
  db: PaymentDatabase = paymentDatabase(),
  adapter: PaymentProviderAdapter | undefined = getPaymentAdapter("waffo"),
) {
  const mode = detectWaffoMode();
  if (!(await isOperator(id, db))) return "denied";
  const subject = String(form.get("target") ?? "");
  const op = String(form.get("op") ?? "");
  const memo = String(form.get("reason") ?? "").trim();
  const expected = String(form.get("revision") ?? "");
  const stamp = String(form.get("stamp") ?? "");
  if (
    !/^(order|hook):[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(
      subject,
    ) ||
    !["check", "retry"].includes(op) ||
    memo.length < 3 ||
    memo.length > 500 ||
    !/^\d{1,15}$/.test(expected) ||
    !stamp ||
    stamp.length > 128 ||
    form.get("mode") !== mode
  )
    return "invalid";
  const { data: item, error } = await db
    .from("payment_work")
    .select("target,order_id,status,revision,stamp,issue,queue")
    .eq("mode", mode)
    .eq("target", subject)
    .maybeSingle();
  if (
    error ||
    !item ||
    item.queue === "resolved" ||
    item.revision !== Number(expected) ||
    item.stamp !== stamp
  )
    return "stale";
  let snapshot: NormalizedWebhookEvent | null = null;
  let disputes: NormalizedWebhookEvent[] | null = [];
  let failed = false;
  if (
    !adapter ||
    adapter.mode !== mode ||
    adapter.id !== "waffo" ||
    !adapter.isConfigured()
  )
    return "configuration";
  if (op === "check") {
    if (!item.order_id || subject !== "order:" + item.order_id)
      return "invalid";
    try {
      snapshot = await adapter.lookupPayment(item.order_id);
    } catch {
      failed = true;
    }
    if (snapshot && adapter.lookupCases) {
      try {
        disputes = await adapter.lookupCases(snapshot);
      } catch {
        disputes = null;
      }
    }
  }
  const reply = await db.rpc("payment_operation", {
    operator_id: id,
    environment: mode,
    subject,
    expected: Number(expected),
    version_stamp: stamp,
    op,
    memo,
    snapshot,
    disputes,
    lookup_failed: failed,
  });
  if (reply.error || !reply.data?.outcome) return "stale";
  // The RPC checks the pre-lookup status stamp while holding the order lock.
  // A failed dispute lookup can still leave a successfully settled order.
  if (
    op === "check" &&
    snapshot?.kind === "payment.succeeded" &&
    (item.status === "pending" || item.status === "expired") &&
    ["synced", "cases_unavailable"].includes(reply.data.outcome)
  ) {
    await notifyPaidOrder(db, item.order_id, mode);
  }
  if (reply.data.outcome !== "claimed") return String(reply.data.outcome);

  try {
    const result = await finishClaimedHook(db, adapter, reply.data);
    if ("notify" in result && typeof result.notify === "function")
      await result.notify().catch(() => {});
    return result.reason === "manual_review" ? "mismatch" : "processed";
  } catch {
    return "retry_failed";
  }
}
