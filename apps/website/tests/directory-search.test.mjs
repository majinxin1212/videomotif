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
  for (const slug of ["lightworks", "losslesscut", "klap"]) assert.ok(!slugs.includes(slug), slug);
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
