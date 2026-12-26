import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  drainReconciliationQueue,
  PAGE_SIZE,
} from "@/lib/payments/reconciliation-queue.ts";
import { loadReconciliationPage } from "@/lib/payments/reconciliation-job.ts";

const start = Date.parse("2026-12-26T03:15:00.000Z");

function makeQueues(counts) {
  const queues = Object.fromEntries(
    Object.entries(counts).map(([kind, n]) => [
      kind,
      Array.from({ length: n }, (_, i) => ({ id: kind + i })),
    ]),
  );
  return async (kind, cursor) => {
    const list = queues[kind] ?? [];
    const index = cursor ? list.indexOf(cursor) + 1 : 0;
    return {
      rows: list.slice(index, index + PAGE_SIZE),
      total: cursor ? null : list.length,
    };
  };
}

test("drains beyond 25 pages exactly once, limiting concurrent calls to five", async () => {
  const total = 26 * PAGE_SIZE + 7;
  const seen = new Set();
  let active = 0;
  let peak = 0;
  const result = await drainReconciliationQueue(
    makeQueues({ recent: total }),
    async ({ id }) => {
      active++;
      peak = Math.max(peak, active);
      seen.add(id);
      await Promise.resolve();
      active--;
    },
    start,
    () => start,
  );
  assert.deepEqual(result, { scanned: total, failures: 0, deferred: 0 });
  assert.equal(seen.size, total);
  assert.equal(peak, 5);
});

test("deadline includes unloaded backlog and reserves slots for each queue", async () => {
  const counts = { recent: 50, overdue: 300, settled: 90 };
  const seen = [];
  let now = start;
  const result = await drainReconciliationQueue(
    makeQueues(counts),
    async ({ id }) => {
      seen.push(id);
      now = start + 36_000;
    },
    start,
    () => now,
  );
  assert.deepEqual(seen, [
    "recent0",
    "overdue0",
    "recent1",
    "settled0",
    "recent2",
  ]);
  assert.deepEqual(result, { scanned: 5, failures: 0, deferred: 435 });
});

test("provider errors stay isolated and the next run can recover outstanding work", async () => {
  const done = new Set();
  let now = start;
  const load = makeQueues({ recent: 11 });
  const first = await drainReconciliationQueue(
    load,
    async ({ id }) => {
      if (id === "recent0") throw new Error("provider timeout");
      done.add(id);
      now = start + 36_000;
    },
    start,
    () => now,
  );
  assert.deepEqual(first, { scanned: 5, failures: 1, deferred: 6 });
  const retry = await drainReconciliationQueue(
    async (kind) => {
      const rows = (await load(kind)).rows.filter(({ id }) => !done.has(id));
      return { rows, total: rows.length };
    },
    async ({ id }) => {
      done.add(id);
    },
    now,
    () => now,
  );
  assert.deepEqual(retry, { scanned: 7, failures: 0, deferred: 0 });
  assert.equal(done.size, 11);
});

test("missing counts fail closed and a slow query cannot start a late batch", async () => {
  const unexpected = () => assert.fail("should not dispatch any work");
  await assert.rejects(
    drainReconciliationQueue(
      async () => ({ rows: [], total: null }),
      unexpected,
      start,
      () => start,
    ),
    /Missing reconciliation count/,
  );
  const result = await drainReconciliationQueue(
    makeQueues({ recent: 42 }),
    unexpected,
    start,
    () => start + 40_000,
  );
  assert.deepEqual(result, { scanned: 0, failures: 0, deferred: 42 });
});

test("Supabase query keeps microseconds, null ordering, UUID tie-breaker and due cutoffs", async () => {
  const requests = [];
  const db = createClient("https://db.invalid", "offline", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        requests.push({
          params: new URL(input).searchParams,
          prefer: new Headers(init.headers).get("prefer"),
        });
        return Response.json([], { headers: { "content-range": "*/42" } });
      },
    },
  });
  const timestamp = "2026-11-24T01:23:45.123456+00:00";
  const id = "2cd0eb5b-d159-4b9a-95c0-745b0c6552cf";
  const cursor = { id, created_at: timestamp, checked_at: null };
  const first = await loadReconciliationPage(db, "test", start, "recent");
  assert.equal(first.total, 42);
  assert.equal(requests[0].prefer, "count=exact");
  assert.equal(
    requests[0].params.get("order"),
    "checked_at.asc.nullsfirst,created_at.asc,id.asc",
  );
  assert.equal(requests[0].params.get("mode"), "eq.test");
  assert.equal(
    requests[0].params.get("created_at"),
    "gte.2026-12-19T03:15:00.000Z",
  );
  await loadReconciliationPage(db, "test", start, "overdue", cursor);
  const { params } = requests[1];
  assert.equal(params.get("created_at"), "lt.2026-12-19T03:15:00.000Z");
  assert.deepEqual(params.getAll("or"), [
    "(checked_at.is.null,checked_at.lt.2026-12-19T03:15:00.000Z)",
    `(checked_at.not.is.null,and(checked_at.is.null,created_at.gt.${timestamp}),and(checked_at.is.null,created_at.eq.${timestamp},id.gt.${id}))`,
  ]);
  const checked = "2026-12-20T00:00:00.000002+00:00";
  await loadReconciliationPage(db, "test", start, "settled", {
    ...cursor,
    checked_at: checked,
  });
  assert.equal(
    requests[2].params.get("status"),
    "in.(paid,partially_refunded)",
  );
  assert.deepEqual(requests[2].params.getAll("or"), [
    "(checked_at.is.null,checked_at.lt.2026-12-26T03:14:00.000Z)",
    `(checked_at.gt.${checked},and(checked_at.eq.${checked},created_at.gt.${timestamp}),and(checked_at.eq.${checked},created_at.eq.${timestamp},id.gt.${id}))`,
  ]);
});
