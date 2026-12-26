"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, LogOut, Files, ReceiptText, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Account = createContext<string | null>(null);
export function useAccountEmail() {
  return useContext(Account);
}

// Keep the public directory statically renderable. The UI only receives
// the verified email; protected pages independently check the server session.
export function AccountProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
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
  }, []);
  return <Account.Provider value={email}>{children}</Account.Provider>;
}

function AccountItems({ email }: { email: string }) {
  const [logout, setLogout] = useState<"idle" | "pending" | "failed">("idle");
  async function signOut() {
    setLogout("pending");
    try {
      const response = await fetch("/auth/signout", { method: "POST" });
      if (response.ok) {
        try {
          for (const path of ["/submit", "/advertise"])
            localStorage.removeItem("vm-draft:" + path);
        } catch {
          /* Browser storage disabled. */
        }
        window.location.replace("/");
        return;
      }
    } catch {
      // Keep the menu open so the user can retry.
    }
    setLogout("failed");
  }

  return (
    <>
      <div className="truncate px-3 py-2 text-xs text-ink-2" title={email}>
        {email}
      </div>
      <DropdownMenuItem asChild className="rounded-lg px-3 py-3">
        <Link href="/submissions" prefetch={false}>
          <Files /> My submissions
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild className="rounded-lg px-3 py-3">
        <Link href="/payment" prefetch={false}>
          <ReceiptText /> My orders
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem
        onSelect={(event) => {
          event.preventDefault();
          void signOut();
        }}
        disabled={logout === "pending"}
        className="w-full cursor-pointer rounded-lg px-3 py-3"
      >
        <LogOut /> {logout === "pending" ? "Signing out…" : "Sign out"}
      </DropdownMenuItem>
      {logout === "failed" && (
        <p role="alert" className="px-3 py-2 text-xs text-danger-text">
          Couldn’t sign out. Please try again.
        </p>
      )}
    </>
  );
}

export function AccountMenu({ mobile = false }: { mobile?: boolean }) {
  const email = useAccountEmail();
  const pathname = usePathname();
  const href =
    pathname === "/advertise" || pathname === "/submit"
      ? "/login?next=" + pathname
      : "/login";
  if (mobile)
    return (
      <>
        {email ? (
          <AccountItems email={email} />
        ) : (
          <DropdownMenuItem asChild className="rounded-lg px-3 py-3">
            <a href={href}>
              <LogIn /> Sign in
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator className="my-1.5" />
      </>
    );
  return (
    <div className="hidden lg:flex">
      {email ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Account menu"
            className="relative flex size-9 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-700 hover:border-brand-500"
          >
            {email[0].toUpperCase()}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="w-60 rounded-xl bg-elevated p-1.5 shadow-card"
          >
            <AccountItems email={email} />
          </DropdownMenuContent>
        </DropdownMenu>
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
