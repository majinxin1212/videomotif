import { freePlatformLabel, platformLabel, supportLabel } from "@/data/editor-limits";
import type { SoftwareEditor } from "@/data/software";
import Link from "next/link";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { formatRatingCount, getBestStoreRating } from "@/data/market-ratings";
import { localePath } from "@/lib/i18n";
import { ArrowUpRight, Star, ChevronRight } from "lucide-react";
import { mono, card, visit } from "./detail-styles";
import type { RelatedContent } from "./related-content";

export function SpecSheet({
  editor,
  links,
}: {
  editor: SoftwareEditor;
  links: RelatedContent["links"];
}) {
  const storeRating = getBestStoreRating(editor.slug);
  const outboundUrl = getOutboundUrl(editor.slug, editor.officialUrl);
  const outboundRel = getOutboundRel(editor.slug);
  const specs = [
    ["Pricing model", editor.pricingModel],
    editor.limitedFreeAccess
      ? ["Free access", "Limited account"]
      : ["Permanent free plan", freePlatformLabel(editor) ?? supportLabel(editor.hasFreePlan)],
    ["Free output", editor.freeExportMax],
    ["Watermark", editor.watermark],
    ["Account required", editor.accountRequired],
    ["Browser version", supportLabel(editor.browserSupported)],
    ["Beginner friendly", editor.beginnerFriendly ? "Yes" : "Moderate / Pro"],
  ];
  const unconfirmed = specs
    .filter(([, value]) => value === "Not verified")
    .map(([key]) => key.toLowerCase());
  if (editor.freeExportMax !== "Subtitle file" && editor.freeExportMax !== "Sync timeline") {
    if (editor.supports1080p === null && editor.supports4k !== true) unconfirmed.push("1080p support");
    if (editor.supports4k === null) unconfirmed.push(editor.freeExportMax === "Reported 4K" ? "official confirmation of reported 4K output" : "4K support");
  }
  if (editor.aiEditing === null) unconfirmed.push("AI editing");
  if (editor.autoCaptions === null) unconfirmed.push("auto captions");
  return (
    <aside className="space-y-4 lg:sticky lg:top-32 lg:col-span-4">
      <div className={`${card} space-y-4 p-5`}>
        <h2>At a Glance</h2>
        <dl>
          {specs.filter(([, value]) => value !== "Not verified").map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <dt className="text-ink-2">{key}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
          {storeRating && (
            <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <dt className="text-ink-2">
                {storeRating.store === "app-store"
                  ? "App Store"
                  : "Google Play"}{" "}
                rating
              </dt>
              <dd className="inline-flex items-center gap-1 font-semibold">
                <Star size={12} className="fill-amber-400 text-amber-400" />
                {storeRating.rating.toFixed(1)}/5{" "}
                {storeRating.ratingCount ? (
                  <span className="font-normal text-ink-muted">
                    ({formatRatingCount(storeRating.ratingCount)})
                  </span>
                ) : null}
              </dd>
            </div>
          )}
        </dl>
        {unconfirmed.length > 0 && (
          <details className="text-sm text-ink-muted">
            <summary className="cursor-pointer hover:text-link">Unconfirmed details ({unconfirmed.length})</summary>
            <ul className="mt-2 list-inside list-disc">
              {unconfirmed.map(key => <li key={key}>{key}</li>)}
            </ul>
          </details>
        )}
        <div className={`${mono} pt-1`}>
          <h3 className="text-ink-muted">Platforms</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {editor.platforms.map((p) => (
              <span key={p} className="rounded border bg-subtle px-2.5 py-1">
                {platformLabel(p, editor.appleSiliconOnly)}
              </span>
            ))}
          </div>
        </div>
        <a
          href={outboundUrl}
          target="_blank"
          rel={outboundRel}
          className={`${visit} w-full text-xs`}
        >
          Visit {editor.name}
          <ArrowUpRight size={15} />
        </a>
      </div>
      {links.length > 0 && (
        <div className={`${card} p-5`}>
          <h2 className="text-ink-muted">Related Guides</h2>
          <nav aria-label="Related guides" className="mt-3 space-y-1">
            {links.map((link) => (
              <Link
                key={link.path}
                href={localePath(link.path)}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-2 first:bg-subtle first:text-ink hover:bg-subtle hover:text-link"
              >
                {link.label}
                <ChevronRight size={16} className="shrink-0 text-brand-500" />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </aside>
  );
}
