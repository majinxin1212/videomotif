import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { localePath } from "@/lib/i18n";

export function FounderCtaBar() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-subtle/80 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          <Sparkles size={12} className="text-primary" aria-hidden="true" />
          For Video Software Founders
        </div>
        <p className="text-sm font-semibold text-foreground">
          List your software in our directory or sponsor a placement.{" "}
          <Link href={localePath("/pricing")} className="text-link hover:underline">
            Compare prices
          </Link>
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <Link
          href={localePath("/submit")}
          className="inline-flex h-9 items-center rounded-xl border bg-elevated px-4 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30"
        >
          Submit Tool
        </Link>
        <Link
          href={localePath("/advertise")}
          className="btn-brand inline-flex h-9 items-center gap-1 rounded-xl px-4 text-xs font-semibold"
        >
          Feature Your Tool <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
