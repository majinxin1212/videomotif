import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { site } from "@/config/site";
import { localePath } from "@/lib/i18n";
import { getLegal, getLegalDoc, legalSlugs, type LegalSlug } from "@/content/legal";

/** Section headings carry a "1. " prefix in content; the page shows the number as a badge instead. */
function stripSectionNumber(heading: string) {
  return heading.replace(/^\d+\.\s*/, "");
}

/**
 * Inline tokens supported in legal copy:
 * `{{contactEmail}}` -> mailto link, `**text**` -> bold, `[label](/path)` -> link.
 */
const INLINE_TOKEN = /(\{\{contactEmail\}\}|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function renderInline(text: string, email: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let n = 0;

  for (const match of text.matchAll(INLINE_TOKEN)) {
    const start = match.index ?? 0;
    if (start > cursor) nodes.push(text.slice(cursor, start));

    const token = match[0];
    const key = `${keyPrefix}-${n++}`;
    const linkClass = "text-link hover:underline underline-offset-2";

    if (token === "{{contactEmail}}") {
      nodes.push(
        <a key={key} href={`mailto:${email}`} className={linkClass}>
          {email}
        </a>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (link && /^(https?:|mailto:)/.test(link[2])) {
        nodes.push(
          <a key={key} href={link[2]} className={linkClass}>
            {link[1]}
          </a>,
        );
      } else if (link) {
        nodes.push(
          <Link key={key} href={localePath(link[2])} className={linkClass}>
            {link[1]}
          </Link>,
        );
      } else {
        nodes.push(token);
      }
    }

    cursor = start + token.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const legal = getLegal();
  const doc = getLegalDoc(slug);
  const ui = legal.ui;
  const others = legalSlugs.filter((s) => s !== slug);
  const render = (text: string, keyPrefix: string) =>
    renderInline(
      text.replaceAll("{{legalEntity}}", site.legalEntity),
      site.contactEmail,
      keyPrefix,
    );

  return (
    <div className="layout-frame mx-auto w-full max-w-[1240px] py-8 sm:py-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
      {/* Document header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-foreground">{doc.title}</span>
          </nav>

          <nav
            aria-label={ui.legalDocs}
            className="inline-flex items-center rounded-2xl border border-border bg-page p-1 shadow-sm"
          >
            {legalSlugs.map((s) => {
              const current = s === slug;
              if (current) {
                return (
                  <span
                    key={s}
                    aria-current="page"
                    className="rounded-xl bg-brand-100 px-3 py-1.5 text-xs font-semibold leading-4 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                  >
                    {legal[s].shortTitle}
                  </span>
                );
              }
              return (
                <Link
                  key={s}
                  href={localePath(`/${s}`)}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold leading-4 text-ink-2 transition-colors hover:text-foreground"
                >
                  {legal[s].shortTitle}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs font-semibold leading-4 tracking-[0.8px] text-ink-2">
            <span className="rounded-lg border border-border bg-page px-2 py-0.5 text-foreground">
              {ui.legalLabel}
            </span>
            <span>
              {ui.effectiveNote} {doc.updated}
            </span>
            <span className="inline-flex items-center gap-2.5">
              <span aria-hidden="true" className="text-muted-foreground/40">
                ·
              </span>
              <a
                href={`mailto:${site.contactEmail}`}
                className="transition-colors hover:text-link"
              >
                {site.contactEmail}
              </a>
            </span>
          </div>
          <h1 className="text-balance text-foreground">
            {doc.title}
          </h1>
          <p className="text-sm leading-[22px] text-pretty text-ink-2">
            {render(doc.intro, "intro")}
          </p>
        </div>
      </div>

      {/* Numbered sections */}
      <article className="flex flex-col">
        {doc.sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            className="flex scroll-mt-24 flex-col gap-3 py-6 last:pb-0"
          >
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg border border-border bg-subtle px-2 py-0.5 font-mono text-xs leading-4 font-semibold tracking-[0.8px] text-link tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="text-foreground">
                {stripSectionNumber(section.heading)}
              </h2>
            </div>

            {section.paragraphs.map((p, i) => (
              <p
                key={i}
                className="text-sm leading-[22px] text-pretty text-ink-2"
              >
                {render(p, `${section.id}-p-${i}`)}
              </p>
            ))}

            {section.bullets && (
              <ul className="flex list-disc flex-col gap-2 ps-4 text-sm leading-[22px] text-ink-2">
                {section.bullets.map((b, i) => (
                  <li key={i}>{render(b, `${section.id}-b-${i}`)}</li>
                ))}
              </ul>
            )}

            {section.cards && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {section.cards.map((card) => (
                  <div
                    key={card.title}
                    className="flex flex-col gap-1 rounded-2xl border border-border bg-subtle p-4"
                  >
                    <h3 className="text-foreground">
                      {card.title}
                    </h3>
                    <p className="text-[13px] leading-5 text-ink-2">
                      {render(card.description, `${section.id}-card-${card.title}`)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {section.callout && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success-container/60 px-4 py-3">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-success-text"
                  aria-hidden="true"
                />
                <p className="text-[13px] leading-5 text-success-text">
                  {render(section.callout, `${section.id}-callout`)}
                </p>
              </div>
            )}

            {section.paragraphsAfterBullets?.map((p, i) => (
              <p
                key={i}
                className="text-sm leading-[22px] text-pretty text-ink-2"
              >
                {render(p, `${section.id}-after-${i}`)}
              </p>
            ))}
          </section>
        ))}
      </article>

      {/* Related policies */}
      <div className="flex flex-col justify-between gap-3 pt-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-foreground">
            {ui.related}
          </h2>
          <p className="text-[13px] leading-5 text-ink-2">
            {doc.relatedBody ?? ui.relatedBody}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {others.map((s) => (
            <Link
              key={s}
              href={localePath(`/${s}`)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-page px-3.5 text-xs font-semibold leading-4 text-foreground transition-colors hover:border-brand-500 hover:text-link"
            >
              <span>{legal[s].title}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
        </div>

        {/* Table of contents (desktop) */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <nav
            aria-label={ui.toc}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-elevated p-5"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.8px] text-muted-foreground uppercase">
              {ui.toc}
            </p>
            <ol className="flex flex-col gap-0.5">
              {doc.sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex gap-2.5 rounded-lg px-2 py-1.5 text-[13px] leading-5 text-ink-2 transition-colors hover:bg-subtle hover:text-foreground"
                  >
                    <span className="shrink-0 font-mono text-[11px] leading-5 font-semibold text-muted-foreground tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">{stripSectionNumber(section.heading)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </div>
  );
}
