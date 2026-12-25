import {
  SOFTWARE_LIST,
  getSoftware,
  type SoftwareEditor,
} from "./software";

export interface ComparisonPairData {
  slug: string;
  leftSlug: string;
  rightSlug: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  verdictSummary: string;
  leftWinsFor: string;
  rightWinsFor: string;
  faqs: { question: string; answer: string }[];
}

export const COMPARISON_PAIRS: ComparisonPairData[] = [
  {
    slug: "capcut-vs-davinci-resolve",
    leftSlug: "capcut",
    rightSlug: "davinci-resolve",
    seoTitle:
      "CapCut vs DaVinci Resolve: Limits & Pricing | VideoMotif",
    seoDescription:
      "Side-by-side comparison of CapCut and DaVinci Resolve covering free 4K exports, watermarks, vertical Shorts vs YouTube workflows, and pricing.",
    intro:
      "CapCut optimizes for speed, trending templates, and vertical social clips across devices, while DaVinci Resolve delivers pro multi-track editing, color grading, and watermark-free 4K desktop exports with no subscription.",
    verdictSummary:
      "Pick CapCut for fast 9:16 social edits on phone or laptop; pick DaVinci Resolve for long-form YouTube, color grading, and permanent watermark-free 4K exports.",
    leftWinsFor:
      "Fast vertical Shorts/Reels, trending templates, mobile-to-desktop sync, and basic laptops.",
    rightWinsFor:
      "Watermark-free 4K 60fps desktop exports, color grading, Fairlight audio, and zero recurring subscription.",
    faqs: [
      {
        question: "Which is better for beginners: CapCut or DaVinci Resolve?",
        answer:
          "CapCut is much faster to learn on day one, especially for vertical clips. DaVinci Resolve takes longer to learn, but rewards creators with permanent watermark-free 4K exports.",
      },
      {
        question: "Does DaVinci Resolve have auto captions like CapCut?",
        answer:
          "DaVinci Resolve includes Auto Subtitles only in the $295 Studio version. CapCut includes built-in auto captions, though many caption features are now gated behind CapCut Pro.",
      },
    ],
  },
  {
    slug: "adobe-premiere-vs-davinci-resolve",
    leftSlug: "adobe-premiere",
    rightSlug: "davinci-resolve",
    seoTitle:
      "Premiere Pro vs DaVinci Resolve Compared | VideoMotif",
    seoDescription:
      "Compare Adobe Premiere Pro and DaVinci Resolve on subscription vs one-time pricing, color grading, After Effects workflow, and free tier limits.",
    intro:
      "Adobe Premiere Pro and DaVinci Resolve are the two dominant cross-platform professional video editors. The biggest split comes down to Creative Cloud ecosystem integration versus Resolve's generous free tier and $295 one-time Studio license.",
    verdictSummary:
      "Choose Premiere Pro if you rely on After Effects, Photoshop, or agency team workflows; choose DaVinci Resolve if you want industry-leading color grading and no monthly subscription.",
    leftWinsFor:
      "Dynamic Link with After Effects/Photoshop, agency collaboration, and built-in text-based editing.",
    rightWinsFor:
      "Free 4K watermark-free editing, $295 one-time Studio license, node-based color grading, and Fairlight audio.",
    faqs: [
      {
        question: "How much cheaper is DaVinci Resolve than Premiere Pro over 3 years?",
        answer:
          "Premiere Pro costs ~$22.99/mo (~$827 over 3 years), whereas DaVinci Resolve Free is $0 and Resolve Studio is a single $295 one-time purchase.",
      },
      {
        question: "Can Premiere Pro projects open in DaVinci Resolve?",
        answer:
          "Yes, via XML or AAF timeline export, though complex Premiere effects and transitions do not translate 1:1 and require manual recreation.",
      },
    ],
  },
  {
    slug: "final-cut-pro-vs-adobe-premiere",
    leftSlug: "final-cut-pro",
    rightSlug: "adobe-premiere",
    seoTitle:
      "Final Cut Pro vs Premiere Pro Compared | VideoMotif",
    seoDescription:
      "Compare Final Cut Pro and Adobe Premiere Pro on Apple Silicon render speed, one-time $299.99 pricing vs subscription, and plugin ecosystems.",
    intro:
      "For Mac creators, Final Cut Pro offers blistering Apple Silicon performance and a one-time $299.99 license, while Adobe Premiere Pro wins on Windows/Mac cross-platform collaboration and Creative Cloud apps.",
    verdictSummary:
      "Solo Mac YouTubers get faster renders and lower lifetime cost with Final Cut Pro; multi-OS teams and After Effects users should stick with Premiere Pro.",
    leftWinsFor:
      "Apple Silicon export speed, Magnetic Timeline speed, and $299.99 one-time Mac App Store license.",
    rightWinsFor:
      "Cross-platform Windows/Mac teams, After Effects Dynamic Link, and broader broadcast studio adoption.",
    faqs: [
      {
        question: "Is Final Cut Pro faster than Premiere Pro on Mac?",
        answer:
          "On Apple Silicon Macs (M1–M4), Final Cut Pro generally leads in ProRes and H.264/HEVC export speed and background rendering efficiency.",
      },
      {
        question: "Does Final Cut Pro require a subscription?",
        answer:
          "On macOS, Final Cut Pro is a $299.99 one-time purchase with a 90-day free trial. Only the iPad version uses a monthly subscription.",
      },
    ],
  },
  {
    slug: "capcut-vs-adobe-premiere",
    leftSlug: "capcut",
    rightSlug: "adobe-premiere",
    seoTitle:
      "CapCut vs Premiere Pro: Speed vs Control | VideoMotif",
    seoDescription:
      "Compare CapCut and Adobe Premiere Pro for YouTube, TikTok, pricing, learning curve, and hardware requirements.",
    intro:
      "CapCut gets social videos published in minutes with templates and presets; Adobe Premiere Pro gives full broadcast-grade timeline control, multi-cam editing, and Creative Cloud depth.",
    verdictSummary:
      "Use CapCut for quick social clips and lightweight laptops; upgrade to Premiere Pro for client work, complex multi-track timelines, and After Effects motion graphics.",
    leftWinsFor:
      "Fast vertical edits, one-click social effects, mobile + web + desktop sync, and low hardware demands.",
    rightWinsFor:
      "Client deliverables, multi-cam, Lumetri color, audio mastering, and After Effects integration.",
    faqs: [
      {
        question: "Can CapCut replace Adobe Premiere Pro?",
        answer:
          "For solo TikTok, Reels, and straightforward YouTube talking-head channels, yes. For agencies, broadcast work, or complex VFX pipelines, Premiere Pro remains far more capable.",
      },
    ],
  },
  {
    slug: "filmora-vs-capcut",
    leftSlug: "filmora",
    rightSlug: "capcut",
    seoTitle:
      "Filmora vs CapCut: Watermarks & Pricing | VideoMotif",
    seoDescription:
      "Compare Wondershare Filmora and CapCut on watermark rules, desktop templates, AI features, and total cost.",
    intro:
      "Both Wondershare Filmora and CapCut target everyday creators who want drag-and-drop effects, transitions, and AI shortcuts without Premiere Pro's complexity.",
    verdictSummary:
      "CapCut is better for free trials and vertical social trends; Filmora offers a more traditional horizontal desktop timeline once you pay to remove its watermark.",
    leftWinsFor:
      "Traditional desktop multi-track layout, built-in stock packs, and perpetual version license option.",
    rightWinsFor:
      "Cross-device mobile/web/desktop workflow, TikTok trends, and exporting without a giant full-screen watermark.",
    faqs: [
      {
        question: "Which has a worse watermark on the free plan: Filmora or CapCut?",
        answer:
          "Filmora places a large banner watermark on every free export. CapCut lets you export free projects cleanly as long as you avoid Pro-tagged assets and features.",
      },
    ],
  },
  {
    slug: "descript-vs-veed",
    leftSlug: "descript",
    rightSlug: "veed",
    seoTitle:
      "Descript vs VEED: AI & Online Editors | VideoMotif",
    seoDescription:
      "Compare Descript and VEED on transcript editing, Studio Sound, auto-subtitles, free watermarks, and podcast workflows.",
    intro:
      "Descript pioneered editing video like a Google Doc with Studio Sound audio cleanup, while VEED focuses on fast browser-based subtitling, social templates, and marketing clips.",
    verdictSummary:
      "Choose Descript for podcasts, interviews, and long talking-head cleanup; choose VEED for quick browser subtitling and social media promos.",
    leftWinsFor:
      "Text-based podcast/interview editing, filler-word deletion, and Studio Sound voice restoration.",
    rightWinsFor:
      "Zero-install browser speed, styled social captions, and quick marketing templates.",
    faqs: [
      {
        question: "Which is better for video podcasts: Descript or VEED?",
        answer:
          "Descript is purpose-built for multi-speaker podcasts with automatic speaker detection, filler-word removal, and Studio Sound.",
      },
    ],
  },
  {
    slug: "imovie-vs-capcut",
    leftSlug: "imovie",
    rightSlug: "capcut",
    seoTitle:
      "iMovie vs CapCut: Free Mac & iPhone Pick | VideoMotif",
    seoDescription:
      "Compare Apple iMovie and CapCut on free 4K export, watermarks, vertical 9:16 Reels, and ease of use.",
    intro:
      "Every Mac and iPhone owner starts with iMovie pre-installed for free, while CapCut dominates vertical social editing. Both are beginner-friendly but built for very different formats.",
    verdictSummary:
      "Pick iMovie for completely free, ad-free 4K horizontal videos on Apple devices; pick CapCut for vertical 9:16 TikToks, auto captions, and trendy effects.",
    leftWinsFor:
      "100% free forever with zero upsells, clean 4K export, and simple horizontal home/school videos.",
    rightWinsFor:
      "Native 9:16 vertical editing, animated captions, templates, and cross-platform Windows/Android support.",
    faqs: [
      {
        question: "Can iMovie edit vertical 9:16 videos like CapCut?",
        answer:
          "iMovie's desktop Mac app is still built around 16:9 horizontal timelines, making vertical TikTok/Shorts editing awkward compared to CapCut.",
      },
    ],
  },
  {
    slug: "kdenlive-vs-shotcut",
    leftSlug: "kdenlive",
    rightSlug: "shotcut",
    seoTitle:
      "Kdenlive vs Shotcut: Open-Source 4K Pick | VideoMotif",
    seoDescription:
      "Compare Kdenlive and Shotcut on proxy editing, hardware performance, UI layout, and 4K watermark-free export.",
    intro:
      "Kdenlive and Shotcut are the two most popular free, open-source, no-watermark desktop video editors for Windows, macOS, and Linux — both powered by the MLT framework.",
    verdictSummary:
      "Choose Kdenlive for longer multi-track YouTube projects with automatic proxy clips; choose Shotcut for fast, lightweight edits on older laptops.",
    leftWinsFor:
      "Automatic proxy clips, richer timeline tools, keyframeable effects, and local Whisper subtitles.",
    rightWinsFor:
      "Lighter install, simpler filter stack, and quick single-timeline trims on modest hardware.",
    faqs: [
      {
        question: "Are both Kdenlive and Shotcut 100% free with no watermark?",
        answer:
          "Yes. Both are GPL open-source editors with zero watermarks, zero accounts, and full 4K export.",
      },
    ],
  },
  {
    slug: "loom-vs-obs-studio",
    leftSlug: "loom",
    rightSlug: "obs-studio",
    seoTitle:
      "Loom vs OBS Studio: Screen Recorders | VideoMotif",
    seoDescription:
      "Compare Loom and OBS Studio for screen recording, time limits, 4K quality, and team sharing.",
    intro:
      "Loom is built for 2-minute async team walkthroughs with instant cloud links; OBS Studio is built for unlimited, lossless 4K local recording and live streaming with multi-track audio.",
    verdictSummary:
      "Use Loom when you need to send a shareable link in 10 seconds; use OBS Studio for YouTube tutorials, long recordings, and zero subscription limits.",
    leftWinsFor:
      "Instant hosted share links, viewer comments, browser trimming, and zero setup.",
    rightWinsFor:
      "Unlimited 4K 60fps local capture, multi-track audio, live streaming, and 100% free forever.",
    faqs: [
      {
        question: "Does OBS Studio have a 5-minute limit like Loom Free?",
        answer:
          "No. OBS Studio records locally for as long as your hard drive has space, completely free.",
      },
    ],
  },
  {
    slug: "camtasia-vs-screen-studio",
    leftSlug: "camtasia",
    rightSlug: "screen-studio",
    seoTitle:
      "Camtasia vs Screen Studio: Demo Recorders | VideoMotif",
    seoDescription:
      "Compare Camtasia and Screen Studio on auto-zoom speed, Windows/Mac support, annotations, and pricing.",
    intro:
      "Camtasia is the longtime Windows + Mac tutorial editor packed with callouts and quizzes, while Screen Studio is the macOS darling that makes SaaS product demos look studio-animated automatically.",
    verdictSummary:
      "Pick Screen Studio on Mac for fast, sleek SaaS launch demos; pick Camtasia if you need Windows support, deep annotations, or long structured courses.",
    leftWinsFor:
      "Windows & macOS support, arrows/blurs/callouts, multi-track course editing, and quizzes.",
    rightWinsFor:
      "Automatic spring-physics click zooms, cursor motion blur, and an affordable $9/mo annual plan on macOS.",
    faqs: [
      {
        question: "Can I run Screen Studio on Windows?",
        answer:
          "No, Screen Studio is macOS-only. Windows creators should use Camtasia or OBS Studio.",
      },
    ],
  },
  {
    slug: "runway-vs-invideo-ai",
    leftSlug: "runway",
    rightSlug: "invideo-ai",
    seoTitle:
      "Runway vs InVideo AI: AI Video Generators | VideoMotif",
    seoDescription:
      "Compare Runway and InVideo AI on generative video quality, full script-to-video automation, credits, and pricing.",
    intro:
      "Runway focuses on cutting-edge generative video shots and VFX tools for filmmakers, whereas InVideo AI builds complete narrated YouTube and marketing videos from a single text prompt.",
    verdictSummary:
      "Pick Runway for custom AI B-roll, visual effects, and creative film shots; pick InVideo AI for turnkey narrated explainers and faceless channels.",
    leftWinsFor:
      "Photoreal generative clips, camera motion controls, Act-One performance capture, and VFX rotoscoping.",
    rightWinsFor:
      "End-to-end script + voiceover + stock footage + captions generated from one prompt.",
    faqs: [
      {
        question: "Which is easier for complete beginners: Runway or InVideo AI?",
        answer:
          "InVideo AI is easier if you want a finished narrated video from a single prompt. Runway is better if you want visual control over individual AI shots.",
      },
    ],
  },
  {
    slug: "opusclip-vs-descript",
    leftSlug: "opusclip",
    rightSlug: "descript",
    seoTitle:
      "OpusClip vs Descript: AI Clips & Podcasts | VideoMotif",
    seoDescription:
      "Compare OpusClip and Descript for turning long YouTube videos and podcasts into captioned Shorts and Reels.",
    intro:
      "OpusClip automates clipping long podcasts into ranked 9:16 Shorts in one click; Descript is a complete text-based video and audio editor for producing both the full episode and its clips.",
    verdictSummary:
      "Use OpusClip when your long video is already finished and you want fast automated Shorts; use Descript when you want to edit the full podcast episode and clips in one app.",
    leftWinsFor:
      "One-click AI hook detection, Virality Scores, active-speaker reframing, and social scheduling.",
    rightWinsFor:
      "Full episode editing by transcript, Studio Sound audio cleanup, and multi-track control.",
    faqs: [
      {
        question: "Can I use Descript and OpusClip together?",
        answer:
          "Yes — many podcasters edit and clean audio for the full episode in Descript, publish to YouTube, then paste the YouTube URL into OpusClip to batch-generate Shorts.",
      },
    ],
  },
];

