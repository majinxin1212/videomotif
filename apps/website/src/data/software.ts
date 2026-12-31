import { REPLAY_AND_TRANSCRIPT_EDITORS } from "./replay-and-transcript-editors";
import { PUBLISHING_VIDEO_EDITORS } from "./publishing-video-editors";
import { DIALOGUE_AND_CLIP_EDITORS } from "./dialogue-and-clip-editors";
import { PHONE_TIMELINE_EDITORS } from "./phone-timeline-editors";
import { DESKTOP_TIMELINE_EDITORS } from "./desktop-timeline-editors";
import { BROWSER_TIMELINE_EDITORS } from "./browser-timeline-editors";
import { MOBILE_VIDEO_EDITORS } from "./mobile-video-editors";
import { TIMELINE_AND_MOBILE_EDITORS } from "./timeline-and-mobile-editors";
import { VIDEO_SHARING_TOOLS } from "./video-sharing-tools";
import { AI_VIDEO_WORKFLOWS } from "./ai-video-workflows";
import { ONLINE_VIDEO_MAKERS } from "./online-video-makers";
import { MOTION_AND_VFX } from "./motion-and-vfx";
import { ANIMATION_WORKFLOWS } from "./animation-workflows";
import { TIMELINE_TOOLS } from "./timeline-tools";
import { CONVERSION_TOOLS } from "./conversion-tools";
import { CAPTION_EDITORS } from "./caption-editors";
import { DESKTOP_RECORDERS } from "./desktop-recorders";
import { ANIMATION_AND_CAPTURE } from "./animation-and-capture";
import { MOTION_TOOLS } from "./motion-tools";
import { PRODUCTION_TOOLS } from "./production-tools";
import { WEB_VIDEO_TOOLS } from "./web-video-tools";
import { EDITING_TOOLS } from "./editing-tools";
import { WORKFLOW_SOFTWARE } from "./workflow-software";
import { CAPTURE_EDITORS } from "./capture-editors";
import { CREATOR_EDITORS } from "./creator-editors";
import { AI_VIDEO_EDITORS } from "./ai-video-editors";
import { REVIEWED_EDITORS } from "./reviewed-editors";
import { ADDITIONAL_EDITORS } from "./additional-editors";
import { EXTRA_SOFTWARE_LIST } from "./software-extra";

export type Platform =
  | "Windows"
  | "macOS"
  | "Linux"
  | "Web"
  | "iOS"
  | "Android"
  | "iPadOS";

export type CategorySlug =
  | "free"
  | "beginners"
  | "youtube"
  | "ai"
  | "online"
  | "professional"
  | "open-source"
  | "screen-recording"
  | "ai-generator"
  | "mobile";

export type PricingModel = "Free" | "Freemium" | "Paid" | "One-time" | "Membership available";

export type WatermarkStatus =
  | "Not applicable"
  | "No watermark on Android"
  | "No logo on templates"
  | "B-roll preview watermark"
  | "Trial reported clean"
  | "No watermark in trial"
  | "No watermark on paid plans"
  | "Watermark reported on slideshows"
  | "None in sample"
  | "No logo in reviewed path"
  | "Reported clean"
  | "Watermark reported"
  | "No logo in MP4 encoder"
  | "Not verified"
  | "None"
  | "Conditional"
  | "Always on free"
  | "Trial only";

export type FreeExportMax =
  | "1080p available"
  | "540p preview"
  | "Reported 360p preview"
  | "720p regional offer"
  | "1080p up to 10 min"
  | "Reported 4K"
  | "Reported 4K excluded"
  | "Reported 720p generation"
  | "Reported 4K One-Tap"
  | "HD excluded"
  | "Encoder dependent"
  | "Reported 480p"
  | "Reported 480p on Android"
  | "HD recording excluded"
  | "HD (unspecified)"
  | "Reported 720p"
  | "Reported 1080p on Android"
  | "Reported 720p for slideshows"
  | "Reported 720p in tutorial"
  | "Reported 1080p"
  | "Subtitle file"
  | "Sync timeline"
  | "Project dimensions"
  | "4K excluded"
  | "No Studio download"
  | "4K recording"
  | "2K recording"
  | "1080p recording"
  | "720p recording"
  | "540p generation"
  | "720p generation"
  | "Credit packs"
  | "Tool dependent"
  | "No download"
  | "1080p upload"
  | "720p (no download)"
  | "576p"
  | "480p"
  | "4K in sample"
  | "4K confirmed"
  | "4K on compatible devices"
  | "No plan cap"
  | "Source resolution"
  | "4K"
  | "1080p"
  | "720p"
  | "Trial only"
  | "No free plan"
  | "Not verified";

export type AccountRequirement = "Not needed in sample" | "Not verified" | "No" | "Optional" | "Yes";

export interface PricingTier {
  plan: string;
  price: string;
  /** Omit when the vendor does not publish a monetary price. */
  currency?: string;
  billingCycle: string;
  /** Identifies a documented subscription even when free access is unknown. */
  paidOffer?: boolean;
  /** UN/CEFACT unit for the displayed installment, independent of contract length. */
  priceUnit?: "MON" | "ANN" | "WEE";
  region?: string;
  notes: string;
  source?: { href: string; label: string };
}

export interface SoftwareFeature {
  command?: string;
  title: string;
  detail: string;
}

export interface SoftwareFaq {
  link?: { href: string; label: string };
  question: string;
  answer: string;
}

export interface SoftwareEditor {
  requirements?: {
    heading: string;
    rows: [string, string][];
    sources: { href: string; label: string }[];
  };
  slug: string;
  name: string;
  aliases: string[];
  monogram: string;
  accentColor: string;
  officialUrl: string;
  pricingUrl: string;
  pricingLinkLabel?: string;
  androidUrl?: string;
  webAppUrl?: string;
  tagline: string;
  detailIntro?: {
    seoTitle?: string;
    overviewHeading?: string;
    editingTip?: string;
    summary: string;
    link: { href: string; label: string };
    pricingHeading?: string;
    exportHeading?: string;
    exportLink?: { href: string; label: string };
  };
  description: string;
  bestFor: string;
  notFor: string;
  platforms: Platform[];
  freePlatforms?: Platform[];
  appleSiliconOnly?: boolean;
  categories: CategorySlug[];
  pricingModel: PricingModel;
  hasFreePlan: boolean | null;
  limitedFreeAccess?: boolean;
  freePlanSummary: string;
  freeExportMax: FreeExportMax;
  outputNote?: string;
  outputSources?: { href: string; label: string }[];
  watermarkSources?: { href: string; label: string }[];
  supports1080p: boolean | null;
  supports4k: boolean | null;
  watermark: WatermarkStatus;
  watermarkConditions: string;
  accountRequired: AccountRequirement;
  browserSupported: boolean;
  aiEditing: boolean | null;
  autoCaptions: boolean | null;
  aiQuota: string;
  beginnerFriendly: boolean;
  pricingTiers: PricingTier[];
  keyFeatures: SoftwareFeature[];
  quickSteps: string[];
  pros: string[];
  cons: string[];
  alternatives: string[];
  compareHref?: string;
  faqs: SoftwareFaq[];
  sourceUrl: string;
  checkedAt: string;
  updatedAt?: string;
  testStatus: "official-docs" | "mixed-sources" | "hands-on";
  verificationNote?: string;
  sampleExport?: {
    environment: string;
    date: string;
    workflow: string;
    result: string;
    files: { name: string; label: string }[];
  };
  /** Inclusive YYYY-MM-DD UTC date for 30-day Featured directory badge & pinning */
  featuredUntil?: string;
}

