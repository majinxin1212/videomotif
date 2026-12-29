import { AI_VIDEO_EDITORS } from "@/data/ai-video-editors";
import { REVIEWED_EDITORS } from "@/data/reviewed-editors";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { ADDITIONAL_EDITORS } from "@/data/additional-editors";
import { getSoftware, SOFTWARE_LIST } from "@/data/software";
import { softwareStructuredData } from "@/app/software/[slug]/structured-data";
import { toComparisonEditor, toDirectoryEditor } from "@/data/software-summary";
import { COMPARE_ROWS } from "@/components/directory/compare-rows";
import { getCardHashtags } from "@/components/directory/directory-categories";

test("editor launches have unique routes, sources, assets and consistent offers", () => {
  assert.equal(new Set(SOFTWARE_LIST.map(e => e.slug)).size, SOFTWARE_LIST.length);
  for (const e of [...AI_VIDEO_EDITORS, ...ADDITIONAL_EDITORS, ...REVIEWED_EDITORS]) {
    assert.equal(getSoftware(e.slug), e);
    for (const link of [e.officialUrl, e.pricingUrl, e.sourceUrl]) {
      assert.equal(new URL(link).protocol, "https:");
    }
    assert.ok(e.detailIntro.summary.length <= 158);
    assert.ok(e.faqs.length >= 3);
    assert.equal(e.quickSteps.length, 3);
    for (const slug of e.alternatives) assert.ok(slug !== e.slug && getSoftware(slug), slug);
    for (const file of [`previews/${e.slug}.jpg`, `logos/${e.slug}.svg`]) {
      assert.ok(existsSync(new URL("../public/" + file, import.meta.url)), file);
    }
    const app = softwareStructuredData(e)["@graph"].find(x => x["@type"] === "SoftwareApplication");
    assert.equal(app.offers?.price === "0", e.hasFreePlan === true, e.slug);
  }
});

test("unknown access is explicit and clip downloads have a paid offer", () => {
  const row = COMPARE_ROWS.find(x => x.label === "Permanent free plan");
  assert.equal(row.render(toComparisonEditor(getSoftware("topview"))), "Not verified");
  assert.equal(softwareStructuredData(getSoftware("klap"))["@graph"][1].offers.price, "29");
  assert.equal(getSoftware("lightworks").freeExportMax, "1080p");
});

test("trials and preview-only tools stay out of permanent free results", () => {
  for (const editor of REVIEWED_EDITORS) {
    assert.equal(editor.hasFreePlan, false, editor.slug);
    assert.equal(editor.freeExportMax, editor.slug === "hitpaw-vikpea" ? "No free plan" : "Trial only");
    assert.ok(editor.detailIntro.link.href.startsWith("/software/" + editor.alternatives[0] + "#"));
  }
});

test("generated clips keep model specs separate from free download rights", () => {
  for (const e of AI_VIDEO_EDITORS) {
    assert.ok(e.categories.includes("ai-generator"));
    assert.equal(e.freeExportMax, "Not verified");
    assert.equal(e.testStatus, "official-docs");
    assert.ok(e.faqs.length >= 4);
  }
  assert.equal(getSoftware("kling-ai").hasFreePlan, null);
  assert.equal(getSoftware("vidu-ai").watermark, "Always on free");
  assert.equal(getSoftware("hailuo-ai").watermark, "Always on free");
  assert.equal(getSoftware("higgsfield").watermark, "Conditional");
  assert.equal(getSoftware("pexo-ai").watermark, "Conditional");
});

test("limited access is not presented as recurring free generation", () => {
  const row = COMPARE_ROWS.find(x => x.label === "Permanent free plan");
  for (const editor of AI_VIDEO_EDITORS) {
    const kling = editor.slug === "kling-ai";
    assert.equal(row.render(toComparisonEditor(editor)), kling ? "Not verified" : "Limited free account");
    assert.notEqual(editor.pricingModel, "Paid");
    assert.match([editor.description, editor.detailIntro.overviewHeading, editor.detailIntro.summary].join(" "), /video generator/i);
  }
  assert.match(getSoftware("pexo-ai").watermarkConditions, /active/);
  assert.match(getSoftware("pexo-ai").aiQuota, /expire/);
  assert.match(getSoftware("vidu-ai").pricingTiers[1].notes, /800 credits/);
  assert.equal(getSoftware("higgsfield").pricingTiers[1].price, "$19");
  assert.match(getSoftware("hailuo-ai").pricingTiers[1].source.href, /payment-policy/);
});

test("directory cards distinguish memberships and limited accounts", () => {
  for (const editor of AI_VIDEO_EDITORS) {
    const { visible } = getCardHashtags(toDirectoryEditor(editor));
    assert.equal(visible[0], editor.slug === "kling-ai" ? "Membership available" : "Limited free");
  }
  assert.match(getSoftware("pexo-ai").faqs[0].answer, /Free downloads are unconfirmed/);
});
