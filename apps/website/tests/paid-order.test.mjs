import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { notifyPaidOrder } from "@/lib/notifications/paid-order";
import {
  notifyPaymentWebhook,
  notifySubmissionWebhook,
  sendFeishuCard,
} from "@/lib/notifications/webhook";
import { applyPaymentWebhookEvent } from "@/lib/payments/fulfill";

const bot = "https://bot.invalid/paid";
const order = {
  id: "local-order",
  sku: "submit:fastpass",
  item_name: "VideoMotif Fastpass Listing — Editor — Pro\n<at id=all></at>",
  buyer_email: "buyer@example.org",
  user_id: crypto.randomUUID(),
  order_no: "VM-20261225-ABC123",
  submission_id: crypto.randomUUID(),
  charged_cents: 1690,
  currency: "USD",
  paid_at: "2026-12-24T21:56:18Z",
};

function setup(t, row = order) {
  const original = process.env;
  process.env = {
    ...original,
    VERCEL_ENV: "production",
    FEISHU_PAYMENT_WEBHOOK_URL: bot,
    FEISHU_PAYMENT_WEBHOOK_SECRET: "",
    FEISHU_WEBHOOK_URL: bot,
    SUBMISSION_WEBHOOK_URL: "",
  };
  t.after(() => {
    process.env = original;
  });
  const post = t.mock.method(global, "fetch", async () =>
    Response.json({ code: 0 }),
  );
  const read = t.mock.fn(async () => Response.json([row]));
  const db = createClient("https://db.invalid", "fake", {
    global: { fetch: read },
  });
  return { db, post, read };
}

test("only a positive production payment can reach the dedicated webhook", async (t) => {
  const { db, post, read } = setup(t, { ...order, charged_cents: 0 });
  await notifyPaidOrder(db, order.id, "test");
  await notifyPaidOrder(db, order.id, undefined);
  for (const env of ["development", "preview", ""]) {
    process.env.VERCEL_ENV = env;
    await notifyPaidOrder(db, order.id, "prod");
  }
  assert.equal(read.mock.callCount(), 0);
  process.env.VERCEL_ENV = "production";
  await notifyPaidOrder(db, order.id, "prod");
  assert.equal(read.mock.callCount(), 1);
  // Even if the general bot is accidentally configured with the same URL.
  await notifyPaymentWebhook({ kind: "payment.refunded", orderId: order.id });
  await notifySubmissionWebhook({
    kind: "software_submission",
    name: "Editor",
    officialUrl: "example.org",
    tierOrPlan: "free",
    tagline: "",
    contactEmail: "contact@example.org",
  });
  assert.equal(post.mock.callCount(), 0);
});

test("card keeps checkout text on one line and formats the settlement in Beijing time", async (t) => {
  const { db, post } = setup(t);
  await notifyPaidOrder(db, order.id, "prod");
  assert.equal(post.mock.callCount(), 1);
  const [url, init] = post.mock.calls[0].arguments;
  assert.equal(url, bot);
  const { card } = JSON.parse(init.body);
  assert.equal(
    card.header.title.content,
    "【VideoMotif】 $16.90 · Fastpass Listing 付费成功",
  );
  const text = card.elements[0].content;
  assert.ok(text.includes("Editor — Pro ＜at"));
  assert.ok(!text.includes("<at"));
  assert.ok(text.includes("2026/12/25 05:56:18"));
});

test("Feishu failures cannot fail settlement or reveal the URL in logs", async (t) => {
  const { db, post } = setup(t);
  const warn = t.mock.method(console, "warn", () => {});
  db.rpc = async () => ({ data: { updated: true, orderId: order.id } });
  for (const reply of [
    async () => {
      throw new Error(bot);
    },
    async () => new Response(bot, { status: 503 }),
    async () => new Response("bad response"),
    async () => {
      throw new DOMException("slow", "TimeoutError");
    },
    async () => {
      throw new TypeError("fetch failed", { cause: { code: "ECONNRESET" } });
    },
    async () => Response.json({ code: 19021, msg: bot }),
  ]) {
    post.mock.mockImplementation(reply);
    const result = await applyPaymentWebhookEvent(
      { kind: "payment.succeeded", mode: "prod" },
      db,
    );
    assert.equal(result.updated, true);
    assert.equal(post.mock.callCount(), 1);
    post.mock.resetCalls();
    const args = warn.mock.calls.at(-1).arguments;
    assert.ok(args.includes(order.id));
    assert.ok(
      !warn.mock.calls.some(({ arguments: values }) =>
        values.join(" ").includes(bot),
      ),
    );
    warn.mock.resetCalls();
  }
});

test("a rate-limited payment retries with a fresh signature and stops at the first success", async (t) => {
  const { db, post, read } = setup(t);
  process.env.FEISHU_PAYMENT_WEBHOOK_SECRET = "test-only";
  post.mock.mockImplementationOnce(async () => Response.json({ code: 11232 }));
  await notifyPaidOrder(db, order.id, "prod");
  assert.equal(read.mock.callCount(), 1);
  assert.equal(post.mock.callCount(), 2);
  const [first, second] = post.mock.calls.map((call) =>
    JSON.parse(call.arguments[1].body),
  );
  assert.deepEqual(first.card, second.card);
  assert.ok(Number(second.timestamp) > Number(first.timestamp));
  assert.notEqual(first.sign, second.sign);
});

test("retry budget is shared by connection failures and rate limits", async (t) => {
  const { post } = setup(t);
  t.mock.method(console, "warn", () => {});
  post.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  post.mock.mockImplementationOnce(async () => {
    throw new TypeError("fetch failed", {
      cause: { code: "UND_ERR_CONNECT_TIMEOUT" },
    });
  });
  assert.equal(await sendFeishuCard(bot, {}, undefined, [1, 1]), false);
  assert.equal(post.mock.callCount(), 3);
});

test("an ambiguous outcome ends even an ongoing retry sequence", async (t) => {
  const { post } = setup(t);
  t.mock.method(console, "warn", () => {});
  post.mock.mockImplementationOnce(
    async () => new Response(null, { status: 429 }),
  );
  post.mock.mockImplementationOnce(
    async () => new Response(null, { status: 504 }),
    1,
  );
  assert.equal(await sendFeishuCard(bot, {}, undefined, [1, 1]), false);
  assert.equal(post.mock.callCount(), 2);
});
