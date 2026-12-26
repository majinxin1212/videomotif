import { requestTime } from "@/lib/request-time";
import Link from "next/link";
import {
  SoftwareMonogram,
  FeaturedBadge,
} from "@/components/directory/software-card";
import { toolWebsite } from "@/lib/submissions/presentation";
import { toListingCard, type Listing } from "@/lib/submissions/publication";
import { isEditorFeatured } from "@/data/featured";

export function PublishedProfile({ row }: { row: Listing }) {
  const card = toListingCard(row);
  const pricing = toolWebsite(row.pricing_url ?? "");
  return (
    <main className="min-h-[70vh] bg-subtle px-4 py-12">
      <div className="mx-auto max-w-3xl space-y-6 [overflow-wrap:anywhere]">
        <Link href="/software" className="text-sm font-medium text-link">
          ← Browse editors
        </Link>
        <article className="space-y-6 rounded-2xl border bg-elevated p-6 shadow-card sm:p-10">
          <div className="flex items-center gap-4">
            <SoftwareMonogram
              size="lg"
              monogram={card.monogram}
              accentColor={card.accentColor}
            />
            <div>
              {isEditorFeatured(card, requestTime()) && (
                <FeaturedBadge variant="inline" />
              )}
              <h1>{row.name}</h1>
            </div>
          </div>
          <p className="text-lg text-ink-2">{row.tagline}</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="btn-brand rounded-lg px-5 py-3 font-medium"
              href={row.official_url}
            >
              Visit website ↗
            </a>
            {pricing && (
              <a
                className="text-link"
                href={pricing.href}
                rel="noopener noreferrer nofollow"
                target="_blank"
              >
                Pricing ↗
              </a>
            )}
          </div>
          {row.description && (
            <p className="whitespace-pre-wrap leading-7">{row.description}</p>
          )}
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["Category", row.category],
              ["Platforms", row.platforms?.join(", ")],
              ["Pricing", row.pricing_model],
              ["Free export", row.free_export_max],
              ["Watermark", row.watermark],
              ["Account required", row.account_required],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label} className="border-t pt-3">
                    <dt className="text-ink-2">{label}</dt>
                    <dd className="mt-1 font-semibold">{value}</dd>
                  </div>
                ),
            )}
          </dl>
        </article>
      </div>
    </main>
  );
}
