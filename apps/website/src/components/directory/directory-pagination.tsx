import Link from "next/link";
import {
  DIRECTORY_PAGE_SIZE,
  directoryHref,
  type DirectoryFilterState,
} from "./directory-query";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DirectoryPaginationProps {
  currentPage: number;
  totalItems: number;
  filters: DirectoryFilterState;
}

export function DirectoryPagination({
  currentPage,
  totalItems,
  filters,
}: DirectoryPaginationProps) {
  if (totalItems === 0) return null;

  const pageSize = DIRECTORY_PAGE_SIZE;
  const href = (page: number) =>
    directoryHref(filters, page) + "#directory-results";
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);

  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (safePage > 3) pages.push("ellipsis");
    for (
      let i = Math.max(2, safePage - 1);
      i <= Math.min(totalPages - 1, safePage + 1);
      i++
    ) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
  }

  return (
    <nav
      aria-label="Directory pagination"
      className="flex flex-col items-center justify-between gap-3 pt-5 sm:flex-row"
    >
      <p className="font-mono text-xs text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {start}–{end}
        </span>{" "}
        of <span className="font-semibold text-foreground">{totalItems}</span>{" "}
        tools
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {safePage > 1 && (
            <Link
              href={href(safePage - 1)}
              prefetch={false}
              aria-label="Previous page"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-border/80 bg-elevated px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-subtle"
            >
              <ChevronLeft size={14} />
              <span className="hidden sm:inline">Prev</span>
            </Link>
          )}

          {pages.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 font-mono text-xs text-muted-foreground"
              >
                …
              </span>
            ) : (
              <Link
                key={item}
                href={href(item)}
                prefetch={false}
                aria-current={item === safePage ? "page" : undefined}
                className={`grid h-9 min-w-9 place-items-center rounded-xl border px-2.5 font-mono text-xs font-semibold transition-colors ${
                  item === safePage
                    ? "border-foreground bg-foreground text-background shadow-2xs"
                    : "border-border/80 bg-elevated text-ink-2 hover:bg-subtle hover:text-foreground"
                }`}
              >
                {item}
              </Link>
            ),
          )}

          {safePage < totalPages && (
            <Link
              href={href(safePage + 1)}
              prefetch={false}
              aria-label="Next page"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-border/80 bg-elevated px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-subtle"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={14} />
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
