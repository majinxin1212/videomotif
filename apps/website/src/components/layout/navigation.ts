import {
  ArrowRightLeft,
  BadgeCheck,
  Clapperboard,
  Code2,
  Cpu,
  Film,
  Globe,
  Laptop,
  MonitorPlay,
  PlayCircle,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Wand2,
} from "lucide-react";
import { localePath } from "@/lib/i18n";
export const SCENARIO_ITEMS = [
  {
    href: localePath("/best-free-video-editing-software"),
    label: "Best Free Video Editors",
    description: "Clean 4K & 1080p exports, no watermark",
    icon: BadgeCheck,
  },
  {
    href: localePath("/best-video-editing-software-for-beginners"),
    label: "Best for Beginners",
    description: "Fast first cuts with low learning curve",
    icon: Clapperboard,
  },
  {
    href: localePath("/best-video-editing-software-for-youtube"),
    label: "Best for YouTube & Shorts",
    description: "Long-form 4K timelines & 9:16 workflows",
    icon: PlayCircle,
  },
  {
    href: localePath("/ai-video-editors"),
    label: "Best AI Video Editors",
    description: "Tested caption accuracy & free AI quotas",
    icon: Sparkles,
  },
  {
    href: localePath("/online-video-editors"),
    label: "Best Online Video Editors",
    description: "Browser speed, upload limits & login rules",
    icon: Globe,
  },

  {
    href: localePath("/software?free=1&noWatermark=1&res=4k"),
    label: "Free 4K · No Watermark",
    description: "Pre-filtered $0 tier with clean 4K export",
    icon: SlidersHorizontal,
  },
];
export type NavigationItem = (typeof SCENARIO_ITEMS)[number];
export const CATEGORY_ITEMS = [
  {
    href: localePath("/categories/professional-video-editors"),
    label: "Professional NLEs",
    description: "Multi-track timeline, color & audio",
    icon: Film,
  },
  {
    href: localePath("/categories/ai-video-generators"),
    label: "AI Video Generators",
    description: "Text-to-video, avatars & auto-clips",
    icon: Wand2,
  },
  {
    href: localePath("/categories/screen-recorders"),
    label: "Screen Recorders",
    description: "Tutorials, async demos & OBS",
    icon: MonitorPlay,
  },
  {
    href: localePath("/categories/mobile-video-editors"),
    label: "Mobile & iPad Editors",
    description: "iOS, iPadOS & Android workflows",
    icon: Smartphone,
  },
  {
    href: localePath("/categories/open-source-video-editors"),
    label: "Open Source Editors",
    description: "100% free: Kdenlive, Shotcut, OBS",
    icon: Code2,
  },
  {
    href: localePath("/categories/mac-video-editors"),
    label: "Mac & Apple Silicon",
    description: "Native macOS & M-series editors",
    icon: Laptop,
  },
  {
    href: localePath("/categories/windows-video-editors"),
    label: "Windows PC Editors",
    description: "Native Windows 10 & 11 software",
    icon: Cpu,
  },
];

/**
 * Anchor text is deliberately exact-match ("CapCut alternative") because these
 * three pages target the highest-intent escape queries in the keyword plan.
 */
export const ALTERNATIVE_ITEMS = [
  {
    href: localePath("/alternatives/capcut"),
    label: "CapCut Alternatives",
    description: "Skip CapCut Pro paywalls on captions & effects",
    icon: ArrowRightLeft,
  },
  {
    href: localePath("/alternatives/descript"),
    label: "Descript Alternatives",
    description: "Text-based editing without the monthly bill",
    icon: Sparkles,
  },
  {
    href: localePath("/alternatives/loom"),
    label: "Loom Alternatives",
    description: "No 5-minute cap, no watermark on free",
    icon: MonitorPlay,
  },
];
