import type { SoftwareEditor } from "@/data/software";
import Link from "next/link";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { localePath } from "@/lib/i18n";
import { CompareToggleButton } from "@/components/directory/compare-toggle-button";
import { ArrowUpRight, BadgeCheck, Globe } from "lucide-react";
import { Status } from "./watermark";
import type { RelatedContent } from "./related-content";
import { frame, mono, pill, visit } from "./detail-styles";

export function DetailHero({
  editor,
  sectionTabs,
}: {
  editor: SoftwareEditor;
  sectionTabs: RelatedContent["sectionTabs"];
}) {
  const outboundUrl = getOutboundUrl(editor.slug, editor.officialUrl);
  const outboundRel = getOutboundRel(editor.slug);
  return (
    <section className="relative bg-linear-to-b from-brand-50/75 via-elevated to-elevated dark:from-brand-500/10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-ink/3 [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(black_25%,transparent)]"
      />
      <div className={`${frame} relative flex flex-col gap-4 py-7`}>
        <nav
          aria-label="Breadcrumb"
          className={`${mono} flex flex-wrap gap-1.5 text-ink-2`}
        >
          <Link href={localePath("/")} className="hover:text-link">
            Home
          </Link>{" "}
          /
          <Link href={localePath("/software")} className="hover:text-link">
            Browse Editors
          </Link>{" "}
          /<span className="text-ink">{editor.name}</span>
        </nav>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="grid max-w-3xl grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 sm:items-start">
            <div
              aria-hidden
              className="grid size-12 place-items-center rounded-2xl border bg-ink text-xl font-bold tracking-tight text-elevated shadow-xs sm:row-span-3 sm:size-16 sm:rounded-3xl sm:text-2xl"
            >
              {editor.monogram}
            </div>
            <div className={`${mono} flex flex-wrap gap-1.5 text-ink-2`}>
              <Status value={editor.watermark} />
              <span className={pill}>{editor.pricingModel}</span>
              <span className={pill}>Free max: {editor.freeExportMax}</span>
            </div>
            <h1 className="col-span-full text-balance sm:col-start-2">
              {editor.name} Features, Pricing and Export Limits
            </h1>
            <p className="col-span-full max-w-2xl text-sm/[22px] text-pretty text-ink-2 sm:col-start-2">
              {editor.tagline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:w-[295px] lg:shrink-0 lg:justify-end lg:pt-1">
            <a
              href={outboundUrl}
              target="_blank"
              rel={outboundRel}
              className={`${visit} px-5 text-sm`}
            >
              Visit website <ArrowUpRight size={16} />
            </a>
            <CompareToggleButton slug={editor.slug} />
            {editor.webAppUrl && (
              <a
                href={editor.webAppUrl}
                target="_blank"
                rel={outboundRel}
                className="inline-flex h-10 items-center gap-2 rounded-lg border bg-elevated px-4 text-sm font-semibold hover:bg-subtle"
              >
                <Globe size={15} />
                Web editor
              </a>
            )}
          </div>
        </div>
        <div
          className={`${mono} flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-3 text-ink-2`}
        >
          <Link
            href={localePath("/how-we-pick")}
            className="inline-flex items-center gap-1.5 text-ink hover:text-link"
          >
            <BadgeCheck size={15} className="text-success-text" />
            {editor.testStatus === "official-docs"
              ? "Verified from official documentation"
              : "Hands-on tested"}
          </Link>
          <span aria-hidden className="hidden text-muted-foreground md:inline">
            ·
          </span>
          <span>Last checked: {editor.checkedAt}</span>
          <span aria-hidden className="hidden text-muted-foreground md:inline">
            ·
          </span>
          <a
            href={editor.sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-1 text-link hover:underline"
          >
            Official source <ArrowUpRight size={14} />
          </a>
        </div>
      </div>

      <div className="border-y border-border/80 bg-elevated/90">
        <nav
          aria-label={`${editor.name} sections`}
          className={`${frame} flex items-center gap-1 overflow-x-auto py-2`}
        >
          {sectionTabs.map((tab) => (
            <a
              key={tab.href}
              href={tab.href}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-subtle hover:text-ink"
            >
              {tab.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
