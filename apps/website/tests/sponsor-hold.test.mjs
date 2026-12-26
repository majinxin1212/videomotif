import { generateKeyPairSync } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { waffoProviderAdapter as provider } from "@/lib/payments/providers/waffo";
import { sponsorInventory } from "@/lib/submissions/inventory";

function configure(t) {
  const before = process.env;
  process.env = {
    VERCEL_ENV: "development",
    WAFFO_MERCHANT_ID: "MER_0000000000000000000000",
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "test",
  };
  t.after(() => {
    process.env = before;
  });
}

test("Waffo receives a 30-minute expiry for every sponsor term and 24 hours for listings", async (t) => {
  configure(t);
  process.env.WAFFO_TEST_PRIVATE_KEY = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  }).privateKey.export({ format: "pem", type: "pkcs8" });
  const sent = {};
  const expiresAt = "2030-01-01T12:00:00.000Z";
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(new URL(url).pathname, "/v1/actions/checkout/create-session");
    const body = JSON.parse(init.body);
    sent[body.metadata.sku] = body.expiresInSeconds;
    return Response.json({
      data: {
        sessionId: "test",
        checkoutUrl: "https://checkout.invalid",
        expiresAt,
      },
    });
  });
  const expected = {
    "sponsor:1m": 1800,
    "sponsor:3m": 1800,
    "sponsor:6m": 1800,
    "submit:fastpass": 86400,
    "submit:featured": 86400,
  };
  for (const sku of Object.keys(expected)) {
    const order = await provider.createCheckout({
      sku,
      orderId: crypto.randomUUID(),
      submissionId: crypto.randomUUID(),
      orderNo: "VM-QA",
      buyerEmail: "buyer@example.org",
      productName: "Editor",
      successUrl: "https://example.org/success",
      cancelUrl: "https://example.org/cancel",
    });
    assert.equal(order.expiresAt, expiresAt);
  }
  assert.deepEqual(sent, expected);
});

test("only a confirmed unpaid hold frees capacity, even with competing availability checks", async (t) => {
  configure(t);
  const expired = new Date(Date.now() - 120000).toISOString();
  const attempts = ["missing", "unavailable", "unpaid"].map((id) => ({
    id,
    user_id: "owner",
    sku: "sponsor:1m",
    status: "pending",
    mode: "test",
    expires_at: expired,
    confirming_at: null,
    payments:
      id === "missing"
        ? []
        : [
            {
              id,
              checkout_session_id: id,
              mode: "test",
              status: "initiated",
              provider: "waffo",
              expires_at: expired,
            },
          ],
  }));
  const due = attempts.map(({ id }) => ({
    id,
    checked_at: id === "unpaid" ? expired : null,
  }));
  const claims = new Set();
  const closed = [];
  const inventory = { remaining: 0, existing: null, next_end: null };
  const lookups = [];
  t.mock.method(provider, "isConfigured", () => true);
  t.mock.method(provider, "lookupPayment", async (id) => {
    lookups.push(id);
    if (id === "unavailable") throw new Error("Timeout");
    return null;
  });
  const confirmed = [];
  t.mock.method(provider, "expireCheckout", async (id) => {
    confirmed.push(id);
  });
  const warn = t.mock.method(console, "warn", () => {});
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const { pathname, searchParams: q } = new URL(url);
    if (pathname.endsWith("/rpc/sponsor_inventory"))
      return Response.json({ ...inventory, remaining: closed.length, due });
    if (pathname.endsWith("/payment_actions")) return Response.json([]);
    if (pathname.endsWith("/rpc/close_checkout")) {
      const body = JSON.parse(init.body);
      closed.push([body.oid, body.reason]);
      return Response.json(true);
    }
    assert.equal(pathname, "/rest/v1/orders");
    assert.equal(q.get("mode"), "eq.test");
    assert.equal(q.get("status"), "eq.pending");
    assert.equal(q.get("confirming_at"), "is.null");
    assert.match(q.get("expires_at"), /^lte\./);
    if (init.method === "GET") return Response.json(attempts);
    assert.equal(init.method, "PATCH");
    const id = q.get("id").slice(3);
    assert.equal(
      q.get("checked_at"),
      id === "unpaid" ? "eq." + expired : "is.null",
    );
    if (claims.has(id)) return Response.json([]);
    claims.add(id);
    return Response.json([{ id }]);
  });
  const results = await Promise.all([sponsorInventory(), sponsorInventory()]);
  assert.equal(Math.max(...results.map((r) => r.remaining)), 1);
  assert.ok(results.every((r) => !("due" in r)));
  assert.deepEqual(lookups.sort(), ["unavailable", "unpaid"]);
  assert.deepEqual(confirmed, ["unpaid"]);
  assert.deepEqual(closed, [["unpaid", "expired"]]);
  assert.equal(warn.mock.callCount(), 1);
});
