"use client";

import { DirectoryCategorySidebar } from "./directory-category-sidebar";
import type { DirectoryPage } from "./directory-page";
import { DirectoryResults } from "./directory-results";
import { DirectoryToolbar } from "./directory-toolbar";
import { useDirectoryFilters } from "./use-directory-filters";

export function SoftwareDirectoryClient({
  results,
}: {
  results: DirectoryPage;
}) {
  const { filters, updateFilters, pending } = useDirectoryFilters(
    results.filters,
  );
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-3 lg:sticky lg:top-20">
        <DirectoryCategorySidebar
          categoryCounts={results.categoryCounts}
          activeCategory={filters.activeCategory}
          onSelectCategory={(id) => updateFilters({ activeCategory: id })}
        />
      </div>
      <div className="min-w-0 space-y-4 lg:col-span-9">
        <DirectoryToolbar filters={filters} updateFilters={updateFilters} />
        <div
          id="directory-results"
          aria-busy={pending}
          inert={pending}
          className="scroll-mt-20 space-y-4 aria-busy:opacity-60"
        >
          <DirectoryResults results={results} updateFilters={updateFilters} />
        </div>
      </div>
    </div>
  );
}
