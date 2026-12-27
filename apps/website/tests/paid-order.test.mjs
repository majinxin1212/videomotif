import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { notifyPaidOrder } from "@/lib/notifications/paid-order";
import {
  notifyPaymentWebhook,
  notifySubmissionWebhook,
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
    async () => Response.json({ code: 19021, msg: bot }),
  ]) {
    post.mock.mockImplementation(reply);
    const result = await applyPaymentWebhookEvent(
      { kind: "payment.succeeded", mode: "prod" },
      db,
    );
    assert.equal(result.updated, true);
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
