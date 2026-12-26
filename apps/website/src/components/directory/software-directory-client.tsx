"use client";

import { useMemo, useRef } from "react";
import type { DirectoryEditor } from "@/data/software-summary";
import { useFeaturedReferenceTime } from "@/lib/use-featured-time";
import { DirectoryCategorySidebar } from "./directory-category-sidebar";
import {
  buildSearchIndex,
  filterCategory,
  filterDirectory,
  sortDirectory,
} from "./directory-filters";
import { DirectoryResults } from "./directory-results";
import { DirectoryToolbar } from "./directory-toolbar";
import { useDirectoryFilters } from "./use-directory-filters";

export function SoftwareDirectoryClient({
  editors,
}: {
  editors: DirectoryEditor[];
}) {
  const nowMs = useFeaturedReferenceTime();
  const containerRef = useRef<HTMLDivElement>(null);
  const { filters, updateFilters, page, setPage } = useDirectoryFilters();
  const searchIndex = useMemo(() => buildSearchIndex(editors), [editors]);
  const sortedList = useMemo(
    () => sortDirectory(editors, filters.sortBy, nowMs),
    [editors, filters.sortBy, nowMs],
  );
  // Sidebar counts apply every filter except the active category.
  const matching = useMemo(
    () => filterDirectory(sortedList, filters, searchIndex),
    [sortedList, filters, searchIndex],
  );
  const filtered = useMemo(
    () => filterCategory(matching, filters),
    [matching, filters],
  );

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    containerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div
      ref={containerRef}
      className="scroll-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
    >
      <div className="min-w-0 lg:col-span-3 lg:sticky lg:top-20">
        <DirectoryCategorySidebar
          editors={matching}
          activeCategory={filters.activeCategory}
          onSelectCategory={(id) => updateFilters({ activeCategory: id })}
        />
      </div>
      <div className="min-w-0 space-y-4 lg:col-span-9">
        <DirectoryToolbar filters={filters} updateFilters={updateFilters} />
        <DirectoryResults
          filtered={filtered}
          total={editors.length}
          page={page}
          onPageChange={handlePageChange}
          nowMs={nowMs}
          filters={filters}
          updateFilters={updateFilters}
        />
      </div>
    </div>
  );
}
