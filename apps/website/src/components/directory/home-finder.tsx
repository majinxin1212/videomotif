import Form from "next/form";
import { ArrowRight, Search } from "lucide-react";
import { localePath } from "@/lib/i18n";

export function HomeFinder() {
  return (
    <Form
      action={localePath("/software")}
      className="mx-auto w-full max-w-2xl"
    >
      <div className="flex items-center gap-2 rounded-3xl border border-input bg-elevated p-1.5 shadow-[0_8px_30px_rgb(16,18,23,0.06)] transition-all focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 dark:shadow-none">
        <Search
          size={19}
          className="pointer-events-none ml-3.5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          placeholder="Search editors, screen recorders, or specs (e.g. free 4K, CapCut, OBS)..."
          aria-label="Search video editing software"
          className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          type="submit"
          className="btn-brand inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl px-6 py-2.5 text-sm font-semibold"
        >
          <span>Search</span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </Form>
  );
}
