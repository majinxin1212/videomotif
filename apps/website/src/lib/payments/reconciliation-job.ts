import { paymentDatabase, type PaymentDatabase } from "./database";
import { checkOrder } from "./reconcile";
import {
  drainReconciliationQueue,
  PAGE_SIZE,
  type QueueKind,
  type QueueOrder,
} from "./reconciliation-queue";

const DAY = 86_400_000;

// Offset pagination skips rows as workers advance checked_at. Keep the
// original ordering key, including the UUID tie breaker and full DB precision.
function afterCursor({ checked_at, created_at, id }: QueueOrder) {
  const sameCheck = checked_at
    ? `checked_at.eq.${checked_at}`
    : "checked_at.is.null";
  const newerCheck = checked_at
    ? `checked_at.gt.${checked_at}`
    : "checked_at.not.is.null";
  return [
    newerCheck,
    `and(${sameCheck},created_at.gt.${created_at})`,
    `and(${sameCheck},created_at.eq.${created_at},id.gt.${id})`,
  ].join(",");
}

export async function loadReconciliationPage(
  db: PaymentDatabase,
  mode: "test" | "prod",
  startedAt: number,
  kind: QueueKind,
  cursor?: QueueOrder,
) {
  const settled = kind === "settled";
  const sevenDaysAgo = new Date(startedAt - 7 * DAY).toISOString();
  // Unchecked orders never age out. Revisit older unpaid sessions weekly
  // instead of letting abandoned checkouts consume every daily batch.
  const dueBefore =
    kind === "overdue"
      ? sevenDaysAgo
      : new Date(startedAt - 60_000).toISOString();

  let query = db
    .from("orders")
    .select(
      "id, order_no, submission_id, sku, status, mode, created_at, checked_at, user_id, expires_at, confirming_at, listing:software_submissions(tier,status),payments(id,provider,mode,status,checkout_session_id,expires_at)",
      { count: cursor ? undefined : "exact" },
    )
    .eq("mode", mode)
    .in(
      "status",
      settled ? ["paid", "partially_refunded"] : ["pending", "expired"],
    )
    .or(`checked_at.is.null,checked_at.lt.${dueBefore}`);

  if (settled) {
    query = query.gte(
      "created_at",
      new Date(startedAt - 180 * DAY).toISOString(),
    );
  } else if (kind === "recent") {
    query = query.gte("created_at", sevenDaysAgo);
  } else {
    query = query.lt("created_at", sevenDaysAgo);
  }
  if (cursor) query = query.or(afterCursor(cursor));

  const { data, count, error } = await query
    .order("checked_at", { ascending: true, nullsFirst: true })
    .order("created_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(PAGE_SIZE);
  if (error || !data) throw new Error("Cannot load reconciliation queue");
  return { rows: data, total: count };
}

export async function runReconciliationJob(mode: "test" | "prod") {
  const startedAt = Date.now();
  const db = paymentDatabase();
  return drainReconciliationQueue(
    (kind, cursor) => loadReconciliationPage(db, mode, startedAt, kind, cursor),
    async (order) => {
      const result = await checkOrder(db, order);
      if (result === "unavailable")
        throw new Error("No matching payment provider");
    },
    startedAt,
  );
}
