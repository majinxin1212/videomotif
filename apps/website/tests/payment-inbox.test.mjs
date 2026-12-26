import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { waffoProviderAdapter as adapter } from "@/lib/payments/providers/waffo";
import { STORE_ID } from "@/lib/payments/providers/waffo-config";
import { processPaymentHook, recoverPaymentHooks } from "@/lib/payments/inbox";
import { paymentStatus } from "@/lib/payments/status";

const envelope = {
  mode: "test",
  storeId: STORE_ID,
  eventId: "evt1",
  eventType: "order.completed",
  data: {
    orderMerchantExternalId: "merchant-ref",
    orderId: "provider-order",
    paymentId: "payment",
  },
};
test("signed webhooks require a fresh, unmodified envelope from this store and environment", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const saved = process.env;
  process.env = {
    ...saved,
    VERCEL_ENV: "development",
    WAFFO_WEBHOOK_PUBLIC_KEY: publicKey.export({ type: "spki", format: "pem" }),
  };
  try {
    const read = (overrides = {}, t = Date.now(), suffix = "") => {
      const body = JSON.stringify({ ...envelope, ...overrides });
      const signature = sign(
        "RSA-SHA256",
        Buffer.from(t + "." + body),
        privateKey,
      ).toString("base64");
      return adapter.verifyAndParseWebhook(
        body + suffix,
        new Headers({ "X-Waffo-Signature": "t=" + t + ",v1=" + signature }),
      );
    };
    assert.equal((await read()).eventId, "order.completed:evt1");
    assert.equal(
      (await read({ eventType: "refund.succeeded" })).kind,
      "payment.refunded",
    );
    assert.equal(
      (await read({ eventType: "checkout.completed" })).kind,
      "ignored",
    );
    await assert.rejects(read({}, Date.now(), " "));
    await assert.rejects(read({}, Date.now() - 86400000));
    for (const overrides of [
      { storeId: "other" },
      { mode: "prod" },
      { eventId: null },
    ])
      await assert.rejects(read(overrides));
  } finally {
    process.env = saved;
  }
});
test("a lookup timeout releases the claim, then a replay settles only once", async () => {
  const incoming = {
    provider: "waffo",
    mode: "test",
    kind: "payment.succeeded",
    orderId: "local",
    providerOrderId: "remote",
    eventId: "one",
  };
  const claims = [];
  let attempts = 0,
    done = false;
  const db = {
    async rpc(name, args) {
      if (name === "claim_payment_hook")
        return {
          data: done
            ? { state: "done" }
            : { state: "processing", attempt: ++attempts, event: incoming },
        };
      assert.equal(name, "finish_payment_hook");
      claims.push(args);
      done = !args.failure;
      return { data: { updated: done } };
    },
  };
  const provider = {
    id: "waffo",
    mode: "test",
    async lookupPayment(id) {
      assert.equal(id, "local");
      if (attempts === 1) throw new DOMException("slow", "TimeoutError");
      return { ...incoming, eventId: "lookup" };
    },
  };
  await assert.rejects(processPaymentHook(db, provider, incoming));
  assert.equal(claims[0].failure, "lookup");
  assert.equal(
    (
      await processPaymentHook(db, provider, {
        ...incoming,
        orderId: "changed",
      })
    ).updated,
    true,
  );
  assert.equal(claims[1].evt.eventId, "one");
  assert.equal(
    (await processPaymentHook(db, provider, incoming)).reason,
    "duplicate",
  );
  assert.equal(claims.length, 2);
});
test("confirmation hides checkout actions until settlement supersedes stale hints", () => {
  assert.equal(
    paymentStatus({ status: "pending", checkFailed: true }),
    "confirming",
  );
  assert.equal(
    paymentStatus(
      { status: "paid", checkFailed: true, confirming_at: "earlier" },
      true,
    ),
    "paid",
  );
  assert.equal(paymentStatus({ status: "pending" }), "pending");
});

test("recovery counts deferred events, isolates modes and restores expired leases", async () => {
  const original = process.env;
  process.env = { ...original, VERCEL_ENV: "development" };
  try {
    const calls = [];
    const events = Array.from({ length: 12 }, (_, i) => ({
      event: {
        provider: "waffo",
        mode: "test",
        eventId: "evt:" + i,
        kind: "ignored",
        rawEventType: "checkout.completed",
      },
    }));
    let count = 15;
    const db = {
      from(name) {
        assert.equal(name, "payment_inbox");
        return this;
      },
      select(field, opts) {
        assert.equal(field, "event");
        assert.equal(opts.count, "exact");
        return this;
      },
      eq(key, value) {
        assert.deepEqual([key, value], ["mode", "test"]);
        return this;
      },
      in(key, value) {
        assert.deepEqual([key, value], ["state", ["pending", "processing"]]);
        return this;
      },
      lte(key, value) {
        assert.equal(key, "due_at");
        assert.ok(Date.parse(value) <= Date.now());
        return this;
      },
      order(key) {
        assert.equal(key, "due_at");
        return this;
      },
      limit(n) {
        assert.equal(n, 25);
        return { data: events, count };
      },
      async rpc(name, args) {
        if (name === "claim_payment_hook") {
          if (args.evt.eventId === "evt:0") return { data: { state: "busy" } };
          return { data: { state: "processing", attempt: 2, event: args.evt } };
        }
        assert.equal(name, "finish_payment_hook");
        calls.push(args.claim);
        return { data: { updated: false } };
      },
    };
    assert.deepEqual(await recoverPaymentHooks("test", db), {
      scanned: 12,
      deferred: 3,
      failures: 1,
    });
    assert.deepEqual(calls, Array(11).fill(2));
    count = null;
    await assert.rejects(
      recoverPaymentHooks("test", db),
      /Cannot read webhook queue/,
    );
  } finally {
    process.env = original;
  }
});
