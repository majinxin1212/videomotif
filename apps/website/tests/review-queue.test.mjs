import assert from "node:assert/strict";
import test from "node:test";
import { loginDestination } from "@/lib/auth/identity";
import {
  queues,
  reviewFilters,
  listUrl,
  submissionDestination,
} from "@/lib/account/list-links";
import { reviewSubmission, submissionRows } from "@/lib/submissions/list";
import {
  reviewPaymentLabel,
  sponsorBookingPrice,
  submissionLinks,
} from "@/lib/submissions/presentation";
import { parseSponsor } from "@/lib/submissions/sponsor";

const actor = "11111111-1111-4111-8111-111111111111";
function database(t, responses, env = "production") {
  t.mock.property(process, "env", {
    ...process.env,
    VERCEL_ENV: env,
    NEXT_PUBLIC_SUPABASE_URL: "https://example.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "mock",
  });
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input) => {
    const url = new URL(input);
    calls.push([url.pathname.split("/").pop(), url.searchParams]);
    return Response.json(responses.shift());
  });
  return calls;
}

const id = "22222222-2222-4222-8222-222222222222";

test("review only repeats a plan when it distinguishes receipts or differs from the listing", () => {
  assert.equal(
    reviewPaymentLabel("submit:featured", "submit:featured", 1),
    "Payment",
  );
  assert.equal(
    reviewPaymentLabel("submit:featured", undefined, 1),
    "Featured Listing · 30 Days",
  );
  assert.equal(
    reviewPaymentLabel("submit:fastpass", "submit:featured", 1),
    "Fastpass Listing",
  );
  assert.equal(
    reviewPaymentLabel("sponsor:3m", "sponsor:3m", 2),
    "Sponsor Slot · 3 Months",
  );
  assert.equal(reviewPaymentLabel("legacy", undefined, 1), "legacy");
});

test("only matching generated sponsorship text is replaced by the saved booking price", () => {
  for (const duration of ["1m", "3m", "6m"]) {
    const { fields, plan } = parseSponsor({
      duration,
      name: "Studio",
      officialUrl: "https://studio.example.com",
      tagline: "Edit video in your browser.",
      contactEmail: "owner@example.com",
      accent: "#EB6232",
    });
    const text = fields.description;
    assert.equal(
      sponsorBookingPrice(text, plan.sku),
      duration === "1m" ? plan.price : plan.price + " · " + plan.monthlySub,
    );
    assert.equal(sponsorBookingPrice(text, undefined), null);
    assert.equal(
      sponsorBookingPrice(
        text,
        duration === "1m" ? "sponsor:6m" : "sponsor:1m",
      ),
      null,
    );
    assert.equal(sponsorBookingPrice(text + " More notes", plan.sku), null);
    assert.equal(sponsorBookingPrice(null, plan.sku), null);
  }
});

test("review groups repeated URLs without dropping their purposes or activating invalid links", () => {
  const row = {
    official_url: "https://studio.example",
    pricing_url: "https://studio.example/",
    demo_video_url: "https://studio.example/media",
    screenshot_url: "https://studio.example/media",
    logo_url: "invalid address",
    backlink_url: "https://studio.example/media?partner=1",
  };
  const { links, websiteRoles } = submissionLinks(row, true);
  assert.deepEqual(websiteRoles, ["Pricing"]);
  assert.equal(links.size, 3);
  assert.deepEqual(links.get(row.demo_video_url).labels, [
    "Screenshot",
    "Demo video",
  ]);
  assert.deepEqual(links.get(row.backlink_url).labels, ["Backlink"]);
  assert.equal(links.get(row.logo_url).href, null);
  assert.equal(submissionLinks(row, false).links.has(row.logo_url), false);
});

test("review links round-trip the queue, search and page through sign-in", () => {
  for (const queue of queues) {
    const filters = reviewFilters({ queue, q: "  Clip & Mix  " });
    const back = listUrl("review", filters, 2);
    const detail = submissionDestination(id, filters, 2);
    assert.equal(
      back,
      "/submissions/review?" +
        (queue === "review" ? "" : "queue=" + queue + "&") +
        "q=Clip+%26+Mix&page=2",
    );
    assert.equal(detail, back.replace("/review", "/review/" + id));
    assert.equal(loginDestination(back + "&group=listing"), back);
    assert.equal(loginDestination(detail + "&redirect=other"), detail);
  }
  assert.equal(
    loginDestination("/submissions/review?queue=invalid&page=-1"),
    "/submissions/review",
  );
  assert.equal(
    loginDestination("/submissions/review/" + id + "/other"),
    "/payment",
  );
  assert.equal(loginDestination("/submissions/review//outside"), "/payment");
});

test("only reviewers can read the queues or open direct detail links", async (t) => {
  const calls = database(
    t,
    queues.flatMap(() => [[], []]),
  );
  for (const queue of queues) {
    assert.equal(await submissionRows(actor, 1, queue), null);
    assert.equal(await reviewSubmission(actor, id, queue), null);
  }
  assert.equal(calls.length, queues.length * 2);
  assert.ok(calls.every(([name]) => name === "submission_reviewers"));
  assert.equal(await reviewSubmission(actor, "not-an-id", "review"), null);
  assert.equal(calls.length, queues.length * 2);
});

