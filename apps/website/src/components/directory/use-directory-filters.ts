import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  parseFiltersFromSearchParams,
  serializeFiltersToQuery,
  type DirectoryFilterState,
} from "./directory-query";

const QUERY_URL_DEBOUNCE_MS = 200;

export type UpdateFilters = (
  updater:
    | Partial<DirectoryFilterState>
    | ((prev: DirectoryFilterState) => DirectoryFilterState),
) => void;

export function useDirectoryFilters() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const lastSyncedQueryRef = useRef(searchParamsString);

  const [filters, setFilters] = useState<DirectoryFilterState>(() =>
    parseFiltersFromSearchParams(searchParams),
  );
  const [page, setPage] = useState(1);
  const prevQueryRef = useRef(filters.query);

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

  const updateFilters: UpdateFilters = (updater) => {
    setFilters((prev) =>
      typeof updater === "function" ? updater(prev) : { ...prev, ...updater },
    );
    setPage(1);
  };

  return { filters, updateFilters, page, setPage };
}
