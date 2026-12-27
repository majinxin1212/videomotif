import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { AlreadyListedError, saveSubmission } from "@/lib/submissions/service";
import { parseSoftware } from "@/lib/submissions/software";
import { parseSponsor } from "@/lib/submissions/sponsor";
import { generateKeyPairSync, sign } from "node:crypto";
import { processPaymentHook } from "@/lib/payments/inbox";
import { paymentDatabase } from "@/lib/payments/database";
import { actOnCheckout } from "@/lib/payments/checkout-control";
import { readAccountOrder } from "@/lib/payments/history";
import { checkOrder } from "@/lib/payments/reconcile";
import { STORE_ID } from "@/lib/payments/providers/waffo-config";
import { applyPaymentWebhookEvent } from "@/lib/payments/fulfill";
import { waffoProviderAdapter as adapter } from "@/lib/payments/providers/waffo";
import { publicSponsor, toListingCard } from "@/lib/submissions/publication";
// Run in a separate Node process. All external requests are intercepted below.
// 'prod' exercises the publication gates in an in-memory database only.
const db = new PGlite();
const migrations = new URL("../../../supabase/migrations/", import.meta.url);
const receipts = new Map();
const paymentCards = [];
const rows = async (q, ...args) => (await db.query(q, args)).rows;
const one = async (...args) => (await rows(...args))[0];
const val = async (...args) => Object.values(await one(...args))[0];
const uuid = () => crypto.randomUUID();
const owner = { id: uuid(), email: "verified@example.org" },
  editor = uuid();
await db.exec(
  "create role anon;create role authenticated;create role service_role bypassrls; alter default privileges in schema public grant select,insert,update on tables to service_role;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz, is_anonymous boolean default false,deleted_at timestamptz);",
);
for (const f of fs
  .readdirSync(migrations)
  .filter((f) => f.endsWith(".sql"))
  .sort())
  await db.exec(fs.readFileSync(new URL(f, migrations), "utf8"));
