import { supportLabel } from "@/data/editor-limits";
import Link from "next/link";
import { localePath } from "@/lib/i18n";
import type { SoftwareEditor } from "@/data/software";
import {
  AlertTriangle,
  CheckCircle2,
  AudioLines,
  Layers,
  Video,
  Sparkles,
  Check,
  X,
} from "lucide-react";
import { panel, card, columns, mono } from "./detail-styles";
import { Status, watermarkLabel } from "./watermark";

export function Overview({ editor }: { editor: SoftwareEditor }) {
  return (
    <>
      <section id="overview" className="scroll-mt-32 grid gap-4 md:grid-cols-2">
        {(
          [
            [
              "Best Fit For",
              editor.bestFor,
              CheckCircle2,
              "text-success-text",
              "bg-success-container",
            ],
            [
              "Skip It If",
              editor.notFor,
              AlertTriangle,
              "text-warning-text",
              "bg-warning-container",
            ],
          ] as const
        ).map(([label, body, Icon, color, bg]) => (
          <div key={label} className={`${card} p-5`}>
            <h2 className={`flex items-center gap-2 ${color}`}>
              <span
                className={`grid size-6 place-items-center rounded-full ${bg}`}
              >
                <Icon size={15} />
              </span>
              {label}
            </h2>
            <p className="mt-2 text-sm/[22px] text-pretty">{body}</p>
          </div>
        ))}
      </section>
      <article className={panel}>
        <h2>{editor.detailIntro?.overviewHeading ?? `What Is ${editor.name}?`}</h2>
        <p className="mt-3 text-sm/[22px] text-pretty text-ink-2">
          {editor.description}
        </p>
      </article>
    </>
  );
}

export function ExportLimits({ editor }: { editor: SoftwareEditor }) {
  const limits = [
    [
      editor.limitedFreeAccess ? "Free access" : "Permanent Free Plan",
      editor.hasFreePlan === null
        ? "Not verified"
        : editor.limitedFreeAccess
          ? "Limited free account"
          : editor.hasFreePlan ? "Free tier available" : "No permanent free plan",
      editor.freePlanSummary,
    ],
    [
      "Watermark Conditions",
      editor.watermark === "Trial only" &&
      /during .*trial/i.test(editor.watermarkConditions)
        ? "Clean exports during trial"
        : watermarkLabel(editor.watermark),
      editor.watermarkConditions,
    ],
    [
      "Export Resolution",
      editor.freeExportMax === "No free plan"
        ? "Paid export"
        : `Free export: ${editor.freeExportMax}`,
      `1080p supported: ${supportLabel(editor.supports1080p)} · 4K supported: ${supportLabel(editor.supports4k)}`,
    ],
    [
      "AI Features & Quota",
      `AI editing: ${supportLabel(editor.aiEditing)} · Auto captions: ${supportLabel(editor.autoCaptions)}`,
      editor.aiQuota,
    ],
  ];
  return (
    <section id="export-limits" className={`${panel} scroll-mt-32`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{editor.detailIntro?.exportHeading ?? "Free Plan, Watermark & Export Limits"}</h2>
        <span className={`${mono} text-ink-muted`}>
          {editor.testStatus === "hands-on" ? "Tested" : "Sources checked"} {editor.checkedAt}
        </span>
      </div>
      <div className={columns}>
        {limits.map(([label, title, body]) => (
          <div
            key={label}
            className="space-y-1.5 rounded-2xl border bg-subtle p-4"
          >
            <div
              className={`${mono} flex flex-wrap items-center justify-between gap-2`}
            >
              <span className="text-ink-muted uppercase">{label}</span>
              {label === "Watermark Conditions" &&
                title !== watermarkLabel(editor.watermark) && (
                  <Status value={editor.watermark} />
                )}
            </div>
            <h3>{title}</h3>
            <p className="text-pretty text-ink-2">{body}</p>
          </div>
        ))}
      </div>
      {editor.detailIntro?.exportLink && (
        <Link
          href={localePath(editor.detailIntro.exportLink.href)}
          className="mt-4 inline-block text-sm font-semibold text-link hover:underline"
        >
          {editor.detailIntro.exportLink.label}
        </Link>
      )}
    </section>
  );
}

function featureIcon(title: string) {
  if (/audio|speech|music|sound|voice/i.test(title)) return AudioLines;
  if (/layer|link|track|timeline/i.test(title)) return Layers;
  if (/camera|record|video|export/i.test(title)) return Video;
  return Sparkles;
}
export function Features({ editor }: { editor: SoftwareEditor }) {
  return (
    <section id="features" className={`${panel} scroll-mt-32`}>
      <h2>Key Features</h2>
      <div className={columns}>
        {editor.keyFeatures.map((feat) => {
          const Icon = featureIcon(feat.title);
          return (
            <div
              key={feat.title}
              className="flex items-start gap-3 rounded-2xl border p-4"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-100 text-[#3e0500] dark:bg-brand-500/20 dark:text-brand-300">
                <Icon size={18} />
              </span>
              <div className="min-w-0">
                <h3>{feat.title}</h3>
                <p className="mt-1 text-pretty text-ink-2">{feat.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Workflow({ editor }: { editor: SoftwareEditor }) {
  return (
    <section className={panel}>
      <h2>{editor.quickSteps.length}-Step Basic Workflow</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-3">
        {editor.quickSteps.map((step, i) => (
          <li key={step} className="rounded-2xl border bg-subtle p-4">
            <span
              className={`${mono} mb-2 grid size-7 place-items-center rounded-full bg-linear-to-br from-brand-500 to-brand-amber text-white`}
            >
              {i + 1}
            </span>
            <p className="text-pretty">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Tradeoffs({ editor }: { editor: SoftwareEditor }) {
  return (
    <section className={panel}>
      <h2>Strengths &amp; Trade-offs</h2>
      <div className={columns}>
        {(
          [
            [
              "Strengths",
              editor.pros,
              Check,
              "text-success-text",
              "border-success/20 bg-success-container/40",
            ],
            ["Trade-offs", editor.cons, X, "text-danger-text", "bg-subtle"],
          ] as const
        ).map(([label, items, Icon, color, bg]) => (
          <div key={label} className={`rounded-2xl border p-4 ${bg}`}>
            <h3 className={color}>{label}</h3>
            <ul className="mt-2.5 space-y-2">
              {items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Icon className={`mt-0.5 shrink-0 ${color}`} size={16} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
