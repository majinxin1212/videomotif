import { EditorChoices } from "@/components/directory/choice-guide";
import { FaqAccordion } from "@/components/directory/faq-accordion";
import { faqSchema, serializeJsonLd } from "@/lib/json-ld";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  SOFTWARE_CATEGORIES,
  getEditorsForCategory,
} from "@/data/categories";
import { categoryChoices, categoryFaqs } from "@/data/choice-guide";
import { SOFTWARE_LIST } from "@/data/software";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";
import { SoftwareMonogram } from "@/components/directory/software-card";

const CATEGORIES_TITLE =
  "Video Editing Software Categories Compared | VideoMotif";
const CATEGORIES_DESCRIPTION = `Explore ${SOFTWARE_LIST.length} verified video editors, AI video generators, screen recorders, and open-source tools organized by workflow and operating system.`;

export const metadata = pageMetadata(
  "/categories",
  CATEGORIES_TITLE,
  CATEGORIES_DESCRIPTION,
);

export default function CategoriesIndexPage() {
  const categoriesWithTools = SOFTWARE_CATEGORIES.map((category) => ({
    category,
    editors: getEditorsForCategory(category),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      faqSchema(categoryFaqs),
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
            name: "Categories",
            item: canonicalUrl("/categories"),
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: "Video Software Categories",
        description: CATEGORIES_DESCRIPTION,
        url: canonicalUrl("/categories"),
        mainEntity: {
          "@type": "ItemList",
          name: "Video Editing & Creation Software Categories",
          numberOfItems: categoriesWithTools.length,
          itemListElement: categoriesWithTools.map(({ category }, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: category.h1,
            url: canonicalUrl(`/categories/${category.slug}`),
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

      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/75 via-page to-page dark:from-brand-500/[0.08] dark:via-page dark:to-page">
        <div
          className="hero-editorial-grid pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative layout-frame mx-auto flex max-w-[1360px] flex-col justify-between gap-5 py-7 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-2"
            >
              <Link href={localePath("/")} className="hover:text-link">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">Categories</span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span className="font-normal text-muted-foreground tabular-nums">
                {SOFTWARE_CATEGORIES.length} categories · {SOFTWARE_LIST.length}{" "}
                tools
              </span>
            </nav>

            <h1 className="text-foreground">Browse Video Software by Category</h1>
            <p className="text-sm leading-[22px] text-ink-2 text-pretty">
              Compare export limits, watermarks, and OS support by category — or
              open the{" "}
              <Link
                href={localePath("/software")}
                className="font-semibold text-link hover:underline"
              >
                multi-filter tool finder
              </Link>
              .
            </p>
          </div>

          <aside
            aria-label="Categories partner slot"
            className="flex w-full shrink-0 items-center justify-between gap-3 rounded-xl border border-dashed border-input bg-elevated/90 px-4 py-3.5 lg:w-[380px]"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.8px] text-muted-foreground">
                Partner Slot
              </span>
              <p className="text-[13px] leading-5 text-ink-2">
                Featured placement for video tools
              </p>
            </div>
            <Link
              href={localePath("/advertise")}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-500 hover:text-link"
            >
              <span>Sponsor</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1360px] space-y-8 pt-8">
        <EditorChoices guide={categoryChoices} />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categoriesWithTools.map(({ category, editors }) => (
            <Link
              key={category.slug}
              href={localePath(`/categories/${category.slug}`)}
              className="group flex min-w-0 flex-col justify-between rounded-2xl border bg-elevated p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center -space-x-1.5">
                    {editors.slice(0, 4).map((ed) => (
                      <SoftwareMonogram
                        key={ed.slug}
                        slug={ed.slug}
                        name={ed.name}
                        monogram={ed.monogram}
                        accentColor={ed.accentColor}
                        size="sm"
                      />
                    ))}
                  </div>
                  <span className="rounded-full border bg-subtle px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground tabular-nums">
                    {editors.length} tools
                  </span>
                </div>

                <h2 className="mt-4 text-foreground group-hover:text-primary">
                  {category.label}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-2">
                  {category.intro}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs">
                <span className="min-w-0 truncate pr-2 text-muted-foreground">
                  {editors
                    .slice(0, 3)
                    .map((e) => e.name)
                    .join(", ")}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-link">
                  Explore <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <FaqAccordion items={categoryFaqs} />
      </div>
    </div>
  );
}
