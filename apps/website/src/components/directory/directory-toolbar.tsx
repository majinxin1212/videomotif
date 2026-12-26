import { Check, RotateCcw, Search } from "lucide-react";
import {
  FILTER_PILLS,
  resolveDirectoryFilters,
  toggleFilter,
} from "./directory-filters";
import {
  DEFAULT_FILTERS,
  PLATFORMS,
  type DirectoryFilterState,
  type SortOption,
} from "./directory-query";
import type { UpdateFilters } from "./use-directory-filters";

export function DirectoryToolbar({
  filters,
  updateFilters,
}: {
  filters: DirectoryFilterState;
  updateFilters: UpdateFilters;
}) {
  const { query, platform, activeCategory, sortBy } = filters;
  const resolved = resolveDirectoryFilters(filters);
  const activeCount = [
    resolved.query.trim(),
    platform,
    activeCategory !== "all",
    ...FILTER_PILLS.map(({ field }) => resolved[field]),
  ].filter(Boolean).length;

  return (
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
              updateFilters({ query: e.target.value }, true);
            }}
            placeholder="Search editors (e.g. CapCut, OBS, AI)..."
            aria-label="Filter video editors by name or specs"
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
          onClick={() => updateFilters(DEFAULT_FILTERS)}
          disabled={activeCount === 0 && sortBy === "free-first"}
          className="inline-flex h-9.5 items-center justify-center gap-1 rounded-lg px-3 text-xs font-semibold text-ink-2 transition-colors hover:text-link disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw size={13} />
          Reset{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {FILTER_PILLS.map((pill) => {
          const active =
            resolved[pill.field] || activeCategory === pill.category;
          const isAi = pill.field === "aiOnly";
          const pillClasses = active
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
              onClick={() => updateFilters(toggleFilter(resolved, pill))}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${pillClasses}`}
            >
              {/* Keep a stable DOM node for the check icon (toggle via class only)
                      so React never has to insertBefore a text node on toggle. */}
              <Check
                size={12}
                aria-hidden="true"
                className={active ? "shrink-0" : "hidden"}
              />
              <span>{pill.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