const suites = new URL("../tests/", migrations);
for (const f of fs
  .readdirSync(suites)
  .filter((f) => f.endsWith(".sql"))
  .sort()) {
  await db.exec(fs.readFileSync(new URL(f, suites), "utf8"));
  console.log("PASS", f);
}
await rows(
  "insert into auth.users(id,email,email_confirmed_at) values($1,$2,now()),($3,'editor@example.org',now())",
  owner.id,
  owner.email,
  editor,
);
await rows("insert into submission_reviewers values($1)", editor);
await db.exec(`create table public.sent(k text primary key,recipient text,body jsonb);
create or replace function vm_mail.send_message(recipient text,body jsonb,request_key text) returns text language plpgsql as $$
begin insert into public.sent values($3,$1,$2); return 'accepted:'||request_key; end $$;`);
Object.assign(process.env, {
  WAFFO_ENV: "prod",
  VERCEL_ENV: "production",
  FEISHU_PAYMENT_WEBHOOK_URL: "https://local.invalid/feishu",
  FEISHU_WEBHOOK_URL: "",
  SUBMISSION_WEBHOOK_URL: "",
  NEXT_PUBLIC_SUPABASE_URL: "https://local.invalid",
  SUPABASE_SERVICE_ROLE_KEY: "fake",
});
adapter.isConfigured = () => true;
let sessions = 0;
const expiredSessions = [];
const conversions = [];
let afterConflictCheck;
adapter.createCheckout = async () => ({
  // Count provider calls separately from persisted order rows.
  provider: "waffo",
  mode: "prod",
  sessionId: "local-" + ++sessions,
  checkoutUrl: "https://checkout.invalid/",
  expiresAt: new Date(Date.now() + 3600000).toISOString(),
});
adapter.expireCheckout = async (id) => {
  expiredSessions.push(id);
};
global.fetch = async (input, init) => {
  const url = new URL(input),
    p = url.searchParams;
  assert.equal(url.host, "local.invalid");
  if (url.pathname === "/feishu" && init.method === "POST") {
    paymentCards.push(JSON.parse(init.body));
    return Response.json({ code: 0 });
  }
  const resource = url.pathname.split("/").pop();
  const eq = (key) => {
    const value = p.get(key);
    assert.ok(
      value?.startsWith("eq."),
      "Expected an equality filter on " + key,
    );
    return value.slice(3);
  };
  try {
    if (init.method === "GET" && resource === "orders" && p.has("status")) {
      assert.equal(eq("mode"), "prod");
      assert.equal(eq("status"), "paid");
      return Response.json(
        await rows(
          `select id,order_no,sku,item_name,buyer_email,user_id,submission_id,charged_cents,currency,paid_at
           from orders where id=$1 and mode=$2 and status=$3`,
          eq("id"),
          eq("mode"),
          eq("status"),
        ),
      );
    }
    if (init.method === "GET" && resource === "orders")
      return Response.json(
        await rows(
          `select o.*,checkout_close_action(o) "closeAction",json_build_object('tier',s.tier,'status',s.status) listing,
            (select json_agg(a) from payments a where a.order_id=o.id) payments
           from orders o join software_submissions s on s.id=o.submission_id
           where o.id=$1 and o.order_no=$2 and o.mode=$3 and o.user_id=$4`,
          eq("id"),
          eq("order_no"),
          eq("mode"),
          eq("user_id"),
        ),
      );
    if (init.method === "GET" && resource === "payment_actions")
      return Response.json(
        await rows(
          `select outcome,attempt from payment_actions where mode=$1 and actor=$2
           and target=$3 and reference=$4 and operation=$5 order by id limit 1`,
          eq("mode"),
          eq("actor"),
          eq("target"),
          eq("reference"),
          eq("operation"),
        ),
      );
    if (init.method === "GET" && resource === "software_submissions") {
      if (p.has("id")) {
        if (p.get("select").includes("orders("))
          assert.match(p.get("select"), /closeAction:checkout_close_action/);
        return Response.json(
          await one(
            `select id,user_id,official_url,status,tier,revision,
               coalesce((select jsonb_agg(to_jsonb(o) ||
                 jsonb_build_object('closeAction',checkout_close_action(o)))
                 from orders o where o.submission_id=s.id),'[]') orders
             from software_submissions s where id=$1 and user_id=$2`,
            eq("id"),
            eq("user_id"),
          ),
        );
      }
      const list = (key) =>
        p
          .get(key)
          .slice(4, -1)
          .split(",")
          .map((x) => x.replaceAll('"', ""));
      return Response.json(
        await rows(
          `select id,tier,status,coalesce((select json_agg(o) from orders o where o.submission_id=s.id),'[]') orders from software_submissions s where user_id=$1 and intent_key=any($2) and status=any($3) order by created_at desc limit 1`,
          p.get("user_id").slice(3),
          list("intent_key"),
          list("status"),
        ),
      );
    }
    const b = JSON.parse(init.body);
    if (init.method === "PATCH" && resource === "orders") {
      const cutoff = p
        .get("or")
        .match(/^\(checked_at\.is\.null,checked_at\.lt\.(.+)\)$/);
      assert.ok(cutoff);
      return Response.json(
        await rows(
          `update orders set checked_at=$1 where id=$2 and mode=$3 and status=$4
           and (checked_at is null or checked_at<$5) returning id`,
          b.checked_at,
          eq("id"),
          eq("mode"),
          eq("status"),
          cutoff[1],
        ),
      );
    }
    if (resource === "payment_actions") {
      await rows(
        `insert into payment_actions(mode,actor,target,reference,operation,reason,outcome,attempt)
         values($1,$2,$3,$4,$5,$6,$7,$8)`,
        b.mode,
        b.actor,
        b.target,
        b.reference,
        b.operation,
        b.reason,
        b.outcome,
        b.attempt,
      );
      return new Response(null, { status: 201 });
    }
    if (resource === "close_checkout")
      return Response.json(
        await val(
          "select close_checkout($1,$2,$3,$4,$5)",
          b.oid,
          b.aid,
          b.owner_id,
          b.environment,
          b.reason,
        ),
      );
    if (resource === "submit_closed_listing_free")
      return Response.json(
        await val(
          "select submit_closed_listing_free($1,$2,$3,$4)",
          b.oid,
          b.owner_id,
          b.environment,
          b.free_key,
        ),
      );
    if (resource === "submit_closed_listing_free_checked") {
      const converted = await val(
        "select submit_closed_listing_free_checked($1,$2,$3,$4,$5)",
        b.oid,
        b.owner_id,
        b.environment,
        b.free_key,
        b.expected_revision,
      );
      conversions.push([b.oid, b.expected_revision, converted]);
      return Response.json(converted);
    }
    if (resource === "change_submission")
      return Response.json(
        await val(
          "select change_submission($1,$2,$3,$4,$5,$6)",
          b.sid,
          b.actor,
          b.expected_revision,
          b.environment,
          b.operation,
          b.patch,
        ),
      );
    if (resource === "sponsor_inventory")
      return Response.json(
        await val(
          "select sponsor_inventory($1,$2,$3)",
          b.environment,
          b.buyer,
          b.address,
        ),
      );
    if (resource === "listing_conflict") {
      const conflict = await val(
        "select listing_conflict($1,$2,$3,$4)",
        b.buyer,
        b.address,
        b.environment,
        b.exclude_id ?? null,
      );
      if (afterConflictCheck && b.exclude_id)
        await afterConflictCheck(b.exclude_id);
      return Response.json(conflict);
    }
    if (resource === "software_submissions") {
      const fields = Object.keys(b).join(",");
      await rows(
        "insert into software_submissions(" +
          fields +
          ") select " +
          fields +
          " from jsonb_populate_record(null::software_submissions,$1)",
        b,
      );
      return new Response(null, { status: 201 });
    }
    if (resource === "save_checkout") {
      try {
        await rows(
          "select save_checkout($1,$2,$3)",
          b.submission,
          b.purchase,
          b.attempt,
        );
      } catch (error) {
        if (error.code !== "23505") throw error;
        return Response.json(
          { code: error.code, message: error.message },
          { status: 409 },
        );
      }
      return new Response(null, { status: 204 });
    }
    if (resource === "claim_payment_hook")
      return Response.json(await val("select claim_payment_hook($1)", b.evt));
    if (resource === "finish_payment_hook")
      return Response.json(
        await val(
          "select finish_payment_hook($1,$2,$3)",
          b.evt,
          b.claim,
          b.failure ?? null,
        ),
      );
    if (resource === "apply_payment_event")
      return Response.json(await val("select apply_payment_event($1)", b.evt));
    throw Error(resource);
  } catch (e) {
    console.error(e.message, e.where);
    throw e;
  }
};
const { publicKey, privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
process.env.WAFFO_WEBHOOK_PUBLIC_KEY = publicKey.export({
  type: "spki",
  format: "pem",
});
async function receive(eventType, data, snapshot) {
  const t = Date.now();
  const body = JSON.stringify({
    mode: "prod",
    storeId: STORE_ID,
    eventType,
    eventId: uuid(),
    timestamp: new Date(t).toISOString(),
    data,
  });
  const signature = sign(
    "RSA-SHA256",
    Buffer.from(t + "." + body),
    privateKey,
  ).toString("base64");
  const headers = new Headers({
    "X-Waffo-Signature": "t=" + t + ",v1=" + signature,
  });
  const deliver = async () => {
    const result = await processPaymentHook(
      paymentDatabase(),
      { ...adapter, lookupPayment: async () => snapshot },
      await adapter.verifyAndParseWebhook(body, headers),
    );
    await result.notify?.();
    return result;
  };
  const result = await deliver();
  assert.equal((await deliver()).reason, "duplicate");
  return result.updated;
}
function receivePayment(evt) {
  return receive(
    "order.completed",
    {
      orderMerchantExternalId: evt.orderId,
      orderId: evt.providerOrderId,
      paymentId: evt.providerPaymentId,
    },
    evt,
  );
}
for (const tier of ["free", "fastpass", "featured", "1m", "3m", "6m"]) {
  const ad = tier.endsWith("m"),
    slug = "vm-" + tier;
  const form = {
    name: "Test " + tier,
    officialUrl: "https://" + slug + ".example.org/",
    tagline: "Editing and production tools",
    platforms: ["Web"],
    pricingModel: "Free",
    contactEmail: "contact@example.org",
    category: "Screen Recording",
    tier,
    duration: tier,
    accent: "#123456",
  };
  const input = ad ? parseSponsor(form) : parseSoftware(form);
  assert.ok(input.fields, input.error);
  const {
    response: { id, orderId },
  } = await saveSubmission(input, owner, null);
  assert.equal((await saveSubmission(input, owner, null)).response.id, id);
  const sub = () => one("select * from software_submissions where id=$1", id);
  const review = async (op, actor = editor, patch = {}, retry = false) =>
    val(
      "select change_submission($1,$2,$3,'prod',$4,$5,'Please revise', $6)",
      id,
      actor,
      (await sub()).revision,
      op,
      patch,
      retry,
    );
  const mail = async () => {
    assert.equal(await val("select vm_mail.process()"), 1);
    assert.equal(await val("select vm_mail.process()"), 0);
    const m = await one(
      "select * from sent where k=$1",
      "vm-review/" + id + "/" + (await sub()).revision,
    );
    assert.equal(m.recipient, owner.email);
    assert.ok(
      m.body.text.includes(id) &&
        m.body.text.includes("support@videomotif.com") &&
        !m.body.text.includes("/submissions/"),
    );
    return m.body;
  };
  assert.equal((await sub()).user_id, owner.id);
  assert.equal(
    await val("select count(*)::int from orders where submission_id=$1", id),
    tier === "free" ? 0 : 1,
  );
  if (tier !== "free") {
    assert.equal((await sub()).status, "draft");
    assert.equal(await review("approve"), "locked");
    assert.equal(
      await val(
        "select count(*)::int from submission_review_queue where id=$1",
        id,
      ),
      0,
    );
    const o = await one("select * from orders where id=$1", orderId),
      a = await one("select * from payments where order_id=$1", orderId);
    assert.equal(o.status, "pending");
    assert.equal(
      o.amount_cents,
      { fastpass: 1900, featured: 4900, "1m": 9900, "3m": 24900, "6m": 44900 }[
        tier
      ],
    );
    const discountCents = tier === "fastpass" ? 210 : 0;
    const evt = {
      provider: "waffo",
      mode: "prod",
      kind: "payment.succeeded",
      eventId: uuid(),
      orderId,
      providerOrderId: o.order_no,
      amountCents: o.amount_cents - discountCents,
      providerPaymentId: uuid(),
      attemptId: a.id,
      orderNo: o.order_no,
      sku: o.sku,
      submissionId: id,
      subtotalCents: o.amount_cents,
      listCents: o.amount_cents,
      discountCents,
      refundedCents: 0,
      currency: "USD",
      checkoutSessionId: a.checkout_session_id,
    };
    receipts.set(tier, evt);
    assert.equal(
      await receive("checkout.completed", { sessionId: a.checkout_session_id }),
      false,
    );
    assert.equal((await sub()).status, "draft");
    assert.equal(paymentCards.length, receipts.size - 1);
    assert.equal(await receivePayment(evt), true);
    assert.equal((await applyPaymentWebhookEvent(evt)).updated, false);
    assert.equal(paymentCards.length, receipts.size);
    const { msg_type, card } = paymentCards.at(-1);
    assert.equal(msg_type, "interactive");
    assert.equal(card.header.template, "green");
    const title = card.header.title.content;
    assert.match(title, /VideoMotif/);
    assert.ok(title.includes(`$${(evt.amountCents / 100).toFixed(2)}`));
    const plan =
      { fastpass: "Fastpass Listing", featured: "Featured Listing" }[tier] ??
      "Sponsor Slot";
    assert.ok(title.includes(plan));
    const content = JSON.stringify(card.elements);
    for (const value of [
      form.name,
      orderId,
      o.order_no,
      id,
      "USD",
      ad ? "sponsor" : "tool",
    ]) {
      assert.ok(content.includes(value), value);
    }
    assert.ok(!content.includes(form.contactEmail));
    assert.ok(!content.includes(owner.id));
    assert.ok(!content.includes(owner.email));
    assert.ok(content.includes("v•••@example.org"));
    assert.equal(
      await val("select status from orders where id=$1", orderId),
      "paid",
    );
  }
  assert.equal((await sub()).status, "pending");
  assert.equal(
    await val(
      "select effective_tier from submission_review_queue where id=$1",
      id,
    ),
    tier,
  );
  if (tier === "free") {
    assert.equal(await review("withdraw", owner.id), "ok");
    assert.equal(await review("resubmit", owner.id), "ok");
    assert.equal(await val("select vm_mail.process()"), 0);
  }
  assert.equal(await review("approve", owner.id), "denied");
  assert.equal(await review("start"), "ok");
  assert.equal(
    await review("edit", owner.id, {
      tagline: "Cannot change while reviewing",
    }),
    "locked",
  );
  if (["free", "fastpass"].includes(tier)) {
    assert.equal(
      await review(
        tier === "free" ? "request_changes" : "reject",
        editor,
        {},
        true,
      ),
      "ok",
    );
    assert.ok((await mail()).text.includes("Please revise"));
    assert.equal(
      await review("resubmit", owner.id, {
        tagline: "New complete video editing tool",
      }),
      "ok",
    );
  }
  assert.equal(await review("approve"), "ok");
  assert.match((await mail()).subject, /approved/);
  assert.equal((await sub()).listing_slug, "test-" + tier);
  const listing = await one(
    "select * from live_listings where slug=$1",
    "test-" + tier,
  );
  assert.equal(toListingCard(listing).name, form.name);
  assert.equal(!!listing.featured_until, tier === "featured");
  assert.ok(!("contact_email" in listing));
  if (ad) {
    const slot = tier === "1m" ? 1 : tier === "3m" ? 2 : 3;
    assert.equal(
      await val(
        "select ad_end=ad_start+make_interval(months=>$2) from software_submissions where id=$1",
        id,
        parseInt(tier),
      ),
      true,
    );
    const sponsor = await one(
      "select * from active_sponsors where ad_slot=$1",
      slot,
    );
    assert.equal(
      publicSponsor(JSON.parse(JSON.stringify(sponsor))).name,
      form.name,
    );
    assert.equal(sponsor.accent, "#123456");
  }
  assert.equal(await val("select vm_mail.process()"), 0);
  console.log("PASS", tier, (await sub()).status, listing.slug);
}
const totals = await one(
  "select (select count(*) from orders) orders,(select count(*) from payments) payments,(select count(*) from sent) emails,(select count(*) from live_listings) listings,(select count(*) from active_sponsors) sponsors",
);
assert.deepEqual(Object.values(totals).map(Number), [5, 5, 8, 6, 3]);
console.log(totals);
for (const tier of ["6m", "featured"]) {
  const evt = receipts.get(tier);
  const refund = {
    ...evt,
    eventId: uuid(),
    kind: "payment.refunded",
    refundedCents: evt.amountCents,
  };
  assert.equal(
    await receive(
      "refund.succeeded",
      {
        orderMerchantExternalId: evt.orderId,
        orderId: evt.providerOrderId,
        paymentId: evt.providerPaymentId,
      },
      refund,
    ),
    true,
  );
  assert.equal((await applyPaymentWebhookEvent(refund)).updated, false);
  assert.equal((await applyPaymentWebhookEvent(evt)).updated, false);
  assert.equal(
    await val("select status from orders where id=$1", evt.orderId),
    "refunded",
  );
  assert.equal(
    await one("select * from live_listings where slug=$1", "test-" + tier),
    undefined,
  );
  assert.equal(
    await val(
      "select ad_slot is null and published_at is null from software_submissions where id=$1",
      evt.submissionId,
    ),
    true,
  );
}
assert.equal(await val("select count(*)::int from active_sponsors"), 2);
assert.equal(paymentCards.length, receipts.size);
console.log("PASS Feishu charged amounts, duplicate callbacks and refunds");
console.log("PASS full refunds, slot release and late success callbacks");

async function checkout(name, tier, account = owner, address) {
  const input = parseSoftware({
    name: "Test " + name,
    officialUrl: address ?? "https://vm-" + name + ".example.org/",
    tagline: "Editing and production tools",
    platforms: ["Web"],
    pricingModel: "Free",
    contactEmail: "contact@example.org",
    category: "Screen Recording",
    tier,
  });
  assert.ok(input.fields, input.error);
  return (await saveSubmission(input, account, null)).response;
}
async function featuredReceipt(record) {
  const order = await one("select * from orders where id=$1", record.orderId);
  const payment = await one(
    "select * from payments where order_id=$1",
    record.orderId,
  );
  return {
    ...receipts.get("featured"),
    eventId: uuid(),
    providerPaymentId: uuid(),
    providerOrderId: order.order_no,
    orderId: order.id,
    orderNo: order.order_no,
    attemptId: payment.id,
    checkoutSessionId: payment.checkout_session_id,
    submissionId: record.id,
  };
}
async function payAndApprove(record) {
  const event = await featuredReceipt(record);
  assert.equal((await applyPaymentWebhookEvent(event)).updated, true);
  assert.equal(
    await val(
      "select change_submission(id,$2,revision,'prod','approve') from software_submissions where id=$1",
      record.id,
      editor,
    ),
    "ok",
  );
  return event;
}
const baseline = sessions;
const original = await val(
  "select id from software_submissions where listing_slug='test-free'",
);
const duplicate = await checkout("free", "featured");
assert.equal(duplicate.redirectTo, "/submissions/" + original);
assert.equal(
  (
    await checkout(
      "free",
      "fastpass",
      owner,
      "http://www.VM-free.example.org/?src=1#promo",
    )
  ).id,
  original,
);
await assert.rejects(
  checkout("free", "featured", { id: editor, email: "editor@example.org" }),
  AlreadyListedError,
);
assert.equal(sessions, baseline);
console.log("PASS published aliases, owner redirect and other-account privacy");

const first = await checkout("change", "fastpass");
const second = await checkout("change", "featured");
assert.ok(second.redirectTo.includes(first.orderId));
assert.equal(sessions, baseline + 1);
assert.equal(
  await val(
    "select close_checkout(order_id,id,$2,'prod','canceled') from payments where order_id=$1",
    first.orderId,
    owner.id,
  ),
  true,
);
const replacement = await checkout("change", "featured");
assert.ok(replacement.checkoutUrl && replacement.orderId !== first.orderId);
console.log("PASS plan switch only after closure");

// Force both application reads to finish before allowing either checkout to save.
const issue = adapter.createCheckout;
let release;
const both = new Promise((resolve) => {
  release = resolve;
});
let arrived = 0;
adapter.createCheckout = async (...args) => {
  if (++arrived === 2) release();
  await both;
  return issue(...args);
};
const concurrent = await Promise.all([
  checkout("tabs", "fastpass"),
  checkout("tabs", "featured"),
]);
adapter.createCheckout = issue;
const winner = concurrent.find((x) => x.orderId);
assert.ok(winner);
assert.equal(concurrent.filter((x) => x.checkoutUrl).length, 1);
assert.ok(concurrent.some((x) => x.redirectTo?.includes(winner.orderId)));
assert.equal(expiredSessions.length, 1);
assert.notEqual(
  expiredSessions[0],
  await val(
    "select checkout_session_id from payments where order_id=$1",
    winner.orderId,
  ),
);
assert.equal(
  await val(
    "select count(*)::int from software_submissions where name='Test tabs'",
  ),
  1,
);
console.log("PASS competing checkout requests, losing session expired");
const late = await checkout("refund-before-mail", "featured");
const evt = await payAndApprove(late);
assert.equal(
  (
    await applyPaymentWebhookEvent({
      ...evt,
      eventId: uuid(),
      kind: "payment.refunded",
      refundedCents: evt.amountCents,
    })
  ).updated,
  true,
);
await val("select vm_mail.process()");
assert.equal(
  await val("select state from vm_mail.jobs where submission_id=$1", late.id),
  "skipped",
);
assert.equal(
  await one(
    "select k from sent where k like $1",
    "vm-review/" + late.id + "/%",
  ),
  undefined,
);
console.log("PASS refund before delivery suppresses approval");

const partial = await payAndApprove(await checkout("partial", "featured"));
assert.equal(
  (
    await applyPaymentWebhookEvent({
      ...partial,
      eventId: uuid(),
      kind: "payment.refunded",
      refundedCents: 100,
    })
  ).updated,
  true,
);
assert.equal(await val("select vm_mail.process()"), 1);
assert.equal(
  await val(
    "select state from vm_mail.jobs where submission_id=$1",
    partial.submissionId,
  ),
  "accepted",
);
console.log("PASS partial refund retains paid review eligibility");

const alias = "http://www.VM-free.example.org/?utm_source=qa#demo";
assert.equal((await checkout("free", "free", owner, alias)).id, original);
await assert.rejects(
  checkout("free", "free", { id: editor, email: "editor@example.org" }, alias),
  AlreadyListedError,
);
assert.ok(
  (await checkout("change", "free")).redirectTo.includes(replacement.orderId),
);
const free1 = await checkout("dup", "free");
const free2 = await checkout(
  "dup",
  "free",
  owner,
  "http://www.vm-dup.example.org/?utm_source=x",
);
assert.equal(free1.id, free2.id);
assert.equal(
  await val(
    "select count(*)::int from orders where submission_id=$1",
    free1.id,
  ),
  0,
);
console.log("PASS free aliases, published privacy, pending paid checkout");

async function sponsor(name, duration, suffix = "") {
  const parsed = parseSponsor({
    duration,
    name,
    officialUrl: "https://" + name + ".example.org/" + suffix,
    tagline: "A video editing app",
    contactEmail: owner.email,
  });
  return (await saveSubmission(parsed, owner, null)).response;
}
const availability = () => val("select sponsor_inventory('prod')");
assert.equal((await availability()).remaining, 1);
const previous = sessions;
const held = await sponsor("held", "1m");
assert.equal((await availability()).remaining, 0);
assert.ok((await availability()).next_end);
assert.equal((await val("select sponsor_inventory('test')")).remaining, 3);
assert.ok(
  (await sponsor("held", "6m", "?utm_source=test")).redirectTo.includes(
    held.orderId,
  ),
);
await assert.rejects(sponsor("fourth", "1m"), /fully booked/);
assert.equal(sessions, previous + 1);
const cancelAd = (id) =>
  val(
    "select close_checkout(order_id,id,$2,'prod','canceled') from payments where order_id=$1",
    id,
    owner.id,
  );
assert.equal(await cancelAd(held.orderId), true);
const changed = await sponsor("held", "6m");
assert.ok(changed.checkoutUrl && changed.orderId !== held.orderId);
assert.equal(await cancelAd(changed.orderId), true);

// Simulate both requests reading the last vacancy before either saves.
let openGate;
const gate = new Promise((resolve) => {
  openGate = resolve;
});
let entrants = 0;
adapter.createCheckout = async (...args) => {
  if (++entrants === 2) openGate();
  await gate;
  return issue(...args);
};
const expiredBefore = expiredSessions.length;
const contenders = await Promise.allSettled([
  sponsor("left", "1m"),
  sponsor("right", "3m"),
]);
adapter.createCheckout = issue;
assert.equal(contenders.filter((r) => r.status === "fulfilled").length, 1);
assert.match(
  contenders.find((r) => r.status === "rejected").reason.message,
  /fully booked/,
);
assert.equal(expiredSessions.length, expiredBefore + 1);
assert.equal(
  await val(
    "select count(*)::int from software_submissions where name in ('left','right')",
  ),
  1,
);
console.log(
  "PASS sponsor holds, duration switch, mode isolation, last slot contention",
);

// Exercise the same service-role queries and locked RPCs used by the buyer
// and reconciliation worker. Only the legacy provider's response is simulated.
await db.exec("set role service_role");
const client = paymentDatabase();
const snapshot = ({ orderId, orderNo }) =>
  readAccountOrder(client, owner.id, orderId, orderNo);
const act = ({ orderId, orderNo }, action, request) =>
  actOnCheckout(client, owner.id, orderId, orderNo, action, request);
const expire = async ({ orderId }) => {
  await rows(
    `with overdue as (
       update orders set expires_at=now()-interval '1 minute',checked_at=null
       where id=$1 returning expires_at
     )
     update payments set expires_at=overdue.expires_at from overdue where order_id=$1`,
    orderId,
  );
};
adapter.expireCheckout = async (_, context) => {
  assert.ok(context.expiresAt);
  if (Date.parse(context.expiresAt) > Date.now()) return "deferred";
};
adapter.lookupPayment = async () => null;
adapter.lookupCases = async () => [];

const reserved = contenders.find((r) => r.status === "fulfilled").value;
assert.equal((await act(reserved, "cancel")).action, "cancel");
assert.equal((await snapshot(reserved)).closeAction, "cancel");
assert.equal((await availability()).remaining, 0);
await expire(reserved);
assert.equal(await checkOrder(client, await snapshot(reserved)), "checked");
const canceled = await snapshot(reserved);
assert.equal(canceled.status, "canceled");
assert.equal(canceled.closeAction, null);
assert.equal((await availability()).remaining, 1);
console.log(
  "PASS legacy ad cancellation holds the slot until confirmed expiry",
);

// A stale form can reach the service-role RPC even if the button disappeared.
// Check both lock orders, including the interval between expiry and cleanup.
for (const kind of ["fastpass", "sponsor"]) {
  const isAd = kind === "sponsor";
  const record = isAd
    ? await sponsor("withdraw-ad", "1m")
    : await checkout("withdraw-listing", "fastpass");
  const attempt = (await snapshot(record)).payments[0];
  const edit = (revision) =>
    val(
      "select change_submission($1,$2,$3,'prod','edit',$4)",
      record.id,
      owner.id,
      revision,
      { tagline: "Editing from tab " + revision },
    );
  const note = (revision, actor = owner.id, mode = "prod") =>
    rows(
      `insert into payment_actions(mode,actor,target,reference,operation,reason,outcome,attempt)
       values($1,$2,$3,$4,'note','Withdrawal test','withdraw',$5) returning id`,
      mode,
      actor,
      "checkout:" + attempt.id,
      record.orderId,
      revision,
    );
  // An edit won. The old withdrawal must not attach to the new revision.
  assert.equal(await edit(0), "ok");
  await assert.rejects(note(0), { code: "VM002" });
  await assert.rejects(note(1, editor), { code: "VM002" });
  await assert.rejects(note(1, owner.id, "test"), { code: "VM002" });
  assert.equal((await snapshot(record)).closeAction, null);
  const request = { action: "withdraw", revision: 1 };
  assert.deepEqual(await act(record, "cancel", request), request);
  assert.deepEqual(await note(1), []);
  const pending = await snapshot(record);
  assert.equal(pending.status, "pending");
  assert.equal(pending.closeAction, "withdraw");
  assert.equal(await act(record, "resume"), null);
  // Withdrawal won. Even a matching revision cannot be edited now.
  await assert.rejects(edit(1), { code: "VM001" });
  if (isAd) assert.equal((await availability()).remaining, 0);
  await expire(record);
  if (!isAd) {
    assert.equal(
      await receive("checkout.expired", {
        sessionId: attempt.checkout_session_id,
      }),
      true,
    );
    const expired = await snapshot(record);
    assert.equal(expired.status, "expired");
    assert.equal(expired.closeAction, "withdraw");
    await assert.rejects(edit(1), { code: "VM001" });
    await assert.rejects(
      val(
        "select submit_closed_listing_free_checked($1,$2,'prod',$3,1)",
        record.orderId,
        owner.id,
        "a".repeat(64),
      ),
      { code: "VM001" },
    );
  }
  assert.equal(await checkOrder(client, await snapshot(record)), "checked");
  const final = await snapshot(record);
  assert.equal(final.status, "canceled");
  assert.equal(final.closeAction, null);
  assert.equal(final.listing.status, "withdrawn");
  assert.equal((await availability()).remaining, 1);
}
console.log(
  "PASS withdrawal locks the confirmed listing or ad until checkout closes",
);

for (const outcome of [
  "expiry",
  "webhook",
  "edited",
  "withdraw",
  "paid",
  "withdraw-paid",
]) {
  const paid = outcome.endsWith("paid");
  const cardsBefore = paymentCards.length;
  const name = "deferred-" + outcome;
  const record = await checkout(name, "featured");
  const request = {
    action: outcome.startsWith("withdraw") ? "withdraw" : "free",
    revision: await val(
      "select revision from software_submissions where id=$1",
      record.id,
    ),
  };
  assert.deepEqual(await act(record, "cancel", request), request);
  assert.deepEqual(await act(record, "cancel"), request);
  assert.equal(await act(record, "resume"), null);
  assert.equal(
    await val(
      "select count(*)::int from payment_actions where reference=$1",
      record.orderId,
    ),
    1,
  );
  const pending = await snapshot(record);
  assert.equal(pending.status, "pending");
  assert.equal(pending.closeAction, request.action);
  assert.deepEqual(pending.listing, { status: "draft", tier: "featured" });
  if (outcome === "edited") {
    // The first instruction still closes the checkout. It no longer applies
    // to the edited draft and cannot be replaced by a second tab's request.
    assert.equal(
      await val(
        "select change_submission($1,$2,$3,'prod','edit',$4)",
        record.id,
        owner.id,
        request.revision,
        { tagline: "New draft before expiry" },
      ),
      "ok",
    );
    assert.equal((await snapshot(record)).closeAction, "cancel");
    assert.deepEqual(
      await act(record, "cancel", {
        action: "withdraw",
        revision: request.revision + 1,
      }),
      { action: "cancel" },
    );
  }
  const receipt = paid ? await featuredReceipt(record) : null;
  if (paid) {
    adapter.lookupPayment = async (id) =>
      id === record.orderId ? receipt : null;
  } else {
    await expire(record);
    // The expiry callback may settle the attempt before the worker runs.
    if (outcome === "webhook")
      assert.equal(
        await receive("checkout.expired", {
          sessionId: pending.payments[0].checkout_session_id,
        }),
        true,
      );
  }
  const due = await snapshot(record);
  assert.equal(due.status, outcome === "webhook" ? "expired" : "pending");
  assert.equal(
    due.closeAction,
    outcome === "edited" ? "cancel" : request.action,
  );
  assert.equal(await checkOrder(client, due), "checked");
  assert.equal(await checkOrder(client, due), "skipped");
  if (paid) {
    // Reconciliation already settled this order before the signed callback.
    assert.equal(paymentCards.length, cardsBefore + 1);
    assert.equal(await receivePayment(receipt), false);
  }
  assert.equal(paymentCards.length, cardsBefore + Number(paid));
  assert.equal(await act(record, "cancel", request), null);
  const final = await snapshot(record);
  assert.equal(final.status, paid ? "paid" : "canceled");
  assert.equal(final.closeAction, null);
  assert.equal(final.payments[0].status, paid ? "succeeded" : "expired");
  if (outcome === "edited") {
    assert.deepEqual(final.listing, { status: "draft", tier: "featured" });
    continue;
  }
  if (outcome === "withdraw") {
    assert.deepEqual(final.listing, { status: "withdrawn", tier: "featured" });
    continue;
  }
  assert.deepEqual(final.listing, {
    status: "pending",
    tier: paid ? "featured" : "free",
  });
  assert.equal(
    await val(
      "select effective_tier from submission_review_queue where id=$1",
      record.id,
    ),
    final.listing.tier,
  );
  assert.equal((await checkout(name, "free")).id, record.id);
  assert.equal(
    await val(
      "select count(*)::int from orders where submission_id=$1",
      record.id,
    ),
    1,
  );
}
console.log(
  "PASS deferred free switch and withdrawal after expiry or webhook, early payment wins",
);

// Keep the actual server action and RPCs. Only the Next request-bound services
// need substitutes in this standalone Node process.
const services = new Map([
  [
    "@/lib/auth/server",
    `export const requireAccount = async () => (${JSON.stringify(owner)})`,
  ],
  [
    "next/navigation",
    'export function redirect(path) { throw Error("redirect:" + path) }',
  ],
  ["next/cache", "export function revalidatePath() {}"],
]);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    const source = services.get(specifier);
    return source
      ? {
          url: "data:text/javascript," + encodeURIComponent(source),
          shortCircuit: true,
        }
      : next(specifier, context);
  },
});
const { switchToFree } = await import("@/app/submissions/actions").finally(() =>
  hooks.deregister(),
);
const previousLookup = adapter.lookupPayment;
adapter.lookupPayment = async () => null;
const deferLegacy = adapter.expireCheckout;
for (const deferred of [false, true]) {
  adapter.expireCheckout = deferred ? deferLegacy : async () => {};
  const record = await checkout(deferred ? "race-v1" : "race-v2", "featured");
  const draft = () =>
    one(
      "select tier,status,revision,tagline from software_submissions where id=$1",
      record.id,
    );
  const { revision } = await draft();
  const form = new FormData();
  form.set("submission", record.id);
  form.set("order", record.orderId);
  const submit = () => switchToFree("", form);
  // A missing revision is not consent for a newly created revision-zero draft.
  assert.ok(await submit());
  assert.equal((await snapshot(record)).status, "pending");
  assert.equal(
    await val(
      "select count(*)::int from payment_actions where reference=$1",
      record.orderId,
    ),
    0,
  );
  form.set("revision", String(revision));
  if (deferred) {
    const message = await submit();
    assert.match(message, /switch to Free Listing/);
    const pending = await snapshot(record);
    assert.equal(pending.status, "pending");
    assert.equal(pending.closeAction, "free");
    // A duplicate form must read the nested order's existing instruction
    // before querying for conflicts or contacting the payment provider.
    let repeatedCheck = false;
    afterConflictCheck = async () => {
      repeatedCheck = true;
    };
    assert.equal(await submit(), message);
    afterConflictCheck = undefined;
    assert.equal(repeatedCheck, false);
    await expire(record);
  }
  // A second tab commits a real edit after the application precheck and
  // before the conversion transaction obtains the submission lock.
  const tagline = "Changed in another tab before conversion";
  afterConflictCheck = async (sid) => {
    afterConflictCheck = undefined;
    assert.equal(sid, record.id);
    if (deferred) {
      const expired = await snapshot(record);
      assert.equal(expired.status, "expired");
      assert.equal(expired.closeAction, "free");
    }
    assert.equal(
      await val(
        "select change_submission($1,$2,$3,'prod','edit',$4)",
        sid,
        owner.id,
        revision,
        { tagline },
      ),
      "ok",
    );
    assert.equal((await snapshot(record)).closeAction, null);
  };
  const calls = () => conversions.filter(([oid]) => oid === record.orderId);
  if (deferred) {
    assert.equal(await checkOrder(client, await snapshot(record)), "checked");
  } else {
    assert.ok(await submit());
  }
  const closed = await snapshot(record);
  assert.equal(afterConflictCheck, undefined);
  assert.equal(closed.status, "canceled");
  assert.equal(closed.closeAction, null);
  assert.equal(await checkOrder(client, closed), "skipped");
  assert.ok(await submit()); // stale form must not borrow the latest revision
  assert.deepEqual(calls(), [[record.orderId, revision, false]]);
  assert.deepEqual(await draft(), {
    status: "draft",
    tier: "featured",
    revision: revision + 1,
    tagline,
  });
  assert.equal(
    await val(
      "select count(*)::int from submission_review_queue where id=$1",
      record.id,
    ),
    0,
  );

  // An explicit request from a refreshed form can still convert this draft.
  form.set("revision", String(revision + 1));
  await assert.rejects(submit(), {
    message: "redirect:/submissions/" + record.id,
  });
  assert.deepEqual(calls(), [
    [record.orderId, revision, false],
    [record.orderId, revision + 1, true],
  ]);
  assert.deepEqual(await draft(), {
    status: "pending",
    tier: "free",
    revision: revision + 2,
    tagline,
  });
  assert.equal(
    await val(
      `select count(*)::int from submission_events where submission_id=$1
      and actor_id=$2 and revision=$3 and action='switch_free'
      and from_status='draft' and to_status='pending' and changed_fields=array['tier']`,
      record.id,
      owner.id,
      revision + 2,
    ),
    1,
  );
}
console.log(
  "PASS concurrent edit blocks immediate and deferred free conversion until renewed consent",
);
adapter.lookupPayment = previousLookup;
adapter.expireCheckout = deferLegacy;
await db.close();
