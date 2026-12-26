import Image from "next/image";
import { PanelsTopLeft, type LucideIcon } from "lucide-react";
import type { PaymentSku } from "@/lib/payments/types";

const art: Record<PaymentSku, string> = {
  "submit:fastpass": "fastpass-48h",
  "submit:featured": "featured-30d",
  "sponsor:1m": "sponsor-1m",
  "sponsor:3m": "sponsor-3m",
  "sponsor:6m": "sponsor-6m",
};

export function StatusBadge({
  label,
  icon: Icon,
  color,
}: {
  label: string;
  icon: LucideIcon;
  color: string;
}) {
  // Browser translation can replace text nodes. Remount the badge on change.
  return (
    <span
      key={label}
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium max-[360px]:px-2 ${color}`}
    >
      <Icon aria-hidden size={14} className="max-[360px]:hidden" />
      <span>{label}</span>
    </span>
  );
}

export function dateText(date: string, time = false) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...(time
      ? { hour: "numeric", minute: "2-digit", timeZoneName: "short" }
      : {}),
  });
}

export function PlanProduct({
  title,
  subtitle,
  sku,
  large = false,
}: {
  title: string;
  subtitle: string;
  sku?: PaymentSku;
  large?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 items-center ${large ? "gap-4 sm:gap-5" : "gap-3"}`}
    >
      {sku ? (
        <Image
          src={`/plans/${art[sku]}.webp`}
          alt=""
          width={large ? 96 : 48}
          height={large ? 96 : 48}
          className={`shrink-0 border ${large ? "size-16 rounded-xl sm:size-24 sm:rounded-2xl" : "size-10 rounded-lg max-[360px]:hidden sm:size-12 sm:rounded-xl"}`}
        />
      ) : (
        <div
          aria-hidden
          className={`grid shrink-0 place-items-center border border-brand-200 bg-brand-50 text-link dark:border-brand-500/30 dark:bg-brand-500/10 ${large ? "size-16 rounded-xl sm:size-24 sm:rounded-2xl" : "size-10 rounded-lg max-[360px]:hidden sm:size-12 sm:rounded-xl"}`}
        >
          <PanelsTopLeft size={large ? 34 : 20} strokeWidth={1.7} />
        </div>
      )}
      <div className="min-w-0">
        {large ? (
          <h2 className="text-xl [overflow-wrap:anywhere] sm:text-2xl">
            {title}
          </h2>
        ) : (
          <div
            className="truncate text-sm font-semibold sm:text-[15px]"
            title={title}
          >
            {title}
          </div>
        )}
        <div
          className={`mt-1 text-ink-2 ${large ? "text-sm leading-5" : "text-xs sm:text-[13px]"}`}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
}
