"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Check, RotateCcw, Search } from "lucide-react";
import { SOFTWARE_LIST, type Platform } from "@/data/software";
import {
  compareDefaultDirectoryOrder,
  isEditorFeatured,
} from "@/data/featured";
import { getBestStoreRating } from "@/data/market-ratings";
import { useFeaturedReferenceTime } from "@/lib/use-featured-time";
import {
  DIRECTORY_CATEGORIES,
  type DirectoryCategoryId,
} from "./directory-categories";
import { DirectoryCategorySidebar } from "./directory-category-sidebar";
import {
  DIRECTORY_PAGE_SIZE,
  DirectoryPagination,
} from "./directory-pagination";
import { SoftwareCard } from "./software-card";

const PLATFORMS: Platform[] = [
  "Windows",
  "macOS",
  "Web",
  "Linux",
  "iOS",
  "Android",
  "iPadOS",
];

type SortOption = "free-first" | "rated" | "4k-first" | "name-asc";

const SORT_OPTIONS: SortOption[] = [
  "free-first",
  "rated",
  "4k-first",
  "name-asc",
];

const QUERY_URL_DEBOUNCE_MS = 200;

const SEARCH_HAYSTACK_BY_SLUG = new Map<string, string>(
  SOFTWARE_LIST.map((ed) => [
    ed.slug,
    [ed.name, ...ed.aliases, ed.tagline, ed.bestFor, ...ed.platforms]
      .join(" ")
      .toLowerCase(),
  ]),
);

