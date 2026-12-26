import { compareDefaultDirectoryOrder } from "./featured";
import { SOFTWARE_LIST, type SoftwareEditor } from "./software";

export interface SoftwareCategoryDefinition {
  slug: string;
  label: string;
  menuDescription: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  buyingTip: string;
  iconKey:
    | "film"
    | "wand"
    | "monitor"
    | "smartphone"
    | "code"
    | "laptop"
    | "cpu"
    | "badge";
  matches: (
    editor: Pick<SoftwareEditor, "platforms" | "categories">,
  ) => boolean;
  faqs: { question: string; answer: string }[];
}

export const SOFTWARE_CATEGORIES: SoftwareCategoryDefinition[] = [
  {
    slug: "professional-video-editors",
    label: "Professional NLEs",
    menuDescription: "Multi-track timeline, color & audio",
    seoTitle: "Best Professional Video Editing Software | VideoMotif",
    seoDescription:
      "Compare professional non-linear video editors (NLEs) by multi-track timeline depth, color grading, one-time vs subscription cost, and free tiers.",
    h1: "Best Professional Video Editing Software (NLEs)",
    intro:
      "Built for long-form YouTube, client commercial work, documentaries, and narrative film. Compare desktop non-linear editors with full multi-track audio/video routing, keyframe control, proxy workflows, and color grading.",
    buyingTip:
      "Check 3-year license cost before committing: DaVinci Resolve Studio ($295) and Final Cut Pro ($299.99) are one-time purchases, while Adobe Premiere Pro requires an ongoing monthly subscription.",
    iconKey: "film",
    matches: (e) => e.categories.includes("professional"),
    faqs: [
      {
        question:
          "Which professional video editor has a permanent free version?",
        answer:
          "DaVinci Resolve offers the strongest free professional NLE, supporting 4K 60fps watermark-free exports, multi-track Fairlight audio, and node-based color grading. Blender and Kdenlive are also 100% free and open source.",
      },
      {
        question: "Do professional NLEs require a dedicated GPU?",
        answer:
          "For smooth 4K playback, color grading, and optical flow effects, 16 GB+ unified/system RAM and a dedicated GPU (or Apple Silicon M-series chip) are strongly recommended. Proxy media helps on mid-range laptops.",
      },
    ],
  },
  {
    slug: "ai-video-generators",
    label: "AI Video Generators",
    menuDescription: "Text-to-video, avatars & auto-clips",
    seoTitle: "Best AI Video Generators Compared | VideoMotif",
    seoDescription:
      "Compare AI video generators, avatar studios, and automated clip tools by free credit quotas, export resolution, and watermark rules.",
    h1: "Best AI Video Generators & Studio Platforms",
    intro:
      "Unlike traditional timeline editors built solely for cutting camera footage, these AI video platforms generate B-roll from prompts, synthesize talking avatars, or turn scripts and long recordings into social clips.",
    buyingTip:
      "Almost every generative AI video tool meters usage by monthly credits and places watermarks on free-tier renders. Always verify per-minute credit burn before buying an annual plan.",
    iconKey: "wand",
    matches: (e) => e.categories.includes("ai-generator"),
    faqs: [
      {
        question:
          "What is the difference between an AI Video Generator and an AI Video Editor?",
        answer:
          "AI Video Generators (like Runway, HeyGen, or InVideo AI) synthesize new scenes, avatars, or scripted videos from prompts. AI Video Editors (like Descript or Premiere Pro) speed up cutting footage you already recorded using transcripts and auto-captions.",
      },
      {
        question: "Do free AI video generators add a watermark?",
        answer:
          "Yes — due to cloud GPU inference costs, free tiers on generative AI video studios almost always include a watermark and cap exports at 720p or 1080p until you upgrade.",
      },
    ],
  },
  {
    slug: "screen-recorders",
    label: "Screen Recorders",
    menuDescription: "Tutorials, async demos & OBS",
    seoTitle: "Best Screen Recording Software Compared | VideoMotif",
    seoDescription:
      "Compare screen recording software for Windows and Mac by recording time limits, auto-zoom cursor effects, webcam overlays, and free export rules.",
    h1: "Best Screen Recording Software",
    intro:
      "Capture crisp software walkthroughs, async team updates, course lessons, or gameplay. Compare tools ranging from raw multi-source capture (OBS Studio) to polished auto-zoom demo editors (Screen Studio, Camtasia) and instant link sharing (Loom).",
    buyingTip:
      "If you record long tutorials for free, watch out for time caps: Loom's free starter tier limits recordings to 5 minutes, whereas OBS Studio records unlimited local 4K video with zero watermark.",
    iconKey: "monitor",
    matches: (e) => e.categories.includes("screen-recording"),
    faqs: [
      {
        question:
          "What is the best completely free screen recorder with no time limit?",
        answer:
          "OBS Studio is 100% free and open source on Windows, macOS, and Linux, offering unlimited local recording in 1080p or 4K with no watermarks or time caps.",
      },
      {
        question: "Which screen recorder adds automatic smooth cursor zoom?",
        answer:
          "Screen Studio (macOS) and Camtasia (Windows & macOS) specialize in editable cursor smoothing and automatic zoom animations tailored for product demos and tutorials.",
      },
    ],
  },
  {
    slug: "mobile-video-editors",
    label: "Mobile & iPad Editors",
    menuDescription: "iOS, iPadOS & Android workflows",
    seoTitle: "Best Video Editing Apps (iPhone & Android) | VideoMotif",
    seoDescription:
      "Compare the best video editing apps for iPhone, iPad, and Android by free 4K export support, watermark policies, touch timelines, and desktop sync.",
    h1: "Best Mobile & iPad Video Editing Apps",
    intro:
      "Edit vertical Reels, Shorts, travel vlogs, or multi-track iPad projects directly on iOS, iPadOS, and Android. Compare touch-first editors by real free export resolution, watermark triggers, and cross-device syncing.",
    buyingTip:
      "Many mobile editors advertise 'free' in the App Store or Google Play while locking clean exports behind weekly subscriptions. iMovie (iOS/iPadOS) and VN / DaVinci Resolve for iPad export watermark-free on their base tiers.",
    iconKey: "smartphone",
    matches: (e) =>
      e.categories.includes("mobile") ||
      e.platforms.includes("iOS") ||
      e.platforms.includes("Android") ||
      e.platforms.includes("iPadOS"),
    faqs: [
      {
        question:
          "Which mobile video editor exports with no watermark for free?",
        answer:
          "On iPhone and iPad, Apple iMovie exports up to 4K with zero watermarks or subscriptions. DaVinci Resolve for iPad also provides clean free exports on Apple M-series iPads.",
      },
      {
        question: "Can I start a project on mobile and finish it on desktop?",
        answer:
          "CapCut, iMovie (to Final Cut Pro on Mac), and cloud-synced editors like Canva and Adobe apps support moving projects from phone or tablet to desktop.",
      },
    ],
  },
  {
    slug: "open-source-video-editors",
    label: "Open Source Editors",
    menuDescription: "100% free: Kdenlive, Shotcut, OBS",
    seoTitle: "Best Open Source Video Editors (Free 4K) | VideoMotif",
    seoDescription:
      "Compare the best open-source video editors for Windows, macOS, and Linux — 100% free 4K exports, zero watermarks, and no forced cloud accounts.",
    h1: "Best Open-Source Video Editors",
    intro:
      "Every tool in this category is free and open-source software (FOSS): no watermarks, no expiring trials, no forced cloud logins, and full local ownership of your project files across Windows, macOS, and Linux.",
    buyingTip:
      "Kdenlive is the strongest all-around open-source multi-track editor (with proxy editing and local Whisper subtitles), while Shotcut is lighter for older PCs and OBS Studio dominates screen/stream capture.",
    iconKey: "code",
    matches: (e) => e.categories.includes("open-source"),
    faqs: [
      {
        question: "Are open-source video editors truly watermark-free in 4K?",
        answer:
          "Yes. Kdenlive, Shotcut, OpenShot, Blender, and OBS Studio are licensed under open-source licenses (such as GPL) with zero paid tiers, watermarks, or resolution paywalls.",
      },
      {
        question: "Which open-source video editor works best on Linux?",
        answer:
          "Kdenlive and Shotcut both offer official AppImage/Flatpak builds for Linux with hardware-accelerated encoding and multi-track timeline support.",
      },
    ],
  },
  {
    slug: "mac-video-editors",
    label: "Mac & Apple Silicon",
    menuDescription: "Native macOS & M-series editors",
    seoTitle: "Best Video Editing Software for Mac | VideoMotif",
    seoDescription:
      "Compare native macOS video editing software for Apple Silicon (M1–M4) by export speed, ProRes support, free tiers, and one-time vs monthly pricing.",
    h1: "Best Video Editing Software for Mac",
    intro:
      "Compare video editors that run natively on macOS and Apple Silicon hardware — from pre-installed free tools (iMovie) and studio powerhouses (Final Cut Pro, DaVinci Resolve, Premiere Pro) to Mac-exclusive demo recorders (Screen Studio).",
    buyingTip:
      "Mac creators have standout subscription-free options: iMovie ($0), DaVinci Resolve Free ($0) / Studio ($295 once), and Final Cut Pro ($299.99 once on the Mac App Store).",
    iconKey: "laptop",
    matches: (e) => e.platforms.includes("macOS"),
    faqs: [
      {
        question: "What is the best free video editing software for Mac?",
        answer:
          "iMovie is ideal for quick, zero-learning-curve 4K edits on any Mac. When you need full multi-track audio, color grading, and vertical 9:16 timelines for free, upgrade to DaVinci Resolve or Kdenlive.",
      },
      {
        question:
          "Is Final Cut Pro or DaVinci Resolve better on M-series Macs?",
        answer:
          "Both take full advantage of Apple Silicon media engines. Final Cut Pro wins on Magnetic Timeline speed and Mac-native simplicity, while DaVinci Resolve wins on color grading, Fairlight audio, and Windows/Linux compatibility.",
      },
    ],
  },
  {
    slug: "windows-video-editors",
    label: "Windows PC Editors",
    menuDescription: "Native Windows 10 & 11 software",
    seoTitle: "Best Video Editing Software for Windows | VideoMotif",
    seoDescription:
      "Compare Windows 10 and 11 video editing software by GPU hardware requirements, permanent free 1080p/4K export limits, watermarks, and pricing.",
    h1: "Best Video Editing Software for Windows PC",
    intro:
      "Compare native Windows 10 and Windows 11 desktop video editors across every hardware tier — from lightweight editors for integrated-graphics laptops (Clipchamp, Shotcut) to GPU-accelerated workstations (DaVinci Resolve, Premiere Pro).",
    buyingTip:
      "Windows 11 ships with Microsoft Clipchamp (free 1080p clean exports). For offline 4K exports on Windows without a watermark, choose DaVinci Resolve (high-spec PC) or Kdenlive / Shotcut (modest PC).",
    iconKey: "cpu",
    matches: (e) => e.platforms.includes("Windows"),
    faqs: [
      {
        question:
          "What is the best free video editor for Windows with no watermark?",
        answer:
          "DaVinci Resolve offers pro-grade free 4K editing on capable Windows PCs. For lower-spec Windows laptops, Kdenlive, Shotcut (both 4K offline), and Microsoft Clipchamp (1080p) export with no watermark.",
      },
      {
        question: "Does Windows 11 include a built-in free video editor?",
        answer:
          "Yes — Microsoft Clipchamp is pre-installed on Windows 11 and exports up to 1080p MP4 without a watermark when using your own footage and free stock assets.",
      },
    ],
  },
];

export function getCategoryBySlug(
  slug: string,
): SoftwareCategoryDefinition | undefined {
  return SOFTWARE_CATEGORIES.find((cat) => cat.slug === slug);
}

export function getEditorsForCategory(
  category: SoftwareCategoryDefinition,
): SoftwareEditor[] {
  return SOFTWARE_LIST.filter(category.matches).sort((a, b) =>
    compareDefaultDirectoryOrder(a, b),
  );
}
