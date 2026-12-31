import { GET as fullCatalog } from "@/app/llms-full.txt/route";
import { cardPriceLabel, exportSources, resolutionSummary, freeExportBadge, pricingLinksFor, canRenderFree4K } from "@/data/editor-limits";
import { ANIMATION_AND_CAPTURE } from "@/data/animation-and-capture";
import { MOTION_TOOLS } from "@/data/motion-tools";
import { PRODUCTION_TOOLS } from "@/data/production-tools";
import { WEB_VIDEO_TOOLS } from "@/data/web-video-tools";
import { EDITING_TOOLS } from "@/data/editing-tools";
import { WORKFLOW_SOFTWARE } from "@/data/workflow-software";
import { CAPTURE_EDITORS } from "@/data/capture-editors";
import { relatedContent } from "@/app/software/[slug]/related-content";
import { getComparisonPair } from "@/data/seo-hubs";
import { CREATOR_EDITORS } from "@/data/creator-editors";
import { AI_VIDEO_EDITORS } from "@/data/ai-video-editors";
import { REVIEWED_EDITORS } from "@/data/reviewed-editors";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { ADDITIONAL_EDITORS } from "@/data/additional-editors";
import { getSoftware, SOFTWARE_LIST } from "@/data/software";
import { softwareStructuredData } from "@/app/software/[slug]/structured-data";
import { toComparisonEditor, toDirectoryEditor } from "@/data/software-summary";
import { COMPARE_ROWS } from "@/components/directory/compare-rows";
import { getCardHashtags } from "@/components/directory/directory-categories";

