import { FaqAnswer } from "@/components/directory/faq-answer";
import type { SoftwareFaq } from "@/data/software";
import { ChevronDown } from "lucide-react";

export function FaqAccordion({
  items,
  title = "Frequently Asked Questions",
}: {
  items: SoftwareFaq[];
  title?: string;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-foreground">
        {title}
      </h2>
      <div className="overflow-hidden rounded-xl border border-border bg-elevated shadow-sm">
        {items.map((faq, index) => (
          <details
            key={faq.question}
            open={index === 0}
            className="group px-5 transition-colors open:bg-subtle/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold tracking-[-0.1px] text-foreground">
              <span>{faq.question}</span>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <FaqAnswer item={faq} className="max-w-3xl pb-4 text-[13px] leading-[22px] text-ink-2" />
          </details>
        ))}
      </div>
    </section>
  );
}
