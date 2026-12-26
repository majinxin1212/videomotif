import {
  toSoftwareCardData,
  type DirectoryEditor,
} from "@/data/software-summary";
import {
  DIRECTORY_CATEGORIES,
  type DirectoryCategoryId,
} from "./directory-categories";
import {
  buildSearchIndex,
  filterCategory,
  filterDirectory,
  sortDirectory,
} from "./directory-filters";
import {
  DIRECTORY_PAGE_SIZE,
  type DirectoryFilterState,
} from "./directory-query";

// Apply the same criteria to built-in and approved listings before slicing.
// Only the current page and category totals cross the client boundary.
export function directoryPage(
  editors: DirectoryEditor[],
  filters: DirectoryFilterState,
  page: number,
  nowMs: number,
) {
  const matches = filterDirectory(editors, filters, buildSearchIndex(editors));
  const categoryCounts = {} as Record<DirectoryCategoryId, number>;
  for (const { id } of DIRECTORY_CATEGORIES) {
    categoryCounts[id] = filterCategory(matches, {
      ...filters,
      activeCategory: id,
    }).length;
  }
  const sorted = sortDirectory(
    filterCategory(matches, filters),
    filters.sortBy,
    nowMs,
  );
  const offset = (page - 1) * DIRECTORY_PAGE_SIZE;
  return {
    filters,
    page,
    nowMs,
    categoryCounts,
    total: editors.length,
    matched: sorted.length,
    items: sorted
      .slice(offset, offset + DIRECTORY_PAGE_SIZE)
      .map(toSoftwareCardData),
  };
}

export type DirectoryPage = ReturnType<typeof directoryPage>;
