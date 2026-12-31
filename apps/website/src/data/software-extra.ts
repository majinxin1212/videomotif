import type { SoftwareEditor } from "./software";

export const EXTRA_SOFTWARE_LIST: SoftwareEditor[] = [
  {
    slug: "obs-studio",
    updatedAt: "2026-12-28",
    detailIntro: {
      seoTitle: "Is OBS Studio Free? Pricing & Recording Limits",
      summary:
        "OBS Studio is free, open-source recording software. It adds no watermark or plan timer. Your available storage and encoder performance limit long sessions.",
      link: {
        href: "/categories/screen-recorders",
        label: "Compare local recording and link sharing",
      },
      exportHeading: "Is OBS Studio free for local recording?",
    },
    name: "OBS Studio",
    aliases: ["OBS", "Open Broadcaster Software"],
    monogram: "OB",
    accentColor: "#1f2937",
    officialUrl: "https://obsproject.com/",
    pricingUrl: "https://obsproject.com/download",
    tagline:
      "Free, open-source screen recording and live streaming studio with multi-scene switching and lossless 4K capture.",
    description:
      "OBS Studio is the open-source standard for screen recording, gameplay capture, webcam compositing, and live streaming. It records unlimited 4K 60fps video locally with hardware encoding (NVENC, VideoToolbox, AMF) and zero watermarks or paywalls.",
    bestFor:
      "Tutorial creators, gamers, developers, and streamers who want unlimited 4K local screen recording for free.",
    notFor:
      "Timeline post-production editing — pair OBS capture with DaVinci Resolve, Kdenlive, or CapCut for cuts.",
    platforms: ["Windows", "macOS", "Linux"],
    categories: ["free", "open-source", "screen-recording", "youtube"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "100% free and open-source (GPLv2) with unlimited recording length, 4K/60fps capture, and no watermark.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "OBS records the composed scene without an OBS logo. Hide a sponsor image in Sources if you need a clean recording.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: false,
    aiQuota:
      "No built-in cloud AI; community plugins add local noise suppression and live captioning.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "OBS Studio (Open Source)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Full desktop app with all recording, streaming, and plugin capabilities.",
      },
    ],
    keyFeatures: [
      {
        title: "Multi-source scene compositor",
        detail:
          "Combine display capture, window capture, webcams, browser overlays, and custom transitions in real time.",
      },
      {
        title: "Hardware-accelerated 4K capture",
        detail:
          "Supports NVENC, Apple VideoToolbox, Intel QuickSync, and AMD AMF for low-CPU high-bitrate recording.",
      },
      {
        title: "Multi-track audio mixer",
        detail:
          "Record microphone, system audio, and Discord/call audio on separate tracks for clean post-editing.",
      },
    ],
    quickSteps: [
      "Run the Auto-Configuration Wizard and choose Optimize just for recording.",
      "Add Display Capture and Audio Input/Output sources to your scene.",
      "Set output format to MKV or fragmented MP4 and click Start Recording.",
    ],
    pros: [
      "Completely free, open-source, and watermark-free with no time limits",
      "Multi-track audio recording separates mic and desktop sound",
      "Massive plugin ecosystem and full hardware encoder support",
    ],
    cons: [
      "Not a timeline video editor — you edit recordings in another app",
      "Initial audio routing and encoder settings have a learning curve",
      "No built-in cloud sharing links like Loom",
    ],
    alternatives: ["restream", "loom", "camtasia", "screen-studio", "medal", "streamyard", "streamlabs-desktop", "vokoscreenng", "bandicam"],
    requirements: {
      heading: "OBS Studio system requirements for recording",
      rows: [
        [
          "Windows",
          "OBS supports Windows 10 and 11. Check that your GPU supports DirectX 10.1 or newer.",
        ],
        [
          "Mac",
          "The current installer requires macOS 13 or later. Choose the download that matches your Intel or Apple silicon Mac.",
        ],
        [
          "Recording load",
          "Run the Auto-Configuration Wizard from Tools. Record a minute with your actual scene, webcam and microphone. Play it back to check motion and audio sync before a long take.",
        ],
      ],
      sources: [
        {
          label: "OBS platform downloads",
          href: "https://obsproject.com/download",
        },
        {
          label: "OBS hardware requirements",
          href: "https://obsproject.com/kb/system-requirements/",
        },
        {
          label: "OBS setup guide",
          href: "https://obsproject.com/kb/quick-start-guide",
        },
      ],
    },
    faqs: [
      {
        question: "How much disk space do I need for a long OBS recording?",
        answer:
          "Record one minute with your intended scene and encoder settings. Multiply the file size by the planned minutes and leave extra space for motion-heavy scenes. Check the recording path before starting.",
      },
      {
        question: "Can my PC record with OBS while I play a game?",
        answer:
          "Test a demanding part of the game with OBS recording. If the video stutters, lower the output resolution or frame rate and repeat the test. Compare encoders one at a time so you can tell which change helped.",
        link: {
          href: "/compare/loom-vs-obs-studio",
          label: "Compare OBS recording with Loom",
        },
      },
      {
        question: "Is OBS Studio really free with no watermark?",
        answer:
          "Yes. OBS Studio is GPLv2 open-source software funded by sponsors and donations. It has no watermarks, no time limits, and no paid tiers.",
      },
      {
        question: "Can I edit videos inside OBS Studio?",
        answer:
          "No. OBS is built for capturing and streaming. Most creators record in OBS and edit the resulting files in DaVinci Resolve, Kdenlive, or Premiere Pro.",
      },
      {
        question: "Why should I record to MKV instead of MP4 in OBS?",
        answer:
          "If OBS or your computer crashes mid-recording, an MKV file stays recoverable whereas a standard MP4 can corrupt. OBS can auto-remux MKV to MP4 after recording.",
      },
    ],
    sourceUrl: "https://obsproject.com/",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "loom",
    updatedAt: "2026-12-31",
    detailIntro: {
      seoTitle: "Loom Starter Recording and Download Limits",
      summary:
        "Loom Starter records up to 720p for five minutes per screen recording. Share a link for free. Downloading your own MP4 requires a paid plan.",
      link: {
        href: "/compare/loom-vs-obs-studio",
        label: "Compare Loom links with OBS recordings",
      },
      exportHeading: "Is Loom free?",
    },
    name: "Loom",
    aliases: ["Atlassian Loom", "Loom Screen Recorder"],
    monogram: "LM",
    accentColor: "#625df5",
    officialUrl: "https://www.loom.com/",
    pricingUrl: "https://www.loom.com/pricing",
    webAppUrl: "https://www.loom.com/",
    tagline:
      "Instant async screen and camera recording with shareable links, auto-transcripts, and quick browser trimming.",
    description:
      "Loom (by Atlassian) lets teams, educators, and creators record their screen and camera bubble and get an instant shareable link the moment they stop recording. Paid plans add unlimited duration, 4K recording, and AI filler-word/silence removal.",
    bestFor:
      "Product demos, bug reports, client walkthroughs, and async team updates that need instant share links.",
    notFor:
      "Multi-track YouTube editing or long-form free recordings beyond the 5-minute starter cap.",
    platforms: ["Web", "Windows", "macOS", "iOS", "Android"],
    categories: ["screen-recording", "online", "beginners", "ai"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Starter includes 25 videos per person and screen recordings up to five minutes at 720p. Screenshots do not use video slots.",
    freeExportMax: "720p recording",
    outputNote: "Starter records up to 720p. Share the hosted video by link. Starter creators cannot download their recordings as MP4 files.",
    outputSources: [
      { href: "https://support.atlassian.com/loom/docs/manage-your-video-recording-quality/", label: "Loom recording quality" },
      { href: "https://support.atlassian.com/loom/docs/download-your-loom-video", label: "Loom download permissions" },
    ],
    supports1080p: true,
    supports4k: true,
    watermark: "Conditional",
    watermarkConditions:
      "Starter share pages display Loom branding. Business adds branding controls and video downloads. Download quality depends on the original recording.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Starter includes 50+ language transcripts; Loom AI (summaries, chapters, filler-word & silence removal) requires Business + AI.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Starter (Free)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "25 videos per person, including archived videos. Screen recordings are limited to five minutes each. Screenshots are unlimited.",
      },
      {
        plan: "Business",
        price: "$18",
        currency: "USD",
        billingCycle: "Per user, billed monthly",
        region: "US",
        notes: "For one user, annual billing costs $180 ($15/month equivalent). Includes up to 4K recording, MP4 downloads and custom branding. Annual team prices depend on seat tiers.",
      },
      {
        plan: "Business + AI",
        price: "$24",
        currency: "USD",
        billingCycle: "Per user, billed monthly",
        region: "US",
        notes: "For one user, annual billing costs $240 ($20/month equivalent). Adds AI editing, chapters and video-to-document tools. Check the team size selector for multi-user rates.",
      },
    ],
    keyFeatures: [
      {
        title: "One-click shareable link",
        detail:
          "Uploads while you record so your video link is copied to clipboard the second you finish.",
      },
      {
        title: "Transcript-based trimming",
        detail:
          "Delete sentences directly from the transcript or stitch multiple clips together in the browser.",
      },
      {
        title: "Viewer comments & emoji reactions",
        detail:
          "Timestamped comments and view analytics built directly into the hosted player.",
      },
    ],
    quickSteps: [
      "Install the Loom desktop app or Chrome extension and sign in.",
      "Choose Screen + Cam, Full Screen, or Window and hit Start Recording.",
      "Stop recording to immediately copy the link or trim clips in the browser.",
    ],
    pros: [
      "Fastest workflow from hitting record to sharing a playable link",
      "Cross-platform desktop, Chrome extension, and mobile apps",
      "Strong AI cleanup tools on Business + AI",
    ],
    cons: [
      "Starter allows five minutes per screen recording and 25 videos per person",
      "Not designed for multi-track timeline or creative B-roll editing",
      "Best AI features require the higher Business + AI tier",
    ],
    alternatives: ["vimeo-record", "zoom-clips", "zight", "screencastify", "obs-studio", "screen-studio", "descript", "screenpal", "screenity", "google-vids"],
    faqs: [
      {
        question: "Does archiving a recording free up a Starter slot?",
        answer:
          "No. Archived recordings still count toward the Starter limit. Review the items in your library before starting another recording.",
      },
      {
        question: "What is Loom's free recording limit?",
        answer:
          "Loom Starter allows up to 25 videos per person. Screen recordings can last up to five minutes each. Taking screenshots does not reduce the number of videos you can store.",
      },
      {
        question: "Can I download my own recording as an MP4 on Starter?",
        answer:
          "No. Starter creators can share a link. If you need an offline copy, use a plan with download access or record locally from the start.",
        link: { href: "https://support.atlassian.com/loom/docs/download-your-loom-video", label: "Loom download permissions" },
      },
      {
        question: "Which free recorder lets me go beyond five minutes?",
        answer:
          "OBS Studio has zero time limits for local 4K recording. For cloud-based editing and recording, Clipchamp and Descript are strong alternatives.",
      },
    ],
    sourceUrl: "https://support.atlassian.com/loom/docs/loom-starter-free-video-and-screenshot-storage-limit-explained/",
    checkedAt: "2026-12-31",
    testStatus: "official-docs",
  },
  {
    slug: "camtasia",
    updatedAt: "2026-12-31",
    detailIntro: {
      summary:
        "Compare Camtasia plans for tutorials. Essentials covers screen recording and editing. Create adds scripting and narration tools.",
      link: {
        href: "/categories/screen-recorders",
        label: "Compare screen recorders by workflow",
      },
      pricingHeading: "How much does Camtasia cost?",
    },
    name: "Camtasia",
    aliases: ["TechSmith Camtasia"],
    monogram: "CM",
    accentColor: "#16a34a",
    officialUrl: "https://www.techsmith.com/camtasia/",
    pricingUrl: "https://www.techsmith.com/camtasia/pricing/",
    tagline:
      "All-in-one screen recorder and tutorial video editor with cursor effects, callouts, quizzes, and annotations.",
    description:
      "TechSmith Camtasia pairs high-resolution screen capture with a multi-track editor purpose-built for software tutorials, corporate training, and online courses — complete with cursor smoothing, keystroke callouts, zoom animations, and interactive quizzes.",
    bestFor:
      "Course creators, L&D teams, and technical trainers making polished software walkthroughs.",
    notFor:
      "Budget creators looking for a free editor or filmmakers needing cinematic color grading.",
    platforms: ["Windows", "macOS"],
    categories: ["screen-recording", "beginners", "youtube"],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary:
      "Free trial available, but trial exports include a TechSmith Camtasia watermark.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Trial only",
    watermarkConditions:
      "Free trial adds a watermark to exported videos; paid annual plans export clean up to 4K.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Higher Camtasia tiers bundle Audiate text-based audio editing, AI scripts, and AI avatar integrations.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Camtasia Essentials",
        price: "$179.88",
        priceUnit: "ANN",
        currency: "USD",
        billingCycle: "Per year",
        region: "US",
        notes: "Screen recorder, multi-track video editor, cursor effects, and clean 4K exports.",
      },
      {
        plan: "Camtasia Create",
        price: "$249",
        currency: "USD",
        billingCycle: "Per year",
        region: "US",
        notes: "Adds AI script generation, audio cleanup, and 200+ AI voiceover options.",
      },
      {
        plan: "Camtasia Pro",
        price: "$599",
        currency: "USD",
        billingCycle: "Per year",
        region: "US",
        notes: "Adds AI avatars, script translation/dubbing, 100M+ stock assets, and Screencast Pro.",
      },
    ],
    keyFeatures: [
      {
        title: "Cursor path & click effects",
        detail:
          "Enlarge, highlight, smooth, or edit cursor movement after recording your screen.",
      },
      {
        title: "Annotations, arrows & keystroke callouts",
        detail:
          "Built-in library of arrows, blur regions, sketch motions, and keyboard shortcut badges.",
      },
      {
        title: "Dynamic captions & Rev media workflow",
        detail:
          "Quickly style screen + webcam layouts and burn in dynamic subtitles for tutorials.",
      },
    ],
    quickSteps: [
      "Capture screen, webcam, mic, and system audio with the Camtasia Recorder.",
      "Drop the recording onto the multi-track timeline and apply cursor zoom or callouts.",
      "Export directly to 1080p/4K MP4 or publish to YouTube and Screencast.",
    ],
    pros: [
      "Best-in-class cursor editing, callouts, and blur tools for software tutorials",
      "Very approachable timeline compared to Premiere Pro or Resolve",
      "Available on both Windows and macOS",
    ],
    cons: [
      "Moved to annual subscription pricing with no permanent free tier",
      "Trial exports carry a prominent watermark",
      "Less suited for cinematic color grading or heavy VFX",
    ],
    alternatives: ["snagit", "luxea-free-video-editor", "screen-studio", "obs-studio", "descript", "screenflow"],
    faqs: [
      {
        question: "What if I only need to record one short tutorial?",
        answer:
          "Try a short ScreenPal capture and trim the pauses before buying an annual license. Each free recording can run up to 15 minutes.",
        link: { href: "/software/screenpal#pricing", label: "Compare ScreenPal plans" },
      },
      {
        question: "Can I pay the monthly equivalent of Camtasia Essentials each month?",
        answer:
          "An annual rate of $179.88 works out to $14.99 per month. With annual billing you pay the full year upfront. Check the checkout total for your region and any discounts.",
      },
      {
        question: "Is Camtasia still a one-time purchase?",
        answer:
          "TechSmith transitioned new Camtasia licenses to annual subscription plans (Essentials, Create, and Pro). Check TechSmith's pricing page for current bundle options.",
      },
      {
        question: "Does Camtasia free trial have a watermark?",
        answer:
          "Yes. Exporting during the free trial stamps a TechSmith watermark across the video until you activate a paid subscription.",
      },
    ],
    sourceUrl: "https://www.techsmith.com/camtasia/pricing/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "screen-studio",
    updatedAt: "2026-12-31",
    name: "Screen Studio",
    detailIntro: {
      seoTitle: "Screen Studio for Mac: Pricing and 4K Capture",
      summary: "Compare monthly and annual recording costs for Mac tutorials, then check how cursor zoom and 4K capture affect small interface text.",
      link: {href: "/software/loom#export-limits", label: "Compare Loom recording limits"},
    },
    aliases: ["ScreenStudio"],
    monogram: "SS",
    accentColor: "#7c3aed",
    officialUrl: "https://screen.studio/",
    pricingUrl: "https://screen.studio/pricing",
    tagline:
      "macOS screen recorder that automatically adds smooth zooms, cursor motion blur, and studio backgrounds to product demos.",
    description:
      "Screen Studio is a macOS-native screen recorder designed for SaaS founders, indie hackers, and educators. It automatically zooms in on clicks, smooths jittery mouse paths, frames recordings on polished wallpapers, and exports crisp 4K demos in minutes.",
    bestFor:
      "Mac founders, developers, and marketers creating launch videos, changelogs, and SaaS demos.",
    notFor:
      "Windows or Linux users, or creators who need full multi-camera timeline editing.",
    platforms: ["macOS"],
    categories: ["screen-recording", "beginners"],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary:
      "Subscription-only macOS app (legacy one-time license discontinued for new buyers).",
    freeExportMax: "No free plan",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "Screen Studio lists paid recording up to 4K at 60 fps. Its plan comparison gives no explicit branding guarantee. Check a saved sample before delivering a branded tutorial.",
    accountRequired: "Optional",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Includes built-in auto-zoom heuristics and on-device transcription/captions.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Annual Plan",
        price: "$108",
        priceUnit: "ANN",
        currency: "USD",
        billingCycle: "Billed annually",
        region: "Global",
        notes: "The annual payment works out to $9 per month. Choose the monthly plan for a single month of 4K recording and export.",
      },
      {
        plan: "Monthly Plan",
        price: "$29",
        currency: "USD",
        billingCycle: "Per month (cancel anytime)",
        region: "Global",
        notes: "Flexible month-to-month access to all macOS recording and export features.",
      },
    ],
    keyFeatures: [
      {
        title: "Automatic click-triggered zoom",
        detail:
          "Detects where you click and applies spring-animated zooms with customizable easing.",
      },
      {
        title: "Cursor smoothing & motion blur",
        detail:
          "Turns shaky mouse movements into fluid, cinematic cursor glides automatically.",
      },
      {
        title: "Instant framing, shadows & webcam bubble",
        detail:
          "Applies rounded corners, padding, macOS wallpapers, and auto-resizing webcam overlays.",
      },
    ],
    quickSteps: [
      "Pick a display, window, or iPhone/iPad screen to record on macOS.",
      "Stop recording — Screen Studio auto-generates zooms around your clicks.",
      "Fine-tune zoom timing, background padding, and export in 4K 60fps MP4 or GIF.",
    ],
    pros: [
      "Produces agency-quality SaaS demo videos in a fraction of the time",
      "Silky cursor smoothing and spring-physics zoom presets",
      "Affordable $9/month annual plan with shareable cloud links included",
    ],
    cons: [
      "macOS only — no Windows or Linux version",
      "Discontinued its one-time/lifetime license for new buyers",
      "No permanent free export tier",
    ],
    alternatives: ["camtasia", "loom", "obs-studio", "focusee"],
    faqs: [
      {
        question: "Is Screen Studio available on Windows?",
        answer:
          "No, Screen Studio is built specifically for macOS. Windows users looking for similar tutorial features should check Camtasia or OBS Studio.",
      },
      {
        question: "Can I still buy a Screen Studio one-time license?",
        answer:
          "No. Screen Studio discontinued its one-time/lifetime license for new buyers and now operates on monthly ($29/mo) or annual ($9/mo billed at $108/yr) plans.",
      },
    ],
    sourceUrl: "https://screen.studio/pricing",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "runway",
    updatedAt: "2026-12-29",
    detailIntro: {
      summary:
        "Runway gives new free accounts 125 credits once. Free generations carry a watermark. The model and clip length determine how many attempts you get.",
      link: {
        href: "/compare/runway-vs-invideo-ai",
        label: "Compare generated shots with narrated videos",
      },
      exportHeading: "Is Runway AI free?",
    },
    name: "Runway",
    aliases: ["RunwayML", "Runway Gen-3", "Runway Gen-4"],
    monogram: "RW",
    accentColor: "#111827",
    officialUrl: "https://runwayml.com/",
    pricingUrl: "https://runwayml.com/pricing",
    webAppUrl: "https://app.runwayml.com/",
    tagline:
      "Generative AI video studio for text-to-video, image-to-video, motion brush, and AI rotoscoping in the browser.",
    description:
      "Runway pioneers generative AI video models (Gen-3 Alpha / Gen-4) alongside browser-based AI editing utilities like Green Screen rotoscoping, Inpainting object removal, and Act-One performance capture.",
    bestFor:
      "Filmmakers, commercial creatives, and storytellers generating AI B-roll, concept visuals, and VFX shots.",
    notFor:
      "Long-form multi-track YouTube editing or free unlimited watermark-free exports.",
    platforms: ["Web", "iOS"],
    categories: ["ai", "ai-generator", "online"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free plan includes 125 one-time starter credits to test generative models and 720p exports.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "Free plan exports carry a Runway watermark; paid plans remove watermarks and unlock 4K upscaling.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Free tier gives 125 one-time credits (non-renewing); Standard gives 625/mo, Pro gives 2,250/mo, and Max gives 9,500/mo.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "One-time 125 credits",
        region: "Global",
        notes: "Test video generation and basic tools; watermarked exports and 5 GB storage.",
      },
      {
        plan: "Standard",
        price: "$12",
        currency: "USD",
        billingCycle: "Per month billed annually ($15 monthly)",
        region: "US",
        notes: "625 monthly credits, watermark removal, 4K upscaling, and 20 GB storage.",
      },
      {
        plan: "Pro",
        price: "$28",
        currency: "USD",
        billingCycle: "Per month billed annually ($35 monthly)",
        region: "US",
        notes: "2,250 monthly credits, unlimited 4K upscaling, Brand Kits, and 100 GB storage.",
      },
      {
        plan: "Max",
        price: "$76",
        currency: "USD",
        billingCycle: "Per month billed annually ($95 monthly)",
        region: "US",
        notes: "9,500 monthly credits with 1-month rollover, ProRes/HDR outputs, and 500 GB storage.",
      },
    ],
    keyFeatures: [
      {
        title: "Text-to-Video & Image-to-Video",
        detail:
          "Generate cinematic clips from prompts or animate still reference frames with camera controls.",
      },
      {
        title: "Act-One & Motion controls",
        detail:
          "Transfer facial expressions from a smartphone video onto stylized or photoreal AI characters.",
      },
      {
        title: "AI Magic Tools (Inpainting & Rotoscoping)",
        detail:
          "Remove unwanted objects, isolate subjects without a green screen, and extend backgrounds.",
      },
    ],
    quickSteps: [
      "Open Runway in your browser and select Generate Video or an AI Magic Tool.",
      "Upload a reference keyframe or write a camera/motion prompt and generate.",
      "Upscale your chosen clip and download MP4 (paid plans remove the watermark).",
    ],
    pros: [
      "Industry-leading generative video quality and director camera controls",
      "Useful post-production VFX tools (rotoscoping, object removal) in one web suite",
      "Unlimited relaxed generation tier for heavy AI creators",
    ],
    cons: [
      "Free credits are one-time only and outputs carry a watermark",
      "Credit burn rate can climb quickly on high-resolution iterations",
      "Not a replacement for a full multi-track NLE like Resolve or Premiere",
    ],
    alternatives: ["krea-ai", "pika", "luma-ai", "invideo-ai", "heygen", "veed", "google-flow", "adobe-firefly"],
    faqs: [
      {
        question: "Why do Gen-4 Turbo estimates differ between Runway pages?",
        answer:
          "The Gen-4 guide lists five credits per second for Turbo. The pricing page estimates 104 seconds for 625 credits, roughly six per second. Use the quoted cost for your selected model and duration before spending credits. Free accounts may have a different selection of models.",
        link: { href: "https://help.runwayml.com/hc/en-us/articles/37327109429011-Creating-with-Gen-4-Video", label: "Compare the Gen-4 generation rates" },
      },
      {
        question: "How much video can I make with 125 Runway credits?",
        answer:
          "Check the quote for a single generation in your account. At 25 credits per five-second shot, 125 buys five attempts. At 30 credits, it buys four with five credits left. If each usable shot takes two attempts, both budgets cover two finished shots.",
        link: { href: "https://help.runwayml.com/hc/en-us/articles/50404627334547-Free-plan-details", label: "Check free model access and watermark rules" },
      },
      {
        question: "Do Runway free credits renew every month?",
        answer:
          "No. Runway's Free plan provides 125 one-time credits to test the platform. Monthly recurring credits start on the Standard plan.",
      },
      {
        question: "Can I use Runway to edit normal YouTube videos?",
        answer:
          "Runway works best for generating AI B-roll, visual effects, and short clips. For assembling full multi-track YouTube videos, pair it with DaVinci Resolve, CapCut, or Premiere Pro.",
      },
    ],
    sourceUrl: "https://runwayml.com/pricing",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "opusclip",
    updatedAt: "2026-12-28",
    name: "OpusClip",
    aliases: ["Opus Clip", "Opus.pro"],
    monogram: "OC",
    accentColor: "#10b981",
    officialUrl: "https://www.opus.pro/",
    pricingUrl: "https://www.opus.pro/pricing",
    webAppUrl: "https://clip.opus.pro/",
    tagline:
      "AI video repurposing platform that turns long YouTube videos and podcasts into captioned viral Shorts automatically.",
    description:
      "OpusClip analyzes long talking-head videos, podcasts, and webinars to detect high-retention hooks, auto-reframe speakers to 9:16 vertical, add animated captions and AI B-roll, and score each clip for social performance.",
    bestFor:
      "Podcasters, YouTubers, and social media agencies scaling daily Shorts, Reels, and TikToks from long videos.",
    notFor:
      "Manual frame-accurate film editing or creators who want offline desktop control.",
    platforms: ["Web"],
    categories: ["ai", "online", "youtube", "beginners"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free plan includes 60 processing minutes per month with watermarked exports and 3-day clip retention.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: false,
    watermark: "Always on free",
    watermarkConditions:
      "Free tier adds an OpusClip watermark; Starter and Pro plans export watermark-free.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "60 free minutes/month (watermarked); Starter gives 150 min/mo and Pro gives 3,600 min/yr with team workspaces.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "60 minutes / month",
        region: "Global",
        notes: "AI clipping, auto captions, and active speaker framing with watermark.",
      },
      {
        plan: "Starter",
        price: "$15",
        currency: "USD",
        billingCycle: "Per month",
        region: "US",
        notes: "150 processing minutes/month, no watermark, AI B-roll, and brand templates.",
      },
      {
        plan: "Pro",
        price: "$29",
        currency: "USD",
        billingCycle: "Per month (or $14.50/mo billed annually)",
        region: "US",
        notes: "300 min/mo, team workspace, XML export to Premiere/Resolve, social scheduler.",
      },
    ],
    keyFeatures: [
      {
        title: "AI curation & Virality Score",
        detail:
          "Identifies standalone hooks and ranks candidate clips from a 1-hour podcast in minutes.",
      },
      {
        title: "Active speaker 9:16 reframing",
        detail:
          "Tracks faces across multi-camera podcast shots and switches layouts automatically.",
      },
      {
        title: "Export XML to Premiere & Resolve",
        detail:
          "Pro users can send rough AI cuts directly into desktop NLEs for final polish.",
      },
    ],
    quickSteps: [
      "Paste a YouTube link or upload a long podcast/interview video.",
      "Choose your caption template, clip duration target, and aspect ratio (9:16).",
      "Review generated clips, tweak transcript words, and download or schedule.",
    ],
    pros: [
      "Massive time-saver for turning one long video into 10+ vertical Shorts",
      "Strong active-speaker tracking and animated caption presets",
      "Pro plan supports Premiere/Resolve XML export and social scheduling",
    ],
    cons: [
      "Free plan adds a watermark and deletes clips after 3 days",
      "Works best on spoken/talking-head content rather than cinematic B-roll",
      "Credit-based minute limits require monitoring for high-volume channels",
    ],
    alternatives: ["vizard", "choppity", "descript", "capcut", "veed", "streamladder"],
    faqs: [
      {
        question: "What should I check before publishing a suggested highlight?",
        answer:
          "Play the sentences on either side of the cut. Restore any context the viewer needs, then check the vertical crop and subtitle timing on a phone.",
        link: {
          href: "/blog/youtube-and-shorts-editing-workflow#repurpose-shorts",
          label: "Finish the vertical cut",
        },
      },
      {
        question: "Does OpusClip have a watermark on the free plan?",
        answer:
          "Yes. The 60-minute free plan includes a watermark on exported clips. Upgrading to Starter or Pro removes the watermark.",
      },
      {
        question: "Can OpusClip export projects to Premiere Pro or DaVinci Resolve?",
        answer:
          "Yes, the Pro plan supports XML export so you can refine AI-selected clips inside Adobe Premiere Pro or DaVinci Resolve.",
      },
    ],
    sourceUrl: "https://www.opus.pro/pricing",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "heygen",
    name: "HeyGen",
    aliases: ["HeyGen AI", "HeyGen Avatar"],
    monogram: "HG",
    accentColor: "#6366f1",
    officialUrl: "https://www.heygen.com/",
    pricingUrl: "https://www.heygen.com/pricing",
    webAppUrl: "https://app.heygen.com/",
    tagline:
      "AI avatar video generator and lip-synced video translator for training, localization, and marketing videos.",
    description:
      "HeyGen creates presenter-led videos from text scripts using lifelike stock or custom digital twin avatars, and translates existing videos into 175+ languages with synchronized lip movement and voice cloning.",
    bestFor:
      "Marketing teams, course localization, and corporate training videos without booking studio shoots.",
    notFor:
      "Traditional camera-footage editing or free watermark-free video production.",
    platforms: ["Web"],
    categories: ["ai", "ai-generator", "online"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free tier yields ~3 short videos/month (up to 1 min each) with a HeyGen watermark.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "Free tier exports include a HeyGen watermark; Creator and higher plans remove it.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Free allows ~3 short watermarked videos/month; Creator gives 600 credits/mo (1080p) and Pro gives 1,000 credits/mo (4K).",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "~3 short videos/month (up to 1 min), watermarked.",
      },
      {
        plan: "Creator",
        price: "$24",
        currency: "USD",
        billingCycle: "Per month billed annually ($29 monthly)",
        region: "US",
        notes: "600 credits/month, videos up to 30 min, 1080p, no watermark.",
      },
      {
        plan: "Pro",
        price: "$41",
        currency: "USD",
        billingCycle: "Per month billed annually ($49 monthly)",
        region: "US",
        notes: "1,000 credits/month, 4K exports, Pro Voice Clones, and advanced avatar models.",
      },
      {
        plan: "Business / Team",
        price: "$149",
        currency: "USD",
        billingCycle: "Per month base seat (+$20/extra seat)",
        region: "US",
        notes: "Shared 1,500+ credit pool, 4K exports, and team workspace controls.",
      },
    ],
    keyFeatures: [
      {
        title: "Custom Digital Twin Avatars",
        detail:
          "Record a 2-minute webcam clip to create an AI avatar that speaks any typed script.",
      },
      {
        title: "Lip-synced Video Translation",
        detail:
          "Translate spoken videos across 175+ languages while matching your voice tone and lip motion.",
      },
      {
        title: "Slide-to-Video & Brand Kit",
        detail:
          "Import PowerPoint or PDF decks and add an AI presenter with consistent brand fonts and colors.",
      },
    ],
    quickSteps: [
      "Choose a stock AI avatar or record a short consent video to build your own.",
      "Type or paste your script, pick a voice/language, and add slides or B-roll.",
      "Click Submit to render the lip-synced avatar video in the cloud.",
    ],
    pros: [
      "Best-in-class lip sync for both AI avatars and multilingual video translation",
      "Unlimited avatar video generation on the Creator plan",
      "Simple slide-based web editor requires zero editing experience",
    ],
    cons: [
      "Free tier is limited to 720p with a watermark",
      "4K export requires the Team tier",
      "Not meant for editing real camera footage on a multi-track timeline",
    ],
    alternatives: ["hedra", "synthesia", "invideo-ai", "runway", "descript"],
    faqs: [
      {
        question: "Does HeyGen remove the watermark on the Creator plan?",
        answer:
          "Yes. Upgrading from Free to the Creator plan removes the HeyGen watermark and raises export resolution from 720p to 1080p.",
      },
      {
        question: "How many languages does HeyGen Video Translate support?",
        answer:
          "HeyGen supports translation across 175+ languages and dialects with automatic voice cloning and lip-sync adjustment.",
      },
    ],
    sourceUrl: "https://www.heygen.com/pricing",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "invideo-ai",
    updatedAt: "2026-12-31",
    detailIntro: {
      summary:
        "InVideo Editor lets you export your own manual edits without a watermark. InVideo AI uses credits for agent tasks and generated media.",
      link: {
        href: "/compare/runway-vs-invideo-ai",
        label: "Compare InVideo AI with Runway",
      },
      exportHeading: "Is InVideo AI free?",
    },
    name: "InVideo AI",
    aliases: ["InVideo", "invideo AI"],
    monogram: "IV",
    accentColor: "#2563eb",
    officialUrl: "https://invideo.io/",
    pricingUrl: "https://invideo.io/pricing/",
    webAppUrl: "https://ai.invideo.io/",
    tagline:
      "Prompt-to-video AI generator that writes scripts, adds voiceovers, pulls stock footage, and edits via text commands.",
    description:
      "InVideo AI turns a single text prompt into a complete narrated video with script, AI voiceover, licensed stock clips or generative scenes, subtitles, and background music — editable via simple chat instructions.",
    bestFor:
      "Faceless YouTube channels, marketers, and beginners turning ideas or blog posts into ready-to-post videos.",
    notFor:
      "Editors who need a guaranteed number of AI-generated clips on a fixed budget.",
    platforms: ["Web", "iOS", "Android"],
    categories: ["ai", "ai-generator", "online", "beginners"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Manual edits in InVideo Editor can export for free. AI agent tasks and generated media use credits.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "Conditional",
    watermarkConditions:
      "InVideo Editor supports unbranded manual exports. Check branding on the generated video download screen before committing to a plan.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Uses monthly generative credits (no rollover); credit burn depends on which AI video/image models you invoke.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Manual editing and export are free. Check the available AI credits in your account.",
      },
      {
        plan: "Basic / Starter",
        price: "$9–$20",
        currency: "USD",
        billingCycle: "Per month (lower on annual promos)",
        region: "US",
        notes: "Entry monthly credit pool (~190–400 credits) and watermark-free exports.",
      },
      {
        plan: "Pro / Plus",
        price: "$30–$60",
        currency: "USD",
        billingCycle: "Per month (discounted annually)",
        region: "US",
        notes: "1,000–2,000 monthly generative credits, clean exports, and frontier AI video models.",
      },
    ],
    keyFeatures: [
      {
        title: "Single-prompt full video creation",
        detail:
          "Generates script, voiceover, scene pacing, subtitles, and stock/AI visuals from one prompt.",
      },
      {
        title: "Chat-based magic box editing",
        detail:
          "Type commands like 'make the intro punchier' or 'change voice to British female' to revise scenes.",
      },
      {
        title: "Built-in licensed stock library",
        detail:
          "Paid tiers include iStock and Storyblocks footage so you don't need separate stock subscriptions.",
      },
    ],
    quickSteps: [
      "Enter a topic prompt and specify audience, tone, and video length.",
      "Let InVideo AI assemble the script, voiceover, and visual scenes.",
      "Use text prompts or the script editor to swap clips, then export MP4.",
    ],
    pros: [
      "Fastest zero-to-finished workflow for faceless explainer and YouTube videos",
      "Natural-language editing box is super approachable for non-editors",
      "Includes iStock licensing on paid plans",
    ],
    cons: [
      "Generation costs vary by model and clip length",
      "Less manual timeline control than CapCut, Clipchamp, or Resolve",
      "Generative AI scenes consume extra credits on higher workflows",
    ],
    alternatives: ["vadoo-ai", "runway", "heygen", "veed"],
    faqs: [
      {
        question: "Why check export settings before generating a full video?",
        answer:
          "Generation credits determine how much you can create. Export settings determine whether the file carries branding. Test a short prompt and download the result before using the rest of your allowance.",
      },
      {
        question: "Can I export from InVideo AI without a watermark for free?",
        answer:
          "Yes for manual edits in InVideo Editor. When you generate scenes or ask the agent to edit, check the credits required and the export preview for that project.",
      },
      {
        question: "Does InVideo AI work on mobile?",
        answer:
          "Yes, InVideo AI offers web access plus iOS and Android apps synced to your account.",
      },
    ],
    sourceUrl: "https://invideo.io/pricing/",
    checkedAt: "2026-12-24",
    testStatus: "official-docs",
  },
  {
    slug: "kapwing",
    updatedAt: "2026-12-28",
    detailIntro: {
      summary:
        "Kapwing is free for watermarked exports up to four minutes each at 720p, with 30 minutes of exports per month. Pro removes the watermark.",
      link: {
        href: "#pricing",
        label: "Compare free and paid plans",
      },
      exportHeading: "Is Kapwing free?",
      exportLink: {
        href: "/online-video-editors#no-watermark",
        label: "Compare Kapwing alternatives for watermark-free exports",
      },
      pricingHeading: "Kapwing pricing per member",
    },
    name: "Kapwing",
    aliases: ["Kapwing Studio"],
    monogram: "KP",
    accentColor: "#0f766e",
    officialUrl: "https://www.kapwing.com/",
    pricingUrl: "https://www.kapwing.com/pricing",
    webAppUrl: "https://www.kapwing.com/studio",
    tagline:
      "Collaborative browser video editor built for social teams, auto-subtitles, resizing, and quick meme/clip workflows.",
    description:
      "Kapwing is a cloud-based collaborative video editor tailored for marketing and social teams. It combines timeline editing, Smart Cut silence removal, multi-language auto subtitles, brand kits, and real-time shared workspaces directly in Chrome or Safari.",
    bestFor:
      "Social media teams collaborating in the browser on captioned clips, memes, and multi-aspect exports.",
    notFor:
      "Creators who need a free export without a watermark or want to edit offline.",
    platforms: ["Web"],
    categories: ["online", "ai", "beginners"],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary:
      "Free tier exports up to 720p (4-min max per video, 30 min/month total, 3-day project storage) with a Kapwing watermark.",
    freeExportMax: "720p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions:
      "Free exports include a Kapwing watermark; Pro and Business remove watermarks and unlock 4K.",
    accountRequired: "Optional",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota:
      "Free includes 10 one-time AI credits; Pro includes 1,000 AI credits/month and Business includes 4,000 AI credits/month.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "720p exports up to 4 min (30 min/mo), 3-day storage, 10 AI credits, watermarked.",
      },
      {
        plan: "Pro",
        price: "$16",
        currency: "USD",
        billingCycle: "Per member per month, billed annually ($24 on monthly billing)",
        region: "US",
        notes: "No watermark, 4K exports up to 2 hours, 1,000 AI credits/mo, 200 GB storage, Brand Kit.",
      },
      {
        plan: "Business",
        price: "$50",
        currency: "USD",
        billingCycle: "Per member per month, billed annually ($64 on monthly billing)",
        region: "US",
        notes: "4,000 AI credits/mo, 800 GB storage, custom voice clones, and lip-sync tools.",
      },
    ],
    keyFeatures: [
      {
        title: "Real-time team collaboration",
        detail:
          "Share project links like Google Docs so teammates can review, comment, and edit together.",
      },
      {
        title: "Smart Cut & text-based trimming",
        detail:
          "Automatically detect and delete silences or trim video by editing the transcript.",
      },
      {
        title: "One-click social aspect resizing",
        detail:
          "Repurpose 16:9 videos into 9:16 Reels or 1:1 feeds with safe-zone overlays.",
      },
    ],
    quickSteps: [
      "Open Kapwing Studio in your browser and upload footage or paste a URL.",
      "Run Auto Subtitles or Smart Cut to tighten pacing and style captions.",
      "Export MP4 (upgrade to Pro to remove the watermark and unlock 1080p/4K).",
    ],
    pros: [
      "Clean, responsive browser workspace with real-time team collaboration",
      "Excellent subtitle styling, resizing, and social safe-zone tools",
      "No software install required — works on Chromebooks, Mac, and Windows",
    ],
    cons: [
      "Free tier limits exports to 720p, 4 minutes, and adds a watermark",
      "Monthly per-seat pricing adds up for larger teams",
      "Large 4K uploads depend on internet bandwidth",
    ],
    alternatives: ["veed", "clipchamp", "canva", "ezgif"],
    faqs: [
      {
        question: "How much does Kapwing Pro cost for a team?",
        answer:
          "Pro costs $16 per member per month billed annually, or $24 per member on monthly billing. For three members that is $576 per year upfront or $72 on each monthly invoice.",
        link: {
          href: "https://www.kapwing.com/help/subscription-faq-2/",
          label: "Check Kapwing’s billing examples",
        },
      },
      {
        question: "How long can a free Kapwing video be?",
        answer:
          "Each video can run up to four minutes. For a longer project, trim the timeline or check the paid plan limits before you start editing.",
      },
      {
        question: "Does Kapwing have a watermark on free exports?",
        answer:
          "Yes. Even a short clip made entirely from your own footage carries a watermark on the free plan. Pro and Business allow exports without it.",
      },
      {
        question: "Which free Kapwing alternatives can export without a watermark?",
        answer:
          "For a straightforward cut, try Clipchamp with a personal Microsoft account. You can export your own footage with free assets at up to 1080p. For a layout with graphics, Canva Free can export without a watermark when you use your own media and free elements.",
        link: {
          href: "/software/clipchamp#export-limits",
          label: "Check Clipchamp’s free export rules",
        },
      },
      {
        question: "Can I export a five-minute video if I have all 30 free minutes left?",
        answer:
          "No. Kapwing Free limits each export to four minutes at up to 720p. The monthly allowance counts the total duration across exports. To keep a five-minute edit in one file, check another editor or compare paid plans.",
        link: {
          href: "#pricing",
          label: "Compare Kapwing plans",
        },
      },
    ],
    sourceUrl: "https://www.kapwing.com/pricing",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "openshot",
    updatedAt: "2026-12-28",
    detailIntro: {
      summary:
        "OpenShot is free on Windows, Mac and Linux. You can export a finished video, including 4K, without a watermark or an account.",
      link: {
        href: "/best-free-video-editing-software#no-watermark",
        label: "Compare free editors with no watermark",
      },
      exportHeading: "OpenShot watermark and export limits",
    },
    name: "OpenShot",
    aliases: ["OpenShot Video Editor"],
    monogram: "OS",
    accentColor: "#0284c7",
    officialUrl: "https://www.openshot.org/",
    pricingUrl: "https://www.openshot.org/download/",
    tagline:
      "Simple, free, open-source desktop video editor for Windows, macOS, and Linux with zero watermarks or accounts.",
    description:
      "OpenShot is a cross-platform open-source video editor built for simplicity. It offers unlimited tracks, drag-and-drop transitions, keyframe animations, and 4K export without accounts, subscriptions, or watermarks.",
    bestFor:
      "Beginners, students, and Linux/Windows/Mac users who want a simple, completely free offline editor.",
    notFor:
      "Heavy 4K multi-camera commercial timelines or creators needing built-in AI captions.",
    platforms: ["Windows", "macOS", "Linux"],
    categories: ["free", "open-source", "beginners"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "100% free GPLv3 open-source desktop software with unlimited tracks, 4K export, and zero watermarks.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "OpenShot does not insert a logo during export. Check the upper video tracks for transparent images if a graphic covers the edit.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: false,
    aiQuota: "No built-in AI tools; offline local editing only.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "OpenShot (Open Source)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Full desktop app on Windows, macOS, Linux, and ChromeOS.",
      },
    ],
    keyFeatures: [
      {
        title: "Beginner-friendly drag-and-drop UI",
        detail:
          "Simpler layout than Kdenlive or Resolve, making basic cuts, fades, and titles fast to learn.",
      },
      {
        title: "Unlimited tracks & keyframe curves",
        detail:
          "Stack audio, video, and overlay images with basic animation keyframes and slow-motion controls.",
      },
      {
        title: "Built-in title templates & 3D Blender integration",
        detail:
          "Includes SVG title templates and optional animated 3D titles powered by Blender.",
      },
    ],
    quickSteps: [
      "Download OpenShot for Windows, macOS, or Linux — no signup needed.",
      "Drag clips onto the timeline, trim edges, and drop transitions between clips.",
      "Click Export Video, pick MP4 (H.264) at 1080p or 4K, and render locally.",
    ],
    pros: [
      "100% free, open-source, no account, and no watermark",
      "Easier first-day interface than Kdenlive or DaVinci Resolve",
      "Cross-platform support including Linux and ChromeOS",
    ],
    cons: [
      "Can feel sluggish or unstable on long, complex 4K timelines",
      "No built-in auto captions or AI editing tools",
      "Smaller effects and color grading toolset than Kdenlive or Resolve",
    ],
    alternatives: ["videopad", "minitool-moviemaker", "vsdc", "shotcut", "kdenlive", "clipchamp"],
    requirements: {
      heading: "OpenShot system requirements",
      rows: [
        [
          "Processor",
          "OpenShot 4.3 lists a 64-bit CPU with at least two cores and recommends six or more.",
        ],
        [
          "Memory",
          "The minimum is 4 GB of RAM. OpenShot recommends at least 16 GB.",
        ],
        [
          "Disk space",
          "Allow 1 GB for installation and use. The project recommends keeping at least 50 GB available for media. Check your footage size before importing.",
        ],
      ],
      sources: [
        {
          label: "OpenShot hardware and operating system guide",
          href: "https://www.openshot.org/files/user-guide/introduction.html",
        },
      ],
    },
    faqs: [
      {
        question: "Does OpenShot have a watermark?",
        answer:
          "No. OpenShot exports videos for free without adding a watermark. If you see a logo, check the original clip and any image or title tracks above it.",
        link: {
          href: "/blog/video-editor-watermark-traps-explained#clean-4k-desktop",
          label: "Trace a logo in an exported video",
        },
      },
      {
        question: "Can I edit HD video in OpenShot with 4 GB of RAM?",
        answer:
          "Four gigabytes meets the memory minimum. Try a short HD clip with a title and a transition, then preview and export it. If playback stalls, compare the same clip in an editor with proxy controls.",
        link: {
          href: "/categories/windows-video-editors",
          label: "Compare editors for older Windows PCs",
        },
      },
      {
        question: "OpenShot vs Shotcut: which should I try on an older laptop?",
        answer:
          "Start with OpenShot for a short sequence of cuts and titles. Try Shotcut if you want to reduce preview resolution and use proxy files. For a longer project, Kdenlive can generate proxies automatically.",
        link: { href: "/software/shotcut", label: "See Shotcut preview settings" },
      },
    ],
    sourceUrl: "https://www.openshot.org/features/",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "blender",
    updatedAt: "2026-12-31",
    detailIntro: {
      summary:
        "Use Blender’s Video Sequence Editor (VSE) to cut footage, sync audio and combine live video with rendered animation on one timeline.",
      link: {
        href: "/categories/open-source-video-editors",
        label: "Compare open-source video editors",
      },
      exportHeading: "Is Blender good for video editing?",
    },
    name: "Blender (VSE)",
    aliases: ["Blender Video Sequence Editor", "Blender"],
    monogram: "BL",
    accentColor: "#ea580c",
    officialUrl: "https://www.blender.org/",
    pricingUrl: "https://www.blender.org/download/",
    tagline:
      "Free open-source 3D, VFX, motion graphics, and multi-track Video Sequence Editor for power users.",
    description:
      "Best known as the world's leading free 3D creation suite, Blender also ships with a capable built-in Video Sequence Editor (VSE) with up to 128 channels, speed control, adjustment layers, chroma keying, and direct 3D/VFX compositing.",
    bestFor:
      "3D artists, VFX creators, and open-source power users combining CGI, motion graphics, and video cuts.",
    notFor:
      "Casual beginners looking for quick templates, auto captions, or simple drag-and-drop editing.",
    platforms: ["Windows", "macOS", "Linux"],
    categories: ["free", "open-source", "professional"],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary:
      "100% free and open-source forever with full 3D, compositing, VFX, and 4K+ video export.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Blender leaves its brand off rendered frames. The metadata stamp option can put the filename or frame number on the image.",
    accountRequired: "No",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: false,
    aiQuota: "No cloud AI subscriptions; extensible via Python add-ons.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Blender (Open Source)",
        price: "$0",
        currency: "USD",
        billingCycle: "Free forever",
        region: "Global",
        notes: "Complete 3D, VFX, motion tracking, compositing, and Video Sequence Editor suite.",
      },
    ],
    keyFeatures: [
      {
        title: "Up to 128 timeline channels",
        detail:
          "Layer video, audio, images, masks, adjustment layers, and live 3D scenes directly on the timeline.",
      },
      {
        title: "Node-based VFX & motion tracking",
        detail:
          "Track camera motion, composite 3D objects into live footage, and grade with Blender's Compositor.",
      },
      {
        title: "Audio mixing & waveform visualization",
        detail:
          "Keyframable volume, pitch, panning, and sync tools built into the VSE workspace.",
      },
    ],
    quickSteps: [
      "Open Blender and choose File > New > Video Editing to launch the VSE workspace.",
      "Add movie or audio strips, cut with K, and apply adjustment or transform strips.",
      "Configure FFmpeg Video / MPEG-4 output in Render Properties and render animation.",
    ],
    pros: [
      "100% free, open-source, and unmatched when combining 3D/VFX with video",
      "Cross-platform native performance on Windows, macOS, and Linux",
      "Zero watermarks, accounts, or licensing restrictions",
    ],
    cons: [
      "Steep learning curve if you only want straightforward video editing",
      "VSE lacks modern NLE conveniences like auto captions and magnetic timelines",
      "Render setup requires configuring FFmpeg container/codec settings",
    ],
    alternatives: ["cinema-4d", "houdini", "natron", "davinci-resolve", "kdenlive", "shotcut"],
    faqs: [
      {
        question: "Do I need to learn 3D modeling to cut a video in Blender?",
        answer:
          "No. Start a Video Editing project, add movie and sound strips to the Sequencer and trim them on the timeline. You can finish the cut without building a 3D scene.",
      },
      {
        question: "What is the Blender VSE?",
        answer:
          "VSE stands for Video Sequence Editor. It is Blender’s timeline for arranging clips and sound. For example, place two shots end to end, add a sound strip and line it up with the cut.",
        link: {
          href: "/software/openshot#overview",
          label: "Compare a simpler timeline in OpenShot",
        },
      },
      {
        question: "Blender vs DaVinci Resolve: which is better for editing?",
        answer:
          "DaVinci Resolve is a far faster and more complete traditional video editor and color grader. Choose Blender when your workflow centers on 3D animation, CGI, or pure open-source software.",
      },
    ],
    sourceUrl: "https://www.blender.org/features/video-editing/",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
  {
    slug: "premiere-elements",
    updatedAt: "2026-12-28",
    detailIntro: {
      summary:
        "Premiere Elements uses a three-year license paid upfront. Compare that term with Premiere Pro’s recurring subscription before choosing an Adobe editor.",
      link: {
        href: "/blog/one-time-purchase-vs-subscription-video-editors",
        label: "Compare license costs over time",
      },
      pricingHeading: "Adobe Premiere Elements price and license term",
    },
    name: "Adobe Premiere Elements",
    aliases: ["Premiere Elements", "Adobe Elements"],
    monogram: "PE",
    accentColor: "#6d28d9",
    officialUrl: "https://www.adobe.com/products/premiere-elements.html",
    pricingUrl: "https://www.adobe.com/products/premiere-elements.html",
    tagline:
      "Guided consumer video editor from Adobe with a one-time 3-year license instead of Creative Cloud monthly billing.",
    description:
      "Adobe Premiere Elements strips away Premiere Pro's complexity into Quick, Guided, and Expert modes, offering step-by-step edits, automatic highlight reels, motion tracking, and AI-powered framing on a fixed-term one-time purchase.",
    bestFor:
      "Home movie makers, families, and beginners who want Adobe's guided editing without a monthly subscription.",
    notFor:
      "Pro editors needing multi-cam/Lumetri depth or anyone wanting a free editor.",
    platforms: ["Windows", "macOS"],
    categories: ["beginners"],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary:
      "7-day free trial with watermarked exports; full access requires a one-time 3-year license.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Trial only",
    watermarkConditions:
      "7-day trial adds a watermark; paid license exports clean up to 4K.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: false,
    aiQuota:
      "Includes Adobe Sensei AI features (Smart Trim, Auto Reframe, color match) locally with no credit limits.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Premiere Elements (3-Year License)",
        price: "$99.99",
        currency: "USD",
        billingCycle: "One-time (3-year non-renewing license)",
        region: "US",
        notes: "Standalone desktop license for Windows or macOS; no recurring monthly billing.",
      },
    ],
    keyFeatures: [
      {
        title: "Quick, Guided & Advanced modes",
        detail:
          "Start with interactive step-by-step Guided Edits and graduate to multi-track timelines at your own pace.",
      },
      {
        title: "Adobe Sensei Smart Trim & Auto Reframe",
        detail:
          "Automatically cuts dull sections and reframes subjects for vertical or square social formats.",
      },
      {
        title: "No recurring Creative Cloud subscription",
        detail:
          "Fixed $99.99 one-time payment covers a 3-year desktop license without auto-renewal.",
      },
    ],
    quickSteps: [
      "Import clips into Elements Organizer and launch Premiere Elements.",
      "Pick Guided mode for step-by-step effects or Quick/Advanced for timeline cuts.",
      "Export to 1080p or 4K MP4 for local sharing or YouTube.",
    ],
    pros: [
      "No monthly Creative Cloud subscription required",
      "Excellent Guided Edits teach beginners step by step",
      "Solid color match, stabilization, and audio cleanup powered by Adobe Sensei",
    ],
    cons: [
      "License expires after 3 years rather than being truly perpetual",
      "Lacks Premiere Pro's text-based editing and advanced caption tools",
      "Free editors like iMovie, Clipchamp, and Resolve cover many consumer needs for $0",
    ],
    alternatives: ["imovie", "filmora", "davinci-resolve"],
    faqs: [
      {
        question: "Does Premiere Elements expire after three years?",
        answer:
          "Yes. The license ends after three years and does not renew automatically. Export finished videos and keep copies of the original media before the term ends.",
      },
      {
        question: "What is the difference between Premiere Pro and Premiere Elements?",
        answer:
          "Adobe Premiere Elements offers Guided Edits for home videos. Its three-year license starts when you redeem it and ends without automatic renewal. Premiere Pro is a separate professional editor available by subscription.",
        link: {
          href: "/software/adobe-premiere#pricing",
          label: "Compare Premiere Pro subscription plans",
        },
      },
      {
        question: "Does Premiere Elements work on Mac and Windows?",
        answer:
          "Yes. Premiere Elements runs natively on both Windows and macOS (including Apple Silicon).",
      },
    ],
    sourceUrl: "https://www.adobe.com/products/premiere-elements/faq.html",
    checkedAt: "2026-12-28",
    testStatus: "official-docs",
  },
];
