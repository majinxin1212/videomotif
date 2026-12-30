import { canRenderFree4K, hasCleanExport } from "@/data/editor-limits";
import type { DirectoryEditor } from "@/data/software-summary";
import type { Platform } from "@/data/software";
import { compareDefaultDirectoryOrder } from "@/data/featured";
import { getBestStoreRating } from "@/data/market-ratings";
import { DIRECTORY_CATEGORIES } from "./directory-categories";
import type { DirectoryFilterState, SortOption } from "./directory-query";

export function buildSearchIndex(editors: DirectoryEditor[]) {
  return new Map<string, string>(
    editors.map((ed) => [
      ed.slug,
      [ed.name, ...ed.aliases, ed.tagline, ed.bestFor, ...ed.platforms]
        .join(" ")
        .toLowerCase(),
    ]),
  );
}

export function sortDirectory(
  editors: DirectoryEditor[],
  sortBy: SortOption,
  nowMs: number,
) {
  const list = [...editors];
  if (sortBy === "free-first") {
    return list.sort((a, b) => compareDefaultDirectoryOrder(a, b, nowMs));
  }
  if (sortBy === "rated") {
    return list.sort((a, b) => {
      const ar = getBestStoreRating(a.slug)?.rating ?? 0;
      const br = getBestStoreRating(b.slug)?.rating ?? 0;
      return br - ar || a.name.localeCompare(b.name);
    });
  }
  if (sortBy === "4k-first") {
    return list.sort((a, b) => {
      const aScore =
        (canRenderFree4K(a.freeExportMax, a.supports4k) ? 2 : 0) + (a.supports4k ? 1 : 0);
      const bScore =
        (canRenderFree4K(b.freeExportMax, b.supports4k) ? 2 : 0) + (b.supports4k ? 1 : 0);
      return bScore - aScore || a.name.localeCompare(b.name);
    });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

// Match complete specifications only, so names such as Freehand and InVideo AI
// stay searchable. Check "watermark-free" before the standalone "free" term.
const SEARCH_SPECS: [ToggleKey, RegExp][] = [
  [
    "noWatermark",
    /\b(?:(?:no|without)(?: a)?[ -]watermarks?|watermark[ -]free)\b/gi,
  ],
  ["freeOnly", /\bfree(?: plan)?\b/gi],
  ["export4k", /\b4k(?: exports?)?\b/gi],
  ["noAccount", /\bno[ -](?:sign[ -]?up|account)\b/gi],
  ["captionsOnly", /\bauto[ -]captions?\b/gi],
  ["beginnerOnly", /\bbeginner[ -]friendly\b/gi],
  ["aiOnly", /\bai editing\b/gi],
];

export function resolveDirectoryFilters(filters: DirectoryFilterState) {
  if (!filters.query) return filters;
  const resolved = { ...filters };
  const text = filters.query.replace(/\s+/g, " ");
  let query = text;
  for (const [key, pattern] of SEARCH_SPECS) {
    query = query.replace(pattern, () => {
      resolved[key] = true;
      return " ";
    });
  }
  resolved.query = query === text ? text : query.replace(/[\s,]+/g, " ").trim();
  return resolved;
}

export function filterDirectory(
  sortedList: DirectoryEditor[],
  filters: DirectoryFilterState,
  searchIndex: Map<string, string>,
) {
  const {
    query,
    platform,
    freeOnly,
    noWatermark,
    export4k,
    noAccount,
    browserOnly,
    aiOnly,
    captionsOnly,
    beginnerOnly,
  } = resolveDirectoryFilters(filters);
  const q = query.trim().toLowerCase();

  return sortedList.filter((ed) => {
    if (q) {
      const haystack = searchIndex.get(ed.slug) ?? "";
      if (!haystack.includes(q)) return false;
    }
    if (platform && !ed.platforms.includes(platform as Platform)) return false;
    if (freeOnly && (!ed.hasFreePlan || ed.freeExportMax === "Credit packs")) return false;
    if (freeOnly && platform && ed.freePlatforms && !ed.freePlatforms.includes(platform as Platform)) return false;
    if (noWatermark && !hasCleanExport(ed.watermark, platform)) return false;
    if (export4k && !canRenderFree4K(ed.freeExportMax, ed.supports4k) && !ed.supports4k) return false;
    if (export4k && freeOnly && !canRenderFree4K(ed.freeExportMax, ed.supports4k)) return false;
    if (noAccount && ed.accountRequired !== "No") return false;
    if (browserOnly && !ed.browserSupported) return false;
    if (aiOnly && !ed.aiEditing) return false;
    if (captionsOnly && !ed.autoCaptions) return false;
    if (beginnerOnly && !ed.beginnerFriendly) return false;
    return true;
  });
}

export function filterCategory(
  editors: DirectoryEditor[],
  filters: DirectoryFilterState,
) {
  const { activeCategory, export4k, platform } = resolveDirectoryFilters(filters);
  const categoryObj =
    DIRECTORY_CATEGORIES.find((c) => c.id === activeCategory) ??
    DIRECTORY_CATEGORIES[0];

  return editors.filter((ed) => {
    if (!categoryObj.match(ed, platform)) return false;
    if (
      export4k &&
      activeCategory === "free-clean" &&
      !canRenderFree4K(ed.freeExportMax, ed.supports4k)
    ) {
      return false;
    }
    return true;
  });
}

type ToggleKey = {
  [K in keyof DirectoryFilterState]: DirectoryFilterState[K] extends boolean
    ? K
    : never;
}[keyof DirectoryFilterState];

export const FILTER_PILLS: {
  field: ToggleKey;
  label: string;
  category?: DirectoryFilterState["activeCategory"];
}[] = [
  { field: "freeOnly", label: "Free plan", category: "free-clean" },
  { field: "noWatermark", label: "No watermark", category: "free-clean" },
  { field: "export4k", label: "4K support" },
  { field: "noAccount", label: "No signup" },
  { field: "browserOnly", label: "Browser / Online", category: "online" },
  { field: "aiOnly", label: "AI editing", category: "ai" },
  { field: "captionsOnly", label: "Auto captions" },
  { field: "beginnerOnly", label: "Beginner friendly", category: "beginners" },
];

export function toggleFilter(
  prev: DirectoryFilterState,
  pill: (typeof FILTER_PILLS)[number],
): DirectoryFilterState {
  const { field, category } = pill;
  if (prev.activeCategory !== category)
    return { ...prev, [field]: !prev[field] };
  // The free-clean category implies both filters. Removing one keeps the other.
  if (category === "free-clean") {
    return {
      ...prev,
      activeCategory: "all",
      freeOnly: field !== "freeOnly",
      noWatermark: field !== "noWatermark",
    };
  }
  return { ...prev, activeCategory: "all", [field]: false };
}
