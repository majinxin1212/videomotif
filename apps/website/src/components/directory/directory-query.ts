import type { Platform } from "@/data/software";
import {
  DIRECTORY_CATEGORIES,
  type DirectoryCategoryId,
} from "./directory-categories";

export const PLATFORMS: Platform[] = [
  "Windows",
  "macOS",
  "Web",
  "Linux",
  "iOS",
  "Android",
  "iPadOS",
];

export type SortOption = "free-first" | "rated" | "4k-first" | "name-asc";

const SORT_OPTIONS: SortOption[] = [
  "free-first",
  "rated",
  "4k-first",
  "name-asc",
];

export interface DirectoryFilterState {
  query: string;
  platform: string;
  activeCategory: DirectoryCategoryId;
  freeOnly: boolean;
  noWatermark: boolean;
  export4k: boolean;
  noAccount: boolean;
  browserOnly: boolean;
  aiOnly: boolean;
  captionsOnly: boolean;
  beginnerOnly: boolean;
  sortBy: SortOption;
}

export const DEFAULT_FILTERS: DirectoryFilterState = {
  query: "",
  platform: "",
  activeCategory: "all",
  freeOnly: false,
  noWatermark: false,
  export4k: false,
  noAccount: false,
  browserOnly: false,
  aiOnly: false,
  captionsOnly: false,
  beginnerOnly: false,
  sortBy: "free-first",
};

function parseInitialCategory(param: string | null): DirectoryCategoryId {
  if (!param) return "all";
  if (param === "free") return "free-clean";
  const valid = DIRECTORY_CATEGORIES.some((c) => c.id === param);
  return valid ? (param as DirectoryCategoryId) : "all";
}

export function parseFiltersFromSearchParams(
  params: Pick<URLSearchParams, "get">,
): DirectoryFilterState {
  const rawPlatform = params.get("platform") ?? "";
  const validPlatform = PLATFORMS.includes(rawPlatform as Platform)
    ? rawPlatform
    : "";
  const rawSort = params.get("sort");
  const sortBy = SORT_OPTIONS.includes(rawSort as SortOption)
    ? (rawSort as SortOption)
    : "free-first";

  return {
    query: params.get("q") ?? "",
    platform: validPlatform,
    activeCategory: parseInitialCategory(params.get("category")),
    freeOnly: params.get("free") === "1",
    noWatermark: params.get("noWatermark") === "1",
    export4k: params.get("res") === "4k",
    noAccount: params.get("noAccount") === "1",
    browserOnly: params.get("browser") === "1",
    aiOnly: params.get("ai") === "1",
    captionsOnly: params.get("captions") === "1",
    beginnerOnly: params.get("beginner") === "1",
    sortBy,
  };
}

export function serializeFiltersToQuery(state: DirectoryFilterState): string {
  const params = new URLSearchParams();
  if (state.activeCategory !== "all") {
    params.set("category", state.activeCategory);
  }
  if (state.query.trim()) params.set("q", state.query);
  if (state.platform) params.set("platform", state.platform);
  if (state.freeOnly) params.set("free", "1");
  if (state.noWatermark) params.set("noWatermark", "1");
  if (state.export4k) params.set("res", "4k");
  if (state.noAccount) params.set("noAccount", "1");
  if (state.browserOnly) params.set("browser", "1");
  if (state.aiOnly) params.set("ai", "1");
  if (state.captionsOnly) params.set("captions", "1");
  if (state.beginnerOnly) params.set("beginner", "1");
  if (state.sortBy !== "free-first") params.set("sort", state.sortBy);
  return params.toString();
}

export const DIRECTORY_PAGE_SIZE = 24;

export function readDirectoryQuery(
  params: Record<string, string | string[] | undefined>,
) {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? null;
  };
  const rawPage = get("page") ?? "";
  const page = Number(rawPage);
  return {
    filters: parseFiltersFromSearchParams({ get }),
    page: /^[1-9]\d*$/.test(rawPage) && Number.isSafeInteger(page) ? page : 1,
  };
}

export function directoryHref(filters: DirectoryFilterState, page = 1) {
  const query = new URLSearchParams(serializeFiltersToQuery(filters));
  if (page > 1) query.set("page", String(page));
  return query.size ? "/software?" + query : "/software";
}
