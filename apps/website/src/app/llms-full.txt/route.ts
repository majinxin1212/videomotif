import { freePlatformLabel, exportSources, resolutionSummary, platformLabel, supportLabel, verificationLabel } from "@/data/editor-limits";
import { site } from "@/config/site";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import { getBestStoreRating, formatRatingCount } from "@/data/market-ratings";
import {
  COMPARISON_PAIRS,
  EDITORIAL_GUIDES,
} from "@/data/seo-hubs";
import { SOFTWARE_LIST, getSoftware } from "@/data/software";
import { canonicalUrl } from "@/lib/metadata";

export async function GET() {
  const shortlists = Object.values(BEST_PICK_COLLECTIONS)
    .map((col) => {
      const picks = col.picks
        .map((p, idx) => {
          const ed = getSoftware(p.slug);
          return `  ${idx + 1}. **${ed?.name ?? p.slug}** (${p.badge}) — Why pick: ${p.summary} | Skip if: ${p.skipIf}`;
        })
        .join("\n");
      return `### ${col.h1}
URL: ${canonicalUrl(col.path)}
Core Question: ${col.decisionQuestion}
${picks}
Excluded / Watch Out: ${col.notRecommendedNote.body}`;
    })
    .join("\n\n");

  const comparisons = COMPARISON_PAIRS.map((pair) => {
    const left = getSoftware(pair.leftSlug);
    const right = getSoftware(pair.rightSlug);
    const heading =
      left && right ? `${left.name} vs ${right.name}` : pair.seoTitle;
    return `### ${heading}
URL: ${canonicalUrl(`/compare/${pair.slug}`)}
Verdict: ${pair.verdictSummary}
- Choose ${left?.name ?? pair.leftSlug} if: ${pair.leftWinsFor}
- Choose ${right?.name ?? pair.rightSlug} if: ${pair.rightWinsFor}`;
  }).join("\n\n");

  const guides = EDITORIAL_GUIDES.map((g) => {
    const facts = g.keyFacts.map((f) => `- ${f}`).join("\n");
    return `### ${g.title}
URL: ${canonicalUrl(`/blog/${g.slug}`)}
Updated: ${g.updatedAt} | Category: ${g.category}
Summary: ${g.excerpt}
Key Facts:
${facts}`;
  }).join("\n\n");

  const profiles = SOFTWARE_LIST.map((ed) => {
    const rating = getBestStoreRating(ed.slug);
    const ratingLine = rating
      ? `${rating.rating.toFixed(1)}/5 (${formatRatingCount(rating.ratingCount)} ratings on ${rating.store === "app-store" ? "App Store" : "Google Play"})`
      : "No store rating recorded";
    const notes = [
      ed.detailIntro?.editingTip && `- Editing tip: ${ed.detailIntro.editingTip}`,
      ed.aiQuota && ed.aiQuota !== "Not specified" && `- ${ed.aiEditing === true || ed.autoCaptions === true ? "AI and workflow notes" : "Workflow notes"}: ${ed.aiQuota}`,
    ].filter(Boolean).join("\n");
    const sample = ed.sampleExport;
    const sampleText = sample
      ? [`Sample export (${sample.date}, ${sample.environment}): ${sample.workflow}. ${sample.result}`,
          ...sample.files.map(file => `[${file.label}](${canonicalUrl("/export-tests/" + file.name)})`),
        ].join("\n")
      : "";
    const resolutions = resolutionSummary(ed);
    const evidence = exportSources(ed)
      .map(({ href, label }) => `  - [${label}](${href})`)
      .join("\n");
    const tiers = ed.pricingTiers
      .map(
        (t) =>
          `  - ${t.plan}: ${t.price} (${[t.billingCycle, t.currency, t.region].filter(Boolean).join(", ")}) — ${t.notes}${t.source ? " [" + t.source.label + "](" + t.source.href + ")" : ""}`,
      )
      .join("\n");
    const faqs = ed.faqs
      .map((f) => `  - Q: ${f.question}\n    A: ${f.answer}`)
      .join("\n");

    return `### ${ed.name}
Profile URL: ${canonicalUrl(`/software/${ed.slug}`)}
Official URL: ${ed.officialUrl}
Verification: ${verificationLabel(ed)} (Checked: ${ed.checkedAt}, Source: ${ed.sourceUrl})${ed.verificationNote ? " " + ed.verificationNote : ""}
${sampleText ? sampleText + "\n" : ""}Tagline: ${ed.tagline}
Best For: ${ed.bestFor}
Skip If: ${ed.notFor}
Specs:
- Platforms: ${ed.platforms.map(p => platformLabel(p, ed.appleSiliconOnly)).join(", ")}
- Pricing Model: ${ed.pricingModel}
- ${ed.limitedFreeAccess ? "Free access: Limited account" : `Permanent Free Plan: ${freePlatformLabel(ed) ?? supportLabel(ed.hasFreePlan)}`} (${ed.freePlanSummary})
- Free output: ${ed.freeExportMax}${ed.outputNote ? " — " + ed.outputNote : ""}${resolutions ? `\n- Across all plans and modes (${resolutions})` : ""}
- Watermark Status: ${ed.watermark} — ${ed.watermarkConditions}${evidence ? "\n- Output and watermark sources\n" + evidence : ""}
- Account Required: ${ed.accountRequired}
- Browser Version Available: ${ed.browserSupported ? "Yes" : "No"}
- AI Editing & Auto Captions: AI=${supportLabel(ed.aiEditing)}, Auto-Captions=${supportLabel(ed.autoCaptions)}${notes ? "\n" + notes : ""}
- Store Rating: ${ratingLine}
Pricing Tiers:
${tiers}
Strengths: ${ed.pros.join("; ")}
Trade-offs: ${ed.cons.join("; ")}
FAQs:
${faqs}`;
  }).join("\n\n---\n\n");

  const content = `# ${site.name} — Complete Video Software Specification Reference (llms-full.txt)

> Generated from editorial records at ${site.url.origin} (Last updated: ${site.lastUpdated}).
> Editorial Rule: A time-limited trial does not count as a free plan. Free access can include watermarks or restrictions on downloads. Every recommendation pairs a clear best-fit workflow with an explicit reason to skip it.

## 1. Curated Use-Case Shortlists

${shortlists}

---

## 2. Head-to-Head Matchup Verdicts

${comparisons}

---

## 3. Editorial Buying Guides & Key Facts

${guides}

---

## 4. Complete Software Profiles (${SOFTWARE_LIST.length} Tools)

${profiles}
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