export const CORE_SOFTWARE_LIST: SoftwareEditor[] = [
  {
    slug: "davinci-resolve",
    updatedAt: "2026-12-29",
    detailIntro: {
      summary:
        "Start with Free for editing, color and audio up to Ultra HD at 60 fps. Studio adds noise reduction, automatic transcription and higher frame rates.",
      link: {
        href: "/compare/adobe-premiere-vs-davinci-resolve",
        label: "Compare Resolve with Premiere Pro",
      },
      pricingHeading: "DaVinci Resolve Free vs Studio",
    },
    name: "DaVinci Resolve",
    aliases: ["Resolve", "Blackmagic DaVinci Resolve", "DaVinci"],
    monogram: "DR",
    accentColor: "#2563eb",
    officialUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    pricingUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    tagline:
      "Multi-track editing, color grading, VFX, and audio post-production with a full-featured free desktop edition.",
    description:
      "DaVinci Resolve combines non-linear editing (Cut and Edit pages), Fusion visual effects, Fairlight audio mixing, and industry-standard color grading in a single desktop application. Free covers UHD (3840 × 2160) at up to 60 fps for supported formats. For a 4096 × 2160 cinema master, check Studio before committing to a project.",
    bestFor:
      "YouTubers, filmmakers, and creators who want pro multi-track editing and color grading with no subscription.",
    notFor:
      "Older low-RAM laptops or anyone looking for quick browser-based social templates.",
    platforms: ["Windows", "macOS", "Linux", "iPadOS"],
    categories: ["mobile", "free", "youtube", "professional"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Permanent free desktop version with multi-track editing, color grading, Fairlight audio, and no watermark.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions:
      "No watermark on standard exports. Studio-only effects show a Studio watermark preview if applied inside the free version.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Core editing is free; Neural Engine AI tools (Voice Isolation, Magic Mask, Auto Subtitles/Transcription) require DaVinci Resolve Studio.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "DaVinci Resolve (Free)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes:
          "Exports up to Ultra HD (3840x2160) at 60fps; excludes 10-bit H.264/H.265 on some platforms, noise reduction, and Studio Neural Engine AI tools.",
      },
      {
        plan: "DaVinci Resolve Studio",
        price: "$295",
        currency: "USD",
        billingCycle: "One-time license",
        region: "US",
        notes:
          "Unlocks multi-GPU acceleration, Neural Engine AI features, Magic Mask, HDR grading, noise reduction, and resolutions above 4K.",
      },
    ],
    keyFeatures: [
      {
        title: "Cut & Edit multi-track timelines",
        detail:
          "Dual-timeline editing designed for fast rough cuts on the Cut page and detailed multi-track assembly on the Edit page.",
      },
      {
        title: "Node-based color grading",
        detail:
          "Primary wheels, curves, qualifiers, and LUT support included in the free tier.",
      },
      {
        title: "Fairlight audio post-production",
        detail:
          "Built-in EQ, dynamics, loudness normalization, and multi-track mixing without leaving the app.",
      },
      {
        title: "Cross-platform desktop & iPad",
        detail:
          "Runs natively on Windows, macOS, Linux, and iPadOS with project library support.",
      },
    ],
    quickSteps: [
      "Create a new project, set your timeline resolution and frame rate, and import clips into the Media Pool.",
      "Trim mistakes on the Cut or Edit page, add titles from the Effects library, and balance voice levels in Fairlight.",
      "Switch to the Deliver page, pick the YouTube or H.264/H.265 preset, and click Add to Render Queue → Render All.",
    ],
    pros: [
      "Free version exports up to 4K 60fps with zero watermark",
      "One-time $295 upgrade for Studio instead of recurring subscriptions",
      "All-in-one editing, color, audio, and motion graphics",
      "Available on Windows, macOS, Linux, and iPadOS",
    ],
    cons: [
      "Steeper learning curve than beginner or template editors",
      "4K playback can slow down with heavy grades and effects",
      "Key AI features like auto transcription and Voice Isolation require Studio",
    ],
    alternatives: ["kdenlive", "adobe-premiere", "capcut"],
    compareHref: "/compare/capcut-vs-davinci-resolve",
    requirements: {
      heading: "DaVinci Resolve system requirements for 21.2.2",
      rows: [
        [
          "Mac",
          "Blackmagic lists Apple silicon, macOS 15 or later, 8 GB of memory and a display of at least 1440 × 900. For Fusion effects, allow 16 GB of memory.",
        ],
        [
          "Windows x86",
          "Start with Windows 10 Creators Update or later and 16 GB of RAM. Fusion needs 32 GB. Check for at least 4 GB of video memory on integrated or dedicated graphics.",
        ],
        [
          "Windows on Arm",
          "Blackmagic lists Windows 11 on Snapdragon X Elite or NVIDIA RTX Spark. Allow 16 GB of RAM, or 32 GB for 4K projects or Fusion.",
        ],
        [
          "Linux",
          "Blackmagic specifies Rocky Linux 8.6, 32 GB of RAM and a dedicated graphics card with at least 4 GB of video memory.",
        ],
      ],
      sources: [
        {
          label: "Blackmagic 21.2.2 release notes and drivers",
          href: "https://www.blackmagicdesign.com/support/readme/11690d9607014e7584a3818a6d69d955",
        },
        {
          label: "Mac App Store requirements",
          href: "https://apps.apple.com/us/app/davinci-resolve/id571213070",
        },
      ],
    },
    faqs: [
      {
        question: "Why does Resolve Free open one MP4 but reject another?",
        answer:
          "MP4 is a container. Compare the codec and bit depth of the two recordings. Blackmagic lists most 8-bit formats for Free. If your camera records 10-bit HEVC, import a sample on the target computer, check picture and sound, then render a graded shot. Keep the camera originals if you test a converted copy.",
        link: { href: "https://www.blackmagicdesign.com/products/davinciresolve", label: "Check Blackmagic’s Free and Studio specifications" },
      },
      {
        question: "Do I need Resolve Studio for a 4K YouTube video?",
        answer:
          "No. For a 3840 × 2160 project at up to 60 fps, test your camera files in Free first. Check playback and export a short graded scene before paying for Studio.",
      },
      {
        question: "How do I check DaVinci Resolve GPU requirements?",
        answer:
          "On Windows x86 and Linux, check that your GPU supports OpenCL 1.2 or CUDA 12.8 for Resolve 21.2.2. Compare your installed driver with the release notes for your platform. Windows on Arm has separate processor and driver requirements.",
        link: {
          href: "/compare/adobe-premiere-vs-davinci-resolve",
          label: "Compare Resolve and Premiere Pro workflows",
        },
      },
      {
        question: "Does the free version of DaVinci Resolve add a watermark?",
        answer:
          "No. Standard projects export cleanly with no watermark up to 4K 60fps. A watermark only appears if you apply a paid Studio-only effect inside the free edition.",
      },
      {
        question: "What is the main difference between Free and Studio?",
        answer:
          "Studio ($295 one-time) adds Blackmagic Neural Engine AI tools (auto captions/transcription, Voice Isolation, Magic Mask), temporal/spatial noise reduction, hardware-accelerated 10-bit H.264/H.265 decoding on Windows, and exports above 4K 60fps.",
      },
      {
        question: "Does DaVinci Resolve require an account to download or use?",
        answer:
          "No account login is required inside the software. Blackmagic asks for a brief registration form on the website before downloading.",
      },
    ],
    sourceUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "capcut",
    updatedAt: "2026-12-31",
    detailIntro: {
      summary:
        "You can export a standard CapCut project without a watermark using your own clips and free assets. Check the ending clip and any Pro effects before exporting.",
      link: {
        href: "/blog/video-editor-watermark-traps-explained#conditional-apps",
        label: "Check template and effect restrictions",
      },
      exportHeading: "Does CapCut have a watermark?",
    },
    name: "CapCut",
    aliases: ["CapCut Desktop", "CapCut Web", "ByteDance CapCut"],
    monogram: "CC",
    accentColor: "#111827",
    officialUrl: "https://www.capcut.com/",
    pricingUrl: "https://www.capcut.com/",
    webAppUrl: "https://www.capcut.com/editor",
    tagline:
      "Fast short-form and multi-platform editor with templates, auto captions, and desktop, web, and mobile apps.",
    description:
      "CapCut is built for rapid social video workflows across Windows, macOS, web browsers, iOS, iPadOS, and Android. It pairs a familiar timeline with trending templates, auto-captions, and AI effects, though many popular assets and features now require a Pro subscription.",
    bestFor:
      "Short-form creators making TikToks, Reels, and YouTube Shorts who want fast captions and built-in effects.",
    notFor:
      "Creators who need predictable offline-only free exports without encountering Pro-gated assets or frequent plan changes.",
    platforms: ["Windows", "macOS", "Web", "iOS", "iPadOS", "Android"],
    categories: ["mobile", "beginners", "youtube", "online", "ai"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free tier available across desktop, web, and mobile, but many effects, auto-caption runs, and export options are increasingly gated behind Pro.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "Conditional",
    watermarkConditions:
      "Standard timeline exports can disable the ending clip watermark, but template exports or using Pro assets without a subscription trigger watermark or export blocks. Terms vary by platform and region.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Auto captions, AI removal, and Pro effects have limited free usage or require CapCut Pro; exact monthly allowances vary by region and platform.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes:
          "Basic cutting, text, and standard effects. Pro-tagged effects, transitions, and many AI features require upgrading before export.",
      },
      {
        plan: "CapCut Pro",
        price: "Varies by region & store",
        currency: "USD",
        billingCycle: "Monthly / Annual",
        region: "US / Global",
        notes:
          "Unlocks Pro effects, cloud storage, higher export presets, and expanded AI caption/editing tools. Check in-app pricing for your platform.",
      },
    ],
    keyFeatures: [
      {
        title: "Cross-device editing (Desktop, Web, Mobile)",
        detail:
          "Edit in a browser, desktop app, or phone with optional cloud space sync.",
      },
      {
        title: "Auto captions & stylized social text",
        detail:
          "Generates animated captions suited for vertical short-form videos.",
      },
      {
        title: "One-click aspect ratio & reframe",
        detail:
          "Switch quickly between 9:16 vertical, 1:1 square, and 16:9 widescreen layouts.",
      },
      {
        title: "Built-in effects, transitions & audio library",
        detail:
          "Large catalog of ready-made transitions and stickers, with Pro items labeled.",
      },
    ],
    quickSteps: [
      "Open a new project on Desktop, Web, or Mobile and import your raw vertical or horizontal clips.",
      "Split and delete dead air on the timeline, apply Auto Captions, and remove any Pro-labeled effects if exporting on Free.",
      "Click Export, choose 1080p (or 4K where available), and verify no Pro assets are blocking clean export.",
    ],
    pros: [
      "Very fast workflow for vertical Shorts, Reels, and TikToks",
      "Available on Windows, macOS, Web, iOS, iPadOS, and Android",
      "Strong animated captions and ready-made effects",
    ],
    cons: [
      "Many formerly free effects and AI caption tools now require Pro",
      "Pricing and free export limits differ by region and platform",
      "Less suited for complex long-form color grading or offline archival projects",
    ],
    alternatives: ["davinci-resolve", "vlog-star", "vidma-cut", "media-io", "clipchamp", "kdenlive", "instagram-edits", "alight-motion"],
    compareHref: "/compare/capcut-vs-davinci-resolve",
    faqs: [
      {
        question: "How do I turn a long edit into a Short without adding a template logo?",
        answer:
          "Duplicate the project, keep one complete idea and reframe the subject for a vertical screen. Use a standard timeline and check the ending before exporting.",
        link: {
          href: "/blog/youtube-and-shorts-editing-workflow#repurpose-shorts",
          label: "Follow the Shorts editing steps",
        },
      },
      {
        question: "Does CapCut add a watermark in the free version?",
        answer:
          "It depends on the project. If a CapCut logo appears at the end, look for a separate ending clip and delete it. If the export screen asks you to upgrade, replace Pro effects or try a standard project instead of a branded template. Options vary by platform and region.",
      },
      {
        question: "Does CapCut work offline?",
        answer:
          "On iPad, yes for basic edits. With the app installed and footage on the device, you can trim, split clips and add text offline. Reconnect to fetch online music or templates, sync a project or share to the cloud. Check local export separately on your device before relying on it.",
        link: {
          href: "https://www.capcut.com/resource/how-to-download-capcut-on-ipad",
          label: "Read CapCut’s iPad guide",
        },
      },
      {
        question: "How can I test offline editing on a laptop?",
        answer:
          "The iPad instructions do not establish which desktop or web features work offline. In the desktop app, save a copy with local clips, disconnect briefly and reopen it. Try a short export with the effects you plan to use, then play the saved file. If you need a browser editor instead, check its sign-in and download steps before starting.",
        link: {
          href: "/online-video-editors#no-sign-up",
          label: "See the browser export test",
        },
      },
      {
        question: "Can I edit in a browser?",
        answer:
          "Yes. CapCut offers a browser editor and apps for Windows, macOS, iOS, iPadOS and Android.",
      },
      {
        question: "Why do users look for CapCut alternatives?",
        answer:
          "Common reasons include Pro paywalls on auto captions and effects, regional availability restrictions, and needing an offline desktop editor with predictable free 4K export.",
      },
    ],
    sourceUrl: "https://www.capcut.com/help/video-without-watermark",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "adobe-premiere",
    updatedAt: "2026-12-29",
    detailIntro: {
      seoTitle: "Adobe Premiere Pro Pricing and Plan Options",
      summary:
        "Adobe’s US single-app plan costs $22.99 a month with a one-year commitment. That comes to $275.88 over 12 months before tax.",
      link: {
        href: "/alternatives/adobe-premiere",
        label: "Compare alternatives without an annual contract",
      },
      pricingHeading: "How much is Premiere Pro?",
    },
    name: "Adobe Premiere",
    aliases: ["Premiere Pro", "Adobe Premiere Pro", "Premiere"],
    monogram: "Pr",
    accentColor: "#6366f1",
    officialUrl: "https://www.adobe.com/products/premiere.html",
    pricingUrl: "https://www.adobe.com/creativecloud/plans.html",
    tagline:
      "Industry-standard desktop timeline editor with text-based editing, transcript captions, and deep Creative Cloud integration.",
    description:
      "Adobe Premiere Pro is a subscription-based professional video editor for Windows and macOS. It excels in multi-track YouTube and broadcast workflows, offering built-in Text-Based Editing, automatic transcription, Enhance Speech, and Dynamic Link with After Effects.",
    bestFor:
      "Professional editors, agencies, and high-output YouTube teams already using After Effects, Photoshop, or Audition.",
    notFor:
      "Hobbyists or budget creators looking for a permanent free plan or a one-time purchase.",
    platforms: ["Windows", "macOS"],
    categories: ["youtube", "ai", "professional"],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary:
      "No permanent free plan. Adobe offers a 7-day free trial that converts to a paid subscription unless canceled.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions:
      "Exports during the 7-day trial and paid subscription have no watermark, but editing stops when the trial or subscription ends.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Local speech-to-text transcription, Text-Based Editing, and Enhance Speech are included with an active Premiere Pro subscription; generative Firefly features use monthly generative credits.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Premiere Pro Single App",
        priceUnit: "MON",
        price: "$22.99/mo",
        currency: "USD",
        billingCycle: "Annual, billed monthly",
        region: "US",
        notes:
          "Includes Premiere Pro, 100 GB cloud storage, and Adobe Fonts. Month-to-month billing costs more.",
      },
      {
        plan: "Creative Cloud Pro",
        price: "$69.99/mo",
        currency: "USD",
        billingCycle: "Annual, billed monthly",
        region: "US",
        notes:
          "Regular US rate for individuals, including Premiere, After Effects and Photoshop. Introductory offers may change the first bills.",
      },
    ],
    keyFeatures: [
      {
        title: "Text-Based Editing & auto transcription",
        detail:
          "Transcribe source clips locally, delete pauses or filler words from the transcript, and turn transcripts directly into captions.",
      },
      {
        title: "Enhance Speech & audio remix",
        detail:
          "Clean noisy dialogue and automatically re-time music tracks to match video duration.",
      },
      {
        title: "Dynamic Link with After Effects",
        detail:
          "Round-trip motion graphics compositions without intermediate rendering.",
      },
      {
        title: "Broad camera format & plugin ecosystem",
        detail:
          "Supports cinema RAW formats, proxies, and thousands of third-party transitions and MOGRTs.",
      },
    ],
    quickSteps: [
      "Create a project, import footage, and enable automatic transcription in the Text panel.",
      "Cut talking-head mistakes by deleting sentences in the transcript, then refine timing on the timeline.",
      "Open the Export workspace, choose Match Source or the YouTube 1080p/4K preset, and export.",
    ],
    pros: [
      "Fast local transcription and Text-Based Editing built in",
      "Deep integration with After Effects, Photoshop, and Audition",
      "Industry-standard format support, proxies, and team collaboration",
    ],
    cons: [
      "No free tier — recurring subscription required after 7-day trial",
      "Early cancellation fees apply on annual-billed-monthly plans",
      "Heavy system requirements for complex 4K multi-track timelines",
    ],
    alternatives: ["adobe-after-effects", "autopod", "firecut", "davinci-resolve", "final-cut-pro", "descript", "adobe-express", "avid-media-composer", "adobe-media-encoder", "adobe-firefly"],
    requirements: {
      heading: "Adobe Premiere Pro system requirements",
      rows: [
        [
          "Windows · Intel or AMD",
          "Premiere 27.0 and 27.0.1 require Windows 11 24H2 or later and at least 8 GB of RAM. Adobe recommends 16 GB for HD and 32 GB or more for 4K.",
        ],
        [
          "Windows on Arm",
          "Adobe specifies at least 16 GB of shared memory. Check the supported processor list for your version.",
        ],
        [
          "Windows graphics",
          "Check the GPU model as well as its memory. Adobe lists a minimum of 4 GB of GPU memory for NVIDIA, Intel and AMD graphics and recommends 8 GB.",
        ],
        [
          "Mac · Apple silicon",
          "For the same versions, Adobe lists macOS 15 or later and 8 GB of unified memory. The recommendation is 16 GB of unified memory.",
        ],
        [
          "Storage",
          "Leave 8 GB free for the app, plus temporary space during installation. Budget separately for source media, cache files and exports.",
        ],
      ],
      sources: [
        {
          label: "Adobe specifications for Premiere, including Windows on Arm",
          href: "https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html",
        },
      ],
    },
    faqs: [
      {
        question: "What if I only need a fixed term for occasional edits?",
        answer:
          "Premiere Elements is a separate editor with a three-year license. The editor stops working at the end of the term, and the license does not renew automatically.",
        link: {
          href: "/software/premiere-elements#pricing",
          label: "Check Premiere Elements pricing",
        },
      },
      {
        question: "Is 8 GB of RAM enough for Premiere Pro?",
        answer:
          "For Premiere 27.0 and 27.0.1, 8 GB meets the memory minimum on Intel or AMD Windows PCs and Apple silicon Macs. Windows on Arm needs 16 GB of shared memory. Adobe recommends 16 GB for HD on Windows and 16 GB of unified memory on Mac.",
        link: {
          href: "/categories/windows-video-editors",
          label: "Find a lightweight video editor for Windows",
        },
      },
      {
        question: "Can I subscribe to Premiere Pro for just one month?",
        answer:
          "Check the commitment at checkout. The annual plan splits a year of payments into monthly bills. For a short project, look for the monthly plan with no annual commitment and compare its current price.",
      },
      {
        question: "Is Adobe Premiere Pro free?",
        answer:
          "No. Adobe Premiere Pro only offers a 7-day free trial. After the trial, an active Creative Cloud subscription is required.",
      },
      {
        question: "Does Premiere Pro support automatic subtitles?",
        answer:
          "Yes. Speech-to-Text transcription and caption generation run locally in multiple languages and are included with the subscription.",
      },
      {
        question: "Is Premiere Pro the same as Adobe Premiere?",
        answer:
          "Yes. Adobe lists the desktop editor as Premiere on its plans page. Premiere Elements is a separate product.",
      },
    ],
    sourceUrl: "https://www.adobe.com/products/premiere/plans.html",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "final-cut-pro",
    updatedAt: "2026-12-31",
    detailIntro: {
      summary:
        "Final Cut Pro costs $299.99 for a standalone Mac license in the US. Apple Creator Studio covers Mac and iPad for $12.99 a month or $129 a year.",
      link: {
        href: "/blog/one-time-purchase-vs-subscription-video-editors",
        label: "Compare one-time and subscription costs",
      },
      pricingHeading: "Final Cut Pro price for Mac and iPad",
    },
    name: "Final Cut Pro",
    aliases: ["FCP", "FCPX", "Final Cut Pro for Mac", "Final Cut Pro for iPad"],
    monogram: "FC",
    accentColor: "#7c3aed",
    officialUrl: "https://www.apple.com/final-cut-pro/",
    pricingUrl: "https://www.apple.com/final-cut-pro/",
    tagline:
      "Apple-optimized Mac and iPad editor with a Magnetic Timeline, fast Apple Silicon rendering, and a one-time Mac license.",
    description:
      "Final Cut Pro is Apple's flagship video editor. On macOS it is sold as a one-time purchase ($299.99), and it is also included in the Apple Creator Studio subscription ($12.99/mo or $129/yr) covering both Mac and iPad, delivering fast Apple Silicon playback and export.",
    bestFor:
      "Mac-based YouTubers and solo editors who want fast Apple Silicon performance and a one-time purchase on macOS.",
    notFor:
      "Windows or Linux users, or teams that need cross-platform project sharing.",
    platforms: ["macOS", "iPadOS"],
    categories: ["mobile", "youtube", "professional"],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary:
      "No permanent free plan, but Apple Creator Studio includes a one-month free trial with Final Cut Pro.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions:
      "No watermark during the Apple Creator Studio free trial or after purchase.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Check the hardware requirements for Magnetic Mask and Transcribe to Captions. Image Generation requires Apple Creator Studio.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Final Cut Pro for Mac",
        price: "$299.99",
        currency: "USD",
        billingCycle: "One-time purchase",
        region: "US",
        notes:
          "Pay once for the Mac app. The iPad version and subscription features such as the Content Hub are separate.",
      },
      {
        plan: "Apple Creator Studio (Mac + iPad)",
        price: "$12.99/mo or $129/yr",
        currency: "USD",
        billingCycle: "Subscription (one-month trial for eligible new subscribers)",
        region: "US",
        notes:
          "Includes Final Cut Pro on Mac and iPad. Eligible US college students and educators can choose the education plan for $2.99 a month or $29.99 a year.",
      },
    ],
    keyFeatures: [
      {
        title: "Magnetic Timeline",
        detail:
          "Automatically prevents clip collisions and keeps connected B-roll and audio in sync while trimming.",
      },
      {
        title: "Apple Silicon optimization",
        detail:
          "Hardware-accelerated ProRes, H.264, and HEVC playback and exports on M-series Macs.",
      },
      {
        title: "Local AI masking & captions",
        detail:
          "Magnetic Mask and Transcribe to Captions run on-device on supported Apple Silicon Macs.",
      },
      {
        title: "Seamless upgrade path from iMovie",
        detail:
          "Import existing iMovie projects directly into Final Cut Pro without rebuilding timelines.",
      },
    ],
    quickSteps: [
      "Create a Library and Event, import clips, and drop your primary A-roll onto the Magnetic Timeline.",
      "Use the Blade tool to remove mistakes, attach B-roll and titles above the main storyline, and generate captions.",
      "Click Share → Export File (or Apple Devices / YouTube) to render in 1080p or 4K.",
    ],
    pros: [
      "One-time $299.99 Mac license, or included in Apple Creator Studio ($12.99/mo)",
      "Very fast playback and rendering on M-series Macs",
      "Watermark-free exports and Magnetic Mask for isolating subjects",
    ],
    cons: [
      "Exclusive to macOS and iPadOS — no Windows or Linux version",
      "The standalone Mac purchase excludes iPad access. Apple Creator Studio covers both devices.",
      "Magnetic Timeline feels unfamiliar to editors used to traditional tracks",
    ],
    alternatives: ["davinci-resolve", "imovie", "adobe-premiere"],
    faqs: [
      {
        question: "How much space do I need to install Final Cut Pro and edit on a Mac?",
        answer:
          "The US Mac App Store lists the standalone app at 6.5 GB. Apple specifies 7.2 GB of available disk space for installation. Allow extra space for footage, libraries, render files and exports. The size of those files depends on the project.",
        link: {
          href: "https://apps.apple.com/us/app/final-cut-pro/id424389933",
          label: "Check the current Mac App Store size",
        },
      },
      {
        question: "Is 8 GB of memory enough?",
        answer:
          "Yes, if the Mac meets the other requirements. Apple lists 8 GB of memory as the minimum and recommends 16 GB. Some features require Apple silicon.",
      },
      {
        question: "How much does Apple Creator Studio cost?",
        answer:
          "In the US, Apple Creator Studio costs $12.99 a month or $129 a year and includes Final Cut Pro for Mac and iPad. For Mac alone, the standalone app costs $299.99 once.",
      },
      {
        question: "How do I get the student discount?",
        answer:
          "In the US, open Final Cut Pro, choose See All Plans and select the Apple Creator Studio education plan. Verify your college student or educator status each year. The discount applies to the subscription. The standalone Mac purchase is priced separately.",
        link: {
          href: "https://creatorstudio.apple.com/en-us/info/student",
          label: "Check Apple’s education eligibility and pricing",
        },
      },
      {
        question: "Where can I buy the Mac app outright?",
        answer:
          "Choose the standalone Final Cut Pro app in the Mac App Store. The US price is $299.99 for a one-time Mac purchase. Apple Creator Studio includes both Mac and iPad access and some exclusive features.",
        link: { href: "#pricing", label: "Compare the Mac purchase with Apple Creator Studio" },
      },
      {
        question: "Does the Mac purchase include the iPad app?",
        answer:
          "No. The standalone Mac purchase only licenses the Mac app. To use both versions under one plan, choose Apple Creator Studio.",
      },
      {
        question: "How do I compare a subscription with a one-time purchase?",
        answer:
          "Three years at the standard US annual rate cost $387. Buying Final Cut Pro for Mac once costs $299.99. Choose the subscription if you also need iPad access or other apps in the bundle.",
        link: {
          href: "/blog/one-time-purchase-vs-subscription-video-editors#subscription-inclusions",
          label: "Compare three-year editing costs",
        },
      },
      {
        question: "How long is the subscription trial?",
        answer:
          "Apple offers a one-month free trial of Apple Creator Studio (which includes Final Cut Pro for Mac and iPad) with no export watermark.",
      },
      {
        question: "Can I run Final Cut Pro on Windows?",
        answer:
          "No. Final Cut Pro only runs on macOS and iPadOS. Windows users looking for a one-time or free pro alternative should look at DaVinci Resolve.",
      },
    ],
    sourceUrl: "https://www.apple.com/final-cut-pro/",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "imovie",
    updatedAt: "2026-12-29",
    detailIntro: {
      seoTitle: "Is iMovie Free? Pricing, Devices and 4K Export",
      summary:
        "Apple offers iMovie for free on compatible Macs, iPhones and iPads. You can edit and export without a subscription or an added logo.",
      link: {
        href: "/categories/windows-video-editors",
        label: "Find free Windows alternatives",
      },
      exportHeading: "Is iMovie free on Mac, iPhone and iPad?",
    },
    name: "iMovie",
    aliases: ["Apple iMovie"],
    monogram: "iM",
    accentColor: "#4f46e5",
    officialUrl: "https://www.apple.com/imovie/",
    pricingUrl: "https://apps.apple.com/us/app/imovie/id408981434",
    tagline:
      "Download iMovie free on compatible Macs, iPhones and iPads. Edit a first movie and export in 4K with supported footage.",
    description:
      "iMovie is Apple's free consumer video editor for macOS, iOS, and iPadOS. It offers clean drag-and-drop trimming, simple titles, green-screen support, and 4K export without subscriptions or watermarks, though it is limited to 16:9 widescreen projects on Mac.",
    bestFor:
      "Apple users making their first horizontal YouTube videos, family projects, or school presentations for free.",
    notFor:
      "Windows/Android users, or creators who need native 9:16 vertical editing, multi-track overlays, or automatic captions.",
    platforms: ["macOS", "iOS", "iPadOS"],
    categories: ["mobile", "free", "beginners"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "Free on Mac, iPhone and iPad. Apple specifies 3840 × 2160 at 30 fps for 4K sharing. Check the delivery frame rate before editing sports footage.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "iMovie leaves its logo off shared movies. A title or theme graphic visible in the timeline will still appear in the file.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: false,
    aiQuota: "No built-in AI editing or auto-caption generator.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "iMovie (Full App)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Included free with Apple hardware via the App Store.",
      },
    ],
    keyFeatures: [
      {
        title: "Clean beginner timeline",
        detail:
          "Simple split, trim, transition, and title controls with almost no setup friction.",
      },
      {
        title: "Free 4K 60fps export",
        detail:
          "Exports crisp 1080p and 4K MP4/MOV files with zero watermarks or paywalls.",
      },
      {
        title: "iPhone/iPad to Mac handoff",
        detail:
          "Start a project on iPhone or iPad and send it via AirDrop or iCloud Drive to finish on Mac (one-way to Mac or Final Cut Pro).",
      },
      {
        title: "Built-in sound effects & basic audio cleanup",
        detail:
          "Includes royalty-free sound effects and simple background noise reduction.",
      },
    ],
    quickSteps: [
      "Create a new Movie project and drag clips from Finder or Photos into the timeline.",
      "Press Command+B to split out mistakes, drop a title from the Titles tab, and adjust clip volume.",
      "Click the Share button → Export File, choose 1080p or 4K, and save your MP4/MOV.",
    ],
    pros: [
      "Completely free with 4K export and zero watermarks",
      "Very easy to learn on your first project",
      "Projects can be upgraded directly into Final Cut Pro later",
    ],
    cons: [
      "Apple devices only — no Windows, Linux, Android, or web version",
      "Mac version is locked to 16:9 widescreen (awkward for vertical 9:16 Shorts)",
      "No built-in auto captions and limited to two video tracks",
    ],
    alternatives: ["clipchamp", "perfect-video", "vixer", "videorama", "videoshop", "davinci-resolve", "capcut", "gopro-quik"],
    faqs: [
      {
        question: "Why is 4K missing after I added a 1080p intro on Mac?",
        answer:
          "The first clip sets the movie format on Mac. Create a new movie, add your 4K camera shot first, then move the HD intro ahead of it. Check the resolution under Share File before rebuilding the rest of the edit.",
        link: { href: "https://support.apple.com/en-us/102276", label: "Apple’s 4K and frame rate instructions" },
      },
      {
        question: "Do I need to pay for iMovie to export in 4K?",
        answer:
          "No. Check that your device supports 4K and that the project contains compatible 4K footage. If 4K is missing from the share menu, check the project settings and original clip first.",
      },
      {
        question: "Can I edit vertical 9:16 videos in iMovie on Mac?",
        answer:
          "iMovie for Mac defaults to a 16:9 widescreen canvas, so vertical clips either get pillarboxed or cropped unless you use workarounds. For native 9:16 Shorts, consider CapCut, Clipchamp, or DaVinci Resolve.",
      },
      {
        question: "Can I transfer an iMovie project from iPhone to Mac?",
        answer:
          "Yes, you can move an iMovie project from iPhone or iPad to iMovie on Mac (and from Mac to Final Cut Pro), but you cannot transfer a Mac project back to iOS.",
      },
      {
        question: "Does iMovie have a watermark or time limit?",
        answer:
          "Apple adds no watermark or subscription timer. Available storage and the project format still affect what you can export.",
      },
    ],
    sourceUrl: "https://support.apple.com/en-us/102276",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "clipchamp",
    updatedAt: "2026-12-31",
    detailIntro: {
      seoTitle: "Clipchamp Free Exports and Microsoft 365",
      summary:
        "Clipchamp exports up to 1080p without a watermark on a free personal account. Use your own clips and free stock, or upgrade for 4K.",
      link: {
        href: "/online-video-editors",
        label: "Compare browser editors for clean exports",
      },
      exportHeading: "Does Clipchamp have a watermark?",
    },
    name: "Microsoft Clipchamp",
    aliases: ["Clipchamp", "Windows Clipchamp"],
    monogram: "MC",
    accentColor: "#8b5cf6",
    officialUrl: "https://clipchamp.com/",
    pricingUrl: "https://clipchamp.com/en/pricing/",
    webAppUrl: "https://app.clipchamp.com/",
    tagline:
      "Browser and Windows video editor with free 1080p watermark-free exports, screen recording, and built-in auto captions.",
    description:
      "Microsoft Clipchamp runs in Chrome/Edge browsers and as a built-in Windows 11 app. Its free personal plan allows unlimited 1080p exports without a watermark as long as you avoid premium stock assets, making it one of the most approachable starting points for beginners.",
    bestFor:
      "Beginners and Windows/browser users who want quick 1080p watermark-free exports without installing heavy desktop software.",
    notFor:
      "Creators who need free 4K exports, offline Linux/macOS native apps, or advanced color grading.",
    platforms: ["Web", "Windows"],
    categories: ["free", "beginners", "online"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free personal plan exports unlimited 1080p videos with no watermark when using your own footage and free assets.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Clipchamp adds no watermark. Premium stock or effects can block free export. Replace them with free assets and select 1080p or lower.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Free personal accounts include auto captions and text-to-speech. Microsoft 365 Personal and Family include brand kits and 4K export.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free (Personal)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes:
          "Up to 1080p HD export with no watermark (using own/free assets), basic filters, screen recorder, and auto captions.",
      },
      {
        plan: "Microsoft 365 Personal or Family",
        price: "Included in subscription",
        currency: "USD",
        billingCycle: "Monthly / Annual",
        region: "US",
        notes:
          "Standard US Microsoft 365 rates are $9.99/month or $99.99/year for Personal and $12.99/month or $129.99/year for Family. Both include 4K exports, premium stock and brand kits. Introductory offers may differ.",
        source: {
          href: "https://www.microsoft.com/en-us/microsoft-365/buy/compare-all-microsoft-365-products",
          label: "Microsoft 365 US subscription prices",
        },
      },
    ],
    keyFeatures: [
      {
        title: "In-browser processing with no long uploads",
        detail:
          "Uses local browser resources in Chrome or Edge so your source files do not have to upload to a remote server before editing.",
      },
      {
        title: "Free 1080p watermark-free export",
        detail:
          "Export full HD videos using your own recordings without paying for a subscription.",
      },
      {
        title: "Built-in webcam & screen recorder",
        detail:
          "Record tutorials or talking-head clips directly into the timeline.",
      },
      {
        title: "Auto captions & text-to-speech",
        detail:
          "Generate editable subtitles and voiceovers in multiple languages.",
      },
    ],
    quickSteps: [
      "Open Clipchamp in Chrome, Edge, or the Windows app and sign in with a Microsoft account.",
      "Import your footage, trim pauses on the timeline, and add a title or turn on Captions in the right panel.",
      "Click Export and select 1080p HD for a watermark-free MP4 download.",
    ],
    pros: [
      "Free personal plan exports 1080p with no watermark",
      "Runs directly in Chrome/Edge without uploading huge source files",
      "Includes screen recording and auto captions on the free tier",
    ],
    cons: [
      "Requires a Microsoft account to edit and export",
      "Free tier caps exports at 1080p (4K is included with Microsoft 365 Personal and Family)",
      "Best browser experience is limited to Chromium browsers (Chrome / Edge)",
    ],
    alternatives: ["canva", "vimeo-video-editor", "mastershot-studio", "flixier", "capcut", "shotcut", "google-vids"],
    watermarkSources: [
      { href: "https://support.microsoft.com/en-us/clipchamp/does-clipchamp-add-a-watermark-to-videos", label: "Microsoft on watermarks and premium assets" },
    ],
    faqs: [
      {
        question: "Can I still edit on an iPhone?",
        answer: "Microsoft ended support for the Clipchamp iOS app on June 9, 2026. Projects saved only in the iOS app may have been deleted. Look for an MP4 you previously exported. Start new projects on the desktop web app or Windows.",
        link: { href: "https://support.microsoft.com/en-us/clipchamp/clipchamp-ios-app-deprecation", label: "Microsoft’s iOS retirement notice" },
      },
      {
        question: "Does Clipchamp upload my original videos?",
        answer:
          "Personal projects normally read local originals unless you enable Content Backup. Work and school accounts store media in OneDrive or SharePoint. Check the active account and whether the source folder syncs before importing client footage.",
        link: { href: "https://support.microsoft.com/en-us/clipchamp/how-clipchamp-stores-and-processes-media-files-in-editing-projects", label: "Microsoft’s media storage rules" },
      },
      {
        question: "Is it safe to transcribe a confidential interview locally in Clipchamp?",
        answer:
          "Clipchamp sends audio to Azure Cognitive Services for autocaptions. Turning off Content Backup does not disable this processing. If the client requires offline transcription, skip autocaptions and use an approved local tool.",
        link: { href: "/software/kdenlive#faq", label: "See Kdenlive’s local speech recognition setup" },
      },
      {
        question: "Can I save a subtitle file without burning captions into the picture?",
        answer:
          "Download the corrected captions as an SRT file. Turn on Hide captions in video, export the movie and play it without the SRT to check for visible text. Upload the matching SRT separately if viewers should be able to toggle captions.",
        link: { href: "https://support.microsoft.com/en-us/clipchamp/how-to-use-autocaptions-in-clipchamp", label: "Microsoft’s SRT download steps" },
      },
      {
        question: "What if my school sends a WeVideo invitation?",
        answer:
          "Use the assigned school account before uploading footage. Check its publishing allowance and branding rules with the teacher.",
        link: { href: "/software/wevideo#pricing", label: "Compare with personal WeVideo limits" },
      },
      {
        question: "Why does Clipchamp ask me to pay at export?",
        answer:
          "Check the export resolution and every track, including music. Switch from 4K to 1080p and replace any premium stock, filters or effects before trying again.",
      },
      {
        question: "Does Clipchamp add a watermark to free exports?",
        answer:
          "No, as long as you use your own footage and free-labeled assets. Replace premium stock with free assets or use a Microsoft 365 Personal or Family subscription.",
      },
      {
        question: "Can I export in 4K on Clipchamp's free plan?",
        answer:
          "No. The free personal plan exports up to 1080p. Microsoft 365 Personal and Family include 4K UHD export.",
      },
      {
        question: "Does Clipchamp work on Mac?",
        answer:
          "Yes, via the web app in Google Chrome or Microsoft Edge on macOS. There is no native macOS desktop app.",
      },
    ],
    sourceUrl: "https://clipchamp.com/en/pricing/",
    checkedAt: "2026-12-31",
    testStatus: "official-docs",
  },
  {
    slug: "canva",
    updatedAt: "2026-12-29",
    detailIntro: {
      seoTitle: "Is Canva Good for Video Editing? Pricing & Uses",
      summary:
        "Canva suits short promos with branded text and simple cuts. For long interviews with multiple audio tracks, a dedicated timeline gives you finer control.",
      link: {
        href: "/online-video-editors",
        label: "Compare browser editors and free export rules",
      },
      overviewHeading: "Is Canva good for video editing?",
    },
    name: "Canva Video Editor",
    aliases: ["Canva", "Canva Video"],
    monogram: "CV",
    accentColor: "#06b6d4",
    officialUrl: "https://www.canva.com/video-editor/",
    pricingUrl: "https://www.canva.com/pricing/",
    webAppUrl: "https://www.canva.com/video-editor/",
    tagline:
      "Template-driven browser video editor built for social posts, presentations, and branded graphics with free 1080p MP4 export.",
    description:
      "Canva's Video Editor brings its drag-and-drop graphic design canvas to short-form and presentation videos. You can upload your own footage, combine it with text animations and layouts, and export 1080p MP4s for free without a watermark — provided you avoid Pro-tagged stock elements.",
    bestFor:
      "Social media managers, marketers, and beginners creating branded reels, slideshows, and promo clips in a browser.",
    notFor:
      "Long-form multi-track YouTube editing, audio mixing, or complex timeline cuts.",
    platforms: ["Web", "Windows", "macOS", "iOS", "Android"],
    categories: ["mobile", "online", "beginners", "free"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free plan exports 1080p MP4 videos without a watermark when using your own media and free elements.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: false,
    watermark: "Conditional",
    watermarkConditions:
      "No watermark when using your own uploads and free elements. Pro-tagged stock clips, music, or graphics display a Canva watermark until purchased or upgraded to Pro.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Magic Studio AI tools (including Background Remover and Beat Sync) are mostly gated behind Canva Pro or limited trial runs.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Canva Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes:
          "1080p MP4 export, 5 GB cloud storage, and access to free templates and elements.",
      },
      {
        plan: "Canva Pro",
        price: "$15/mo or $120/yr",
        currency: "USD",
        billingCycle: "Monthly / Annual",
        region: "US",
        notes:
          "Unlocks Pro stock library, Background Remover, Brand Kits, Magic Resize, and 1 TB storage.",
      },
    ],
    keyFeatures: [
      {
        title: "Design-first templates & typography",
        detail:
          "Thousands of ready-made layouts for YouTube intros, Instagram Reels, TikToks, and slides.",
      },
      {
        title: "Real-time cloud collaboration",
        detail:
          "Share edit or comment links with teammates directly in the browser.",
      },
      {
        title: "Scene-based timeline",
        detail:
          "Organizes video like presentation slides, making basic trimming intuitive for non-editors.",
      },
      {
        title: "Cross-platform sync",
        detail:
          "Work in any modern browser or sync with Canva's desktop and mobile apps.",
      },
    ],
    quickSteps: [
      "Pick a 16:9 Video or 9:16 Mobile Video canvas and upload your clips.",
      "Trim clip duration on the bottom timeline, add text overlays, and check that no crown (Pro) elements are used on Free.",
      "Click Share → Download → MP4 Video (1080p) to save your finished file.",
    ],
    pros: [
      "Easiest tool for combining graphic design, text layouts, and short video clips",
      "Free 1080p MP4 export with no watermark when using own/free assets",
      "Works across every browser and mobile device with team sharing",
    ],
    cons: [
      "Scene-based timeline is limiting for multi-track editing or detailed audio work",
      "Many attractive templates and stock assets are Pro-only",
      "Requires uploading footage to Canva's cloud and logging into an account",
    ],
    alternatives: ["promo-com", "placeit-video-maker", "clipfly", "visme", "powtoon", "clipchamp", "veed", "capcut", "animoto"],
    faqs: [
      {
        question: "What else can I use to caption a short product video?",
        answer:
          "Try Adobe Express with the same clip and free design elements. Check captions against the product label and download a sample MP4.",
        link: { href: "/software/adobe-express#features", label: "See Adobe Express video tools" },
      },
      {
        question: "How can I check a Canva video template before paying?",
        answer:
          "Duplicate a page, replace its sample footage and music with your own files, then export a short MP4. Check any premium elements flagged during download before building the rest of the video.",
      },
      {
        question: "Does Canva put a watermark on free videos?",
        answer:
          "No, if you only use your own uploaded footage and free elements. If a template contains Pro stock video, photos, or audio, Canva marks those elements with a watermark unless you swap them out or upgrade to Canva Pro.",
      },
      {
        question: "What resolution does Canva export video in?",
        answer:
          "Canva exports standard MP4 videos at 1080p HD on both Free and Pro plans (higher resolution support is limited compared to desktop NLEs).",
      },
      {
        question: "Is Canva good for long YouTube videos?",
        answer:
          "It works well for short intros, slides, and Reels, but lacks multi-track audio/video precision for 10+ minute YouTube edits.",
      },
    ],
    sourceUrl: "https://www.canva.com/video-editor/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "veed",
    updatedAt: "2026-12-31",
    detailIntro: {
      seoTitle: "VEED Free Subtitle Minutes and Export Limits",
      summary:
        "VEED Free includes 10 minutes of automatic subtitles per month. Export watermarked videos at up to 720p or choose a paid plan to remove the logo.",
      link: {
        href: "/online-video-editors",
        label: "Find browser editors without a watermark",
      },
      exportHeading: "Is VEED free?",
    },
    name: "VEED",
    aliases: ["VEED.IO", "VEED Video Editor"],
    monogram: "VD",
    accentColor: "#0ea5e9",
    officialUrl: "https://www.veed.io/",
    pricingUrl: "https://www.veed.io/pricing",
    webAppUrl: "https://www.veed.io/workspaces",
    tagline:
      "Browser-based AI video editor focused on fast auto subtitles, eye-contact correction, and cloud team workflows.",
    description:
      "VEED (VEED.IO) is an online video editor geared toward talking-head clips, marketing teams, and quick subtitling in the browser. It offers a free tier to test workflows, though free exports include a VEED watermark and lower resolution limits.",
    bestFor:
      "Marketing and social teams who want fast browser-based subtitles, translations, and cloud review links on a paid plan.",
    notFor:
      "Creators looking for a watermark-free free online editor or local offline 4K editing.",
    platforms: ["Web", "iOS"],
    categories: ["mobile", "online", "ai"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free videos can run up to 10 minutes each. The maximum export resolution is 720p and the video carries a VEED watermark.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "All free-tier exports include a VEED watermark. Removing the watermark requires a paid plan such as Creator or Pro.",
    accountRequired: "Optional",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Translation uses AI credits. Downloading subtitle files requires Pro or Enterprise.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes:
          "Up to 1 GB per upload and 2 GB of storage. The subtitle allowance resets monthly.",
      },
      {
        plan: "Creator",
        price: "$12.50/mo",
        currency: "USD",
        billingCycle: "Per user, billed yearly",
        region: "US",
        notes:
          "The annual rate works out to $150 per user per year. Monthly billing costs $25 per user. Includes watermark-free 1080p exports and 5 GB of storage.",
      },
      {
        plan: "Pro",
        price: "$22.50/mo",
        currency: "USD",
        billingCycle: "Per user, billed yearly",
        region: "US",
        notes:
          "The annual rate works out to $270 per user per year. Monthly billing costs $45 per user. Includes 4K exports, subtitle file downloads and 50 GB of storage.",
      },
    ],
    keyFeatures: [
      {
        title: "Browser auto-subtitles and translations",
        detail:
          "Generate captions and style them in the editor. Pro and Enterprise also let you download subtitle files.",
      },
      {
        title: "AI Clean Audio & Eye Contact",
        detail:
          "One-click background noise removal and gaze correction on higher paid tiers.",
      },
      {
        title: "Cloud review & shareable links",
        detail:
          "Share timestamped video drafts with clients or teammates without exporting locally.",
      },
      {
        title: "Template & brand kit support",
        detail:
          "Save fonts, logos, and color palettes for consistent social clips.",
      },
    ],
    quickSteps: [
      "Upload your clip to VEED in the browser and pick your target aspect ratio.",
      "Open Subtitles → Auto Subtitle to generate captions, then trim pauses on the timeline.",
      "Choose Done → Export Video. Creator supports 1080p without the VEED logo and Pro supports 4K.",
    ],
    pros: [
      "Very quick browser workflow for subtitling and social clips",
      "Strong AI audio cleanup and subtitle translation tools on paid plans",
      "Easy cloud sharing for marketing teams",
    ],
    cons: [
      "Free tier adds a watermark and limits exports to 720p",
      "Paid tiers are relatively expensive compared to desktop one-time editors",
      "Requires uploading footage to the cloud before exporting",
    ],
    alternatives: ["submagic", "typito", "headliner", "captions-ai", "clipchamp", "descript", "canva", "flexclip"],
    faqs: [
      {
        question: "Can I use VEED Free for a long interview?",
        answer:
          "Check the duration limit for a single export separately from your remaining subtitle minutes. Try a short excerpt first to see how captions and the watermark look together.",
      },
      {
        question: "Can I remove the watermark on the free plan?",
        answer:
          "No. VEED's free plan adds a watermark and caps exports at 720p. Removing the watermark requires a paid plan such as Creator or Pro.",
      },
      {
        question: "How many free auto-subtitle minutes do I get each month?",
        answer:
          "VEED Free includes 10 minutes of automatic subtitles per month. Captioning a six-minute clip leaves four minutes of a fresh allowance. The separate 10-minute export limit applies to each video. Open See all features and look under Subtitles → Auto Subtitles for the current quota.",
        link: { href: "https://www.veed.io/pricing", label: "Compare VEED subtitle allowances" },
      },
      {
        question: "Can I edit in a browser without installing an app?",
        answer:
          "Yes. VEED runs completely in modern web browsers on Windows, macOS, and Chromebooks.",
      },
    ],
    sourceUrl: "https://www.veed.io/pricing",
    outputSources: [
      { href: "https://www.veed.io/pricing", label: "VEED export and subtitle limits" },
      { href: "https://support.veed.io/en/articles/11172739-how-to-add-subtitles-to-your-video-automatically", label: "VEED subtitle generation and file downloads" },
    ],
    checkedAt: "2026-12-31",
    testStatus: "official-docs",
  },
  {
    slug: "descript",
    name: "Descript",
    aliases: ["Descript Video Editor", "Descript AI"],
    monogram: "DS",
    accentColor: "#14b8a6",
    officialUrl: "https://www.descript.com/",
    pricingUrl: "https://www.descript.com/pricing",
    webAppUrl: "https://web.descript.com/",
    tagline:
      "Text-based video and podcast editor where deleting words from the transcript cuts the video automatically.",
    description:
      "Descript turns spoken-word footage into an editable document. Instead of scrubbing waveforms to cut filler words and retakes, you highlight and delete text — while keeping non-destructive recovery if you cut too much. It also includes Studio Sound and AI clip creation.",
    bestFor:
      "Podcasters, talking-head YouTubers, educators, and interview editors who want to edit speech like a Google Doc.",
    notFor:
      "Cinematic B-roll editors, colorists, or anyone needing unlimited free watermark-free 1080p/4K exports.",
    platforms: ["Windows", "macOS", "Web"],
    categories: ["ai", "youtube", "online"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free plan includes 1 hour of transcription per month and 720p export with a watermark on limited exports.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: true,
    watermark: "Conditional",
    watermarkConditions:
      "Free plan exports are capped at 720p and include a watermark after a small watermark-free allowance; paid Hobbyist/Creator plans remove the watermark and unlock 1080p/4K.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Metered by monthly media/transcription hours and AI credit usage across Free, Hobbyist, and Creator tiers.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes:
          "1 transcription hour/month, 720p export (watermark applies), basic text editing.",
      },
      {
        plan: "Hobbyist",
        price: "$16/mo (annual) or $24/mo",
        currency: "USD",
        billingCycle: "Annual / Monthly",
        region: "US",
        notes:
          "10 transcription hours/month, watermark-free 1080p export, Studio Sound, and filler-word removal.",
      },
      {
        plan: "Creator",
        price: "$24/mo (annual) or $35/mo",
        currency: "USD",
        billingCycle: "Annual / Monthly",
        region: "US",
        notes:
          "30 transcription hours/month, 4K watermark-free export, and higher AI feature limits.",
      },
    ],
    keyFeatures: [
      {
        title: "Non-destructive text-based editing",
        detail:
          "Delete sentences, retakes, or pauses in the transcript; restore accidentally cut words anytime.",
      },
      {
        title: "One-click filler word & silence removal",
        detail:
          "Automatically detect 'um', 'uh', and long pauses across long recordings.",
      },
      {
        title: "Studio Sound audio enhancement",
        detail:
          "AI voice isolation that reduces room echo and background hiss on spoken audio.",
      },
      {
        title: "Find Good Clips & Eye Contact",
        detail:
          "Pull vertical social highlights from long interviews and adjust eye gaze.",
      },
    ],
    quickSteps: [
      "Drop your talking-head or podcast recording into a new Composition and wait for automatic transcription.",
      "Run Remove Filler Words and Shorten Word Gaps, then delete bad takes directly in the script.",
      "Apply Studio Sound, add dynamic captions, and click Publish → Export (1080p/4K on paid tiers).",
    ],
    pros: [
      "Fastest workflow for editing interviews, podcasts, and talking-head YouTube videos",
      "Non-destructive script cuts make restoring accidental deletions easy",
      "Studio Sound significantly improves untreated room audio",
    ],
    cons: [
      "Free tier is strictly a trial-sized sandbox (720p, 1 hr/mo, watermarked)",
      "Not built for intricate multi-layer VFX or pro color grading",
      "Relies on cloud sync and monthly transcription hour quotas",
    ],
    alternatives: ["wisecut", "vrew", "gling", "pictory", "adobe-premiere", "veed", "davinci-resolve"],
    faqs: [
      {
        question: "Can I undo or restore words I delete in Descript?",
        answer:
          "Yes. Descript edits non-destructively — deleting text hides that section from the timeline, and you can reveal or restore cut footage at any time.",
      },
      {
        question: "Does Descript support languages other than English?",
        answer:
          "Yes. Descript supports automatic transcription in 20+ languages, though accuracy and some AI tools perform best in English.",
      },
      {
        question: "Is Descript free without a watermark?",
        answer:
          "No for regular use. The free plan is capped at 720p and applies a watermark once you pass the starter limit. Watermark-free 1080p starts on the Hobbyist plan and 4K on Creator.",
      },
    ],
    sourceUrl: "https://www.descript.com/pricing",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "filmora",
    updatedAt: "2026-12-28",
    detailIntro: {
      summary:
        "The Filmora Perpetual Plan is a one-time purchase. You can keep editing with the version you buy. A later major release is a separate upgrade.",
      link: {
        href: "/blog/one-time-purchase-vs-subscription-video-editors",
        label: "Compare the cost of buying and subscribing",
      },
      pricingHeading: "Filmora pricing and one-time purchase options",
    },
    name: "Wondershare Filmora",
    aliases: ["Filmora", "Wondershare Filmora 14"],
    monogram: "FM",
    accentColor: "#10b981",
    officialUrl: "https://filmora.wondershare.com/",
    pricingUrl: "https://filmora.wondershare.com/shop/buy/buy-video-editor.html",
    tagline:
      "Approachable desktop and mobile timeline editor packed with transitions, templates, and AI editing tools.",
    description:
      "Wondershare Filmora bridges the gap between basic beginner apps and complex pro NLEs. It offers a traditional multi-track timeline, drag-and-drop effects, and AI tools like Smart Short Clips and Auto Captions — though free exports carry a large watermark and several AI features consume AI Credits.",
    bestFor:
      "Beginners and intermediate YouTubers who want a traditional desktop timeline with built-in effects and lower learning curve than Premiere or Resolve.",
    notFor:
      "Creators who want a watermark-free free editor or want to avoid separate AI credit and creative asset add-on subscriptions.",
    platforms: ["Windows", "macOS", "iOS", "Android", "iPadOS"],
    categories: ["mobile", "beginners", "ai", "youtube"],
    pricingModel: "Freemium",
    hasFreePlan: false,
    freePlanSummary:
      "Free download lets you test the editor, but every free export has a prominent Filmora watermark — treat it as a trial, not a free plan.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "Unpaid exports always carry a large Wondershare Filmora watermark across the video. Purchasing a subscription or perpetual plan removes it.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "AI features (Speech-to-Text, AI Copywriting, Smart Cutout, AI Video tools) consume AI Credits; base plans include a set allowance, with extra credits and Creative Assets sold as add-ons.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Basic / Annual Plan",
        price: "~$49.99/yr",
        currency: "USD",
        billingCycle: "Annual",
        region: "US",
        notes:
          "Removes export watermark, includes updates during subscription and a starter AI Credits balance. Exact pricing varies by promo and region.",
      },
      {
        plan: "Perpetual Plan",
        price: "~$79.99",
        currency: "USD",
        billingCycle: "One-time (current major version)",
        region: "US",
        notes:
          "The current offer includes Filmora 16 updates. Future major versions cost extra. Check whether a Creative Assets trial renews separately at checkout.",
      },
    ],
    keyFeatures: [
      {
        title: "Beginner-friendly multi-track timeline",
        detail:
          "Clean drag-and-drop interface with presets for titles, lower thirds, and transitions.",
      },
      {
        title: "AI Smart Short Clips & Speech-to-Text",
        detail:
          "Auto-generate vertical highlights and captions using built-in AI Credits.",
      },
      {
        title: "Motion tracking & keyframing",
        detail:
          "Attach callouts or blur effects to moving objects without complex node graphs.",
      },
      {
        title: "Desktop + mobile companion apps",
        detail:
          "Available on Windows, macOS, iOS, and Android (cross-platform licensing may require a bundle).",
      },
    ],
    quickSteps: [
      "Import footage into Filmora, drag clips onto the timeline, and trim mistakes with the split icon.",
      "Add titles, transitions, or run Speech-to-Text captions (check AI Credit cost before running).",
      "Click Export to render in 1080p or 4K (an active paid license is required to export without a watermark).",
    ],
    pros: [
      "Much easier to learn than DaVinci Resolve or Premiere Pro",
      "Large library of built-in transitions, titles, and beginner templates",
      "Supports 4K export on paid plans with moderate hardware requirements",
    ],
    cons: [
      "Free version puts a prominent watermark on every export",
      "AI Credits and Creative Assets add-ons can make true cost confusing",
      "Perpetual license only covers the current major version on one OS",
    ],
    alternatives: ["premiere-elements", "beecut", "davinci-resolve", "capcut", "clipchamp"],
    faqs: [
      {
        question: "Is Filmora a one-time purchase?",
        answer:
          "Yes, if you choose the Perpetual Plan. Select the license for your operating system at checkout. The annual plan renews, and optional stock assets and extra AI credits can add separate charges.",
      },
      {
        question: "Is Wondershare Filmora free without a watermark?",
        answer:
          "No. The free download of Filmora adds a prominent watermark to every exported video. You must buy a subscription or perpetual license to remove it.",
      },
      {
        question: "Do Filmora's AI features cost extra?",
        answer:
          "Many AI tools use AI Credits. Paid plans include an initial credit allotment, but heavy AI usage or the Creative Assets stock library require paid add-ons.",
      },
      {
        question: "Does the Filmora Perpetual Plan include future major upgrades?",
        answer:
          "No. You can install updates within the major version you bought. For example, a Filmora 16 license covers 16.x updates. You can stay on that version or pay to upgrade later.",
        link: {
          href: "/blog/one-time-purchase-vs-subscription-video-editors#subscription-inclusions",
          label: "Check which subscription costs to include",
        },
      },
    ],
    sourceUrl: "https://filmora.wondershare.com/shop/buy/buy-video-editor.html",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "kdenlive",
    updatedAt: "2026-12-31",
    detailIntro: {
      seoTitle: "Kdenlive Review – Pricing, Proxies and 4K",
      summary:
        "Kdenlive is a free choice for multi-track edits on a laptop. Proxy clips can smooth playback, but take time to generate and need extra disk space.",
      link: {
        href: "/compare/kdenlive-vs-shotcut",
        label: "Compare Kdenlive and Shotcut",
      },
      overviewHeading: "Kdenlive review for longer projects",
    },
    name: "Kdenlive",
    aliases: ["KDE Non-Linear Video Editor"],
    monogram: "KD",
    accentColor: "#3b82f6",
    officialUrl: "https://kdenlive.org/",
    pricingUrl: "https://kdenlive.org/",
    tagline:
      "Free, open-source multi-track desktop editor with proxy editing, 4K export, and zero watermarks or paywalls.",
    description:
      "Kdenlive is an open-source non-linear video editor developed by the KDE community. It runs natively on Windows, macOS, and Linux, supports multi-track editing, keyframeable effects, proxy clips for older laptops, and optional local Whisper speech-to-text subtitles — all 100% free with no account required.",
    bestFor:
      "Budget YouTubers, Linux/Windows users, and privacy-minded creators who want free multi-track editing without hardware bloat or subscriptions.",
    notFor:
      "Creators looking for trendy social templates, cloud collaboration, or mobile apps.",
    platforms: ["Windows", "macOS", "Linux"],
    categories: ["free", "youtube", "open-source"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "100% free and open source (GPL) with no paid tiers, no watermarks, and no account required.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Kdenlive exports without a publisher logo. If timecode appears over a render, check the overlay settings on the render job.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: true,
    aiQuota:
      "Optional local Whisper / Vosk speech-to-text plugin generates subtitles offline with no usage limits (requires one-time model setup).",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Open Source (GPL)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Community-funded open-source software; optional donations only.",
      },
    ],
    keyFeatures: [
      {
        title: "Automatic proxy editing",
        detail:
          "Generates low-resolution proxy clips automatically so 4K footage edits smoothly on modest laptops.",
      },
      {
        title: "Multi-track timeline & custom layouts",
        detail:
          "Unlimited video and audio tracks with customizable workspaces for logging, editing, and audio.",
      },
      {
        title: "Local offline Whisper subtitles",
        detail:
          "Built-in speech recognition integration lets you generate SRT subtitles locally without cloud fees.",
      },
      {
        title: "Broad FFmpeg format support",
        detail:
          "Imports and renders nearly any codec supported by FFmpeg up to 4K and beyond.",
      },
    ],
    quickSteps: [
      "Install Kdenlive, drag your clips into the Project Bin, and enable Proxy Clips in Project Settings if your PC lags.",
      "Cut clips with the Razor tool (X), add titles or effects, and optionally run Speech Recognition for subtitles.",
      "Press Ctrl+Return (Render), select MP4-H264/AAC, and click Render to File.",
    ],
    pros: [
      "Completely free and open source with 4K export and zero watermarks",
      "Runs well on mid-range hardware thanks to built-in proxy editing",
      "No account, telemetry lock-in, or cloud upload required",
    ],
    cons: [
      "Interface looks more utilitarian than commercial editors",
      "Setting up local Whisper subtitles takes extra initial steps",
      "No built-in social templates or mobile companion app",
    ],
    alternatives: ["flowblade", "cinelerra-gg", "olive-video-editor", "lightworks", "shotcut", "davinci-resolve", "clipchamp"],
    faqs: [
      {
        question: "Why did automatic subtitling stop partway through my interview?",
        answer:
          "Check the timeline zone and whether you selected a single clip. Set the in and out points with I and O, then open the subtitle track and run speech recognition for the intended range. For offline work, install Whisper or Vosk and its language model first. Test a short section before transcribing the whole interview.",
        link: { href: "https://docs.kdenlive.org/en/effects_and_filters/speech_to_text.html", label: "Kdenlive’s speech recognition controls" },
      },
      {
        question: "Do proxies affect final video quality?",
        answer:
          "Kdenlive normally replaces proxies with originals at render time. Reconnect the camera drive, render ten seconds with fine text and inspect the saved file at full size. If it looks soft, check both the project dimensions and the render settings.",
        link: { href: "https://docs.kdenlive.org/en/project_and_asset_management/project_settings/proxy_settings.html", label: "Read the proxy settings manual" },
      },
      {
        question: "Is Kdenlive completely free without a watermark?",
        answer:
          "Yes. Kdenlive is free, open-source software under the GPL license. It never adds watermarks or restricts export resolution.",
      },
      {
        question: "Will it run on an older laptop?",
        answer:
          "Yes. It is lighter than DaVinci Resolve and includes automatic proxy clip generation to keep timeline playback responsive on older computers.",
      },
      {
        question: "Does Kdenlive have auto captions?",
        answer:
          "Yes. Kdenlive integrates with local open-source speech-to-text engines (Whisper and Vosk) so you can generate subtitles offline after installing the model.",
      },
    ],
    sourceUrl: "https://kdenlive.org/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "shotcut",
    updatedAt: "2026-12-28",
    detailIntro: {
      seoTitle: "Shotcut Review – Pricing, Filters and Export",
      summary:
        "Shotcut works well for local cuts, fades and filters without an account. Try preview scaling on slower hardware before converting a whole library to proxies.",
      link: {
        href: "/compare/kdenlive-vs-shotcut",
        label: "See when Kdenlive is worth the extra setup",
      },
      overviewHeading: "Shotcut review for quick offline edits",
    },
    name: "Shotcut",
    aliases: ["Shotcut Video Editor"],
    monogram: "SC",
    accentColor: "#f59e0b",
    officialUrl: "https://shotcut.org/",
    pricingUrl: "https://shotcut.org/",
    tagline:
      "Lightweight, free, open-source cross-platform video editor for straightforward trimming, filters, and 4K export.",
    description:
      "Shotcut is a free, open-source desktop video editor built on MLT and FFmpeg for Windows, macOS, and Linux. It offers native timeline editing without forcing media imports, supports 4K exports with zero watermarks, and includes optional local Whisper speech-to-text.",
    bestFor:
      "Users who want a lightweight, completely free, offline desktop editor for trimming, basic multi-track edits, and clean MP4 exports.",
    notFor:
      "Creators who need slick motion-graphics templates, automated social workflows, or pro color grading suites.",
    platforms: ["Windows", "macOS", "Linux"],
    categories: ["free", "beginners", "open-source"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "100% free and open source (GPL) with no paid tiers, no watermarks, and no signup.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Shotcut adds no automatic brand to exported video. A text filter on the output track can affect every clip.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: true,
    aiQuota:
      "Supports local offline Whisper speech-to-text for subtitles with no usage limits.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Open Source (GPL)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Free download on shotcut.org; optional store purchases support development.",
      },
    ],
    keyFeatures: [
      {
        title: "Native timeline editing via FFmpeg",
        detail:
          "Open and mix clips of different resolutions and frame rates without mandatory transcoding.",
      },
      {
        title: "Free 4K export & hardware encoding",
        detail:
          "Export clean H.264/HEVC MP4 files up to 4K with zero watermarks.",
      },
      {
        title: "Modular filters & audio meters",
        detail:
          "Apply text, crop, color, and audio normalization filters per clip or per track.",
      },
      {
        title: "Built-in subtitle track & local speech-to-text",
        detail:
          "Create and burn in or export SRT subtitles using local Whisper models.",
      },
    ],
    quickSteps: [
      "Open Shotcut, start a new project (choose Automatic or 1080p/4K video mode), and drag clips to the Timeline.",
      "Press S to split out unwanted sections, add a Text: Simple filter for titles, and adjust volume.",
      "Open the Export panel, pick the YouTube or H.264 Main Profile preset, and click Export File.",
    ],
    pros: [
      "100% free and open source with 4K export and no watermark",
      "Lightweight installer and lower system requirements than pro NLEs",
      "No account required and works completely offline on Windows, macOS, and Linux",
    ],
    cons: [
      "Panel-based UI feels less polished than commercial beginner apps",
      "Fewer built-in animated titles and templates than CapCut or Canva",
      "Complex multi-track projects are smoother in Kdenlive or DaVinci Resolve",
    ],
    alternatives: ["pitivi", "kdenlive", "clipchamp", "imovie", "handbrake"],
    faqs: [
      {
        question: "Why does the Shotcut preview look softer than my source?",
        answer:
          "Preview scaling reduces the resolution used for playback. Check your project video mode and export settings separately. Render a few seconds and view the file at full size to judge sharpness.",
      },
      {
        question: "Is Shotcut really free without a watermark?",
        answer:
          "Yes. Shotcut is completely free, open-source software and never adds watermarks to exported videos.",
      },
      {
        question: "Shotcut vs Kdenlive: which free open-source editor should I pick?",
        answer:
          "Shotcut is slightly simpler for quick single- or two-track cuts and basic filters. Kdenlive offers a richer multi-track editing layout and stronger proxy workflow for longer YouTube projects.",
      },
      {
        question: "Does Shotcut support 4K video export?",
        answer:
          "Yes. Shotcut supports resolutions up to 4K and hardware-accelerated encoding where supported by your GPU.",
      },
    ],
    sourceUrl: "https://shotcut.org/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "powerdirector",
    updatedAt: "2026-12-31",
    detailIntro: {
      summary:
        "PowerDirector Essential adds a watermark to free desktop exports. Remove or unlock preview-only effects before saving your video.",
      link: {
        href: "/categories/windows-video-editors",
        label: "See free Windows editing options",
      },
      exportHeading: "Is PowerDirector free?",
      pricingHeading: "PowerDirector pricing and renewal costs",
    },
    name: "CyberLink PowerDirector",
    aliases: ["PowerDirector", "PowerDirector 365", "威力导演"],
    monogram: "PD",
    accentColor: "#0284c7",
    officialUrl: "https://www.cyberlink.com/products/powerdirector-video-editing-software/overview_en_US.html",
    pricingUrl: "https://www.cyberlink.com/products/powerdirector-video-editing-software/pricing_en_US.html",
    tagline:
      "PCMag's Best Overall editor with a fast multi-track timeline, 4K export, and a deep suite of AI tools.",
    description:
      "CyberLink PowerDirector pairs a friendly timeline with pro-level features such as motion tracking, multicam, keyframing, and AI object removal. It is available as a one-time 2027 perpetual license or a PowerDirector 365 subscription with monthly feature and content updates.",
    bestFor:
      "Enthusiasts, YouTubers, and small-business creators who want a full-featured Windows or Mac editor that is easier to learn than Premiere or Resolve.",
    notFor:
      "Users who need a permanently watermark-free free editor or a Linux/browser-only workflow.",
    platforms: ["Windows", "macOS", "iOS", "Android"],
    categories: ["mobile", "beginners", "ai", "youtube", "professional"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Essential supports watermarked exports. It excludes H.265 output and 2K or 4K H.264 output. Some premium features are available for only 30 days.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "Unpaid exports carry a CyberLink watermark; a paid 365 subscription or 2027 perpetual license removes it.",
    accountRequired: "Optional",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "PowerDirector 2027 includes 500 one-time AI Credits (valid 1 year); 365 includes 1,200 credits issued at 100/month; generative AI tools consume credits.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "PowerDirector 365",
        price: "$59.99/yr (promo, reg. $79.99)",
        currency: "USD",
        billingCycle: "Annual subscription",
        region: "US",
        notes:
          "Includes monthly feature/content updates, premium AI Agents, 1,200 AI Credits/yr, and millions of stock assets.",
      },
      {
        plan: "PowerDirector 2027",
        price: "$139.99",
        currency: "USD",
        billingCycle: "One-time perpetual license",
        region: "US",
        notes:
          "Core AI and 4K export without monthly updates; 500 one-time AI Credits valid for one year.",
      },
    ],
    keyFeatures: [
      {
        title: "Fast multi-track timeline & 4K export",
        detail:
          "Keyframing, masks, multicam, PiP, and proxy-accelerated rendering up to 4K Ultra HD.",
      },
      {
        title: "AI Agents & text-based editing",
        detail:
          "Auto-captions, text-based cuts, object removal, background removal, and AI motion tracking.",
      },
      {
        title: "700+ transitions & creative templates",
        detail:
          "Large built-in library of titles, effects, LUTs, and 20,000+ intro/outro templates.",
      },
      {
        title: "Desktop + mobile ecosystem",
        detail:
          "Available on Windows, macOS, iOS, and Android with screen recording and direct social export.",
      },
    ],
    quickSteps: [
      "Open PowerDirector, start a new 16:9 or 9:16 project, and drop clips onto the timeline.",
      "Trim with the razor tool, apply Auto Captions or an AI Quick Action, and fine-tune color or motion tracking.",
      "Choose Produce and test a short HD export. Check for a watermark and any warnings about preview-only effects before rendering the full video.",
    ],
    pros: [
      "PCMag's Best Overall video editor (5.0/5 Exemplary, 2026)",
      "Perpetual license option alongside subscription",
      "Broad AI toolkit and beginner-friendly interface",
    ],
    cons: [
      "Free exports are watermarked",
      "Generative AI features rely on a separate AI Credit allowance",
      "Feature set can feel overwhelming at first",
    ],
    alternatives: ["davinci-resolve", "filmora", "adobe-premiere", "vegas-pro"],
    faqs: [
      {
        question: "Why can’t I export my PowerDirector Essential project?",
        answer:
          "Check the timeline for preview-only tools such as AI Background Remover or Video Stabilizer. Remove them and try an HD H.264 export. The 30-day trial for features such as Capture does not unlock preview-only effects.",
      },
      {
        question: "How much does PowerDirector cost, and does it renew?",
        answer:
          "Essential can export basic projects for free with a watermark. CyberLink lists PowerDirector 365 at $59.99 for the promotional year in the US ($79.99 regular). It renews automatically unless canceled. Check the renewal amount at checkout. PowerDirector 2027 costs $139.99 once.",
        link: { href: "#pricing", label: "Compare the annual and one-time plans" },
      },
      {
        question: "Why did PCMag name PowerDirector Best Overall?",
        answer:
          "PCMag's 2026 roundup awarded PowerDirector 365 5.0/5 (Exemplary), citing its combination of features, fast rendering, and a clearer interface than pro-level alternatives.",
      },
      {
        question: "Should I choose PowerDirector 365 or the 2027 perpetual license?",
        answer:
          "Choose 365 ($59.99/yr promo) for monthly feature/content updates and premium AI tools, or 2027 ($139.99 one-time) if you prefer a perpetual license without recurring updates.",
      },
    ],
    sourceUrl: "https://support.cyberlink.com/faq/powerdirector-essential-limitations-2",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "inshot",
    updatedAt: "2026-12-29",
    detailIntro: {
      summary:
        "On iPhone and Android, you can trim clips, resize the canvas and add music for free. Check the watermark options in your app before buying Pro.",
      link: {
        href: "/categories/mobile-video-editors",
        label: "Compare mobile export rules",
      },
      exportHeading: "Is InShot free?",
    },
    name: "InShot",
    aliases: ["InShot Video Editor", "Video Editor & Maker - InShot"],
    monogram: "IS",
    accentColor: "#f97316",
    officialUrl: "https://inshot.com/",
    pricingUrl: "https://inshot.com/",
    tagline:
      "Fast mobile editor for social clips with quick resizing, auto captions, trending effects, and a huge music library.",
    description:
      "InShot is a mobile-first video and photo editor built for TikTok, Reels, and YouTube Shorts. It offers quick trim, canvas resizing, auto captions, AI cutout, and an extensive sticker and music library, with a free tier that adds a small watermark unless you upgrade to Pro.",
    bestFor:
      "Phone creators who want fast, touch-friendly edits, aspect-ratio presets, and built-in music for short-form social posts.",
    notFor:
      "Editors who need a desktop multi-track timeline, advanced color grading, or a watermark-free free export.",
    platforms: ["iOS", "Android"],
    categories: ["mobile", "free", "beginners", "youtube"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Core trim, filters, music, and canvas resizing are free; Pro removes the export watermark and unlocks premium effects.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: false,
    watermark: "Conditional",
    watermarkConditions:
      "Free exports include a small InShot watermark; Pro subscription removes it (some individual features can remove ads/watermark via a reward ad).",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Auto Captions, AI Cut, and AI background cutout are available with InShot Pro; exact free trial quotas vary by platform.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes: "Basic editing, filters, music, and resizing with a small export watermark.",
      },
      {
        plan: "InShot Pro",
        price: "Varies by platform (~$4.99/mo or annual)",
        currency: "USD",
        billingCycle: "Monthly / Annual / Lifetime options",
        region: "US / Global",
        notes:
          "Removes watermark/ads and unlocks Pro effects, AI tools, and premium music; check the in-app listing for current pricing.",
      },
    ],
    keyFeatures: [
      {
        title: "One-tap canvas & aspect-ratio presets",
        detail: "Resize quickly between 9:16, 1:1, and 16:9 with background fill and blur options.",
      },
      {
        title: "Auto Captions & AI Cutout",
        detail: "Generate stylized captions in multiple languages and separate subjects from backgrounds.",
      },
      {
        title: "Large music, sticker & effects library",
        detail: "Built-in royalty-free tracks, sound effects, text styles, and trending transitions.",
      },
      {
        title: "Speed curves & video stabilization",
        detail: "Fine-tune clip speed ramps and smooth shaky handheld footage on mobile.",
      },
    ],
    quickSteps: [
      "Open InShot, create a new Video, and select your vertical or widescreen canvas.",
      "Trim clips, add Music, Text, or Auto Captions, and apply a filter or speed curve.",
      "Tap Save → Export and choose resolution (upgrade to Pro to remove the watermark).",
    ],
    pros: [
      "Very approachable touch UI with a huge free toolset",
      "Excellent aspect-ratio presets for multi-platform social posting",
      "Highly rated on both App Store (4.84) and Google Play (4.8)",
    ],
    cons: [
      "Free exports carry a watermark",
      "Advanced AI tools and effects require Pro",
      "Mobile-only — no desktop or browser editor",
    ],
    alternatives: ["vita-video-editor", "video-guru", "youcut", "funimate", "capcut", "vn-video-editor", "kinemaster"],
    faqs: [
      {
        question: "Which alternative connects editing with Reels insights?",
        answer:
          "Consider Edits by Instagram if you want to review skip rates after posting and adjust the next opening shot.",
        link: { href: "/software/instagram-edits#features", label: "Explore Edits for Reels" },
      },
      {
        question: "How can I keep a demonstration visible over a talking head?",
        answer:
          "Place the demonstration over the main clip and resize it so it stays clear of the speaker and captions. Splice also supports video overlays on iPhone and iPad.",
        link: {
          href: "/software/splice",
          label: "Explore Splice for picture-in-picture edits",
        },
      },
      {
        question: "Can I remove the InShot watermark by watching an ad?",
        answer:
          "Tap the logo in the editor. If your version offers a rewarded ad, you can remove the mark for that edit. Availability varies by device and region. Pro removes it across projects.",
      },
      {
        question: "Does InShot add a watermark to free exports?",
        answer:
          "By default, free exports carry a small logo. Check whether your app offers a one-off removal option or choose Pro for repeated exports.",
      },
      {
        question: "Can I use InShot on a computer or browser?",
        answer:
          "No. InShot is a mobile app for iOS and Android only. Desktop or browser users should consider CapCut, Clipchamp, or DaVinci Resolve.",
      },
      {
        question: "Is InShot good for YouTube Shorts and Reels?",
        answer:
          "Yes. Its one-tap aspect-ratio presets, music sync, auto captions, and sticker library are built for fast vertical short-form edits.",
      },
    ],
    sourceUrl: "https://inshot.com/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "lumafusion",
    updatedAt: "2026-12-28",
    name: "LumaFusion",
    aliases: ["LumaFusion for iPad", "Luma Fusion"],
    monogram: "LF",
    accentColor: "#0891b2",
    officialUrl: "https://lumafusion.com/",
    pricingUrl: "https://apps.apple.com/us/app/lumafusion/id1062022008",
    tagline:
      "Multi-track editing on iPad and iPhone with a one-time base purchase and optional Creator Pass.",
    description:
      "LumaFusion brings desktop-style multi-track editing to iPadOS and iOS. It offers precise trimming, color correction, keyframes, audio mixing, and proxy workflows, with optional add-ons for multicam editing and XML export.",
    bestFor:
      "iPad and iPhone creators, journalists, and field videographers who want precise multi-track editing offline without a subscription.",
    notFor:
      "Windows, Linux, or browser users, or creators who rely on trending social templates and one-click AI captions.",
    platforms: ["iPadOS", "iOS", "macOS", "Android"],
    categories: ["mobile", "professional", "youtube"],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary:
      "The base app is a paid download. You can use it without subscribing to Creator Pass.",
    freeExportMax: "No free plan",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions:
      "The paid base app exports without a watermark.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: false,
    aiQuota: "No cloud AI credit system; editing and export run locally on device.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "LumaFusion (App Store)",
        price: "$19.99",
        currency: "USD",
        billingCycle: "One-time purchase",
        region: "US",
        notes:
          "Limited-time US App Store price for the base app. Enhanced features are available separately or through Creator Pass.",
      },
    ],
    keyFeatures: [
      {
        title: "Multi-track timeline with magnetic/snapping tools",
        detail: "Edit multiple video and audio layers with frame-accurate trimming on touch devices.",
      },
      {
        title: "Color correction & audio mixer",
        detail: "Primary color wheels, LUTs, EQ, and per-track audio controls without leaving the app.",
      },
      {
        title: "Keyframes & effects",
        detail: "Animate position, scale, opacity, and crop with a full-featured keyframe panel.",
      },
      {
        title: "Offline, account-free workflow",
        detail: "Edit and export locally on iPad or iPhone with no cloud upload or login required.",
      },
    ],
    quickSteps: [
      "Create a new project on iPad or iPhone and import clips from Photos or Files.",
      "Assemble your multi-track timeline, add titles, adjust color, and mix audio in the Audio Mixer.",
      "Tap Share → Export and pick a 1080p or 4K preset to save a clean, watermark-free file.",
    ],
    pros: [
      "The base editor works without a recurring payment",
      "True multi-track desktop-class editing on iPad and iPhone",
      "Works fully offline with no account required",
    ],
    cons: [
      "Check device compatibility before buying add-ons",
      "Steeper learning curve than template-driven mobile apps",
      "No built-in trending social templates or cloud AI caption suite",
    ],
    alternatives: ["imovie", "filmmaker-pro", "final-cut-pro", "capcut"],
    faqs: [
      {
        question: "Is LumaFusion free?",
        answer:
          "No. The base app is a one-time purchase. Creator Pass is an optional subscription for extra features and stock media.",
      },
      {
        question: "Does LumaFusion work on Windows or Mac?",
        answer:
          "The US App Store lists Macs with an M1 chip or newer running macOS 27 or later. Windows users can compare desktop alternatives below.",
      },
      {
        question: "Does LumaFusion need an account or internet connection?",
        answer:
          "For offline editing, keep source files on your device. Download any stock media you plan to use before disconnecting.",
      },
    ],
    sourceUrl: "https://apps.apple.com/us/app/lumafusion/id1062022008",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "kinemaster",
    updatedAt: "2026-12-27",
    detailIntro: {
      summary:
        "The free mobile editor supports layered video, but adds a watermark to exports. Premium removes the logo and ads and unlocks premium assets.",
      link: {
        href: "/categories/mobile-video-editors",
        label: "Find mobile editors with clean free exports",
      },
      exportHeading: "Is KineMaster free?",
    },
    name: "KineMaster",
    aliases: ["KineMaster - AI Video Editor", "KineMaster Pro"],
    monogram: "KM",
    accentColor: "#e11d48",
    officialUrl: "https://www.kinemaster.com/",
    pricingUrl: "https://www.kinemaster.com/",
    tagline:
      "Layered mobile video editor with chroma key, blending modes, and a large asset store for social creators.",
    description:
      "KineMaster offers multi-layer mobile editing with chroma key, blending modes, keyframe animation, and voiceover recording. Its free tier exports with a watermark, while a Premium subscription removes the watermark and unlocks the full asset library.",
    bestFor:
      "Mobile creators who want layered edits, chroma key, and ready-made effects/assets without using a desktop editor.",
    notFor:
      "Anyone needing a watermark-free free export or a desktop/browser editing environment.",
    platforms: ["iOS", "Android"],
    categories: ["mobile", "free", "beginners", "youtube"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free tier includes core layered editing, but exports carry a watermark and many assets require Premium.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "Free exports include a KineMaster watermark; a Premium subscription is required for watermark-free export.",
    accountRequired: "Optional",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "AI tools such as auto captions, background removal, and AI noise reduction are tied to KineMaster Premium plans.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes: "Layered editing with a watermark on exported videos and limited premium assets.",
      },
      {
        plan: "KineMaster Premium",
        price: "Varies by platform (monthly / annual)",
        currency: "USD",
        billingCycle: "Monthly / Annual",
        region: "US / Global",
        notes:
          "Removes the watermark, unlocks the full asset store, chroma key, and AI features; check the in-app listing for current pricing.",
      },
    ],
    keyFeatures: [
      {
        title: "Multi-layer editing & blending",
        detail: "Stack video, images, stickers, and text layers with blend modes and opacity controls.",
      },
      {
        title: "Chroma key & keyframe animation",
        detail: "Green-screen compositing and keyframed motion, scale, and rotation on mobile.",
      },
      {
        title: "Voiceover, SFX & asset store",
        detail: "Record narration directly and access a large library of music, effects, and templates.",
      },
      {
        title: "4K export on supported devices",
        detail: "Export up to 4K on capable phones with adjustable bitrate and frame rate.",
      },
    ],
    quickSteps: [
      "Start a new project, choose your aspect ratio, and add your primary video layer.",
      "Add overlay layers, chroma key or text, and record a voiceover or add music.",
      "Tap Export, choose 1080p/4K, and subscribe to Premium to remove the watermark.",
    ],
    pros: [
      "Powerful layered editing and chroma key for a phone app",
      "Large built-in template and asset library",
      "Strong user ratings across both app stores",
    ],
    cons: [
      "Watermark on all free exports",
      "Many assets and AI tools require Premium",
      "Mobile-only with no desktop companion editor",
    ],
    alternatives: ["videoleap", "lumafusion", "vn-video-editor", "inshot", "capcut"],
    faqs: [
      {
        question: "Do I need KineMaster Premium to test a picture-in-picture edit?",
        answer:
          "No. Add your main clip, place a second video on a layer and resize it in the preview. Export a short sample to see where the free watermark sits.",
      },
      {
        question: "Can I export from KineMaster without a watermark for free?",
        answer:
          "No. Free exports include a KineMaster watermark. A Premium subscription is required for watermark-free export and the full asset library.",
      },
      {
        question: "Does KineMaster support green screen and layers?",
        answer:
          "Yes. It supports multi-layer editing, chroma key (green screen), blending modes, and keyframe animation on iOS and Android.",
      },
      {
        question: "Is KineMaster available on desktop?",
        answer:
          "No. KineMaster is a mobile editor for iOS and Android only.",
      },
    ],
    sourceUrl: "https://www.kinemaster.com/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "vn-video-editor",
    updatedAt: "2026-12-31",
    detailIntro: {
      seoTitle: "VN Video Editor Review – Pricing and Watermarks",
      summary:
        "VN Video Editor is free to use and exports without a watermark. You can layer clips and music on a phone. VN Pro and credits are optional purchases.",
      link: {
        href: "/blog/youtube-and-shorts-editing-workflow#repurpose-shorts",
        label: "Turn a longer edit into a vertical Short",
      },
      overviewHeading: "VN Video Editor review for mobile projects",
      exportHeading: "Is VN Video Editor free?",
    },
    name: "VN Video Editor",
    aliases: ["VN: Photo & Video Editor", "VlogNow", "VN Editor"],
    monogram: "VN",
    accentColor: "#18181b",
    officialUrl: "https://vlognow.me/",
    pricingUrl: "https://vlognow.me/",
    tagline:
      "Free, watermark-free multi-track mobile editor with keyframes, speed curves, and desktop-style color tools.",
    description:
      "VN (VlogNow) delivers a surprisingly deep multi-track timeline on iOS and Android — keyframes, speed curves, color grading, audio denoise, and auto captions — with clean, watermark-free exports on its free tier.",
    bestFor:
      "Creators who want a free, watermark-free mobile editor with precise timeline, keyframe, and color control close to a desktop NLE.",
    notFor:
      "Users who need to edit in a browser or prefer one-click social templates.",
    platforms: ["iOS", "iPadOS", "Android", "macOS", "Windows"],
    categories: ["free", "beginners", "youtube", "mobile"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "Yes. You can trim clips, add another track and export without a watermark for free. Check the in-app price before buying VN Pro or credits.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "No watermark on standard free exports.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Check the credit cost shown in the app before using an AI tool.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "VN Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Multi-track editing, keyframes, color tools, and watermark-free export.",
      },
      {
        plan: "VN Pro and credits",
        price: "Varies by option",
        currency: "USD",
        billingCycle: "Optional in-app purchases",
        region: "US",
        notes: "The US App Store lists VN Pro and several credit packs. Check the selected option and renewal terms before paying.",
      },
    ],
    keyFeatures: [
      {
        title: "Multi-track timeline with keyframes",
        detail: "Stack video, audio, and overlays and animate transforms with precise keyframes.",
      },
      {
        title: "Speed curves & color grading",
        detail: "Ramp speed with custom curves and fine-tune color with filters and adjustment tools.",
      },
      {
        title: "Auto captions & AI cutout",
        detail: "Generate multi-language subtitles and remove backgrounds without leaving the app.",
      },
      {
        title: "Free export without a watermark",
        detail: "Export a project made with free tools without adding a VN logo.",
      },
    ],
    quickSteps: [
      "Create a new project in VN and add your video, audio, and overlay tracks.",
      "Trim on the multi-track timeline, add keyframes or speed curves, and run Auto Captions if needed.",
      "Tap Export, choose 1080p or 4K, and save — no watermark is added.",
    ],
    pros: [
      "Free watermark-free export with desktop-style multi-track editing",
      "Strong keyframe, speed curve, and color control for a mobile app",
      "No account required for core editing",
    ],
    cons: [
      "Smaller trending template library than CapCut",
      "Precise keyframe adjustments can be fiddly on a small screen",
      "VN Pro and additional credits cost extra",
    ],
    alternatives: ["vivavideo", "vllo", "splice", "capcut", "inshot", "kinemaster"],
    faqs: [
      {
        question: "Do I need VN Pro to export without a watermark?",
        answer:
          "No. A standard edit using your own clips exports without a VN watermark for free. If a tool prompts you to pay, remove that effect and export the edit again.",
        link: {
          href: "https://apps.apple.com/us/app/vn-photo-video-editor/id1343581380",
          label: "See VN’s US in-app purchases",
        },
      },
      {
        question: "What other mobile editor should I try for video overlays?",
        answer:
          "Try Splice on iPhone or iPad. Use the same short clip in both editors and compare how easily you can trim and position a second layer.",
        link: {
          href: "/software/splice",
          label: "Compare Splice features and pricing",
        },
      },
      {
        question: "How can I test a VN project before editing a full episode?",
        answer:
          "Make a short sample with a second video layer, animated text and a music track. Export at the intended frame rate and check audio sync, text placement and storage use on your phone.",
      },
      {
        question: "How does VN compare with CapCut?",
        answer:
          "VN offers deeper free keyframe, speed-curve, and color tools with watermark-free export, while CapCut has a larger library of trending one-click templates and effects.",
      },
      {
        question: "Where can I get VN for a desktop computer?",
        answer:
          "VN offers a Mac app through the Mac App Store and a Windows editor through its website. Check that the tools you need are available on your desktop before moving a project.",
        link: {
          href: "https://www.vlognow.me/download/",
          label: "Find the official VN desktop downloads",
        },
      },
    ],
    sourceUrl: "https://vlognow.me/",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "splice",
    updatedAt: "2026-12-31",
    detailIntro: {
      seoTitle: "Splice: Pricing, Watermark & Limits",
      summary:
        "Edit in Splice on iPhone or iPad without starting a trial. To save for free, remove Pro tools marked with a blue crown.",
      link: { href: "/categories/mobile-video-editors", label: "Compare mobile video editors" },
      exportHeading: "Is the Splice app free?",
      pricingHeading: "Splice Video Editor pricing and trial terms",
    },
    name: "Splice",
    aliases: ["Splice - Video Editor & Maker", "Splice Video Editor"],
    monogram: "SP",
    accentColor: "#7c3aed",
    officialUrl: "https://splicevideo.com/",
    pricingUrl: "https://apps.apple.com/us/app/splice-video-editor-maker/id409838725",
    tagline:
      "Simple mobile video editor with a built-in music library, beat-synced cuts, and fast social exports.",
    description:
      "Splice is a streamlined mobile video editor focused on quick trimming, music syncing, and ready-made soundtracks. It pairs an approachable timeline with a licensed music catalog and subtitle tools, with optional Pro tools marked by a blue crown.",
    bestFor:
      "Beginners and social creators editing short clips on iPhone or iPad who want built-in music and a minimal learning curve.",
    notFor:
      "Desktop multi-track editors, colorists, or teams that require a verified watermark-free export on a free plan.",
    platforms: ["iOS", "iPadOS"],
    categories: ["mobile", "free", "beginners", "youtube"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Close the subscription offer with the X to edit without a trial. Saving a project with Pro features requires an active trial or subscription.",
    freeExportMax: "Not verified",
    outputNote: "Try saving the shortest cut first. The save screen shows which settings require a subscription on your device.",
    supports1080p: null,
    supports4k: null,
    watermark: "Not verified",
    watermarkConditions:
      "Splice does not specify a universal free resolution or watermark policy in its saving guide. Export a short sample and inspect the saved file.",
    accountRequired: "Optional",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: true,
    aiQuota: "Check for the blue crown before using a tool in a free project.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes: "Skip the trial and use tools without a blue crown.",
      },
      {
        plan: "Splice Weekly With Free Trial",
        price: "$9.99/wk",
        currency: "USD",
        billingCycle: "Weekly after trial",
        region: "US App Store",
        notes:
          "One US iOS offer. Check the renewal amount, billing interval and trial end date shown on your device. Other offers and regions may differ.",
      },
    ],
    keyFeatures: [
      {
        title: "Beat-synced cuts & licensed music",
        detail: "Auto-match clip transitions to the rhythm of built-in soundtracks.",
      },
      {
        title: "Simple trim & split timeline",
        detail: "Fast, touch-friendly cutting designed for short social videos.",
      },
      {
        title: "Text overlays & captions",
        detail: "Add styled titles and subtitles ready for vertical social formats.",
      },
      {
        title: "Quick social presets",
        detail: "Export presets for Instagram, TikTok, and YouTube Shorts aspect ratios.",
      },
    ],
    quickSteps: [
      "Start a project in Splice and select a clip or a beat-matched music track.",
      "Trim and reorder segments on the timeline, then add titles or captions.",
      "Tap Export and save a sample. If prompted to subscribe, remove Pro tools and try again.",
    ],
    pros: [
      "Very easy to learn for first-time mobile editors",
      "Strong built-in licensed music and beat-sync workflow",
      "Basic edits are available without starting a trial",
    ],
    cons: [
      "Pro tools can trigger a subscription prompt when saving",
      "Fewer advanced color, keyframe, and multi-track tools than VN or LumaFusion",
    ],
    alternatives: ["videoshow", "vn-video-editor", "inshot", "capcut"],
    faqs: [
      {
        question: "Is Splice free to export without a watermark?",
        answer:
          "Splice’s saving guide does not guarantee a watermark-free file for every free project. Save a short clip without Pro tools, then check the corners and final frames before editing the rest.",
        link: { href: "/software/vn-video-editor#export-limits", label: "Check VN’s free export limits" },
      },
      {
        question: "What is Splice best known for?",
        answer:
          "Its built-in licensed music catalog and beat-synced cuts make it a quick, beginner-friendly choice for short social videos on iPhone and iPad.",
      },
      {
        question: "Do I have to start a free trial to use Splice?",
        answer:
          "No. Close the offer with the X. If you accept a trial on iPhone or iPad, cancel at least 24 hours before it ends to avoid automatic renewal.",
        link: { href: "https://support.spliceapp.com/hc/en-gb/articles/4403684258961-Can-I-try-Splice-without-paying", label: "Splice trial and saving rules" },
      },
    ],
    sourceUrl: "https://support.spliceapp.com/hc/en-gb/articles/4411621741713-How-do-I-save-or-share-my-project",
    checkedAt: "2026-12-31",
    testStatus: "official-docs",
  },
];

