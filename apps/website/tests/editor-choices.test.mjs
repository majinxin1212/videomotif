import test from "node:test";
import assert from "node:assert/strict";
import { SOFTWARE_LIST, getSoftware } from "@/data/software";
import { SOFTWARE_CATEGORIES } from "@/data/categories";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import { ALTERNATIVE_GUIDES } from "@/data/alternatives-content";
import { COMPARISON_PAIRS, EDITORIAL_GUIDES } from "@/data/seo-hubs";
import { directoryUpdatedAt } from "@/data/directory-dates";
import { categoryChoices, categoryFaqs, directoryFaqs, comparisonFaqs } from "@/data/choice-guide";
import { localePath } from "@/lib/i18n";
import { faqSchema } from "@/lib/json-ld";

const collections = Object.values(BEST_PICK_COLLECTIONS);
const alternatives = Object.values(ALTERNATIVE_GUIDES);
const pages = [
  { path: "/categories", choices: categoryChoices, faqs: categoryFaqs },
  { path: "/software", faqs: directoryFaqs },
  { path: "/compare", faqs: comparisonFaqs },
  ...SOFTWARE_CATEGORIES,
  ...collections,
  ...alternatives,
  ...COMPARISON_PAIRS,
  ...EDITORIAL_GUIDES,
  ...SOFTWARE_LIST,
];

test("editor selection links resolve to known directory pages", () => {
  const fragments = new Map();
  for (const editor of SOFTWARE_LIST) {
    const ids = new Set(["pricing", "faq", "export-limits", "features", "overview"]);
    if (editor.requirements) ids.add("requirements");
    fragments.set("/software/" + editor.slug, ids);
  }
  for (const guide of EDITORIAL_GUIDES) {
    fragments.set("/blog/" + guide.slug, new Set(guide.sections.map(({ id }) => id)));
  }
  for (const collection of collections) {
    const ids = new Set();
    if (collection.extraSection) ids.add(collection.extraSection.id);
    if (collection.exportTest) ids.add("no-sign-up");
    fragments.set(collection.path, ids);
  }
  const routes = new Set([
    "/categories", "/compare", "/software",
    ...collections.map((item) => item.path),
    ...SOFTWARE_CATEGORIES.map((item) => "/categories/" + item.slug),
    ...SOFTWARE_LIST.map((item) => "/software/" + item.slug),
    ...COMPARISON_PAIRS.map((item) => "/compare/" + item.slug),
    ...EDITORIAL_GUIDES.map((item) => "/blog/" + item.slug),
    ...alternatives.map((item) => "/alternatives/" + item.slug),
  ]);
  for (const page of pages) {
    const links = [
      ...(page.choices?.options ?? []),
      ...(page.faqs ?? []).flatMap((faq) => faq.link ? [faq.link] : []),
      ...(page.notRecommendedNote?.links ?? []),
      ...(page.detailIntro ? [page.detailIntro.link] : []),
      ...(page.detailIntro?.exportLink ? [page.detailIntro.exportLink] : []),
      ...(page.exportTest ? [page.exportTest] : []),
    ];
    for (const { href, label } of links) {
      assert.ok(label.trim(), href);
      if (href.startsWith("https://")) {
        assert.equal(new URL(href).protocol, "https:");
        continue;
      }
      const [path, fragment] = href.split("#");
      if (fragment !== undefined) {
        const destination = path || page.path || (SOFTWARE_LIST.includes(page) && "/software/" + page.slug);
        assert.ok(fragments.get(destination)?.has(fragment), destination + "#" + fragment);
      }
      if (path) assert.ok(routes.has(path), href);
      else {
        assert.ok(fragment, "Empty link");
        assert.equal(localePath(href), href, "Keep anchors on the current page");
      }
    }
  }
});

test("selection guides have unique questions and complete answers", () => {
  for (const page of pages) {
    if (!page.faqs && !page.choices && !page.detailIntro) continue;
    assert.ok(page.faqs?.length, page.slug ?? page.path);
    const entries = faqSchema(page.faqs).mainEntity;
    assert.equal(new Set(entries.map((entry) => entry.name)).size, entries.length);
    for (const entry of entries) {
      assert.ok(entry.name.trim() && entry.acceptedAnswer.text.trim());
    }
  }
});

test("PowerDirector distinguishes watermarked exports from preview-only effects", () => {
  const editor = getSoftware("powerdirector");
  assert.equal(editor.hasFreePlan, true);
  assert.equal(editor.watermark, "Always on free");
  assert.match(editor.freePlanSummary, /watermarked exports/i);
  assert.ok(editor.faqs.some(({ answer }) => answer.includes("preview-only")));
});

