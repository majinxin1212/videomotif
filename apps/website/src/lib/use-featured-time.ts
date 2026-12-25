"use client";

import { useSyncExternalStore } from "react";
import { getBuildReferenceTime } from "@/data/featured";

const CLIENT_LOAD_MS =
  typeof window !== "undefined" ? Date.now() : getBuildReferenceTime();

function emptySubscribe() {
  return () => {};
}

function getClientSnapshot(): number {
  return CLIENT_LOAD_MS;
}

/**
 * Hydration-safe reference timestamp:
 * - Matches `NEXT_PUBLIC_BUILD_TIME` during SSR & initial hydration (zero mismatch)
 * - Switches to the visitor's real clock immediately after hydration so 30-day
 *   Featured badges expire automatically even without a site rebuild.
 */
export function useFeaturedReferenceTime(): number {
  return useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getBuildReferenceTime,
  );
}
