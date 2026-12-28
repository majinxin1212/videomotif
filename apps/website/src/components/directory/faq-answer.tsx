import Link from "next/link";
import type { SoftwareFaq } from "@/data/software";
import { localePath } from "@/lib/i18n";

export function FaqAnswer({ item, className }: { item: SoftwareFaq; className: string }) {
  const { answer, link } = item;
  const linkClass = "mt-1 inline-block font-semibold text-link hover:underline";
  return (
    <div className={className}>
      <p>{answer}</p>
      {link && (link.href.startsWith("https://") ? (
        <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {link.label}
        </a>
      ) : (
        <Link href={localePath(link.href)} className={linkClass}>
          {link.label}
        </Link>
      ))}
    </div>
  );
}