test("Loom Starter limits count archived videos but exclude screenshots", () => {
  const loom = getSoftware("loom");
  const pair = COMPARISON_PAIRS.find((x) => x.slug === "loom-vs-obs-studio");
  for (const page of [loom, pair, ALTERNATIVE_GUIDES.loom]) {
    const copy = JSON.stringify(page);
    assert.match(copy, /25 videos/i);
    assert.match(copy, /archived/i);
    assert.match(copy, /screenshots (are unlimited|do not)/i);
    assert.doesNotMatch(copy, /25 videos and screenshots combined/i);
  }
});

test("Final Cut Pro distinguishes the Mac app size, disk space and subscription", () => {
  const editor = getSoftware("final-cut-pro");
  const app = editor.faqs.find((item) => item.link?.href.includes("apps.apple.com"));
  assert.match(app.answer, /6\.5 GB/);
  assert.match(app.answer, /7\.2 GB/);
  const pair = COMPARISON_PAIRS.find((x) => x.slug === "final-cut-pro-vs-adobe-premiere");
  assert.ok(pair.faqs.some((item) => item.answer.includes("Mac and iPad")));
  assert.doesNotMatch(JSON.stringify(pair), /Only the iPad|90-day free trial/);
});

test("configuration links land on a sourced requirements section", () => {
  const destinations = new Set();
  for (const page of pages) {
    const links = [
      ...(page.choices?.options ?? []),
      ...(page.faqs ?? []).flatMap((faq) => faq.link ? [faq.link] : []),
    ];
    for (const { href } of links) {
      if (!href.endsWith("#requirements")) continue;
      const slug = href.split("#")[0].split("/").pop();
      const section = getSoftware(slug)?.requirements;
      assert.ok(section?.rows.length && section.sources.length, href);
      assert.ok(section.sources.every(({ href }) => href.startsWith("https://")));
      destinations.add(slug);
    }
  }
  for (const slug of ["davinci-resolve", "adobe-premiere", "obs-studio", "openshot"]) {
    assert.ok(destinations.has(slug), slug);
  }
});

test("Final Cut Pro education pricing stays separate from the standalone Mac offer", () => {
  const editor = getSoftware("final-cut-pro");
  assert.equal(editor.pricingTiers[0].billingCycle, "One-time purchase");
  const education = editor.pricingTiers.find((tier) => tier.notes.includes("education plan"));
  assert.match(education.billingCycle, /Subscription/);
  assert.match(education.notes, /college students and educators/);
  assert.doesNotMatch(editor.cons.join(" "), /iPad version requires a separate subscription/);
});

test("Kapwing keeps pricing and links free users to the relevant online comparison", () => {
  const kapwing = getSoftware("kapwing");
  const online = BEST_PICK_COLLECTIONS["online-video-editors"];
  assert.equal(kapwing.detailIntro.link.href, "#pricing");
  assert.equal(kapwing.detailIntro.exportLink.href, online.path + "#" + online.extraSection.id);
  assert.match(online.extraSection.intro, /Kapwing Free/);
  assert.ok(online.extraSection.slugs.includes("clipchamp"));
  assert.ok(online.extraSection.slugs.includes("canva"));
});

test("offline iPad guidance and guest MP4 checks keep their scope", () => {
  const capcut = getSoftware("capcut");
  const online = BEST_PICK_COLLECTIONS["online-video-editors"];
  assert.match(capcut.detailIntro.exportHeading, /watermark/i);
  const offline = capcut.faqs.find((item) => item.question === "Does CapCut work offline?");
  assert.match(offline.answer, /iPad/);
  assert.equal(new URL(offline.link.href).hostname, "www.capcut.com");
  assert.ok(capcut.faqs.some((item) => item.link?.href === online.path + "#no-sign-up"));
  assert.match(online.exportTest.result, /imported.*MP4.*Cutline/);
  assert.match(online.exportTest.scope, /Chrome on macOS/);
});

test("custom software titles fit the project limit including the site name", () => {
  for (const { detailIntro, slug } of SOFTWARE_LIST) {
    if (!detailIntro?.seoTitle) continue;
    const title = detailIntro.seoTitle + " | VideoMotif";
    assert.ok(title.length <= 60, slug + ": " + title);
  }
});

test("index dates track listed content and distinguish source checks from edits", () => {
  for (const [section, entries] of Object.entries({
    software: SOFTWARE_LIST, compare: COMPARISON_PAIRS, categories: SOFTWARE_CATEGORIES,
  })) {
    for (const item of entries) {
      if (item.updatedAt) assert.ok(directoryUpdatedAt[section] >= item.updatedAt, item.slug);
    }
  }
  for (const slug of ["powerdirector", "premiere-elements"]) {
    assert.ok(getSoftware(slug).checkedAt >= "2026-12-28");
  }
});

