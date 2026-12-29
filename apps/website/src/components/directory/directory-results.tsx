import { isEditorFeatured } from "@/data/featured";
import { DEFAULT_FILTERS } from "./directory-query";
import type { UpdateFilters } from "./use-directory-filters";
import type { DirectoryPage } from "./directory-page";
import { resolveDirectoryFilters } from "./directory-filters";
import { DirectoryPagination } from "./directory-pagination";
import { SoftwareCard } from "./software-card";

export function DirectoryResults({
  results,
  updateFilters,
}: {
  results: DirectoryPage;
  updateFilters: UpdateFilters;
}) {
  const { items, matched, total, page, nowMs, filters } = results;
  const resolved = resolveDirectoryFilters(filters);
  const { freeOnly, browserOnly, activeCategory } = resolved;

  function relaxKeepFree() {
    updateFilters({
      ...DEFAULT_FILTERS,
      freeOnly: true,
      noWatermark: resolved.noWatermark,
      platform: resolved.platform,
      sortBy: resolved.sortBy,
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p aria-live="polite" className="text-[13px] text-ink-2">
          Showing{" "}
          <strong className="font-semibold text-foreground tabular-nums">
            {matched}
          </strong>{" "}
          of <span className="tabular-nums">{total}</span> video editors
        </p>
        <p className="font-mono text-xs font-medium text-ink-2">
          Free trials never match &ldquo;Free plan&rdquo;.
        </p>
      </div>

      {matched === 0 ? (
        <div className="space-y-4 rounded-xl border border-dashed border-input bg-elevated p-12 text-center shadow-sm">
          <h2>No editors match all selected filters</h2>
          <p className="mx-auto max-w-md text-sm text-ink-2">
            {freeOnly
              ? "Try relaxing secondary filters like 4K support, browser-only, or no-signup while keeping your Free plan requirement."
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
            {items.map((ed) => (
              <SoftwareCard
                key={ed.slug}
                editor={ed}
                isFeatured={isEditorFeatured(ed, nowMs)}
                showWebLaunch={browserOnly || activeCategory === "online"}
              />
            ))}
          </div>

          <DirectoryPagination
            currentPage={page}
            totalItems={matched}
            filters={filters}
          />
        </>
      )}
    </>
  );
}
