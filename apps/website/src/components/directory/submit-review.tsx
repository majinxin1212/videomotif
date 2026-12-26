import {
  FREE_REVIEW_RANGE,
  PAID_REVIEW_RANGE,
  SPONSOR_FROM_MONTHLY,
} from "@/config/pricing";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Download,
  Droplet,
} from "lucide-react";
import { useState } from "react";
import { localePath } from "@/lib/i18n";

const checks = [
  {
    label: "Pricing",
    icon: Banknote,
    title: "Pricing & Plans Check",
    example: "Free + $12/mo Pro",
    body: "Editors test your free tier limits, trial rules, and actual checkout pricing so users see real total cost with zero hidden paywalls.",
    tip: "Add pricing URL in Additional Info",
    field: "pricingUrl",
  },
  {
    label: "Export",
    icon: Download,
    title: "Export Limits Check",
    example: "1080p MP4 · No cap",
    body: "We run a real project export to confirm max resolution, duration/file-size caps, and supported formats for every plan.",
    tip: "Set Max Free Export in Additional Info",
    field: "freeExportMax",
  },
  {
    label: "Watermark",
    icon: Droplet,
    title: "Watermark Rules Check",
    example: "Clean free export",
    body: "We inspect exported frames to verify whether a watermark appears on free exports, trial runs, or specific templates.",
    tip: "Declare Watermark Policy in Additional Info",
    field: "watermark",
  },
];

export function SubmitReview({ onFill }: { onFill: (field: string) => void }) {
  const [active, setActive] = useState(checks[0]);
  return (
    <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
      <section className="space-y-3.5 rounded-2xl border bg-elevated/95 p-5 shadow-sm backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <span className="rounded-full border bg-subtle px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase">
            Editorial Review
          </span>
          <span className="text-[11px] text-muted-foreground">
            {FREE_REVIEW_RANGE} / {PAID_REVIEW_RANGE}
          </span>
        </div>
        <h2>
          What Our Editors Verify
        </h2>
        <div
          role="group"
          aria-label="Review criteria"
          className="flex rounded-xl border bg-subtle p-1"
        >
          {checks.map((item) => (
            <button
              key={item.field}
              type="button"
              aria-pressed={active === item}
              onClick={() => setActive(item)}
              className="flex grow items-center justify-center gap-1 rounded-lg border border-transparent py-1.5 text-xs font-medium text-ink-2 hover:text-foreground aria-pressed:border-border aria-pressed:bg-elevated aria-pressed:text-foreground aria-pressed:shadow-sm"
            >
              <item.icon
                size={14}
                className={
                  item === active ? "text-brand-500" : "text-muted-foreground"
                }
              />
              {item.label}
            </button>
          ))}
        </div>
        <div
          className="space-y-2 rounded-xl border bg-subtle p-3.5"
          aria-live="polite"
        >
          <h3>{active.title}</h3>
          <span className="inline-block rounded-full border bg-elevated px-2.5 py-0.5 font-mono text-[11px] font-semibold">
            Verified: {active.example}
          </span>
          <p className="text-[13px] leading-5 text-ink-2">{active.body}</p>
          <div className="flex items-center justify-between gap-2 pt-2.5">
            <span className="font-mono text-[11px] text-muted-foreground">
              {active.tip}
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300"
              onClick={() => onFill(active.field)}
            >
              Fill <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </section>
      <section className="relative isolate grid gap-2 overflow-hidden rounded-2xl border border-brand-200 bg-linear-to-br/srgb from-brand-50 via-white to-brand-100/80 p-5 text-[#101217] shadow-sm dark:brightness-90">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[url('/submit-silk.jpg')] bg-cover bg-bottom opacity-35" 
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-b/srgb from-white/80 via-brand-50/75 to-brand-100/80"
        />
        <span className="inline-block w-fit rounded-full border border-brand-200 bg-brand-100 px-2.5 py-0.5 font-mono text-xs font-semibold tracking-wider uppercase">
          Sponsor Slots · From {SPONSOR_FROM_MONTHLY}
        </span>
        <h2>
          Want ongoing top placement?
        </h2>
        <p className="text-[13px] leading-5 text-[#3f4451]">
          Book a dedicated sponsor card across the homepage, software directory,
          and competitor alternatives pages — permanent listing included.
        </p>
        <Link
          href={localePath("/advertise")}
          className="mt-2 w-fit inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#101217] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-600"
        >
          View Sponsor Slots <ArrowRight size={16} />
        </Link>
      </section>
    </aside>
  );
}
