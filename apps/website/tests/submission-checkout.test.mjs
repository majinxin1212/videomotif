import { checkOrder } from "@/lib/payments/reconcile";
import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { loginDestination } from "@/lib/auth/identity";
import { parseSoftware } from "@/lib/submissions/software";
import { parseSponsor } from "@/lib/submissions/sponsor";
import { saveSubmission } from "@/lib/submissions/service";
import { submissionIntent } from "@/lib/submissions/intent";
import { paymentStatus } from "@/lib/payments/status";
import { actOnCheckout } from "@/lib/payments/checkout-control";
import { waffoProviderAdapter as provider } from "@/lib/payments/providers/waffo";

const user = { id: crypto.randomUUID(), email: "owner@example.org" };
const sample = {
  tier: "free",
  name: "Test Editor",
  officialUrl: "https://example.org/",
  tagline: "Video editor for everyone",
  platforms: ["Web"],
  category: "Video Editing",
  pricingModel: "Free",
  contactEmail: "team@example.org",
  user_id: "spoof",
};
const expires_at = new Date(Date.now() + 3600000).toISOString();
const checkoutUrl = "https://checkout.example.org/pay";
const order = {
  user_id: user.id,
  id: crypto.randomUUID(),
  order_no: "VM-20261226-123ABC",
  status: "pending",
  mode: provider.mode,
  expires_at,
  payments: [
    {
      id: crypto.randomUUID(),
      status: "initiated",
      checkout_session_id: "session",
      mode: provider.mode,
      provider: "waffo",
      checkout_url: checkoutUrl,
      expires_at,
    },
  ],
};

test("login restores only a local draft and preserves checkout return state", () => {
  for (const path of ["/submit", "/advertise"]) {
    const next = path + "?draft=" + crypto.randomUUID();
    assert.equal(loginDestination(next), next);
    assert.equal(
      loginDestination(next + "&redirect=https://example.org"),
      "/payment",
    );
  }
  assert.equal(loginDestination("/submissions"), "/submissions");
  assert.equal(
    submissionIntent(sample.officialUrl, null),
    submissionIntent("http://www.example.org", null),
  );
  assert.notEqual(
    submissionIntent(sample.officialUrl, null),
    submissionIntent(sample.officialUrl, "submit:featured"),
  );
});

function stubStorage(t, prior = []) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  const writes = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const url = new URL(input);
    assert.equal(url.host, "db.invalid");
    if (init.method === "GET") {
      assert.equal(url.searchParams.get("user_id"), "eq." + user.id);
      return Response.json(prior);
    }
    if (url.pathname.endsWith("/rpc/sponsor_inventory"))
      return Response.json({
        remaining: 3,
        existing: null,
        next_end: null,
        due: [],
      });
    if (url.pathname.endsWith("/rpc/listing_conflict")) {
      assert.equal(JSON.parse(init.body).buyer, user.id);
      return Response.json(prior[0] ?? null);
    }
    writes.push([url.pathname, JSON.parse(init.body)]);
    return new Response(null, { status: 201 });
  });
  return writes;
}

test("free creates only a pending submission and uses the authenticated owner", async (t) => {
  const writes = stubStorage(t);
  const { response } = await saveSubmission(parseSoftware(sample), user, null);
  assert.equal(response.checkoutUrl, null);
  assert.equal(response.orderId, undefined);
  assert.equal(writes.length, 1);
  const [[path, body]] = writes;
  assert.equal(path, "/rest/v1/software_submissions");
  assert.equal(body.user_id, user.id);
  assert.equal(body.status, "pending");
  assert.equal(body.tier, "free");
});

test("listing and sponsor checkouts save drafts atomically with the account buyer", async (t) => {
  const writes = stubStorage(t);
  t.mock.method(provider, "isConfigured", () => true);
  t.mock.method(provider, "createCheckout", async (input) => {
    assert.equal(input.buyerEmail, user.email);
    assert.equal(new URL(input.successUrl).searchParams.get("returned"), "1");
    return {
      sessionId: "session",
      checkoutUrl,
      expiresAt: expires_at,
      mode: provider.mode,
      provider: "waffo",
    };
  });
  for (const input of [
    parseSoftware({ ...sample, tier: "featured" }),
    parseSponsor({ ...sample, duration: "1m" }),
  ]) {
    assert.ok(input.fields, input.error);
    await saveSubmission(input, user, null);
    const [path, body] = writes.at(-1);
    assert.equal(path, "/rest/v1/rpc/save_checkout");
    assert.equal(body.submission.user_id, user.id);
    assert.equal(body.submission.status, "draft");
    assert.equal(body.purchase.buyerEmail, user.email);
    assert.equal(body.attempt.checkoutUrl, checkoutUrl);
    assert.equal(body.attempt.expiresAt, expires_at);
  }
  assert.equal(writes.length, 2);
});

test("repeated checkout goes to the existing order without issuing another session", async (t) => {
  const writes = stubStorage(t, [{ id: crypto.randomUUID(), orders: [order] }]);
  const result = await saveSubmission(
    parseSoftware({ ...sample, tier: "featured" }),
    user,
    null,
  );
  assert.equal(result.notification, null);
  assert.ok(result.response.redirectTo.includes(order.id));
  assert.equal(writes.length, 0);
});

