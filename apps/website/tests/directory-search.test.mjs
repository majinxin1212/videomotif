import test from "node:test";
import assert from "node:assert/strict";
import { SOFTWARE_LIST } from "@/data/software";
import { toDirectoryEditor } from "@/data/software-summary";
import {
  buildSearchIndex,
  filterCategory,
  filterDirectory,
} from "@/components/directory/directory-filters";
import { DEFAULT_FILTERS } from "@/components/directory/directory-query";

const editors = SOFTWARE_LIST.map(toDirectoryEditor);

function results(input, items = editors) {
  const filters = Object.freeze({ ...DEFAULT_FILTERS, ...input });
  const matches = filterDirectory(items, filters, buildSearchIndex(items));
  return filterCategory(matches, filters).map((item) => item.slug);
}

test("typed specifications return the same editors as the directory filters", () => {
  for (const [query, flags] of [
    ["free 4K", { freeOnly: true, export4k: true }],
    ["  FREE    4k Export  ", { freeOnly: true, export4k: true }],
    ["4K", { export4k: true }],
    ["no watermark", { noWatermark: true }],
    ["watermark-free", { noWatermark: true }],
    ["Free plan, no watermark", { freeOnly: true, noWatermark: true }],
    ["no signup", { noAccount: true }],
    ["Auto captions", { captionsOnly: true }],
  ]) {
    const expected = results(flags);
    assert.ok(expected.length > 0);
    assert.deepEqual(results({ query }), expected, query);
  }
});

test("specifications preserve names, aliases and explicit filters", () => {
  assert.deepEqual(results({ query: "CapCut" }), ["capcut"]);
  assert.deepEqual(results({ query: "OBS" }), ["obs-studio"]);
  assert.deepEqual(results({ query: "free 4K DaVinci" }), ["davinci-resolve"]);
  assert.deepEqual(results({ query: "CapCut free 4K" }), []);
  assert.deepEqual(
    results({ query: "4K", freeOnly: true, platform: "macOS" }),
    results({ export4k: true, freeOnly: true, platform: "macOS" }),
  );
  const paid = { ...editors[0], name: "Freehand", hasFreePlan: false };
  assert.deepEqual(results({ query: "Freehand" }, [paid]), [paid.slug]);
});

test("4K on a free category excludes a paid-only 4K upgrade", () => {
  const limited = { ...editors[0], freeExportMax: "1080p", supports4k: true };
  assert.deepEqual(results({ query: "4K" }, [limited]), [limited.slug]);
  assert.deepEqual(results({ query: "free 4K" }, [limited]), []);
  assert.deepEqual(
    results({ query: "4K", activeCategory: "free-clean" }, [limited]),
    [],
  );
});

test("free 4K means a confirmed render, not stream copy or a paid upgrade", () => {
  const slugs = results({ freeOnly: true, export4k: true });
  for (const slug of ["vsdc", "videoproc-vlogger"]) assert.ok(slugs.includes(slug), slug);
  for (const slug of ["lightworks", "losslesscut", "klap", "timebolt"]) assert.ok(!slugs.includes(slug), slug);
  const free = results({ freeOnly: true });
  for (const slug of ["topview", "fotor-video-editor", "movavi-video-editor"]) {
    assert.ok(!free.includes(slug), slug);
  }
});

test("sample exports alone do not qualify for the no-watermark filter", () => {
  const samples = editors.filter(e => e.watermark === "None in sample");
  assert.ok(samples.length >= 3);
  const codeOnly = editors.filter(e => e.watermark === "No logo in MP4 encoder");
  assert.ok(codeOnly.some(e => e.slug === "wick-editor"));
  assert.deepEqual(results({ noWatermark: true }, codeOnly), []);
  assert.deepEqual(results({ activeCategory: "free-clean" }, codeOnly), []);
  assert.deepEqual(results({ noWatermark: true }, samples), []);
  assert.deepEqual(results({ activeCategory: "free-clean" }, samples), []);
});

