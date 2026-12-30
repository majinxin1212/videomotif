import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { SOFTWARE_LIST } from "@/data/software";
import { DESKTOP_RECORDERS } from "@/data/desktop-recorders";
import { CAPTION_EDITORS } from "@/data/caption-editors";
import { CONVERSION_TOOLS } from "@/data/conversion-tools";
import { TIMELINE_TOOLS } from "@/data/timeline-tools";
import { ANIMATION_WORKFLOWS } from "@/data/animation-workflows";
import { MOTION_AND_VFX } from "@/data/motion-and-vfx";
import { ONLINE_VIDEO_MAKERS } from "@/data/online-video-makers";
import { AI_VIDEO_WORKFLOWS } from "@/data/ai-video-workflows";
import { TIMELINE_AND_MOBILE_EDITORS } from "@/data/timeline-and-mobile-editors";
import { BROWSER_TIMELINE_EDITORS } from "@/data/browser-timeline-editors";
import { DESKTOP_TIMELINE_EDITORS } from "@/data/desktop-timeline-editors";
import { PHONE_TIMELINE_EDITORS } from "@/data/phone-timeline-editors";
import { DIALOGUE_AND_CLIP_EDITORS } from "@/data/dialogue-and-clip-editors";
import { PUBLISHING_VIDEO_EDITORS } from "@/data/publishing-video-editors";
import { REPLAY_AND_TRANSCRIPT_EDITORS } from "@/data/replay-and-transcript-editors";
import { MOBILE_VIDEO_EDITORS } from "@/data/mobile-video-editors";
import { VIDEO_SHARING_TOOLS } from "@/data/video-sharing-tools";

const additions = new Set([
  ...DESKTOP_RECORDERS,
  ...CAPTION_EDITORS,
  ...CONVERSION_TOOLS,
  ...TIMELINE_TOOLS,
  ...ANIMATION_WORKFLOWS,
  ...MOTION_AND_VFX,
  ...ONLINE_VIDEO_MAKERS,
  ...AI_VIDEO_WORKFLOWS,
  ...VIDEO_SHARING_TOOLS,
  ...TIMELINE_AND_MOBILE_EDITORS,
  ...MOBILE_VIDEO_EDITORS,
  ...REPLAY_AND_TRANSCRIPT_EDITORS,
  ...PUBLISHING_VIDEO_EDITORS,
  ...DIALOGUE_AND_CLIP_EDITORS,
  ...PHONE_TIMELINE_EDITORS,
  ...DESKTOP_TIMELINE_EDITORS,
  ...BROWSER_TIMELINE_EDITORS,
]);

