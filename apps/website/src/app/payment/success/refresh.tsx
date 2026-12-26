"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RefreshPending() {
  const router = useRouter();
  useEffect(() => {
    const timers = [6, 14, 25, 40, 60].map((seconds) =>
      setTimeout(() => router.refresh(), seconds * 1000),
    );
    return () => timers.forEach(clearTimeout);
  }, [router]);
  return null;
}
