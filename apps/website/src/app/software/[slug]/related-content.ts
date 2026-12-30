import {
  getSoftware,
  getSoftwareListBySlugs,
  type SoftwareEditor,
} from "@/data/software";
import { isMobileEditor } from "@/data/editor-limits";
import { BEST_PICK_COLLECTIONS } from "@/data/collections";
import { ALTERNATIVES_HUB_SLUGS, COMPARISON_PAIRS } from "@/data/seo-hubs";

const CATEGORY_TO_GUIDE: Record<string, string> = {
  free: "best-free-video-editing-software",
  beginners: "best-video-editing-software-for-beginners",
  youtube: "best-video-editing-software-for-youtube",
  ai: "ai-video-editors",
  online: "online-video-editors",
};

export function relatedContent(editor: SoftwareEditor) {
  const alternatives = getSoftwareListBySlugs(editor.alternatives);
  const hasAlternativesHub = ALTERNATIVES_HUB_SLUGS.includes(editor.slug);
  const matchingComparisons = COMPARISON_PAIRS.filter(
    (pair) => pair.leftSlug === editor.slug || pair.rightSlug === editor.slug,
  )
    .map((pair) => {
      const left = getSoftware(pair.leftSlug);
      const right = getSoftware(pair.rightSlug);
      if (!left || !right) return null;
      return {
        slug: pair.slug,
        label: `${left.name} vs ${right.name}`,
        verdictSummary: pair.leftSlug === editor.slug
          ? `${right.name} — ${pair.rightWinsFor}`
          : `${left.name} — ${pair.leftWinsFor}`,
      };
    })
    .filter(
      (item): item is { slug: string; label: string; verdictSummary: string } =>
        item !== null,
    );

  const sectionTabs = [
    { href: "#overview", label: "Overview" },
    { href: "#export-limits", label: "Export Limits" },
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    ...(editor.requirements
      ? [{ href: "#requirements", label: "System Requirements" }]
      : []),
    { href: "#faq", label: "FAQ" },
    ...(matchingComparisons.length > 0
      ? [
          {
            href: "#comparisons",
            label: `Comparisons (${matchingComparisons.length})`,
          },
        ]
      : []),
    ...(alternatives.length > 0
      ? [
          {
            href: "#alternatives",
            label: `Alternatives (${alternatives.length})`,
          },
        ]
      : []),
  ];

  const relatedGuides = editor.categories
    .map((cat) => CATEGORY_TO_GUIDE[cat])
    .filter(Boolean)
    .map((key) => BEST_PICK_COLLECTIONS[key])
    .filter(Boolean);

  const links = [
    ...(editor.categories.includes("ai-generator")
      ? [{ path: "/categories/ai-video-generators", label: "AI Video Generators" }]
      : []),
    ...(editor.categories.includes("open-source")
      ? [{ path: "/categories/open-source-video-editors", label: "Open Source Video Tools" }]
      : []),
    ...(isMobileEditor(editor)
      ? [{ path: "/categories/mobile-video-editors", label: "Mobile Video Editors" }]
      : []),
    ...(editor.categories.includes("screen-recording")
      ? [{ path: "/categories/screen-recorders", label: "Screen Recorders" }]
      : []),
    ...relatedGuides.map((g) => ({ path: g.path, label: g.navLabel })),
    ...(hasAlternativesHub
      ? [
          {
            path: `/alternatives/${editor.slug}`,
            label: `Best ${editor.name} Alternatives`,
          },
        ]
      : []),
    ...matchingComparisons.map((c) => ({
      path: `/compare/${c.slug}`,
      label: c.label,
    })),
  ];

  return {
    alternatives,
    matchingComparisons,
    links,
    hasAlternativesHub,
    sectionTabs,
  };
}

export type RelatedContent = ReturnType<typeof relatedContent>;