interface DirectoryFilterState {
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

const DEFAULT_FILTERS: DirectoryFilterState = {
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

function parseFiltersFromSearchParams(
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

function serializeFiltersToQuery(state: DirectoryFilterState): string {
  const params = new URLSearchParams();
  if (state.activeCategory !== "all") {
    params.set("category", state.activeCategory);
  }
  const trimmedQuery = state.query.trim();
  if (trimmedQuery) params.set("q", trimmedQuery);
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

export function SoftwareDirectoryClient() {
  const nowMs = useFeaturedReferenceTime();
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const lastSyncedQueryRef = useRef(searchParamsString);

  const [filters, setFilters] = useState<DirectoryFilterState>(() =>
    parseFiltersFromSearchParams(searchParams),
  );
  const [page, setPage] = useState(1);
  const prevQueryRef = useRef(filters.query);

  const {
    query,
    platform,
    activeCategory,
    freeOnly,
    noWatermark,
    export4k,
    noAccount,
    browserOnly,
    aiOnly,
    captionsOnly,
    beginnerOnly,
    sortBy,
  } = filters;

  // Sync inbound when URL searchParams change externally (e.g. header/footer links, browser back/forward)
  useEffect(() => {
    if (searchParamsString === lastSyncedQueryRef.current) return;
    lastSyncedQueryRef.current = searchParamsString;
    const parsed = parseFiltersFromSearchParams(
      new URLSearchParams(searchParamsString),
    );
    prevQueryRef.current = parsed.query;
    setFilters(parsed);
    setPage(1);
  }, [searchParamsString]);

  // Sync outbound when local filter state changes (debounce search query typing)
  useEffect(() => {
    const qs = serializeFiltersToQuery(filters);
    const queryChanged = filters.query !== prevQueryRef.current;
    prevQueryRef.current = filters.query;

    if (qs === lastSyncedQueryRef.current) return;

    const syncUrl = () => {
      lastSyncedQueryRef.current = qs;
      const nextUrl = qs ? `${pathname}?${qs}` : pathname;
      window.history.replaceState(null, "", nextUrl);
    };

    if (queryChanged) {
      const timer = window.setTimeout(syncUrl, QUERY_URL_DEBOUNCE_MS);
      return () => window.clearTimeout(timer);
    }

    syncUrl();
  }, [filters, pathname]);

  function updateFilters(
    updater:
      | Partial<DirectoryFilterState>
      | ((prev: DirectoryFilterState) => DirectoryFilterState),
  ) {
    setFilters((prev) =>
      typeof updater === "function" ? updater(prev) : { ...prev, ...updater },
    );
    setPage(1);
  }

  const sortedList = useMemo(() => {
    const list = [...SOFTWARE_LIST];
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
        const aScore = (a.freeExportMax === "4K" ? 2 : 0) + (a.supports4k ? 1 : 0);
        const bScore = (b.freeExportMax === "4K" ? 2 : 0) + (b.supports4k ? 1 : 0);
        return bScore - aScore || a.name.localeCompare(b.name);
      });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [sortBy, nowMs]);

  const editorsMatchingOtherFilters = useMemo(() => {
    const q = query.trim().toLowerCase();

    return sortedList.filter((ed) => {
      if (q) {
        const haystack = SEARCH_HAYSTACK_BY_SLUG.get(ed.slug) ?? "";
        if (!haystack.includes(q)) return false;
      }
      if (platform && !ed.platforms.includes(platform as Platform)) return false;
      if (freeOnly && !ed.hasFreePlan) return false;
      if (noWatermark && ed.watermark !== "None") return false;
      if (export4k && ed.freeExportMax !== "4K" && !ed.supports4k) return false;
      if (export4k && freeOnly && ed.freeExportMax !== "4K") return false;
      if (noAccount && ed.accountRequired !== "No") return false;
      if (browserOnly && !ed.browserSupported) return false;
      if (aiOnly && !ed.aiEditing) return false;
      if (captionsOnly && !ed.autoCaptions) return false;
      if (beginnerOnly && !ed.beginnerFriendly) return false;
      return true;
    });
  }, [
    sortedList,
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
  ]);

  const filtered = useMemo(() => {
    const categoryObj =
      DIRECTORY_CATEGORIES.find((c) => c.id === activeCategory) ??
      DIRECTORY_CATEGORIES[0];

    return editorsMatchingOtherFilters.filter((ed) => {
      if (!categoryObj.match(ed)) return false;
      if (
        export4k &&
        activeCategory === "free-clean" &&
        ed.freeExportMax !== "4K"
      ) {
        return false;
      }
      return true;
    });
  }, [editorsMatchingOtherFilters, activeCategory, export4k]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / DIRECTORY_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * DIRECTORY_PAGE_SIZE;
    return filtered.slice(start, start + DIRECTORY_PAGE_SIZE);
  }, [filtered, currentPage]);

  const activeCount = [
    query.trim(),
    platform,
    activeCategory !== "all" ? activeCategory : "",
    freeOnly,
    noWatermark,
    export4k,
    noAccount,
    browserOnly,
    aiOnly,
    captionsOnly,
    beginnerOnly,
  ].filter(Boolean).length;

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetAll() {
    updateFilters(DEFAULT_FILTERS);
  }

  function relaxKeepFree() {
    updateFilters((prev) => ({
      ...prev,
      query: "",
      activeCategory: "all",
      export4k: false,
      noAccount: false,
      browserOnly: false,
      aiOnly: false,
      captionsOnly: false,
      beginnerOnly: false,
      platform: prev.freeOnly ? prev.platform : "",
      noWatermark: prev.freeOnly ? prev.noWatermark : false,
    }));
  }

  const togglePills: {
    label: string;
    active: boolean;
    accent?: "ai";
    onClick: () => void;
  }[] = [
    {
      label: "Free plan",
      active: freeOnly || activeCategory === "free-clean",
      onClick: () => {
        updateFilters((prev) => {
          if (prev.activeCategory === "free-clean") {
            return {
              ...prev,
              activeCategory: "all",
              freeOnly: false,
              noWatermark: true,
            };
          }
          return { ...prev, freeOnly: !prev.freeOnly };
        });
      },
    },
    {
      label: "No watermark",
      active: noWatermark || activeCategory === "free-clean",
      onClick: () => {
        updateFilters((prev) => {
          if (prev.activeCategory === "free-clean") {
            return {
              ...prev,
              activeCategory: "all",
              freeOnly: true,
              noWatermark: false,
            };
          }
          return { ...prev, noWatermark: !prev.noWatermark };
        });
      },
    },
    {
      label: "4K export",
      active: export4k,
      onClick: () => {
        updateFilters((prev) => ({ ...prev, export4k: !prev.export4k }));
      },
    },
    {
      label: "No signup",
      active: noAccount,
      onClick: () => {
        updateFilters((prev) => ({ ...prev, noAccount: !prev.noAccount }));
      },
    },
    {
      label: "Browser / Online",
      active: browserOnly || activeCategory === "online",
      onClick: () => {
        updateFilters((prev) => {
          if (prev.activeCategory === "online") {
            return { ...prev, activeCategory: "all", browserOnly: false };
          }
          return { ...prev, browserOnly: !prev.browserOnly };
        });
      },
    },
    {
      label: "AI editing",
      active: aiOnly || activeCategory === "ai",
      accent: "ai",
      onClick: () => {
        updateFilters((prev) => {
          if (prev.activeCategory === "ai") {
            return { ...prev, activeCategory: "all", aiOnly: false };
          }
          return { ...prev, aiOnly: !prev.aiOnly };
        });
      },
    },
    {
      label: "Auto captions",
      active: captionsOnly,
      onClick: () => {
        updateFilters((prev) => ({ ...prev, captionsOnly: !prev.captionsOnly }));
      },
    },
    {
      label: "Beginner friendly",
      active: beginnerOnly || activeCategory === "beginners",
      onClick: () => {
        updateFilters((prev) => {
          if (prev.activeCategory === "beginners") {
            return { ...prev, activeCategory: "all", beginnerOnly: false };
          }
          return { ...prev, beginnerOnly: !prev.beginnerOnly };
        });
      },
    },
  ];

  return (
    <div
      ref={containerRef}
      className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
    >
      {/* Left Sticky Category Menu */}
      <div className="lg:col-span-3 lg:sticky lg:top-20">
        <DirectoryCategorySidebar
          editors={editorsMatchingOtherFilters}
          activeCategory={activeCategory}
          onSelectCategory={(id) => {
            updateFilters({ activeCategory: id });
          }}
        />
      </div>

      {/* Right Main Column: Filter Bar + 3-Column White Card Grid */}
      <div className="min-w-0 space-y-4 lg:col-span-9">
        <div className="space-y-3 rounded-xl border border-border bg-elevated p-3.5 shadow-sm">
          <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-[200px] flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  updateFilters({ query: e.target.value });
                }}
                placeholder="Search editors (e.g. CapCut, OBS, AI)..."
                aria-label="Filter video editors by name"
                className="h-9.5 w-full rounded-lg border border-border bg-subtle pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground transition-colors focus:border-brand-500 focus:bg-elevated focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by operating system or platform"
              value={platform}
              onChange={(e) => {
                updateFilters({ platform: e.target.value });
              }}
              className="h-9.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground focus:border-brand-500 focus:outline-none"
            >
              <option value="">All platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort video software"
              value={sortBy}
              onChange={(e) => {
                updateFilters({ sortBy: e.target.value as SortOption });
              }}
              className="h-9.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-foreground focus:border-brand-500 focus:outline-none"
            >
              <option value="free-first">Sort: Free &amp; Clean</option>
              <option value="rated">Sort: Highest Rated</option>
              <option value="4k-first">Sort: 4K First</option>
              <option value="name-asc">Sort: Name A–Z</option>
            </select>

            <button
              type="button"
              onClick={resetAll}
              disabled={activeCount === 0 && sortBy === "free-first"}
              className="inline-flex h-9.5 items-center justify-center gap-1 rounded-lg px-3 text-xs font-semibold text-ink-2 transition-colors hover:text-link disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw size={13} />
              Reset{activeCount > 0 ? ` (${activeCount})` : ""}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {togglePills.map((pill) => {
              const isAi = pill.accent === "ai";
              const pillClasses = pill.active
                ? isAi
                  ? "border-ai bg-ai/15 text-ai-soft-fg"
                  : "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                : isAi
                  ? "border-ai/25 bg-ai-soft-bg text-foreground hover:border-ai"
                  : "border-border bg-subtle text-ink-2 hover:border-brand-500 hover:text-link";

              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={pill.onClick}
                  aria-pressed={pill.active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${pillClasses}`}
                >
                  {/* Keep a stable DOM node for the check icon (toggle via class only)
                      so React never has to insertBefore a text node on toggle. */}
                  <Check
                    size={12}
                    aria-hidden="true"
                    className={pill.active ? "shrink-0" : "hidden"}
                  />
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-[13px] text-ink-2">
            Showing{" "}
            <strong className="font-semibold text-foreground tabular-nums">
              {filtered.length}
            </strong>{" "}
            of <span className="tabular-nums">{SOFTWARE_LIST.length}</span> video
            editors
          </p>
          <p className="font-mono text-xs font-medium text-ink-2">
            Free trials never match &ldquo;Free plan&rdquo;.
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="space-y-4 rounded-xl border border-dashed border-input bg-elevated p-12 text-center shadow-sm">
            <h2>
              No editors match all selected filters
            </h2>
            <p className="mx-auto max-w-md text-sm text-ink-2">
              {freeOnly
                ? "Try relaxing secondary filters like 4K export, browser-only, or no-signup while keeping your Free plan requirement."
                : "Try clearing one or two filters to broaden your matches."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {freeOnly && (
                <button
                  type="button"
                  onClick={relaxKeepFree}
                  className="btn-brand rounded-lg px-4 py-2 text-xs font-semibold"
                >
                  Relax extra filters (keep Free plan)
                </button>
              )}
              <button
                type="button"
                onClick={resetAll}
                className="rounded-lg border border-border bg-elevated px-4 py-2 text-xs font-semibold hover:bg-secondary-active"
              >
                Reset all filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
              {paginated.map((ed) => (
                <SoftwareCard
                  key={ed.slug}
                  editor={ed}
                  isFeatured={isEditorFeatured(ed, nowMs)}
                  showWebLaunch={browserOnly || activeCategory === "online"}
                />
              ))}
            </div>

            <DirectoryPagination
              currentPage={currentPage}
              totalItems={filtered.length}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}
