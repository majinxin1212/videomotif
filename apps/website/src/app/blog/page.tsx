import { serializeJsonLd } from "@/lib/json-ld";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { EDITORIAL_GUIDES } from "@/data/seo-hubs";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";

const GUIDES_TITLE =
  "Video Editing Blog: Guides & Cost Math | VideoMotif";
const GUIDES_DESCRIPTION =
  "Practical buying guides, watermark checks, subscription vs one-time cost math, and creator workflows for choosing the best video software.";

export const metadata = pageMetadata(
  "/blog",
  GUIDES_TITLE,
  GUIDES_DESCRIPTION,
);

export default function BlogIndexPage() {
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
            name: "Blog",
            item: canonicalUrl("/blog"),
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Video Software Blog, Guides & Workflows",
        description: GUIDES_DESCRIPTION,
        url: canonicalUrl("/blog"),
        mainEntity: {
          "@type": "ItemList",
          name: "Editorial Playbooks & Buying Guides",
          numberOfItems: EDITORIAL_GUIDES.length,
          itemListElement: EDITORIAL_GUIDES.map((guide, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: guide.title,
            url: canonicalUrl(`/blog/${guide.slug}`),
          })),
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
            className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
          >
            <Link href={localePath("/")} className="hover:text-link">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">Blog</span>
            <span aria-hidden="true" className="text-muted-foreground">
              ·
            </span>
            <span className="font-normal text-muted-foreground">
              Editorial Playbooks &amp; Buying Guides
            </span>
          </nav>

          <h1>Video Software Blog, Guides &amp; Workflows</h1>
          <p className="max-w-2xl text-sm leading-[22px] text-ink-2 text-pretty">
            Zero fluff. Straightforward frameworks to pick the right video
            editor, avoid surprise watermarks, and keep production costs
            predictable.
          </p>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] pt-8">
        <div className="grid gap-6 md:grid-cols-2">
          {EDITORIAL_GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="group flex flex-col justify-between rounded-2xl border bg-elevated p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary"
            >
              <div>
                <div className="flex items-center gap-2.5 text-xs">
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

                <h2 className="mt-3 text-foreground group-hover:text-primary">
                  <Link href={localePath(`/blog/${guide.slug}`)}>
                    {guide.title}
                  </Link>
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-ink-2">
                  {guide.excerpt}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between pt-4">
                <span className="text-xs text-muted-foreground">
                  {guide.keyFacts.length} key takeaways
                </span>
                <Link
                  href={localePath(`/blog/${guide.slug}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
                >
                  Read article <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
