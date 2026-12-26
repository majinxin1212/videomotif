"use client";
import Link from "next/link";
import { localePath } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowRight,
  ArrowRightLeft,
  ChevronDown,
  Layers,
  SlidersHorizontal,
} from "lucide-react";
import { usePathname } from "next/navigation";
import {
  CATEGORY_ITEMS,
  SCENARIO_ITEMS,
  ALTERNATIVE_ITEMS,
  type NavigationItem,
} from "./navigation";

const triggerClass = (active: boolean) =>
  `group inline-flex h-full items-center gap-1 border-b-2 text-sm font-medium transition-colors hover:text-foreground data-[state=open]:text-foreground focus:outline-none ${
    active
      ? "border-primary text-foreground"
      : "border-transparent text-muted-foreground"
  }`;

function MenuRow({ href, label, description, icon: Icon }: NavigationItem) {
  return (
    <DropdownMenuItem
      asChild
      className="group/item cursor-pointer rounded-xl px-2.5 py-2 focus:bg-subtle focus:text-foreground"
    >
      <Link prefetch={false} href={href} className="flex items-start gap-2.5">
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

export function DesktopNav({ toolCount }: { toolCount: number }) {
  const pathname = usePathname();
  const isExploreActive =
    pathname.includes("/categories") ||
    pathname.includes("/software") ||
    SCENARIO_ITEMS.some((item) => pathname === item.href);
  const isAlternativesActive = pathname.includes("/alternatives");
  const isCompareActive = pathname.includes("/compare");
  const isBlogActive = pathname.includes("/blog");

  return (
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
        <DropdownMenuTrigger className={triggerClass(isAlternativesActive)}>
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
  );
}
