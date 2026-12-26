import assert from "node:assert/strict";
import test from "node:test";
import { SOFTWARE_LIST } from "@/data/software";
import { toDirectoryEditor } from "@/data/software-summary";
import { directoryPage } from "@/components/directory/directory-page";
import {
  DEFAULT_FILTERS,
  DIRECTORY_PAGE_SIZE,
  directoryHref,
  readDirectoryQuery,
} from "@/components/directory/directory-query";
import { serializeJsonLd } from "@/lib/json-ld";
import {
  publishedListings,
  requirePublishedListings,
  sitemapListings,
} from "@/lib/submissions/published";

const editors = SOFTWARE_LIST.map(toDirectoryEditor);
const now = Date.UTC(2026, 11, 26);
const page = (filters, number) => directoryPage(editors, filters, number, now);

test("server pagination sends one page at a time with stable counts and no gaps", () => {
  const seen = new Set();
  const pages = Math.ceil(editors.length / DIRECTORY_PAGE_SIZE);
  for (let n = 1; n <= pages; n++) {
    const result = page(DEFAULT_FILTERS, n);
    assert.equal(result.page, n);
    assert.equal(result.matched, editors.length);
    assert.equal(result.categoryCounts.all, editors.length);
    assert.equal(
      result.items.length,
      Math.min(
        DIRECTORY_PAGE_SIZE,
        editors.length - (n - 1) * DIRECTORY_PAGE_SIZE,
      ),
    );
    for (const item of result.items) {
      assert.equal(seen.has(item.slug), false);
      assert.equal("aliases" in item, false);
      seen.add(item.slug);
    }
  }
  assert.deepEqual(seen, new Set(editors.map((e) => e.slug)));
  assert.deepEqual(page(DEFAULT_FILTERS, pages + 1).items, []);
});

test("page links preserve filters and sort, and normalize invalid or duplicate page numbers", () => {
  const filters = {
    ...DEFAULT_FILTERS,
    query: "Free 4K & Web",
    freeOnly: true,
    platform: "Web",
    sortBy: "rated",
  };
  const href = directoryHref(filters, 2);
  const params = Object.fromEntries(
    new URL(href, "https://example.org").searchParams,
  );
  assert.deepEqual(readDirectoryQuery(params), { filters, page: 2 });
  assert.equal(directoryHref(DEFAULT_FILTERS, 1), "/software");
  assert.equal(directoryHref(DEFAULT_FILTERS, 2), "/software?page=2");
  for (const bad of ["0", "-1", "1.5", "2x", "3e3", "9".repeat(24)]) {
    assert.equal(readDirectoryQuery({ page: bad }).page, 1);
  }
  assert.equal(readDirectoryQuery({ page: ["2", "4"] }).page, 2);
});

test("search applies before pagination and a featured submission retains its link and label", () => {
  const ad = {
    ...editors[0],
    submitted: true,
    slug: "test-post",
    name: "Example Tool",
    featuredUntil: "2099-01-01",
  };
  const result = directoryPage([...editors, ad], DEFAULT_FILTERS, 1, now);
  assert.equal(result.items[0].slug, ad.slug);
  assert.equal(result.items[0].submitted, true);
  const selected = page({ ...DEFAULT_FILTERS, query: "Free 4K" }, 1);
  assert.deepEqual(
    selected.items,
    page({ ...DEFAULT_FILTERS, export4k: true, freeOnly: true }, 1).items,
  );
  assert.equal(selected.categoryCounts.all, selected.matched);
  assert.equal(
    page({ ...DEFAULT_FILTERS, query: "not-in-this-catalog" }, 1).matched,
    0,
  );
});

test("JSON-LD preserves submitted names without emitting HTML delimiters", () => {
  const payload = { "@graph": [{ name: 'Studio <Beta> & "剪辑" <3' }] };
  const text = serializeJsonLd(payload);
  assert.equal(text.includes("<"), false);
  assert.deepEqual(JSON.parse(text), payload);
});

test("only a single submitted profile reads long descriptions and pricing links", async (t) => {
  const env = process.env;
  process.env = {
    ...env,
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "test",
  };
  t.after(() => {
    process.env = env;
  });
  const reads = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    const { searchParams } = new URL(url);
    reads.push(searchParams);
    return Response.json([]);
  });
  await publishedListings();
  await sitemapListings();
  await requirePublishedListings("test-post");
  assert.equal(reads.length, 3);
  assert.doesNotMatch(reads[0].get("select"), /description|pricing_url/);
  assert.equal(reads[1].get("select"), "slug,published_at,official_url");
  assert.match(reads[2].get("select"), /description,pricing_url/);
  assert.equal(reads[2].get("slug"), "eq.test-post");
});
