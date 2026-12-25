"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, X } from "lucide-react";

const MAX_COMPARE = 3;

const LazyCompareDialog = dynamic(
  () => import("./compare-dialog").then((mod) => mod.CompareDialog),
  { ssr: false },
);

interface CompareContextValue {
  selectedSlugs: string[];
  isSelected: (slug: string) => boolean;
  toggleSlug: (slug: string) => void;
  setSlugs: (slugs: string[]) => void;
  removeSlug: (slug: string) => void;
  clearAll: () => void;
  openModal: () => void;
  closeModal: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({
  children,
  editorNames,
}: {
  children: ReactNode;
  editorNames: Record<string, string>;
}) {
  const pathname = usePathname();
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [dialogRequested, setDialogRequested] = useState(false);

  const isCompareHub = /^\/compare\/?$/.test(pathname ?? "");

  const toggleSlug = useCallback((slug: string) => {
    setDialogRequested(true);
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= MAX_COMPARE) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  }, []);

  const setSlugs = useCallback((slugs: string[]) => {
    const unique = Array.from(new Set(slugs.filter(Boolean))).slice(
      0,
      MAX_COMPARE,
    );
    if (unique.length > 0) {
      setDialogRequested(true);
    }
    setSelectedSlugs(unique);
  }, []);

  const removeSlug = useCallback((slug: string) => {
    setSelectedSlugs((prev) => prev.filter((item) => item !== slug));
  }, []);

  const clearAll = useCallback(() => {
    setSelectedSlugs([]);
    setIsOpen(false);
  }, []);

  const openModal = useCallback(() => {
    setDialogRequested(true);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const isSelected = useCallback(
    (slug: string) => selectedSlugs.includes(slug),
    [selectedSlugs],
  );

  const value = useMemo(
    () => ({
      selectedSlugs,
      isSelected,
      toggleSlug,
      setSlugs,
      removeSlug,
      clearAll,
      openModal,
      closeModal,
    }),
    [
      selectedSlugs,
      isSelected,
      toggleSlug,
      setSlugs,
      removeSlug,
      clearAll,
      openModal,
      closeModal,
    ],
  );

  return (
    <CompareContext.Provider value={value}>
      {children}
      {!isOpen && !isCompareHub && selectedSlugs.length > 0 && (
        <CompareFloatingBar
          selectedSlugs={selectedSlugs}
          editorNames={editorNames}
          onRemove={removeSlug}
          onClear={clearAll}
          onOpen={openModal}
        />
      )}
      {dialogRequested && (
        <LazyCompareDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          selectedSlugs={selectedSlugs}
          onToggle={toggleSlug}
          onClear={clearAll}
        />
      )}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used within CompareProvider");
  }
  return ctx;
}

function CompareFloatingBar({
  selectedSlugs,
  editorNames,
  onRemove,
  onClear,
  onOpen,
}: {
  selectedSlugs: string[];
  editorNames: Record<string, string>;
  onRemove: (slug: string) => void;
  onClear: () => void;
  onOpen: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-4 z-40 px-4 pointer-events-none">
      <div className="pointer-events-auto mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border bg-elevated/95 px-4 py-3 shadow-lg backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <ArrowLeftRight size={14} className="text-primary" />
            Compare ({selectedSlugs.length}/{MAX_COMPARE})
          </span>
          {selectedSlugs.map((slug) => {
            const name = editorNames[slug] ?? slug;
            return (
              <span
                key={slug}
                className="inline-flex items-center gap-1.5 rounded-full border bg-subtle px-2.5 py-1 text-xs font-medium"
              >
                {name}
                <button
                  type="button"
                  onClick={() => onRemove(slug)}
                  aria-label={`Remove ${name} from comparison`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X size={12} />
                </button>
              </span>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="btn-brand rounded-md px-3.5 py-1.5 text-xs font-semibold"
          >
            {selectedSlugs.length < 2 ? "Pick 1 more" : "Compare side by side"}
          </button>
        </div>
      </div>
    </div>
  );
}
