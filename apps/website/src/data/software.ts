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

export type PricingModel = "Free" | "Freemium" | "Paid" | "One-time";

export type WatermarkStatus =
  | "None"
  | "Conditional"
  | "Always on free"
  | "Trial only";

export type FreeExportMax = "4K" | "1080p" | "720p" | "Trial only" | "Not verified";

export type AccountRequirement = "No" | "Optional" | "Yes";

export interface PricingTier {
  plan: string;
  price: string;
  currency: string;
  billingCycle: string;
  region: string;
  notes: string;
}

export interface SoftwareFeature {
  title: string;
  detail: string;
}

export interface SoftwareFaq {
  question: string;
  answer: string;
}

export interface SoftwareEditor {
  slug: string;
  name: string;
  aliases: string[];
  monogram: string;
  accentColor: string;
  officialUrl: string;
  pricingUrl: string;
  webAppUrl?: string;
  tagline: string;
  description: string;
  bestFor: string;
  notFor: string;
  platforms: Platform[];
  categories: CategorySlug[];
  pricingModel: PricingModel;
  hasFreePlan: boolean;
  freePlanSummary: string;
  freeExportMax: FreeExportMax;
  supports1080p: boolean;
  supports4k: boolean;
  watermark: WatermarkStatus;
  watermarkConditions: string;
  accountRequired: AccountRequirement;
  browserSupported: boolean;
  aiEditing: boolean;
  autoCaptions: boolean;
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
  testStatus: "official-docs" | "hands-on";
  /** Inclusive YYYY-MM-DD UTC date for 30-day Featured directory badge & pinning */
  featuredUntil?: string;
}