function identity(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function productPage(href) {
  const { hostname, pathname, searchParams } = new URL(href);
  if (hostname === "play.google.com" && pathname === "/store/apps/details") {
    const id = searchParams.get("id");
    assert.ok(id, href);
    return hostname + pathname + "?id=" + id;
  }
  return hostname.replace(/^www\./, "") + pathname.replace(/\/$/, "");
}

test("new software has distinct names, aliases, product URLs and routes", () => {
  const products = new Map();
  const pages = new Set();
  assert.ok(additions.size >= 100);
  for (const editor of SOFTWARE_LIST) {
    assert.ok(!pages.has(editor.slug), editor.slug);
    pages.add(editor.slug);
    for (const key of [
      ...[editor.slug, editor.name, ...editor.aliases].map(identity),
      productPage(editor.officialUrl),
    ]) {
      const previous = products.get(key);
      if (previous && previous !== editor) {
        assert.fail(`${key} belongs to both ${previous.name} and ${editor.name}`);
      }
      products.set(key, editor);
    }
  }
  for (const editor of additions) assert.ok(SOFTWARE_LIST.includes(editor), editor.slug);
});

test("all expansion pages can be reached from older detail pages", () => {
  const catalog = new Map(SOFTWARE_LIST.map(editor => [editor.slug, editor]));
  const seen = new Set(SOFTWARE_LIST.filter(editor => !additions.has(editor)));
  for (const editor of seen) {
    for (const slug of editor.alternatives) {
      const target = catalog.get(slug);
      assert.ok(target && target !== editor, `${editor.slug} → ${slug}`);
      seen.add(target);
    }
  }
  for (const editor of additions) assert.ok(seen.has(editor), editor.slug);
});

test("expanded profiles have local artwork, source links and original answers", () => {
  const answers = new Set();
  for (const editor of additions) {
    assert.ok(existsSync(`public/logos/${editor.slug}.svg`), editor.slug);
    assert.ok(existsSync(`public/previews/${editor.slug}.jpg`), editor.slug);
    assert.equal(new URL(editor.sourceUrl).protocol, "https:");
    assert.match(editor.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(editor.faqs.length >= 3, editor.slug);
    for (const { answer } of editor.faqs) {
      const key = identity(answer);
      assert.ok(key && !answers.has(key), editor.slug);
      answers.add(key);
    }
  }
});

test("scoped export findings include evidence for the stated workflow", () => {
  for (const editor of additions) {
    if (/reported/i.test(editor.watermark)) {
      assert.equal(editor.testStatus, "mixed-sources", editor.slug);
      assert.ok(editor.watermarkSources?.length, editor.slug);
    }
    if (editor.watermark.startsWith("No logo in")) {
      assert.ok(editor.watermarkSources?.some(source =>
        /github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\//.test(source.href)), editor.slug);
    }
    if (editor.freeExportMax === "HD (unspecified)" || /reported/i.test(editor.freeExportMax) || editor.slug === "jumpshare") {
      assert.ok(editor.outputNote && editor.outputSources?.length >= 2, editor.slug);
    }
  }
});

test("software profiles do not reuse complete editorial sentences", () => {
  const owners = new Map();
  for (const editor of SOFTWARE_LIST) {
    const copy = [
      editor.tagline, editor.description, editor.detailIntro?.summary,
      editor.freePlanSummary, editor.watermarkConditions, editor.outputNote,
      editor.aiQuota, editor.detailIntro?.editingTip, ...editor.pricingTiers.map(tier => tier.notes),
      editor.verificationNote, editor.bestFor, editor.notFor,
      editor.sampleExport?.result, ...editor.pros, ...editor.cons,
      ...editor.quickSteps, ...editor.keyFeatures.map(feature => feature.detail),
      ...editor.faqs.flatMap(item => [item.question, item.answer]),
    ];
    for (const text of copy.filter(Boolean)) {
      for (const sentence of text.split(/(?<=[.!?])\s+/)) {
        if (!/[.!?]$/.test(sentence) || !sentence.includes(" ") || sentence === editor.name) continue;
        const key = identity(sentence);
        const previous = owners.get(key);
        if (previous && previous !== editor.slug) {
          assert.fail(`${previous} and ${editor.slug} repeat “${sentence}”`);
        }
        owners.set(key, editor.slug);
      }
    }
  }
});

test("pricing cards have unique plan names and free access reflects download limits", () => {
  for (const editor of SOFTWARE_LIST) {
    const plans = editor.pricingTiers.map(tier => tier.plan.trim().toLowerCase());
    assert.equal(new Set(plans).size, plans.length, editor.slug);
  }
  for (const editor of additions) {
    if (editor.hasFreePlan && /no download/i.test(editor.freeExportMax)) {
      assert.equal(editor.limitedFreeAccess, true, editor.slug);
    }
    if (editor.limitedFreeAccess) {
      assert.ok(!editor.categories.includes("free"), editor.slug);
    }
  }
});

test("recording plan comparisons distinguish included usage from paid seats", () => {
  const vidyard = SOFTWARE_LIST.find(editor => editor.slug === "vidyard");
  const starter = vidyard.pricingTiers.find(tier => tier.plan === "Starter");
  assert.match(starter.price, /^\$[1-9]/);
  assert.match(starter.billingCycle, /seat/i);
  assert.equal(starter.source.href, vidyard.pricingUrl);
  for (const slug of ["droplr", "bandicam", "vidyard"]) {
    const editor = SOFTWARE_LIST.find(item => item.slug === slug);
    assert.ok(editor.outputSources?.length && editor.outputNote.includes("4K"), slug);
  }
});
