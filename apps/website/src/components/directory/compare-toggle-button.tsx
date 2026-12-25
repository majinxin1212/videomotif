"use client";

import { ArrowLeftRight, Check } from "lucide-react";
import { useCompare } from "./compare-context";

export function CompareToggleButton({ slug }: { slug: string }) {
  const { isSelected, toggleSlug } = useCompare();
  const active = isSelected(slug);

  return (
    <button
      type="button"
      onClick={() => toggleSlug(slug)}
      className={`inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors ${
        active
          ? "border-primary bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
          : "bg-elevated text-foreground hover:bg-subtle"
      }`}
    >
      {active ? <Check size={15} /> : <ArrowLeftRight size={15} />}
      {active ? "Added to compare" : "Compare"}
    </button>
  );
}
