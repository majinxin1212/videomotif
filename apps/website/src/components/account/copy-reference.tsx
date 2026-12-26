"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyReference({
  value,
  label = "Copy order number",
}: {
  value: string;
  label?: string;
}) {
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback("Copied");
    } catch {
      setFeedback("Select the text to copy.");
    }
  }
  return (
    <div className="flex items-center gap-1">
      <span
        title={value}
        className="min-w-0 select-all font-mono text-xs tracking-tight [overflow-wrap:anywhere] sm:text-[13px] sm:tracking-normal"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={copy}
        className="relative -my-3 grid size-10 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-subtle hover:text-link print:hidden"
        aria-label={label}
        title={label}
      >
        {feedback === "Copied" ? (
          <Check size={16} className="text-success-text" />
        ) : (
          <Copy size={16} />
        )}
        <span
          role="status"
          className="absolute bottom-full right-0 w-max rounded-md bg-foreground px-2 py-1 text-xs text-background empty:hidden"
        >
          {feedback}
        </span>
      </button>
    </div>
  );
}
