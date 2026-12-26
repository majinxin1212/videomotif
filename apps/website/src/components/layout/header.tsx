"use client";
import Link from "next/link";
import { AccountMenu } from "@/components/auth/account";
import { ArrowLeftRight, Menu, Plus } from "lucide-react";
import { localePath } from "@/lib/i18n";
import { Logo } from "./logo";
import { ThemeSwitcher } from "./theme-switcher";
import { useCompare } from "@/components/directory/compare-context";
import { DesktopNav } from "./desktop-nav";
import { HeaderMenu } from "./header-menu";
import { HeaderSearch } from "./header-search";

function TrayButton() {
  const { selectedSlugs, openModal } = useCompare();
  if (!selectedSlugs.length) return null;
  return (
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
  );
}

export function Header({ toolCount }: { toolCount: number }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-page/95 backdrop-blur-md">
      <div className="layout-frame mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-1 sm:gap-4">
        <div className="flex h-full items-center gap-4 xl:gap-7">
          <Logo />

          <DesktopNav toolCount={toolCount} />
        </div>
        <div className="flex items-center gap-0.5 sm:gap-2">
          <HeaderSearch />
          <TrayButton />
          <AccountMenu />
          <Link
            href={localePath("/submit")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-foreground px-2 sm:px-3.5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            <Plus
              className="hidden min-[360px]:inline"
              size={15}
              strokeWidth={2.25}
            />
            <span>Submit</span>
          </Link>

          <ThemeSwitcher />

          <div className="lg:hidden">
            <HeaderMenu
              menu={{ kind: "mobile", toolCount }}
              className="grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-subtle hover:text-foreground"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </HeaderMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
