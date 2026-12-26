"use client";
import Link from "next/link";
import { AccountMenu } from "@/components/auth/account";
import { localePath } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu } from "lucide-react";
import { useState } from "react";
import { useCompare } from "@/components/directory/compare-context";
import { HeaderSearch } from "./header-search";
import {
  CATEGORY_ITEMS,
  SCENARIO_ITEMS,
  type NavigationItem,
} from "./navigation";

function MobileItems({ items }: { items: NavigationItem[] }) {
  return (
    <>
      {items.map(({ href, label, icon: Icon }) => (
        <DropdownMenuItem key={href} asChild className="rounded-xl px-3 py-2">
          <Link
            prefetch={false}
            href={href}
            className="flex items-center gap-2.5"
          >
            <Icon size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium">{label}</span>
          </Link>
        </DropdownMenuItem>
      ))}
    </>
  );
}

export function MobileNav({ toolCount }: { toolCount: number }) {
  const [open, setOpen] = useState(false);
  const { selectedSlugs, openModal } = useCompare();
  return (
    <div className="lg:hidden">
      <DropdownMenu open={open} onOpenChange={setOpen}>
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
          <AccountMenu mobile />
          <HeaderSearch mobile onSearch={() => setOpen(false)} />
          <div className="px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            By scenario
          </div>
          <MobileItems items={SCENARIO_ITEMS} />
          <DropdownMenuSeparator className="my-1.5" />
          <div className="px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            By category &amp; OS
          </div>
          <MobileItems items={CATEGORY_ITEMS} />
          <DropdownMenuItem
            asChild
            className="rounded-xl px-3 py-2 font-medium"
          >
            <Link href={localePath("/categories")}>All Categories</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            asChild
            className="rounded-xl px-3 py-2 font-medium"
          >
            <Link href={localePath("/software")}>
              Filter All Tools ({toolCount})
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuItem asChild className="rounded-xl px-3 py-2">
            <Link href={localePath("/compare")}>Compare Side-by-Side</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl px-3 py-2">
            <Link href={localePath("/alternatives")}>
              Software Alternatives
            </Link>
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
  );
}
