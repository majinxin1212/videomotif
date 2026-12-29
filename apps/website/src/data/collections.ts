import type { SoftwareFaq } from "./software";
import type { ChoiceGuide } from "./choice-guide";
export interface PickRecommendation {
  slug: string;
  badge: string;
  summary: string;
  skipIf: string;
}

export interface CollectionPageData {
  updatedAt?: string;
  choices?: ChoiceGuide;
  path: string;
  navLabel: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  decisionQuestion: string;
  shortlistLabel?: string;
  exportTest?: {
    heading: string;
    result: string;
    scope: string;
    href: string;
    label: string;
  };
  picks: PickRecommendation[];
  notRecommendedNote: {
    links?: { href: string; label: string }[];
    title: string;
    body: string;
  };
  extraSection?: {
    id: string;
    heading: string;
    intro: string;
    slugs: string[];
  };
  faqs: SoftwareFaq[];
}

export const BEST_PICK_COLLECTIONS: Record<string, CollectionPageData> = {
  "best-free-video-editing-software": {
    path: "/best-free-video-editing-software",
    updatedAt: "2026-12-28",
    navLabel: "Best Free Editors",
    seoTitle:
      "Best Free Video Editing Software (No Watermark) | VideoMotif",
    seoDescription:
      "Compare truly free video editing software by max export resolution, watermark conditions, and account requirements. Free trials are excluded.",
    h1: "Best Free Video Editing Software",
    intro:
      "Many editors advertise a 'free download' that locks exports behind a watermark or 7-day trial. Every pick below lets you export finished videos indefinitely on a permanent free tier, with exact resolution and watermark rules clearly documented.",
    decisionQuestion:
      "Can you finish and export your video for free indefinitely — without surprise watermarks or expiring trials?",
    picks: [
      {
        slug: "davinci-resolve",
        badge: "Best overall free (4K, no watermark)",
        summary:
          "Exports up to 4K 60fps with zero watermark, full multi-track editing, color grading, and Fairlight audio — no subscription required.",
        skipIf:
          "Your Windows PC has only 8 GB of RAM, or you prefer browser templates. On Apple silicon, 8 GB meets the basic memory minimum for Resolve 21.2.2, but Fusion needs 16 GB.",
      },
      {
        slug: "clipchamp",
        badge: "Best free browser & beginner option (1080p)",
        summary:
          "Runs in Chrome, Edge, or Windows with unlimited 1080p watermark-free exports when using your own footage and free assets.",
        skipIf:
          "You need free 4K export or refuse to sign in with a Microsoft account.",
      },
      {
        slug: "kdenlive",
        badge: "Best free open-source for longer edits (4K)",
        summary:
          "100% open source on Windows, macOS, and Linux with automatic proxy editing, 4K export, and zero accounts or paywalls.",
        skipIf:
          "You prefer modern template-driven workflows or need mobile apps.",
      },
      {
        slug: "imovie",
        badge: "Best free for Mac & iPhone beginners (4K)",
        summary:
          "Free to download on compatible Macs, iPhones and iPads. Trim clips and export in 4K with supported footage.",
        skipIf:
          "You use Windows/Android or primarily edit vertical 9:16 short-form videos.",
      },
      {
        slug: "shotcut",
        badge: "Best lightweight offline free editor (4K)",
        summary:
          "Open-source, no-signup desktop editor for quick cuts, filters, and clean 4K MP4 exports on modest hardware.",
        skipIf:
          "You want built-in animated caption presets or polished motion templates.",
      },
    ],
    notRecommendedNote: {
      title: "Which free downloads have export restrictions?",
      links: [
        { href: "/software/vsdc#export-limits", label: "VSDC personal and school projects" },
        { href: "/software/lightworks#pricing", label: "Lightworks HD and 4K plans" },
        { href: "/software/capcut#export-limits", label: "CapCut watermark rules" },
        { href: "/software/kapwing#export-limits", label: "Kapwing free limits" },
        { href: "/software/filmora#pricing", label: "Filmora license options" },
        { href: "/software/final-cut-pro#pricing", label: "Final Cut Pro pricing" },
      ],
      body: "A trial of Premiere Pro or Final Cut Pro expires. Free exports from Filmora, Kapwing and VEED carry a watermark. CapCut’s export rules depend on the template and effects you choose.",
    },
    extraSection: {
      id: "no-watermark",
      heading: "Best Free Video Editing Software With No Watermark",
      intro:
        "For simple desktop cuts, start with OpenShot. Choose DaVinci Resolve for color work or Kdenlive for longer projects. In a browser, Clipchamp exports at 1080p when you use your own footage and free assets.",
      slugs: ["davinci-resolve", "kdenlive", "shotcut", "imovie", "clipchamp", "openshot"],
    },
    faqs: [
      {
        question: "Which free video editor exports 4K with no watermark?",
        answer:
          "OpenShot, Shotcut and Kdenlive support watermark-free 4K exports without an account. DaVinci Resolve also supports free 4K exports with standard effects. On Apple devices, iMovie is a simple option for 4K footage.",
      },
      {
        question: "Can I export without a watermark in CapCut, Filmora or Kapwing?",
        answer:
          "CapCut can export a standard project cleanly with free assets. Filmora and Kapwing add watermarks to free exports. Try exporting a short sample with your chosen effects before editing the full video.",
        link: {
          href: "/blog/video-editor-watermark-traps-explained#clean-4k-desktop",
          label: "Check where an export watermark comes from",
        },
      },
      {
        question: "What is the best free video editor for low-end PCs?",
        answer:
          "Try OpenShot for free video editing without a watermark on a low-end laptop. Test a minute of your own footage with titles and check audio sync. If playback stutters, try Kdenlive with smaller proxy clips and keep the originals connected for the final render.",
        link: {
          href: "/categories/windows-video-editors",
          label: "Compare Windows editors and proxy settings",
        },
      },
    ],
  },
  "best-video-editing-software-for-beginners": {
    path: "/best-video-editing-software-for-beginners",
    updatedAt: "2026-12-29",
    navLabel: "For Beginners",
    seoTitle: "Best Video Editing Software for Beginners | VideoMotif",
    seoDescription:
      "Compare beginner-friendly video editors by setup friction, first-project learning curve, free export limits, and device support.",
    h1: "Best Video Editing Software for Beginners",
    intro:
      "Your first video editor shouldn't require a week of tutorials just to cut out mistakes, drop in a title, and export a clean MP4. These picks minimize setup friction while telling you upfront where each free plan stops.",
    decisionQuestion:
      "How quickly can you trim mistakes, add a title, and export a clean video on your first try?",
    picks: [
      {
        slug: "clipchamp",
        badge: "Best overall for Windows & browser beginners",
        summary:
          "Open in Chrome, Edge, or Windows 11, drag clips onto a clean timeline, add titles or auto captions, and export in 1080p for free.",
        skipIf: "You need 4K free exports or prefer working completely offline.",
      },
      {
        slug: "imovie",
        badge: "Best for Mac, iPhone & iPad beginners",
        summary:
          "Download iMovie free on a compatible Mac, iPhone or iPad. Start by trimming a clip, then choose 4K export if your device and footage support it.",
        skipIf: "You edit vertical 9:16 TikToks/Shorts or use a Windows PC.",
      },
      {
        slug: "capcut",
        badge: "Best for short-form social beginners",
        summary:
          "Built-in 9:16 presets, auto captions, and trendy transitions make vertical videos fast on mobile, web, and desktop.",
        skipIf:
          "You want to avoid Pro-tagged asset prompts when it is time to export.",
      },
      {
        slug: "canva",
        badge: "Best for slides, intros & branded clips",
        summary:
          "If you already know Canva for graphics, its scene-based video timeline lets you assemble short clips and export 1080p MP4s in minutes.",
        skipIf: "You are editing a 15-minute multi-track YouTube vlog.",
      },
      {
        slug: "filmora",
        badge: "Best paid beginner desktop timeline",
        summary:
          "Offers a traditional multi-track timeline with approachable presets if you are willing to pay for a license to remove the watermark.",
        skipIf: "You need a free watermark-free export.",
      },
    ],
    notRecommendedNote: {
      title: "When to skip pro tools on day one",
      links: [
        { href: "/blog/how-to-choose-video-editing-software", label: "Choose an editor by device and budget" },
        { href: "/software/premiere-elements#pricing", label: "Check the Premiere Elements three-year license" },
      ],
      body: "DaVinci Resolve and Adobe Premiere Pro are powerful, but their dense panels and hardware requirements can slow down your first few edits. Start with Clipchamp, iMovie, or Shotcut until you actually outgrow two-track timelines.",
    },
    faqs: [
      {
        question: "How can students avoid using up their free publishing time?",
        answer:
          "Review drafts inside the editor first. On WeVideo personal Free, publishing a two-minute draft leaves three minutes for the final cut that month.",
        link: { href: "/software/wevideo#pricing", label: "Check personal WeVideo plans" },
      },
      {
        question: "Why does a title still show a watermark after I buy an editor?",
        answer:
          "Some effects have their own licenses. In Movavi, try a copy with the template removed before buying another editor license.",
        link: { href: "/software/movavi-video-editor#export-limits", label: "Check Movavi trial and template watermarks" },
      },
      {
        question: "What is the easiest free video editor with no watermark?",
        answer:
          "iMovie is the easiest option on Mac and iPhone. On Windows or in a browser, Microsoft Clipchamp offers the smoothest beginner experience with free 1080p watermark-free exports.",
      },
      {
        question: "Should a beginner start with DaVinci Resolve?",
        answer:
          "Only if you plan to learn multi-track editing and color grading long-term and have a capable computer (16 GB RAM and a dedicated GPU). Otherwise, a simpler editor gets your first videos published faster.",
      },
      {
        question: "Do beginner video editors work on Chromebooks?",
        answer:
          "Yes — browser-based editors like Clipchamp, Canva, and CapCut Web run directly in Chrome without installing desktop software.",
      },
    ],
  },
  "best-video-editing-software-for-youtube": {
    path: "/best-video-editing-software-for-youtube",
    updatedAt: "2026-12-29",
    navLabel: "For YouTube",
    choices: {
      heading: "What makes a good YouTube video editor for your channel?",
      options: [
        {
          href: "/best-video-editing-software-for-beginners",
          label: "First video · Learn the basics",
          detail: "Try cutting pauses, adding a title and exporting one minute before learning more tools.",
        },
        {
          href: "/software/davinci-resolve",
          label: "Long videos · Mix dialogue and music",
          detail: "Try DaVinci Resolve’s Fairlight mixer if your voice gets lost under music or guest audio.",
        },
        {
          href: "/blog/youtube-and-shorts-editing-workflow#repurpose-shorts",
          label: "Shorts · Reuse a horizontal clip",
          detail: "Make a vertical copy, keep the speaker in frame and check captions on a phone.",
        },
      ],
    },
    seoTitle: "Best Video Editing Software for YouTube | VideoMotif",
    seoDescription:
      "Compare video editors for YouTube long-form multi-track workflows, talking-head podcasts, and vertical YouTube Shorts.",
    h1: "Best Video Editing Software for YouTube",
    intro:
      "YouTube creators juggle two distinct workflows: long-form 16:9 videos (requiring reliable multi-track audio, B-roll, and 4K export) and vertical 9:16 Shorts (requiring fast captions and reframing). Pick the tool that matches your primary format.",
    decisionQuestion:
      "Does the editor handle long-form multi-track audio and 4K export — or fast vertical Shorts and captions?",
    picks: [
      {
        slug: "davinci-resolve",
        badge: "Best overall for long-form YouTube (Free & Studio)",
        summary:
          "Handles multi-track timelines, loudness-normalized voice audio, color grading, and 4K 60fps exports with no monthly fee.",
        skipIf:
          "You only publish quick talking-head Shorts and don't want to learn a pro NLE.",
      },
      {
        slug: "descript",
        badge: "Best for talking-head & podcast YouTube channels",
        summary:
          "Edit 30-minute scripts like a document, strip filler words and silences in seconds, and clean room audio with Studio Sound.",
        skipIf:
          "Your channel relies heavily on cinematic B-roll, VFX, or free 4K exports.",
      },
      {
        slug: "adobe-premiere",
        badge: "Best for pro YouTube teams & motion graphics",
        summary:
          "Combines built-in Text-Based Editing with Dynamic Link to After Effects and broad third-party template support.",
        skipIf: "You want to avoid recurring Creative Cloud subscriptions.",
      },
      {
        slug: "final-cut-pro",
        badge: "Best one-time purchase for Mac YouTubers",
        summary:
          "Blazing-fast Apple Silicon exports, Magnetic Timeline B-roll syncing, and local captions for a one-time Mac license.",
        skipIf: "You edit on Windows or collaborate with non-Mac editors.",
      },
      {
        slug: "capcut",
        badge: "Best for YouTube Shorts & quick vertical cuts",
        summary:
          "Fast 9:16 layout, stylized captions, and quick mobile/desktop turnaround for Shorts.",
        skipIf:
          "You need reliable free long-form exports without Pro asset restrictions.",
      },
    ],
    notRecommendedNote: {
      title: "Watch out for browser upload bottlenecks on long YouTube videos",
      links: [
        { href: "/online-video-editors", label: "Compare browser editing workflows" },
        { href: "/software/riverside#export-limits", label: "Check Riverside podcast trial limits" },
      ],
      body: "Time a sample upload before committing a full episode to a browser editor. If transferring the footage takes longer than your editing window, cut locally and upload the finished video.",
    },
    faqs: [
      {
        question: "Should I edit in YouTube Create, Studio or a desktop editor?",
        answer:
          "Use Create to assemble a Short on a supported phone. Trim an existing eligible upload in Studio to keep its URL. For a long interview with multiple cameras, use a desktop timeline.",
        link: { href: "/software/youtube-create#features", label: "Explore YouTube Create for Shorts" },
      },
      {
        question: "How do I budget for podcast clips?",
        answer:
          "Count generated suggestions as well as published Shorts. Klap charges against the number of clips generated and requires a paid plan for downloads.",
        link: { href: "/software/klap#pricing", label: "Estimate Klap usage by episode" },
      },
      {
        question: "What video editing software do most YouTubers use?",
        answer:
          "We don’t have a reliable usage ranking. For a podcast, test how easily you can balance two voices in Resolve. For Shorts, try captioning a clip in CapCut. If you regularly revise full episodes, compare that workflow with keeping an editable master in Premiere Pro.",
        link: { href: "/compare/capcut-vs-adobe-premiere", label: "Compare CapCut and Premiere Pro for YouTube" },
      },
      {
        question: "What is the best free video editor for YouTube with no watermark?",
        answer:
          "DaVinci Resolve is the strongest free option for long-form 4K YouTube videos. Kdenlive is a lighter open-source alternative for mid-range PCs, and Clipchamp works well for 1080p tutorials.",
      },
      {
        question: "Can I edit both YouTube long-form and Shorts in one app?",
        answer:
          "Yes. DaVinci Resolve, Premiere Pro, Final Cut Pro, and CapCut all support both 16:9 horizontal and 9:16 vertical timelines.",
      },
    ],
  },
  "ai-video-editors": {
    path: "/ai-video-editors",
    updatedAt: "2026-12-28",
    choices: {
      heading: "Which is the best free AI video editor for recorded footage?",
      options: [
        {
          href: "/software/clipchamp#export-limits",
          label: "Clipchamp · Caption a short clip",
          detail:
            "Use Clipchamp for automatic captions and free 1080p exports with your own media.",
        },
        {
          href: "/software/kdenlive",
          label: "Kdenlive · Transcribe long interviews",
          detail:
            "Set up local Whisper transcription in Kdenlive to avoid a monthly cloud allowance.",
        },
        {
          href: "/software/veed#export-limits",
          label: "Test browser subtitles",
          detail:
            "Check VEED’s remaining subtitle minutes and preview its free watermark before editing a full episode.",
        },
      ],
    },
    navLabel: "AI Video Editors",
    seoTitle: "Best AI Video Editors for Real Footage | VideoMotif",
    seoDescription:
      "Compare AI video editors for real footage: text-based editing, filler-word removal, auto captions, and monthly AI quotas.",
    h1: "Best AI Video Editors for Existing Footage",
    intro:
      "This guide focuses strictly on AI editors that speed up editing footage you already recorded — transcript-based cutting, silence and filler-word removal, audio cleanup, and auto captions — not text-to-video generators.",
    decisionQuestion:
      "Which AI editor actually saves time on real footage — and what are its transcription quotas and paywalls?",
    picks: [
      {
        slug: "descript",
        badge: "Best for text-based editing & filler removal",
        summary:
          "Transcribe talking-head recordings, delete mistakes by editing text, remove pauses in one click, and enhance voice with Studio Sound.",
        skipIf:
          "You need unlimited free watermark-free exports or heavy multi-camera VFX.",
      },
      {
        slug: "adobe-premiere",
        badge: "Best pro NLE with local Text-Based Editing",
        summary:
          "Runs Speech-to-Text and Text-Based Editing locally without per-hour transcription caps, alongside full timeline control.",
        skipIf: "You don't want a monthly Creative Cloud subscription.",
      },
      {
        slug: "veed",
        badge: "Best browser AI subtitling & translation",
        summary:
          "Quick cloud auto-subtitles, multi-language translations, Clean Audio, and Eye Contact correction in any browser.",
        skipIf:
          "You need a free watermark-free plan (VEED Free exports 720p with a watermark).",
      },
      {
        slug: "capcut",
        badge: "Best for quick social AI captions & reframing",
        summary:
          "Fast auto captions, smart cutout, and vertical reframing across desktop, web, and mobile (many AI tools require Pro).",
        skipIf:
          "You need transparent, predictable monthly AI quotas across regions.",
      },
      {
        slug: "filmora",
        badge: "Best beginner desktop app with AI shortcuts",
        summary:
          "Includes Smart Short Clips, Speech-to-Text, and Smart Cutout on an approachable desktop timeline.",
        skipIf: "You want to avoid metered AI Credits and add-on fees.",
      },
    ],
    notRecommendedNote: {
      title: "Check AI quotas before committing your workflow",
      links: [
        { href: "/software/klap#pricing", label: "Klap clip allowances" },
        { href: "/software/fotor-video-editor", label: "Fotor timeline and captions" },
        { href: "/software/topview#pricing", label: "Topview product video credits" },
        { href: "/software/hitpaw-vikpea#pricing", label: "HitPaw preview and export costs" },
        { href: "/software/nero-ai-video-upscaler#export-limits", label: "Nero upscaling trial" },
      ],
      body: "Free tiers on AI editors are usually sandboxes: Descript Free gives 1 transcription hour/month at 720p, VEED Free caps subtitle minutes and adds a watermark, and Filmora meters AI tools with AI Credits. If you want unlimited offline captions for free, Kdenlive and Shotcut support local Whisper models.",
    },
    faqs: [
      {
        question: "How can I change a background in one shot?",
        answer:
          "Trim a copy of the source, describe the replacement in Pollo AI and review the edges as the subject moves. Keep the original for the final edit.",
        link: { href: "/software/pollo-ai", label: "Check Pollo AI video editing credits" },
      },
      {
        question: "How do I compare free AI editing allowances?",
        answer:
          "Use the same one-minute sample in each editor. Check whether transcription, removing pauses and exporting consume separate allowances. Confirm the exported resolution and look for branding.",
      },
      {
        question: "Is there a free AI video editor with no watermark?",
        answer:
          "Microsoft Clipchamp includes auto captions on its free 1080p watermark-free plan. For offline unlimited AI transcription, Kdenlive and Shotcut support local Whisper subtitle models at no cost.",
      },
      {
        question: "Can I recover footage if AI text editing cuts too much?",
        answer:
          "Yes in non-destructive editors like Descript and Adobe Premiere Pro — deleting text only trims the timeline reference, so you can expand or restore the original clip anytime.",
      },
      {
        question: "Do these AI editors generate videos from text prompts?",
        answer:
          "Some tools can generate new shots. This list focuses on editing existing footage. For a product ad or an entirely new scene, compare generators separately.",
      },
    ],
  },
  "online-video-editors": {
    path: "/online-video-editors",
    updatedAt: "2026-12-29",
    exportTest: {
      heading: "Can a browser video editor export an MP4 with no sign-up?",
      result:
        "We imported a three-second MP4 into Cutline, doubled the playback speed and added a title. We saved the finished video at 1080p and 30 fps without creating an account or signing in.",
      scope:
        "Tested December 28, 2026. We used Chrome on macOS and a silent 640 × 360 test clip. All 90 output frames decoded, with the clip ending at 1.5 seconds as expected. Try your own footage before starting a long edit.",
      href: "https://cutline.page/app/",
      label: "Open Cutline in your browser",
    },
    choices: {
      heading: "How to choose a free online video editor with no watermark",
      options: [
        {
          href: "/software/clipchamp#export-limits",
          label: "Clipchamp for simple cuts",
          detail:
            "Use your own files and free assets for 1080p output. Replace any premium music flagged at export.",
        },
        {
          href: "/software/canva",
          label: "Canva for branded layouts",
          detail:
            "Use your own logo and free design elements. Look for premium assets on every page before downloading.",
        },
        {
          href: "/software/kapwing#export-limits",
          label: "Kapwing for draft reviews",
          detail:
            "Use the free version for a review copy when a visible watermark is acceptable.",
        },
      ],
    },
    navLabel: "Online Video Editors",
    seoTitle: "Best Browser & Online Video Editors | VideoMotif",
    seoDescription:
      "Compare browser-based video editors by upload requirements, account gates, free export resolution, and watermark rules.",
    h1: "Best Online & Browser Video Editors",
    intro:
      "Need to trim, caption, or assemble a video right in your browser without installing gigabytes of software? Compare how each web editor handles local vs. cloud uploads, free export limits, and watermarks.",
    decisionQuestion:
      "Can you edit in your browser smoothly — and export without a watermark or slow cloud upload?",
    shortlistLabel: "5 browser editors",
    picks: [
      {
        slug: "clipchamp",
        badge: "Best free online editor with no watermark (1080p)",
        summary:
          "Processes files locally inside Chrome or Edge (no long cloud uploads) and exports 1080p MP4s free with no watermark on your own footage.",
        skipIf: "You use Safari/Firefox exclusively or need free 4K export.",
      },
      {
        slug: "canva",
        badge: "Best online editor for social graphics & templates",
        summary:
          "Works in any browser with drag-and-drop layouts, team links, and free 1080p MP4 export when using free/uploaded media.",
        skipIf: "You need traditional multi-track audio and precision cutting.",
      },
      {
        slug: "capcut",
        badge: "Best online editor for vertical Shorts & effects",
        summary:
          "Full browser timeline with social effects and aspect-ratio tools that sync with CapCut Desktop and Mobile.",
        skipIf:
          "You want to avoid Pro-gated effects and region-dependent pricing.",
      },
      {
        slug: "veed",
        badge: "Best paid browser editor for subtitles & teams",
        summary:
          "Fast cloud subtitling, translation, and shareable review links for marketing teams on Lite/Pro plans.",
        skipIf: "You need a watermark-free free tier.",
      },
      {
        slug: "descript",
        badge: "Best browser editor for spoken-word transcripts",
        summary:
          "Descript's web app brings document-style video editing and Studio Sound to the browser.",
        skipIf: "You want free 1080p exports without a monthly transcription cap.",
      },
    ],
    notRecommendedNote: {
      title: "Browser limits to know before starting a big project",
      body: "If you plan to edit while traveling, keep your footage on the device and check which tools need a connection. Try reopening a copy of the project and saving a short export before leaving.",
      links: [
        { href: "/software/capcut#faq", label: "What works offline in CapCut on iPad?" },
        { href: "/software/kapwing#export-limits", label: "Kapwing free export limits" },
      ],
    },
    extraSection: {
      id: "no-watermark",
      heading: "Free Online Video Editors With No Watermark",
      intro:
        "Kapwing Free adds a watermark even to a short clip. For a clean cut up to 1080p, sign in to Clipchamp with a personal Microsoft account and stick to free assets. For a graphic layout, use Canva Free with your own media and free elements. Check for paid elements on every page before downloading.",
      slugs: ["clipchamp", "canva"],
    },
    faqs: [
      {
        question: "Should I use Adobe Express or Canva for a vertical post?",
        answer:
          "Try one clip with your usual title layout. Compare caption corrections and download a sample with free assets before duplicating the design.",
        link: { href: "/software/adobe-express#features", label: "Explore the Adobe Express video editor" },
      },
      {
        question: "How do I choose free video editing software for a Chromebook?",
        answer:
          "Check school sign-in and try a small upload on the classroom network. WeVideo personal Free allows five publishing minutes monthly at up to 480p with branding. Confirm the teacher accepts that file before committing.",
        link: { href: "/software/wevideo#export-limits", label: "Check WeVideo for Chromebook" },
      },
      {
        question: "Can I adjust a browser edit after an AI first pass?",
        answer:
          "Fotor offers a multitrack timeline for adjusting its draft. Move the B-roll over the right sentence and check the MP4 download terms before finishing.",
        link: { href: "/software/fotor-video-editor", label: "Review Fotor export options" },
      },
      {
        question: "How do I check an online editor before uploading all my footage?",
        answer:
          "Make a ten-second project with the exact title, transition and music you plan to use. Download the file and inspect the corners and final frame for a logo.",
      },
      {
        question: "Which online video editor is free with no watermark?",
        answer:
          "Clipchamp supports free exports up to 1080p with your own media and free assets. Canva Free also allows clean exports when all elements are free or yours. VEED and Kapwing add watermarks on their free plans.",
      },
      {
        question: "Which online video editor lets me export an MP4 without signing up?",
        answer:
          "Cutline let us import a short clip, change its speed and save an MP4 without signing in. A browser may still ask where to save the file. Check that the MP4 plays outside the editor before closing the tab.",
        link: { href: "#no-sign-up", label: "See exactly what we tested" },
      },
      {
        question: "Does a free editor let me save a project without an account?",
        answer:
          "It depends on where you save it. Cutline stores the editable project in the browser and offers a .cutline file for moving it to another computer. An exported MP4 is the finished video. Keep a project copy if you want to revise the timeline later.",
        link: { href: "https://cutline.page/", label: "Read Cutline’s project storage FAQ" },
      },
      {
        question: "Which online editor doesn't make you wait for huge file uploads?",
        answer:
          "Microsoft Clipchamp processes source clips locally inside Chrome or Edge, so you can start editing immediately without waiting for large files to upload to a server.",
      },
    ],
  },
};