test("editor launches have unique routes, sources, assets and consistent offers", () => {
  assert.equal(new Set(SOFTWARE_LIST.map(e => e.slug)).size, SOFTWARE_LIST.length);
  for (const e of [...ANIMATION_AND_CAPTURE, ...MOTION_TOOLS, ...PRODUCTION_TOOLS, ...WEB_VIDEO_TOOLS, ...EDITING_TOOLS, ...WORKFLOW_SOFTWARE, ...CAPTURE_EDITORS, ...AI_VIDEO_EDITORS, ...CREATOR_EDITORS, ...ADDITIONAL_EDITORS, ...REVIEWED_EDITORS]) {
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

test("creator editor pages distinguish free export limits from recording and paid features", () => {
  const classroom = getSoftware("wevideo");
  assert.equal(classroom.freeExportMax, "480p");
  assert.equal(classroom.watermark, "Always on free");
  assert.equal(getSoftware("screenpal").freeExportMax, "4K");
  assert.equal(getSoftware("alight-motion").watermark, "Always on free");
  assert.equal(getSoftware("instagram-edits").accountRequired, "Yes");
  assert.equal(getSoftware("adobe-express").watermark, "None");
  assert.equal(getSoftware("youtube-create").watermark, "Not verified");
});

test("the iMovie upgrade comparison covers both Final Cut licenses and Apple's transfer steps", () => {
  const pair = getComparisonPair("imovie-vs-final-cut-pro");
  assert.deepEqual([pair.leftSlug, pair.rightSlug], ["imovie", "final-cut-pro"]);
  assert.match(pair.pricingComparison.right, /Mac purchase.*Creator Studio/);
  assert.ok(pair.faqs.some(q => q.link?.href.startsWith("https://support.apple.com/guide/imovie/")));
});

test("mobile editor store buttons and canonical product identities use distinct URLs", () => {
  for (const slug of ["instagram-edits", "youtube-create", "alight-motion", "flipaclip", "funimate"]) {
    const editor = getSoftware(slug);
    assert.equal(new URL(editor.pricingUrl).hostname, "apps.apple.com");
    assert.equal(new URL(editor.androidUrl).hostname, "play.google.com");
    const app = softwareStructuredData(editor)["@graph"].find(x => x["@type"] === "SoftwareApplication");
    assert.equal(app.sameAs, editor.officialUrl);
    assert.ok(relatedContent(editor).links.some(l => l.path === "/categories/mobile-video-editors"));
  }
  assert.ok(getSoftware("instagram-edits").platforms.includes("macOS"));
  assert.ok(relatedContent(getSoftware("screenpal")).links.some(l => l.path === "/categories/screen-recorders"));
});

test("export capability stays separate from free plan entitlements", () => {
  const express = getSoftware("adobe-express");
  assert.equal(express.supports4k, true);
  assert.equal(express.freeExportMax, "4K excluded");
  assert.match(express.watermarkConditions, /block download/);
  assert.ok(getSoftware("wevideo").pricingTiers.some(t => t.plan === "Unlimited" && t.notes.includes("4K")));
  assert.ok(getComparisonPair("imovie-vs-final-cut-pro").faqs.every(q => !q.link?.href.includes("/en-in/")));
});

test("capture tools distinguish trial branding from free layout exports", () => {
  for (const slug of ["screenflow", "focusee"]) {
    const editor = getSoftware(slug);
    assert.equal(editor.hasFreePlan, false);
    assert.equal(editor.freeExportMax, "Trial only");
    assert.match(editor.watermarkConditions, /watermark/i);
  }
  const stream = getSoftware("streamladder");
  assert.equal(stream.hasFreePlan, true);
  assert.equal(stream.freeExportMax, "720p");
  assert.equal(stream.watermark, "Conditional");
  assert.match(stream.watermarkConditions, /captions/i);
  for (const editor of CAPTURE_EDITORS) {
    assert.ok(SOFTWARE_LIST.some(other =>
      !CAPTURE_EDITORS.includes(other) && other.alternatives.includes(editor.slug)
    ), editor.slug);
  }
});

test("workflow tools keep hosted output, free files and trials distinct", () => {
  assert.equal(getSoftware("animoto").freeExportMax, "720p (no download)");
  assert.equal(getSoftware("medal").freeExportMax, "1080p upload");
  assert.equal(getSoftware("medal").watermark, "Conditional");
  assert.equal(getSoftware("handbrake").watermark, "None");
  assert.equal(getSoftware("vegas-pro").freeExportMax, "Trial only");
  assert.equal(getSoftware("topaz-video").freeExportMax, "No free plan");
  assert.deepEqual(getSoftware("gopro-quik").platforms, ["iOS", "iPadOS", "Android"]);
  for (const editor of WORKFLOW_SOFTWARE) {
    assert.ok(SOFTWARE_LIST.some(other =>
      !WORKFLOW_SOFTWARE.includes(other) && other.alternatives.includes(editor.slug)
    ), editor.slug);
    assert.equal(editor.testStatus, ["animoto", "gopro-quik"].includes(editor.slug) ? "mixed-sources" : "official-docs");
    assert.ok(editor.faqs.length >= 4);
  }
});

test("editing tools have incoming links and distinguish free editions from paid capabilities", () => {
  for (const editor of EDITING_TOOLS) {
    assert.ok(SOFTWARE_LIST.some(other =>
      !EDITING_TOOLS.includes(other) && other.alternatives.includes(editor.slug)
    ), editor.slug);
    assert.equal(editor.testStatus, editor.slug === "avid-media-composer" ? "mixed-sources" : "official-docs");
    assert.ok(editor.faqs.length >= 4);
    assert.equal(getSoftware(editor.slug), editor);
  }
  assert.equal(getSoftware("flexclip").freeExportMax, "720p");
  assert.equal(getSoftware("flexclip").watermark, "Always on free");
  assert.equal(getSoftware("avid-media-composer").hasFreePlan, true);
  assert.equal(getSoftware("avid-media-composer").freeExportMax, "Not verified");
  assert.deepEqual(getSoftware("insta360-studio").platforms, ["Windows", "macOS"]);
  assert.equal(getSoftware("shutter-encoder").autoCaptions, true);
  assert.equal(getSoftware("avidemux").pricingModel, "Free");
  assert.equal(getSoftware("gyroflow").accountRequired, "No");
});

test("web video tools separate generation, recording and download rights", () => {
  for (const editor of WEB_VIDEO_TOOLS) {
    assert.ok(SOFTWARE_LIST.some(other =>
      !WEB_VIDEO_TOOLS.includes(other) && other.alternatives.includes(editor.slug)
    ), editor.slug);
    assert.ok(editor.faqs.length >= 4);
    assert.equal(editor.testStatus, "official-docs");
    assert.ok(editor.faqs.some(faq => faq.link?.href.startsWith("https://")));
  }
  const stream = getSoftware("streamyard");
  assert.equal(stream.hasFreePlan, true);
  assert.equal(stream.freeExportMax, "No download");
  assert.ok(getCardHashtags(toDirectoryEditor(stream)).visible.includes("Paid downloads"));
  assert.equal(getSoftware("google-flow").freeExportMax, "720p generation");
  assert.equal(getSoftware("adobe-firefly").freeExportMax, "Not verified");
  assert.equal(getSoftware("screenity").accountRequired, "Optional");
  assert.equal(getSoftware("ezgif").freeExportMax, "Tool dependent");
  assert.equal(getSoftware("google-vids").freeExportMax, "1080p");
});

test("production tools have incoming links and distinguish generation from file delivery", () => {
  for (const tool of PRODUCTION_TOOLS) {
    assert.ok(SOFTWARE_LIST.some(e => !PRODUCTION_TOOLS.includes(e) && e.alternatives.includes(tool.slug)), tool.slug);
  }
  assert.equal(getSoftware("pixverse-ai").freeExportMax, "540p generation");
  assert.equal(getSoftware("seedance-2-0").watermark, "Conditional");
  assert.equal(getSoftware("restream").freeExportMax, "Tool dependent");
  assert.equal(getSoftware("synthesia").freeExportMax, "No Studio download");
  assert.equal(getSoftware("screencastify").watermark, "Always on free");
  for (const feature of getSoftware("ffmpeg").keyFeatures) assert.match(feature.command, /^ffmpeg -n /);
});

test("motion and conversion pages distinguish local, trial and hosted limits", () => {
  for (const tool of MOTION_TOOLS) {
    assert.ok(SOFTWARE_LIST.some(e => !MOTION_TOOLS.includes(e) && e.alternatives.includes(tool.slug)), tool.slug);
  }
  const offer = slug => softwareStructuredData(getSoftware(slug))["@graph"].find(x => x["@type"] === "SoftwareApplication").offers;
  assert.equal(offer("adobe-after-effects").price, "22.99");
  assert.equal(offer("grok-imagine"), undefined);
  assert.equal(offer("comfyui").price, "0");
  assert.equal(getSoftware("flipaclip").watermark, "Always on free");
  for (const slug of ["cloudconvert", "freeconvert"]) {
    assert.equal(getSoftware(slug).freeExportMax, "Tool dependent");
    assert.equal(getSoftware(slug).watermark, "None in sample");
  }
});

test("animation and capture profiles have existing entry points and accurate trial offers", () => {
  for (const tool of ANIMATION_AND_CAPTURE) {
    assert.ok(SOFTWARE_LIST.some(e => !ANIMATION_AND_CAPTURE.includes(e) && e.alternatives.includes(tool.slug)), tool.slug);
    const app = softwareStructuredData(tool)["@graph"].find(x => x["@type"] === "SoftwareApplication");
    const prices = { funimate: "0", "wick-editor": "0", "adobe-animate": "22.99", snagit: "39", vyond: "99", "luma-ai": "30" };
    assert.ok(Object.hasOwn(prices, tool.slug));
    assert.equal(app.offers?.price, prices[tool.slug], tool.slug);
  }
  assert.equal(getSoftware("vyond").freeExportMax, "No download");
  assert.equal(getSoftware("snagit").freeExportMax, "Trial only");
  assert.equal(getSoftware("luma-ai").hasFreePlan, null);
  assert.equal(getSoftware("funimate").watermark, "Always on free");
  assert.equal(getSoftware("wick-editor").accountRequired, "No");
});

test("output badges do not turn playback, capture or uploads into exports", () => {
  for (const e of SOFTWARE_LIST) assert.ok(freeExportBadge(e.freeExportMax), e.slug);
  for (const limit of ["720p (no download)", "4K recording", "1080p recording", "1080p upload", "540p generation", "No download"]) {
    assert.doesNotMatch(freeExportBadge(limit), /export/i);
    assert.equal(canRenderFree4K(limit, true), false);
  }
  assert.equal(getSoftware("screenity").watermark, "None");
  assert.equal(getSoftware("screenity").freeExportMax, "4K recording");
  assert.equal(getSoftware("adobe-firefly").freeExportMax, "Not verified");
});

test("pricing references preserve each destination and identify non-price links", () => {
  for (const e of SOFTWARE_LIST) {
    assert.deepEqual(pricingLinksFor(e).map(l => l.href), [e.pricingUrl, e.androidUrl].filter(Boolean));
  }
  for (const [slug, label] of [["ezgif", /retention/], ["ffmpeg", /Download/], ["wick-editor", /open-source/], ["obs-studio", /download/]]) {
    assert.match(pricingLinksFor(getSoftware(slug))[0].label, label);
  }
});

test("paid offers preserve billing periods and reject ambiguous amounts", () => {
  const offer = e => softwareStructuredData(e)["@graph"].find(x => x["@type"] === "SoftwareApplication").offers;
  const luma = getSoftware("luma-ai");
  assert.equal(luma.hasFreePlan, null);
  assert.equal(offer(luma).priceSpecification.unitCode, "MON");
  assert.equal(offer(getSoftware("grok-imagine")), undefined);
  const withPrice = price => offer({ ...luma, pricingTiers: [{ plan: "Plus", currency: "USD", paidOffer: true, price }] });
  for (const price of ["$0", "~$49.99/yr", "$3 to $12", "$1/second"]) assert.equal(withPrice(price), undefined);
  assert.equal(withPrice("$1,200/yr").price, "1200");
  assert.equal(withPrice("$1,200/yr").priceSpecification.unitCode, "ANN");
});

test("every new profile is reachable via alternatives from the existing catalog", () => {
  const added = new Set([...ANIMATION_AND_CAPTURE, ...MOTION_TOOLS, ...PRODUCTION_TOOLS, ...WEB_VIDEO_TOOLS, ...EDITING_TOOLS, ...WORKFLOW_SOFTWARE, ...CAPTURE_EDITORS, ...CREATOR_EDITORS].map(e => e.slug));
  const seen = new Set(SOFTWARE_LIST.map(e => e.slug).filter(s => !added.has(s)));
  for (const slug of seen) for (const alt of getSoftware(slug).alternatives) seen.add(alt);
  assert.deepEqual([...added].filter(s => !seen.has(s)), []);
});

test("all recurring paid offers carry the time unit shown to readers", () => {
  for (const e of SOFTWARE_LIST) {
    const app = softwareStructuredData(e)["@graph"].find(x => x["@type"] === "SoftwareApplication");
    if (!app.offers || app.offers.price === "0") continue;
    const tier = e.pricingTiers.find(t => t.paidOffer) ?? e.pricingTiers[0];
    const period = tier.billingCycle.toLowerCase();
    if (period.startsWith("one-time") || period === "starting license price") continue;
    const unit = period.includes("month") ? "MON" : /year|annual/.test(period) ? "ANN" : "WEE";
    assert.equal(app.offers.priceSpecification?.unitCode, unit, e.slug);
    assert.equal(app.offers.priceSpecification.price, app.offers.price);
    assert.equal(app.offers.priceSpecification.description, tier.billingCycle);
  }
});

test("a mobile companion or capture app alone does not imply a mobile editor", () => {
  for (const slug of ["gyroflow", "grok-imagine", "medal", "screenpal"]) {
    assert.ok(!relatedContent(getSoftware(slug)).links.some(l => l.path === "/categories/mobile-video-editors"), slug);
  }
  assert.equal(toDirectoryEditor(getSoftware("adobe-firefly")).limitedFreeAccess, true);
  assert.equal(getSoftware("adobe-firefly").freeExportMax, "Not verified");
  for (const e of SOFTWARE_LIST) {
    assert.ok(SOFTWARE_LIST.some(other => other !== e && other.alternatives.includes(e.slug)), e.slug);
  }
});

test("watermark and output evidence stays attached to the relevant limit", () => {
  const watermarkChecks = ["youtube-create", "vegas-pro", "topaz-video", "gopro-quik", "avid-media-composer", "ezgif", "google-vids", "seedance-2-0", "pixverse-ai", "cloudconvert", "freeconvert", "wick-editor"];
  const outputChecks = ["alight-motion", "adobe-express", "gopro-quik", "avid-media-composer", "adobe-firefly", "synthesia", "grok-imagine", "flipaclip", "funimate", "wick-editor", "luma-ai"];
  for (const [slugs, key] of [[watermarkChecks, "watermarkSources"], [outputChecks, "outputSources"]]) {
    for (const slug of slugs) {
      const e = getSoftware(slug);
      assert.ok(e[key]?.length, slug);
      for (const { href, label } of e[key]) {
        assert.equal(new URL(href).protocol, "https:");
        assert.ok(label.trim(), slug);
      }
      if (key === "outputSources") {
        assert.ok(e.outputNote, slug);
        assert.equal(canRenderFree4K(e.freeExportMax, e.supports4k), false, slug);
      }
    }
  }
});

test("free access is scoped to the documented app, plan and output", () => {
  assert.equal(getSoftware("pixverse-ai").watermark, "Always on free");
  assert.equal(getSoftware("google-vids").watermark, "Conditional");
  assert.equal(getSoftware("topaz-video").watermark, "Conditional");
  assert.equal(getSoftware("wick-editor").freeExportMax, "Project dimensions");
  assert.equal(getSoftware("luma-ai").freeExportMax, "Not verified");
  assert.match(getSoftware("grok-imagine").outputNote, /720p.*480p/);
  assert.match(getSoftware("avid-media-composer").outputNote, /16K timeline/);
  assert.match(getSoftware("adobe-firefly").outputNote, /1080p opened the Adobe sign-in dialog/);
});

test("each sample watermark finding links to the original and output files", () => {
  const samples = SOFTWARE_LIST.filter(e => e.sampleExport);
  assert.ok(samples.length >= 3);
  for (const editor of samples) {
    assert.equal(editor.watermark, "None in sample");
    assert.equal(editor.testStatus, editor.slug === "smart-media-cutter" ? "mixed-sources" : "official-docs");
    assert.equal(toDirectoryEditor(editor).watermark, "None in sample");
    assert.ok(editor.sampleExport.files.length >= 2);
    for (const { name } of editor.sampleExport.files) {
      assert.match(name, /^[a-z0-9-]+\.(gif|webm|mp4)$/);
      assert.ok(statSync("public/export-tests/" + name).size > 0);
    }
  }
});

test("platform and cloud availability do not imply a free render entitlement", () => {
  for (const slug of ["flipaclip", "funimate"]) {
    const editor = getSoftware(slug);
    assert.ok(editor.platforms.includes("macOS"));
    assert.match(editor.freePlanSummary, /M1/);
    assert.equal(editor.browserSupported, false);
    assert.equal(editor.freeExportMax, "Not verified");
  }
  const quik = getSoftware("gopro-quik");
  assert.match(quik.outputNote, /cloud processing/);
  assert.equal(quik.freeExportMax, "Not verified");
  assert.equal(quik.watermark, "Not verified");
  assert.equal(getSoftware("flipaclip").accountRequired, "Optional");
});

test("Screen Studio presents the amount charged at annual checkout", () => {
  const e = getSoftware("screen-studio");
  const app = softwareStructuredData(e)["@graph"].find(x => x["@type"] === "SoftwareApplication");
  assert.equal(app.offers.price, "108");
  assert.equal(app.offers.priceSpecification.unitCode, "ANN");
  assert.equal(app.dateModified, e.updatedAt);
  assert.equal(e.pricingTiers[1].price, "$29");
});

test("free 4K badges require render support even without a plan cap", () => {
  assert.equal(canRenderFree4K("No plan cap", null), false);
  assert.equal(canRenderFree4K("No plan cap", false), false);
  for (const e of SOFTWARE_LIST.filter(e => e.freeExportMax === "No plan cap")) {
    const card = toDirectoryEditor(e);
    assert.equal(getCardHashtags(card).visible.includes("Free 4K export"), card.supports4k === true, e.slug);
  }
});

test("limited checks do not imply universal watermark or account rules", () => {
  const ez = getSoftware("ezgif");
  assert.match(ez.faqs.find(f => f.question.includes("keep my uploaded")).answer, /Local processing.*server mode/i);
  assert.equal(getSoftware("cloudconvert").accountRequired, "Not needed in sample");
  assert.equal(getSoftware("wick-editor").watermark, "No logo in MP4 encoder");
  for (const e of SOFTWARE_LIST.filter(e => e.sampleExport)) assert.ok(e.sampleExport.environment.trim());
  assert.equal(getSoftware("google-vids").supports4k, false);
  assert.match(getSoftware("luma-ai").outputNote, /accounts with free Ray3.14 access/);
});

test("price evidence distinguishes vendor quotes and third-party estimates", () => {
  assert.deepEqual(getSoftware("flexclip").pricingTiers.slice(1).map(t => t.price), ["$19.99", "$29.99"]);
  for (const tier of getSoftware("animoto").pricingTiers.slice(1)) {
    assert.match(tier.billingCycle, /third-party estimate/);
    assert.ok(tier.source.href.startsWith("https://"));
  }
  for (const e of SOFTWARE_LIST.filter(e => e.appleSiliconOnly)) {
    assert.ok(getCardHashtags(toDirectoryEditor(e)).visible.includes("Mac M1+"), e.slug);
  }
});

test("annual plan cards show the charge before the monthly equivalent", () => {
  for (const [slug, prices] of [["screenpal", ["$48", "$120"]], ["wevideo", ["$59.88", "$95.88"]]]) {
    const paid = getSoftware(slug).pricingTiers.slice(1);
    assert.deepEqual(paid.map(t => t.price), prices);
    assert.ok(paid.every(t => t.billingCycle === "Billed annually"));
  }
});

test("free quality labels preserve the workflow and source of an export limit", () => {
  for (const [slug, expected] of [
    ["videobolt", /540p.*preview|preview.*540p/i],
    ["headliner", /1080p.*10 min/],
    ["zoom-clips", /720p capture/],
    ["videoshow", /480p reported on Android/],
    ["video-guru", /4K reported/],
    ["node-video", /4K reported/],
    ["vixer", /4K reportedly paid/],
    ["androvid", /4K reportedly paid/],
    ["hedra", /720p generation reported/],
    ["gling", /720p reported/],
    ["vrew", /1080p reported/],
    ["lightcut", /4K.*One-Tap.*reported/],
    ["storyxpress", /No free HD capture/],
    ["beecut", /No free HD export/],
    ["vmaker", /720p.*regional/],
  ]) {
    const editor = getSoftware(slug);
    assert.match(freeExportBadge(editor.freeExportMax), expected, slug);
    assert.equal(canRenderFree4K(editor.freeExportMax, editor.supports4k), false, slug);
  }
  const timebolt = getSoftware("timebolt");
  assert.equal(timebolt.testStatus, "hands-on");
  assert.equal(timebolt.watermark, "Conditional");
  assert.equal(freeExportBadge(timebolt.freeExportMax), "4K in one sample");
  assert.equal(canRenderFree4K(timebolt.freeExportMax, timebolt.supports4k), false);
  assert.match(timebolt.outputNote, /3840 × 2160 at 24 fps/);
  for (const editor of SOFTWARE_LIST) {
    if (!editor.freeExportMax.startsWith("Reported ")) continue;
    assert.equal(editor.testStatus, "mixed-sources", editor.slug);
    assert.ok(editor.outputSources?.length >= 2 && editor.outputNote, editor.slug);
  }
});

test("tutorial settings and historical exports do not imply a current free 4K render", () => {
  for (const editor of SOFTWARE_LIST) {
    if (editor.freeExportMax === "Not verified" || editor.freeExportMax.startsWith("Reported ") || editor.freeExportMax === "HD (unspecified)") {
      // A resolution-specific cost is not a promise of free output.
      const title = editor.detailIntro.seoTitle;
      const claim = /\bfree\b/i.test(title) ? title : title.replace(/\b(?:\d{3,4}p|[248]K) cost\b/gi, "");
      assert.doesNotMatch(claim, /\b(\d{3,4}p|[248]K)\b/i, editor.slug);
    }
  }
  const pad = getSoftware("videopad");
  assert.equal(pad.freeExportMax, "Reported 4K");
  for (const slug of ["videopad", "icecream-video-editor", "videoleap", "vidma-cut", "youcam-video", "outplayed", "vimeo-record"]) {
    const editor = getSoftware(slug);
    assert.equal(canRenderFree4K(editor.freeExportMax, editor.supports4k), false, slug);
  }
});

test("a template size, project preset or HD claim does not guarantee a free pixel ceiling", () => {
  const vidma = getSoftware("vidma-cut");
  assert.equal(vidma.freeExportMax, "HD (unspecified)");
  assert.equal(canRenderFree4K(vidma.freeExportMax, vidma.supports4k), false);
  assert.equal(vidma.watermark, "Watermark reported");
  assert.equal(pricingLinksFor(getSoftware("film-maker-pro-android"))[0].label, "Google Play");
  const preview = getSoftware("placeit-video-maker");
  assert.equal(freeExportBadge(preview.freeExportMax), "360p preview reported");
  assert.match(preview.outputNote, /watermarked draft/);
  assert.equal(canRenderFree4K(preview.freeExportMax, preview.supports4k), false);
  for (const slug of ["video-star", "outplayed", "vlog-star", "filmmaker-pro", "videoleap"]) {
    const editor = getSoftware(slug);
    assert.equal(editor.freeExportMax, "Not verified", slug);
    assert.notEqual(editor.testStatus, "hands-on", slug);
  }
  const filmmaker = getSoftware("filmmaker-pro");
  assert.ok(filmmaker.platforms.includes("macOS") && filmmaker.appleSiliconOnly);
  const youcam = getSoftware("youcam-video");
  assert.ok(youcam.platforms.includes("Android"));
  assert.equal(new URL(youcam.androidUrl).searchParams.get("id"), "com.youcam.videoeditor.reface.makeup");
});

test("recording, edited copies and third-party limits stay distinct", () => {
  const record = getSoftware("vimeo-record");
  assert.equal(freeExportBadge(record.freeExportMax), "Free 2K capture");
  assert.match(record.outputNote, /editor tops out at 1080p/);
  assert.equal(getSoftware("icecream-video-editor").freeExportMax, "Reported 4K");
  const youcam = getSoftware("youcam-video");
  assert.equal(freeExportBadge(youcam.freeExportMax), "720p reported for slideshows");
  assert.equal(youcam.watermark, "Watermark reported on slideshows");
  assert.equal(getSoftware("vlog-star").watermark, "Watermark reported");
  assert.equal(getSoftware("outplayed").watermark, "Conditional");
  const url = new URL(getSoftware("videoleap").androidUrl);
  assert.equal(url.origin + url.pathname, "https://play.google.com/store/apps/details");
  assert.equal(url.searchParams.get("id"), "com.lightricks.videoleap");
});

test("resolution labels omit unsupported assumptions and evidence URLs appear once", () => {
  for (const slug of ["vidma-cut", "filmmaker-pro"]) {
    assert.equal(resolutionSummary(getSoftware(slug)), "4K: Yes");
  }
  for (const editor of SOFTWARE_LIST) {
    const original = [...(editor.outputSources ?? []), ...(editor.watermarkSources ?? [])];
    const merged = exportSources(editor);
    assert.deepEqual(merged.map(s => s.href), [...new Set(original.map(s => s.href))], editor.slug);
    for (const { href, label } of original) {
      assert.ok(merged.find(s => s.href === href)?.label.includes(label), editor.slug);
    }
  }
});

test("the text catalog renders each export evidence group as labeled Markdown links", async () => {
  const catalog = await (await fullCatalog()).text();
  assert.doesNotMatch(catalog, /\[object Object\]|\n\n- Watermark Status:/);
  for (const editor of SOFTWARE_LIST) {
    if (!editor.aiQuota || editor.aiQuota === "Not specified") continue;
    const label = editor.aiEditing || editor.autoCaptions ? "AI and workflow notes" : "Workflow notes";
    assert.ok(catalog.includes(`- ${label}: ${editor.aiQuota}`), editor.slug);
  }
  const groups = catalog.split("- Output and watermark sources\n").slice(1)
    .map(section => section.split("\n- Account Required:")[0]);
  const expected = SOFTWARE_LIST.map(exportSources).filter(sources => sources.length)
    .map(sources => sources.map(({ href, label }) => `  - [${label}](${href})`).join("\n"));
  assert.deepEqual(groups.sort(), expected.sort());
});

test("recording access and historical mobile reports retain their scope", () => {
  assert.equal(getSoftware("outplayed").accountRequired, "Yes");
  assert.equal(getSoftware("video-star").supports1080p, true);
  assert.match(getSoftware("videoleap").outputNote, /iOS or Android/);
  assert.match(getSoftware("vlog-star").outputNote, /5\.9\.2/);
  assert.match(getSoftware("youcam-video").outputNote, /March 2024/);
});

test("rating badges retain platform restrictions and hide unknown prices", () => {
  const card = toDirectoryEditor(getSoftware("stop-motion-studio"));
  for (const compact of [true, false]) {
    assert.equal(cardPriceLabel(card, compact), "Free on iOS / iPadOS / Android");
    assert.equal(cardPriceLabel({...card, hasFreePlan: null, pricingModel: "Not verified"}, compact), "");
  }
  assert.equal(pricingLinksFor({pricingUrl: "https://apps.apple.com/in/app/video-star/id438596432"})[0].label, "App Store");
});

test("store regions and platform limits survive the card and comparison projections", () => {
  const cut = getSoftware("youcut");
  const store = pricingLinksFor(cut)[0];
  assert.equal(new URL(store.href).pathname, "/us/app/id1620499741");
  assert.equal(store.label, "US App Store");
  assert.match(freeExportBadge(cut.freeExportMax), /on Android$/);
  const stop = getSoftware("stop-motion-studio");
  const free = COMPARE_ROWS.find(row => row.label === "Permanent free plan");
  const expected = "Free on iOS / iPadOS / Android";
  assert.equal(free.render(toComparisonEditor(stop)), expected);
  assert.ok(getCardHashtags(toDirectoryEditor(stop)).visible.includes(expected));
  assert.deepEqual(getSoftware("youcam-video").platforms, ["iOS", "Android"]);
  assert.deepEqual(getSoftware("filmmaker-pro").platforms, ["iOS", "iPadOS", "macOS"]);
});

test("encoder settings have source links and do not imply a free 4K render", () => {
  for (const slug of ["vidcoder", "xmedia-recode", "staxrip", "hybrid", "fastflix", "adobe-media-encoder"]) {
    const editor = getSoftware(slug);
    assert.ok(editor.outputNote && editor.outputSources.length >= 2, slug);
    assert.equal(canRenderFree4K(editor.freeExportMax, editor.supports4k), false, slug);
  }
  for (const slug of ["fastflix", "pictory", "visme", "zoom-clips", "autodesk-maya"]) {
    assert.doesNotMatch(getSoftware(slug).detailIntro.seoTitle, /HandBrake|InVideo|Canva|Loom|Blender/i);
  }
});

test("movie resolution evidence stays separate from branding and confirmed free 4K", () => {
  const sfm = getSoftware("source-filmmaker");
  assert.equal(sfm.freeExportMax, "Reported 4K");
  assert.equal(canRenderFree4K(sfm.freeExportMax, sfm.supports4k), false);
  assert.match(sfm.outputNote, /-sfm_resolution 2160/);
  assert.equal(sfm.supports4k, null);
  assert.equal(sfm.supports1080p, null);
  assert.equal(resolutionSummary(sfm), "");
  const clip = getSoftware("clip-studio-paint");
  assert.equal(clip.supports4k, null);
  assert.equal(clip.freeExportMax, "Trial only");
  assert.equal(clip.supports1080p, true);
  for (const editor of [sfm, clip]) {
    assert.equal(editor.watermark, "Not verified");
    assert.notEqual(editor.testStatus, "hands-on");
  }
});

test("annual 3D offers use the base product and Hedra credits never become an offer", () => {
  const offer = slug => softwareStructuredData(getSoftware(slug))["@graph"]
    .find(node => node["@type"] === "SoftwareApplication").offers;
  for (const [slug, price] of [["autodesk-3ds-max", "2010"], ["cinema-4d", "839"]]) {
    const entry = offer(slug);
    assert.equal(entry.price, price);
    assert.equal(entry.priceCurrency, "USD");
    assert.equal(entry.priceSpecification.unitCode, "ANN");
    assert.equal(entry.priceSpecification.price, price);
  }
  assert.equal(offer("hedra"), undefined);
  const hedra = getSoftware("hedra");
  assert.equal(hedra.pricingTiers[0].currency, undefined);
  assert.equal(hedra.pricingTiers[1].currency, "USD");
  assert.equal(hedra.faqs.find(f => f.question.includes("automated batch")).link.href, hedra.pricingUrl);
});

test("Clipchamp premium features consistently refer to Microsoft 365 personal plans", () => {
  const editor = getSoftware("clipchamp");
  assert.equal(editor.pricingTiers[1].plan, "Microsoft 365 Personal or Family");
  assert.doesNotMatch(JSON.stringify(editor), /Clipchamp Premium|paid plan or Microsoft 365/i);
  for (const text of [editor.aiQuota, ...editor.faqs.filter(f => /add a watermark|export in 4K/i.test(f.question)).map(f => f.answer)]) {
    assert.match(text, /Microsoft 365 Personal (and|or) Family/);
  }
});
