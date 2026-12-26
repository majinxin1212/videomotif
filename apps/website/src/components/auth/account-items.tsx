import { useState } from "react";
import Link from "next/link";
import { LogIn, LogOut, Files, ReceiptText } from "lucide-react";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAccountEmail, useSignInHref } from "./account";

export function AccountItems({ email }: { email: string }) {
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

export function MobileAccountItems() {
  const email = useAccountEmail();
  const href = useSignInHref();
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
}