test("platform-specific free access respects the selected operating system", () => {
  const query = "Stop Motion Studio";
  assert.deepEqual(results({ query, platform: "Windows" }), ["stop-motion-studio"]);
  for (const platform of ["Windows", "macOS"]) {
    assert.deepEqual(results({ query, platform, freeOnly: true }), []);
  }
  for (const platform of ["iOS", "iPadOS", "Android"]) {
    assert.deepEqual(results({ query, platform, freeOnly: true }), ["stop-motion-studio"]);
  }
});

test("caption sidecars do not count as unbranded video or 4K renders", () => {
  const query = "Aegisub";
  assert.deepEqual(results({ query, freeOnly: true }), ["aegisub"]);
  assert.deepEqual(results({ query, noWatermark: true }), []);
  assert.deepEqual(results({ query, export4k: true }), []);
});

test("sample, source-code and third-party findings stay out of clean export results", () => {
  const clean = new Set(results({ noWatermark: true }));
  const free4k = new Set(results({ freeOnly: true, export4k: true }));
  for (const slug of ["convertio", "auto-editor", "remotion", "sharex", "videopad", "hedra"]) {
    assert.ok(editors.some(editor => editor.slug === slug));
    assert.ok(!clean.has(slug), slug);
  }
  for (const slug of ["wistia", "vidyard", "magiclight-ai", "jumpshare", "animaker"]) {
    assert.ok(!free4k.has(slug), slug);
  }
});

test("mobile reviews and paid watermark removal do not promise clean free 4K output", () => {
  const clean = new Set(results({ freeOnly: true, noWatermark: true }));
  const free4k = new Set(results({ freeOnly: true, export4k: true }));
  for (const slug of ["video-star", "videoleap", "node-video", "vita-video-editor", "vivavideo", "videoshow"]) {
    assert.ok(editors.some(editor => editor.slug === slug), slug);
    assert.ok(!clean.has(slug), slug);
    assert.ok(!free4k.has(slug), slug);
  }
  assert.equal(editors.find(editor => editor.slug === "videoshow").watermark, "Watermark reported");
  assert.equal(editors.find(editor => editor.slug === "node-video").watermark, "Conditional");
});

test("browser editors share one route across aliases and keep trial exports scoped", () => {
  for (const [query, slug] of [
    ["Flixier", "flixier"],
    ["Pictory AI", "pictory"],
    ["123apps", "online-video-cutter"],
    ["Clipfly AI", "clipfly"],
    ["Captions App", "captions-ai"],
    ["Captions AI", "captions-ai"],
    ["Media.io", "media-io"],
  ]) assert.deepEqual(results({ query }), [slug], query);

  assert.deepEqual(results({ query: "Pictory", freeOnly: true }), []);
  const clean = results({ freeOnly: true, noWatermark: true });
  assert.ok(clean.includes("online-video-cutter"));
  for (const slug of ["clipfly", "media-io", "flixier", "captions-ai", "pictory"]) {
    assert.ok(!clean.includes(slug), slug);
  }
  assert.deepEqual(results({ query: "Clipfly", freeOnly: true, export4k: true }), []);
});

test("separate mobile publishers and trial-only downloads stay distinguishable", () => {
  assert.deepEqual(results({ query: "Film Maker Pro", platform: "Android" }), ["film-maker-pro-android"]);
  assert.equal(editors.find(e => e.slug === "film-maker-pro-android").freeExportMax, "4K on compatible devices");
  assert.deepEqual(results({ query: "Filmmaker Pro", platform: "iOS" }), ["filmmaker-pro"]);
  assert.deepEqual(results({ query: "Vidyo AI" }), ["quso-ai"]);
  assert.deepEqual(results({ query: "Recut", freeOnly: true }), []);
  assert.deepEqual(results({ query: "Recut", noWatermark: true }), []);
  const clean = results({ noWatermark: true });
  for (const slug of ["choppity", "vidtrim", "videobolt", "vimeo-video-editor", "outplayed"]) {
    assert.ok(!clean.includes(slug), slug);
  }
  const free4k = results({ freeOnly: true, export4k: true });
  assert.ok(free4k.includes("mastershot-studio"));
  for (const slug of ["vrew", "actiondirector", "vidma-cut", "vivacut", "autopod"]) {
    assert.ok(!free4k.includes(slug), slug);
  }
});

