import Link from "next/link";
import { localePath } from "@/lib/i18n";

export default function NotFound() {
  return (
    <div className="layout-frame mx-auto max-w-2xl py-24 text-center space-y-5">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">
        404 · Page not found
      </p>
      <h1>
        We couldn&apos;t find that page
      </h1>
      <p className="text-sm leading-6 text-ink-2">
        Try browsing the full video editing software directory or head back to
        the VideoMotif homepage.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          href={localePath("/")}
          className="btn-brand rounded-md px-4 py-2.5 text-sm font-semibold"
        >
          Back to Home
        </Link>
        <Link
          href={localePath("/software")}
          className="rounded-md border bg-subtle px-4 py-2.5 text-sm font-semibold hover:bg-secondary-active"
        >
          Browse Editors
        </Link>
      </div>
    </div>
  );
}
