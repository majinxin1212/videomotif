import { freeExportBadge, platformLabel } from "@/data/editor-limits";
import type { SoftwareEditor } from "@/data/software";
import Link from "next/link";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { localePath } from "@/lib/i18n";
import { CardCompareButton } from "@/components/directory/card-compare-button";
import Image from "next/image";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Status } from "./watermark";
import { card, mono, frame } from "./detail-styles";
import type { RelatedContent } from "./related-content";

export function Alternatives({
  editor,
  alternatives,
  hasAlternativesHub,
}: { editor: SoftwareEditor } & Pick<
  RelatedContent,
  "alternatives" | "hasAlternativesHub"
>) {
  if (!alternatives.length) return null;
  return (
    <section id="alternatives" className={`${frame} scroll-mt-32 pt-4`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2>Top {editor.name} Alternatives</h2>
          <p className="text-ink-2">
            Compare export limits and pricing across the closest replacements.
          </p>
        </div>
        <Link
          href={
            hasAlternativesHub
              ? localePath(`/alternatives/${editor.slug}`)
              : localePath("/alternatives")
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
        >
          {hasAlternativesHub
            ? `Full ${editor.name} alternatives guide`
            : "Browse all alternatives guides"}{" "}
          <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {alternatives.map((alt) => (
          <Alternative key={alt.slug} editor={alt} />
        ))}
      </div>
    </section>
  );
}

function Alternative({ editor }: { editor: SoftwareEditor }) {
  const href = localePath(`/software/${editor.slug}`);
  const tags = [
    editor.hasFreePlan && editor.watermark === "None" && "No Watermark",
    editor.browserSupported && "Browser",
    editor.aiEditing && "AI Editing",
    ...editor.platforms.map(p => platformLabel(p, editor.appleSiliconOnly)),
  ]
    .filter(Boolean)
    .slice(0, 2);
  return (
    <article className={`${card} flex flex-col overflow-hidden`}>
      <div className="relative bg-subtle p-2.5">
        <Link
          href={href}
          className="block aspect-video overflow-hidden rounded-2xl"
        >
          <Image
            src={`/previews/${editor.slug}.jpg`}
            width={800}
            height={500}
            sizes="(min-width: 768px) 33vw, 100vw"
            alt={`${editor.name} preview`}
            className="size-full object-cover"
          />
        </Link>
        <div
          className={`${mono} pointer-events-none absolute top-4 right-4 flex`}
        >
          <Status value={editor.watermark} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3>
            <Link href={href}>{editor.name}</Link>
          </h3>
          <span
            className={`${mono} text-right uppercase text-ink-muted`}
          >
            {editor.hasFreePlan
              ? freeExportBadge(editor.freeExportMax, editor.limitedFreeAccess)
              : editor.pricingModel}
          </span>
        </div>
        <p className="line-clamp-2 text-ink-2">{editor.tagline}</p>
        <div className={`${mono} flex flex-wrap gap-1.5 pt-1 text-ink-2`}>
          {tags.map((t) => (
            <span
              key={String(t)}
              className="rounded border bg-subtle px-2 py-0.5"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 text-xs font-semibold">
        <CardCompareButton slug={editor.slug} compact />
        <Link href={href} className="ml-auto text-ink-2 hover:text-ink">
          Details
        </Link>
        <a
          href={getOutboundUrl(editor.slug, editor.officialUrl)}
          target="_blank"
          rel={getOutboundRel(editor.slug)}
          className="inline-flex items-center gap-0.5 text-link hover:underline"
        >
          Visit <ArrowUpRight size={14} />
        </a>
      </div>
    </article>
  );
}
