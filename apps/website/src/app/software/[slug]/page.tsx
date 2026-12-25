import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Globe,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  AudioLines,
  Layers,
  Video,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  SOFTWARE_LIST,
  type SoftwareEditor,
  getSoftware,
  getSoftwareListBySlugs,
} from "@/data/software";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import { formatRatingCount, getBestStoreRating } from "@/data/market-ratings";
import { ALTERNATIVES_HUB_SLUGS, COMPARISON_PAIRS } from "@/data/seo-hubs";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { CardCompareButton } from "@/components/directory/card-compare-button";
import { CompareToggleButton } from "@/components/directory/compare-toggle-button";
import Image from "next/image";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SOFTWARE_LIST.map((ed) => ({ slug: ed.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) return {};

  const fullTitle = `${editor.name}: Pricing, Watermark & Limits | VideoMotif`;
  const title =
    fullTitle.length <= 60
      ? fullTitle
      : `${editor.name}: Pricing & Limits | VideoMotif`;

  const platformsList = editor.platforms.slice(0, 3).join(", ");
  const rawDescription = `Check ${editor.name} free plan rules, ${editor.freeExportMax} export limits, watermark policy, pricing tiers, OS support (${platformsList}), and alternatives.`;
  const description =
    rawDescription.length <= 158
      ? rawDescription
      : `${rawDescription.slice(0, 155).trimEnd()}...`;

  return pageMetadata(`/software/${editor.slug}`, title, description, {
    image: `/previews/${editor.slug}.jpg`,
    imageAlt: `${editor.name} interface preview`,
  });
}

const CATEGORY_TO_GUIDE: Record<string, string> = {
  free: "best-free-video-editing-software",
  beginners: "best-video-editing-software-for-beginners",
  youtube: "best-video-editing-software-for-youtube",
  ai: "ai-video-editors",
  online: "online-video-editors",
};

export default async function SoftwareDetailPage({ params }: Props) {
  const { slug } = await params;
  const editor = getSoftware(slug);
  if (!editor) notFound();

  const alternatives = getSoftwareListBySlugs(editor.alternatives);
  const storeRating = getBestStoreRating(editor.slug);
  const hasAlternativesHub = ALTERNATIVES_HUB_SLUGS.includes(editor.slug);
  const matchingComparisons = COMPARISON_PAIRS.filter(
    (pair) => pair.leftSlug === editor.slug || pair.rightSlug === editor.slug,
  )
    .map((pair) => {
      const left = getSoftware(pair.leftSlug);
      const right = getSoftware(pair.rightSlug);
      if (!left || !right) return null;
      return {
        slug: pair.slug,
        label: `${left.name} vs ${right.name}`,
        verdictSummary: pair.verdictSummary,
      };
    })
    .filter(
      (
        item,
      ): item is { slug: string; label: string; verdictSummary: string } =>
        item !== null,
    );

  const sectionTabs = [
    { href: "#overview", label: "Overview" },
    { href: "#export-limits", label: "Export Limits" },
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    ...(matchingComparisons.length > 0
      ? [
          {
            href: "#comparisons",
            label: `Comparisons (${matchingComparisons.length})`,
          },
        ]
      : []),
    ...(alternatives.length > 0
      ? [
          {
            href: "#alternatives",
            label: `Alternatives (${alternatives.length})`,
          },
        ]
      : []),
    { href: "#faq", label: "FAQ" },
  ];

  const relatedGuides = editor.categories
    .map((cat) => CATEGORY_TO_GUIDE[cat])
    .filter(Boolean)
    .map((key) => BEST_PICK_COLLECTIONS[key])
    .filter(Boolean);

  const firstPaidMatch = editor.pricingTiers[0]?.price.match(/(\d+(?:\.\d+)?)/);
  const schemaOffer = editor.hasFreePlan
    ? {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: editor.freePlanSummary,
      }
    : firstPaidMatch
      ? {
          "@type": "Offer",
          price: firstPaidMatch[1],
          priceCurrency: editor.pricingTiers[0]?.currency || "USD",
          description: `${editor.pricingTiers[0]?.plan}: ${editor.pricingTiers[0]?.price} (${editor.pricingTiers[0]?.billingCycle})`,
        }
      : undefined;

  const outboundUrl = getOutboundUrl(editor.slug, editor.officialUrl);
  const outboundRel = getOutboundRel(editor.slug);
  const outboundPricingUrl = getOutboundUrl(editor.slug, editor.pricingUrl);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: canonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Browse Editors",
            item: canonicalUrl("/software"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: editor.name,
            item: canonicalUrl(`/software/${editor.slug}`),
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: editor.name,
        applicationCategory: "MultimediaApplication",
        operatingSystem: editor.platforms.join(", "),
        url: canonicalUrl(`/software/${editor.slug}`),
        sameAs: editor.officialUrl,
        image: new URL(`/previews/${editor.slug}.jpg`, site.url).href,
        dateModified: editor.checkedAt,
        description: editor.description,
        featureList: editor.keyFeatures.map((f) => f.title),
        ...(schemaOffer ? { offers: schemaOffer } : {}),
      },
      {
        "@type": "FAQPage",
        mainEntity: editor.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  const specs = [
    ["Pricing model", editor.pricingModel],
    ["Permanent free", yesNo(editor.hasFreePlan)],
    ["Max free export", editor.freeExportMax],
    ["Watermark", editor.watermark],
    ["Account required", editor.accountRequired],
    ["Browser version", yesNo(editor.browserSupported)],
    ["Beginner friendly", editor.beginnerFriendly ? "Yes" : "Moderate / Pro"],
  ];
  const links = [
    ...relatedGuides.map((g) => ({ path: g.path, label: g.navLabel })),
    ...(hasAlternativesHub
      ? [
          {
            path: `/alternatives/${slug}`,
            label: `Best ${editor.name} Alternatives`,
          },
        ]
      : []),
    ...matchingComparisons.map((c) => ({
      path: `/compare/${c.slug}`,
      label: c.label,
    })),
  ];
  const limits = [
    [
      "Permanent Free Plan",
      editor.hasFreePlan ? "Free tier available" : "No permanent free plan",
      editor.freePlanSummary,
    ],
    [
      "Watermark Conditions",
      editor.watermark === "Trial only" &&
      /during .*trial/i.test(editor.watermarkConditions)
        ? "Clean exports during trial"
        : watermarkLabel(editor.watermark),
      editor.watermarkConditions,
    ],
    [
      "Export Resolution",
      `Free max: ${editor.freeExportMax}`,
      `1080p supported: ${yesNo(editor.supports1080p)} · 4K supported: ${yesNo(editor.supports4k)}`,
    ],
    [
      "AI Features & Quota",
      `AI editing: ${yesNo(editor.aiEditing)} · Auto captions: ${yesNo(editor.autoCaptions)}`,
      editor.aiQuota,
    ],
  ];
  return (
    <div className="bg-subtle pb-12 text-[13px] leading-5 text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
              <CompareToggleButton slug={slug} />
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
            <span
              aria-hidden
              className="hidden text-muted-foreground md:inline"
            >
              ·
            </span>
            <span>Last checked: {editor.checkedAt}</span>
            <span
              aria-hidden
              className="hidden text-muted-foreground md:inline"
            >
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

      <div
        className={`${frame} grid grid-cols-1 items-start gap-6 py-8 lg:grid-cols-12`}
      >
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
          <section id="overview" className="scroll-mt-24 grid gap-4 md:grid-cols-2">
            {(
              [
                [
                  "Best Fit For",
                  editor.bestFor,
                  CheckCircle2,
                  "text-success-text",
                  "bg-success-container",
                ],
                [
                  "Skip It If",
                  editor.notFor,
                  AlertTriangle,
                  "text-warning-text",
                  "bg-warning-container",
                ],
              ] as const
            ).map(([label, body, Icon, color, bg]) => (
              <div key={label} className={`${card} p-5`}>
                <h2 className={`flex items-center gap-2 ${color}`}>
                  <span
                    className={`grid size-6 place-items-center rounded-full ${bg}`}
                  >
                    <Icon size={15} />
                  </span>
                  {label}
                </h2>
                <p className="mt-2 text-sm/[22px] text-pretty">{body}</p>
              </div>
            ))}
          </section>
          <article className={panel}>
            <h2>What Is {editor.name}?</h2>
            <p className="mt-3 text-sm/[22px] text-pretty text-ink-2">
              {editor.description}
            </p>
          </article>
          <section id="export-limits" className={`${panel} scroll-mt-24`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2>
                Free Plan, Watermark &amp; Export Limits
              </h2>
              <span className={`${mono} text-ink-muted`}>
                Verified {editor.checkedAt.slice(0, 4)}
              </span>
            </div>
            <div className={columns}>
              {limits.map(([label, title, body]) => (
                <div
                  key={label}
                  className="space-y-1.5 rounded-2xl border bg-subtle p-4"
                >
                  <div
                    className={`${mono} flex flex-wrap items-center justify-between gap-2`}
                  >
                    <span className="text-ink-muted uppercase">{label}</span>
                    {label === "Watermark Conditions" &&
                      title !== watermarkLabel(editor.watermark) && (
                        <Status value={editor.watermark} />
                      )}
                  </div>
                  <h3>{title}</h3>
                  <p className="text-pretty text-ink-2">{body}</p>
                </div>
              ))}
            </div>
          </section>
          <section id="features" className={`${panel} scroll-mt-24`}>
            <h2>Key Features</h2>
            <div className={columns}>
              {editor.keyFeatures.map((feat) => {
                const Icon = featureIcon(feat.title);
                return (
                  <div
                    key={feat.title}
                    className="flex items-start gap-3 rounded-2xl border p-4"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-100 text-[#3e0500] dark:bg-brand-500/20 dark:text-brand-300">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <h3>{feat.title}</h3>
                      <p className="mt-1 text-pretty text-ink-2">
                        {feat.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <section className={panel}>
            <h2>
              {editor.quickSteps.length}-Step Basic Workflow
            </h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-3">
              {editor.quickSteps.map((step, i) => (
                <li key={step} className="rounded-2xl border bg-subtle p-4">
                  <span
                    className={`${mono} mb-2 grid size-7 place-items-center rounded-full bg-linear-to-br from-brand-500 to-brand-amber text-white`}
                  >
                    {i + 1}
                  </span>
                  <p className="text-pretty">{step}</p>
                </li>
              ))}
            </ol>
          </section>
          <section className={panel}>
            <h2>Strengths &amp; Trade-offs</h2>
            <div className={columns}>
              {(
                [
                  [
                    "Strengths",
                    editor.pros,
                    Check,
                    "text-success-text",
                    "border-success/20 bg-success-container/40",
                  ],
                  [
                    "Trade-offs",
                    editor.cons,
                    X,
                    "text-danger-text",
                    "bg-subtle",
                  ],
                ] as const
              ).map(([label, items, Icon, color, bg]) => (
                <div key={label} className={`rounded-2xl border p-4 ${bg}`}>
                  <h3 className={color}>{label}</h3>
                  <ul className="mt-2.5 space-y-2">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Icon
                          className={`mt-0.5 shrink-0 ${color}`}
                          size={16}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
          <section id="pricing" className={`${panel} scroll-mt-24`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2>Pricing &amp; Plans</h2>
              <a
                href={outboundPricingUrl}
                target="_blank"
                rel={outboundRel}
                className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
              >
                Check live pricing <ArrowUpRight size={14} />
              </a>
            </div>
            <div className={columns}>
              {editor.pricingTiers.map((t) => (
                <div key={t.plan} className="space-y-2 rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3>{t.plan}</h3>
                    <span
                      className={`${mono} rounded bg-subtle px-2 py-0.5 text-ink-muted`}
                    >
                      {t.region}
                    </span>
                  </div>
                  <p className="text-2xl font-bold tracking-tight">{t.price}</p>
                  <p className={`${mono} text-ink-muted`}>
                    {t.billingCycle} · {t.currency}
                  </p>
                  <p className="pt-1 text-ink-2">{t.notes}</p>
                </div>
              ))}
            </div>
          </section>
          <section id="faq" className={`${panel} scroll-mt-24`}>
            <h2>
              {editor.name} Frequently Asked Questions
            </h2>
            <div className="mt-3 overflow-hidden rounded-2xl border">
              {editor.faqs.map((f, i) => (
                <details key={f.question} open={i === 0} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold hover:bg-subtle [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <ChevronDown
                      size={18}
                      className="shrink-0 text-ink-muted transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <p className="px-4 pb-3.5 text-ink-2">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-4">
          <div className={`${card} space-y-4 p-5`}>
            <div className={`${mono} flex flex-wrap items-center justify-between gap-2 pb-3`}>
              <h2>At a Glance</h2>
              <span className="text-ink-muted">Spec Sheet</span>
            </div>
            <dl>
              {specs.map(([key, value]) => (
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
            <div className={`${mono} pt-1`}>
              <h3 className="text-ink-muted">Platforms</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {editor.platforms.map((p) => (
                  <span
                    key={p}
                    className="rounded border bg-subtle px-2.5 py-1"
                  >
                    {p}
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
              <h2 className="text-ink-muted">
                Related Guides
              </h2>
              <nav aria-label="Related guides" className="mt-3 space-y-1">
                {links.map((link) => (
                  <Link
                    key={link.path}
                    href={localePath(link.path)}
                    className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-2 first:bg-subtle first:text-ink hover:bg-subtle hover:text-link"
                  >
                    {link.label}
                    <ChevronRight
                      size={16}
                      className="shrink-0 text-brand-500"
                    />
                  </Link>
                ))}
              </nav>
            </div>
          )}
        </aside>
      </div>
      {matchingComparisons.length > 0 && (
        <section id="comparisons" className={`${frame} scroll-mt-24 pt-2 pb-4`}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2>{editor.name} Head-to-Head Comparisons</h2>
              <p className="text-ink-2">
                Side-by-side export limits, watermark rules, and 3-year cost
                verdicts.
              </p>
            </div>
            <Link
              href={localePath("/compare")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
            >
              Compare any tools side by side <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {matchingComparisons.map((item) => (
              <Link
                key={item.slug}
                href={localePath(`/compare/${item.slug}`)}
                className={`${card} group flex flex-col justify-between p-5 transition-colors hover:border-primary`}
              >
                <div>
                  <span
                    className={`${mono} inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-400`}
                  >
                    <ArrowLeftRight size={13} />
                    VS Matchup
                  </span>
                  <h3 className="mt-2 text-ink group-hover:text-link">
                    {item.label}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-ink-2">
                    {item.verdictSummary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-link">
                  Read full comparison <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {alternatives.length > 0 && (
        <section id="alternatives" className={`${frame} scroll-mt-24 pt-4`}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2>
                Top {editor.name} Alternatives
              </h2>
              <p className="text-ink-2">
                Compare export limits and pricing across the closest
                replacements.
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
      )}
    </div>
  );
}
const frame = "layout-frame mx-auto max-w-[1360px]";
const mono = "font-mono text-xs font-semibold tracking-[0.8px]";
const card = "rounded-3xl border bg-elevated shadow-xs";
const panel = `${card} p-4 sm:p-6`;
const columns = "mt-4 grid gap-4 sm:grid-cols-2";
const pill = "rounded-full border bg-elevated px-2.5 py-0.5";
const visit =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-brand-500 to-brand-amber font-semibold text-white shadow-xs hover:brightness-95";
const yesNo = (value: boolean) => (value ? "Yes" : "No");
function featureIcon(title: string) {
  if (/audio|speech|music|sound|voice/i.test(title)) return AudioLines;
  if (/layer|link|track|timeline/i.test(title)) return Layers;
  if (/camera|record|video|export/i.test(title)) return Video;
  return Sparkles;
}
type Watermark = SoftwareEditor["watermark"];
function watermarkLabel(value: Watermark) {
  return {
    None: "No watermark",
    Conditional: "Conditional watermark",
    "Always on free": "Watermark on free",
    "Trial only": "Trial only",
  }[value];
}
function Status({ value }: { value: Watermark }) {
  const color =
    value === "None"
      ? "border-success/20 bg-success-container text-success-text"
      : value === "Always on free"
        ? "border-danger/20 bg-danger-container text-danger-text"
        : "border-warning/20 bg-warning-container text-warning-text";
  return (
    <span className={`rounded-full border px-2.5 py-0.5 ${color}`}>
      {watermarkLabel(value)}
    </span>
  );
}
function Alternative({ editor }: { editor: SoftwareEditor }) {
  const href = localePath(`/software/${editor.slug}`);
  const tags = [
    editor.watermark === "None" && "No Watermark",
    editor.browserSupported && "Browser",
    editor.aiEditing && "AI Editing",
    editor.supports4k && "4K Export",
    ...editor.platforms,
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
            alt={`${editor.name} interface preview`}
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
            className={`${mono} text-right uppercase ${editor.hasFreePlan ? "text-success-text" : "text-ink-muted"}`}
          >
            {editor.hasFreePlan && /^\d/.test(editor.freeExportMax)
              ? `Free ${editor.freeExportMax}`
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
