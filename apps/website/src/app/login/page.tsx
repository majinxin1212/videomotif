import Link from "next/link";
import { redirect } from "next/navigation";
import { loginDestination } from "@/lib/auth/identity";
import { accountEmail } from "@/lib/auth/server";
import { pageMetadata } from "@/lib/metadata";
import { LoginForm } from "./login-form";

export const metadata = pageMetadata(
  "/login",
  "Sign in | VideoMotif",
  "Sign in to view your VideoMotif orders.",
  { noIndex: true },
);

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const next = loginDestination(params.next);
  const email = await accountEmail(true).catch(() => null);
  if (email) redirect(next);

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-subtle px-4 py-10 sm:py-16">
      <div className="w-full max-w-[440px]">
        <div className="rounded-2xl border bg-elevated p-6 shadow-card sm:p-9">
          <LoginForm next={next} callbackError={params.error === "callback"} />
        </div>
        <div className="mt-5 flex justify-center gap-5 text-xs font-medium text-ink-2">
          <Link href="/privacy" className="hover:underline">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms of service
          </Link>
        </div>
      </div>
    </div>
  );
}
