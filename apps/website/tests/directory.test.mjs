import test from "node:test";
import assert from "node:assert/strict";
import { SOFTWARE_LIST } from "@/data/software";
import { toDirectoryEditor, toComparisonEditor } from "@/data/software-summary";
import {
  buildSearchIndex,
  filterDirectory,
  filterCategory,
  FILTER_PILLS,
} from "@/components/directory/directory-filters";
import { DIRECTORY_CATEGORIES } from "@/components/directory/directory-categories";
import {
  DEFAULT_FILTERS,
  parseFiltersFromSearchParams,
  serializeFiltersToQuery,
} from "@/components/directory/directory-query";
import {
  toggleSelection,
  selectSlot,
} from "@/components/directory/compare-selection";
import { COMPARE_ROWS } from "@/components/directory/compare-rows";
import { softwareStructuredData } from "@/app/software/[slug]/structured-data";

test("summaries omit editorial data and preserve every comparison row", () => {
  for (const item of SOFTWARE_LIST) {
    const summary = toComparisonEditor(item);
    for (const row of COMPARE_ROWS)
      assert.equal(
        row.render(summary),
        row.render(item),
        item.slug + " " + row.label,
      );
    for (const data of [summary, toDirectoryEditor(item)]) {
      for (const key of [
        "faqs",
        "pricingTiers",
        "description",
        "pros",
        "cons",
        "keyFeatures",
      ])
        assert.ok(!Object.hasOwn(data, key));
    }
  }
  assert.deepEqual(toggleSelection(["a", "b", "c"], "d"), ["b", "c", "d"]);
  assert.deepEqual(selectSlot(["a", "b", "c"], 1, "c"), ["a", "c", "b"]);
  assert.deepEqual(selectSlot(["a", "b", "c"], 1, ""), ["a", "c"]);
});
test("directory URL and summary results agree with full records across all filter combinations", () => {
  const editors = SOFTWARE_LIST.map(toDirectoryEditor);
  const index = buildSearchIndex(editors);
  const fullIndex = buildSearchIndex(SOFTWARE_LIST);
  assert.deepEqual(index, fullIndex);
  const results = (items, filters, search) =>
    filterCategory(filterDirectory(items, filters, search), filters).map(
      (e) => e.slug,
    );
  for (const category of DIRECTORY_CATEGORIES) {
    for (let mask = 0; mask < 2 ** FILTER_PILLS.length; mask++) {
      const filters = { ...DEFAULT_FILTERS, activeCategory: category.id };
      FILTER_PILLS.forEach(({ field }, i) => {
        filters[field] = Boolean(mask & (1 << i));
      });
      const params = new URLSearchParams(serializeFiltersToQuery(filters));
      assert.deepEqual(parseFiltersFromSearchParams(params), filters);
      assert.deepEqual(
        results(editors, filters, index),
        results(SOFTWARE_LIST, filters, fullIndex),
      );
    }
  }
});
test("software pages expose matching offers, URLs and answers", () => {
  for (const item of SOFTWARE_LIST) {
    const graph = softwareStructuredData(item)["@graph"];
    const app = graph.find((x) => x["@type"] === "SoftwareApplication");
    assert.equal(new URL(app.url).pathname, "/software/" + item.slug);
    if (item.hasFreePlan) assert.equal(app.offers.price, "0");
    else if (app.offers)
      assert.equal(
        item.pricingTiers[0].price.replaceAll(",", "").replace(/^\$/, "").split("/")[0],
        app.offers.price,
        item.slug,
      );
    assert.deepEqual(
      graph
        .find((x) => x["@type"] === "FAQPage")
        .mainEntity.map((q) => q.acceptedAnswer.text),
      item.faqs.map((f) => f.answer),
    );
  }
});
