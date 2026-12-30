import { cardPriceLabel } from "@/data/editor-limits";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Star } from "lucide-react";
import type { SoftwareCardData } from "@/data/software-summary";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { isEditorFeatured } from "@/data/featured";
import { formatRatingCount, getBestStoreRating } from "@/data/market-ratings";
import { localePath } from "@/lib/i18n";
import { CardCompareButton } from "./card-compare-button";
import { getCardHashtags } from "./directory-categories";

export function FeaturedBadge({
  variant = "ribbon",
}: {
  variant?: "ribbon" | "inline";
}) {
  if (variant === "inline") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-linear-to-r/srgb from-brand-500 to-[#ff8a34] px-2 py-0.5 text-[10px] leading-none font-semibold text-white shadow-2xs">
        <Star
          size={9}
          className="shrink-0 fill-amber-200 text-amber-200"
          aria-hidden="true"
        />
        <span>Featured</span>
      </span>
    );
  }

  return (
    <span className="pointer-events-none absolute left-0 top-0 z-10 size-20 overflow-hidden">
      <span className="absolute left-[24px] top-[24px] flex h-[16px] w-[112px] -translate-x-1/2 -translate-y-1/2 -rotate-45 items-center justify-center gap-0.5 bg-linear-to-r/srgb from-brand-600 via-brand-500 to-[#ff8a34] text-[9px] leading-none font-bold tracking-[0.03em] text-white uppercase shadow-sm ring-1 ring-white/20">
        <Star
          size={8}
          className="shrink-0 fill-amber-200 text-amber-200"
          aria-hidden="true"
        />
        <span>Featured</span>
      </span>
    </span>
  );
}

export function watermarkPill(value: SoftwareCardData["watermark"]) {
  switch (value) {
    case "None": return { styles: "bg-success-container text-success-text", label: "No watermark" };
    case "Watermark reported on slideshows":
    case "B-roll preview watermark":
    case "Watermark reported": return { styles: "bg-warning-container text-warning-text", label: value };
    case "No watermark on Android":
    case "No logo on templates":
    case "No logo in reviewed path":
    case "Reported clean":
    case "Trial reported clean":
    case "No watermark in trial":
    case "No watermark on paid plans":
    case "No logo in MP4 encoder": return { styles: "bg-subtle text-ink-2", label: value };
    case "None in sample": return { styles: "bg-subtle text-ink-2", label: "No watermark in sample" };
    case "Conditional": return { styles: "bg-warning-container text-warning-text", label: "Conditional watermark" };
    case "Always on free": return { styles: "border border-danger/30 bg-subtle text-danger-text", label: "Watermark on free" };
    case "Trial only": return { styles: "bg-danger-container text-danger-text", label: "Trial watermark" };
    case "Not applicable":
    case "Not verified": return { styles: "", label: "" };
  }
}

