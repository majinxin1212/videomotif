import type { OrderSnapshot } from "./reconcile";

export interface QueueOrder extends OrderSnapshot {
  checked_at: string | null;
  created_at: string;
}

export type QueueKind = "recent" | "overdue" | "settled";

type LoadPage = (
  kind: QueueKind,
  after?: QueueOrder,
) => Promise<{ rows: QueueOrder[]; total: number | null }>;

export const PAGE_SIZE = 25;
const MAX_CONCURRENT = 5;
// Leave room for two bounded Waffo reads with retries and the final DB writes.
const START_BUDGET_MS = 30_000;

async function openQueue(kind: QueueKind, load: LoadPage) {
  const first = await load(kind);
  if (first.total === null) throw new Error("Missing reconciliation count");
  const total = first.total;
  let rows = first.rows;
  let index = 0;
  let consumed = 0;

  return {
    total,
    async take() {
      if (consumed >= total) return;
      if (index >= rows.length) {
        const cursor = rows.at(-1);
        if (!cursor) return;
        rows = (await load(kind, cursor)).rows;
        index = 0;
        if (!rows.length) return;
      }
      consumed++;
      return rows[index++];
    },
  };
}

export async function drainReconciliationQueue(
  load: LoadPage,
  processOrder: (order: QueueOrder) => Promise<void>,
  startedAt: number,
  now = Date.now,
) {
  const [recent, overdue, settled] = await Promise.all([
    openQueue("recent", load),
    openQueue("overdue", load),
    openQueue("settled", load),
  ]);
  const total = recent.total + overdue.total + settled.total;
  // Guarantee progress on older unpaid orders and refunds even when newer
  // checkouts arrive continuously. Empty queues give up their slots.
  const rotation = [recent, overdue, recent, settled, recent];
  let next = 0;
  let scanned = 0;
  let failures = 0;
  const hasTime = () => now() - startedAt < START_BUDGET_MS;
  while (scanned < total && hasTime()) {
    const batch: QueueOrder[] = [];
    let empty = 0;
    while (
      batch.length < MAX_CONCURRENT &&
      empty < rotation.length &&
      hasTime()
    ) {
      const queue = rotation[next++ % rotation.length];
      const order = await queue.take();
      if (order) {
        batch.push(order);
        empty = 0;
      } else {
        empty++;
      }
    }
    if (!batch.length || !hasTime()) break;
    const jobs = await Promise.allSettled(batch.map(processOrder));
    scanned += jobs.length;
    failures += jobs.filter((job) => job.status === "rejected").length;
  }

  // Count the entire eligible snapshot, including pages we never fetched.
  return { scanned, failures, deferred: total - scanned };
}
