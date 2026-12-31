import type { SoftwareEditor } from "./software";

export const REVIEWED_EDITORS: SoftwareEditor[] = [
  {
    slug: "riverside",
    name: "Riverside",
    aliases: [
      "Riverside FM",
      "Riverside.fm",
      "Riverside Podcast",
      "Riverside Video Editor"
    ],
    monogram: "RS",
    accentColor: "#5645cc",
    officialUrl: "https://riverside.com/",
    pricingUrl: "https://riverside.com/pricing",
    detailIntro: {
      seoTitle: "Riverside Video Editor Pricing and Free Trial",
      summary: "Riverside offers a 14-day trial with watermark-free exports. Check when billing starts and how separate tracks affect your podcast workflow.",
      link: {
        href: "/software/descript#pricing",
        label: "Compare Descript pricing"
      },
      exportHeading: "Is Riverside free for podcast editing?",
      pricingHeading: "Riverside pricing for podcast hosts"
    },
    tagline: "Record remote guests, cut dialogue from a transcript and turn an interview into captioned clips.",
    description: "Keep each guest on a separate track if you plan to fix overlapping speech. For a quick release, edit the transcript in Riverside and export a finished episode. Download individual tracks if a sound editor will mix the show.",
    bestFor: "Podcast hosts who record and edit guest interviews in the same workspace.",
    notFor: "Occasional hosts who need a permanent free studio or prefer to edit entirely offline.",
    platforms: [
      "Web",
      "macOS",
      "iOS",
      "Android"
    ],
    categories: [
      "online",
      "ai",
      "youtube",
      "screen-recording",
      "mobile"
    ],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary: "The 14-day trial requires a card. Cancel before day 15 to avoid the first charge. Check which plan and billing interval you selected.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Riverside allows clean edited video exports during the trial. Separate track downloads have their own allowance.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Check the selected plan for transcription and AI clip allowances before processing a series.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Pro",
        price: "$288/yr",
        currency: "USD",
        billingCycle: "Annual",
        region: "US",
        notes: "The pricing page shows $24 per month billed annually. Check the total at signup as offers vary."
      },
      {
        plan: "Grow",
        price: "$408/yr",
        currency: "USD",
        billingCycle: "Annual",
        region: "US",
        notes: "Check the included recording hours against the number of episodes you produce."
      }
    ],
    keyFeatures: [
      {
        title: "Local recording",
        detail: "Capture each participant separately so a poor call connection has less impact on the recording."
      },
      {
        title: "Transcript editing",
        detail: "Remove a repeated answer by selecting its text, then listen across the cut."
      },
      {
        title: "Animated captions",
        detail: "Correct guest names before styling the captions on a vertical excerpt."
      }
    ],
    quickSteps: [
      "Invite a guest and record a short exchange with some overlapping dialogue.",
      "Wait for uploads to finish, then trim a repeated sentence in the transcript.",
      "Export the episode mix and check whether you also need separate tracks."
    ],
    pros: [
      "Separate recordings for each speaker",
      "Watermark-free trial exports"
    ],
    cons: [
      "Card required for the trial",
      "Individual track downloads have limits"
    ],
    alternatives: [
      "descript",
      "klap",
      "opusclip"
    ],
    faqs: [
      {
        question: "When does the Riverside trial renew?",
        answer: "The selected subscription starts on day 15 unless you cancel beforehand.",
        link: {
          href: "https://riverside.com/blog/is-riverside-free",
          label: "Read the trial terms"
        }
      },
      {
        question: "Can guests join from a phone?",
        answer: "Yes. A guest can join on mobile. Make a test recording to check microphone placement before the interview.",
        link: {
          href: "https://riverside.com/pricing",
          label: "Check recording options"
        }
      },
      {
        question: "Riverside vs Descript for an existing recording?",
        answer: "If you already have separate files, compare transcription and export limits first. Riverside is especially useful when you still need to record the guests.",
        link: {
          href: "/software/descript",
          label: "Review Descript"
        }
      }
    ],
    sourceUrl: "https://riverside.com/blog/is-riverside-free",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "magix-video-deluxe",
    name: "MAGIX Video deluxe",
    aliases: [
      "MAGIX Movie Studio",
      "MAGIX Movie Edit Pro",
      "MAGIX Video Editor",
      "Video deluxe 2027 Plus"
    ],
    monogram: "MX",
    accentColor: "#ba4058",
    officialUrl: "https://www.magix.com/us/video-editor/movie-studio/",
    pricingUrl: "https://www.magix.com/us/video-editor/movie-studio/",
    detailIntro: {
      seoTitle: "MAGIX Video deluxe 2027 Plus Pricing and 4K",
      summary: "Compare a new MAGIX Video deluxe license with an upgrade. Check Windows requirements, automatic subtitles and four-camera editing before purchase.",
      link: {
        href: "/software/powerdirector#pricing",
        label: "Compare PowerDirector pricing"
      },
      exportHeading: "What can you test in Video deluxe?",
      pricingHeading: "Video deluxe Plus purchase and upgrade prices"
    },
    tagline: "Sync up to four camera angles and subtitle a Windows project with Video deluxe 2027 Plus.",
    description: "For a concert, sync the camera angles against one continuous audio track. Cut between cameras first and add subtitles once the timing is settled. Check the Plus license before budgeting for automatic transcription.",
    bestFor: "Windows users editing multicamera events with a perpetual license.",
    notFor: "Mac users and teams that need a shared browser timeline.",
    platforms: [
      "Windows"
    ],
    categories: [
      "ai",
      "youtube"
    ],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary: "MAGIX offers a trial download. The Plus license covers the purchased version. Check upgrade eligibility before choosing the lower price.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "For a trial project, export a plain title over your own footage. Add the intended plug-in and repeat. If the mark appears only on the second version, check the plug-in license. MAGIX does not specify branding for the base trial.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Speech-to-text uses an allowance. Check the included credit for the edition you buy.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "2027 Plus",
        price: "$54.99",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "US list price for a new license. The store also displayed a $44.99 promotion."
      },
      {
        plan: "Plus upgrade",
        price: "$34.99",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "Promotional upgrade for eligible owners with registration details or a serial number."
      }
    ],
    keyFeatures: [
      {
        title: "Four-camera editing",
        detail: "Choose a close-up or wide shot while keeping one continuous audio source."
      },
      {
        title: "Speech to text",
        detail: "Generate a subtitle track and review the timing of individual highlighted words."
      },
      {
        title: "Stabilization",
        detail: "Check the cropped edges of handheld footage after smoothing motion."
      }
    ],
    quickSteps: [
      "Import two shots of the same event and line up a clear sound.",
      "Switch angles and stabilize only the clips you keep.",
      "Generate subtitles and review a short export at the delivery resolution."
    ],
    pros: [
      "Perpetual Plus license",
      "Up to four camera angles"
    ],
    cons: [
      "Windows only",
      "Lower upgrade price requires eligibility"
    ],
    alternatives: [
      "powerdirector",
      "corel-videostudio",
      "pinnacle-studio",
      "vegas-pro"
    ],
    faqs: [
      {
        question: "Which MAGIX Movie Studio product is listed here?",
        answer: "The US Movie Studio product page now presents Video deluxe. These feature and price details cover 2027 Plus.",
        link: {
          href: "https://www.magix.com/us/video-editor/movie-studio/",
          label: "Check the current edition"
        }
      },
      {
        question: "Can I edit 4K on Windows 11?",
        answer: "Yes. MAGIX lists separate hardware recommendations for HD, 4K and AI processing. Check your graphics card against the relevant column.",
        link: {
          href: "https://www.magix.com/us/video-editor/video-deluxe/specifications/",
          label: "Check 4K requirements"
        }
      },
      {
        question: "Can a new customer use the upgrade price?",
        answer: "Choose the new purchase option unless you can verify a qualifying license with MAGIX.",
        link: {
          href: "https://www.magix.com/us/video-editor/movie-studio/",
          label: "Compare purchase options"
        }
      }
    ],
    sourceUrl: "https://www.magix.com/us/video-editor/video-deluxe/specifications/",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "corel-videostudio",
    name: "Corel VideoStudio",
    aliases: [
      "Corel Video Studio",
      "VideoStudio Pro 2023",
      "Corel VideoStudio Ultimate",
      "VideoStudio Ultimate 2023"
    ],
    monogram: "VS",
    accentColor: "#077d99",
    officialUrl: "https://www.videostudiopro.com/en/products/videostudio/pro/",
    pricingUrl: "https://www.videostudiopro.com/en/special-offers/",
    detailIntro: {
      seoTitle: "Corel VideoStudio 2023 Pro vs Ultimate",
      summary: "VideoStudio Pro handles four cameras and Ultimate handles six. Check what the 30-day Windows trial leaves out before choosing an edition.",
      link: {
        href: "/software/pinnacle-studio#pricing",
        label: "Compare Pinnacle Studio pricing"
      },
      exportHeading: "What does the VideoStudio trial include?",
      pricingHeading: "Corel VideoStudio Pro vs Ultimate"
    },
    tagline: "Edit events on Windows with multiple cameras, split screens and speech-to-text subtitles.",
    description: "For a school performance with three fixed cameras and one handheld camera, Pro covers all four views. A fifth angle changes the purchase decision. Ultimate expands the camera count to six.",
    bestFor: "Home and event editors who want a Windows timeline with guided effects.",
    notFor: "Creators who need a Mac version or want to test every bundled effect for free.",
    platforms: [
      "Windows"
    ],
    categories: [
      "beginners",
      "youtube"
    ],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary: "The 30-day trial starts at installation. Some formats depend on your Windows configuration. MyDVD, MultiCam Capture 2.0 Lite and selected premium effects are excluded.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "The 30-day trial omits some premium effects and restricts formats according to Windows support. Render a plain cut in the intended format before adding third-party effects. Corel does not specify whether the trial itself marks that file.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: null,
    autoCaptions: true,
    aiQuota: "Check the installed speech-to-text language options before subtitling a full event.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Pro 2023",
        price: "$79.99",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "Up to four cameras. Check the new license price before choosing an upgrade."
      },
      {
        plan: "Ultimate 2023",
        price: "$99.99",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "Up to six cameras and additional effects. Bundled extras may change."
      }
    ],
    keyFeatures: [
      {
        title: "Camera switching",
        detail: "Line up recordings of the same event and switch angles as the action moves."
      },
      {
        title: "Split screen",
        detail: "Keep a presenter and a demonstration visible at the same time."
      },
      {
        title: "Subtitle conversion",
        detail: "Turn spoken instructions into editable subtitle text."
      }
    ],
    quickSteps: [
      "Import footage from each camera and check that Windows can decode it.",
      "Sync the angles using a clap or another shared sound.",
      "Export a section with a title and play it on the intended display."
    ],
    pros: [
      "Four cameras in Pro",
      "30 days to test your own footage"
    ],
    cons: [
      "Trial has fewer formats",
      "Some plug-ins require the full version"
    ],
    alternatives: [
      "pinnacle-studio",
      "ashampoo-movie-studio-pro-3",
      "magix-video-deluxe",
      "powerdirector"
    ],
    faqs: [
      {
        question: "Is VideoStudio Pro 2023 still supported?",
        answer: "Corel includes VideoStudio Pro 2023 in its November 2026 support list. Check the list before upgrading Windows.",
        link: {
          href: "https://kb.corel.com/hc/en-us/articles/55555929927060-Currently-Supported-Corel-Products",
          label: "Check supported versions"
        }
      },
      {
        question: "Does VideoStudio Pro handle 4K?",
        answer: "Yes. Try footage from your own camera because codec support can differ between trial and paid installations.",
        link: {
          href: "https://www.videostudiopro.com/en/free-trials/",
          label: "See trial restrictions"
        }
      },
      {
        question: "Which edition handles six cameras?",
        answer: "Ultimate supports six. Pro supports four, which covers a presenter, audience and two stage views.",
        link: {
          href: "https://www.videostudiopro.com/en/products/videostudio/pro/",
          label: "Compare camera limits"
        }
      }
    ],
    sourceUrl: "https://www.videostudiopro.com/en/free-trials/",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "pinnacle-studio",
    name: "Pinnacle Studio",
    aliases: [
      "Pinnacle Studio 26",
      "Pinnacle Studio Ultimate",
      "Pinnacle Studio 26 Ultimate",
      "Pinnacle Studio Standard"
    ],
    monogram: "PS",
    accentColor: "#8642bb",
    officialUrl: "https://www.pinnaclesys.com/en/products/studio/",
    pricingUrl: "https://www.pinnaclesys.com/en/products/studio/standard/purchase.html",
    detailIntro: {
      seoTitle: "Pinnacle Studio 26 Standard vs Ultimate",
      summary: "Pinnacle Studio 26 Standard is limited to HD and six tracks. See when 4K or multicamera work calls for Ultimate and what the 15-day trial excludes.",
      link: {
        href: "/software/corel-videostudio#pricing",
        label: "Compare VideoStudio pricing"
      },
      exportHeading: "Can Pinnacle Studio 26 Standard export 4K?",
      pricingHeading: "Pinnacle Studio 26 editions"
    },
    tagline: "Choose a Windows timeline by delivery resolution, track count and number of cameras.",
    description: "Count audio and video layers before choosing Standard. Two camera angles, a title, music and narration can leave little room for overlays. Ultimate removes the track ceiling and adds 4K output.",
    bestFor: "Windows editors planning a multicamera cut or a DVD with menus.",
    notFor: "Teams that need to test the multicamera editor before purchase.",
    platforms: [
      "Windows"
    ],
    categories: [
      "professional",
      "screen-recording"
    ],
    pricingModel: "One-time",
    hasFreePlan: false,
    freePlanSummary: "Standard supports HD. Choose Ultimate for 4K. The 15-day trial omits MultiCam Editor, MultiCam Capture 2.0 Lite, MyDVD and 3D Title Editor.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "The 15-day trial uses Ultimate with a reduced set of formats that depends on your operating system. Test the target format without add-ons first. Pinnacle does not specify whether that trial file carries a logo.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: null,
    autoCaptions: null,
    aiQuota: "The edition comparison does not establish a recurring AI allowance.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Standard",
        price: "$59.99",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "Regular price before promotions. Six tracks, two camera angles and HD output."
      },
      {
        plan: "Ultimate",
        price: "Check store",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "4K output, unlimited tracks and up to six camera angles."
      }
    ],
    keyFeatures: [
      {
        title: "Keyframe controls",
        detail: "Animate a title or adjust an overlay at specific frames."
      },
      {
        title: "Camera switching",
        detail: "Use two angles in Standard or up to six in Ultimate."
      },
      {
        title: "Disc menus",
        detail: "Select a DVD menu template in the licensed edition."
      }
    ],
    quickSteps: [
      "Count your camera sources and audio layers.",
      "Test the codec and a keyframed title with a short sequence.",
      "Choose the edition that supports the final frame size before building the full edit."
    ],
    pros: [
      "Precise keyframe control",
      "Unlimited timeline tracks in Ultimate"
    ],
    cons: [
      "Standard is HD only",
      "Trial excludes multicamera editing"
    ],
    alternatives: [
      "corel-videostudio",
      "nero-video",
      "powerdirector",
      "davinci-resolve"
    ],
    faqs: [
      {
        question: "Is Pinnacle Studio 26 still supported?",
        answer: "Corel lists version 26 among supported Pinnacle releases in November 2026.",
        link: {
          href: "https://kb.corel.com/hc/en-us/articles/55555929927060-Currently-Supported-Corel-Products",
          label: "Check the support list"
        }
      },
      {
        question: "Can I try the multicamera editor for free?",
        answer: "The 15-day installer excludes this component. You can still test basic timeline editing and file compatibility.",
        link: {
          href: "https://www.pinnaclesys.com/en/free-trials/",
          label: "Review trial exclusions"
        }
      },
      {
        question: "Is Standard enough for a two-camera interview?",
        answer: "Yes for an HD delivery within six tracks. For a required 4K master choose Ultimate.",
        link: {
          href: "https://www.pinnaclesys.com/en/products/studio/",
          label: "Compare Pinnacle editions"
        }
      }
    ],
    sourceUrl: "https://www.pinnaclesys.com/en/free-trials/",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "hitpaw-vikpea",
    name: "HitPaw VikPea",
    aliases: [
      "HitPaw Video Enhancer",
      "HitPaw AI Video Enhancer",
      "HitPaw VikPea Video Enhancer"
    ],
    monogram: "HP",
    accentColor: "#106acb",
    officialUrl: "https://www.hitpaw.com/vikpea-video-enhancer.html",
    pricingUrl: "https://www.hitpaw.com/purchase/buy-hitpaw-vikpea.html",
    detailIntro: {
      seoTitle: "HitPaw VikPea Video Enhancer Pricing",
      summary: "HitPaw Video Enhancer (VikPea) lets you preview results for free. See Windows prices, paid export requirements and cloud credit usage.",
      link: {
        href: "/software/nero-ai-video-upscaler#pricing",
        label: "Compare Nero pricing"
      },
      exportHeading: "Can HitPaw Video Enhancer export for free?",
      pricingHeading: "HitPaw VikPea pricing for Windows"
    },
    tagline: "Preview noise removal, facial detail and AI upscaling on older video before paying for export.",
    description: "Choose a difficult section with a moving face and fine text. Compare the enhanced preview against the original at the same size. Watch for letters changing shape or skin losing texture before you process a whole recording.",
    bestFor: "Windows and Mac users restoring noisy or compressed clips before editing.",
    notFor: "Anyone looking for a free finished download or a full multitrack timeline.",
    platforms: [
      "Windows",
      "macOS"
    ],
    categories: [
      "ai"
    ],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary: "The free desktop license provides previews. Saving an enhanced video requires a paid license. Check whether the specific export also uses credits.",
    freeExportMax: "No free plan",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "The desktop trial stops at preview. There is no free enhanced file to inspect for a watermark. For delivery, check a licensed render using the same enhancement model as the final job.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Cloud processing and selected AI exports use credits. Check the balance separately from the desktop license.",
    beginnerFriendly: true,
    watermarkSources: [
      {href: "https://community.hitpaw.com/t/is-hitpaw-vikpea-video-enhancer-ai-free/34", label: "HitPaw on preview and export access"},
    ],
    pricingTiers: [
      {
        plan: "Monthly",
        price: "$43.19/mo",
        currency: "USD",
        billingCycle: "Monthly",
        region: "US",
        notes: "Windows benefits table price before tax. Verify renewal terms at checkout."
      },
      {
        plan: "Yearly",
        price: "$99.99/yr",
        currency: "USD",
        billingCycle: "Annual",
        region: "US",
        notes: "Windows annual billing. Promotions and Mac prices can differ."
      }
    ],
    keyFeatures: [
      {
        title: "Noise removal",
        detail: "Inspect moving shadows for smearing when reducing grain."
      },
      {
        title: "AI enlargement",
        detail: "Compare a 4K sample with the original before selecting up to 8K."
      },
      {
        title: "Colorization",
        detail: "Keep a monochrome copy because generated colors are estimates."
      }
    ],
    quickSteps: [
      "Choose ten seconds with motion, text and a face.",
      "Compare models on the same frames at the same zoom.",
      "Confirm the paid export cost and bring the result into your timeline."
    ],
    pros: [
      "Free model previews",
      "Windows and Mac versions"
    ],
    cons: [
      "Paid license required to save",
      "Some operations use credits"
    ],
    alternatives: [
      "nero-ai-video-upscaler",
      "davinci-resolve",
      "filmora",
      "topaz-video"
    ],
    faqs: [
      {
        question: "Is HitPaw VikPea free?",
        answer: "You can evaluate the effect for free. The vendor reserves enhanced video export for paid users.",
        link: {
          href: "https://www.hitpaw.com/purchase/buy-hitpaw-vikpea.html",
          label: "See preview and export terms"
        }
      },
      {
        question: "Does the Windows price also apply to Mac?",
        answer: "HitPaw has a separate Mac checkout. Compare the same billing period and credit allocation.",
        link: {
          href: "https://www.hitpaw.com/purchase/buy-hitpaw-vikpea-mac.html",
          label: "Check Mac pricing"
        }
      },
      {
        question: "Should I upscale before editing?",
        answer: "For a long recording, select the usable shots first. Keep a few extra frames at each end for transitions.",
        link: {
          href: "/software/nero-ai-video-upscaler",
          label: "Compare local Windows processing"
        }
      }
    ],
    sourceUrl: "https://www.hitpaw.com/purchase/buy-hitpaw-vikpea.html",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "nero-ai-video-upscaler",
    name: "Nero AI Video Upscaler",
    aliases: [
      "Nero Video Upscaler",
      "Nero AI Video Upscaler Pro",
      "Nero AI Video Upscaler 2027"
    ],
    monogram: "NR",
    accentColor: "#09785f",
    officialUrl: "https://pcai.nero.com/video-upscaler",
    pricingUrl: "https://pcai.nero.com/video-upscaler",
    detailIntro: {
      seoTitle: "Nero AI Video Upscaler Trial and Pricing",
      summary: "Nero offers a seven-day Windows trial with clean exports. Compare annual and lifetime licenses and test local upscaling on your own graphics card.",
      link: {
        href: "/software/hitpaw-vikpea#pricing",
        label: "Compare VikPea pricing"
      },
      exportHeading: "Does Nero AI Video Upscaler add a watermark?",
      pricingHeading: "Nero annual and lifetime licenses"
    },
    tagline: "Restore compressed footage locally on a Windows PC and compare detail before rendering up to 8K.",
    description: "Start with a moving subject against a detailed background. Time a short render on your own PC and inspect several consecutive frames. A crisp still can hide flickering textures in the finished video.",
    bestFor: "Windows users who prefer to process old footage locally.",
    notFor: "Mac users or editors looking for a complete timeline and audio mix.",
    platforms: [
      "Windows"
    ],
    categories: [
      "ai"
    ],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary: "Nero describes a seven-day trial without a credit card. Test a representative clip and allow for processing time before the trial expires.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Nero reports watermark-free exports during the trial. Check your installed edition before rendering a full archive.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Local processing speed depends on the model and GPU. Benchmark a sample before estimating a batch.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Annual",
        price: "$84.95/yr",
        currency: "USD",
        billingCycle: "Annual",
        region: "US",
        notes: "One Windows PC with one year of updates."
      },
      {
        plan: "Lifetime",
        price: "$195",
        currency: "USD",
        billingCycle: "One-time",
        region: "US",
        notes: "Confirm which future upgrades are included before buying."
      }
    ],
    keyFeatures: [
      {
        title: "Local processing",
        detail: "Keep source footage on your Windows PC while testing models."
      },
      {
        title: "Detail recovery",
        detail: "Compare Fast and AuroraSR on lettering and facial features."
      },
      {
        title: "Frame interpolation",
        detail: "Check fast motion for double edges after adding intermediate frames."
      }
    ],
    quickSteps: [
      "Select a short scene with camera motion.",
      "Render it with the Fast model and a detail-focused model.",
      "Compare playback at full size and use the measured render time to schedule the batch."
    ],
    pros: [
      "Local Windows processing",
      "Seven-day trial with clean exports"
    ],
    cons: [
      "No native Mac edition",
      "High-resolution renders depend on GPU capacity"
    ],
    alternatives: [
      "hitpaw-vikpea",
      "shotcut",
      "davinci-resolve"
    ],
    faqs: [
      {
        question: "Is Nero AI Video Upscaler free forever?",
        answer: "The free period lasts seven days. Nero lists annual and lifetime purchase options after that.",
        link: {
          href: "https://pcai.nero.com/blog/aiarty-vs-nero-which-desktop-video-enhancer-fits-your-workflow",
          label: "Review license terms"
        }
      },
      {
        question: "Can I upscale directly to 8K?",
        answer: "Nero supports up to 8K for suitable inputs. Compare a 4K sample first if that is the resolution your audience will see.",
        link: {
          href: "https://pcai.nero.com/video-upscaler",
          label: "Check models and hardware"
        }
      },
      {
        question: "Which license is cheaper over two years?",
        answer: "Two years at $84.95 cost $169.90 before tax. Compare that with $195 for lifetime access and check upgrade coverage.",
        link: {
          href: "https://pcai.nero.com/blog/aiarty-vs-nero-which-desktop-video-enhancer-fits-your-workflow",
          label: "Check current prices"
        }
      }
    ],
    sourceUrl: "https://pcai.nero.com/blog/aiarty-vs-nero-which-desktop-video-enhancer-fits-your-workflow",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  }
];
