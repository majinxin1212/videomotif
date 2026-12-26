import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { waffoProviderAdapter as provider } from "@/lib/payments/providers/waffo";
import { STORE_ID } from "@/lib/payments/providers/waffo-config";
import { actOnCheckout } from "@/lib/payments/checkout-control";
import { checkOrder } from "@/lib/payments/reconcile";

const id = crypto.randomUUID();
const owner = crypto.randomUUID();
const session = "cs_" + crypto.randomUUID();
const ref = "VM-20261227-ABCDEF";
const switchRpc = "submit_closed_listing_free_checked";
const key = generateKeyPairSync("rsa", {
  modulusLength: 2048,
}).privateKey.export({ format: "pem", type: "pkcs8" });

function fixture(t) {
  const env = process.env;
  process.env = {
    ...env,
    VERCEL_ENV: "preview",
    WAFFO_MERCHANT_ID: "MER_0000000000000000000000",
    WAFFO_TEST_PRIVATE_KEY: key,
  };
  t.after(() => {
    process.env = env;
  });
  const deadline = new Date(Date.now() + 3600000).toISOString();
  const attempt = {
    id: crypto.randomUUID(),
    mode: "test",
    provider: "waffo",
    status: "initiated",
    checkout_session_id: session,
    checkout_url: "https://checkout.example.org/",
    expires_at: deadline,
  };
  const order = {
    id,
    order_no: ref,
    user_id: owner,
    mode: "test",
    sku: "submit:featured",
    submission_id: crypto.randomUUID(),
    status: "pending",
    expires_at: deadline,
    payments: [attempt],
  };
  const notes = [],
    calls = [];
  const activity = { store: { id: STORE_ID }, payments: [], onetimeOrders: [] };
  const gateway = { code: "SESSION_NOT_FOUND", status: 404 };
  const flags = { conflict: false, fail: false, editAfterCheck: false };
  const draft = {
    id: order.submission_id,
    official_url: "https://demo.example.org",
    status: "draft",
    tier: "featured",
    revision: 3,
  };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url).endsWith("/expire")) {
      return gateway.code
        ? Response.json(
            { errors: [{ message: gateway.code }] },
            { status: gateway.status },
          )
        : Response.json({
            data: { status: "expired", checkoutSessionId: session },
          });
    }
    const { query } = JSON.parse(init.body);
    return Response.json({
      data: query.includes("onetimeOrders(") ? activity : { payments: [] },
    });
  });
  const db = createClient("https://db.invalid", "test", {
    global: {
      fetch: async (input, init) => {
        const url = new URL(input),
          resource = url.pathname.split("/").pop();
        const body = init.body ? JSON.parse(init.body) : null;
        if (resource === "orders") return Response.json([order]);
        if (resource === "payment_actions") {
          if (init.method === "POST") {
            notes.push(body);
            return new Response(null, { status: 201 });
          }
          return Response.json(notes.slice(0, 1));
        }
        if (resource === "software_submissions") return Response.json(draft);
        if (resource === "listing_conflict") {
          if (flags.editAfterCheck) draft.revision++;
          return Response.json(flags.conflict);
        }
        calls.push([resource, body]);
        if (resource === switchRpc) {
          if (flags.fail)
            return Response.json({ code: "PGRST000" }, { status: 500 });
          if (body.expected_revision !== draft.revision)
            return Response.json(false);
          draft.tier = "free";
          draft.status = "pending";
          draft.revision++;
        }
        if (resource === "close_checkout") {
          order.status = body.reason;
          attempt.status = "expired";
        }
        return Response.json(resource === "change_submission" ? "ok" : true);
      },
    },
  });
  const act = (action, follow) =>
    actOnCheckout(db, owner, id, ref, action, follow);
  const expire = () => {
    order.expires_at = attempt.expires_at = "2025-01-01T00:00:00Z";
  };
  return {
    act,
    db,
    order,
    attempt,
    expire,
    activity,
    notes,
    calls,
    gateway,
    flags,
    draft,
  };
}

test("legacy cancel records the owner's intent, stops resuming and closes only after expiry", async (t) => {
  const f = fixture(t);
  assert.equal(await f.act("resume"), f.attempt.checkout_url);
  await f.act("cancel");
  assert.equal(f.notes.length, 1);
  assert.equal(f.order.status, "pending");
  assert.equal(await f.act("resume"), null);
  await f.act("cancel");
  assert.equal(f.notes.length, 1);
  f.expire();
  await checkOrder(f.db, f.order);
  assert.equal(f.order.status, "canceled");
});