export function WatermarkBadge({
  watermark,
}: {
  watermark: SoftwareCardData["watermark"];
}) {
  if (watermark === "Not verified" || watermark === "Not applicable") return null;
  const { styles, label } = watermarkPill(watermark);

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold whitespace-nowrap ${styles}`}
    >
      {label}
    </span>
  );
}

export function SoftwareMonogram({
  slug,
  name,
  monogram,
  accentColor,
  size = "md",
}: {
  slug?: string;
  name?: string;
  monogram: string;
  accentColor: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const dims =
    size === "lg"
      ? "size-16 rounded-2xl p-3"
      : size === "sm"
        ? "size-9 rounded-lg p-1.5"
        : size === "xs"
          ? "size-7 rounded-lg p-1"
          : "size-12 rounded-xl p-2";

  const px = size === "lg" ? 40 : size === "sm" ? 22 : size === "xs" ? 18 : 30;

  if (slug) {
    return (
      <div
        className={`${dims} shrink-0 grid place-items-center border bg-white dark:border-white/15 shadow-2xs`}
      >
        <Image
          src={`/logos/${slug}.svg`}
          alt={name ?? ""}
          width={px}
          height={px}
          unoptimized
          className="size-full object-contain"
        />
      </div>
    );
  }

  const textDims =
    size === "lg"
      ? "size-16 text-lg rounded-2xl"
      : size === "sm"
        ? "size-9 text-xs rounded-lg"
        : size === "xs"
          ? "size-7 text-[10px] rounded-lg"
          : "size-12 text-sm rounded-xl";

  return (
    <div
      className={`${textDims} shrink-0 grid place-items-center font-bold text-white shadow-xs`}
      style={{ backgroundColor: accentColor }}
      aria-hidden="true"
    >
      {monogram}
    </div>
  );
}

export function SoftwareCard({
  editor,
  showWebLaunch = false,
  isFeatured,
}: {
  editor: SoftwareCardData;
  showWebLaunch?: boolean;
  isFeatured?: boolean;
}) {
  const featured = isFeatured ?? isEditorFeatured(editor);
  const rating = getBestStoreRating(editor.slug);
  const priceLabel = cardPriceLabel(editor, Boolean(rating));
  const { visible: hashtags, extraCount } = getCardHashtags(editor);

  const { styles: watermarkPillClass, label: watermarkLabel } = watermarkPill(editor.watermark);

  const isOpenSource = editor.pricingModel === "Free" && editor.categories.includes("open-source");

  const outboundHref =
    showWebLaunch && editor.webAppUrl
      ? editor.webAppUrl
      : getOutboundUrl(editor.slug, editor.officialUrl);

  return (
    <article
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-elevated transition-colors hover:border-brand-500 ${
        featured
          ? "border-foreground/15 shadow-md dark:border-white/20"
          : "border-border shadow-sm"
      }`}
    >
      <div>
        {/* Full-bleed 16:10 Preview Thumbnail */}
        <div className="relative">
          <Link
            prefetch={false}
            href={localePath(`/software/${editor.slug}`)}
            className="block aspect-[16/10] w-full overflow-hidden bg-subtle"
            aria-label={`Inspect ${editor.name}`}
          >
            {editor.submitted ? (
              <div className="flex size-full items-center justify-center bg-gradient-to-br from-brand-50 via-elevated to-secondary-active">
                <SoftwareMonogram
                  monogram={editor.monogram}
                  accentColor={editor.accentColor}
                  size="lg"
                />
              </div>
            ) : (
              <Image
                src={`/previews/${editor.slug}.jpg`}
                alt={`${editor.name} preview`}
                width={800}
                height={500}
                sizes="(min-width: 1024px) 416px, (min-width: 768px) 50vw, 100vw"
                className="size-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            )}
          </Link>

          {/* Top-left 45° diagonal Featured corner ribbon */}
          {featured && <FeaturedBadge variant="ribbon" />}

          {/* Top-right soft status pill */}
          {editor.watermark !== "Not verified" && editor.watermark !== "Not applicable" && (
            <span
              className={`pointer-events-none absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-2xs backdrop-blur-sm ${watermarkPillClass}`}
            >
              {watermarkLabel}
            </span>
          )}
        </div>

        {/* Card Body */}
        <div className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <Link
              prefetch={false}
              href={localePath(`/software/${editor.slug}`)}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <SoftwareMonogram
                slug={editor.submitted ? undefined : editor.slug}
                name={editor.name}
                monogram={editor.monogram}
                accentColor={editor.accentColor}
                size="xs"
              />
              <h3 className="truncate text-foreground transition-colors group-hover:text-link">
                {editor.name}
              </h3>
            </Link>

            {isOpenSource ? (
              <span className="shrink-0 font-mono text-[11px] font-semibold uppercase text-success-text tabular-nums">
                FREE · OPEN SOURCE
              </span>
            ) : rating ? (
              <span
                className="inline-flex max-w-[55%] shrink-0 items-center gap-1 text-right font-mono text-[11px] font-semibold text-ink-2 tabular-nums"
                title={`${rating.rating.toFixed(1)} (${formatRatingCount(rating.ratingCount)} ratings)`}
              >
                <span>{rating.rating.toFixed(1)}</span>
                <Star size={11} className="fill-amber-400 text-amber-400" />
                {priceLabel && <span className="uppercase">· {priceLabel}</span>}
              </span>
            ) : priceLabel && (
              <span className="max-w-[48%] text-right font-mono text-[11px] font-semibold uppercase text-ink-2 tabular-nums">
                {priceLabel}
              </span>
            )}
          </div>

          <Link
            prefetch={false}
            href={localePath(`/software/${editor.slug}`)}
            className="block line-clamp-2 text-[13px] leading-5 text-ink-2 text-pretty"
          >
            {editor.tagline}
          </Link>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {hashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-2 tabular-nums"
              >
                {tag}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="rounded-md bg-subtle px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground tabular-nums">
                +{extraCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <footer className="flex items-center justify-between gap-2 bg-subtle px-4 py-2.5">
        {editor.submitted ? (
          <span className="text-xs text-ink-2">Reviewed listing</span>
        ) : (
          <CardCompareButton slug={editor.slug} />
        )}

        <div className="flex items-center gap-3">
          {showWebLaunch && editor.webAppUrl && (
            <a
              href={outboundHref}
              target="_blank"
              rel={getOutboundRel(editor.slug)}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-ink-2 transition-colors hover:text-link"
            >
              <span>Open web</span>
              <ArrowUpRight size={13} />
            </a>
          )}
          <Link
            prefetch={false}
            href={localePath(`/software/${editor.slug}`)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
          >
            <span>View details</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </footer>
    </article>
  );
}
