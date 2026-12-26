import { unstable_cache } from "next/cache.js";
import { publishedListings } from "@/lib/submissions/published";

const EMPTY_SECONDS = 10;

export async function directoryListings() {
  // Never cache cards: a refund, dispute or takedown can remove one immediately.
  // The existing review action invalidates /software on approval or removal.
  let current: ReturnType<typeof publishedListings> | undefined;
  const read = () => (current ??= publishedListings());
  const lastEmptyRead = unstable_cache(
    async () => {
      const started = Date.now();
      return (await read())?.length === 0 ? started : null;
    },
    ["empty-software-directory", process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""],
    { revalidate: EMPTY_SECONDS },
  );

  // Next can serve stale values during background revalidation.
  const emptyAt = await lastEmptyRead().catch(() => null);
  if (emptyAt !== null) {
    const age = Date.now() - emptyAt;
    if (age >= 0 && age < EMPTY_SECONDS * 1000) return [];
  }
  return read();
}