export function getComparisonPair(slug: string): ComparisonPairData | undefined {
  return COMPARISON_PAIRS.find((c) => c.slug === slug);
}

export interface EditorialGuide {
  slug: string;
  title: string;
  seoTitle?: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  keyFacts: string[];
  recommendedSlugs: string[];
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    slug: "how-to-choose-video-editing-software",
    title: "How to Choose the Best Video Editing Software in 2026",
    seoTitle: "How to Choose Video Editing Software (2026) | VideoMotif",
    excerpt:
      "A practical 5-step decision framework covering hardware limits, watermark traps, subscription math, and matching your editor to your actual format.",
    category: "Buying Guide",
    readTime: "6 min read",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-24",
    keyFacts: [
      "Always verify free export resolution and watermark rules before editing a full project.",
      "8 GB RAM laptops run Clipchamp, Shotcut, and CapCut far smoother than DaVinci Resolve.",
      "One-time licenses (DaVinci Resolve Studio $295, Final Cut Pro $299.99) pay for themselves in ~13 months vs monthly subscriptions.",
      "Match the tool to the format: talking-head podcasts benefit from text-based editors like Descript, while 9:16 Shorts favor CapCut or OpusClip.",
    ],
    recommendedSlugs: ["davinci-resolve", "clipchamp", "capcut", "descript"],
    sections: [
      {
        id: "start-with-format",
        heading: "1. Start With Your Video Format, Not Brand Hype",
        paragraphs: [
          "Most creators pick an editor because a favorite YouTuber uses it, then bounce off a steep interface or hit a paywall at export. Instead, anchor your choice on what you publish 80% of the time.",
          "If you make vertical 9:16 Shorts, Reels, or TikToks, template speed and animated captions matter more than 10-bit color scopes. If you publish 15-minute horizontal YouTube videos, multi-track audio and reliable 4K offline exports matter most.",
        ],
        bullets: [
          "Vertical Shorts & Reels: CapCut, VN Video Editor, OpusClip",
          "Long-form YouTube & Filmmaking: DaVinci Resolve, Final Cut Pro, Premiere Pro",
          "Software Demos & Tutorials: Screen Studio, Camtasia, OBS Studio, Loom",
          "Podcasts & Talking-Head Interviews: Descript, VEED, Kapwing",
        ],
      },
      {
        id: "check-hardware",
        heading: "2. Check Your Computer Specs Honestly",
        paragraphs: [
          "Professional desktop editors like DaVinci Resolve and Adobe Premiere Pro thrive on 16–32 GB RAM and a dedicated GPU (or Apple Silicon). Running them on an 8 GB ultrabook leads to dropped frames and crashes.",
          "If your machine is older or you use a Chromebook, browser-based tools like Clipchamp and Canva or lightweight open-source editors like Shotcut and Kdenlive (with proxy clips enabled) will save you hours of frustration.",
        ],
      },
      {
        id: "watermark-traps",
        heading: "3. Watch Out for 'Free Download' Watermark Traps",
        paragraphs: [
          "Dozens of editors rank for 'free video editor' while stamping a full-screen watermark on every unpaid export. Always check whether the free plan is permanent or a 7-day trial, and whether standard exports stay clean.",
          "Our directory separates truly watermark-free permanent tiers (DaVinci Resolve, Kdenlive, Shotcut, iMovie, OBS Studio, Clipchamp) from conditional or watermarked free plans so you never lose hours of work.",
        ],
      },
      {
        id: "subscription-math",
        heading: "4. Compare 3-Year Total Cost Before Subscribing",
        paragraphs: [
          "A $22.99/month subscription looks modest on day one, but costs over $827 across three years. Meanwhile, Final Cut Pro ($299.99 on Mac) and DaVinci Resolve Studio ($295 cross-platform) are single one-time purchases — and Resolve's free tier covers 90% of YouTube needs for $0.",
        ],
      },
    ],
  },
  {
    slug: "video-editor-watermark-traps-explained",
    title: "Video Editor Watermark Rules & Free-Trial Paywall Traps Explained",
    seoTitle: "Video Editor Watermark & Paywall Traps | VideoMotif",
    excerpt:
      "How to spot hidden export watermarks, conditional Pro-asset paywalls, and expiring trials before you invest hours into a project.",
    category: "Policy Audit",
    readTime: "5 min read",
    publishedAt: "2026-12-12",
    updatedAt: "2026-12-24",
    keyFacts: [
      "Permanent 0-watermark desktop tiers: DaVinci Resolve, Kdenlive, Shotcut, OpenShot, iMovie, Blender, and OBS Studio.",
      "Conditional watermarks (clean unless you use a Pro asset/effect): CapCut, Microsoft Clipchamp, and Canva.",
      "Always watermarked on free or trial exports: Filmora, VEED, Kapwing, InVideo AI, OpusClip, Runway, HeyGen, and Camtasia Trial.",
    ],
    recommendedSlugs: ["davinci-resolve", "kdenlive", "clipchamp", "imovie"],
    sections: [
      {
        id: "clean-4k-desktop",
        heading: "Desktop Editors That Export Clean 4K Forever",
        paragraphs: [
          "If you want zero surprises at export, open-source and hardware-backed desktop editors are unbeatable. DaVinci Resolve exports up to 4K 60fps cleanly without a watermark; Kdenlive, Shotcut, and OpenShot are 100% GPL open-source with zero accounts or upsells; and Apple's iMovie gives Mac and iPhone users clean 4K out of the box.",
        ],
      },
      {
        id: "clean-browser-options",
        heading: "Clean 1080p Browser Options (With One Caveat)",
        paragraphs: [
          "In the browser, Microsoft Clipchamp and Canva stand out because they do not watermark your own footage on free 1080p exports. The only catch is avoiding premium stock clips or Pro templates marked with a crown/diamond icon.",
        ],
      },
      {
        id: "conditional-apps",
        heading: "Understanding Conditional Watermarks (CapCut & Mobile Apps)",
        paragraphs: [
          "Apps like CapCut and VN Video Editor let you export clean videos on free accounts, but CapCut increasingly tags popular captions, filters, and effects as Pro — blocking export unless you remove them or subscribe.",
        ],
      },
    ],
  },
  {
    slug: "one-time-purchase-vs-subscription-video-editors",
    title: "One-Time Purchase vs Subscription Video Editors: 3-Year Cost Breakdown",
    seoTitle: "One-Time vs Subscription Video Editors | VideoMotif",
    excerpt:
      "Tired of monthly Creative Cloud and AI SaaS bills? Here is the exact 3-year math comparing perpetual video editors against monthly subscriptions.",
    category: "Pricing & Value",
    readTime: "5 min read",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-24",
    keyFacts: [
      "DaVinci Resolve Studio ($295 one-time) and Final Cut Pro ($299.99 one-time) beat Adobe Premiere Pro (~$827 over 3 years) by more than $500.",
      "Mobile & iPad creators can buy LumaFusion once ($29.99) instead of paying $10–$20/month forever.",
      "Note: Screen Studio discontinued its one-time license for new buyers and now uses an annual ($9/mo) or monthly ($29/mo) plan.",
    ],
    recommendedSlugs: [
      "davinci-resolve",
      "final-cut-pro",
      "lumafusion",
      "screen-studio",
    ],
    sections: [
      {
        id: "why-subscriptions-add-up",
        heading: "Why Monthly Video Subscriptions Snowball",
        paragraphs: [
          "Creators rarely pay for just one tool. Stacking a desktop NLE ($23/mo), an AI clipper ($29/mo), and a screen recorder ($15/mo) quickly exceeds $800/year — before stock footage or music licenses.",
        ],
      },
      {
        id: "best-one-time-picks",
        heading: "Best One-Time Purchase Video Software Right Now",
        paragraphs: [
          "Thankfully, every major video workflow still has a top-tier non-subscription option:",
        ],
        bullets: [
          "Cross-platform pro editing: DaVinci Resolve Studio ($295 one-time, free upgrades historically)",
          "Mac pro editing: Final Cut Pro ($299.99 one-time on macOS)",
          "iPad & Mobile pro editing: LumaFusion ($29.99 one-time)",
          "Guided consumer editing: Adobe Premiere Elements ($99.99 3-year fixed license)",
        ],
      },
    ],
  },
  {
    slug: "youtube-and-shorts-editing-workflow",
    title: "The Fast 2026 Workflow for YouTube Long-Form + Daily Shorts",
    seoTitle: "YouTube Long-Form + Daily Shorts Workflow | VideoMotif",
    excerpt:
      "How solo creators pair a desktop NLE, screen recorder, and AI clipper to publish weekly YouTube videos and daily Shorts without burning out.",
    category: "Workflow",
    readTime: "6 min read",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-24",
    keyFacts: [
      "Record clean multi-track audio in OBS Studio or Screen Studio so you spend half the time fixing sound.",
      "Use text-based rough cuts (Descript or Premiere Pro) to delete pauses and bad takes 3x faster than scrubbing waveforms.",
      "Repurpose your finished YouTube URL into 9:16 Shorts using OpusClip or CapCut rather than re-editing from scratch.",
    ],
    recommendedSlugs: ["obs-studio", "davinci-resolve", "descript", "opusclip"],
    sections: [
      {
        id: "capture-clean",
        heading: "Step 1: Capture Clean Multi-Track Footage",
        paragraphs: [
          "Great editing starts at capture. If you record tutorials or commentary, use OBS Studio with separate mic and desktop audio tracks, or Screen Studio on Mac for automatic click zooms.",
        ],
      },
      {
        id: "rough-cut-fast",
        heading: "Step 2: Rough Cut by Transcript, Polish on a Timeline",
        paragraphs: [
          "For talking-head videos, cutting filler words and silences in Descript saves hours. Then export your clean cut to DaVinci Resolve, Final Cut Pro, or Premiere Pro for B-roll, color grading, and music.",
        ],
      },
      {
        id: "repurpose-shorts",
        heading: "Step 3: Turn One Long Video Into 5–10 Vertical Shorts",
        paragraphs: [
          "Once your main video is live on YouTube, feed it into OpusClip to identify high-retention hooks with 9:16 reframing and animated captions, or drop key 45-second segments into CapCut for quick styling.",
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((g) => g.slug === slug);
}

export const ALTERNATIVES_HUB_SLUGS = [
  "capcut",
  "adobe-premiere",
  "davinci-resolve",
  "final-cut-pro",
  "descript",
  "filmora",
  "veed",
  "loom",
];

export function getAlternativesForEditor(slug: string): SoftwareEditor[] {
  const editor = getSoftware(slug);
  if (!editor) return [];
  const direct = editor.alternatives
    .map((s) => getSoftware(s))
    .filter((x): x is SoftwareEditor => Boolean(x));

  // Supplement with same-category editors so every alternatives page has at least 5-6 strong options
  const seen = new Set([slug, ...direct.map((d) => d.slug)]);
  const extra = SOFTWARE_LIST.filter(
    (cand) =>
      !seen.has(cand.slug) &&
      cand.categories.some((c) => editor.categories.includes(c)),
  ).slice(0, Math.max(0, 6 - direct.length));

  return [...direct, ...extra];
}

export const CATEGORY_INDEX_GROUPS = [
  {
    title: "Curated Best Picks",
    description: "Editorial shortlists ranked by real export limits and workflow fit.",
    links: [
      { label: "Best Free Editors", href: "/best-free-video-editing-software" },
      { label: "Free · No Watermark", href: "/best-free-video-editing-software#no-watermark" },
      { label: "Best for Beginners", href: "/best-video-editing-software-for-beginners" },
      { label: "Best for YouTube", href: "/best-video-editing-software-for-youtube" },
      { label: "AI Video Editors", href: "/ai-video-editors" },
      { label: "Online / Browser", href: "/online-video-editors" },
    ],
  },
  {
    title: "Workflows & Specialties",
    description: "Explore dedicated category pages by video production workflow.",
    links: [
      { label: "Screen Recorders", href: "/categories/screen-recorders" },
      { label: "AI Video Generators", href: "/categories/ai-video-generators" },
      { label: "Pro Multi-Track NLE", href: "/categories/professional-video-editors" },
      { label: "Open Source Editors", href: "/categories/open-source-video-editors" },
      { label: "Free 4K, No Watermark", href: "/software?free=1&noWatermark=1&res=4k" },
      { label: "All Categories", href: "/categories" },
    ],
  },
  {
    title: "By Platform & OS",
    description: "Filter verified video software that runs natively on your device.",
    links: [
      { label: "Windows PC", href: "/categories/windows-video-editors" },
      { label: "macOS & Apple Silicon", href: "/categories/mac-video-editors" },
      { label: "Mobile & iPad", href: "/categories/mobile-video-editors" },
      { label: "Web / Browser", href: "/online-video-editors" },
      { label: "Linux", href: "/software?platform=Linux" },
      { label: "Multi-Filter Tool Finder", href: "/software" },
    ],
  },
  {
    title: "Compare & Switch",
    description: "Skip surprise paywalls with side-by-side matchups and playbooks.",
    links: [
      { label: "All VS Comparisons", href: "/compare" },
      { label: "CapCut vs DaVinci Resolve", href: "/compare/capcut-vs-davinci-resolve" },
      { label: "Premiere vs DaVinci Resolve", href: "/compare/adobe-premiere-vs-davinci-resolve" },
      { label: "All Alternatives Guides", href: "/alternatives" },
      { label: "Blog & Buying Guides", href: "/blog" },
      { label: "Submit Video Tool", href: "/submit" },
    ],
  },
];
