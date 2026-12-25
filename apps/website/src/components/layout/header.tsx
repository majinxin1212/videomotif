"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowRightLeft,
  BadgeCheck,
  ChevronDown,
  Clapperboard,
  Code2,
  Cpu,
  Film,
  Globe,
  Laptop,
  Layers,
  Menu,
  MonitorPlay,
  PlayCircle,
  Plus,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Wand2,
} from "lucide-react";
import { localePath } from "@/lib/i18n";
import { Logo } from "./logo";
import { ThemeSwitcher } from "./theme-switcher";
import { useCompare } from "@/components/directory/compare-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * One primary dropdown ("Explore") replaces the old Categories + Best Picks
 * pair: left column = scenario shortlists, right column = category / OS pages.
 * The retired "Free 4K Export Editors" category now lives as a filter link
 * (/software?free=1&noWatermark=1&res=4k) inside the shortlist column.
 */
const SCENARIO_ITEMS = [
  {
    href: localePath("/best-free-video-editing-software"),
    label: "Best Free Video Editors",
    description: "Clean 4K & 1080p exports, no watermark",
    icon: BadgeCheck,
  },
  {
    href: localePath("/best-video-editing-software-for-beginners"),
    label: "Best for Beginners",
    description: "Fast first cuts with low learning curve",
    icon: Clapperboard,
  },
  {
    href: localePath("/best-video-editing-software-for-youtube"),
    label: "Best for YouTube & Shorts",
    description: "Long-form 4K timelines & 9:16 workflows",
    icon: PlayCircle,
  },
  {
    href: localePath("/ai-video-editors"),
    label: "Best AI Video Editors",
    description: "Tested caption accuracy & free AI quotas",
    icon: Sparkles,
  },
  {
    href: localePath("/online-video-editors"),
    label: "Best Online Video Editors",
    description: "Browser speed, upload limits & login rules",
    icon: Globe,
  },
];

const SCENARIO_PATHS = [
  "/best-free-video-editing-software",
  "/best-video-editing-software-for-beginners",
  "/best-video-editing-software-for-youtube",
  "/ai-video-editors",
  "/online-video-editors",
];

const CATEGORY_ITEMS = [
  {
    href: localePath("/categories/professional-video-editors"),
    label: "Professional NLEs",
    description: "Multi-track timeline, color & audio",
    icon: Film,
  },
  {
    href: localePath("/categories/ai-video-generators"),
    label: "AI Video Generators",
    description: "Text-to-video, avatars & auto-clips",
    icon: Wand2,
  },
  {
    href: localePath("/categories/screen-recorders"),
    label: "Screen Recorders",
    description: "Tutorials, async demos & OBS",
    icon: MonitorPlay,
  },
  {
    href: localePath("/categories/mobile-video-editors"),
    label: "Mobile & iPad Editors",
    description: "iOS, iPadOS & Android workflows",
    icon: Smartphone,
  },
  {
    href: localePath("/categories/open-source-video-editors"),
    label: "Open Source Editors",
    description: "100% free: Kdenlive, Shotcut, OBS",
    icon: Code2,
  },
  {
    href: localePath("/categories/mac-video-editors"),
    label: "Mac & Apple Silicon",
    description: "Native macOS & M-series editors",
    icon: Laptop,
  },
  {
    href: localePath("/categories/windows-video-editors"),
    label: "Windows PC Editors",
    description: "Native Windows 10 & 11 software",
    icon: Cpu,
  },
];

/**
 * Anchor text is deliberately exact-match ("CapCut alternative") because these
 * three pages target the highest-intent escape queries in the keyword plan.
 */
const ALTERNATIVE_ITEMS = [
  {
    href: localePath("/alternatives/capcut"),
    label: "CapCut Alternatives",
    description: "Skip CapCut Pro paywalls on captions & effects",
    icon: ArrowRightLeft,
  },
  {
    href: localePath("/alternatives/descript"),
    label: "Descript Alternatives",
    description: "Text-based editing without the monthly bill",
    icon: Sparkles,
  },
  {
    href: localePath("/alternatives/loom"),
    label: "Loom Alternatives",
    description: "No 5-minute cap, no watermark on free",
    icon: MonitorPlay,
  },
];

const triggerClass = (active: boolean) =>
  `group inline-flex h-full items-center gap-1 border-b-2 text-sm font-medium transition-colors hover:text-foreground data-[state=open]:text-foreground focus:outline-none ${
    active
      ? "border-primary text-foreground"
      : "border-transparent text-muted-foreground"
  }`;