export const CORE_SOFTWARE_LIST: SoftwareEditor[] = [
  {
    slug: "davinci-resolve",
    name: "DaVinci Resolve",
    aliases: ["Resolve", "Blackmagic DaVinci Resolve", "DaVinci"],
    monogram: "DR",
    accentColor: "#2563eb",
    officialUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    pricingUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    tagline:
      "Multi-track editing, color grading, VFX, and audio post-production with a full-featured free desktop edition.",
    description:
      "DaVinci Resolve combines non-linear editing (Cut and Edit pages), Fusion visual effects, Fairlight audio mixing, and industry-standard color grading in a single desktop application. Its free version exports up to 4K 60fps without a watermark.",
    bestFor:
      "YouTubers, filmmakers, and creators who want pro multi-track editing and color grading with no subscription.",
    notFor:
      "Older low-RAM laptops or anyone looking for quick browser-based social templates.",
    platforms: ["Windows", "macOS", "Linux", "iPadOS"],
    categories: ["free", "youtube", "professional"],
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
      "Requires a capable GPU and at least 16 GB RAM for smooth 4K playback",
      "Key AI features like auto transcription and Voice Isolation require Studio",
    ],
    alternatives: ["kdenlive", "adobe-premiere", "capcut"],
    compareHref: "/compare/capcut-vs-davinci-resolve",
    faqs: [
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
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "capcut",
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
      "CapCut is built for rapid social video workflows across Windows, macOS, web browsers, iOS, and Android. It pairs a familiar timeline with trending templates, auto-captions, and AI effects, though many popular assets and features now require a Pro subscription.",
    bestFor:
      "Short-form creators making TikToks, Reels, and YouTube Shorts who want fast captions and built-in effects.",
    notFor:
      "Creators who need predictable offline-only free exports without encountering Pro-gated assets or frequent plan changes.",
    platforms: ["Windows", "macOS", "Web", "iOS", "Android"],
    categories: ["beginners", "youtube", "online", "ai"],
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
      "Available on Windows, macOS, Web, iOS, and Android",
      "Strong animated captions and ready-made effects",
    ],
    cons: [
      "Many formerly free effects and AI caption tools now require Pro",
      "Pricing and free export limits differ by region and platform",
      "Less suited for complex long-form color grading or offline archival projects",
    ],
    alternatives: ["davinci-resolve", "clipchamp", "kdenlive"],
    compareHref: "/compare/capcut-vs-davinci-resolve",
    faqs: [
      {
        question: "Is CapCut still free to export without a watermark?",
        answer:
          "Basic timeline projects using only free assets can export without a watermark on supported plans, though default ending clips must be removed and template exports or Pro assets require CapCut Pro.",
      },
      {
        question: "Does CapCut work in a web browser?",
        answer:
          "Yes. CapCut offers a browser-based editor alongside dedicated Windows, macOS, iOS, and Android apps.",
      },
      {
        question: "Why do users look for CapCut alternatives?",
        answer:
          "Common reasons include Pro paywalls on auto captions and effects, regional availability restrictions, and needing an offline desktop editor with predictable free 4K export.",
      },
    ],
    sourceUrl: "https://www.capcut.com/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "adobe-premiere",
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
    watermark: "Trial only",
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
        price: "$22.99/mo",
        currency: "USD",
        billingCycle: "Annual, billed monthly",
        region: "US",
        notes:
          "Includes Premiere Pro, 100 GB cloud storage, and Adobe Fonts. Month-to-month billing costs more.",
      },
      {
        plan: "Creative Cloud All Apps",
        price: "$59.99/mo",
        currency: "USD",
        billingCycle: "Annual, billed monthly",
        region: "US",
        notes:
          "Adds After Effects, Photoshop, Audition, and 20+ Adobe apps. Student and regional pricing vary.",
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
    alternatives: ["davinci-resolve", "final-cut-pro", "descript"],
    faqs: [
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
          "Yes. Adobe markets the desktop NLE as Adobe Premiere Pro (often searched simply as Adobe Premiere).",
      },
    ],
    sourceUrl: "https://www.adobe.com/products/premiere.html",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "final-cut-pro",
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
    categories: ["youtube", "professional"],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary:
      "No permanent free plan, but Apple Creator Studio includes a 30-day free trial with Final Cut Pro.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Trial only",
    watermarkConditions:
      "No watermark during the Apple Creator Studio free trial or after purchase.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Built-in Magnetic Mask, Transcribe to Captions, and Smart Conform run locally on Apple Silicon without usage caps.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Final Cut Pro for Mac",
        price: "$299.99",
        currency: "USD",
        billingCycle: "One-time purchase",
        region: "US",
        notes:
          "One-time Mac App Store purchase; some premium features are exclusive to Apple Creator Studio subscribers.",
      },
      {
        plan: "Apple Creator Studio (Mac + iPad)",
        price: "$12.99/mo or $129/yr",
        currency: "USD",
        billingCycle: "Subscription (30-day free trial)",
        region: "US",
        notes:
          "Bundles Final Cut Pro for Mac and iPad with Motion, Compressor, Logic Pro, and Pixelmator Pro; iPad projects transfer to Mac.",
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
      "No watermark and local on-device AI tools without credit limits",
    ],
    cons: [
      "Exclusive to macOS and iPadOS — no Windows or Linux version",
      "iPad version requires a separate subscription",
      "Magnetic Timeline feels unfamiliar to editors used to traditional tracks",
    ],
    alternatives: ["davinci-resolve", "imovie", "adobe-premiere"],
    faqs: [
      {
        question: "Does buying Final Cut Pro for Mac include the iPad version?",
        answer:
          "The $299.99 one-time purchase is for Mac. Both Mac and iPad versions are included with an Apple Creator Studio subscription ($12.99/month or $129/year), and iPad projects can be transferred to Mac.",
      },
      {
        question: "How long is the Final Cut Pro free trial?",
        answer:
          "Apple offers a 30-day free trial of Apple Creator Studio (which includes Final Cut Pro for Mac and iPad) with no export watermark.",
      },
      {
        question: "Can I run Final Cut Pro on Windows?",
        answer:
          "No. Final Cut Pro only runs on macOS and iPadOS. Windows users looking for a one-time or free pro alternative should look at DaVinci Resolve.",
      },
    ],
    sourceUrl: "https://www.apple.com/final-cut-pro/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "imovie",
    name: "iMovie",
    aliases: ["Apple iMovie"],
    monogram: "iM",
    accentColor: "#4f46e5",
    officialUrl: "https://www.apple.com/imovie/",
    pricingUrl: "https://www.apple.com/imovie/",
    tagline:
      "Completely free, beginner-friendly video editor pre-installed on Mac, iPhone, and iPad with 4K export and zero watermarks.",
    description:
      "iMovie is Apple's free consumer video editor for macOS, iOS, and iPadOS. It offers clean drag-and-drop trimming, simple titles, green-screen support, and 4K export without subscriptions or watermarks, though it is limited to 16:9 widescreen projects on Mac.",
    bestFor:
      "Apple users making their first horizontal YouTube videos, family projects, or school presentations for free.",
    notFor:
      "Windows/Android users, or creators who need native 9:16 vertical editing, multi-track overlays, or automatic captions.",
    platforms: ["macOS", "iOS", "iPadOS"],
    categories: ["free", "beginners"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "100% free on macOS, iOS, and iPadOS with no paid tiers, no upsells, and no watermarks.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Never adds a watermark.",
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
    alternatives: ["clipchamp", "davinci-resolve", "capcut"],
    faqs: [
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
          "No. iMovie is completely free with no watermarks, export limits, or subscription prompts.",
      },
    ],
    sourceUrl: "https://www.apple.com/imovie/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "clipchamp",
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
    platforms: ["Web", "Windows", "iOS"],
    categories: ["free", "beginners", "online"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free personal plan exports unlimited 1080p videos with no watermark when using your own footage and free assets.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "Conditional",
    watermarkConditions:
      "No watermark on 1080p exports using your own media and free assets. Using premium stock assets on the free plan triggers upgrade prompts or watermarks.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Auto captions and text-to-speech are available on the free personal plan; brand kits and 4K export require a paid plan or Microsoft 365.",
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
        plan: "Premium / Microsoft 365",
        price: "Included with eligible Microsoft 365 plans or $11.99/mo standalone",
        currency: "USD",
        billingCycle: "Monthly / Annual",
        region: "US",
        notes:
          "Unlocks 4K UHD exports, premium stock audio/video, brand kits, and content backup.",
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
      "Free tier caps exports at 1080p (4K requires Premium / Microsoft 365)",
      "Best browser experience is limited to Chromium browsers (Chrome / Edge)",
    ],
    alternatives: ["canva", "capcut", "shotcut"],
    faqs: [
      {
        question: "Does Clipchamp add a watermark to free exports?",
        answer:
          "No, as long as you use your own footage and free-labeled assets. Premium stock assets require a paid plan or Microsoft 365 subscription.",
      },
      {
        question: "Can I export in 4K on Clipchamp's free plan?",
        answer:
          "No. The free personal plan exports up to 1080p. 4K UHD export requires Clipchamp Premium or an eligible Microsoft 365 plan.",
      },
      {
        question: "Does Clipchamp work on Mac?",
        answer:
          "Yes, via the web app in Google Chrome or Microsoft Edge on macOS. There is no native macOS desktop app.",
      },
    ],
    sourceUrl: "https://clipchamp.com/en/pricing/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "canva",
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
    categories: ["online", "beginners", "free"],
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
    alternatives: ["clipchamp", "veed", "capcut"],
    faqs: [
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
    categories: ["online", "ai"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free tier lets you test editing and subtitles in the browser, but exports at 720p with a VEED watermark and strict monthly caps.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "All free-tier exports include a VEED watermark. Removing the watermark requires upgrading to Lite or higher.",
    accountRequired: "Optional",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Free plan includes limited auto-subtitle minutes (typically 2 min/month) and capped export length; Lite and Pro expand subtitle hours and AI tools (Clean Audio, Eye Contact, Translations).",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes:
          "720p export with VEED watermark, limited upload size and subtitle minutes.",
      },
      {
        plan: "Lite",
        price: "$19/mo (annual) or $24/mo",
        currency: "USD",
        billingCycle: "Annual / Monthly",
        region: "US",
        notes:
          "Removes watermark, unlocks 1080p export, and adds expanded auto-subtitle quotas.",
      },
      {
        plan: "Pro",
        price: "$49/mo (annual) or $55/mo",
        currency: "USD",
        billingCycle: "Annual / Monthly",
        region: "US",
        notes:
          "Adds 4K export, AI translations, Clean Audio, Eye Contact correction, and brand kits.",
      },
    ],
    keyFeatures: [
      {
        title: "Fast browser auto-subtitles & translations",
        detail:
          "Transcribe and style burned-in captions or export SRT/VTT files directly in the browser.",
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
      "Click Done → Export Video (upgrade to Lite or Pro to export in 1080p/4K without the VEED watermark).",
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
    alternatives: ["clipchamp", "descript", "canva"],
    faqs: [
      {
        question: "Can I export from VEED for free without a watermark?",
        answer:
          "No. VEED's free plan adds a watermark and caps exports at 720p. Removing the watermark requires a paid Lite or Pro plan.",
      },
      {
        question: "How many free auto-subtitle minutes does VEED give?",
        answer:
          "VEED's free plan only includes a small test allowance of auto-subtitle minutes per month; check VEED's pricing page for current quota numbers.",
      },
      {
        question: "Does VEED work without installing software?",
        answer:
          "Yes. VEED runs completely in modern web browsers on Windows, macOS, and Chromebooks.",
      },
    ],
    sourceUrl: "https://www.veed.io/pricing",
    checkedAt: "2026-12-24",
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
    alternatives: ["adobe-premiere", "veed", "davinci-resolve"],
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
    categories: ["beginners", "ai", "youtube"],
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
          "Covers the purchased major version on one OS; Creative Assets library and extra AI Credits are billed separately.",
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
    alternatives: ["davinci-resolve", "capcut", "clipchamp"],
    faqs: [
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
          "No. Wondershare's Perpetual Plan covers the specific major version you buy (e.g., Filmora 14) on a single operating system; future major versions are sold separately.",
      },
    ],
    sourceUrl: "https://filmora.wondershare.com/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "kdenlive",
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
    watermarkConditions: "Never adds a watermark.",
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
    alternatives: ["shotcut", "davinci-resolve", "clipchamp"],
    faqs: [
      {
        question: "Is Kdenlive completely free without a watermark?",
        answer:
          "Yes. Kdenlive is free, open-source software under the GPL license. It never adds watermarks or restricts export resolution.",
      },
      {
        question: "Can Kdenlive run on lower-end laptops?",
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
    watermarkConditions: "Never adds a watermark.",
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
    alternatives: ["kdenlive", "clipchamp", "imovie"],
    faqs: [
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
    categories: ["beginners", "ai", "youtube", "professional"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "A free basic edition lets you test core editing, but paid exports include a watermark and premium AI effects are gated.",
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
      "Click Produce → 4K/1080p MP4 and export (an active paid license removes the watermark).",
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
    alternatives: ["davinci-resolve", "filmora", "adobe-premiere"],
    faqs: [
      {
        question: "Is CyberLink PowerDirector free?",
        answer:
          "There is a free basic edition to test the editor, but unpaid exports carry a watermark. Removing it requires PowerDirector 365 ($59.99/yr promo) or the PowerDirector 2027 perpetual license ($139.99).",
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
    sourceUrl: "https://www.cyberlink.com/products/powerdirector-video-editing-software/pricing_en_US.html",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "inshot",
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
    categories: ["free", "beginners", "youtube"],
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
    alternatives: ["capcut", "vn-video-editor", "kinemaster"],
    faqs: [
      {
        question: "Does InShot add a watermark to free exports?",
        answer:
          "Yes. Free exports include a small InShot watermark. An InShot Pro subscription removes it and unlocks premium effects and AI features.",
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
    name: "LumaFusion",
    aliases: ["LumaFusion for iPad", "Luma Fusion"],
    monogram: "LF",
    accentColor: "#0891b2",
    officialUrl: "https://lumafusion.com/",
    pricingUrl: "https://apps.apple.com/us/app/lumafusion/id1062022008",
    tagline:
      "Pro-grade multi-track mobile editor for iPad and iPhone with a one-time purchase and no subscription or watermark.",
    description:
      "LumaFusion brings desktop-style multi-track editing to iPadOS and iOS. It offers precise trimming, color correction, keyframes, audio mixing, and proxy workflows, sold as a one-time App Store purchase with no account or recurring fee.",
    bestFor:
      "iPad and iPhone creators, journalists, and field videographers who want precise multi-track editing offline without a subscription.",
    notFor:
      "Windows, Linux, or browser users, or creators who rely on trending social templates and one-click AI captions.",
    platforms: ["iPadOS", "iOS"],
    categories: ["professional", "youtube"],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary:
      "No free tier. LumaFusion is a one-time paid App Store app with no subscription and no export watermark.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Trial only",
    watermarkConditions:
      "No watermark after purchase; LumaFusion is a paid one-time app rather than a free-with-watermark tier.",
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
          "Paid upfront on the App Store with no subscription, no watermark, and optional in-app add-on packs.",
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
      "One-time $19.99 purchase with no subscription or watermark",
      "True multi-track desktop-class editing on iPad and iPhone",
      "Works fully offline with no account required",
    ],
    cons: [
      "Apple mobile devices only",
      "Steeper learning curve than template-driven mobile apps",
      "No built-in trending social templates or cloud AI caption suite",
    ],
    alternatives: ["imovie", "final-cut-pro", "capcut"],
    faqs: [
      {
        question: "Is LumaFusion free?",
        answer:
          "No. LumaFusion is a one-time paid App Store app ($19.99 in the US). There is no subscription and no watermark after purchase.",
      },
      {
        question: "Does LumaFusion work on Windows or Mac?",
        answer:
          "No. LumaFusion runs on iPadOS and iOS. Mac users looking for a one-time pro editor should consider Final Cut Pro or DaVinci Resolve.",
      },
      {
        question: "Does LumaFusion need an account or internet connection?",
        answer:
          "No. Projects, editing, and export run fully offline on your iPad or iPhone without a login.",
      },
    ],
    sourceUrl: "https://lumafusion.com/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "kinemaster",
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
    categories: ["free", "beginners", "youtube"],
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
    alternatives: ["vn-video-editor", "inshot", "capcut"],
    faqs: [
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
    name: "VN Video Editor",
    aliases: ["VN: Photo & Video Editor", "VlogNow", "VN Editor"],
    monogram: "VN",
    accentColor: "#18181b",
    officialUrl: "https://vlognow.me/",
    pricingUrl: "https://vlognow.me/",
    tagline:
      "Free, watermark-free multi-track mobile editor with keyframes, speed curves, and desktop-style color tools.",
    description:
      "VN (VlogNow) delivers a surprisingly deep multi-track timeline on iOS and Android — keyframes, speed curves, color grading, audio denoise, and auto captions — with clean, watermark-free exports on its free tier. Premium packs are optional add-ons rather than a required subscription.",
    bestFor:
      "Creators who want a free, watermark-free mobile editor with precise timeline, keyframe, and color control close to a desktop NLE.",
    notFor:
      "Users who depend on a large library of trending one-click social templates or need a desktop/browser application.",
    platforms: ["iOS", "Android"],
    categories: ["free", "beginners", "youtube", "mobile"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "Core multi-track editing and watermark-free exports are free; optional premium effect/asset packs can be purchased separately.",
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
      "Auto captions and AI cutout are available; optional premium material packs are sold separately rather than gating core export.",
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
        plan: "Optional Premium Packs",
        price: "Varies by pack",
        currency: "USD",
        billingCycle: "One-time / in-app",
        region: "Global",
        notes: "Extra templates, effects, and assets; not required to export clean videos.",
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
        title: "Watermark-free free export",
        detail: "Export clean videos without a subscription or account.",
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
      "Mobile-only — no desktop or web version",
      "Some premium effect packs cost extra",
    ],
    alternatives: ["capcut", "inshot", "kinemaster"],
    faqs: [
      {
        question: "Is VN Video Editor really free without a watermark?",
        answer:
          "Yes. Core multi-track editing and export are free with no watermark and no account required. Optional premium asset packs are available separately but not needed for clean exports.",
      },
      {
        question: "How does VN compare with CapCut?",
        answer:
          "VN offers deeper free keyframe, speed-curve, and color tools with watermark-free export, while CapCut has a larger library of trending one-click templates and effects.",
      },
      {
        question: "Does VN run on desktop or in a browser?",
        answer:
          "VN Video Editor is a mobile app for iOS and Android; there is no desktop or web version.",
      },
    ],
    sourceUrl: "https://vlognow.me/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "splice",
    name: "Splice",
    aliases: ["Splice - Video Editor & Maker", "Splice Video Editor"],
    monogram: "SP",
    accentColor: "#7c3aed",
    officialUrl: "https://splicevideo.com/",
    pricingUrl: "https://splicevideo.com/",
    tagline:
      "Simple mobile video editor with a built-in music library, beat-synced cuts, and fast social exports.",
    description:
      "Splice is a streamlined mobile video editor focused on quick trimming, music syncing, and ready-made soundtracks. It pairs an approachable timeline with a licensed music catalog and subtitle tools, with a free tier to try the workflow and paid plans for full exports and assets.",
    bestFor:
      "Beginners and social creators editing short clips on iPhone who want built-in music and a minimal learning curve.",
    notFor:
      "Desktop multi-track editors, colorists, or users needing a fully free watermark-free mobile export.",
    platforms: ["iOS"],
    categories: ["free", "beginners", "youtube"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free tier lets you test basic cuts and effects; a subscription unlocks the full music library, premium features, and clean exports.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: false,
    watermark: "Conditional",
    watermarkConditions:
      "Free-tier exports may carry a watermark or resolution limits; check the current App Store listing for the exact free/paid split before relying on free export.",
    accountRequired: "Optional",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: true,
    aiQuota: "Auto captions and music tools are primarily included with a Splice subscription.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free",
        region: "Global",
        notes: "Basic trimming and effects to trial the editor; export limitations apply.",
      },
      {
        plan: "Splice Subscription",
        price: "Varies by platform",
        currency: "USD",
        billingCycle: "Monthly / Annual",
        region: "US / Global",
        notes:
          "Unlocks full music library, premium effects, and higher-quality exports; check the in-app listing for current pricing.",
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
      "Choose a social export preset and save (upgrade if free export limits or a watermark apply).",
    ],
    pros: [
      "Very easy to learn for first-time mobile editors",
      "Strong built-in licensed music and beat-sync workflow",
      "High App Store rating (4.6 / 5 with 430k+ ratings)",
    ],
    cons: [
      "iOS only",
      "Free export has limitations",
      "Fewer advanced color, keyframe, and multi-track tools than VN or LumaFusion",
    ],
    alternatives: ["vn-video-editor", "inshot", "capcut"],
    faqs: [
      {
        question: "Is Splice free to export without a watermark?",
        answer:
          "Splice offers a free tier to try the editor, but export limitations or a watermark may apply; a subscription unlocks the full music library and clean high-quality exports. Check the current App Store listing for exact free limits.",
      },
      {
        question: "What is Splice best known for?",
        answer:
          "Its built-in licensed music catalog and beat-synced cuts make it a quick, beginner-friendly choice for short social videos on iPhone.",
      },
      {
        question: "Can I use Splice on Android or desktop?",
        answer:
          "No. Splice as listed here is an iOS app.",
      },
    ],
    sourceUrl: "https://splicevideo.com/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
];

export const SOFTWARE_LIST: SoftwareEditor[] = [
  ...CORE_SOFTWARE_LIST,
  ...EXTRA_SOFTWARE_LIST,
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