export const CAPCUT_ALTERNATIVES_GROUPS = [
  {
    id: "desktop-pc",
    title: "Best CapCut Alternatives for PC & Mac (Long-Form & 4K)",
    description:
      "If you outgrew CapCut's Pro paywalls on desktop or want reliable 4K multi-track editing without subscriptions.",
    slugs: ["davinci-resolve", "kdenlive"],
    migrationNote:
      "You gain predictable free 4K exports and stronger audio/color tools, but lose CapCut's one-click TikTok trending templates.",
  },
  {
    id: "no-watermark-free",
    title: "Best Free No-Watermark Alternatives (Browser & Beginner)",
    description:
      "For quick edits, captions, and clean 1080p exports without constantly checking whether an effect is marked Pro.",
    slugs: ["clipchamp", "imovie", "shotcut"],
    migrationNote:
      "Clipchamp keeps a fast browser workflow with free 1080p exports; iMovie (Mac/iOS) and Shotcut offer 4K offline exports with fewer built-in animated stickers.",
  },
  {
    id: "templates-social",
    title: "Best Alternatives for Social Templates & AI Subtitles",
    description:
      "If you mainly used CapCut for stylized social posts, auto captions, or talking-head clips.",
    slugs: ["canva", "descript", "veed"],
    migrationNote:
      "Canva excels at graphic layouts; Descript and VEED offer stronger transcript editing and subtitle translation, though clean exports require paid tiers.",
  },
];