test("platform, license and memory guidance agrees across page types", () => {
  assert.ok(getSoftware("capcut").platforms.includes("iPadOS"));
  assert.match(getSoftware("capcut").description, /iPadOS/);
  assert.match(getSoftware("capcut").pros.join(" "), /iPadOS/);
  assert.equal(getSoftware("lumafusion").freeExportMax, "No free plan");
  const fcp = JSON.stringify(ALTERNATIVE_GUIDES["final-cut-pro"]);
  assert.match(fcp, /Apple Creator Studio/);
  assert.doesNotMatch(fcp, /impossible for mixed-OS|recurring monthly subscription/);
  const memory = getSoftware("adobe-premiere").faqs.find(({ question }) => question.includes("8 GB"));
  assert.match(memory.answer, /Apple silicon/);
  assert.match(memory.answer, /Windows on Arm/);
  assert.doesNotMatch(JSON.stringify(EDITORIAL_GUIDES), /leads to dropped frames and crashes/);
  assert.match(getSoftware("lumafusion").freePlanSummary, /Creator Pass/);
});

test("subscription guide links the one-time plans and explains cancellation", () => {
  const guide = EDITORIAL_GUIDES.find((item) => item.slug === "one-time-purchase-vs-subscription-video-editors");
  assert.equal(guide.sections[0].heading, "What does a video editing subscription include?");
  const cost = guide.sections[0].paragraphs.join(" ");
  assert.ok(cost.includes("$" + (129 * 3 - 299.99).toFixed(2)));
  assert.ok(guide.faqs.some((q) => q.link?.href === "/software/filmora#pricing"));
  assert.ok(guide.faqs.some((q) => q.answer.includes("end of the paid billing period")));
  for (const slug of ["filmora", "final-cut-pro"]) {
    assert.ok(getSoftware(slug).faqs.some((q) => q.link?.href === "/blog/" + guide.slug + "#subscription-inclusions"));
  }
  assert.match(getSoftware("filmora").detailIntro.summary, /Perpetual Plan/);
});

test("VN keeps the review title and separates free export from optional purchases", () => {
  const vn = getSoftware("vn-video-editor");
  assert.match(vn.detailIntro.seoTitle, /VN Video Editor Review/);
  assert.equal(vn.detailIntro.exportHeading, "Is VN Video Editor free?");
  assert.match(vn.faqs[0].answer, /without a VN watermark for free/);
  assert.ok(vn.platforms.includes("macOS") && vn.platforms.includes("Windows"));
  assert.doesNotMatch(JSON.stringify(vn), /mobile-only|no desktop|watermark-free free/i);
});

test("Blender and watermark guidance lead to the OpenShot profile", () => {
  const blender = getSoftware("blender");
  assert.ok(blender.detailIntro.summary.includes("Video Sequence Editor (VSE)"));
  assert.ok(blender.faqs.some((q) => q.link?.href === "/software/openshot#overview"));
  const guide = EDITORIAL_GUIDES.find((item) => item.slug === "video-editor-watermark-traps-explained");
  assert.ok(guide.choices.options.some((item) => item.href === "/software/openshot#faq"));
  const first = getSoftware("openshot").faqs[0];
  assert.equal(first.question, "Does OpenShot have a watermark?");
  assert.equal(first.link.href, "/blog/" + guide.slug + "#clean-4k-desktop");
});

test("free editing and paid saving conditions stay distinct on Splice", () => {
  const editor = getSoftware("splice");
  assert.ok(editor.hasFreePlan);
  assert.equal(editor.watermark, "Not verified");
  assert.equal(editor.freeExportMax, "Not verified");
  assert.match(editor.detailIntro.summary, /blue crown/);
  assert.match(editor.freePlanSummary, /trial or subscription/);
});

test("purchase and renewal questions point to the relevant pricing table", () => {
  for (const slug of ["powerdirector", "final-cut-pro", "premiere-elements"]) {
    const href = slug === "premiere-elements" ? "/software/adobe-premiere#pricing" : "#pricing";
    assert.ok(getSoftware(slug).faqs.some((item) => item.link?.href === href), slug);
  }
  assert.match(JSON.stringify(getSoftware("powerdirector").faqs), /renews automatically/);
});

test("RSS titles omit unknown export limits but retain verified ones", async () => {
  const { GET } = await import("@/app/feed.xml/route");
  const xml = await (await GET()).text();
  assert.ok(xml.includes("<title>Splice — Freemium Video Software</title>"));
  assert.ok(xml.includes("<title>iMovie — Free Video Software (4K)</title>"));
  assert.doesNotMatch(xml, /Video Software \(Not verified\)/);
});

