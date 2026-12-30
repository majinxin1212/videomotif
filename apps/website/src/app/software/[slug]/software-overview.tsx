import { freePlatformLabel, exportSources, resolutionSummary, outputSummary, supportLabel, verificationLabel } from "@/data/editor-limits";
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
import { watermarkLabel } from "./watermark";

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
  const resolutions = resolutionSummary(editor);
  const sources = exportSources(editor);
  const features = [
    editor.aiEditing !== null && `AI editing: ${supportLabel(editor.aiEditing)}`,
    editor.autoCaptions !== null && `Auto captions: ${supportLabel(editor.autoCaptions)}`,
  ].filter(Boolean).join(" · ");
  const tip = editor.detailIntro?.editingTip;
  const quota = editor.aiQuota === "Not specified" ? "" : editor.aiQuota;
  const limits: [string, string, string, string?][] = [
    [
      "Free access",
      editor.hasFreePlan === null
        ? ""
        : editor.limitedFreeAccess
          ? "Limited free account"
          : editor.hasFreePlan ? freePlatformLabel(editor) ?? "Free tier available" : "No permanent free plan",
      editor.freePlanSummary,
    ],
    [
      "Watermarks",
      editor.watermark === "Not verified" ? "" : watermarkLabel(editor.watermark),
      editor.watermarkConditions,
    ],
    [
      "Output limits",
      editor.freeExportMax === "Not verified" ? "" : outputSummary(editor.freeExportMax),
      resolutions ? `Across all plans and modes · ${resolutions}` : "",
      editor.outputNote,
    ],
    [
      editor.aiEditing || editor.autoCaptions ? "AI and workflow notes" : "Workflow notes",
      features,
      quota || tip || "",
      quota ? tip : undefined,
    ],
  ];
  return (
    <section id="export-limits" className={`${panel} scroll-mt-32`}>
      <h2>{editor.detailIntro?.exportHeading ?? "Free Plan, Watermark & Export Limits"}</h2>
      <div className={columns}>
        {limits.map(([label, title, body, note]) => title || body || note ? (
          <div
            key={label}
            className="space-y-1.5 rounded-2xl border bg-subtle p-4"
          >
            {title && <p className="text-sm text-ink-muted">{label}</p>}
            <h3>{title || label}</h3>
            {note && <p className="text-pretty text-ink-2">{note}</p>}
            {body && <p className={note ? "text-sm text-ink-muted" : "text-pretty text-ink-2"}>{body}</p>}
          </div>
        ) : null)}
      </div>
      {sources.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-semibold">Watermark and output sources ({sources.length})</summary>
          <ul className="mt-2 space-y-1">
            {sources.map(({ href, label }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer"
                  className="text-link underline underline-offset-4 hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
      {editor.sampleExport && (
        <section className="mt-5 space-y-2 rounded-2xl border p-4" aria-label="Sample export">
          <div className={`${mono} text-ink-muted`}>Sample export · {editor.sampleExport.date} · {editor.sampleExport.environment}</div>
          <h3>{editor.sampleExport.workflow}</h3>
          <p className="text-sm/[22px] text-ink-2">{editor.sampleExport.result}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm">
            {editor.sampleExport.files.map(({ name, label }) => (
              <li key={name}>
                <a href={`/export-tests/${name}`} download className="text-link underline underline-offset-4 hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {editor.detailIntro?.exportLink && (
        <Link
          href={localePath(editor.detailIntro.exportLink.href)}
          className="mt-4 inline-block text-sm font-semibold text-link hover:underline"
        >
          {editor.detailIntro.exportLink.label}
        </Link>
      )}
      <details className="mt-4 text-sm text-ink-muted">
        <summary className="cursor-pointer hover:text-link">How we checked these details</summary>
        <p className="mt-2">
          <span className="block">{verificationLabel(editor)}</span> {editor.verificationNote}{" "}
          <Link href={localePath("/how-we-pick")} className="underline underline-offset-4">
            Our research method
          </Link>
        </p>
      </details>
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
                {feat.command && (
                  <code tabIndex={0} className="mt-3 block rounded-lg bg-brand-100 p-3 text-sm whitespace-pre overflow-x-auto select-all dark:bg-brand-500/20">
                    {feat.command}
                  </code>
                )}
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
