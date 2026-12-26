import { useRef, useState, type FocusEvent } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AccountItems } from "@/components/auth/account-items";
import { ExploreItems, AlternativesItems } from "./desktop-menu-items";
import { MobileMenuItems } from "./mobile-nav";
import type { HeaderMenuProps } from "./header-menu";

export function HeaderDropdown({
  menu,
  keyboard,
  ...trigger
}: HeaderMenuProps & { keyboard: boolean }) {
  const [open, setOpen] = useState(true);
  // The opening key preceded Radix's document listener. Subsequent entries
  // use its normal pointer/keyboard tracking.
  const focusFirst = useRef(keyboard);
  function onEntryFocus(event: FocusEvent<HTMLDivElement>) {
    if (!focusFirst.current || event.target !== event.currentTarget) return;
    focusFirst.current = false;
    event.currentTarget
      .querySelector<HTMLElement>('[role="menuitem"]:not([data-disabled])')
      ?.focus({ preventScroll: true });
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger {...trigger} />
      {menu.kind === "explore" && (
        <DropdownMenuContent
          onFocus={onEntryFocus}
          align="start"
          sideOffset={10}
          className="w-[640px] rounded-2xl border border-border/80 bg-elevated p-3 shadow-xl shadow-black/8 dark:shadow-black/50"
        >
          <ExploreItems toolCount={menu.toolCount} />
        </DropdownMenuContent>
      )}
      {menu.kind === "alternatives" && (
        <DropdownMenuContent
          onFocus={onEntryFocus}
          align="start"
          sideOffset={10}
          className="w-[420px] rounded-2xl border border-border/80 bg-elevated p-3 shadow-xl shadow-black/8 dark:shadow-black/50"
        >
          <AlternativesItems />
        </DropdownMenuContent>
      )}
      {menu.kind === "mobile" && (
        <DropdownMenuContent
          onFocus={onEntryFocus}
          align="end"
          sideOffset={8}
          className="w-72 rounded-2xl border border-border/80 bg-elevated p-2 shadow-xl shadow-black/10 dark:shadow-black/50"
        >
          <MobileMenuItems
            toolCount={menu.toolCount}
            onSearch={() => setOpen(false)}
          />
        </DropdownMenuContent>
      )}
      {menu.kind === "account" && (
        <DropdownMenuContent
          onFocus={onEntryFocus}
          align="end"
          sideOffset={10}
          className="w-60 rounded-xl bg-elevated p-1.5 shadow-card"
        >
          <AccountItems email={menu.email} />
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}
