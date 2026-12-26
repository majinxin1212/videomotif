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
import { site } from "@/config/site";
import { SOFTWARE_LIST } from "@/data/software";
import { localePath } from "@/lib/i18n";
import { canonicalUrl, pageMetadata } from "@/lib/metadata";

const PAGE_TITLE = "How We Compare & Audit Video Editors | VideoMotif";
const PAGE_DESCRIPTION =
  "Learn how VideoMotif audits video editing software for permanent free export limits, watermark triggers, account walls, AI quotas, and 3-year total cost.";

export const metadata = pageMetadata(
  "/how-we-pick",
  PAGE_TITLE,
  PAGE_DESCRIPTION,
);

const AUDIT_CRITERIA = [
  {
    title: "1. Permanent Free Plan vs. Expiring Trial",
    detail:
      "A 7-day or 90-day trial is not a free video editor. Tools only receive our Free Plan badge if you can finish and export projects indefinitely without paying.",
  },
  {
    title: "2. Exact Watermark Trigger Conditions",
    detail:
      "Many editors advertise 'free download' or 'free export' while locking clean output behind paid templates, auto-captions, or 1080p resolution. We separate None, Conditional, Always on free, and Trial only.",
  },
  {
    title: "3. True Maximum Free Export Resolution",
    detail:
      "We verify whether unpaid users get clean 4K (3840×2160), 1080p, or capped 720p exports — and note hardware or codec caveats such as 10-bit HEVC restrictions.",
  },
  {
    title: "4. Account, Cloud & Privacy Friction",
    detail:
      "We document whether an editor runs 100% offline with zero sign-up (e.g., DaVinci Resolve, Kdenlive, Shotcut) or requires cloud upload and mandatory account login before exporting.",
  },
  {
    title: "5. AI Transcription & Credit Quotas",
    detail:
      "AI captions, filler-word removal, and generative clips often run on monthly minute or credit caps even on paid plans. We record exact free and paid quota boundaries.",
  },
  {
    title: "6. 3-Year Total Cost of Ownership (TCO)",
    detail:
      "We compare recurring monthly/annual SaaS subscriptions directly against one-time perpetual licenses so creators see the real multi-year cost before committing a workflow.",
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
        dateModified: site.lastUpdated,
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
            Editorial Verification Protocol · Last Audit {site.lastUpdated}
          </div>

          <h1 className="max-w-3xl">
            How We Compare Video Editors
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-7 text-ink-2">
            Most software roundups rank tools by affiliate commission and call
            every free download &ldquo;free&rdquo; — leaving creators to
            discover export watermarks after two hours of editing. Here is how{" "}
            {site.name} audits {SOFTWARE_LIST.length} video tools differently.
          </p>
        </div>
      </section>

      <div className="layout-frame mx-auto max-w-[1120px] space-y-12 pt-10">
        {/* Six Objective Audit Pillars */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-primary" />
            <h2>
              6 Objective Criteria Checked on Every Profile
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
                    Verified from official documentation:
                  </strong>{" "}
                  Pricing tiers, OS requirements, export caps, and AI quotas
                  cross-checked against vendor pricing and support pages, paired
                  with public App Store, Google Play, PCMag, and TechRadar data.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Hands-on tested:</strong>{" "}
                  Evaluated using our standardized 60-second 4K 60fps H.264
                  multi-track + 9:16 talking-head caption workflow, recording
                  installer friction, real export render time, and actual output
                  frames. We never publish fabricated speed scores or review
                  stars on unbenchmarked tools.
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
              {site.name} is funded through clearly labeled directory
              sponsorships and affiliate partnerships with select software
              vendors. To keep our shortlists trustworthy:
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
              Video software vendors change free export rules and AI caption
              quotas frequently. We re-verify core specs monthly — if you spot a
              discrepancy, send us the official link or screenshot and we will
              update the profile within 48 hours.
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
