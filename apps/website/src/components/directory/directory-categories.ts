import { canRenderFree4K, hasCleanExport, freeAccessBadge, isMobileEditor } from "@/data/editor-limits";
import type { SoftwareEditor } from "@/data/software";
import type {
  DirectoryEditor,
  SoftwareCardData,
} from "@/data/software-summary";

export type DirectoryCategoryId =
  | "all"
  | "free-clean"
  | "ai"
  | "ai-generator"
  | "online"
  | "screen-recording"
  | "professional"
  | "beginners"
  | "youtube"
  | "mobile"
  | "open-source";

export interface DirectoryCategoryItem {
  id: DirectoryCategoryId;
  label: string;
  match: (editor: DirectoryEditor, platform?: string) => boolean;
}

export const DIRECTORY_CATEGORIES: DirectoryCategoryItem[] = [
  {
    id: "all",
    label: "All Categories",
    match: () => true,
  },
  {
    id: "free-clean",
    label: "Free · No Watermark",
    match: (e, platform) => e.hasFreePlan === true &&
      (!platform || !e.freePlatforms || e.freePlatforms.some((p) => p === platform)) &&
      hasCleanExport(e.watermark, platform),
  },
  {
    id: "ai",
    label: "AI Editing",
    match: (e) => e.categories.includes("ai"),
  },
  {
    id: "ai-generator",
    label: "AI Video Generators",
    match: (e) => e.categories.includes("ai-generator"),
  },
  {
    id: "online",
    label: "Online & Browser",
    match: (e) => e.browserSupported || e.categories.includes("online"),
  },
  {
    id: "screen-recording",
    label: "Screen Recording",
    match: (e) => e.categories.includes("screen-recording"),
  },
  {
    id: "professional",
    label: "Professional NLE",
    match: (e) => e.categories.includes("professional"),
  },
  {
    id: "beginners",
    label: "For Beginners",
    match: (e) => e.beginnerFriendly || e.categories.includes("beginners"),
  },
  {
    id: "youtube",
    label: "YouTube & Creators",
    match: (e) => e.categories.includes("youtube"),
  },
  {
    id: "mobile",
    label: "Mobile & iPad",
    match: isMobileEditor,
  },
  {
    id: "open-source",
    label: "Open Source",
    match: (e) => e.categories.includes("open-source"),
  },
];

const CATEGORY_OVERLAY_LABELS: Record<string, string> = {
  "ai-generator": "AI Generator",
  ai: "AI Editing",
  "screen-recording": "Screen Recorder",
  professional: "Professional",
  online: "Browser Editor",
  "open-source": "Open Source",
  mobile: "Mobile Editor",
  youtube: "YouTube",
  beginners: "Beginner Friendly",
  free: "Free Plan",
};

/**
 * Returns 2 concise badges overlaid on the bottom-left of the card preview image.
 */
export function getPreviewOverlayBadges(editor: SoftwareEditor): string[] {
  const badges: string[] = [];

  // Prioritize the most descriptive functional category first
  const priorityOrder = [
    "ai-generator",
    "screen-recording",
    "professional",
    "open-source",
    "online",
    "ai",
    "mobile",
    "youtube",
    "beginners",
    "free",
  ];

  for (const cat of priorityOrder) {
    if (
      editor.categories.includes(cat as SoftwareEditor["categories"][number])
    ) {
      const label = CATEGORY_OVERLAY_LABELS[cat];
      if (label && !badges.includes(label)) {
        badges.push(label);
      }
      if (badges.length === 2) break;
    }
  }

  if (badges.length < 2 && editor.hasFreePlan) {
    const label = freeAccessBadge(editor);
    if (!badges.includes(label)) badges.push(label);
  }

  return badges.slice(0, 2);
}

/**
 * Returns hashtag-style spec tags shown along the bottom of the card.
 */
export function getCardHashtags(editor: SoftwareCardData): {
  visible: string[];
  extraCount: number;
} {
  const tags: string[] = [];

  if (editor.hasFreePlan && editor.watermark === "None") {
    if (editor.freePlatforms?.length) tags.push(freeAccessBadge(editor));
    tags.push("No Watermark");
  } else if (editor.hasFreePlan) {
    tags.push(freeAccessBadge(editor));
  } else if (editor.pricingModel !== "Not verified") {
    tags.push(editor.pricingModel);
  }

  // General 4K support can mean paid recording, streaming or generation.
  if (editor.supports4k && editor.hasFreePlan && editor.watermark === "None" &&
      canRenderFree4K(editor.freeExportMax, editor.supports4k)) {
    tags.push("Free 4K export");
  }
  if (editor.autoCaptions) {
    tags.push("Auto Captions");
  }
  if (editor.browserSupported) {
    tags.push("Web App");
  }
  if (editor.accountRequired === "No") {
    tags.push("No Signup");
  }

  if (editor.appleSiliconOnly) {
    // The watermark pill already carries the clean-export claim.
    if (tags[0] === "No Watermark" && tags[1] === "Free 4K export") tags.shift();
    tags.splice(1, 0, "Mac M1+");
  }
  for (const p of editor.platforms) {
    if (p === "macOS" && editor.appleSiliconOnly) continue;
    if (p !== "Web" && !tags.includes(p)) {
      tags.push(p);
    }
  }

  const visible = tags.slice(0, 2);
  const extraCount = Math.max(0, tags.length - visible.length);
  return { visible, extraCount };
}
