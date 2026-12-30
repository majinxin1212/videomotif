import assert from "node:assert/strict";
import test from "node:test";
import { GET as sitemap } from "@/app/sitemap.xml/route";
import { loadReconciliationPage } from "@/lib/payments/reconciliation-job";
import { createClient } from "@supabase/supabase-js";

test("daily reconciliation includes recent, overdue and settled orders", async () => {
  const requests = [];
  const db = createClient("https://db.invalid", "offline", {
    global: {
      fetch: async (url) => {
        requests.push(new URL(url).searchParams);
        return Response.json([], { headers: { "content-range": "*/0" } });
      },
    },
  });
  for (const kind of ["recent", "overdue", "settled"])
    await loadReconciliationPage(db, "prod", Date.now(), kind);
  assert.equal(requests.length, 3);
  assert.deepEqual(requests[0].getAll("status"), ["in.(pending,expired)"]);
  assert.match(requests[0].get("created_at"), /^gte\./);
  assert.match(requests[1].get("created_at"), /^lt\./);
  assert.equal(requests[2].get("status"), "in.(paid,partially_refunded)");
});

test("partial listing read returns retryable 503 without an incomplete sitemap, then recovers", async (t) => {
  const saved = process.env;
  process.env = {
    ...saved,
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "test",
  };
  t.after(() => {
    process.env = saved;
  });
  const row = {
    slug: "qa-recovered",
    official_url: "https://example.org",
    published_at: "2026-12-26T00:00:00Z",
  };
  let fail = true;
  t.mock.method(globalThis, "fetch", async (url) => {
    const u = new URL(url);
    assert.equal(u.host, "db.invalid");
    if (!fail) return Response.json([
      row, row, { ...row, slug: "convertio" }, { ...row, slug: "bad--slug" },
      { ...row, slug: "a".repeat(81) },
    ]);
    if (u.searchParams.get("offset") === "0")
      return Response.json(Array(500).fill(row));
    return new Response("unavailable", { status: 400 });
  });
  const failed = await sitemap();
  assert.equal(failed.status, 503);
  assert.equal(failed.headers.get("retry-after"), "300");
  assert.equal(failed.headers.get("cache-control"), "no-store");
  assert.doesNotMatch(await failed.text(), /<urlset>/);
  fail = false;
  const ok = await sitemap();
  assert.equal(ok.status, 200);
  const xml = await ok.text();
  assert.equal(xml.match(/software\/qa-recovered<\/loc>/g)?.length, 1);
  assert.equal(xml.match(/software\/convertio<\/loc>/g)?.length, 1);
  assert.doesNotMatch(xml, /bad--slug|a{81}/);
  assert.equal(xml.match(/\/pricing<\/loc>/g)?.length, 1);
  assert.doesNotMatch(xml, /\/advertise<\/loc>/);
});

test("detail reads distinguish database failure from genuine removal", async (t) => {
  const { requirePublishedListings } =
    await import("@/lib/submissions/published");
  const saved = process.env;
  process.env = {
    ...saved,
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "test",
  };
  t.after(() => {
    process.env = saved;
  });
  let down = true;
  t.mock.method(globalThis, "fetch", async () =>
    down ? new Response("unavailable", { status: 400 }) : Response.json([]),
  );
  await assert.rejects(requirePublishedListings("qa"), /Database unavailable/);
  down = false;
  assert.deepEqual(await requirePublishedListings("qa"), []);
});
