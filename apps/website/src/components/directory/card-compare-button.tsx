"use client";

import { CheckCircle2, PlusCircle } from "lucide-react";
import { useCompare } from "./compare-context";

export function CardCompareButton({
  slug,
  compact = false,
}: {
  slug: string;
  compact?: boolean;
}) {
  const { isSelected, toggleSlug } = useCompare();
  const comparing = isSelected(slug);
  const iconSize = compact ? 14 : 15;

  return (
    <button
      type="button"
      onClick={() => toggleSlug(slug)}
      aria-pressed={comparing}
      className={`inline-flex items-center ${
        compact ? "gap-1" : "gap-1.5"
      } text-xs font-semibold transition-colors ${
        comparing ? "text-link" : "text-ink-2 hover:text-link"
      }`}
    >
      {comparing ? (
        <CheckCircle2 size={iconSize} className="shrink-0" />
      ) : (
        <PlusCircle size={iconSize} className="shrink-0" />
      )}
      <span>{comparing ? "Comparing" : "Compare"}</span>
    </button>
  );
}