function MenuRow({
  href,
  label,
  description,
  icon: Icon,
}: {
  href: string;
  label: string;
  description: string;
  icon: typeof Film;
}) {
  return (
    <DropdownMenuItem
      asChild
      className="group/item cursor-pointer rounded-xl px-2.5 py-2 focus:bg-subtle focus:text-foreground"
    >
      <Link href={href} className="flex items-start gap-2.5">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-subtle text-muted-foreground transition-colors group-hover/item:border-primary/35 group-hover/item:bg-brand-50 group-hover/item:text-primary dark:group-hover/item:bg-brand-500/15">
          <Icon size={15} />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold leading-snug text-foreground transition-colors group-hover/item:text-primary">
            {label}
          </span>
          <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
            {description}
          </span>
        </span>
      </Link>
    </DropdownMenuItem>
  );
}

export function Header({ toolCount }: { toolCount: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const { selectedSlugs, openModal } = useCompare();
  const [searchQuery, setSearchQuery] = useState("");

  const isExploreActive =
    pathname.includes("/categories") ||
    pathname.includes("/software") ||
    SCENARIO_PATHS.some((p) => pathname.includes(p));
  const isAlternativesActive = pathname.includes("/alternatives");
  const isCompareActive = pathname.includes("/compare");
  const isBlogActive = pathname.includes("/blog");
  const free4kHref = localePath("/software?free=1&noWatermark=1&res=4k");

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    const target = trimmed
      ? `${localePath("/software")}?q=${encodeURIComponent(trimmed)}`
      : localePath("/software");
    router.push(target);
    setSearchQuery("");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-page/95 backdrop-blur-md">
      <div className="layout-frame mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4">
        <div className="flex h-full items-center gap-7">
          <Logo />

          <nav
            className="hidden lg:flex h-full items-center gap-6"
            aria-label="Primary"
          >
            <DropdownMenu>
              <DropdownMenuTrigger className={triggerClass(isExploreActive)}>
                <span>Explore</span>
                <ChevronDown
                  size={14}
                  className="transition-transform duration-200 group-data-[state=open]:rotate-180"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={10}
                className="w-[640px] rounded-2xl border border-border/80 bg-elevated p-3 shadow-xl shadow-black/8 dark:shadow-black/50"
              >
                <div className="mb-2 flex items-center justify-between px-2.5 pt-0.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Find your editor
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {toolCount} VERIFIED TOOLS
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/80">
                      By scenario
                    </div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {SCENARIO_ITEMS.map((item) => (
                        <MenuRow key={item.href} {...item} />
                      ))}
                      <MenuRow
                        href={free4kHref}
                        label="Free 4K · No Watermark"
                        description="Pre-filtered $0 tier with clean 4K export"
                        icon={SlidersHorizontal}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/80">
                      By category &amp; OS
                    </div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {CATEGORY_ITEMS.map((item) => (
                        <MenuRow key={item.href} {...item} />
                      ))}
                    </div>
                  </div>
                </div>

                <DropdownMenuSeparator className="my-2" />

                <div className="grid grid-cols-2 gap-1.5">
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-xl bg-subtle/70 px-3 py-2 focus:bg-subtle"
                  >
                    <Link
                      href={localePath("/categories")}
                      className="flex items-center justify-between text-xs font-semibold text-foreground"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Layers size={13} className="text-primary" />
                        <span>All {CATEGORY_ITEMS.length} categories</span>
                      </span>
                      <ArrowRight size={13} className="text-primary" />
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-xl bg-subtle/70 px-3 py-2 focus:bg-subtle"
                  >
                    <Link
                      href={localePath("/software")}
                      className="flex items-center justify-between text-xs font-semibold text-foreground"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <SlidersHorizontal size={13} className="text-primary" />
                        <span>Filter all {toolCount} tools</span>
                      </span>
                      <ArrowRight size={13} className="text-primary" />
                    </Link>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href={localePath("/compare")}
              aria-current={isCompareActive ? "page" : undefined}
              className="h-full"
            >
              Compare
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger
                className={triggerClass(isAlternativesActive)}
              >
                <span>Alternatives</span>
                <ChevronDown
                  size={14}
                  className="transition-transform duration-200 group-data-[state=open]:rotate-180"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={10}
                className="w-[420px] rounded-2xl border border-border/80 bg-elevated p-3 shadow-xl shadow-black/8 dark:shadow-black/50"
              >
                <div className="mb-2 flex items-center justify-between px-2.5 pt-0.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Switching from another tool?
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    ESCAPE GUIDES
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-0.5">
                  {ALTERNATIVE_ITEMS.map((item) => (
                    <MenuRow key={item.href} {...item} />
                  ))}
                </div>

                <DropdownMenuSeparator className="my-2" />

                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-xl bg-subtle/70 px-3 py-2 focus:bg-subtle"
                >
                  <Link
                    href={localePath("/alternatives")}
                    className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowRightLeft size={13} className="text-primary" />
                      <span>All Alternatives &amp; Switch Guides</span>
                    </span>
                    <ArrowRight size={13} className="shrink-0 text-primary" />
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href={localePath("/blog")}
              aria-current={isBlogActive ? "page" : undefined}
              className="h-full"
            >
              Blog
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="relative hidden md:flex items-center"
          >
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 text-muted-foreground"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools..."
              aria-label="Search video tools"
              className="h-9 w-40 xl:w-52 rounded-lg border border-border bg-subtle pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-elevated focus:outline-none"
            />
          </form>

          {selectedSlugs.length > 0 && (
            <button
              type="button"
              onClick={openModal}
              aria-label={`Open comparison tray (${selectedSlugs.length} selected)`}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand-300 bg-brand-50 px-3 text-xs font-semibold text-brand-700 transition-colors hover:border-brand-500 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-300"
            >
              <ArrowLeftRight size={13} />
              <span>Tray</span>
              <span className="rounded-full bg-brand-500 px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none text-white tabular-nums">
                {selectedSlugs.length}
              </span>
            </button>
          )}

          <Link
            href={localePath("/submit")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-foreground px-3.5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Plus size={15} strokeWidth={2.25} />
            <span>Submit</span>
          </Link>

          <ThemeSwitcher />

          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger
                className="grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-subtle hover:text-foreground"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-72 rounded-2xl border border-border/80 bg-elevated p-2 shadow-xl shadow-black/10 dark:shadow-black/50"
              >
                <form
                  onSubmit={handleSearchSubmit}
                  role="search"
                  className="relative mb-1.5 flex items-center px-1 pt-1 md:hidden"
                >
                  <Search
                    size={14}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 text-muted-foreground"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search video tools..."
                    aria-label="Search video tools"
                    className="h-9 w-full rounded-lg border border-border bg-subtle pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-elevated focus:outline-none"
                  />
                </form>

                <div className="px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  By scenario
                </div>
                {SCENARIO_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem
                      key={item.href}
                      asChild
                      className="rounded-xl px-3 py-2"
                    >
                      <Link href={item.href} className="flex items-center gap-2.5">
                        <Icon size={14} className="text-muted-foreground" />
                        <span className="text-xs font-medium">{item.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuItem asChild className="rounded-xl px-3 py-2">
                  <Link
                    href={free4kHref}
                    className="flex items-center gap-2.5"
                  >
                    <SlidersHorizontal size={14} className="text-muted-foreground" />
                    <span className="text-xs font-medium">
                      Free 4K · No Watermark
                    </span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1.5" />
                <div className="px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  By category &amp; OS
                </div>
                {CATEGORY_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem
                      key={item.href}
                      asChild
                      className="rounded-xl px-3 py-2"
                    >
                      <Link href={item.href} className="flex items-center gap-2.5">
                        <Icon size={14} className="text-muted-foreground" />
                        <span className="text-xs font-medium">{item.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuItem asChild className="rounded-xl px-3 py-2 font-medium">
                  <Link href={localePath("/categories")}>All Categories</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-xl px-3 py-2 font-medium">
                  <Link href={localePath("/software")}>Filter All Tools ({toolCount})</Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1.5" />
                <DropdownMenuItem asChild className="rounded-xl px-3 py-2">
                  <Link href={localePath("/compare")}>Compare Side-by-Side</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-xl px-3 py-2">
                  <Link href={localePath("/alternatives")}>Software Alternatives</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="rounded-xl px-3 py-2">
                  <Link href={localePath("/blog")}>Blog</Link>
                </DropdownMenuItem>
                {selectedSlugs.length > 0 && (
                  <DropdownMenuItem
                    onClick={openModal}
                    className="rounded-xl px-3 py-2 font-semibold text-brand-700 dark:text-brand-300"
                  >
                    Open Compare Tray ({selectedSlugs.length})
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator className="my-1.5" />
                <DropdownMenuItem
                  asChild
                  className="rounded-xl px-3 py-2 font-semibold text-primary"
                >
                  <Link href={localePath("/advertise")}>Feature Your Tool</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