// These entries use editorial information cards rather than product screenshots.
const INFO_CARD_EDITORS: SoftwareEditor[] = [
  ...REPLAY_AND_TRANSCRIPT_EDITORS,
  ...PUBLISHING_VIDEO_EDITORS,
  ...DIALOGUE_AND_CLIP_EDITORS,
  ...PHONE_TIMELINE_EDITORS,
  ...DESKTOP_TIMELINE_EDITORS,
  ...BROWSER_TIMELINE_EDITORS,
  ...MOBILE_VIDEO_EDITORS,
  ...TIMELINE_AND_MOBILE_EDITORS,
  ...VIDEO_SHARING_TOOLS,
  ...AI_VIDEO_WORKFLOWS,
  ...ONLINE_VIDEO_MAKERS,
  ...MOTION_AND_VFX,
  ...ANIMATION_WORKFLOWS,
  ...TIMELINE_TOOLS,
  ...CONVERSION_TOOLS,
  ...CAPTION_EDITORS,
  ...DESKTOP_RECORDERS,
];

export const INFO_CARD_SLUGS: ReadonlySet<string> = new Set(INFO_CARD_EDITORS.map(editor => editor.slug));

export const SOFTWARE_LIST: SoftwareEditor[] = [
  ...CORE_SOFTWARE_LIST,
  ...EXTRA_SOFTWARE_LIST,
  ...ADDITIONAL_EDITORS,
  ...AI_VIDEO_EDITORS,
  ...CREATOR_EDITORS,
  ...CAPTURE_EDITORS,
  ...WORKFLOW_SOFTWARE,
  ...EDITING_TOOLS,
  ...WEB_VIDEO_TOOLS,
  ...PRODUCTION_TOOLS,
  ...MOTION_TOOLS,
  ...ANIMATION_AND_CAPTURE,
  ...REVIEWED_EDITORS,
  ...INFO_CARD_EDITORS,
];

export const SOFTWARE_BY_SLUG: Record<string, SoftwareEditor> =
  Object.fromEntries(SOFTWARE_LIST.map((item) => [item.slug, item]));

export function getSoftware(slug: string): SoftwareEditor | undefined {
  return SOFTWARE_BY_SLUG[slug];
}

export function getSoftwareListBySlugs(slugs: string[]): SoftwareEditor[] {
  return slugs
    .map((slug) => SOFTWARE_BY_SLUG[slug])
    .filter((item): item is SoftwareEditor => Boolean(item));
}