test("shared copy distinguishes compatible devices from preinstallation", () => {
  for (const page of pages) {
    assert.doesNotMatch(JSON.stringify(page), /pre-?installed on (Apple|Mac)|iMovie pre-?installed|free on every Mac|out of the box on Apple hardware/i);
  }
  const splice = getSoftware("splice");
  assert.ok(splice.platforms.includes("iPadOS"));
  assert.match(splice.bestFor, /iPad/);
  assert.match(splice.faqs.find(({ question }) => question.includes("best known")).answer, /iPad/);
  assert.equal(splice.supports1080p, null);
  assert.equal(splice.supports4k, null);
});

test("recording quality and subtitle minutes stay distinct from file export limits", () => {
  const loom = getSoftware("loom");
  assert.equal(loom.freeExportMax, "720p recording");
  assert.match(loom.outputNote, /cannot download/);
  const veed = getSoftware("veed");
  const quota = veed.faqs.find(f => f.question.includes("auto-subtitle minutes"));
  assert.match(quota.answer, /10 minutes of automatic subtitles per month/);
  assert.match(quota.answer, /each video/);
  assert.equal(quota.link.href, veed.pricingUrl);
});

test("Clipchamp and Splice use complete search descriptions", () => {
  for (const slug of ["clipchamp", "splice"]) {
    const { seoTitle, summary } = getSoftware(slug).detailIntro;
    assert.ok(seoTitle && summary.length <= 158, slug);
    assert.match(summary, /[a-z0-9]\.$/i);
  }
});

test("VEED migration distinguishes downloadable captions from burned-in text", () => {
  const faq = ALTERNATIVE_GUIDES.veed.faqs.find(f => f.answer.includes("SRT"));
  assert.match(faq.answer, /Pro and Enterprise/);
  assert.equal(new URL(faq.link.href).hostname, "support.veed.io");
});

test("non-video deliverables and suite rates stay out of movie and standalone offers", () => {
  const subtitles = SOFTWARE_LIST.filter(e => e.freeExportMax === "Subtitle file");
  assert.ok(subtitles.length >= 9);
  assert.equal(getSoftware("syncaila").freeExportMax, "Sync timeline");
  assert.equal(getSoftware("edius").pricingTiers[0].currency, "EUR");
  assert.equal(getSoftware("kling-ai").pricingTiers[0].currency, "CNY");
  assert.match(getSoftware("adobe-media-encoder").pricingTiers[0].price, /Suite/);
});

test("reviewed FAQs use context and summaries fit the metadata budget", () => {
  for (const slug of ["veed", "loom", "videoleap", "cinema-4d"]) {
    const editor = getSoftware(slug);
    const branded = editor.faqs.filter(faq => faq.question.includes(editor.name));
    assert.ok(branded.length < editor.faqs.length / 2, slug);
  }
  for (const editor of SOFTWARE_LIST) {
    const summary = editor.detailIntro?.summary;
    if (summary) assert.ok(summary.length <= 158, editor.slug);
  }
});

test("store quotes keep currency separate from sales territory", () => {
  for (const editor of SOFTWARE_LIST) {
    for (const tier of editor.pricingTiers) {
      if (tier.currency !== undefined) assert.match(tier.currency, /^[A-Z]{3}$/, editor.slug);
    }
  }
  for (const slug of ["videobolt", "edius", "icecream-video-converter"]) {
    const quotes = getSoftware(slug).pricingTiers.filter(t => t.price.startsWith("€"));
    assert.equal(quotes.length, slug === "videobolt" ? 2 : 1);
    for (const quote of quotes) {
      assert.equal(quote.currency, "EUR");
      assert.equal(quote.region, "Region unspecified");
    }
  }
  for (const slug of ["losslesscut", "hailuo-ai"]) {
    assert.equal(getSoftware(slug).pricingTiers.at(-1).currency, undefined);
  }
});

test("Clipchamp export rules cite Microsoft and migration advice respects VEED plans", () => {
  const editor = getSoftware("clipchamp");
  assert.ok(editor.watermarkSources.some(s => s.href === "https://support.microsoft.com/en-us/clipchamp/does-clipchamp-add-a-watermark-to-videos"));
  assert.ok(editor.faqs.some(f => f.link?.href === "https://support.microsoft.com/en-us/clipchamp/clipchamp-ios-app-deprecation"));
  for (const guide of [...Object.values(ALTERNATIVE_GUIDES), ...COMPARISON_PAIRS]) {
    const sentences = JSON.stringify(guide).split(/[".!?]/);
    for (const sentence of sentences) {
      if (/VEED/.test(sentence) && /download.*(SRT|subtitle file)/i.test(sentence)) {
        assert.match(sentence, /Pro (or|and) Enterprise/, guide.slug);
      }
      if (/Clipchamp/.test(sentence)) {
        assert.doesNotMatch(sentence, /Clipchamp (?:on|for|supports) (?:iOS|iPhone)/i, guide.slug);
      }
    }
  }
});
