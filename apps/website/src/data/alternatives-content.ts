import type { SoftwareFaq } from "./software";
import type { ChoiceGuide } from "./choice-guide";
export interface AlternativeScenarioPick {
  goal: string;
  slug: string;
  reason: string;
}

export interface AlternativeGuideContent {
  updatedAt?: string;
  choices?: ChoiceGuide;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  heroIntro: string;
  whyPeopleLeave: { title: string; detail: string }[];
  migrationNote: string;
  scenarioPicks: AlternativeScenarioPick[];
  faqs: SoftwareFaq[];
}

export const ALTERNATIVE_GUIDES: Record<string, AlternativeGuideContent> = {
  capcut: {
    slug: "capcut",
    updatedAt: "2026-12-28",
    choices: {
      heading: "Choose a CapCut alternative for PC",
      options: [
        {
          href: "/software/shotcut",
          label: "Shotcut · Older PC",
          detail:
            "Use Shotcut with proxies for local, watermark-free edits on modest hardware.",
        },
        {
          href: "/software/clipchamp#export-limits",
          label: "Clipchamp · Windows laptop",
          detail:
            "Choose Clipchamp for quick captions and free 1080p exports using your own media.",
        },
        {
          href: "/software/davinci-resolve#pricing",
          label: "DaVinci Resolve · Dedicated GPU",
          detail:
            "Move to Resolve Free for longer timelines and grading. Stick to free effects for a clean export.",
        },
      ],
    },
    seoTitle:
      "Best CapCut Alternative (Free & No Watermark) | VideoMotif",
    seoDescription:
      "Leaving CapCut over Pro paywalls on captions, effects, or regional limits? Compare verified watermark-free desktop, browser, and mobile replacements.",
    heroIntro:
      "Creators rarely leave CapCut because it is hard to use — they leave because auto-captions, filters, and transitions keep moving behind CapCut Pro, or because they need reliable offline 4K desktop projects without regional or cloud surprises.",
    whyPeopleLeave: [
      {
        title: "Pro paywall creep on core features",
        detail:
          "Features that used to be free — including popular auto-caption styles, vocal isolation, and trending transitions — increasingly block export unless you pay for CapCut Pro.",
      },
      {
        title: "Offline & client-project reliability",
        detail:
          "Long 10–30 minute YouTube videos and client deliverables are safer on local project files with predictable 4K 60fps exports than on a cloud-tied social app.",
      },
      {
        title: "Regional access & account friction",
        detail:
          "Availability changes and mandatory account sign-ins push agencies and solo YouTubers toward local open-source or perpetual-license editors.",
      },
    ],
    migrationNote:
      "You cannot open CapCut project drafts directly in DaVinci Resolve, Kdenlive, or Premiere Pro. Finish and export active timelines in CapCut first, then start your next video in the new editor — you will trade away TikTok trending templates in exchange for predictable, watermark-free exports.",
    scenarioPicks: [
      {
        goal: "Free 4K desktop editing with zero subscription",
        slug: "davinci-resolve",
        reason:
          "Exports clean 4K 60fps with pro color grading and Fairlight audio for $0 forever, provided your computer has 16 GB RAM.",
      },
      {
        goal: "Fast browser editing on any laptop or Chromebook",
        slug: "clipchamp",
        reason:
          "Runs directly in Chrome or Edge and exports clean 1080p MP4s without a watermark when using your own footage and free assets.",
      },
      {
        goal: "Closest mobile-first replacement on iPhone & Android",
        slug: "vn-video-editor",
        reason:
          "Keeps a snappy multi-track mobile timeline and lets you export clean 1080p/4K videos without forcing a mandatory watermark.",
      },
    ],
    faqs: [
      {
        question: "How do I move a CapCut edit to another PC editor?",
        answer:
          "Keep the original clips, music and captions. Export a reference video to match timing and rebuild a short sequence first. A finished MP4 will not preserve separate timeline layers.",
      },
      {
        question:
          "What is the best free CapCut alternative for PC with no watermark?",
        answer:
          "On Windows, Resolve 21.2.2 needs at least 16 GB of RAM. For an 8 GB Windows laptop, try Shotcut with scaled previews or Kdenlive with proxies.",
      },
      {
        question: "Which CapCut alternative still has free auto-captions?",
        answer:
          "Microsoft Clipchamp includes free auto-captions on its 1080p tier, and Kdenlive supports completely offline local Whisper transcription at $0 with no monthly minute caps.",
      },
      {
        question: "What is the best CapCut alternative on iPhone and Android?",
        answer:
          "Try VN for a free mobile timeline. On iPad, you can buy the LumaFusion base editor once and skip the optional Creator Pass.",
      },
    ],
  },

  "adobe-premiere": {
    slug: "adobe-premiere",
    updatedAt: "2026-12-28",
    choices: {
      heading: "Which free alternative to Premiere Pro fits your project?",
      options: [
        {
          href: "/software/davinci-resolve#pricing",
          label: "DaVinci Resolve · Free color and audio tools",
          detail:
            "Try Resolve Free with a sample sequence before paying for Studio features.",
        },
        {
          href: "/software/kdenlive",
          label: "Kdenlive · Open-source editing",
          detail:
            "Choose Kdenlive for a local multi-track timeline with no license fee.",
        },
        {
          href: "/software/final-cut-pro#pricing",
          label: "Final Cut Pro · Mac purchase option",
          detail:
            "Final Cut Pro offers a paid standalone Mac license. Include the upfront cost when comparing it with free editors.",
        },
      ],
    },
    seoTitle:
      "Best Premiere Pro Alternative (No Subscription) | VideoMotif",
    seoDescription:
      "Tired of paying $22.99/month for Creative Cloud? Compare the best Premiere Pro alternatives including DaVinci Resolve, Final Cut Pro, and Kdenlive.",
    heroIntro:
      "Adobe Premiere Pro remains an industry workhorse, but three years of single-app Creative Cloud billing costs over $827 — and you lose access the day you cancel. Today's top desktop alternatives match or beat Premiere on color, speed, and stability without a monthly rent check.",
    whyPeopleLeave: [
      {
        title: "$827+ over 3 years with subscription lock-in",
        detail:
          "Annual-billed monthly plans carry early cancellation fees and stop opening your projects once your Creative Cloud subscription lapses.",
      },
      {
        title: "Stability & codec friction on mixed footage",
        detail:
          "Variable frame rate screen recordings and long multi-cam timelines can trigger sluggish playback or cache bloat compared to Resolve or Apple Silicon Final Cut Pro.",
      },
      {
        title: "Color grading & audio require extra round-tripping",
        detail:
          "Unlike DaVinci Resolve's unified Cut, Edit, Fusion, Color, and Fairlight pages, Premiere pushes motion graphics and audio cleanup into separate Adobe apps.",
      },
    ],
    migrationNote:
      "Premiere Pro can export FCP XML and AAF timelines that DaVinci Resolve and Final Cut Pro import cleanly for cuts and basic audio tracks. Expect to rebuild Lumetri looks, Mogrt templates, and After Effects Dynamic Links manually when migrating active client work.",
    scenarioPicks: [
      {
        goal: "Closest cross-platform pro NLE (Windows, Mac & Linux)",
        slug: "davinci-resolve",
        reason:
          "Matches Premiere's pro multi-track depth with a free 4K tier or a $295 one-time Studio license — plus industry-leading color grading built in.",
      },
      {
        goal: "Fastest Apple Silicon Mac editing with one-time pricing",
        slug: "final-cut-pro",
        reason:
          "Buy Final Cut Pro for Mac outright or get Mac and iPad access with Apple Creator Studio. Its 30-day trial applies to the subscription.",
      },
      {
        goal: "100% open-source offline desktop editor",
        slug: "kdenlive",
        reason:
          "Zero accounts, zero telemetry, automatic proxy clips, and clean 4K exports on Windows, macOS, and Linux.",
      },
    ],
    faqs: [
      {
        question: "Can a free Premiere Pro alternative handle a client handoff?",
        answer:
          "Ask what the client needs. A finished video can be delivered from many editors. If the client requires an editable Premiere project, test that handoff before switching.",
      },
      {
        question:
          "Can I open my existing Premiere Pro timelines in DaVinci Resolve?",
        answer:
          "Yes. Export your sequence from Premiere Pro as Final Cut Pro XML and import it into DaVinci Resolve. Basic cuts, transitions, and audio levels transfer well, while Adobe-specific effects and Mogrt titles must be recreated.",
      },
      {
        question:
          "How much money do I save switching from Premiere Pro to DaVinci Resolve Studio or Final Cut Pro?",
        answer:
          "At ~$22.99/month, Premiere Pro costs roughly $827 over 3 years. DaVinci Resolve Free costs $0, Resolve Studio is $295 one-time, and Final Cut Pro on Mac is $299.99 one-time — saving over $525 in 3 years.",
      },
      {
        question: "What if I rely heavily on Premiere Pro's text-based editing?",
        answer:
          "Descript offers even faster transcript-based editing with filler-word removal and Studio Sound, while DaVinci Resolve Studio ($295 one-time) also includes text-based timeline editing.",
      },
    ],
  },

  "davinci-resolve": {
    slug: "davinci-resolve",
    updatedAt: "2026-12-28",
    seoTitle:
      "Best DaVinci Resolve Alternatives (Lighter PC) | VideoMotif",
    seoDescription:
      "DaVinci Resolve lagging on 8 GB RAM or feeling too complex for quick edits? Compare lighter desktop, Mac, browser, and AI alternatives.",
    heroIntro:
      "Check your operating system and footage first. An 8 GB Apple silicon Mac can meet the memory minimum for basic editing in Resolve 21.2.2. An 8 GB Windows laptop falls below it.",
    whyPeopleLeave: [
      {
        title: "Heavy GPU and RAM requirements",
        detail:
          "Resolve 21.2.2 requires 16 GB of RAM on Windows and 32 GB on Linux. For Fusion, allow 16 GB on Apple silicon and 32 GB on Windows.",
      },
      {
        title: "Overkill for quick social clips & templates",
        detail:
          "Simple tasks like animated social captions, quick vertical reframing, or one-click transitions take far more manual setup than in CapCut or Clipchamp.",
      },
      {
        title: "AI transcription & noise reduction require $295 Studio",
        detail:
          "Voice Isolation, Magic Mask, and Auto Subtitles are locked to the paid Studio version, pushing speech-heavy creators toward Descript or Kdenlive.",
      },
    ],
    migrationNote:
      "DaVinci Resolve exports standard XML/AAF timelines if you move to Premiere Pro or Final Cut Pro. If you are stepping down to a lighter editor like CapCut, Clipchamp, or Shotcut, export finished mezzanine clips (ProRes or high-bitrate MP4) instead of trying to convert project files.",
    scenarioPicks: [
      {
        goal: "Free desktop editor with proxy controls",
        slug: "kdenlive",
        reason:
          "Try editing with smaller proxy clips in Kdenlive. Test an export using the originals to check the finished image.",
      },
      {
        goal: "Fastest Mac-native pro editor without node complexity",
        slug: "final-cut-pro",
        reason:
          "Optimized for Apple Silicon with effortless background rendering and a faster Magnetic Timeline for YouTube creators.",
      },
      {
        goal: "Zero-install browser editor for quick 1080p cuts",
        slug: "clipchamp",
        reason:
          "Opens instantly in Chrome or Edge with free templates, auto-captions, and watermark-free 1080p MP4 exports.",
      },
    ],
    faqs: [
      {
        question:
          "What is the best free DaVinci Resolve alternative for a low-end PC?",
        answer:
          "Shotcut and Kdenlive (with Proxy Clips turned on) are dramatically lighter than DaVinci Resolve while still exporting clean 4K video with zero watermarks.",
      },
      {
        question: "Which DaVinci Resolve alternative is easiest for beginners?",
        answer:
          "Apple iMovie (Mac/iPhone) and Microsoft Clipchamp (Windows/Web) have the shortest learning curve with zero watermarks on standard exports.",
      },
      {
        question:
          "Is there a free alternative that includes auto-subtitles without paying $295?",
        answer:
          "Yes. Kdenlive runs local Whisper speech-to-text subtitles for free offline, and Microsoft Clipchamp includes free auto-captions on its 1080p plan.",
      },
    ],
  },

  "final-cut-pro": {
    slug: "final-cut-pro",
    updatedAt: "2026-12-28",
    choices: {
      heading: "Choosing a Final Cut Pro alternative for Windows",
      options: [
        {
          href: "/software/davinci-resolve",
          label: "DaVinci Resolve · Color-intensive work",
          detail:
            "Use Resolve to combine editing, grading and audio mixing in one Windows project.",
        },
        {
          href: "/software/adobe-premiere",
          label: "Premiere Pro · Shared production",
          detail:
            "Choose Premiere Pro if collaborators need to exchange editable Premiere sequences.",
        },
        {
          href: "/software/clipchamp",
          label: "Clipchamp · Simple Windows edits",
          detail:
            "Try Clipchamp for short 1080p videos when you only need basic cuts and titles.",
        },
      ],
    },
    seoTitle:
      "Best Final Cut Pro Alternative (Mac & Win) | VideoMotif",
    seoDescription:
      "Need Windows compatibility, deeper color grading, or a free Mac editor? Compare the best Final Cut Pro alternatives side by side.",
    heroIntro:
      "You can buy Final Cut Pro for Mac outright or subscribe to Apple Creator Studio for Mac and iPad. If a colleague needs to edit the same timeline on Windows, compare these alternatives before moving your library.",
    whyPeopleLeave: [
      {
        title: "Strict macOS / iPadOS lock-in",
        detail:
          "A Windows teammate cannot open a Final Cut Pro library directly. Send the source media, an XML export and a reference video for comparison.",
      },
      {
        title: "Magnetic Timeline friction for traditional NLE users",
        detail:
          "Editors trained on track-based timelines (Premiere, Avid, Resolve) often prefer explicit track locking and dedicated audio buses over connected clips.",
      },
      {
        title: "Caption style and delivery requirements",
        detail:
          "Final Cut Pro for Mac can generate captions from speech on supported Macs. Test a short sample in the required language and style before buying a plug-in or changing editors.",
      },
    ],
    migrationNote:
      "Export an XML file from Final Cut Pro for Mac. Check the XML version supported by the receiving editor, then compare a short sequence against your reference video before moving the whole project.",
    scenarioPicks: [
      {
        goal: "Best cross-platform replacement with no subscription",
        slug: "davinci-resolve",
        reason:
          "Choose Resolve for teams working across Mac, Windows and Linux. Test a representative sequence in the free edition before buying Studio.",
      },
      {
        goal: "Best choice for agency teams & After Effects workflows",
        slug: "adobe-premiere",
        reason:
          "Universal cross-platform standard with Dynamic Link to After Effects, Photoshop, and Frame.io review integration.",
      },
      {
        goal: "Best free Apple-native option for simpler projects",
        slug: "imovie",
        reason:
          "Download iMovie free from the Mac App Store on a compatible Mac for simple cuts and 4K exports with supported footage.",
      },
    ],
    faqs: [
      {
        question: "What should I copy before leaving Final Cut Pro for Windows?",
        answer:
          "Collect original media and a reference export on the Mac. Save separate dialogue and music tracks when possible. Check fonts and plug-ins on Windows before rebuilding titles.",
      },
      {
        question: "What is the closest Final Cut Pro alternative for Windows?",
        answer:
          "DaVinci Resolve is the closest Windows equivalent in both pro power and pricing (free 4K version or $295 one-time Studio license). For subscription agency workflows, Adobe Premiere Pro is the main alternative.",
      },
      {
        question:
          "Can I transfer Final Cut Pro libraries to DaVinci Resolve?",
        answer:
          "Use FCPXML to exchange a timeline. Keep the original library and media, then check cuts, speed changes, effects and audio against a reference export in Resolve.",
      },
      {
        question:
          "What is the best Final Cut Pro alternative on iPad without a monthly fee?",
        answer:
          "Try the free version of DaVinci Resolve for iPad or buy the LumaFusion base app once. If you already subscribe to Apple Creator Studio, Final Cut Pro for iPad is included. The standalone Mac purchase covers only the Mac app.",
      },
    ],
  },

  descript: {
    slug: "descript",
    seoTitle:
      "Best Descript Alternatives (AI & Transcript) | VideoMotif",
    seoDescription:
      "Hitting Descript's monthly transcription caps or sluggish multi-track timelines? Compare the best Descript alternatives for podcasts, YouTube, and Shorts.",
    heroIntro:
      "Descript revolutionized editing talking-head videos and podcasts like a Word doc, but its cloud-heavy timeline can feel sluggish on long 4K B-roll edits, and free/starter tiers cap monthly transcription hours and watermark exports.",
    whyPeopleLeave: [
      {
        title: "Monthly transcription hour & AI credit limits",
        detail:
          "Prolific podcasters and agencies burn through monthly transcription allotments quickly and end up paying for higher per-seat tiers.",
      },
      {
        title: "Sluggishness on heavy visual & 4K B-roll timelines",
        detail:
          "Descript shines on spoken dialogue, but complex multi-layer B-roll, color grading, and keyframe animations feel far smoother in a native NLE.",
      },
      {
        title: "Free tier limits exports to 720p with watermark",
        detail:
          "Creators who only need occasional clean 1080p/4K cuts do not want a recurring SaaS bill just to remove a watermark.",
      },
    ],
    migrationNote:
      "Descript exports timeline XML/EDL files to Premiere Pro, Final Cut Pro, and DaVinci Resolve — so you can even keep a hybrid workflow (rough-cut dialogue in Descript or Premiere, finish B-roll and color in Resolve).",
    scenarioPicks: [
      {
        goal: "Fastest automated podcast-to-Shorts clipping",
        slug: "opusclip",
        reason:
          "Paste a finished YouTube or podcast video and let AI detect hooks, reframe speakers to 9:16, and style animated captions automatically.",
      },
      {
        goal: "Browser-first social subtitles & team promos",
        slug: "veed",
        reason:
          "Runs completely in the browser with snappy subtitle styling, brand kits, and quick social templates.",
      },
      {
        goal: "True 4K multi-track editing with no monthly bill",
        slug: "davinci-resolve",
        reason:
          "Resolve Free gives unlimited local 4K exports with zero watermark; Resolve Studio ($295 one-time) adds offline text-based editing and Voice Isolation.",
      },
    ],
    faqs: [
      {
        question: "Is there a free Descript alternative with no watermark?",
        answer:
          "For offline multi-track editing plus free local Whisper subtitles, Kdenlive is 100% free with no watermark. For browser editing with free 1080p captions, try Microsoft Clipchamp.",
      },
      {
        question: "Which Descript alternative is best for turning podcasts into Shorts?",
        answer:
          "OpusClip is purpose-built for turning 1-hour podcasts into ranked 9:16 vertical Shorts with active-speaker tracking and animated captions.",
      },
      {
        question:
          "Does Adobe Premiere Pro have text-based editing like Descript?",
        answer:
          "Yes. Premiere Pro includes built-in local speech-to-text transcription and text-based timeline editing with no per-hour transcription caps.",
      },
    ],
  },

  filmora: {
    slug: "filmora",
    seoTitle:
      "Best Filmora Alternatives (No Watermark) | VideoMotif",
    seoDescription:
      "Surprised by Filmora's full-screen export watermark or Creative Assets add-on pricing? Compare cleaner free and one-time video editor alternatives.",
    heroIntro:
      "Many beginners download Wondershare Filmora expecting a free editor, only to finish a full edit and hit a massive banner watermark across the exported video. Even paid buyers often get frustrated by separate Creative Assets subscriptions and version-locked perpetual upgrades.",
    whyPeopleLeave: [
      {
        title: "Full-screen watermark on every free export",
        detail:
          "Unlike DaVinci Resolve, Kdenlive, iMovie, or Clipchamp, Filmora does not allow a single clean export without paying.",
      },
      {
        title: "Confusing Creative Assets & AI credit upsells",
        detail:
          "Effects packs, stock media, and AI credits are frequently billed separately from the base Filmora license, raising the real annual cost.",
      },
      {
        title: "Outgrowing template-based editing",
        detail:
          "Creators scaling up to serious YouTube channels quickly want deeper audio mixing, pro color grading, and predictable licensing.",
      },
    ],
    migrationNote:
      "Filmora project files (.wfp) are proprietary and cannot be opened in other editors. If you already finished an edit on Filmora's free tier, you will either need to rebuild the cut in a watermark-free editor using your original raw clips or subscribe for one month to export cleanly.",
    scenarioPicks: [
      {
        goal: "Best permanent free 4K editor with zero watermark",
        slug: "davinci-resolve",
        reason:
          "Exports clean 4K 60fps forever with no banner watermark and dramatically stronger color and audio tools.",
      },
      {
        goal: "Easiest watermark-free beginner alternative on Windows/Web",
        slug: "clipchamp",
        reason:
          "Friendly drag-and-drop timeline, stock templates, and clean 1080p exports using your own media and free assets.",
      },
      {
        goal: "Best lightweight offline open-source replacement",
        slug: "kdenlive",
        reason:
          "100% free on Windows, Mac, and Linux with zero add-on upsells, zero watermarks, and 4K export.",
      },
    ],
    faqs: [
      {
        question: "Which Filmora alternative is actually free with no watermark?",
        answer:
          "DaVinci Resolve (4K), Kdenlive (4K), Shotcut (4K), Apple iMovie (4K on Mac/iPhone), and Microsoft Clipchamp (1080p) all export clean videos with zero watermark.",
      },
      {
        question: "Is CapCut better than Filmora?",
        answer:
          "CapCut is faster for vertical social clips and lets you export free projects cleanly as long as you avoid Pro-tagged assets, whereas Filmora watermarks every unpaid export.",
      },
      {
        question:
          "What is the best paid one-time alternative to Filmora with no asset upsells?",
        answer:
          "Final Cut Pro ($299.99 on Mac) and DaVinci Resolve Studio ($295 cross-platform) are genuine pro one-time licenses without constant Creative Assets add-on popups.",
      },
    ],
  },

  veed: {
    slug: "veed",
    updatedAt: "2026-12-31",
    seoTitle:
      "Best VEED Alternatives (Free, No Watermark) | VideoMotif",
    seoDescription:
      "Hit VEED's 720p watermark wall or slow browser uploads? Compare the best free and paid VEED alternatives for online subtitling and video editing.",
    heroIntro:
      "VEED makes browser-based subtitling and social edits fast to start, but its free plan caps exports at 720p with a VEED watermark, and uploading multi-gigabyte 4K camera footage to the cloud slows down longer YouTube workflows.",
    whyPeopleLeave: [
      {
        title: "Free tier locks exports to 720p with watermark",
        detail:
          "Anyone publishing clean 1080p or 4K YouTube videos must pay monthly right away just to remove the VEED logo.",
      },
      {
        title: "Cloud upload & render bottlenecks on long videos",
        detail:
          "Browser-only editors depend on upload bandwidth; editing 20-minute 4K files locally on desktop is dramatically faster.",
      },
      {
        title: "Recurring per-seat SaaS pricing adds up",
        detail:
          "If you mostly need clean cuts, captions, and resizing, free browser tools like Clipchamp or desktop editors save hundreds per year.",
      },
    ],
    migrationNote:
      "Keep your original clips. If you have Pro or Enterprise, download the SRT before your plan ends and test it in an editor that accepts timed captions. A video with captions burned in has no editable subtitle track.",
    scenarioPicks: [
      {
        goal: "Best free browser alternative with clean 1080p exports",
        slug: "clipchamp",
        reason:
          "Runs right in Chrome or Edge with free auto-captions and watermark-free 1080p MP4 exports on your own footage.",
      },
      {
        goal: "Closest collaborative online studio for social teams",
        slug: "kapwing",
        reason:
          "Real-time team workspaces, Smart Cut silence removal, and multi-aspect resizing built specifically for marketing teams.",
      },
      {
        goal: "Best upgrade for talking-head podcasts & audio cleanup",
        slug: "descript",
        reason:
          "Edit video by deleting text in the transcript and clean noisy room audio with Studio Sound.",
      },
    ],
    faqs: [
      {
        question: "What is the best free VEED alternative with no watermark?",
        answer:
          "In the browser, Microsoft Clipchamp and Canva both export 1080p MP4s without a watermark when using your own media and free assets. On desktop, DaVinci Resolve and Kdenlive export clean 4K for free.",
      },
      {
        question: "VEED vs Kapwing: which online editor is better?",
        answer:
          "Both watermark their free tiers at 720p. Kapwing excels at real-time team collaboration and social meme/resizing workflows, while VEED leans harder into AI avatars and quick subtitle templates.",
      },
      {
        question: "Can I keep my VEED subtitles when switching editors?",
        answer:
          "VEED allows subtitle file downloads on Pro and Enterprise. On either plan, save an SRT and check its timing against the original video. On Free or Creator, keep the original transcript or plan to regenerate the captions.",
        link: { href: "https://support.veed.io/en/articles/11172739-how-to-add-subtitles-to-your-video-automatically", label: "VEED subtitle download requirements" },
      },
    ],
  },

  loom: {
    slug: "loom",
    updatedAt: "2026-12-28",
    seoTitle:
      "Best Loom Alternatives (No 5-Min Limit) | VideoMotif",
    seoDescription:
      "Compare Loom alternatives for longer screen recordings, local video storage and tutorial editing. See how Starter counts archived videos.",
    heroIntro:
      "Loom Starter suits short walkthroughs. Each screen recording can run up to five minutes, and each person can keep up to 25 videos, including archived ones. Screenshots do not use video slots.",
    whyPeopleLeave: [
      {
        title: "Five minutes per screen recording on Starter",
        detail:
          "For longer tutorials, choose a local recorder or a plan that allows longer screen recordings. Archiving old videos does not restore a recording slot.",
      },
      {
        title: "Basic visual polish for marketing & launch videos",
        detail:
          "Loom does not add automatic smooth click-zooms, cursor motion blur, or multi-track timeline callouts needed for SaaS product launches.",
      },
      {
        title: "Recurring costs for growing teams",
        detail:
          "Compare the cost of paid seats with the cost of storing and sharing recordings through services your team already uses.",
      },
    ],
    migrationNote:
      "You can download existing Loom recordings as MP4 files before downgrading your workspace. For async sharing without Loom, pair local recording (OBS Studio or Screen Studio) with unlisted YouTube links, Google Drive, or Screen Studio's built-in share links.",
    scenarioPicks: [
      {
        goal: "Unlimited free 4K local screen recording with zero limits",
        slug: "obs-studio",
        reason:
          "100% free open-source desktop recorder with multi-track mic/system audio, 4K 60fps capture, and zero time limits.",
      },
      {
        goal: "Studio-grade auto-zoom SaaS demos on macOS",
        slug: "screen-studio",
        reason:
          "Automatically zooms on clicks, smooths cursor motion, and starts at $9/month billed annually with shareable links included.",
      },
      {
        goal: "Full Windows + Mac tutorial editor with annotations & callouts",
        slug: "camtasia",
        reason:
          "Combines screen recording with cursor effects, arrows, blur regions, and multi-track course editing.",
      },
    ],
    faqs: [
      {
        question: "What is the best free Loom alternative with no 5-minute limit?",
        answer:
          "OBS Studio has zero time limits, zero watermarks, and records up to 4K 60fps locally for free on Windows, macOS, and Linux.",
      },
      {
        question: "What is the best Loom alternative for SaaS product demos?",
        answer:
          "On macOS, Screen Studio creates dramatically better-looking product demos automatically with click-triggered zooms and cursor smoothing. On Windows, Camtasia is the top tutorial suite.",
      },
      {
        question:
          "Can I still trim screen recordings by transcript like Loom AI?",
        answer:
          "Yes — Descript includes a built-in screen recorder and lets you delete mistakes, pauses, and filler words directly from the text transcript.",
      },
    ],
  },
};

export function getAlternativeGuide(
  slug: string,
): AlternativeGuideContent | undefined {
  return ALTERNATIVE_GUIDES[slug];
}
