import test from "node:test";
import assert from "node:assert/strict";
import { isSubmissionBody } from "@/lib/submissions/request";
import { parseSoftware } from "@/lib/submissions/software";
import { parseSponsor } from "@/lib/submissions/sponsor";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { SPONSOR_FROM_MONTHLY, PAID_REVIEW_RANGE } from "@/config/pricing";

const details = {
  name: "Test editor",
  officialUrl: "https://example.com",
  contactEmail: "qa@example.com",
  tagline: "An editor for creators",
  category: "Video Editing",
  platforms: ["Web"],
  pricingModel: "Paid",
};

test("only JSON objects enter submission validation", () => {
  for (const body of [null, [], "listing", 1, false])
    assert.equal(isSubmissionBody(body), false);
  assert.ok(isSubmissionBody(details));
  assert.ok(parseSoftware({ ...details, tier: "unknown" }).error);
  assert.ok(parseSponsor({ ...details, duration: "unknown" }).error);
});
test("checkout price and review time follow the selected plan, never client amounts", () => {
  const free = parseSoftware({ ...details, tier: "free" }).plan;
  assert.equal(free.sku, null);
  assert.equal(free.priceAmount, 0);
  for (const [sku, cents, hours] of [
    ["submit:fastpass", 1900, 48],
    ["submit:featured", 4900, 24],
    ["sponsor:1m", 9900, 24],
    ["sponsor:3m", 24900, 24],
    ["sponsor:6m", 44900, 24],
  ]) {
    const [kind, id] = sku.split(":");
    const input = { ...details, priceAmount: 0, amountCents: 0 };
    const { plan } =
      kind === "submit"
        ? parseSoftware({ ...input, tier: id })
        : parseSponsor({ ...input, duration: id });
    assert.equal(plan.sku, sku);
    assert.equal(plan.price, "$" + cents / 100);
    assert.equal(plan.priceAmount * 100, cents);
    assert.equal(PAYMENT_CATALOG[sku].amountCents, cents);
    assert.equal(PAYMENT_CATALOG[sku].currency, "USD");
    assert.equal(plan.slaLabel, hours + " hours");
  }
  assert.equal(SPONSOR_FROM_MONTHLY, "$75/mo");
  assert.equal(PAID_REVIEW_RANGE, "24–48h");
});
