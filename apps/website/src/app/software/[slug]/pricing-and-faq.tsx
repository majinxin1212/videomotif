import type { SoftwareEditor } from "@/data/software";
import { getOutboundRel, getOutboundUrl } from "@/data/affiliates";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { panel, columns, mono } from "./detail-styles";

export function Pricing({ editor }: { editor: SoftwareEditor }) {
  const outboundRel = getOutboundRel(editor.slug);
  const outboundPricingUrl = getOutboundUrl(editor.slug, editor.pricingUrl);
  return (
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
  );
}

export function Faq({ editor }: { editor: SoftwareEditor }) {
  return (
    <section id="faq" className={`${panel} scroll-mt-24`}>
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
            <p className="px-4 pb-3.5 text-ink-2">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
