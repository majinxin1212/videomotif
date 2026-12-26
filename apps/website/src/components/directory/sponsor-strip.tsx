"use client";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { publicSponsor } from "@/lib/submissions/publication";
type Ad = NonNullable<ReturnType<typeof publicSponsor>>;

export function SponsorStrip({ children }: { children?: ReactNode }) {
  const [ads, setAds] = useState<Ad[]>([]);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const response = await fetch("/api/sponsors");
        const rows: Ad[] = await response.json();
        if (!active) return;
        const now = Date.now();
        const live = rows.filter((a) => Date.parse(a.end) > now);
        setAds(live);
        const next = Math.min(
          30000,
          ...live.map((a) => Date.parse(a.end) - now),
        );
        timer = setTimeout(refresh, next);
      } catch {
        if (!active) return;
        setAds([]);
        timer = setTimeout(refresh, 30000);
      }
    }
    void refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  // Reserve the same directory header space for its placeholder and up to three ads.
  const slot = "grid min-h-60 w-full shrink-0 grid-cols-1 lg:w-[420px]";
  if (!ads.length)
    return children ? <div className={slot}>{children}</div> : null;
  const compact = children && ads.length === 3;
  return (
    <aside
      aria-label="Sponsored tools"
      className={
        children ? slot + " auto-rows-fr gap-1.5" : "flex flex-wrap gap-3"
      }
    >
      {ads.map((ad) => (
        <a
          key={ad.slot}
          href={ad.url}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className={`flex min-w-0 flex-[1_1_290px] items-center gap-3 rounded-xl border border-brand-200 bg-elevated shadow-sm hover:border-brand-500 ${compact ? "px-3 py-0.5" : "p-4"}`}
        >
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-white"
            style={{ backgroundColor: ad.accent }}
          >
            {ad.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <strong className="truncate text-sm">{ad.name}</strong>
              <span className="shrink-0 rounded bg-brand-100 px-1.5 text-[10px] font-bold text-brand-700">
                AD
              </span>
            </div>
            <p className="truncate text-xs text-ink-2">{ad.host}</p>
            <p
              className={`line-clamp-2 text-xs text-ink-2 [overflow-wrap:anywhere] ${compact ? "leading-4" : "mt-1 leading-5"}`}
            >
              {ad.tagline}
            </p>
          </div>
          <ArrowUpRight aria-hidden size={16} />
        </a>
      ))}
    </aside>
  );
}
