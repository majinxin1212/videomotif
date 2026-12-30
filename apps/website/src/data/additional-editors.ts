import type { SoftwareEditor } from "./software";

// Dates describe the vendor pages reviewed, not a device test.
export const ADDITIONAL_EDITORS: SoftwareEditor[] = [
  {
    slug: "klap",
    name: "Klap",
    aliases: [
      "Klap AI",
      "Klap AI Video Editor"
    ],
    monogram: "KL",
    accentColor: "#7246e8",
    officialUrl: "https://klap.app/",
    pricingUrl: "https://klap.app/pricing",
    detailIntro: {
      seoTitle: "Klap AI Pricing, Clip Limits and Downloads",
      summary: "Klap AI turns interviews into captioned shorts. Downloads and posting require a paid plan. Basic costs $29 monthly or $174 for a year.",
      link: {
        href: "/software/opusclip#pricing",
        label: "Compare OpusClip allowances"
      },
      exportHeading: "Can you download Klap AI clips for free?",
      pricingHeading: "Klap pricing by clip allowance"
    },
    tagline: "Find interview highlights, follow the active speaker and prepare vertical clips with animated captions.",
    description: "For a two-person podcast, a cut can sound compelling yet leave out the question. Review each start point before publishing. Klap scores potential highlights, crops around the speaker and lets you revise the opening text.",
    bestFor: "Podcasters who need several short excerpts from a recording of up to three hours.",
    notFor: "Editors who only need one free download or have to deliver the entire multicamera timeline.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai",
      "youtube",
      "online"
    ],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary: "The pricing page requires a subscription to download or post. Budget for clips generated, including drafts you discard.",
    freeExportMax: "No free plan",
    outputNote: "Choose a download plan before making a batch of clips. A playable preview alone cannot serve as a local master.",
    supports1080p: null,
    supports4k: null,
    watermark: "None",
    watermarkConditions: "Klap states that paid downloads and posts carry no Klap branding.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Each generated short uses one clip. Source duration does not set the charge. API usage is billed separately.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Basic",
        price: "$29/mo",
        currency: "USD",
        billingCycle: "Monthly",
        region: "US",
        notes: "100 clips per month. The $174 annual option provides 1,200 clips upfront."
      },
      {
        plan: "Pro",
        price: "$59/mo",
        currency: "USD",
        billingCycle: "Monthly",
        region: "US",
        notes: "300 clips per month or 3,600 upfront for $354 annually."
      },
      {
        plan: "Pro+",
        price: "$189/mo",
        currency: "USD",
        billingCycle: "Monthly",
        region: "US",
        notes: "1,000 clips per month or 12,000 upfront for $1,134 annually."
      }
    ],
    keyFeatures: [
      {
        title: "Highlight selection",
        detail: "Review suggested excerpts against the original question and answer."
      },
      {
        title: "Speaker tracking",
        detail: "Check the vertical crop when the guest interrupts the host."
      },
      {
        title: "Caption editing",
        detail: "Correct speaker names and technical terms before scheduling a post."
      }
    ],
    quickSteps: [
      "Choose an episode with clearly separated speakers.",
      "Review the proposed cuts and move the hook to the first complete thought.",
      "Proofread the vertical version and choose a paid download or post."
    ],
    pros: [
      "Clip-based budgeting for long interviews",
      "Active-speaker reframing and captions"
    ],
    cons: [
      "A rejected suggestion still uses a clip",
      "Publishing requires payment"
    ],
    alternatives: [
      "opusclip",
      "descript",
      "capcut"
    ],
    faqs: [
      {
        question: "Is Klap AI free to use for YouTube Shorts?",
        answer: "Plan on paying to publish. A preview alone does not give you a downloadable Short. For an occasional cut, start with a copy of your original recording.",
        link: {
          href: "/blog/youtube-and-shorts-editing-workflow#repurpose-shorts",
          label: "Make a Short from a full episode"
        }
      },
      {
        question: "How many podcasts fit into 100 clips?",
        answer: "At ten generated clips per episode, a monthly Basic plan covers ten episodes. Even if you publish only two clips per episode, ten count toward the allowance.",
        link: {
          href: "https://klap.app/pricing",
          label: "Check current clip allowances"
        }
      },
      {
        question: "Klap vs OpusClip: how should I compare costs?",
        answer: "Count how many clips you generate per episode and how many you actually use. Compare the monthly bill per published clip with the source processing allowance on your OpusClip plan.",
        link: {
          href: "/software/opusclip#export-limits",
          label: "Check OpusClip export limits"
        }
      }
    ],
    sourceUrl: "https://klap.app/pricing",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "fotor-video-editor",
    name: "Fotor AI Video Editor",
    aliases: [
      "Fotor Video Editor",
      "Fotor AI"
    ],
    monogram: "FT",
    accentColor: "#1664c5",
    officialUrl: "https://www.fotor.com/ai-video-editor/",
    pricingUrl: "https://www.fotor.com/pricing/",
    detailIntro: {
      seoTitle: "Fotor AI Video Editor: Captions and MP4 Export",
      summary: "Edit clips on Fotor’s browser timeline and export MP4 up to 1080p. Check what your free credits cover before editing a full episode.",
      link: {
        href: "/ai-video-editors",
        label: "Compare editors for recorded footage"
      },
      exportHeading: "Is Fotor Video Editor free online?",
      pricingHeading: "Fotor video credits and plan checks"
    },
    tagline: "Edit a rough cut by prompt, adjust B-roll on a timeline and reframe for vertical video.",
    description: "Start with a talking-head recording and ask for a shorter introduction. A prompt gives you a first pass. On the multitrack timeline, check that cutaway footage still matches the words underneath and adjust its duration separately.",
    bestFor: "Creators turning a narrated tutorial into a captioned social cut without a desktop install.",
    notFor: "Deliveries requiring a confirmed free 1080p file or a 4K master.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai",
      "online",
      "youtube"
    ],
    pricingModel: "Freemium",
    hasFreePlan: null,
    freePlanSummary: "Fotor offers credits at signup. An ongoing free video allowance and a separate free export ceiling are unconfirmed.",
    freeExportMax: "Not verified",
    supports1080p: true,
    supports4k: false,
    watermark: "Not verified",
    watermarkConditions: "Export a short sample with the exact assets you intend to use. Check the downloaded MP4 for branding.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Check the cost of generating new footage separately from editing clips you already own.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Starter credits",
        price: "$0",
        currency: "USD",
        billingCycle: "Signup offer",
        region: "Global",
        notes: "Check the balance in the video editor before starting a long recording."
      },
      {
        plan: "Pro+",
        price: "$69.99/yr",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Promotional annual offer",
        notes: "The offer lists 300 credits per month. Verify which credits apply to video editing and check renewal pricing. Generator allowances may exclude Agent tasks."
      }
    ],
    keyFeatures: [
      {
        title: "Segment edits",
        detail: "Select only the introduction to make a revision without changing the closing shot."
      },
      {
        title: "Cutaways",
        detail: "Upload your own B-roll and place it over narration."
      },
      {
        title: "Reframing",
        detail: "Check the 9:16 crop and reposition text that overlaps the subject."
      }
    ],
    quickSteps: [
      "Upload a short narrated clip with a clear opening sentence.",
      "Request captions and one cutaway, then align both on the timeline.",
      "Select the delivery ratio and inspect the MP4 before repeating the workflow."
    ],
    pros: [
      "Individual layers stay adjustable",
      "Desktop browser workflow"
    ],
    cons: [
      "Editor output listed up to 1080p",
      "Credit offer does not specify a universal free output limit"
    ],
    alternatives: [
      "veed",
      "canva",
      "kapwing"
    ],
    faqs: [
      {
        question: "What is the difference between Fotor AI Video Generator and the editor?",
        answer: "Start with the editor if you have a recording to trim or caption. Use generation when you need a new shot, then check its timing against the voice track.",
        link: {
          href: "/categories/ai-video-generators",
          label: "Compare video generation tools"
        }
      },
      {
        question: "Can I edit a Fotor video on a phone?",
        answer: "Fotor supports a mobile browser in landscape mode. A desktop browser gives you more room to position captions and review multiple tracks."
      },
      {
        question: "Can I export a vertical video from Fotor?",
        answer: "Yes. Choose 9:16 and check that the speaker stays in frame. The editor lists up to 1080p MP4 output, but your plan may restrict what you can download.",
        link: {
          href: "https://www.fotor.com/ai-video-editor/",
          label: "Check Fotor’s supported formats"
        }
      }
    ],
    sourceUrl: "https://www.fotor.com/ai-video-editor/",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "pollo-ai",
    name: "Pollo AI",
    aliases: [
      "Pollo AI Video Editor",
      "Pollo AI Video to Video"
    ],
    monogram: "PO",
    accentColor: "#8f3acb",
    officialUrl: "https://pollo.ai/ai-video-editor",
    pricingUrl: "https://pollo.ai/pricing",
    detailIntro: {
      seoTitle: "Pollo AI Video Editor: Free Credits and Pricing",
      summary: "Use Pollo AI to change a scene in existing footage. Free credits cover eligible edits. Model and duration affect the cost of each attempt.",
      link: {
        href: "/categories/ai-video-generators",
        label: "Compare AI generation workflows"
      },
      exportHeading: "Is Pollo AI free for video editing?",
      pricingHeading: "Pollo AI pricing and credit rollover"
    },
    tagline: "Change a background, remove a distracting prop or adjust lighting in uploaded footage.",
    description: "A video-to-video pass can preserve a camera move while changing the room around it. Start with a segment where your subject crosses an object. Compare the outlines frame by frame before using the new shot in a longer edit.",
    bestFor: "Short, isolated visual changes where another shoot would be difficult.",
    notFor: "A full interview edit, exact product label reproduction or frame-accurate dialogue cuts.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai",
      "ai-generator",
      "online"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "Pollo lists a Free plan. The available credits and model access determine which edits you can run.",
    freeExportMax: "Not verified",
    outputNote: "Select a generation model before you choose the aspect ratio. Read the credit quote for that specific size and duration.",
    supports1080p: null,
    supports4k: null,
    watermark: "Not verified",
    watermarkConditions: "Lite and Pro list watermark-free outputs. Free export branding is unconfirmed. Check the selected model before using a clip for client work.",
    accountRequired: "Not verified",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Credit use depends on model and duration. Unused subscription credits expire at the end of the billing cycle.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Credit limited",
        region: "Global",
        notes: "Use a short sample to check eligibility and visual consistency."
      },
      {
        plan: "Lite",
        price: "$15/mo",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Monthly",
        notes: "400 credits per month. The plan lists watermark-free output."
      },
      {
        plan: "Pro",
        price: "$29/mo",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Monthly",
        notes: "The default monthly selection includes 800 credits. Moving the credit slider changes the price."
      }
    ],
    keyFeatures: [
      {
        title: "Object cleanup",
        detail: "Remove a stray background prop and watch the space it occupied as the camera moves."
      },
      {
        title: "Scene replacement",
        detail: "Describe the new setting and specify which parts of the original shot should remain."
      },
      {
        title: "Lighting changes",
        detail: "Test a new time of day and compare shadows against adjacent shots."
      }
    ],
    quickSteps: [
      "Upload a steady shot with permission to modify it.",
      "Request one change and review the quoted credit cost.",
      "Compare the opening, middle and final frames with the original before assembling the sequence."
    ],
    pros: [
      "Useful for localized changes",
      "Can work from an existing shot"
    ],
    cons: [
      "Repeated attempts spend credits",
      "Moving edges can require manual review"
    ],
    alternatives: [
      "runway",
      "fotor-video-editor",
      "topview"
    ],
    faqs: [
      {
        question: "What is Pollo AI video to video useful for?",
        answer: "Try it when the timing already works but you want a different environment. Keep the source clip so you can restore details that drift across frames.",
        link: { href: "/software/kling-ai#features", label: "Transfer a performance to a character with Kling" }
      },
      {
        question: "Do Pollo AI credits roll over?",
        answer: "Unused subscription credits do not carry over. Review your balance before renewal and check any separate terms for add-on packs.",
        link: {
          href: "https://pollo.ai/pricing",
          label: "Read Pollo AI’s billing FAQ"
        }
      },
      {
        question: "Can Pollo replace a timeline editor?",
        answer: "Use it for a revised shot. Return to a timeline editor to match sound, control cuts and finish the full sequence.",
        link: {
          href: "/software/davinci-resolve",
          label: "Explore a desktop finishing workflow"
        }
      }
    ],
    sourceUrl: "https://pollo.ai/ai-video-editor",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "topview",
    name: "Topview AI",
    aliases: [
      "Topview",
      "Topview AI Video Generator"
    ],
    monogram: "TV",
    accentColor: "#047b72",
    officialUrl: "https://www.topview.ai/ai-product-video",
    pricingUrl: "https://www.topview.ai/pricing",
    detailIntro: {
      seoTitle: "Topview AI Pricing and Product Video Workflow",
      summary: "Topview AI turns a product URL or images into an ad draft. Check the script against the listing and verify branding before you buy credits.",
      link: {
        href: "/software/invideo-ai",
        label: "Compare script-based video creation"
      },
      exportHeading: "Is Topview AI free without a watermark?",
      pricingHeading: "Topview AI pricing and monthly credits"
    },
    tagline: "Build product video drafts from a listing, then review the script, voiceover and visual details.",
    description: "A product URL saves setup time, but the page may show multiple sizes or bundles. Work with one SKU per draft. Review what the narrator promises, the accessories in each frame and the final call to action against that exact listing.",
    bestFor: "Small shops testing different introductions for the same product.",
    notFor: "Catalog work requiring every label or accessory to match without manual review.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai-generator",
      "online",
      "ai"
    ],
    pricingModel: "Paid",
    hasFreePlan: null,
    freePlanSummary: "Topview says free credits and export options depend on the current plan and workspace. A permanent free allowance is unconfirmed.",
    freeExportMax: "Not verified",
    outputNote: "Check the final export screen for avatar and resolution charges before producing more product variations.",
    supports1080p: null,
    supports4k: null,
    watermark: "Conditional",
    watermarkConditions: "Confirm watermark removal in the selected workspace. An available generation credit alone does not establish permission to export without branding.",
    accountRequired: "Not verified",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Monthly credits reset each month. Generation costs vary by model. Check remaining credits before rendering another variation.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Plus",
        price: "$180 for 12 months",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Prepaid offer",
        notes: "The offer shows $15 per month as an equivalent rate. The offer delivers 100 credits monthly and lists no automatic renewal."
      },
      {
        plan: "Business",
        price: "$528/yr",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Annual billing",
        notes: "The displayed configuration grants 3,000 credits upfront. Check the selected multiplier before buying."
      }
    ],
    keyFeatures: [
      {
        title: "Listing input",
        detail: "Start with a product URL or provide your own clean pack shots."
      },
      {
        title: "Script and voiceover",
        detail: "Review dimensions and units in narration and captions."
      },
      {
        title: "Creative variants",
        detail: "Change only the opening shot so you can compare two versions of the same pitch."
      }
    ],
    quickSteps: [
      "Select one listing and collect accurate images of the included items.",
      "Generate a short script using two verifiable benefits.",
      "Check the product, narration, branding and call to action in the final download."
    ],
    pros: [
      "Accepts product URLs and images",
      "Useful for testing multiple ad openings"
    ],
    cons: [
      "Generated details need product review",
      "Monthly credits do not accumulate"
    ],
    alternatives: [
      "invideo-ai",
      "heygen",
      "pollo-ai"
    ],
    faqs: [
      {
        question: "Can I turn a product URL into a video with Topview AI?",
        answer: "Yes. Supply a listing or product images and check that the chosen color, quantity and price match the item in the draft.",
        link: {
          href: "https://www.topview.ai/ai-product-video",
          label: "See Topview’s product video workflow"
        }
      },
      {
        question: "How many videos will 100 credits make?",
        answer: "There is no single conversion rate. Check the cost for your model and duration, then divide the balance by that cost and reserve enough for revisions.",
        link: { href: "/software/pexo-ai#pricing", label: "Compare Pexo’s budget for narrated ads" }
      },
      {
        question: "Which tool should I use to change a background in existing footage?",
        answer: "For a single shot, compare a targeted edit against generating a fresh product video. Check the logo and edges during motion.",
        link: {
          href: "/software/pollo-ai",
          label: "Review video-to-video editing in Pollo AI"
        }
      }
    ],
    sourceUrl: "https://www.topview.ai/ai-video-editor",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "lightworks",
    name: "Lightworks",
    aliases: [
      "LWKS",
      "Lightworks Video Editor"
    ],
    monogram: "LW",
    accentColor: "#2568b7",
    officialUrl: "https://lwks.com/",
    pricingUrl: "https://lwks.com/pricing",
    detailIntro: {
      seoTitle: "Lightworks Video Editor: Free vs Pro Export",
      summary: "Lightworks Free exports up to 1080p without a watermark. Create supports 4K and Pro supports 8K. Smaller proxy files have separate limits.",
      link: {
        href: "/categories/professional-video-editors",
        label: "Compare professional timelines"
      },
      exportHeading: "Is Lightworks free without a watermark?",
      pricingHeading: "Lightworks Free vs Create vs Pro"
    },
    tagline: "Cut interviews on Windows, Mac or Linux and export in Full HD on the free plan.",
    description: "If you receive 4K footage for a 1080p interview, separate the camera resolution from your delivery requirements. Build a short sequence with two voices, a cutaway and a title. Check the available export formats before moving the full job.",
    bestFor: "Editors learning multitrack workflows with an HD delivery target.",
    notFor: "Anyone who needs a free UHD master or wants to skip account registration.",
    platforms: [
      "Windows",
      "macOS",
      "Linux"
    ],
    categories: [
      "professional",
      "free",
      "youtube"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "Free includes a multitrack timeline and exports up to 1080p. Register a Lightworks account to get started.",
    freeExportMax: "1080p",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "Lightworks adds no editor watermark. Check third-party preview stock separately.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: null,
    autoCaptions: null,
    aiQuota: "Subtitle export is documented. Confirm speech recognition and any AI allowance before relying on automatic transcription.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Ongoing",
        region: "Global",
        notes: "Full HD delivery and multitrack audio editing."
      },
      {
        plan: "Create",
        price: "$20/mo",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Monthly per user",
        notes: "Up to 4K export with additional audio and titling options. Taxes may apply."
      },
      {
        plan: "Pro",
        price: "$35/mo",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Monthly per user",
        notes: "Up to 8K export. Check the format table against your delivery specification."
      }
    ],
    keyFeatures: [
      {
        title: "Proxy editing",
        detail: "Use a lower-resolution working copy for a smoother cut."
      },
      {
        title: "Multitrack audio",
        detail: "Balance interview dialogue independently of background music."
      },
      {
        title: "Subtitles",
        detail: "Check an SRT sidecar separately from text burned into the picture."
      }
    ],
    quickSteps: [
      "Register and import a short dialogue scene.",
      "Make a rough cut with separate voice and music tracks.",
      "Export at 1080p on Free and check sync on the target player."
    ],
    pros: [
      "Full HD delivery on Free",
      "Desktop options across three operating systems"
    ],
    cons: [
      "Registration required",
      "4K delivery needs an upgrade"
    ],
    alternatives: [
      "kdenlive",
      "davinci-resolve",
      "shotcut"
    ],
    faqs: [
      {
        question: "Is Lightworks Free still limited to 720p?",
        answer: "The current comparison lists 1080p for Free exports. The 720p figure in the proxy size section applies to working copies. Check the export row when choosing a plan.",
        link: {
          href: "https://lwks.com/pricing",
          label: "Compare Lightworks proxy and export limits"
        }
      },
      {
        question: "Does Lightworks put a watermark on YouTube videos?",
        answer: "The editor does not add one. If a mark appears only on certain shots, check whether those clips are stock previews.",
        link: {
          href: "/blog/video-editor-watermark-traps-explained",
          label: "Diagnose a mark in a finished video"
        }
      },
      {
        question: "Do I need Lightworks Pro to export 4K?",
        answer: "Create already lists 4K export. Compare Pro if you need higher output resolution or a specific professional format.",
        link: {
          href: "/software/kdenlive#export-limits",
          label: "Check a free desktop alternative"
        }
      }
    ],
    sourceUrl: "https://lwks.com/faqs",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "vsdc",
    name: "VSDC Free Video Editor",
    aliases: [
      "VSDC Video Editor",
      "VSDC Pro"
    ],
    monogram: "VS",
    accentColor: "#176585",
    officialUrl: "https://www.videosoftdev.com/free-video-editor",
    pricingUrl: "https://www.videosoftdev.com/video-editor-pro",
    detailIntro: {
      seoTitle: "VSDC Free Video Editor: Watermark and Pro",
      summary: "VSDC Free exports 4K without a watermark on Windows for personal and educational projects. Check the Pro license for paid work.",
      link: {
        href: "/categories/windows-video-editors",
        label: "Compare Windows editing options"
      },
      exportHeading: "Does VSDC Free Video Editor add a watermark?",
      pricingHeading: "VSDC Free vs Pro for Windows"
    },
    tagline: "Layer clips, text and graphics on Windows and export personal or school projects without branding.",
    description: "For a class demonstration, put the screen recording underneath a camera inset and place labels beside the controls. Export a short section with both layers moving. If playback or rendering slows, identify which step costs time before comparing Pro.",
    bestFor: "Windows users making personal tutorials or school projects with layered graphics.",
    notFor: "Mac users and paid teams who have not checked commercial licensing.",
    platforms: [
      "Windows"
    ],
    categories: [
      "free",
      "youtube"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    freePlanSummary: "The free edition supports unbranded 4K output. Higher-resolution source support alone does not determine your final export profile.",
    freeExportMax: "4K confirmed",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "VSDC lists no editor watermark or export time limit on Free for personal and educational projects.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "VSDC lists AI generation tools. Check their terms independently of basic timeline editing.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Ongoing",
        region: "Global",
        notes: "Check the intended use and available output profile."
      },
      {
        plan: "Pro",
        price: "$29.99/yr",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Annual subscription",
        notes: "Standard single-user Pro license with commercial use and hardware acceleration. Organizations should check the separate volume terms."
      }
    ],
    keyFeatures: [
      {
        title: "Layered composition",
        detail: "Place a demonstration over a larger screen recording."
      },
      {
        title: "Titles and subtitles",
        detail: "Position labels clear of the controls viewers need to see."
      },
      {
        title: "Hardware acceleration",
        detail: "Check the supported encoder and GPU before upgrading for faster output."
      }
    ],
    quickSteps: [
      "Create a project matching your source frame rate.",
      "Add an inset and a label to a sample section.",
      "Check the export profile and review text clarity at final size."
    ],
    pros: [
      "Free 4K export for personal projects",
      "Flexible layer placement"
    ],
    cons: [
      "Windows desktop focus",
      "Commercial use requires a license check"
    ],
    alternatives: [
      "shotcut",
      "openshot",
      "kdenlive"
    ],
    faqs: [
      {
        question: "Is VSDC Free suitable for commercial videos?",
        answer: "The vendor’s FAQ assigns personal and educational use to Free and lists commercial licensing under Pro. Confirm the applicable terms before starting paid work.",
        link: {
          href: "https://www.videosoftdev.com/the-full-eula",
          label: "Read the VSDC license terms"
        }
      },
      {
        question: "Do I need VSDC Pro for 4K export?",
        answer: "No. The free product page lists 4K export. Pro hardware acceleration affects the rendering workflow, so time a representative clip before upgrading."
      },
      {
        question: "Will VSDC work on a low-end PC?",
        answer: "Test the same clip with and without overlays. Check preview responsiveness and export time separately. A slow preview alone does not tell you whether the finished file will play smoothly.",
        link: {
          href: "/software/openshot#requirements",
          label: "Compare OpenShot hardware requirements"
        }
      }
    ],
    sourceUrl: "https://www.videosoftdev.com/support/faq",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "movavi-video-editor",
    name: "Movavi Video Editor",
    aliases: [
      "Movavi",
      "Movavi Video Editor Plus"
    ],
    monogram: "MV",
    accentColor: "#4c4cc0",
    officialUrl: "https://www.movavi.com/videoeditor/",
    pricingUrl: "https://www.movavi.com/video-editor-plus/buy-now.html",
    detailIntro: {
      seoTitle: "Movavi Video Editor: Trial, Price and Watermark",
      summary: "Movavi Video Editor offers a desktop trial. Check activation and template licenses separately if a watermark appears on your export.",
      link: {
        href: "/best-video-editing-software-for-beginners",
        label: "Compare beginner editors"
      },
      exportHeading: "Is Movavi free to export without a watermark?",
      pricingHeading: "Movavi Video Editor price and add-ons"
    },
    tagline: "Trim pauses, add automatic subtitles and check paid effects before exporting on Windows or Mac.",
    description: "First export ten seconds of your own footage with no templates. Then export the same section with your chosen titles. If a mark appears only on the second file, inspect those assets before changing the editor license.",
    bestFor: "Beginners editing narrated lessons who want quick trims and automatic subtitles.",
    notFor: "Anyone who needs a permanent free editor or assumes every effect comes with the base license.",
    platforms: [
      "Windows",
      "macOS"
    ],
    categories: [
      "beginners",
      "youtube",
      "ai"
    ],
    pricingModel: "Paid",
    hasFreePlan: false,
    freePlanSummary: "The trial is for evaluation. Check its current limits in your installer and review optional renewals at checkout.",
    freeExportMax: "Trial only",
    supports1080p: true,
    supports4k: true,
    watermark: "Conditional",
    watermarkConditions: "The trial can add branding. Even after activation, unlicensed effects, audio or templates may trigger a separate mark.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Automatic subtitles and silence removal are available. Confirm the current usage limits for the selected package.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Video Editor",
        price: "$19.95/mo",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Monthly",
        notes: "Base editor only. Check whether the optional Effects offer is selected before placing an order."
      },
      {
        plan: "Movavi Effects",
        price: "$49.95/mo",
        currency: "USD",
        region: "USD offer",
        billingCycle: "Optional auto-renewal",
        notes: "This separate offer starts with a seven-day trial. The trial applies to Effects and does not set the duration of the editor trial."
      }
    ],
    keyFeatures: [
      {
        title: "Silence removal",
        detail: "Listen for clipped consonants and unnatural gaps after the first pass."
      },
      {
        title: "Automatic subtitles",
        detail: "Correct names and line breaks before applying title styles."
      },
      {
        title: "Template checks",
        detail: "Look for crown icons when an export prompts you to pay."
      }
    ],
    quickSteps: [
      "Save a copy of the project with the original sources linked.",
      "Export a short section without any paid assets.",
      "Check activation, replace unlicensed elements if needed and render from the project again."
    ],
    pros: [
      "Fast first cut for spoken material",
      "Separate checks for license and asset issues"
    ],
    cons: [
      "Trial branding",
      "Additional assets may be billed separately"
    ],
    alternatives: [
      "filmora",
      "clipchamp",
      "videoproc-vlogger"
    ],
    faqs: [
      {
        question: "Does Movavi have a watermark after purchase?",
        answer: "It can. Verify activation first. If only the template version is marked, remove the premium item or confirm your entitlement to that pack, then export again."
      },
      {
        question: "Can I fix a Movavi trial export by activating later?",
        answer: "Keep the project and original media. Activate the editor and export from that project again. Activation does not rewrite an MP4 you already saved.",
        link: {
          href: "https://www.movavi.com/movavi-watermark.html",
          label: "Read Movavi’s export instructions"
        }
      },
      {
        question: "Movavi vs Filmora: what should I compare?",
        answer: "Price the exact title, music and caption workflow you want. Run the same short project through both trial export screens before choosing a license.",
        link: {
          href: "/software/filmora#pricing",
          label: "Check Filmora license options"
        }
      },
      {
        question: "What does the Movavi Video Editor free trial include?",
        answer: "Use the trial to check the editing tools and preview your project. Look for a trial notice at export. The seven-day Effects offer on the purchase page is a separate subscription."
      },
      {
        question: "Can I export a 4K video from Movavi?",
        answer: "Movavi lists 4K exports on Windows and Mac, including MP4 with H.264 or H.265. Check your license and any paid assets before rendering the full project.",
        link: {
          href: "https://www.movavi.com/tools/4k-video-editor/",
          label: "Check Movavi’s 4K export formats"
        }
      }
    ],
    sourceUrl: "https://help.movavi.com/kb/license-usage-rules/why-is-there-a-watermark-on-my-video",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "videoproc-vlogger",
    name: "VideoProc Vlogger",
    aliases: [
      "Digiarty VideoProc Vlogger"
    ],
    monogram: "VP",
    accentColor: "#157861",
    officialUrl: "https://www.videoproc.com/video-editing-software/",
    pricingUrl: "https://www.videoproc.com/support/faq-editor-free/",
    detailIntro: {
      seoTitle: "VideoProc Vlogger: Free License and 4K Export",
      summary: "VideoProc Vlogger is free on Windows and Mac without an editor watermark. Get a code by email to activate up to two computers.",
      link: {
        href: "/best-free-video-editing-software",
        label: "Compare free editors"
      },
      exportHeading: "Is VideoProc Vlogger free without a watermark?",
      pricingHeading: "VideoProc Vlogger license and activation"
    },
    tagline: "Retime action footage with speed curves and export a vlog without paying for a subscription.",
    description: "For a cycling clip, slow the approach to a turn and return to normal speed on the exit. Watch the transition before adding music. A smooth speed curve cannot restore motion detail missing from the original recording.",
    bestFor: "Action-camera users cutting sports footage or travel diaries on a desktop.",
    notFor: "Anyone who needs an editor with no email activation or a browser-only workflow.",
    platforms: [
      "Windows",
      "macOS"
    ],
    categories: [
      "free",
      "beginners",
      "youtube"
    ],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary: "The Vlogger FAQ describes free exports without a time, file-size or resolution cap imposed by the license.",
    freeExportMax: "No plan cap",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "The publisher states that Vlogger adds no logo or opening or closing advertisement.",
    accountRequired: "Yes",
    browserSupported: false,
    aiEditing: null,
    autoCaptions: null,
    aiQuota: "Speed curves and color controls are documented. Automatic captions were not verified for Vlogger.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Vlogger",
        price: "$0",
        currency: "USD",
        billingCycle: "Free license",
        region: "Global",
        notes: "Request a free license code by email. Check that you selected Vlogger when comparing VideoProc products."
      }
    ],
    keyFeatures: [
      {
        title: "Speed ramping",
        detail: "Ease into slow motion and check the transition back to normal speed."
      },
      {
        title: "Resolution presets",
        detail: "Match the timeline to the intended delivery size before adding text."
      },
      {
        title: "Color adjustments",
        detail: "Match saturation across camera angles before applying a look."
      }
    ],
    quickSteps: [
      "Request the code using an email you can access and activate Vlogger.",
      "Import one high-motion shot and set two changes in speed.",
      "Review the motion at full size and export a sample at the intended resolution."
    ],
    pros: [
      "No paid export tier for Vlogger",
      "Variable-speed controls"
    ],
    cons: [
      "Email activation",
      "Desktop installation required"
    ],
    alternatives: [
      "shotcut",
      "kdenlive",
      "movavi-video-editor",
      "gopro-quik"
    ],
    faqs: [
      {
        question: "Where do I get a VideoProc Vlogger license code?",
        answer: "Use the free code option in the login window. Enter a valid email, check the inbox and spam folder, then use the code sent to that address.",
        link: {
          href: "https://www.videoproc.com/video-editing-software/guide-free-win/install-activate.htm",
          label: "Read the free activation guide"
        }
      },
      {
        question: "Can VideoProc Vlogger export 4K?",
        answer: "Yes. The resolution guide lists 3840 × 2160. Use compatible source footage and check the export settings before rendering a long project.",
        link: {
          href: "https://www.videoproc.com/video-editing-software/guide-free-win/resolution-settings.htm",
          label: "See VideoProc’s resolution guide"
        }
      },
      {
        question: "Is VideoProc Vlogger open source?",
        answer: "The publisher describes Vlogger as freeware with a free license code. If you need access to the source code, compare open-source alternatives.",
        link: {
          href: "/categories/open-source-video-editors",
          label: "Browse open-source editors"
        }
      }
    ],
    sourceUrl: "https://www.videoproc.com/video-editing-software/guide-free-win/install-activate.htm",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  },
  {
    slug: "losslesscut",
    name: "LosslessCut",
    aliases: [
      "Lossless Cut",
      "mifi LosslessCut"
    ],
    monogram: "LC",
    accentColor: "#b34c25",
    officialUrl: "https://losslesscut.app/",
    pricingUrl: "https://losslesscut.app/",
    detailIntro: {
      seoTitle: "LosslessCut Download and Keyframe Trimming",
      summary: "LosslessCut trims video without re-encoding compatible streams. Get a free download or a paid store build and check keyframes before sharing.",
      link: {
        href: "/categories/open-source-video-editors",
        label: "Compare open-source editors"
      },
      exportHeading: "Can LosslessCut trim video without quality loss?",
      pricingHeading: "LosslessCut download and store pricing"
    },
    tagline: "Keep sections of long recordings and extract tracks without rendering a new picture stream.",
    description: "For a two-hour screen recording with a ten-minute break, mark the two useful segments and inspect their boundaries. Stream copying avoids a full transcode. The trade-off is that the decoder may need an earlier keyframe to start playback.",
    bestFor: "People trimming recordings, splitting files or extracting a soundtrack while preserving the original streams.",
    notFor: "Projects requiring titles, new color grading or an exact start on every frame.",
    platforms: [
      "Windows",
      "macOS",
      "Linux"
    ],
    categories: [
      "free",
      "open-source"
    ],
    pricingModel: "Free",
    hasFreePlan: true,
    freePlanSummary: "The developer’s free build copies compatible streams at the recorded resolution, including HD and 4K. It cannot turn an HD source into a 4K render by copying it.",
    freeExportMax: "Source resolution",
    supports1080p: true,
    supports4k: true,
    watermark: "None",
    watermarkConditions: "A straight stream copy preserves the picture as recorded, including any branding already present.",
    accountRequired: "Not verified",
    browserSupported: false,
    aiEditing: false,
    autoCaptions: false,
    aiQuota: "The workflow here copies streams. Use a separate transcription tool if the source has no subtitle track.",
    beginnerFriendly: false,
    pricingTiers: [
      {
        plan: "Developer download",
        price: "$0",
        currency: "USD",
        billingCycle: "Open source",
        region: "Global",
        notes: "Use the official GitHub releases and choose the build for your operating system."
      },
      {
        plan: "Store build",
        price: "See store price",
        currency: "Local currency",
        billingCycle: "Optional purchase",
        region: "Global",
        notes: "Store purchases support development and provide store-managed distribution."
      }
    ],
    keyFeatures: [
      {
        title: "Keyframe cuts",
        detail: "Review the leading frames of every kept segment."
      },
      {
        title: "Track selection",
        detail: "Retain a clean microphone track and exclude an unwanted audio stream."
      },
      {
        title: "Joining clips",
        detail: "Test clips from the same camera and recording settings before joining a full batch."
      }
    ],
    quickSteps: [
      "Open a recording and mark the sections to keep.",
      "Check the keyframe immediately before each intended start.",
      "Export to a new file and replay the first seconds and audio at every join."
    ],
    pros: [
      "Avoids a generation of compression on stream copy",
      "Can extract individual tracks"
    ],
    cons: [
      "Keyframes constrain ordinary cut points",
      "Format and codec compatibility matters"
    ],
    alternatives: [
      "smart-media-cutter",
      "vidcutter",
      "shotcut",
      "kdenlive",
      "openshot",
      "handbrake",
      "avidemux",
      "shutter-encoder"
    ],
    faqs: [
      {
        question: "Why does LosslessCut start before my cut point?",
        answer: "A normal lossless cut can snap back to the preceding keyframe. Check for stray frames, especially before sharing a recording that contains private material."
      },
      {
        question: "Where can I download LosslessCut for free?",
        answer: "Use the developer’s GitHub releases or the links on the official site. A paid listing in an app store does not mean the free distribution ended.",
        link: {
          href: "https://github.com/mifi/lossless-cut/releases",
          label: "Open the developer’s releases"
        }
      },
      {
        question: "Can LosslessCut add subtitles?",
        answer: "It can work with existing subtitle tracks in supported formats. Burning text into the video requires changing the picture, so use a timeline editor for that job.",
        link: {
          href: "/software/shotcut",
          label: "Explore Shotcut for rendered edits"
        }
      }
    ],
    sourceUrl: "https://github.com/mifi/lossless-cut",
    checkedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    testStatus: "official-docs"
  }
];
