import type { DirectoryEditor } from "@/data/software-summary";
import { isEditorFeatured } from "@/data/featured";
import { DEFAULT_FILTERS, type DirectoryFilterState } from "./directory-query";
import type { UpdateFilters } from "./use-directory-filters";
import {
  DIRECTORY_PAGE_SIZE,
  DirectoryPagination,
} from "./directory-pagination";
import { SoftwareCard } from "./software-card";

interface DirectoryResultsProps {
  filtered: DirectoryEditor[];
  total: number;
  filters: DirectoryFilterState;
  updateFilters: UpdateFilters;
  page: number;
  onPageChange: (page: number) => void;
  nowMs: number;
}

export function DirectoryResults({
  filtered,
  total,
  filters,
  updateFilters,
  page,
  onPageChange,
  nowMs,
}: DirectoryResultsProps) {
  const { freeOnly, browserOnly, activeCategory } = filters;
  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / DIRECTORY_PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * DIRECTORY_PAGE_SIZE;
  const paginated = filtered.slice(start, start + DIRECTORY_PAGE_SIZE);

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

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-[13px] text-ink-2">
          Showing{" "}
          <strong className="font-semibold text-foreground tabular-nums">
            {filtered.length}
          </strong>{" "}
          of <span className="tabular-nums">{total}</span> video editors
        </p>
        <p className="font-mono text-xs font-medium text-ink-2">
          Free trials never match &ldquo;Free plan&rdquo;.
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="space-y-4 rounded-xl border border-dashed border-input bg-elevated p-12 text-center shadow-sm">
          <h2>No editors match all selected filters</h2>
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
              onClick={() => updateFilters(DEFAULT_FILTERS)}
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
            onPageChange={onPageChange}
          />
        </>
      )}
    </>
  );
}