test("payment display distinguishes returns, timeouts and signed completion", () => {
  assert.equal(paymentStatus(order), "pending");
  assert.equal(paymentStatus(order, true), "confirming");
  assert.equal(
    paymentStatus({ ...order, confirming_at: expires_at }),
    "confirming",
  );
  assert.equal(
    paymentStatus({ ...order, expires_at: "2020-01-01" }),
    "confirming",
  );
  assert.equal(paymentStatus({ ...order, status: "paid" }, true), "paid");
});

test("resume checks provider and owner, cancellation requires provider closure", async (t) => {
  const writes = [];
  const db = createClient("https://db.invalid", "test", {
    global: {
      fetch: async (input, init) => {
        if (new URL(input).pathname.endsWith("/payment_actions"))
          return Response.json([]);
        if (init.method === "GET") return Response.json([order]);
        writes.push([new URL(input).pathname, JSON.parse(init.body)]);
        return Response.json(true);
      },
    },
  });
  t.mock.method(provider, "isConfigured", () => true);
  const lookup = t.mock.method(provider, "lookupPayment", async () => null);
  const run = (action, owner = user.id) =>
    actOnCheckout(db, owner, order.id, order.order_no, action);
  assert.equal(await run("resume", "other"), null);
  assert.equal(lookup.mock.callCount(), 0);
  assert.equal(await run("resume"), checkoutUrl);
  const expire = t.mock.method(provider, "expireCheckout", async () => {
    throw Error("PAYMENT_IN_FLIGHT");
  });
  await assert.rejects(run("cancel"), /PAYMENT_IN_FLIGHT/);
  assert.equal(writes.length, 0);
  expire.mock.mockImplementation(async () => {});
  await run("cancel");
  assert.equal(writes[0][0], "/rest/v1/rpc/close_checkout");
  assert.equal(writes[0][1].owner_id, user.id);
});

test("overdue reconciliation only expires an unpaid session after provider acknowledgment", async (t) => {
  const calls = [];
  const db = createClient("https://db.invalid", "test", {
    global: {
      fetch: async (input, init) => {
        if (new URL(input).pathname.endsWith("/payment_actions"))
          return Response.json([]);
        if (init.method === "PATCH") return Response.json([{ id: order.id }]);
        calls.push(JSON.parse(init.body).reason);
        return Response.json(true);
      },
    },
  });
  t.mock.method(provider, "isConfigured", () => true);
  t.mock.method(provider, "lookupPayment", async () => {
    calls.push("lookup");
    return null;
  });
  t.mock.method(provider, "expireCheckout", async () => {
    calls.push("close");
  });
  const overdue = { ...order, expires_at: "2000-01-01" };
  await checkOrder(db, overdue);
  assert.deepEqual(calls, ["lookup", "close", "expired"]);
  calls.length = 0;
  await checkOrder(db, { ...overdue, confirming_at: expires_at });
  assert.deepEqual(calls, ["lookup"]);
});

test("Fastpass cannot resume after approval, while Featured remains eligible", async (t) => {
  const calls = [];
  const row = {
    ...order,
    sku: "submit:fastpass",
    listing: { tier: "free", status: "approved" },
  };
  const db = createClient("https://db.invalid", "test", {
    global: {
      fetch: async (input, init) => {
        if (new URL(input).pathname.endsWith("/payment_actions"))
          return Response.json([]);
        if (init.method === "GET") return Response.json([row]);
        calls.push(JSON.parse(init.body).reason);
        return Response.json(true);
      },
    },
  });
  t.mock.method(provider, "isConfigured", () => true);
  t.mock.method(provider, "lookupPayment", async () => null);
  t.mock.method(provider, "expireCheckout", async () => {
    calls.push("closed");
  });
  const resume = () =>
    actOnCheckout(db, user.id, order.id, order.order_no, "resume");
  assert.equal(await resume(), null);
  assert.deepEqual(calls, ["closed", "canceled"]);
  row.sku = "submit:featured";
  assert.equal(await resume(), checkoutUrl);
});

test("a paid submission for a tool in free review directs to the original listing", async (t) => {
  const id = crypto.randomUUID();
  const writes = stubStorage(t, [{ id, tier: "free", orders: [] }]);
  const result = await saveSubmission(
    parseSoftware({ ...sample, tier: "fastpass" }),
    user,
    null,
  );
  assert.equal(result.response.redirectTo, "/submissions/" + id);
  assert.equal(result.response.id, id);
  assert.deepEqual(writes, []);
});

test("rejected paid listings point back to the existing submission instead of charging again", async (t) => {
  const id = crypto.randomUUID();
  const writes = stubStorage(t, [
    {
      id,
      status: "rejected",
      tier: "featured",
      orders: [{ ...order, status: "paid" }],
    },
  ]);
  const result = await saveSubmission(
    parseSoftware({ ...sample, tier: "featured" }),
    user,
    null,
  );
  assert.equal(result.response.redirectTo, "/submissions/" + id);
  assert.equal(result.response.id, id);
  assert.equal(writes.length, 0);
});

test("editorial aliases block free and paid submissions before checkout", async (t) => {
  const writes = stubStorage(t);
  for (const tier of ["free", "featured"]) {
    await assert.rejects(
      saveSubmission(
        parseSoftware({
          ...sample,
          tier,
          officialUrl: "http://www.capcut.com/?utm_source=qa",
        }),
        user,
        null,
      ),
      /already listed/,
    );
  }
  assert.equal(writes.length, 0);
});
