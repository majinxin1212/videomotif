import { canRenderFree4K } from "@/data/editor-limits";
import {
  SOFTWARE_LIST,
  getSoftware,
  type SoftwareEditor,
} from "./software";
import {
  toSoftwareCardData,
  type SoftwareCardData,
} from "./software-summary";
import { compareDefaultDirectoryOrder } from "./featured";
import {
  CATEGORY_INDEX_GROUPS,
  COMPARISON_PAIRS,
  EDITORIAL_GUIDES,
  type ComparisonPairData,
  type EditorialGuide,
} from "./seo-hubs";

const HOME_PREVIEW_LIMIT = 6;

export const HERO_POPULAR_TOOLS = [
  { label: "DaVinci Resolve", href: "/software/davinci-resolve" },
  { label: "CapCut", href: "/software/capcut" },
  { label: "Descript", href: "/software/descript" },
  { label: "OBS Studio", href: "/software/obs-studio" },
] as const;

export const LEAD_PICK_CONFIG = {
  slug: "davinci-resolve",
  badge: "Best Free 4K Overall",
  priceLabel: "$0 / $295 ONE-TIME",
  platformsLabel: "Windows · macOS · Linux · iPadOS",
  highlights: [
    "Exports up to Ultra HD 4K 60fps with zero watermark",
    "Pro multi-track timeline, node color grading & Fairlight audio",
    "No recurring subscription — optional $295 Studio upgrade",
  ],
} as const;

export interface BentoPickConfig {
  slug: string;
  kicker: string;
  verdict: string;
  specs: string[];
}

export const BENTO_PICKS: BentoPickConfig[] = [
  {
    slug: "capcut",
    kicker: "Social & Shorts",
    verdict:
      "Unmatched template speed and 9:16 vertical workflow across phone, web, and desktop.",
    specs: ["1080p Free", "Cross-Device", "Templates"],
  },
  {
    slug: "descript",
    kicker: "Text-Based & Podcasts",
    verdict:
      "Edit talking-head videos like a doc with filler-word removal and Studio Sound.",
    specs: ["Transcript Edit", "AI Audio", "Mac / Win / Web"],
  },
  {
    slug: "final-cut-pro",
    kicker: "Pro Editing on Mac",
    verdict:
      "Rearrange scenes on the Magnetic Timeline and keep connected audio and titles in sync.",
    specs: ["4K", "Mac / iPad", "One-Time on Mac"],
  },
  {
    slug: "clipchamp",
    kicker: "Free Browser Editor",
    verdict:
      "Clean 1080p watermark-free MP4 exports right in Chrome or Edge with zero install.",
    specs: ["1080p Free", "No Watermark", "Web / Win"],
  },
];

export interface BentoPickResolved extends BentoPickConfig {
  editor: SoftwareEditor;
}

export interface ResolvedComparisonRow {
  pair: ComparisonPairData;
  left: SoftwareEditor;
  right: SoftwareEditor;
}

export interface HeroShortcutCounts {
  freeNoWatermark: number;
  ai: number;
  beginners: number;
  browser: number;
  free4k: number;
}

export interface HomePageData {
  totalToolsCount: number;
  leadPick: SoftwareEditor;
  secondaryPicks: BentoPickResolved[];
  directoryPreviewItems: SoftwareCardData[];
  shortcutCounts: HeroShortcutCounts;
  topComparisons: ResolvedComparisonRow[];
  totalComparisonsCount: number;
  topGuides: EditorialGuide[];
  categoryIndexGroups: typeof CATEGORY_INDEX_GROUPS;
}

export function getHomePageData(): HomePageData {
  const leadPick = getSoftware(LEAD_PICK_CONFIG.slug)!;

  const secondaryPicks = BENTO_PICKS.map((item) => ({
    ...item,
    editor: getSoftware(item.slug),
  })).filter((item): item is BentoPickResolved => Boolean(item.editor));

  const shortcutCounts: HeroShortcutCounts = {
    freeNoWatermark: 0,
    ai: 0,
    beginners: 0,
    browser: 0,
    free4k: 0,
  };

  for (const ed of SOFTWARE_LIST) {
    if (ed.hasFreePlan && ed.watermark === "None") {
      shortcutCounts.freeNoWatermark += 1;
    }
    if (ed.aiEditing) shortcutCounts.ai += 1;
    if (ed.beginnerFriendly) shortcutCounts.beginners += 1;
    if (ed.browserSupported) shortcutCounts.browser += 1;
    if (ed.hasFreePlan && canRenderFree4K(ed.freeExportMax, ed.supports4k)) {
      shortcutCounts.free4k += 1;
    }
  }

  const directoryPreviewItems = [...SOFTWARE_LIST]
    .sort((a, b) => compareDefaultDirectoryOrder(a, b))
    .slice(0, HOME_PREVIEW_LIMIT)
    .map(toSoftwareCardData);

  const topComparisons = COMPARISON_PAIRS.slice(0, 6)
    .map((pair) => {
      const left = getSoftware(pair.leftSlug);
      const right = getSoftware(pair.rightSlug);
      return left && right ? { pair, left, right } : null;
    })
    .filter((row): row is ResolvedComparisonRow => row !== null);

  return {
    totalToolsCount: SOFTWARE_LIST.length,
    leadPick,
    secondaryPicks,
    directoryPreviewItems,
    shortcutCounts,
    topComparisons,
    totalComparisonsCount: COMPARISON_PAIRS.length,
    topGuides: EDITORIAL_GUIDES.slice(0, 3),
    categoryIndexGroups: CATEGORY_INDEX_GROUPS,
  };
}
