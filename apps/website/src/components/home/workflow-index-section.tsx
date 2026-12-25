import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CATEGORY_INDEX_GROUPS } from "@/data/seo-hubs";
import { localePath } from "@/lib/i18n";

export function WorkflowIndexSection({
  groups,
  totalToolsCount,
}: {
  groups: typeof CATEGORY_INDEX_GROUPS;
  totalToolsCount: number;
}) {
  return (
    <section className="space-y-6 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2>
          Browse by Workflow, Platform &amp; Comparison
        </h2>
        <Link
          href={localePath("/software")}
          className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary"
        >
          All {totalToolsCount} tools{" "}
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((group) => (
          <div key={group.title} className="space-y-3">
            <h3 className="text-foreground">
              {group.title}
            </h3>
            <ul className="space-y-2">
              {group.links.map((item) => (
                <li key={item.href + item.label}>
                  <Link
                    href={localePath(item.href)}
                    className="group inline-flex items-center gap-1.5 text-sm text-ink-2 transition-colors hover:text-primary"
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      size={12}
                      aria-hidden="true"
                      className="opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