export const CAPCUT_VS_DAVINCI = {
  seoTitle:
    "CapCut vs DaVinci Resolve: Features, Pricing & Export Limits Compared | VideoMotif",
  seoDescription:
    "Side-by-side comparison of CapCut and DaVinci Resolve covering free 4K export limits, watermarks, vertical Shorts vs multi-track YouTube workflows, and pricing.",
  h1: "CapCut vs DaVinci Resolve",
  intro:
    "CapCut and DaVinci Resolve represent two opposite philosophies in video editing: CapCut optimizes for speed, templates, and vertical social clips across devices, while DaVinci Resolve delivers pro multi-track editing, color grading, and watermark-free 4K desktop exports with no subscription.",
  scenarios: [
    {
      title: "Scenario 1: Vertical 9:16 Short (TikTok, Reels, YouTube Shorts)",
      winnerSlug: "capcut",
      winnerName: "CapCut",
      reason:
        "Built-in vertical templates, animated auto captions, and mobile/web sync let you cut and publish a 60-second Short in minutes. Just watch for Pro-tagged effects and caption limits on the free tier.",
      runnerUpNote:
        "DaVinci Resolve supports vertical 9:16 timelines and exports cleanly in 4K for free, but requires more setup and locks Auto Subtitles behind the $295 Studio upgrade.",
    },
    {
      title: "Scenario 2: Horizontal 16:9 Multi-Track YouTube Video",
      winnerSlug: "davinci-resolve",
      winnerName: "DaVinci Resolve",
      reason:
        "Free 4K 60fps export with zero watermark, Fairlight multi-track audio mixing, pro color grading, and predictable offline project files make Resolve far stronger for 10+ minute videos.",
      runnerUpNote:
        "CapCut Desktop can edit horizontal YouTube videos quickly, but lacks deep color grading, advanced audio routing, and predictable offline-only free licensing.",
    },
  ],
  comparisonRows: [
    {
      label: "Best for",
      capcut: "Fast vertical Shorts, Reels, templates & cross-device edits",
      resolve: "Multi-track YouTube, color grading, audio & pro offline edits",
    },
    {
      label: "Platforms",
      capcut: "Windows, macOS, Web, iOS, Android",
      resolve: "Windows, macOS, Linux, iPadOS",
    },
    {
      label: "Free export max",
      capcut: "1080p standard (4K/options vary by platform & Pro)",
      resolve: "Up to 4K (3840x2160) at 60fps",
    },
    {
      label: "Watermark on free",
      capcut: "Conditional (Pro assets & some templates trigger paywalls/watermarks)",
      resolve: "None on standard exports (Studio-only effects preview watermarked)",
    },
    {
      label: "Paid pricing model",
      capcut: "Recurring subscription (CapCut Pro; varies by region)",
      resolve: "One-time $295 USD license (DaVinci Resolve Studio)",
    },
    {
      label: "Auto captions",
      capcut: "Built-in (increasingly Pro-gated)",
      resolve: "Requires DaVinci Resolve Studio ($295)",
    },
    {
      label: "Hardware requirements",
      capcut: "Low — runs on phones, browsers, and basic laptops",
      resolve: "High — 16 GB RAM and dedicated GPU recommended",
    },
    {
      label: "Account required",
      capcut: "Yes",
      resolve: "No login inside app (download form on website)",
    },
  ],
  faqs: [
    {
      question: "Which is better for beginners: CapCut or DaVinci Resolve?",
      answer:
        "CapCut is much faster to learn on day one, especially for vertical social clips. DaVinci Resolve takes longer to learn, but rewards creators who want a permanent, watermark-free 4K desktop editor without recurring subscriptions.",
    },
    {
      question: "Can I switch from CapCut to DaVinci Resolve without paying?",
      answer:
        "Yes. DaVinci Resolve's free desktop version exports up to 4K 60fps with no watermark. You cannot directly import CapCut project files, so finish active CapCut projects before starting new ones in Resolve.",
    },
    {
      question: "Which has better free auto captions?",
      answer:
        "Neither offers unlimited free auto captions anymore: CapCut has moved many caption features behind Pro, and DaVinci Resolve puts transcription in Studio ($295). If free auto captions are essential, check Clipchamp or Kdenlive with local Whisper.",
    },
  ],
};