test("Android-only branding evidence requires an explicit Android filter", () => {
  for (const mode of [{ noWatermark: true }, { activeCategory: "free-clean" }]) {
    const input = { query: "YouCut", ...mode };
    assert.deepEqual(results(input), []);
    assert.deepEqual(results({ ...input, platform: "iOS" }), []);
    assert.deepEqual(results({ ...input, platform: "Android" }), ["youcut"]);
  }
});

test("free-clean respects the selected platform even when used on its own", () => {
  const mobile = { ...editors.find((e) => e.slug === "stop-motion-studio"), watermark: "None" };
  const select = (platform) =>
    filterCategory([mobile], { ...DEFAULT_FILTERS, activeCategory: "free-clean", platform });
  assert.deepEqual(select("Windows"), []);
  assert.deepEqual(select("Android"), [mobile]);
});

test("a template, code review or user report is not a general clean export", () => {
  const clean = new Set(results({ noWatermark: true }));
  assert.ok(!clean.has("zight"));
  for (const slug of [
    "actiondirector", "androvid", "vrew", "vixer", "viddyoze", "olive-video-editor",
    "cinelerra-gg", "lives", "debut-video-capture", "procreate-dreams",
  ]) {
    assert.ok(!clean.has(slug), slug);
  }
  assert.equal(editors.find(e => e.slug === "vivacut").freeExportMax, "Reported 720p in tutorial");
});

test("trial reviews, stock previews and historical reports stay out of clean exports", () => {
  const clean = new Set(results({ noWatermark: true }));
  for (const [slug, value] of [
    ["film-maker-pro-android", "Watermark reported"],
    ["prism-video-converter", "Watermark reported"],
    ["tmpgenc-video-mastering-works", "Watermark reported"],
    ["animation-paper", "Reported clean"],
    ["video-star", "Not verified"],
    ["faststone-capture", "Trial reported clean"],
    ["firecut", "B-roll preview watermark"],
  ]) {
    assert.equal(editors.find(editor => editor.slug === slug)?.watermark, value, slug);
    assert.ok(!clean.has(slug), slug);
  }
});

test("resize settings and clean trials do not become permanent export claims", () => {
  const fourK = results({ export4k: true });
  for (const slug of ["hybrid", "vidcoder", "staxrip", "source-filmmaker"]) {
    assert.equal(fourK.includes(slug), false, slug);
  }
  assert.equal(results({ noWatermark: true }).includes("doodly"), false);
  for (const slug of ["recut", "createstudio"]) {
    assert.equal(editors.find(e => e.slug === slug).watermark, "No watermark in trial");
    assert.equal(results({ noWatermark: true }).includes(slug), false);
    assert.equal(results({ freeOnly: true }).includes(slug), false);
  }
});

test("a free account requiring credit packs does not imply free generation", () => {
  const free = results({ freeOnly: true });
  assert.ok(!free.includes("pika"));
  assert.ok(free.includes("krea-ai"));
  assert.ok(!results({ activeCategory: "free-clean" }).includes("ltx-studio"));
  assert.ok(results({ activeCategory: "free-clean" }).includes("krea-ai"));
});

test("Clipchamp qualifies for free clean exports on its current desktop platforms", () => {
  const editor = SOFTWARE_LIST.find(item => item.slug === "clipchamp");
  assert.deepEqual(editor.platforms, ["Web", "Windows"]);
  assert.ok(!editor.categories.includes("mobile"));
  assert.match(editor.watermarkConditions, /premium.*block free export/i);
  assert.ok(results({ freeOnly: true, noWatermark: true }).includes(editor.slug));
});
