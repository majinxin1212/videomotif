"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { site } from "@/config/site";

const intervals = [6, 8, 12, 18, 24, 30];

export function RefreshPending({
  orderNo,
  failed,
}: {
  orderNo: string;
  failed: boolean;
}) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [checking, startTransition] = useTransition();
  const delay = intervals[attempt];
  useEffect(() => {
    if (checking || !delay) return;
    const timer = setTimeout(() => {
      startTransition(() => {
        router.refresh();
        setAttempt((n) => n + 1);
      });
    }, delay * 1000);
    return () => clearTimeout(timer);
  }, [checking, delay, router]);
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-4 text-sm leading-6 text-ink-2 print:hidden"
    >
      {checking ? (
        "Checking payment status…"
      ) : delay ? (
        <>
          {failed && "We couldn’t reach the payment provider. "}
          We’ll check again in about {delay} seconds.
        </>
      ) : (
        <>
          Automatic checks have paused. Refresh below or check My orders later.
          If you were charged,{" "}
          <a
            className="underline"
            href={`mailto:${site.contactEmail}?subject=${encodeURIComponent("Payment confirmation " + orderNo)}`}
          >
            contact support
          </a>
          .
        </>
      )}
    </div>
  );
}
