import type { SoftwareEditor } from "./software";

export const CREATOR_EDITORS: SoftwareEditor[] = [
  {
    slug: "screenpal",
    name: "ScreenPal",
    aliases: [
      "Screencast-O-Matic",
      "ScreenPal Video Editor"
    ],
    monogram: "SP",
    accentColor: "#10599B",
    officialUrl: "https://screenpal.com/video-editor",
    pricingUrl: "https://screenpal.com/plans",
    detailIntro: {
      seoTitle: "ScreenPal Video Editor: Free Export & Limits",
      summary: "Can ScreenPal export 4K without a watermark? Compare the free recorder’s 15-minute cap with editing an existing video and saving an MP4.",
      overviewHeading: "How long can you record with ScreenPal?",
      link: {
        href: "/software/obs-studio#features",
        label: "Compare OBS for long recordings"
      },
      exportHeading: "ScreenPal free exports and watermarks",
      pricingHeading: "ScreenPal pricing for longer recordings"
    },
    tagline: "Record a walkthrough and fix a missed step with narration.",
    description: "ScreenPal (formerly Screencast-O-Matic) limits free captures to 15 minutes each. If you already have a screen capture, open it in the editor and trim the pauses. For a software lesson, zoom in on the controls or highlight the one button that matters, then record a clearer explanation.",
    bestFor: "Teachers and support teams turning a desktop recording into a short lesson.",
    notFor: "Recording an uninterrupted hour with the free recorder or switching live camera feeds.",
    platforms: [
      "Windows",
      "macOS",
      "Web",
      "iOS",
      "Android"
    ],
    categories: [
      "screen-recording",
      "beginners",
      "free"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "Record up to 15 minutes per video. The free editor lists 720p, 1080p and 4K file exports. Check the output options on your device.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "ScreenPal lists watermark-free output in its free video editor. A hosted link and a local video file have different sharing requirements.",
    accountRequired: "Optional",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Solo Deluxe lists speech-to-text captions. Solo MAX adds transcriptions, text-based video editing and AI background removal. Check the plan before relying on an automated step.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Ongoing",
        notes: "Local editing without an account. A 15-minute recording limit applies to each free capture.",
        source: {
          href: "https://support.screenpal.com/portal/en/kb/articles/is-there-a-15-minute-recording-limit-for-deluxe-premier-or-max-plans",
          label: "Check the free recording limit"
        }
      },
      {
        plan: "Solo Deluxe",
        price: "$48",
        currency: "USD",
        billingCycle: "Billed annually",
        notes: "Equivalent to $4 per month at the regular rate. Includes longer recordings and speech-to-text captions. A promotional first term may cost less."
      },
      {
        plan: "Solo MAX",
        price: "$120",
        currency: "USD",
        billingCycle: "Billed annually",
        notes: "Equivalent to $10 per month at the regular rate. Choose this tier for transcript editing or AI dubbing. Check the renewal price at checkout."
      }
    ],
    keyFeatures: [
      {
        title: "Cut a mistake",
        detail: "Remove a failed login attempt or dead time between clicks without recording the whole lesson again."
      },
      {
        title: "Call out a control",
        detail: "Crop empty space, then use a shape or highlight to make the next click visible on a phone."
      },
      {
        title: "Replace narration",
        detail: "Record a new voiceover while keeping the original cursor movement. Listen for overlaps with the old audio."
      }
    ],
    quickSteps: [
      "Open an existing capture or record one short task. Leave a pause before the first click.",
      "Trim the pause, highlight the control and record the explanation over the action.",
      "Save an MP4. Check small text and voice timing at the size your viewers will use."
    ],
    pros: [
      "The free editor offers clean local exports.",
      "You can correct narration after capture."
    ],
    cons: [
      "Free recordings stop at 15 minutes each.",
      "Automated captions depend on the plan."
    ],
    alternatives: [
      "obs-studio",
      "vmaker",
      "loom",
      "camtasia"
    ],
    faqs: [
      {
        question: "Does the ScreenPal video editor add a watermark?",
        answer: "ScreenPal lists no watermark on free video editor exports, including local files."
      },
      {
        question: "Can I edit a recording longer than 15 minutes?",
        answer: "The published 15-minute limit applies to recording. It does not establish a maximum length for imported files. Test a representative file before editing a full lecture.",
        link: {
          href: "https://support.screenpal.com/portal/en/kb/articles/is-there-a-15-minute-recording-limit-for-deluxe-premier-or-max-plans",
          label: "Read ScreenPal’s recording policy"
        }
      },
      {
        question: "Does ScreenPal work on Chromebook?",
        answer: "Use the online recorder and editor. Support for the old Chromebook app ended on August 27, 2026.",
        link: {
          href: "https://support.screenpal.com/portal/en/kb/articles/screenpal-chromebook-app-retirement",
          label: "See the Chromebook replacement tools"
        }
      },
      {
        question: "ScreenPal vs Loom: which should I use for a tutorial?",
        answer: "Choose ScreenPal if you want to correct the voiceover and deliver an MP4. For a quick link to a teammate, compare Loom’s recording and storage limits.",
        link: {
          href: "/software/loom#export-limits",
          label: "Check Loom’s free limits"
        }
      },
      {
        question: "Which ScreenPal plan includes automatic captions?",
        answer: "For a captioned tutorial, Solo Deluxe lists AI speech-to-text captions. For a transcript you can use to edit the recording, compare Solo MAX. The free 4K file export does not establish access to these tools.",
        link: {
          href: "https://screenpal.com/plans",
          label: "Compare ScreenPal caption tools"
        }
      }
    ],
    sourceUrl: "https://screenpal.com/video-editor",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-29",
    testStatus: "official-docs"
  },
  {
    slug: "alight-motion",
    appleSiliconOnly: true,
    name: "Alight Motion",
    aliases: [
      "Alight Motion Video Editor",
      "Alight Creative"
    ],
    monogram: "AM",
    accentColor: "#086C60",
    officialUrl: "https://alightmotion.com/",
    pricingUrl: "https://apps.apple.com/us/app/alight-motion/id1459833443",
    detailIntro: {
      seoTitle: "Alight Motion: Keyframes, Watermark & Pricing",
      summary: "Learn how Alight Motion keyframes work, why free MP4 exports show a watermark and when a phone animation needs a subscription.",
      overviewHeading: "How to animate a title in Alight Motion",
      link: {
        href: "/software/capcut#features",
        label: "Compare CapCut for social cuts"
      },
      exportHeading: "Alight Motion watermark and export formats",
      pricingHeading: "Alight Motion free vs paid membership",
      exportLink: {
        href: "/blog/video-editor-watermark-traps-explained",
        label: "Check watermarks before combining clips"
      }
    },
    tagline: "Animate a title one layer at a time on a phone or tablet.",
    description: "For a score graphic that follows a player, place the number and the name on separate layers. Set a position keyframe at each change of direction. Adjust the easing so the label slows down as it arrives, then check the motion against the original clip.",
    bestFor: "Creators animating text, logos and overlays with precise timing.",
    notFor: "Finishing a clean client deliverable without a membership or cutting hours of interview footage.",
    platforms: [
      "iOS",
      "iPadOS",
      "Android",
      "macOS"
    ],
    categories: [
      "mobile"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "The basic editor is free. Videos made with the free version carry a watermark. Mac support is for Apple silicon.",
    freeExportMax: "Not verified",
    outputSources: [
      { href: "https://support.alightmotion.com/hc/en-us/articles/10537513451793-Performance-Guide", label: "Alight Motion resolution guidance" },
      { href: "https://support.alightmotion.com/hc/en-us/articles/10537514944785-I-can-t-export-my-project-What-should-I-do", label: "Export troubleshooting" },
    ],
    outputNote: "Alight Motion warns that projects above 1080p can strain even powerful devices. Render the section with the most layers first. If it fails, try the same section at 1080p before changing effects. The performance guide gives no separate free export ceiling.",
    supports1080p: null,
    supports4k: null,
    watermark: "Always on free",
    watermarkConditions: "A paid membership removes the Alight Motion watermark from projects. Export a fresh copy after activating your subscription.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: null,
    autoCaptions: null,
    aiQuota: "The membership covers premium effects and watermark removal. Automatic captions and a generative AI allowance are unconfirmed.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Basic",
        price: "$0",
        currency: "USD",
        billingCycle: "Ongoing",
        notes: "Basic editing tools with a watermark on video output."
      },
      {
        plan: "Weekly membership (US iOS)",
        price: "$4.99",
        currency: "USD",
        billingCycle: "Weekly, auto-renewing",
        notes: "One US App Store offer. Membership removes the video watermark and adds premium effects.",
        source: {
          href: "https://support.alightmotion.com/hc/en-us/articles/10537454334993-How-can-I-remove-the-Alight-Motion-watermark",
          label: "Check membership benefits"
        }
      },
      {
        plan: "Monthly membership (US iOS)",
        price: "$6.99",
        currency: "USD",
        billingCycle: "Monthly, auto-renewing",
        notes: "Compare the full renewal period before subscribing. Offers vary by account, platform and region.",
        source: {
          href: "https://apps.apple.com/us/app/alight-motion/id1459833443",
          label: "See US iOS offers"
        }
      }
    ],
    keyFeatures: [
      {
        title: "Keyframe animation",
        detail: "Animate position and scale separately so a title can settle into place before it expands."
      },
      {
        title: "Layer parenting",
        detail: "Link a label and its background to move them together while keeping text editable."
      },
      {
        title: "Output formats",
        detail: "Choose MP4 for a video, GIF for a short loop or a PNG sequence for frame-by-frame work."
      }
    ],
    quickSteps: [
      "Import a short clip and place the text on its own layer.",
      "Set the start and end positions, then adjust the timing curve and preview at normal speed.",
      "Export a short MP4 and check both the motion and the watermark before preparing the final file."
    ],
    pros: [
      "Layer controls keep graphics editable.",
      "Easing curves give precise control over movement."
    ],
    cons: [
      "Free video exports show branding.",
      "Layered projects take time to set up."
    ],
    alternatives: [
      "node-video",
      "cute-cut",
      "motion-ninja",
      "vivacut",
      "flipaclip",
      "capcut",
      "instagram-edits",
      "inshot"
    ],
    faqs: [
      {
        question: "Why does export fail at 1080p even when the project plays?",
        answer: "Close other apps, then long-press the project thumbnail in the project list. Tap Export and open the arrow next to Video. Try a lower frame rate first, then lower the Quality slider if needed. Keeping the dimensions fixed helps isolate a resource problem before reducing resolution.",
        link: {
          href: "https://support.alightmotion.com/hc/en-us/articles/16145508130577-The-app-crashed-during-export-What-should-I-do",
          label: "Alight Motion export troubleshooting"
        }
      },
      {
        question: "How do I remove the Alight Motion watermark?",
        answer: "The official option is a paid subscription. Confirm that the membership is active before exporting the finished project.",
        link: {
          href: "https://support.alightmotion.com/hc/en-us/articles/10537454334993-How-can-I-remove-the-Alight-Motion-watermark",
          label: "Read Alight Motion’s watermark guide"
        }
      },
      {
        question: "Can I edit for free on both iPhone and Android?",
        answer: "Basic editing is free with branded video output. Check the subscription offer on the device you plan to use."
      },
      {
        question: "Can I run the app on a Mac?",
        answer: "The developer lists Macs with Apple silicon alongside iPhone, iPad and Android. Check compatibility before moving a project.",
        link: {
          href: "https://alightmotion.com/",
          label: "See supported devices"
        }
      },
      {
        question: "Alight Motion vs CapCut: which suits animated titles?",
        answer: "Choose Alight Motion when individual letters or shapes need their own timing curves. For a quick social edit with captions, compare CapCut.",
        link: {
          href: "/software/capcut#export-limits",
          label: "Check CapCut export restrictions"
        }
      },
      {
        question: "Why can a 4K animation fail to export?",
        answer: "The performance guide warns that projects above 1080p can strain a phone. Try a few seconds with all layers visible at the delivery resolution. The guide does not establish a free 4K export allowance.",
        link: {
          href: "https://support.alightmotion.com/hc/en-us/articles/10537513451793-Performance-Guide",
          label: "Check Alight Motion performance tips"
        }
      }
    ],
    sourceUrl: "https://support.alightmotion.com/hc/en-us/articles/10537454334993-How-can-I-remove-the-Alight-Motion-watermark",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "official-docs",
    androidUrl: "https://play.google.com/store/apps/details?id=com.alightcreative.motion&hl=en_US"
  },
  {
    slug: "wevideo",
    name: "WeVideo",
    aliases: [
      "WeVideo Free",
      "WeVideo for Chromebook"
    ],
    monogram: "WV",
    accentColor: "#185AB3",
    officialUrl: "https://www.wevideo.com/video-creation/online-video-editor",
    pricingUrl: "https://www.wevideo.com/pricing",
    detailIntro: {
      seoTitle: "WeVideo for Chromebook: Free Plan & Pricing",
      summary: "Check WeVideo free publishing minutes, the 480p limit and watermark on Chromebook. Compare Power and Unlimited with school access.",
      overviewHeading: "Can you finish a Chromebook assignment in WeVideo?",
      link: {
        href: "/software/clipchamp#features",
        label: "Compare Clipchamp for browser editing"
      },
      exportHeading: "WeVideo free publishing limits and watermark",
      pricingHeading: "WeVideo pricing for personal accounts"
    },
    tagline: "Plan a classroom video around the final submission.",
    description: "A two-minute draft and a three-minute final video use all five publishing minutes on a personal Free account. Review the draft inside the editor first. If the teacher needs a clean HD file, check school access before starting.",
    bestFor: "Students cutting short narrated assignments in a Chromebook browser.",
    notFor: "Anyone who needs repeated HD exports on a free personal account.",
    platforms: [
      "Web",
      "iOS",
      "iPadOS",
      "Android"
    ],
    categories: [
      "mobile",
      "online",
      "beginners"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "Five minutes of publishing per month, 1 GB of storage and up to 480p on personal Free.",
    freeExportMax: "480p",
    supports1080p: true,
    supports4k: true,
    watermark: "Always on free",
    watermarkConditions: "Free videos carry a WeVideo watermark. Upgrade to a paid plan and publish again for a clean version. For classroom projects, check the school license first.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: null,
    autoCaptions: null,
    aiQuota: "Check the tools enabled by your plan or school administrator.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Ongoing",
        notes: "Five publishing minutes per month. A second version uses more time."
      },
      {
        plan: "Power",
        price: "$59.88",
        currency: "USD",
        billingCycle: "Billed annually",
        notes: "Equivalent to $4.99 per month. Includes 30 publishing minutes a month, 20 GB of storage and 720p. Unlimited lists up to 4K."
      },
      {
        plan: "Unlimited",
        price: "$95.88",
        currency: "USD",
        billingCycle: "Billed annually",
        notes: "Equivalent to $7.99 per month. A single month costs $15.99. Unlimited publishing time and up to 4K make this the first individual tier to consider for a 1080p or 4K delivery.",
        source: {
          href: "https://www.wevideo.com/pricing",
          label: "Compare WeVideo resolution limits"
        }
      }
    ],
    keyFeatures: [
      {
        title: "Browser editing",
        detail: "Sign in on the Chromebook you will use in class and check that uploads are allowed."
      },
      {
        title: "Narrated slides",
        detail: "Arrange images first, then trim each slide to the length of its spoken explanation."
      },
      {
        title: "Publishing budget",
        detail: "Check the remaining minutes before publishing a revision for grading."
      }
    ],
    quickSteps: [
      "Open the school invitation or choose a personal account. Confirm the required resolution.",
      "Upload a small sample on school Wi-Fi and preview the voice track before importing the full project.",
      "Review the timeline with classmates, then publish once and open the submission link as a viewer."
    ],
    pros: [
      "Works in a Chromebook browser.",
      "Personal publishing allowances are listed in minutes."
    ],
    cons: [
      "Free output is branded and limited to 480p.",
      "A revised publication can exhaust the monthly allowance."
    ],
    alternatives: [
      "clipchamp",
      "adobe-express",
      "screenpal"
    ],
    faqs: [
      {
        question: "Is WeVideo free for students?",
        answer: "A personal Free account is available. Ask your teacher which account to sign into before assuming a school license applies.",
        link: {
          href: "https://www.wevideo.com/devices/chromebook",
          label: "WeVideo on Chromebooks"
        }
      },
      {
        question: "How do I remove the WeVideo watermark?",
        answer: "The personal Free plan adds branding, including on Chromebook. Power is the first paid individual tier. Re-export from the original project after upgrading. Check the required resolution before choosing Power.",
        link: {
          href: "https://www.wevideo.com/video-creation/online-video-editor",
          label: "Read WeVideo’s watermark policy"
        }
      },
      {
        question: "Can I edit for more than five minutes?",
        answer: "The monthly limit measures published video duration. Time spent trimming and previewing a draft is separate.",
        link: {
          href: "https://www.wevideo.com/pricing",
          label: "Compare personal plan limits"
        }
      },
      {
        question: "WeVideo vs Clipchamp: which can deliver a free 1080p assignment?",
        answer: "WeVideo personal Free tops out at 480p and Power at 720p. If school policy allows a personal account, Clipchamp offers free 1080p with your own media and free stock. Check your school license first.",
        link: {
          href: "/software/clipchamp#export-limits",
          label: "Review Clipchamp free exports"
        }
      },
      {
        question: "Can I edit a WeVideo project on a phone?",
        answer: "WeVideo offers iPhone, iPad and Android apps. For a school assignment, check which app and account the teacher expects before recording the full project.",
        link: {
          href: "https://www.wevideo.com/devices/android",
          label: "See WeVideo for Android"
        }
      }
    ],
    sourceUrl: "https://www.wevideo.com/pricing",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-29",
    testStatus: "official-docs"
  },
  {
    slug: "instagram-edits",
    appleSiliconOnly: true,
    name: "Edits by Instagram",
    aliases: [
      "Instagram Edits",
      "Edits App",
      "Edits Video Editor"
    ],
    monogram: "Ed",
    accentColor: "#8137AF",
    officialUrl: "https://edits.instagram.com/",
    pricingUrl: "https://apps.apple.com/us/app/edits-video-editor/id6738967378",
    detailIntro: {
      seoTitle: "Instagram Edits App: Reels, 4K & Watermarks",
      summary: "Compare Instagram Edits vs CapCut for Reels. Check free 4K export, Mac compatibility, Instagram login and the 10-minute phone camera limit.",
      overviewHeading: "How Instagram Edits fits a Reels workflow",
      link: {
        href: "/software/capcut#features",
        label: "Compare CapCut editing tools"
      },
      exportHeading: "Does the Edits app add a watermark?",
      pricingHeading: "Is Instagram Edits free on mobile and Mac?"
    },
    tagline: "Cut a Reel and save a clean copy for another channel.",
    description: "For a talking-head Reel, trim the pause before the first word, overlay a product shot and correct the captions. Save a master before posting so the next version can use a different ending.",
    bestFor: "Reels creators who want to edit, post and review skip rates from a phone.",
    notFor: "Windows desktop editors and anyone who wants to work without Instagram sign-in.",
    platforms: [
      "iOS",
      "Android",
      "macOS"
    ],
    categories: [
      "mobile",
      "beginners",
      "free"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "Edit and export up to 4K without a watermark for free. The mobile stores list optional purchases.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Edits adds no watermark to saved videos. Check rights to any audio before reposting elsewhere.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Check availability for animated effects in the app.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "iPhone and Android",
        price: "$0",
        currency: "USD",
        billingCycle: "Free download",
        notes: "Standard editing and clean 4K export are free. Check the in-app offer for the specific extra and renewal terms before buying."
      },
      {
        plan: "Edits for Mac",
        price: "$0",
        currency: "USD",
        billingCycle: "Free download",
        notes: "Requires Apple silicon (M1 or later) and an Instagram login. Includes a multitrack timeline and watermark-free 4K export.",
        source: {
          href: "https://edits.instagram.com/desktop/",
          label: "Check Mac requirements"
        }
      }
    ],
    keyFeatures: [
      {
        title: "Frame-level trims",
        detail: "Cut the pause between a spoken hook and the first demonstration."
      },
      {
        title: "Green screen",
        detail: "Place commentary over the clip being discussed."
      },
      {
        title: "Reels insights",
        detail: "Check where viewers skip and try a shorter opening on the next post."
      }
    ],
    quickSteps: [
      "Sign in with Instagram and import a vertical clip or record a take.",
      "Trim to the first spoken line and correct names in the automatic captions.",
      "Save a clean copy, check text placement on the phone and share to Reels."
    ],
    pros: [
      "Clean video export for reuse.",
      "Reels feedback can inform the next edit."
    ],
    cons: [
      "Requires an Instagram login.",
      "In-app camera takes have a time limit."
    ],
    alternatives: [
      "youtube-create",
      "capcut",
      "inshot",
      "alight-motion"
    ],
    faqs: [
      {
        question: "Instagram Edits vs CapCut for Reels: which should I use?",
        answer: "For a Reel you want to post and measure, Edits pairs a clean 4K export with Instagram insights. Both offer Mac editing. For a Windows timeline, choose CapCut Desktop and check whether any selected effects require Pro.",
        link: {
          href: "/software/capcut#export-limits",
          label: "Check CapCut export conditions"
        }
      },
      {
        question: "Can I use Edits without Instagram?",
        answer: "Meta requires an Instagram account to sign in. You can still export a file without publishing a Reel.",
        link: {
          href: "https://about.fb.com/news/2025/04/introducing-edits-streamlined-video-creation-app/",
          label: "Meta’s sign-in and export guide"
        }
      },
      {
        question: "Is there a 10-minute export limit?",
        answer: "Meta describes a 10-minute camera recording limit. That figure alone does not establish a maximum length for an edited export."
      },
      {
        question: "Does Instagram Edits support 4K on Android?",
        answer: "The Android listing advertises up to 4K without an added watermark. Check the available settings on your device.",
        link: {
          href: "https://play.google.com/store/apps/details?id=com.instagram.basel&hl=en_US",
          label: "Read the Android listing"
        }
      },
      {
        question: "Is Instagram Edits available on Mac or Windows?",
        answer: "On a Mac with M1 or newer Apple silicon, you can layer audio, animate keyframes and publish to Instagram. The desktop app requires macOS. For Windows, compare other desktop editors.",
        link: {
          href: "/categories/windows-video-editors",
          label: "Explore Windows video editors"
        }
      },
      {
        question: "Should I use Instagram Edits or YouTube Create for Shorts?",
        answer: "Use Edits to save a clean master for several channels. For a phone edit going straight to YouTube, check Create’s device requirements and direct upload steps.",
        link: {
          href: "/software/youtube-create#features",
          label: "Plan a Short with YouTube Create"
        }
      }
    ],
    sourceUrl: "https://about.fb.com/news/2025/04/introducing-edits-streamlined-video-creation-app/",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-29",
    testStatus: "official-docs",
    androidUrl: "https://play.google.com/store/apps/details?id=com.instagram.basel&hl=en_US"
  },
  {
    slug: "adobe-express",
    name: "Adobe Express",
    aliases: [
      "Adobe Express Video Editor"
    ],
    monogram: "Ex",
    accentColor: "#AB2459",
    officialUrl: "https://www.adobe.com/express/feature/video/editor",
    pricingUrl: "https://www.adobe.com/express/pricing",
    detailIntro: {
      seoTitle: "Adobe Express Video Editor: Free MP4 Export",
      summary: "Trim a video online and download a clean MP4. Compare Adobe Express Free vs Premium, check Stock restrictions and choose between Express and Canva.",
      overviewHeading: "How to edit a vertical video in Adobe Express",
      link: {
        href: "/software/canva#features",
        label: "Compare Canva video layouts"
      },
      exportHeading: "Adobe Express free export and premium assets",
      pricingHeading: "Adobe Express Free vs Premium for video"
    },
    tagline: "Turn a product demo into a captioned vertical post.",
    description: "Start with your own clip and a free layout. Crop around the product, trim the setup and place a short caption away from the controls. Download a sample before duplicating the design for other channels.",
    bestFor: "Small teams making social videos in a browser or mobile app.",
    notFor: "Editors cutting multicamera interviews with detailed audio mixes.",
    platforms: [
      "Web",
      "iOS",
      "Android"
    ],
    categories: [
      "mobile",
      "online",
      "beginners"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "Free video projects up to 30 minutes. Check individual quick actions for separate limits.",
    freeExportMax: "4K excluded",
    outputSources: [
      { href: "https://www.adobe.com/express/pricing", label: "Adobe Express plan comparison" },
      { href: "https://www.adobe.com/learn/express/web/download-videos-express", label: "Adobe MP4 quality options" },
    ],
    outputNote: "The individual plan comparison reserves 4K export for Express Premium and Firefly Pro. Adobe’s download guide also shows 720p and 1080p, without naming the highest Free setting. Open Download on your finished project to see the available sizes.",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Use your own footage and free elements for watermark-free MP4 export. After Premium access ends, restricted Stock content can block download until you replace it or renew.",
    accountRequired: "Not verified",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Free accounts have limited daily generations on selected models. Check the remaining allowance before generating new assets.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Ongoing",
        notes: "Up to 30 minutes per video. Start with your own footage and free elements."
      },
      {
        plan: "Premium",
        price: "$9.99",
        currency: "USD",
        billingCycle: "Monthly, US",
        notes: "Up to two hours per video. Check whether your chosen assets require Premium."
      }
    ],
    keyFeatures: [
      {
        title: "Trim and split",
        detail: "Remove long pauses without cutting the demonstration itself."
      },
      {
        title: "Vertical crop",
        detail: "Keep the product inside the portrait frame as the camera moves."
      },
      {
        title: "Automatic captions",
        detail: "Generate text from speech and proofread brand names before download."
      }
    ],
    quickSteps: [
      "Upload the original video and set a portrait canvas.",
      "Split around the strongest demonstration and check captions at phone size.",
      "Review the asset licenses and download the MP4. Check the opening frame and audio sync."
    ],
    pros: [
      "A browser workflow for simple edits.",
      "Free exports with eligible media."
    ],
    cons: [
      "Premium elements can interrupt a free download.",
      "The free plan has a project duration limit."
    ],
    alternatives: [
      "canva",
      "adobe-premiere",
      "clipchamp"
    ],
    faqs: [
      {
        question: "Adobe Express vs Canva for video: which should I use?",
        answer: "For a captioned MP4, Express Free handles videos up to 30 minutes and offers an online caption tool. Canva can also export a clean MP4 with free elements and supports GIF downloads. For a looping product preview, start in Canva. For a narrated demo, try the Express caption workflow.",
        link: {
          href: "/software/canva#export-limits",
          label: "Review Canva export rules"
        }
      },
      {
        question: "Why can’t I download an Adobe Express video for free?",
        answer: "Look for a premium Stock photo left in the design after a trial or downgrade. Replace it with your own image or a free alternative and retry.",
        link: {
          href: "https://helpx.adobe.com/express/web/adobe-express-subscription/complimentary-access-to-adobe-express-premium.html",
          label: "Adobe’s guide to expired Premium access"
        }
      },
      {
        question: "Can I add captions to a video online?",
        answer: "Yes. Use Adobe’s caption tool, select the spoken language and review the transcript. Check the upload limits for that tool separately.",
        link: {
          href: "https://www.adobe.com/express/feature/video/add-caption",
          label: "Open Adobe’s caption tool"
        }
      },
      {
        question: "Should I use Adobe Express or Premiere Pro?",
        answer: "Choose Express for a short post built from a few clips. Consider Premiere for a longer sequence with separate dialogue, music and camera tracks.",
        link: {
          href: "/software/adobe-premiere#features",
          label: "Explore Premiere editing tools"
        }
      },
      {
        question: "Can Adobe Express export 1080p or 4K video?",
        answer: "Adobe lists both resolutions for MP4 downloads. The Free plan excludes 4K. Check the quality menu before promising a Full HD file, especially if the project contains premium assets.",
        link: {
          href: "https://www.adobe.com/learn/express/web/download-videos-express",
          label: "See Adobe’s export settings"
        }
      },
      {
        question: "What if I need to edit a school video on a Chromebook?",
        answer: "Check the teacher’s account invitation before choosing a browser editor. If the class uses WeVideo, confirm the publishing budget and watermark rules for that account.",
        link: {
          href: "/software/wevideo#export-limits",
          label: "Check WeVideo classroom publishing"
        }
      }
    ],
    sourceUrl: "https://www.adobe.com/express/feature/video/editor",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-29",
    testStatus: "official-docs"
  },
  {
    slug: "youtube-create",
    name: "YouTube Create",
    aliases: [
      "YouTube Create App"
    ],
    monogram: "YC",
    accentColor: "#B91D32",
    officialUrl: "https://www.youtube.com/creators/youtube-create/",
    pricingUrl: "https://apps.apple.com/us/app/youtube-create-video-editor/id6476327393",
    detailIntro: {
      seoTitle: "YouTube Create App: iPhone, Android & Shorts",
      summary: "Check YouTube Create app availability, Android RAM and iPhone requirements. Learn how to caption a Short, save a copy or trim an upload in Studio.",
      overviewHeading: "Can your phone run the YouTube Create app?",
      link: {
        href: "/software/instagram-edits#features",
        label: "Compare Edits for Instagram Reels"
      },
      exportHeading: "How to save a Short before uploading",
      pricingHeading: "Is YouTube Create free for iPhone and Android?"
    },
    tagline: "Edit a Short on your phone and keep a local copy.",
    description: "Check the supported country list before planning a shoot. In supported countries including the US, Google lists Android phones with at least 4 GB of RAM and iPhone XR or newer with iOS 17 or later. Leave storage for the source clips and finished copy.",
    bestFor: "Creators assembling phone footage before posting a Short.",
    notFor: "Channel owners who only need to shorten an existing upload.",
    platforms: [
      "Android",
      "iOS"
    ],
    categories: [
      "mobile",
      "youtube",
      "free"
    ],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary: "Free mobile editing on supported phones in listed countries.",
    freeExportMax: "4K",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "Filmora and Creator Apps both report clean free exports. We have not verified this on a device. YouTube’s export guide distinguishes gallery saves from uploads and gives no blanket branding guarantee. To check a particular version, export a plain clip to the gallery before applying a template and compare the corners and last frame of both files.",
    watermarkSources: [
      { href: "https://support.google.com/youtube/answer/13521602?hl=en", label: "YouTube Create local export steps" },
      { href: "https://filmora.wondershare.com/video-editor-review/youtube-create-review.html", label: "Filmora’s YouTube Create review" },
      { href: "https://creatorapps.co/tools/youtube-create", label: "Creator Apps’ free plan review" },
    ],
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "AI editing and caption languages can vary by region.",
    beginnerFriendly: true,
    outputNote: "Save a copy to your phone and inspect the opening and closing frames before uploading to YouTube. The Android listing advertises up to 4K at 60 fps. A local copy lets you check branding before upload processing.",
    pricingTiers: [
      {
        plan: "Mobile app",
        price: "$0",
        currency: "USD",
        billingCycle: "Free download",
        notes: "Free on supported Android phones and iPhones. Check local availability and sign in with your YouTube account."
      }
    ],
    keyFeatures: [
      {
        title: "Portrait framing",
        detail: "Resize a landscape clip and check the subject stays visible throughout the Short."
      },
      {
        title: "Beat matching",
        detail: "Line up a cut with a beat, then listen again with the voiceover active."
      },
      {
        title: "Captions",
        detail: "Generate captions in a supported language and correct names before upload."
      }
    ],
    quickSteps: [
      "Sign in and import the strongest take first. Set a vertical frame for Shorts.",
      "Add a voiceover, lower the backing track and proofread the captions.",
      "Preview the ending, export to the phone and review the saved copy before sharing to YouTube."
    ],
    pros: [
      "Edit and upload from the same phone.",
      "Save an offline copy before publishing."
    ],
    cons: [
      "Availability depends on country and device.",
      "Caption languages vary."
    ],
    alternatives: [
      "instagram-edits",
      "vn-video-editor",
      "capcut"
    ],
    faqs: [
      {
        question: "Why did music disappear from the copy I saved on Android?",
        answer: "YouTube Create removes Shorts Audio Library music from a local export longer than 15 seconds. For a Short using a longer licensed excerpt, Google documents direct upload with up to 60 seconds of music. For a separate offline master, use audio you have permission to include in that file.",
        link: {
          href: "https://support.google.com/youtube/answer/13521602?hl=en",
          label: "YouTube Create export and audio rules"
        }
      },
      {
        question: "Why is YouTube Create unavailable on my Android phone?",
        answer: "Confirm your country is listed and your phone has at least 4 GB of RAM. Free storage and RAM are different requirements.",
        link: {
          href: "https://support.google.com/youtube/answer/13952912?hl=en",
          label: "Check supported countries and phones"
        }
      },
      {
        question: "Is YouTube Create available on iPhone?",
        answer: "Yes, in supported countries. Google lists iPhone XR or newer with iOS 17 or later. Check the App Store on the device before starting.",
        link: {
          href: "https://apps.apple.com/us/app/youtube-create-video-editor/id6476327393",
          label: "Check the US App Store"
        }
      },
      {
        question: "Can I export 4K without uploading to YouTube?",
        answer: "The app lists up to 4K and up to 60 fps. Choose an available export setting and save to your phone. Uploading is a separate step.",
        link: {
          href: "https://support.google.com/youtube/answer/13521602?hl=en",
          label: "Google’s save and upload steps"
        }
      },
      {
        question: "YouTube Create vs YouTube Studio: which one do I need?",
        answer: "Use Create to assemble new clips. For an upload shorter than six hours, Studio on a computer can trim it while keeping the URL, comments and views.",
        link: {
          href: "https://support.google.com/youtube/answer/9057455?hl=en",
          label: "Check Studio trim rules"
        }
      },
      {
        question: "YouTube Create vs CapCut: which works better for Shorts?",
        answer: "Choose Create to cut and upload directly from a supported phone. If you plan to finish the edit on a Mac or Windows computer, start in CapCut Desktop with the original clips.",
        link: {
          href: "/software/capcut#features",
          label: "Compare CapCut desktop tools"
        }
      }
    ],
    sourceUrl: "https://play.google.com/store/apps/details?id=com.google.android.apps.youtube.producer&hl=en_US",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "mixed-sources",
    androidUrl: "https://play.google.com/store/apps/details?id=com.google.android.apps.youtube.producer&hl=en_US"
  }
];
