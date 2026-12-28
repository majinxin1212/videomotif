import { EditorChoices } from "@/components/directory/choice-guide";
import { FaqAccordion } from "@/components/directory/faq-accordion";
import { faqSchema, serializeJsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Sparkles } from "lucide-react";
import { EDITORIAL_GUIDES, getGuideBySlug } from "@/data/seo-hubs";
import { getSoftwareListBySlugs } from "@/data/software";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { SoftwareCard } from "@/components/directory/software-card";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return EDITORIAL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return pageMetadata(
    `/blog/${guide.slug}`,
    guide.seoTitle ?? `${guide.title} | VideoMotif`,
    guide.excerpt,
    { type: "article" },
  );
}

export default async function GuideDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const recommended = getSoftwareListBySlugs(guide.recommendedSlugs);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...(guide.faqs ? [faqSchema(guide.faqs)] : []),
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
            name: "Blog",
            item: canonicalUrl("/blog"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.title,
            item: canonicalUrl(`/blog/${guide.slug}`),
          },
        ],
      },
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.excerpt,
        url: canonicalUrl(`/blog/${guide.slug}`),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl(`/blog/${guide.slug}`),
        },
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        author: {
          "@type": "Organization",
          name: site.name,
          url: canonicalUrl("/"),
        },
        publisher: {
          "@type": "Organization",
          name: site.name,
          url: canonicalUrl("/"),
          logo: {
            "@type": "ImageObject",
            url: new URL("/videomotif-icon.svg", site.url).href,
          },
        },
      },
    ],
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <section className="hero-ambient-glow py-7">
        <div className="layout-frame mx-auto max-w-[1360px] space-y-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
          >
            <Link href={localePath("/")} className="hover:text-foreground">
              Home
            </Link>
            <span>/</span>
            <Link
              href={localePath("/blog")}
              className="hover:text-foreground"
            >
              Blog
            </Link>
            <span>/</span>
            <span className="font-medium text-foreground">{guide.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Clock size={12} /> {guide.readTime}
            </span>
            <span className="text-muted-foreground">
              · Updated {guide.updatedAt}
            </span>
          </div>

          <h1 className="max-w-3xl">
            {guide.title}
          </h1>
          <p className="max-w-2xl text-sm leading-[22px] text-ink-2 text-pretty">
            {guide.excerpt}
          </p>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] pt-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-start">
          <article className="space-y-10 min-w-0">
            <EditorChoices guide={guide.choices} />

            {/* Key Facts box (AIHuntList GEO / AI-citation pattern) */}
            <div className="rounded-2xl border border-brand-200/80 bg-brand-50/40 p-6 dark:border-brand-500/30 dark:bg-brand-500/5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <Sparkles size={13} /> Key Facts
              </div>
              <ul className="mt-3 space-y-2.5">
                {guide.keyFacts.map((fact) => (
                  <li
                    key={fact}
                    className="flex items-start gap-2.5 text-sm leading-6 text-foreground"
                  >
                    <CheckCircle2
                      size={16}
                      className="mt-1 shrink-0 text-primary"
                    />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>

            {guide.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-3">
                <h2>
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i} className="text-sm sm:text-base leading-7 text-ink-2">
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="space-y-2 rounded-xl border bg-subtle p-4 text-sm text-ink-2">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {recommended.length > 0 && (
              <section className="space-y-4 pt-8">
                <h2>
                  Recommended Software Mentioned in This Article
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {recommended.map((ed) => (
                    <SoftwareCard key={ed.slug} editor={ed} />
                  ))}
                </div>
              </section>
            )}
            {guide.faqs && <FaqAccordion items={guide.faqs} />}
          </article>

          {/* Sticky Table of Contents & Info Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border bg-elevated p-5 space-y-3">
              <h2 className="text-muted-foreground">
                Table of Contents
              </h2>
              <ul className="space-y-2 text-xs">
                {guide.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="block text-ink-2 hover:text-primary transition-colors"
                    >
                      {sec.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border bg-subtle p-5 space-y-2.5 text-xs">
              <p className="font-bold text-foreground">Editorial Standards</p>
              <p className="leading-5 text-muted-foreground">
                Specs, export limits, and pricing are verified against official
                documentation. Article updated {guide.updatedAt}.
              </p>
              <Link
                href={localePath("/how-we-pick")}
                className="inline-block font-semibold text-link hover:underline"
              >
                How we compare video editors →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
