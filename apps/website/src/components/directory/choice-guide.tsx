import Link from "next/link";
import type { ChoiceGuide } from "@/data/choice-guide";
import { localePath } from "@/lib/i18n";

export function EditorChoices({ guide }: { guide?: ChoiceGuide }) {
  if (!guide) return null;

  return (
    <section className="space-y-4">
      <h2>{guide.heading}</h2>
      <dl className="divide-y overflow-hidden rounded-xl border bg-elevated">
        {guide.options.map(({ href, label, detail }) => (
          <div
            key={href}
            className="grid gap-1 px-4 py-3 text-sm leading-6 sm:grid-cols-[minmax(10rem,1fr)_2fr] sm:gap-5 sm:px-5"
          >
            <dt className="font-semibold">
              <Link href={localePath(href)} className="text-link hover:underline">
                {label}
              </Link>
            </dt>
            <dd className="text-ink-2">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
