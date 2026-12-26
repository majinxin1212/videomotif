import test from "node:test";
import assert from "node:assert/strict";
import { readWaffo } from "@/lib/payments/providers/waffo-retry";

test("transient Waffo lookup errors retry once with bounded jitter", async () => {
  for (const error of [
    new DOMException("slow", "TimeoutError"),
    Object.assign(new Error(), { status: 503 }),
    Object.assign(new Error(), { status: 429 }),
    new TypeError("network", { cause: { code: "ECONNRESET" } }),
  ]) {
    let calls = 0;
    const delays = [];
    const result = await readWaffo(
      async () => {
        if (!calls++) throw error;
        return "paid";
      },
      async (ms) => delays.push(ms),
    );
    assert.equal(result, "paid");
    assert.equal(calls, 2);
    assert.equal(delays.length, 1);
    assert.ok(delays[0] >= 250 && delays[0] < 500);
  }
});
test("persistent timeout, validation and authorization failures never loop", async () => {
  for (const [error, expected] of [
    [new DOMException("slow", "TimeoutError"), 2],
    [Object.assign(new Error(), { status: 401 }), 1],
    [new Error("price mismatch"), 1],
  ]) {
    let calls = 0;
    await assert.rejects(
      readWaffo(
        async () => {
          calls++;
          throw error;
        },
        async () => {},
      ),
    );
    assert.equal(calls, expected);
  }
});

import { generateKeyPairSync } from "node:crypto";
import { lookupPayment } from "@/lib/payments/providers/waffo-lookup";

test("SDK retries a stalled response body, but not an authorization error", async () => {
  const before = process.env;
  const original = globalThis.fetch;
  try {
    process.env = {
      ...before,
      VERCEL_ENV: "development",
      WAFFO_MERCHANT_ID: "MER_0000000000000000000000",
      WAFFO_TEST_PRIVATE_KEY: generateKeyPairSync("rsa", {
        modulusLength: 2048,
      }).privateKey.export({ format: "pem", type: "pkcs8" }),
    };
    let calls = 0;
    globalThis.fetch = async () =>
      ++calls === 1
        ? new Response(
            new ReadableStream({
              start(controller) {
                controller.error(new DOMException("slow", "TimeoutError"));
              },
            }),
          )
        : Response.json({ data: { payments: [] } });
    assert.equal(await lookupPayment("fixture"), null);
    assert.equal(calls, 2);
    calls = 0;
    globalThis.fetch = async () => {
      calls++;
      return new Response(null, { status: 401 });
    };
    await assert.rejects(lookupPayment("fixture"));
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = original;
    process.env = before;
  }
});
