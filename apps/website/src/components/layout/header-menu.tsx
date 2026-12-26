"use client";

import { useRef, useState, type ReactNode } from "react";

export type HeaderMenuProps = {
  menu:
    | { kind: "explore" | "mobile"; toolCount: number }
    | { kind: "alternatives" }
    | { kind: "account"; email: string };
  className: string;
  "aria-label"?: string;
  children: ReactNode;
};

type Activation = "keyboard" | "pointer";
const loadMenu = () => import("./header-dropdown");
function warmMenu() {
  // A speculative request may fail offline. Retry on activation.
  void loadMenu().catch(() => {});
}

export function HeaderMenu({ menu, ...trigger }: HeaderMenuProps) {
  const [active, setActive] = useState<{
    Dropdown: (typeof import("./header-dropdown"))["HeaderDropdown"];
    keyboard: boolean;
  }>();
  const pending = useRef<Activation | null>(null);

  if (active) {
    return (
      <active.Dropdown menu={menu} keyboard={active.keyboard} {...trigger} />
    );
  }

  async function activate(input: Activation) {
    pending.current = input;
    try {
      const { HeaderDropdown } = await loadMenu();
      // Focus may have moved or Escape may have cancelled a slow request.
      if (pending.current) {
        setActive({
          Dropdown: HeaderDropdown,
          keyboard: pending.current === "keyboard",
        });
      }
    } catch (error) {
      console.error("Could not load the navigation menu", error);
    } finally {
      pending.current = null;
    }
  }

  // Keep the server-rendered button and its focus until the first activation.
  return (
    <button
      {...trigger}
      type="button"
      data-slot="dropdown-menu-trigger"
      aria-haspopup="menu"
      aria-expanded={false}
      data-state="closed"
      onPointerEnter={warmMenu}
      onPointerDown={warmMenu}
      onFocus={warmMenu}
      onBlur={() => {
        pending.current = null;
      }}
      onClick={(event) => {
        if (event.ctrlKey) return;
        event.currentTarget.focus({ preventScroll: true });
        void activate(event.detail === 0 ? "keyboard" : "pointer");
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") pending.current = null;
        if (["Enter", " ", "ArrowDown"].includes(event.key)) {
          event.preventDefault();
          void activate("keyboard");
        }
      }}
    />
  );
}
