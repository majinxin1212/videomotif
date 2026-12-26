"use client";

import Link from "next/link";

export default function ProfileError({ reset }: { reset: () => void }) {
  return (
    <main className="layout-frame min-h-[60vh] py-16">
      <h1 className="text-2xl font-semibold">We couldn’t load this profile</h1>
      <p role="alert" className="my-4 text-ink-2">
        The directory is temporarily unavailable. Try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="btn-brand min-h-11 rounded-lg px-5"
      >
        Try again
      </button>
      <Link href="/software" className="ml-5 text-link underline">
        Browse software
      </Link>
    </main>
  );
}
