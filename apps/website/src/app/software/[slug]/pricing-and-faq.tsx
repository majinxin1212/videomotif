import { FaqAnswer } from "@/components/directory/faq-answer";
import type { SoftwareEditor } from "@/data/software";
import { pricingLinksFor } from "@/data/editor-limits";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { panel, columns, mono } from "./detail-styles";

export function Pricing({ editor }: { editor: SoftwareEditor }) {
  const pricingLinks = pricingLinksFor(editor);
  return (
    <section id="pricing" className={`${panel} scroll-mt-32`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{editor.detailIntro?.pricingHeading ?? "Pricing & Plans"}</h2>
        <div className="flex flex-wrap gap-4">
          {pricingLinks.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
            >
              {label} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </div>
      <div className={columns}>
        {editor.pricingTiers.map((t) => (
          <div key={t.plan} className="space-y-2 rounded-2xl border p-4">
            <div className="flex items-center justify-between gap-2">
              <h3>{t.plan}</h3>
              {t.region && (
                <span className={`${mono} rounded bg-subtle px-2 py-0.5 text-ink-muted`}>
                  {t.region}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold tracking-tight">{t.price}</p>
            <p className={`${mono} text-ink-muted`}>
              {[t.billingCycle, t.currency].filter(Boolean).join(" · ")}
            </p>
            <p className="pt-1 text-ink-2">{t.notes}</p>
            {t.source && (
              <a
                href={t.source.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1 text-sm text-link hover:underline"
              >
                {t.source.label} <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Requirements({ editor }: { editor: SoftwareEditor }) {
  const requirements = editor.requirements;
  if (!requirements) return null;

  return (
    <section id="requirements" className={`${panel} scroll-mt-32`}>
      <h2>{requirements.heading}</h2>
      <dl className="my-4 divide-y border-y text-sm leading-6">
        {requirements.rows.map(([label, detail]) => (
          <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_2fr] sm:gap-4">
            <dt className="font-semibold">{label}</dt>
            <dd className="text-ink-2">{detail}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {requirements.sources.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-link hover:underline"
          >
            {label} <ArrowUpRight className="inline" size={14} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}

export function Faq({ editor }: { editor: SoftwareEditor }) {
  return (
    <section id="faq" className={`${panel} scroll-mt-32`}>
      <h2>{editor.name} Frequently Asked Questions</h2>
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
            <FaqAnswer item={f} className="px-4 pb-3.5 text-ink-2" />
          </details>
        ))}
      </div>
    </section>
  );
}
