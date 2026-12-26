import type { ReactNode } from "react";
import Link from "next/link";
import { localePath } from "@/lib/i18n";

export function DirectoryFormPage({
  breadcrumb,
  title,
  description,
  badges,
  children,
}: {
  breadcrumb: string;
  title: string;
  description: string;
  badges: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate overflow-clip bg-subtle pb-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[url('/submit-background.webp')] bg-cover bg-top opacity-[0.26]" />
        <div className="absolute inset-0 bg-linear-to-b/srgb from-page/75 via-subtle/85 to-subtle/95" />
        <div className="absolute inset-0 opacity-45 [background-image:radial-gradient(#CBD0DC_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(transparent,black_12%,black_90%,transparent)] dark:opacity-10" />
        <div className="absolute top-32 -right-24 size-[420px] rounded-full bg-brand-100/40 blur-3xl dark:opacity-20" />
        <div className="absolute bottom-20 -left-24 size-[380px] rounded-full bg-emerald-100/35 blur-3xl dark:opacity-15" />
        <svg
          viewBox="0 0 320 320"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="absolute -top-10 right-12 hidden size-64 text-brand-500 opacity-[0.06] md:block"
        >
          <circle cx="160" cy="160" r="140" strokeDasharray="6 6" />
          <circle cx="160" cy="160" r="100" />
          <circle cx="160" cy="160" r="60" />
        </svg>
      </div>
      <div className="layout-frame mx-auto max-w-[1360px] pt-7">
        <div className="mb-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <nav
              aria-label="Breadcrumb"
              className="flex gap-2 text-xs font-semibold text-ink-2"
            >
              <Link href={localePath("/")} className="hover:text-link">
                Home
              </Link>
              <span aria-hidden className="text-input">
                /
              </span>
              <span className="font-medium text-foreground">{breadcrumb}</span>
            </nav>
            <h1>{title}</h1>
            <p className="max-w-2xl text-sm leading-[22px] text-pretty text-ink-2">
              {description}
            </p>
            <p className="text-sm text-ink-2">
              One-time payments in USD. No automatic renewal.{" "}
              <Link href="/pricing" className="text-link hover:underline">Compare plans</Link>
              {" · "}
              <Link href="/terms#refunds" className="text-link hover:underline">Cancellations and refunds</Link>
            </p>
          </div>
          <div className="hidden shrink-0 gap-2 font-mono text-[11px] text-ink-2 sm:flex [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5 [&>span]:rounded-full [&>span]:border [&>span]:bg-elevated/85 [&>span]:px-2.5 [&>span]:py-1 [&>span]:shadow-2xs">
            {badges}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
