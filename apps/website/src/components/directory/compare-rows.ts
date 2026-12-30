import { freePlatformLabel, platformLabel, supportLabel } from "@/data/editor-limits";
import type { ComparisonEditor } from "@/data/software-summary";

export function selectedEditors(options: ComparisonEditor[], slugs: string[]) {
  return slugs
    .map((slug) => options.find((ed) => ed.slug === slug))
    .filter((ed): ed is ComparisonEditor => ed !== undefined);
}

export const COMPARE_ROWS: {
  label: string;
  render: (ed: ComparisonEditor) => string;
}[] = [
  { label: "Best for", render: (ed) => ed.bestFor },
  { label: "Skip if", render: (ed) => ed.notFor },
  { label: "Platforms", render: (ed) => ed.platforms.map(p => platformLabel(p, ed.appleSiliconOnly)).join(", ") },
  { label: "Pricing model", render: (ed) => ed.pricingModel },
  {
    label: "Permanent free plan",
    render: (ed) =>
      ed.limitedFreeAccess
        ? "Limited free account"
        : ed.hasFreePlan === false ? "No (trial / paid)" : freePlatformLabel(ed) ?? supportLabel(ed.hasFreePlan),
  },
  { label: "Free output", render: (ed) => ed.freeExportMax },
  {
    label: "Watermark",
    render: (ed) => `${ed.watermark} — ${ed.watermarkConditions}`,
  },
  { label: "Account required", render: (ed) => ed.accountRequired },
  {
    label: "Browser version",
    render: (ed) => (ed.browserSupported ? "Yes" : "No"),
  },
  {
    label: "AI editing",
    render: (ed) => supportLabel(ed.aiEditing),
  },
  {
    label: "Auto captions",
    render: (ed) => supportLabel(ed.autoCaptions),
  },
  { label: "AI and workflow notes", render: (ed) => ed.aiQuota === "Not specified" ? "—" : ed.aiQuota },
  {
    label: "Beginner friendly",
    render: (ed) => (ed.beginnerFriendly ? "Yes" : "Moderate / Pro"),
  },
];