test("v1 still payable or in flight cannot be released; abandoned ad expires after a clean lookup", async (t) => {
  const f = fixture(t);
  f.order.sku = "sponsor:1m";
  f.order.expires_at = "2025-01-01";
  await checkOrder(f.db, f.order);
  assert.equal(f.order.status, "pending");
  f.expire();
  const valid = {
    id: "remote",
    orderMerchantExternalId: id,
    testMode: true,
    storeId: STORE_ID,
  };
  for (const state of [
    { payments: [{ ...valid, status: "pending" }] },
    { onetimeOrders: [{ ...valid, status: "pending" }] },
    { onetimeOrders: [{ ...valid, status: "canceled", testMode: false }] },
    { payments: Array(50).fill({ ...valid, status: "failed" }) },
    { store: { id: "other" } },
    { payments: null },
  ]) {
    Object.assign(
      f.activity,
      { store: { id: STORE_ID }, payments: [], onetimeOrders: [] },
      state,
    );
    await assert.rejects(checkOrder(f.db, f.order));
    assert.equal(f.order.status, "pending");
  }
  f.activity.payments = [{ ...valid, status: "failed" }];
  f.activity.onetimeOrders = [{ ...valid, status: "canceled" }];
  await checkOrder(f.db, f.order);
  assert.equal(f.order.status, "expired");
});

test("changed consent or a conflicting listing stops automatic free submission", async (t) => {
  for (const conflict of [true, false])
    await t.test(String(conflict), async (t) => {
      const f = fixture(t);
      await f.act("cancel", { action: "free", revision: conflict ? 3 : 2 });
      f.flags.conflict = conflict;
      f.expire();
      await checkOrder(f.db, f.order);
      assert.equal(f.order.status, "canceled");
      assert.ok(
        !f.calls.some(([name]) =>
          name.startsWith("submit_closed_listing_free"),
        ),
      );
    });
});

test("an edit after the conflict check invalidates the deferred switch permanently", async (t) => {
  const f = fixture(t);
  await f.act("cancel", { action: "free", revision: 3 });
  f.flags.editAfterCheck = true;
  f.expire();
  await checkOrder(f.db, f.order);
  assert.equal(f.order.status, "canceled");
  assert.equal(await checkOrder(f.db, f.order), "skipped");
  assert.equal(f.draft.tier, "featured");
  assert.equal(f.draft.status, "draft");
  assert.equal(f.draft.revision, 4);
  assert.deepEqual(
    f.calls
      .filter(([name]) => name.startsWith("submit_closed_listing_free"))
      .map(([name, body]) => [name, body.expected_revision]),
    [[switchRpc, 3]],
  );
});

test("interrupted free conversion retries after expiry, without re-opening checkout", async (t) => {
  const f = fixture(t);
  await f.act("cancel", { action: "free", revision: 3 });
  f.expire();
  f.flags.fail = true;
  await assert.rejects(checkOrder(f.db, f.order));
  assert.equal(f.order.status, "expired");
  assert.equal(f.draft.tier, "featured");
  assert.ok(!f.calls.some(([name]) => name === "submit_closed_listing_free"));
  f.flags.fail = false;
  await checkOrder(f.db, f.order);
  assert.equal(f.order.status, "canceled");
  assert.equal(f.calls.filter(([name]) => name === switchRpc).length, 2);
  assert.equal(f.draft.tier, "free");
});

test("legacy switch to free and withdrawal run only after safe closure", async (t) => {
  for (const [action, expected] of [
    ["free", switchRpc],
    ["withdraw", "change_submission"],
  ]) {
    await t.test(action, async (t) => {
      const f = fixture(t);
      await f.act("cancel", { action, revision: 3 });
      assert.equal(f.calls.length, 0);
      f.expire();
      await checkOrder(f.db, f.order);
      assert.equal(f.calls.filter(([n]) => n === expected).length, 1);
      if (action === "free") assert.equal(f.draft.tier, "free");
      assert.equal(f.order.status, "canceled");
    });
  }
});

test("confirmed v2 closes instantly and unrelated failures stay pending", async (t) => {
  const f = fixture(t);
  f.gateway.status = 409;
  f.gateway.code = "PAYMENT_IN_FLIGHT";
  await assert.rejects(f.act("cancel"));
  assert.equal(f.notes.length, 0);
  assert.equal(f.order.status, "pending");
  f.gateway.code = null;
  await f.act("cancel");
  assert.equal(f.order.status, "canceled");
});
