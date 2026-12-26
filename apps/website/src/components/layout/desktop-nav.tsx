"use client";
import Link from "next/link";
import { localePath } from "@/lib/i18n";
import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { SCENARIO_ITEMS } from "./navigation";
import { HeaderMenu } from "./header-menu";

const triggerClass = (active: boolean) =>
  `group inline-flex h-full items-center gap-1 border-b-2 text-sm font-medium transition-colors hover:text-foreground data-[state=open]:text-foreground focus:outline-none ${
    active
      ? "border-primary text-foreground"
      : "border-transparent text-muted-foreground"
  }`;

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
      <HeaderMenu
        menu={{ kind: "explore", toolCount }}
        className={triggerClass(isExploreActive)}
      >
        <span>Explore</span>
        <ChevronDown
          size={14}
          className="transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </HeaderMenu>

      <Link
        href={localePath("/compare")}
        aria-current={isCompareActive ? "page" : undefined}
        className="h-full"
      >
        Compare
      </Link>

      <HeaderMenu
        menu={{ kind: "alternatives" }}
        className={triggerClass(isAlternativesActive)}
      >
        <span>Alternatives</span>
        <ChevronDown
          size={14}
          className="transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </HeaderMenu>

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
