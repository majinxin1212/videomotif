import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Film,
  Globe,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import {
  HERO_POPULAR_TOOLS,
  type HeroShortcutCounts,
} from "@/data/home";
import { localePath } from "@/lib/i18n";
import { HomeFinder } from "@/components/directory/home-finder";

export function HomeHero({
  totalToolsCount,
  counts,
}: {
  totalToolsCount: number;
  counts: HeroShortcutCounts;
}) {
  const heroShortcuts = [
    {
      label: "Free · No Watermark",
      href: "/best-free-video-editing-software",
      count: counts.freeNoWatermark,
      variant: "default" as const,
      icon: (
        <BadgeCheck
          size={15}
          className="shrink-0 text-success-text"
          aria-hidden="true"
        />
      ),
    },
    {
      label: "AI Video Editors",
      href: "/ai-video-editors",
      count: counts.ai,
      variant: "ai" as const,
      icon: (
        <Sparkles
          size={15}
          className="shrink-0 text-ai"
          aria-hidden="true"
        />
      ),
    },
    {
      label: "For Beginners",
      href: "/best-video-editing-software-for-beginners",
      count: counts.beginners,
      variant: "default" as const,
      icon: (
        <GraduationCap
          size={15}
          className="shrink-0 text-link"
          aria-hidden="true"
        />
      ),
    },
    {
      label: "Browser Editors",
      href: "/online-video-editors",
      count: counts.browser,
      variant: "default" as const,
      icon: (
        <Globe
          size={15}
          className="shrink-0 text-link"
          aria-hidden="true"
        />
      ),
    },
    {
      label: "Free 4K Export",
      href: "/software?free=1&noWatermark=1&res=4k",
      count: counts.free4k,
      variant: "default" as const,
      icon: (
        <Film
          size={15}
          className="shrink-0 text-link"
          aria-hidden="true"
        />
      ),
    },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/75 via-page to-page dark:from-brand-500/[0.07] dark:via-page dark:to-page">
      {/* Editorial Hairline Grid + Soft Coral-Amber Glow */}
      <div
        className="hero-editorial-grid pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-20 left-1/2 h-[280px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,72,36,0.10)_0%,rgba(255,145,56,0.05)_50%,transparent_75%)] blur-2xl"
        aria-hidden="true"
      />

      {/* Subtle Viewfinder Safe-Area Corner Brackets */}
      <div
        className="pointer-events-none absolute inset-x-10 inset-y-5 mx-auto hidden max-w-[1320px] lg:block"
        aria-hidden="true"
      >
        <span className="absolute top-0 left-0 size-4 rounded-tl-sm border-t-2 border-l-2 border-brand-500/30" />
        <span className="absolute top-0 right-0 size-4 rounded-tr-sm border-t-2 border-r-2 border-brand-500/30" />
        <span className="absolute bottom-0 left-0 size-4 rounded-bl-sm border-b-2 border-l-2 border-input/70" />
        <span className="absolute right-0 bottom-0 size-4 rounded-br-sm border-r-2 border-b-2 border-input/70" />
      </div>

      {/* Left Floating Editorial Spec Badges */}
      <div
        className="pointer-events-none absolute top-14 left-10 hidden flex-col gap-3 select-none xl:flex"
        aria-hidden="true"
      >
        <div className="inline-flex -rotate-2 items-center gap-2 rounded-2xl border border-border bg-elevated/90 px-3 py-2 shadow-sm">
          <BadgeCheck size={16} className="shrink-0 text-success-text" />
          <span className="font-mono text-xs font-semibold tracking-[0.8px] text-foreground tabular-nums">
            4K 60fps · 0 Watermark
          </span>
        </div>
        <div className="ml-6 inline-flex rotate-1 items-center gap-2 rounded-2xl border border-border bg-elevated/90 px-3 py-2 shadow-sm">
          <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
            <span className="h-2 w-1 rounded-full bg-brand-500" />
            <span className="h-3.5 w-1 rounded-full bg-brand-amber" />
            <span className="h-2.5 w-1 rounded-full bg-track-audio" />
            <span className="h-3 w-1 rounded-full bg-track-video" />
          </span>
          <span className="font-mono text-xs font-semibold tracking-[0.8px] text-ink-2">
            Timeline &amp; Audio
          </span>
        </div>
      </div>

      {/* Right Floating Editorial Spec Badges */}
      <div
        className="pointer-events-none absolute top-14 right-10 hidden flex-col items-end gap-3 select-none xl:flex"
        aria-hidden="true"
      >
        <div className="inline-flex rotate-2 items-center gap-2 rounded-2xl border border-border bg-elevated/90 px-3 py-2 shadow-sm">
          <Sparkles size={16} className="shrink-0 text-ai" />
          <span className="font-mono text-xs font-semibold tracking-[0.8px] text-foreground">
            AI Auto-Captions
          </span>
        </div>
        <div className="mr-6 inline-flex -rotate-1 items-center gap-2 rounded-2xl border border-border bg-elevated/90 px-3 py-2 shadow-sm">
          <ArrowLeftRight size={16} className="shrink-0 text-link" />
          <span className="font-mono text-xs font-semibold tracking-[0.8px] text-ink-2 tabular-nums">
            {totalToolsCount} Tools Audited
          </span>
        </div>
      </div>

      <div className="layout-frame relative mx-auto flex max-w-[1360px] flex-col items-center gap-4 pt-8 pb-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-elevated px-4 py-1.5 shadow-sm">
          <span
            className="size-2 rounded-full bg-brand-gradient"
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-semibold tracking-[0.8px] text-ink-2 tabular-nums">
            {totalToolsCount} VERIFIED VIDEO TOOLS
          </span>
        </div>

        <h1 className="max-w-3xl text-balance text-foreground">
          Discover the{" "}
          <span className="text-brand-gradient">
            Best Video Editing Software
          </span>{" "}
          for Your Creative Workflow.
        </h1>

        <p className="max-w-2xl text-sm leading-[22px] text-ink-2 text-pretty">
          Compare pricing, watermark policies, free 4K export limits, and
          hardware support side by side.
        </p>

        <HomeFinder />

        {/* Quick Filter Chips with Icons & Live Counts */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {heroShortcuts.map((item) => {
            const isAi = item.variant === "ai";
            return (
              <Link
                key={item.href}
                prefetch={false}
                href={localePath(item.href)}
                className={
                  isAi
                    ? "inline-flex items-center gap-1.5 rounded-full border border-ai/25 bg-ai-soft-bg px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-ai"
                    : "inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-brand-500 hover:bg-brand-50/60 dark:hover:bg-brand-500/10"
                }
              >
                {item.icon}
                <span>{item.label}</span>
                <span
                  className={
                    isAi
                      ? "rounded-full bg-elevated/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums"
                      : "rounded-full bg-subtle px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-2 tabular-nums"
                  }
                >
                  {item.count}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Popular Direct Shortcuts */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1">
          <span className="font-mono text-xs font-semibold tracking-[0.8px] text-ink-2 uppercase">
            Popular:
          </span>
          {HERO_POPULAR_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              prefetch={false}
              href={localePath(tool.href)}
              className="text-xs font-semibold text-foreground underline decoration-input underline-offset-4 transition-colors hover:text-link"
            >
              {tool.label}
            </Link>
          ))}
          <Link
            href={localePath("/compare")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline"
          >
            <span>Compare Side-by-Side</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