test("production pages the priority view first and skips changed receipts", async (t) => {
  const entries = Array.from({ length: 21 }, (_, i) => ({
    id: String(i),
    order_id: i < 2 ? "order" + i : null,
  }));
  const held = {
    id: "held",
    payment_cases: { listing_eligibility: { status: "open" } },
  };
  const calls = database(t, [
    [{ user_id: actor }],
    entries,
    [
      { id: "2", tier: "free", orders: [held] },
      { id: "1", tier: "featured", orders: [] },
      { id: "0", tier: "free", orders: [held, { id: "order0" }] },
      { id: "3", tier: "free", orders: [{ id: "new" }] },
    ],
  ]);
  const result = await submissionRows(actor, 2, "review");
  assert.equal(result.hasNext, true);
  assert.deepEqual(
    result.rows.map((r) => [r.id, r.orders.map((o) => o.id)]),
    [
      ["0", ["order0"]],
      ["2", []],
    ],
  );
  const [name, params] = calls[1];
  assert.equal(name, "submission_review_queue");
  assert.equal(
    params.get("order"),
    "paid_at.asc.nullslast,created_at.asc,id.desc",
  );
  assert.equal(params.get("offset"), "20");
  assert.equal(params.get("limit"), "21");
  for (const [, query] of calls.slice(1))
    assert.ok(
      query
        .getAll("or")
        .includes("(user_id.is.null,user_id.neq." + actor + ")"),
    );
  assert.equal(calls[2][1].get("orders.mode"), "eq.prod");
});

test("held upgrades and refund reviews only include settled orders in the active mode", async (t) => {
  const calls = database(
    t,
    [
      [{ user_id: actor }],
      [],
      [{ user_id: actor }],
      [],
      [{ user_id: actor }],
      [],
    ],
    "preview",
  );
  for (const queue of ["eligibility", "refund", "review"])
    await submissionRows(actor, 1, queue);
  for (const index of [1, 3, 5]) {
    const [name, params] = calls[index];
    assert.equal(name, "software_submissions");
    assert.equal(params.get("orders.mode"), "eq.test");
    assert.equal(params.get("orders.status"), "in.(paid,partially_refunded)");
    if (index !== 5) assert.equal(params.get("orders"), "not.is.null");
  }
  assert.equal(
    calls[1][1].get("orders.payment_cases->listing_eligibility->>status"),
    "eq.open",
  );
  assert.equal(calls[3][1].get("refund_review"), "eq.true");
});

test("queue search applies before paging without loading private details", async (t) => {
  const calls = database(
    t,
    queues.flatMap(() => [[{ user_id: actor }], []]),
  );
  for (const queue of queues) {
    await submissionRows(actor, 2, queue, "Clip, Pro");
    const [name, params] = calls.at(-1);
    assert.equal(
      name,
      queue === "review" ? "submission_review_queue" : "software_submissions",
    );
    assert.equal(params.get("offset"), "20");
    assert.equal(params.get("limit"), "21");
    assert.ok(
      params
        .getAll("or")
        .includes(
          '(name.ilike."%Clip, Pro%",official_url.ilike."%Clip, Pro%")',
        ),
    );
    assert.doesNotMatch(
      params.get("select"),
      /contact_email|submission_events|review_note|description/,
    );
    if (queue === "live") {
      assert.equal(params.get("status"), "eq.approved");
      assert.equal(params.get("refund_review"), "eq.false");
      assert.equal(params.get("user_id"), "not.is.null");
    }
  }
});

test("review detail verifies the selected queue and receipt again, independent of the list position", async (t) => {
  const staff = [{ user_id: actor }];
  const row = {
    id,
    user_id: "other",
    tier: "free",
    orders: [],
    submission_events: [],
  };
  const calls = database(t, [
    staff,
    [{ id, order_id: null }],
    [row],
    staff,
    [],
    staff,
    [{ id, order_id: "settled" }],
    [row],
  ]);
  assert.deepEqual(await reviewSubmission(actor, id, "review"), { row });
  assert.equal(calls[1][0], "submission_review_queue");
  for (const [, params] of calls.slice(1)) {
    assert.ok(params.getAll("id").includes("eq." + id));
    assert.ok(
      params
        .getAll("or")
        .includes("(user_id.is.null,user_id.neq." + actor + ")"),
    );
  }
  assert.equal(calls[1][1].get("limit"), "1");
  const query = calls[2][1];
  assert.equal(query.get("submission_events.order"), "revision.desc");
  assert.equal(query.get("submission_events.limit"), "10");
  assert.equal(query.get("status"), "in.(pending,reviewing)");
  assert.equal(query.get("orders.mode"), "eq.prod");
  assert.deepEqual(await reviewSubmission(actor, id, "review"), { row: null });
  assert.equal(calls.length, 5);
  assert.deepEqual(await reviewSubmission(actor, id, "review"), { row: null });
});

test("a financial detail cannot display a different or self-owned submission", async (t) => {
  const staff = [{ user_id: actor }];
  const row = { id, user_id: "other", orders: [], submission_events: [] };
  const calls = database(
    t,
    [
      staff,
      [{ ...row, id: actor }],
      staff,
      [{ ...row, user_id: actor }],
      staff,
      [row],
    ],
    "preview",
  );
  assert.deepEqual(await reviewSubmission(actor, id, "refund"), { row: null });
  assert.deepEqual(await reviewSubmission(actor, id, "refund"), { row: null });
  assert.deepEqual(await reviewSubmission(actor, id, "eligibility"), { row });
  assert.equal(calls[1][1].get("refund_review"), "eq.true");
  assert.equal(
    calls[5][1].get("orders.payment_cases->listing_eligibility->>status"),
    "eq.open",
  );
  for (const index of [1, 3, 5]) {
    const params = calls[index][1];
    assert.equal(params.get("orders"), "not.is.null");
    assert.equal(params.get("orders.mode"), "eq.test");
    assert.equal(params.get("id"), "eq." + id);
    assert.equal(params.get("limit"), "1");
  }
});
