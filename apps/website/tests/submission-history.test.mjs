import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import {
  listFilters,
  listUrl,
  submissionDestination,
} from "@/lib/account/list-links";
import { loginDestination } from "@/lib/auth/identity";
import { pageSize } from "@/lib/payments/history";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { mySubmission, mySubmissions } from "@/lib/submissions/list";
import {
  submissionPresentation,
  toolWebsite,
} from "@/lib/submissions/presentation";

const owner = "88888888-8888-4888-8888-888888888888";
const id = "a1111111-1111-4111-8111-111111111110";
function mock(rows, inspect) {
  return createClient("https://example.invalid", "test", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input) => {
        const url = new URL(input);
        assert.equal(url.pathname, "/rest/v1/software_submissions");
        const params = url.searchParams;
        assert.equal(params.get("user_id"), "eq." + owner);
        assert.equal(params.get("orders.user_id"), "eq." + owner);
        assert.equal(params.get("orders.mode"), "eq." + detectWaffoMode());
        assert.ok(
          params.getAll("or").includes("(tier.eq.free,orders.not.is.null)"),
        );
        inspect(params);
        return Response.json(rows);
      },
    },
  });
}

test("sign-in preserves the selected submission and list filters without forwarding unrecognized destinations", () => {
  const filters = listFilters({ group: "listing", q: "  Cut & Mix " });
  const url = listUrl("submissions", filters, 3);
  const route = submissionDestination(id, filters, 3);
  assert.equal(url, "/submissions?group=listing&q=Cut+%26+Mix&page=3");
  assert.equal(route, url.replace("submissions", "submissions/" + id));
  assert.equal(loginDestination(route + "&redirect=other"), route);
  assert.equal(loginDestination(url), url);
  assert.equal(loginDestination("/submissions/" + id + "/other"), "/payment");
  assert.equal(
    loginDestination("/submissions?group=bad&page=0"),
    "/submissions",
  );
  assert.equal(submissionDestination("invalid", filters), "/submissions");
});

test("submission search filters before pagination and omits private details from the list", async () => {
  const data = Array.from({ length: pageSize + 1 }, (_, index) => ({
    user_id: owner,
    index,
  }));
  for (const [group, filter] of [
    ["listing", "neq.sponsored"],
    ["sponsor", "eq.sponsored"],
  ]) {
    const db = mock([{ user_id: "other" }, ...data], (p) => {
      assert.equal(p.get("tier"), filter);
      assert.equal(p.get("order"), "created_at.desc,id.desc");
      assert.equal(p.get("offset"), String(pageSize));
      assert.equal(p.get("limit"), String(pageSize + 1));
      assert.doesNotMatch(
        p.get("select"),
        /contact_email|submission_events|review_note/,
      );
      assert.ok(
        p
          .getAll("or")
          .includes(
            '(name.ilike."%Clip, Pro%",official_url.ilike."%Clip, Pro%")',
          ),
      );
    });
    const { rows, hasNext } = await mySubmissions(
      owner,
      2,
      { group, q: "Clip, Pro" },
      db,
    );
    assert.equal(hasNext, true);
    assert.deepEqual(rows, data.slice(0, pageSize));
  }
});
test("individual submissions require a matching owner and ID and return recent revisions first", async () => {
  const inspect = (p) => {
    assert.equal(p.get("id"), "eq." + id);
    assert.equal(p.get("submission_events.order"), "revision.desc");
    assert.equal(p.get("submission_events.limit"), "10");
  };
  const row = { user_id: owner, id };
  assert.deepEqual(await mySubmission(owner, id, mock([row], inspect)), row);
  for (const result of [
    { ...row, user_id: "other" },
    { ...row, id: owner },
  ])
    assert.equal(await mySubmission(owner, id, mock([result], inspect)), null);
  assert.equal(await mySubmission(owner, "review", {}), null);
  await assert.rejects(mySubmission("", id, {}), /account/);
});

test("payment and review are distinct for drafts, upgrades and sponsorships", () => {
  const plan = (tier, status, orders) =>
    submissionPresentation({ tier, status, orders });
  const pending = { sku: "submit:featured", status: "pending" };
  const upgrade = plan("free", "pending", [pending]);
  assert.equal(upgrade.label, "Free Listing");
  assert.equal(upgrade.upgradePending, true);

  assert.equal(upgrade.paymentLabel, "Unpaid");
  assert.equal(
    plan("free", "pending", [{ ...pending, status: "paid" }]).label,
    "Featured Listing · 30 Days",
  );
  assert.equal(plan("featured", "draft", [pending]).canSwitchToFree, true);
  assert.equal(
    plan("featured", "draft", [{ ...pending, confirming_at: "2026-12-12" }])
      .canSwitchToFree,
    false,
  );
  assert.equal(
    plan("sponsored", "approved", [{ sku: "sponsor:3m", status: "paid" }])
      .label,
    "Sponsor Slot · 3 Months",
  );
  assert.equal(plan("free", "reviewing", []).paymentLabel, "Free");
});

test("submission links use web URLs and shorten the domain only in display text", () => {
  assert.deepEqual(toolWebsite("https://www.example.com/tool"), {
    host: "example.com",
    href: "https://www.example.com/tool",
  });
  for (const url of [
    "not a url",
    "javascript:alert(1)",
    "https://a:b@example.com",
    "file:///tmp/test",
  ])
    assert.equal(toolWebsite(url), null);
});
