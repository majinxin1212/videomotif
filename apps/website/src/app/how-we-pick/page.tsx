import { serializeJsonLd } from "@/lib/json-ld";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Mail,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { directoryUpdatedAt } from "@/data/directory-dates";
import { site } from "@/config/site";
import { SOFTWARE_LIST } from "@/data/software";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";

const PAGE_TITLE = "How We Compare & Audit Video Editors | VideoMotif";
const PAGE_DESCRIPTION =
  "How VideoMotif compares free access, watermarks, video output, AI credits and subscription costs. See what we checked and how to report a change.";

export const metadata = pageMetadata(
  "/how-we-pick",
  PAGE_TITLE,
  PAGE_DESCRIPTION,
);

const AUDIT_CRITERIA = [
  {
    title: "1. Free access and trials",
    detail: "A free plan can allow editing or live streaming while charging for downloads. We flag limited accounts separately and exclude expiring trials from free plan results.",
  },
  {
    title: "2. Watermarks",
    detail: "Check the output you plan to share. A local recording can be clean while a hosted copy carries branding. A premium asset can also block export entirely.",
  },
  {
    title: "3. Output resolution",
    detail: "We distinguish recording, generation, upload and download limits. General 4K support can require a paid plan or specific hardware. Use the free output field for the unpaid limit.",
  },
  {
    title: "4. Accounts and uploads",
    detail: "We check which steps require sign-in or sending media to a server. Local capture and cloud transcription can have different requirements within one app.",
  },
  {
    title: "5. AI usage",
    detail: "We use published model rates for worked examples. A retry can consume more credits, and a change of duration or resolution can change the quote.",
  },
  {
    title: "6. Billing commitments",
    detail: "Compare the amount charged today with the total commitment. A $20 monthly installment on an annual contract means $240 over twelve months before tax.",
  },
];

export default function HowWePickPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: canonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "How We Pick",
            item: canonicalUrl("/how-we-pick"),
          },
        ],
      },
      {
        "@type": "AboutPage",
        name: "How We Compare Video Editors",
        description: PAGE_DESCRIPTION,
        url: canonicalUrl("/how-we-pick"),
        dateModified: directoryUpdatedAt.methodology,
        isPartOf: {
          "@type": "WebSite",
          name: site.name,
          url: canonicalUrl("/"),
        },
      },
    ],
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <section className="hero-ambient-glow py-7">
        <div className="layout-frame mx-auto max-w-[1120px] space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <Link href={localePath("/")} className="hover:text-foreground">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-foreground">How We Pick</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 rounded-full border bg-elevated px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck size={13} />
            Editorial method · Updated {directoryUpdatedAt.methodology}
          </div>

          <h1 className="max-w-3xl">
            How We Compare Video Editors
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-7 text-ink-2">
            We compare {SOFTWARE_LIST.length} video tools by what you can make,
            what you can save and what you pay. Each profile links to its sources
            and shows when we checked them. Look for the limits that matter to
            your project before starting a trial.
          </p>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1120px] space-y-12 pt-10">
        {/* Six Objective Audit Pillars */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-primary" />
            <h2>
              Six questions we use to compare tools
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {AUDIT_CRITERIA.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border bg-elevated p-5 shadow-card space-y-2"
              >
                <h3 className="flex items-center gap-2 text-foreground">
                  <CheckCircle2 size={15} className="shrink-0 text-primary" />
                  <span>{item.title}</span>
                </h3>
                <p className="text-xs sm:text-sm leading-6 text-ink-2">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Official Verification vs Hands-on Benchmark Separation */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-elevated p-6 shadow-card space-y-3.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <FileCheck2 size={15} />
              Official Docs vs. Hands-On Benchmarks
            </div>
            <h2>
              Transparent Verification Labels
            </h2>
            <p className="text-sm leading-6 text-ink-2">
              We explicitly label every software profile with its current
              verification status, check date, and direct official pricing or
              specification URL:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-6 text-ink-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">
                    Sources checked.
                  </strong>{" "}
                  We start with vendor help, store listings and plan tables. We use
                  AI to help research and draft profiles. Calculations and illustrated
                  summaries are examples. Where a limit remains unclear, we mark it
                  as unverified. A check of a menu or command is described on the
                  relevant page.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Official and third-party sources.</strong>{" "}
                  We link to outside reviews when official guidance leaves a question open.
                  We identify price estimates and distinguish reported results from
                  our own tests. Common export settings alone cannot establish a free plan’s maximum.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">No watermark in sample.</strong>{" "}
                  We downloaded an export and checked the frames for visible branding.
                  The profile links to the source and result so you can compare them.
                  This finding applies only to that workflow. We keep these tools out
                  of the general no-watermark filter.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">No logo in reviewed path or MP4 encoder.</strong>{" "}
                  We checked the linked code for a specific recording, conversion or
                  export step. Other presets, plug-ins and builds can differ.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Reported results.</strong>{" "}
                  These come from published reviews or user reports. Check the
                  edition and workflow in the detail page before relying on a
                  resolution or branding claim. We exclude reported and code-only
                  results from the no-watermark filter. If only one platform
                  has a confirmed clean export, select that platform to include
                  the editor in filtered results.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Hands-on tested.</strong>{" "}
                  We reserve this label for a completed benchmark using a
                  60-second 4K project and a vertical captioning task. Store ratings,
                  when shown, come from the linked marketplace.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border bg-elevated p-6 shadow-card space-y-3.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-warning-text">
              <Scale size={15} />
              Editorial Independence &amp; Monetization
            </div>
            <h2>
              How {site.name} Makes Money
            </h2>
            <p className="text-sm leading-6 text-ink-2">
              {site.name} can earn revenue from directory sponsorships and affiliate links.
              These are our editorial safeguards.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-6 text-ink-2">
              <li className="flex items-start gap-2">
                <AlertTriangle
                  size={15}
                  className="mt-1 shrink-0 text-warning-text"
                />
                <span>
                  <strong className="text-foreground">
                    Zero pay-to-rank in editorial picks:
                  </strong>{" "}
                  Open-source and non-affiliate tools (like DaVinci Resolve
                  Free, Kdenlive, Shotcut, OBS Studio, and iMovie) top our
                  shortlists whenever they deliver the cleanest export value.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle
                  size={15}
                  className="mt-1 shrink-0 text-warning-text"
                />
                <span>
                  <strong className="text-foreground">
                    Mandatory &ldquo;Skip it if&rdquo; trade-offs:
                  </strong>{" "}
                  Every single recommendation — whether free, affiliate, or
                  sponsored — includes concrete reasons to skip that tool.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle
                  size={15}
                  className="mt-1 shrink-0 text-warning-text"
                />
                <span>
                  <strong className="text-foreground">
                    Clear link attributes:
                  </strong>{" "}
                  Commercial affiliate links carry{" "}
                  <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">
                    rel=&quot;sponsored&quot;
                  </code>{" "}
                  and dedicated partner slots are explicitly labeled.
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Corrections & Re-audit Cadence */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border bg-subtle/80 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="text-foreground">
              Spot an Outdated Export Limit or Pricing Change?
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-ink-2">
              Plans change by region, platform and date. Send the product name,
              plan, device and a public source link so we can check the relevant
              detail. Remove private information from any screenshots.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={`mailto:${site.contactEmail}?subject=VideoMotif%20Spec%20Correction`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border bg-elevated px-4 text-xs font-semibold text-foreground hover:border-brand-500"
            >
              <Mail size={14} />
              Report a correction
            </a>
            <Link
              href={localePath("/software")}
              className="btn-brand inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
            >
              Browse directory <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
