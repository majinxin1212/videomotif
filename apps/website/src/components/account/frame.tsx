import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { site } from "@/config/site";
import type { AccountSection } from "@/lib/account/list-links";

export const panel = "rounded-2xl border bg-elevated shadow-card";
export const control =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border bg-elevated px-3 text-sm font-medium transition-colors hover:border-border-strong hover:bg-subtle";

export function AccountFrame({
  section,
  back,
  title,
  mobileTitle,
  badge,
  reference,
  children,
}: {
  section: AccountSection;
  back?: string;
  title: string;
  mobileTitle?: string;
  badge?: ReactNode;
  reference?: string;
  children: ReactNode;
}) {
  const orders = section === "orders";
  const review = section === "review";
  const listTitle = review
    ? "Review queue"
    : orders
      ? "My orders"
      : "My submissions";
  const subject = orders ? "Payment inquiry" : "Submission inquiry";
  const showSupport = !review && (orders || !!back);
  const support = `mailto:${site.contactEmail}?subject=${encodeURIComponent((subject + " " + (reference ?? "")).trim())}`;
  return (
    <div className="min-h-[70vh] bg-subtle text-sm print:min-h-0 print:bg-white">
      <div className="layout-frame mx-auto max-w-[1360px] pb-10 pt-6 sm:pb-14 sm:pt-7">
        <nav
          aria-label="Breadcrumb"
          className="flex h-4 items-center text-xs font-medium text-ink-2 print:hidden"
        >
          <Link
            prefetch={false}
            href={back ?? "/"}
            className="inline-flex min-h-10 items-center gap-1.5 hover:text-link"
          >
            <ArrowLeft size={14} aria-hidden />
            {back ? listTitle : "Home"}
          </Link>
        </nav>
        <div className="mb-5 mt-3 flex min-h-10 items-center justify-between gap-3 sm:mb-6">
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-4">
            <h1 className="text-2xl min-[23.4375rem]:text-[28px] sm:text-4xl">
              {mobileTitle ? (
                <>
                  <span className="sm:hidden">{mobileTitle}</span>
                  <span className="hidden sm:inline">{title}</span>
                </>
              ) : (
                title
              )}
            </h1>
            {badge}
          </div>
          <div
            className={`shrink-0 items-center gap-2 print:hidden ${back ? "hidden sm:flex" : "flex"}`}
          >
            {!back && (
              <Link
                prefetch={false}
                href={orders || review ? "/submissions" : "/payment"}
                className="inline-flex min-h-10 items-center font-medium text-link hover:underline sm:px-3 sm:text-ink-2 sm:hover:text-link"
              >
                {orders || review ? "My submissions" : "My orders"}
              </Link>
            )}
            {showSupport && (
              <a className={control + " max-sm:hidden"} href={support}>
                <Mail size={16} aria-hidden />
                <span className={orders ? "" : "max-md:sr-only"}>
                  Contact support
                </span>
              </a>
            )}
          </div>
        </div>
        {children}
        {showSupport && (
          <a
            href={support}
            className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-ink-2 hover:text-link sm:hidden print:hidden"
          >
            <Mail size={16} aria-hidden />
            Contact support
          </a>
        )}
      </div>
    </div>
  );
}
