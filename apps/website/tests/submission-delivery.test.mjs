import assert from "node:assert/strict";
import test from "node:test";
import { toListingCard, publicSponsor } from "@/lib/submissions/publication";
test("only display-safe ad fields leave the server", () => {
  const row = {
    ad_slot: 2,
    ad_end: "2029-01-01T00:00:00Z",
    official_url: "https://www.example.org",
    accent: "bad",
    name: "Example",
    tagline: "Make a new video",
    contact_email: "private@example.org",
    description: "Billing details",
  };
  const ad = publicSponsor(row);
  assert.equal(ad.host, "example.org");
  assert.equal(ad.accent, "#ff5a36");
  assert.ok(!("contact_email" in ad || "description" in ad));
  for (const official_url of [
    "javascript:alert(1)",
    "https://name:pass@example.org",
  ])
    assert.equal(publicSponsor({ ...row, official_url }), null);
});
test("published cards support filters and never infer sponsor export or pricing claims", () => {
  const row = {
    slug: "example",
    name: "Example",
    tagline: "Make a new video",
    official_url: "https://example.org",
    contact_email: "private@example.org",
  };
  const card = toListingCard(row);
  assert.equal(card.watermark, "Not verified");
  assert.equal(card.pricingModel, "Not verified");
  assert.equal("contact_email" in card, false);
  const tool = toListingCard({
    ...row,
    platforms: ["Web"],
    category: "AI Video Generator",
    pricing_model: "Freemium",
    free_export_max: "4K",
  });
  assert.ok(tool.hasFreePlan && tool.browserSupported && tool.supports4k);
  assert.deepEqual(tool.categories, ["ai-generator"]);
});
