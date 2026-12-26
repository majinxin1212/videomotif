import { AsyncLocalStorage } from "node:async_hooks";
import assert from "node:assert/strict";
import test from "node:test";

test("the directory only reuses a recent, successful empty read", async (t) => {
  // Exercise Next's cache wrapper with an in-memory store, without a Next server.
  const env = process.env;
  process.env = {
    ...env,
    NEXT_PUBLIC_SUPABASE_URL: "https://db.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "test",
  };
  let entry;
  globalThis.AsyncLocalStorage = AsyncLocalStorage;
  globalThis.__incrementalCache = {
    generateSimpleCacheKey: (key) => key,
    get: () => entry,
    set: (_, value) => {
      entry = { value };
    },
  };
  t.after(() => {
    process.env = env;
    delete globalThis.__incrementalCache;
    delete globalThis.AsyncLocalStorage;
  });
  const { directoryListings } =
    await import("@/app/software/directory-listings");
  const live = { slug: "qa", official_url: "https://example.org" };
  let rows = [];
  const read = t.mock.method(globalThis, "fetch", async () =>
    rows ? Response.json(rows) : new Response(null, { status: 400 }),
  );
  let now = Date.now();
  t.mock.method(Date, "now", () => now);

  assert.deepEqual(await directoryListings(), []);
  assert.deepEqual(await directoryListings(), []);
  assert.equal(read.mock.callCount(), 1);
  rows = [live];
  now += 10000; // The Next cache may still return the old value.
  assert.deepEqual(await directoryListings(), [live]);

  entry = undefined;
  assert.deepEqual(await directoryListings(), [live]);
  assert.doesNotMatch(JSON.stringify(entry), /example\.org/);
  rows = []; // Immediate refund or takedown.
  assert.deepEqual(await directoryListings(), []);

  entry = undefined;
  rows = null;
  const error = t.mock.method(console, "error", () => {});
  assert.equal(await directoryListings(), null);
  assert.equal(error.mock.callCount(), 1);
  rows = [live];
  assert.deepEqual(await directoryListings(), [live]);
});
