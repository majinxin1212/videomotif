"use client";

import { useMemo } from "react";
import { ChevronRight } from "lucide-react";
import type { DirectoryEditor } from "@/data/software-summary";
import {
  DIRECTORY_CATEGORIES,
  type DirectoryCategoryId,
} from "./directory-categories";

interface DirectoryCategorySidebarProps {
  editors: DirectoryEditor[];
  activeCategory: DirectoryCategoryId;
  onSelectCategory: (id: DirectoryCategoryId) => void;
}

export function DirectoryCategorySidebar({
  editors,
  activeCategory,
  onSelectCategory,
}: DirectoryCategorySidebarProps) {
  const categoryCounts = useMemo(() => {
    const counts = {} as Record<DirectoryCategoryId, number>;
    for (const cat of DIRECTORY_CATEGORIES) {
      counts[cat.id] = 0;
    }
    for (const editor of editors) {
      for (const cat of DIRECTORY_CATEGORIES) {
        if (cat.match(editor)) {
          counts[cat.id] += 1;
        }
      }
    }
    return counts;
  }, [editors]);

  return (
    <>
      {/* Mobile / Tablet: Horizontal scrollable category pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 lg:hidden">
        {DIRECTORY_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          const count = categoryCounts[cat.id];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              aria-pressed={active}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-foreground bg-foreground text-background shadow-2xs"
                  : count === 0
                    ? "border-border/60 bg-elevated/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    : "border-border/80 bg-elevated text-ink-2 hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`font-mono text-[10px] ${
                  active ? "text-background/75" : "text-muted-foreground"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop: Sticky Left Category Menu (pinned below site header) */}
      <aside
        aria-label="Directory categories"
        className="hidden lg:block"
      >
        <div className="max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-border bg-elevated p-2.5 shadow-sm">
          <div className="mb-1 flex items-center justify-between px-2.5 pb-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.8px] text-ink-2">
              Categories
            </span>
            <span className="font-mono text-xs font-semibold text-ink-2 tabular-nums">
              {editors.length}
            </span>
          </div>

          <nav aria-label="Software categories" className="flex flex-col gap-0.5">
            {DIRECTORY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              const count = categoryCounts[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  aria-current={active ? "true" : undefined}
                  aria-pressed={active}
                  className={`group flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                    active
                      ? "bg-subtle font-semibold text-foreground"
                      : count === 0
                        ? "font-medium text-muted-foreground hover:bg-subtle/60 hover:text-foreground"
                        : "font-medium text-ink-2 hover:bg-subtle hover:text-foreground"
                  }`}
                >
                  <span className="truncate">{cat.label}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums">
                    <span
                      className={
                        active
                          ? "font-semibold text-brand-500"
                          : "text-muted-foreground"
                      }
                    >
                      {count}
                    </span>
                    <ChevronRight
                      size={15}
                      className={`transition-transform ${
                        active
                          ? "translate-x-0.5 text-brand-500"
                          : "text-muted-foreground/70 group-hover:translate-x-0.5 group-hover:text-muted-foreground"
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
