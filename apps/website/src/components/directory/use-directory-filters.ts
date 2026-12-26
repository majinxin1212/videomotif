import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { directoryHref, type DirectoryFilterState } from "./directory-query";

export type UpdateFilters = (
  changes: Partial<DirectoryFilterState>,
  debounce?: boolean,
) => void;

export function useDirectoryFilters(applied: DirectoryFilterState) {
  const router = useRouter();
  const [draft, setDraft] = useState<DirectoryFilterState | null>(null);
  const [pending, startTransition] = useTransition();
  const timer = useRef<number | undefined>(undefined);
  const filters = draft ?? applied;

  useEffect(() => {
    function restore() {
      window.clearTimeout(timer.current);
      setDraft(null);
    }
    window.addEventListener("popstate", restore);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  const updateFilters: UpdateFilters = (changes, debounce = false) => {
    const next = { ...filters, ...changes };
    window.clearTimeout(timer.current);
    setDraft(next);

    // Keep typing synchronous. Commit the URL and the new page of results together.
    function apply() {
      startTransition(() => {
        router.replace(directoryHref(next), { scroll: false });
        setDraft(null);
      });
    }
    if (debounce) {
      timer.current = window.setTimeout(apply, 250);
    } else {
      apply();
    }
  };
  return { filters, updateFilters, pending: pending || draft !== null };
}
