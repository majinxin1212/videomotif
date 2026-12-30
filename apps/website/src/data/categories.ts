import { isMobileEditor } from "./editor-limits";
import type { ChoiceGuide } from "./choice-guide";
import { compareDefaultDirectoryOrder } from "./featured";
import { SOFTWARE_LIST, type SoftwareEditor, type SoftwareFaq } from "./software";

export interface SoftwareCategoryDefinition {
  updatedAt?: string;
  choices?: ChoiceGuide;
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
  faqs: SoftwareFaq[];
}

export const SOFTWARE_CATEGORIES: SoftwareCategoryDefinition[] = [
  {
    slug: "professional-video-editors",
    updatedAt: "2026-12-30",
    label: "Professional video tools",
    menuDescription: "Multi-track timeline, color & audio",
    seoTitle: "Best Professional Video Editing Software | VideoMotif",
    seoDescription:
      "Compare professional timelines, motion graphics and animation tools by workflow, pricing, platform and trial limits.",
    h1: "Professional Video Editing and Animation Software",
    intro:
      "Choose a timeline editor to assemble long programs and mix audio. For individual shots, compare compositing and animation tools by the artwork, keyframes and delivery format you need.",
    buyingTip:
      "Check 3-year license cost before committing: DaVinci Resolve Studio ($295) and Final Cut Pro ($299.99) are one-time purchases, while Adobe Premiere Pro requires an ongoing monthly subscription.",
    iconKey: "film",
    matches: (e) => e.categories.includes("professional"),
    faqs: [
      {
        question: "Can I cut an interview for free and deliver in Full HD?",
        answer:
          "Lightworks Free lists 1080p export. If the client also needs a 4K master, compare the Create tier before committing to the timeline.",
        link: { href: "/software/lightworks#pricing", label: "Compare Lightworks Free, Create and Pro" },
      },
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
    updatedAt: "2026-12-30",
    choices: {
      heading: "What are you starting with?",
      options: [
        {
          href: "/software/kling-ai#features",
          label: "Kling AI · Recorded movement",
          detail: "Pair a character image with a performance to repeat a gesture on cue.",
        },
        {
          href: "/software/hailuo-ai#features",
          label: "Hailuo AI · One still image",
          detail: "Compare the credit cost of a longer take with a sharper six-second insert.",
        },
        {
          href: "/software/vidu-ai#features",
          label: "Vidu AI · Recurring subjects",
          detail: "Carry a rider and helmet across different scenes using the same references.",
        },
      ],
    },
    label: "AI Video Generators",
    menuDescription: "Text-to-video, avatars & auto-clips",
    seoTitle: "Best AI Video Generators Compared | VideoMotif",
    seoDescription:
      "Compare AI video generators, avatar studios, and automated clip tools by free credit quotas, export resolution, and watermark rules.",
    h1: "Best AI Video Generators & Studio Platforms",
    intro:
      "Unlike traditional timeline editors built solely for cutting camera footage, these AI video platforms generate B-roll from prompts, synthesize talking avatars, or turn scripts and long recordings into social clips.",
    buyingTip:
      "Price a short test scene with two retries. Compare the total credits, reference allowance and download rights before paying for a year.",
    iconKey: "wand",
    matches: (e) => e.categories.includes("ai-generator"),
    faqs: [
      {
        question: "Can I start a video ad from a product page?",
        answer:
          "Topview can use the listing URL or product images. Check that the spoken price and displayed accessories refer to the same product variant.",
        link: { href: "/software/topview", label: "Review Topview for product videos" },
      },
      {
        question:
          "What is the difference between an AI Video Generator and an AI Video Editor?",
        answer:
          "AI Video Generators (like Runway, HeyGen, or InVideo AI) synthesize new scenes, avatars, or scripted videos from prompts. AI Video Editors (like Descript or Premiere Pro) speed up cutting footage you already recorded using transcripts and auto-captions.",
      },
      {
        question: "Do free AI video generators add a watermark?",
        answer:
          "Hailuo and Vidu add branding to free downloads. Higgsfield says a watermark may appear on free generations. Check the plan separately from the model’s resolution.",
        link: { href: "/software/higgsfield#export-limits", label: "Check Cinema Studio output limits" },
      },
      {
        question: "Which tool can plan scenes and add narration from a brief?",
        answer: "Pexo drafts scenes, voiceover and captions. Review the script and the shots together before spending credits on revisions.",
        link: { href: "/software/pexo-ai#features", label: "See how Pexo handles a script" },
      },
    ],
  },
  {
    slug: "screen-recorders",
    updatedAt: "2026-12-30",
    choices: {
      heading: "Which is the best screen recorder for Mac?",
      options: [
        {
          href: "/software/obs-studio#requirements",
          label: "OBS Studio · Recording requirements",
          detail:
            "OBS saves locally without a plan timer. Allow enough disk space and upload the file yourself.",
        },
        {
          href: "/software/screen-studio",
          label: "Screen Studio · Product demos",
          detail:
            "Screen Studio can zoom in on cursor movements so viewers can follow small controls.",
        },
        {
          href: "/software/loom#export-limits",
          label: "Loom · Quick feedback",
          detail:
            "Loom creates a share link. Starter limits each recording to five minutes.",
        },
      ],
    },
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
        question: "Can I trim a screen recording without recording it again?",
        answer:
          "Import the existing clip into ScreenPal and cut the mistake. The free recorder’s 15-minute cap applies to each capture.",
        link: { href: "/software/screenpal#export-limits", label: "Check ScreenPal recording and export limits" },
      },
      {
        question: "What should I check before recording a Mac tutorial?",
        answer:
          "Record a short test with the exact display, microphone and app you will use. Play it back to check system audio, cursor visibility and text size before recording the full lesson.",
      },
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
    updatedAt: "2026-12-30",
    choices: {
      heading: "Which is the best free video editing app for iPhone?",
      options: [
        {
          href: "/software/imovie",
          label: "iMovie · iPhone camera footage",
          detail:
            "Choose iMovie for a simple cut with no added logo and 4K export from compatible footage.",
        },
        {
          href: "/software/inshot#export-limits",
          label: "InShot · Vertical social clips",
          detail:
            "Try InShot for resizing on iPhone or Android. Check the logo removal options on your device.",
        },
        {
          href: "/software/kinemaster#export-limits",
          label: "KineMaster · Layered edits",
          detail:
            "Test picture-in-picture on either platform with KineMaster. Free exports include its watermark.",
        },
        {
          href: "/software/splice",
          label: "Splice · Picture in picture",
          detail:
            "On iPhone or iPad, overlay a second clip to show a demonstration alongside your commentary.",
        },
      ],
    },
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
    matches: isMobileEditor,
    faqs: [
      {
        question: "How can I save a clean Reel on Android?",
        answer:
          "With an Instagram login, Edits can export without an added watermark. Leave room for a second copy and review the saved video before posting.",
        link: { href: "/software/instagram-edits#export-limits", label: "Review Instagram Edits exports" },
      },
      {
        question: "Which Android video editing app works for animated titles?",
        answer:
          "Use Alight Motion for keyframed text and layered graphics. Budget for a membership if the final animation must be watermark-free.",
        link: { href: "/software/alight-motion#features", label: "Plan a keyframe animation" },
      },
      {
        question: "How can I check a vertical edit before posting from my phone?",
        answer:
          "Export a short portrait clip and preview it inside the destination app. Keep subtitles away from the bottom caption area and right-hand controls.",
      },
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
    updatedAt: "2026-12-30",
    label: "Open Source Video Tools",
    menuDescription: "Editing, capture and local processing",
    seoTitle: "Open Source Video Editors and Tools | VideoMotif",
    seoDescription:
      "Compare open-source software for editing, recording and processing video. Check platform support, local output options and cloud costs.",
    h1: "Open-Source Video Editors, Recorders and Processing Tools",
    intro:
      "These tools offer open-source workflows for editing, recording or generating video. Check whether the part you need runs locally. Hosted services, plug-ins and individual models can have separate charges and output rules.",
    buyingTip:
      "For a multitrack edit, try a short Kdenlive project with proxies. For a screen tutorial, record in OBS Studio first. If the only change you need is a smaller file, open it directly in HandBrake.",
    iconKey: "code",
    matches: (e) => e.categories.includes("open-source"),
    faqs: [
      {
        question: "Can I trim a recording without re-encoding it?",
        answer:
          "Try LosslessCut for a compatible stream. Check the first frame of the output because ordinary lossless cuts can start at an earlier keyframe.",
        link: { href: "/software/losslesscut#export-limits", label: "Check LosslessCut cut points" },
      },
      {
        question: "Are open-source video editors truly watermark-free in 4K?",
        answer:
          "Kdenlive and Shotcut can export a local 4K project without adding a watermark. Match your project and export dimensions, then inspect a short render. An open-source license alone tells you little about the limits of a hosted service.",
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
    updatedAt: "2026-12-30",
    choices: {
      heading: "Best free video editing software for Mac by project",
      options: [
        {
          href: "/software/imovie",
          label: "iMovie · First project",
          detail:
            "Start with iMovie for quick trims and a soundtrack on footage from your iPhone.",
        },
        {
          href: "/software/davinci-resolve#pricing",
          label: "DaVinci Resolve · Color and dialogue",
          detail:
            "Resolve Free combines grading and audio mixing. Test playback with your own camera files first.",
        },
        {
          href: "/software/kdenlive",
          label: "Kdenlive · Long projects",
          detail:
            "Use Kdenlive proxy clips to edit smaller working copies while retaining the full-resolution originals.",
        },
      ],
    },
    label: "Mac & Apple Silicon",
    menuDescription: "Mac editors and compatible iPad apps",
    seoTitle: "Best Video Editing Software for Mac | VideoMotif",
    seoDescription:
      "Compare Mac video editors for Apple silicon by export options, ProRes support and price. Check which mobile apps run on M-series Macs.",
    h1: "Best Video Editing Software for Mac",
    intro:
      "Trim a single recording in QuickTime Player or combine clips and music in iMovie. For longer projects, compare Final Cut Pro, DaVinci Resolve and Premiere Pro on your Mac. For short animations, check the app’s Mac requirements. Some iPad apps require Apple silicon even when the operating system also runs on Intel.",
    buyingTip:
      "Mac creators have standout subscription-free options: iMovie ($0), DaVinci Resolve Free ($0) / Studio ($295 once), and Final Cut Pro ($299.99 once on the Mac App Store).",
    iconKey: "laptop",
    matches: (e) => e.platforms.includes("macOS"),
    faqs: [
      {
        question: "When should I move from iMovie to Final Cut Pro?",
        answer:
          "Keep iMovie for straightforward 4K cuts. If a second camera adds hours of manual syncing and switching, compare the multicam workflow and the cost of upgrading.",
        link: { href: "/compare/imovie-vs-final-cut-pro", label: "Compare iMovie and Final Cut Pro" },
      },
      {
        question: "Which free Mac editor can slow down part of an action shot?",
        answer:
          "VideoProc Vlogger lets you build a speed curve around a turn or jump. It uses a free code sent by email for activation.",
        link: { href: "/software/videoproc-vlogger", label: "Explore speed ramps in VideoProc Vlogger" },
      },
      {
        question: "Does a Mac have a built-in video editor?",
        answer:
          "Yes. Open a recording in the built-in QuickTime Player and choose Edit > Trim to cut the beginning or end. For a timeline with several clips and music, download iMovie free from the Mac App Store if it is missing on a compatible Mac.",
        link: { href: "/software/imovie#overview", label: "See what you can edit in iMovie" },
      },
      {
        question: "When should I move beyond iMovie on Mac?",
        answer:
          "Try a more advanced editor when you need several video layers, detailed color matching or separate dialogue and music mixes. Rebuild one short scene before migrating a full project.",
      },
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
    updatedAt: "2026-12-30",
    choices: {
      heading: "Best free video editing software for Windows 11 by PC",
      options: [
        {
          href: "/software/clipchamp#export-limits",
          label: "Clipchamp · Everyday laptop",
          detail:
            "Start with the Windows 11 Clipchamp app for a 1080p project using free assets.",
        },
        {
          href: "/software/shotcut",
          label: "Shotcut · Offline editing",
          detail:
            "For a lightweight video editor on an older laptop, try Shotcut with Preview Scaling and proxies. Shotcut lists 8 GB of RAM for HD.",
        },
        {
          href: "/software/kdenlive",
          label: "Kdenlive · Large source files",
          detail:
            "For a folder of 4K clips, set a frame width threshold for automatic proxies. Kdenlive edits with smaller copies and renders from the originals.",
        },
        {
          href: "/software/openshot#requirements",
          label: "OpenShot · Short projects",
          detail:
            "Check the CPU and memory requirements before trying a short sequence with titles on an older PC.",
        },
        {
          href: "/software/davinci-resolve#requirements",
          label: "DaVinci Resolve · Workstation",
          detail:
            "Test Resolve Free if you need advanced color tools and have a capable GPU.",
        },
      ],
    },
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
        question: "Which Windows editor can cut between four cameras?",
        answer: "Corel VideoStudio Pro 2023 and MAGIX Video deluxe 2027 Plus both handle four views. For six, compare VideoStudio Ultimate with Pinnacle Studio Ultimate.",
        link: { href: "/software/corel-videostudio#pricing", label: "Compare VideoStudio editions" },
      },
      {
        question: "Which Windows editor can export a school project in 4K without a watermark?",
        answer:
          "VSDC Free supports this workflow. For a paid assignment, check the commercial license before handing off the finished file.",
        link: { href: "/software/vsdc#pricing", label: "Compare VSDC Free and Pro" },
      },
      {
        question: "Which lightweight video editor should I try on an older Windows PC?",
        answer:
          "Try Shotcut first for short HD edits. If playback stutters, turn on Preview Scaling and proxies. For a project with many large clips, try Kdenlive’s automatic proxies and leave disk space for the smaller copies.",
      },
      {
        question: "How do I test a Windows 11 laptop for video editing?",
        answer:
          "Use one minute of your own footage with a title and two audio tracks. Scrub the timeline and check audio sync. Repeat with proxies, then export a sample and check the final image at full size.",
      },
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
