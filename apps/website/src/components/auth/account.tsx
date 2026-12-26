"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { UserRound } from "lucide-react";
import { HeaderMenu } from "@/components/layout/header-menu";

const Account = createContext<string | null>(null);
export function useAccountEmail() {
  return useContext(Account);
}

// Keep the public directory statically renderable. The UI only receives
// the verified email; protected pages independently check the server session.
export function AccountProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  // Server Action redirects keep the root layout mounted. Refresh on leaving login.
  const onLoginPage = usePathname() === "/login";
  useEffect(() => {
    let active = true;
    let previous: string | null | undefined;
    let formOwner: string | null = null;
    async function refresh() {
      try {
        const response = await fetch("/auth/session", { cache: "no-store" });
        if (!response.ok) return;
        const { email: current } = await response.json();
        if (!active) return;
        if (
          previous !== undefined &&
          previous !== current &&
          (location.pathname.startsWith("/payment") ||
            location.pathname.startsWith("/submissions") ||
            (formOwner &&
              current &&
              current !== formOwner &&
              ["/submit", "/advertise"].includes(location.pathname)))
        ) {
          location.reload();
          return;
        }
        // An expired session must not discard an unfinished form.
        if (current) formOwner = current;
        previous = current;
        setEmail(current);
      } catch {
        // Directory browsing works offline without account controls.
      }
    }
    function visible() {
      if (!document.hidden) void refresh();
    }
    function restored(event: PageTransitionEvent) {
      if (event.persisted) void refresh();
    }
    void refresh();
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("inbox-changed", visible);
    const timer = setInterval(() => {
      if (previous) visible();
    }, 60000);
    window.addEventListener("pageshow", restored);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("inbox-changed", visible);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pageshow", restored);
    };
  }, [onLoginPage]);
  return <Account.Provider value={email}>{children}</Account.Provider>;
}

export function useSignInHref() {
  const pathname = usePathname();
  return pathname === "/advertise" || pathname === "/submit"
    ? "/login?next=" + pathname
    : "/login";
}

export function AccountMenu() {
  const email = useAccountEmail();
  const href = useSignInHref();
  return (
    <div className="hidden lg:flex">
      {email ? (
        <HeaderMenu
          menu={{ kind: "account", email }}
          aria-label="Account menu"
          className="relative flex size-9 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-700 hover:border-brand-500"
        >
          {email[0].toUpperCase()}
        </HeaderMenu>
      ) : (
        <a
          href={href}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium hover:bg-subtle"
        >
          <UserRound size={16} className="hidden xl:block" />
          Sign in
        </a>
      )}
    </div>
  );
}
