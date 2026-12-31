import type { SoftwareEditor } from "./software";

export const AI_VIDEO_EDITORS: SoftwareEditor[] = [
  {
    slug: "kling-ai",
    name: "Kling AI",
    aliases: [
      "Kling",
      "可灵",
      "可灵AI",
      "Kling Motion Control"
    ],
    monogram: "K",
    accentColor: "#145965",
    officialUrl: "https://klingai.com/app/",
    pricingUrl: "https://klingai.com/app/membership/membership-plan",
    detailIntro: {
      seoTitle: "Kling AI Image to Video & Motion Control",
      summary: "Choose between Kling AI image to video and Motion Control. Learn when to supply a final frame, when to upload a performance and what to check before paying.",
      link: {
        href: "/software/vidu-ai#features",
        label: "Compare Vidu for recurring characters"
      },
      exportHeading: "What to check in a Kling AI download",
      pricingHeading: "Kling AI pricing and free access"
    },
    tagline: "Animate a still or direct a character with a recorded performance.",
    description: "The Kling AI video generator offers two useful ways to direct a shot. For a reveal, supply opening and closing frames. For a dancer who must hit a particular pose on a beat, give Motion Control a character image and a movement to follow.",
    bestFor: "Character performances, product reveals and transitions with a planned end frame.",
    notFor: "Cutting a concert from multiple camera angles or synchronizing a full soundtrack.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai-generator",
      "online"
    ],
    pricingModel: "Membership available",
    hasFreePlan: null,
    freePlanSummary: "The seven-day Gold offer is a paid trial with automatic renewal. It does not establish a recurring free allowance. Check your workspace for any account credits before rendering.",
    freeExportMax: "Not verified",
    outputNote: "Gold lists 1080p and 4K generation in China. Model choices can change the available sizes. Compare the generated clip dimensions with the downloaded file before offering a 4K master.",
    supports1080p: true,
    supports4k: true,
    watermark: "Not verified",
    watermarkConditions: "The Chinese Gold plan lists brand watermark removal. A free account’s download rules remain unconfirmed. Check the saved clip using the same model and membership you plan to use for delivery.",
    accountRequired: "Not verified",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Read the generation estimate for your selected model, length and number of outputs.",
    beginnerFriendly: false,
    pricingLinkLabel: "Kling regional membership terms",
    pricingTiers: [
      {
        plan: "Gold membership", price: "¥58/mo", currency: "CNY", region: "China",
        billingCycle: "Monthly renewal",
        notes: "The Chinese storefront lists 660 credits per month. Its new-user offer starts at ¥5.99 for seven days with 200 expiring credits, then ¥46 for the first month and ¥58 per month thereafter. Other regions may differ.",
      },
    ],
    keyFeatures: [
      {
        title: "Image to video",
        detail: "For a box opening on a table, keep the camera and background aligned in the two frames so the lid is the main change."
      },
      {
        title: "Motion Control",
        detail: "Pair a character still with an uploaded movement or a selection from the motion library. Choose a take where the hands stay in frame."
      },
      {
        title: "Keyframes in Kling 4.5 Preview",
        detail: "The web workspace exposes start and end images. Use the last frame to plan a cut to the next shot."
      }
    ],
    quickSteps: [
      "Choose one action and mark the frame where it should finish.",
      "Use keyframes for a destination or Motion Control for a timed gesture. Check the cost before generating.",
      "Compare the pose at the beat and inspect fingers and edges before cutting the clip into your sequence."
    ],
    pros: [
      "Choose the final composition in advance.",
      "Reuse a recorded gesture with a different character."
    ],
    cons: [
      "A poorly framed performance can hide the motion you need.",
      "Membership offers vary by market."
    ],
    alternatives: [
      "vidu-ai",
      "hailuo-ai",
      "higgsfield"
    ],
    faqs: [
      {
        question: "Is Kling AI free for Motion Control?",
        answer: "Free access to this particular mode is unconfirmed. Select the mode and check both its credit estimate and your available balance before subscribing."
      },
      {
        question: "How does Kling AI image to video work with one photo?",
        answer: "Use the photo as the opening frame and describe one change, such as a slow turn. Add an ending image if the final position matters."
      },
      {
        question: "Can I use my own movement reference?",
        answer: "Yes. Kling introduced Motion Control with version 2.6. Pair an uploaded movement with a character image or choose a movement from the library.",
        link: {
          href: "https://ir.kuaishou.com/system/files-encrypted/nasdaq_kms/assets/2026/04/24/18-14-04/Eng%20Annual%20report%202025.pdf#page=11",
          label: "See Kuaishou’s description of Motion Control"
        }
      },
      {
        question: "What if I want the camera to move around a stationary subject?",
        answer: "A camera move calls for a different control. Try a dolly or pan while keeping the subject still.",
        link: {
          href: "/software/higgsfield#features",
          label: "Explore Cinema Studio camera controls"
        }
      }
    ],
    sourceUrl: "https://klingai.com/app/",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "hailuo-ai",
    name: "Hailuo AI",
    aliases: [
      "MiniMax Hailuo AI",
      "海螺",
      "海螺AI",
      "MiniMax H3"
    ],
    monogram: "H",
    accentColor: "#9E4026",
    officialUrl: "https://hailuoai.video/",
    pricingUrl: "https://hailuoai.video/",
    detailIntro: {
      seoTitle: "Hailuo AI Video Generator, Credits & Pricing",
      summary: "Compare Hailuo AI image to video settings for a six-second 1080p shot or a longer 768p take. See how MiniMax H3 differs and when downloads carry a watermark.",
      link: {
        href: "/software/kling-ai#features",
        label: "Compare Kling for a recorded gesture"
      },
      exportHeading: "Hailuo AI free downloads and watermarks",
      pricingHeading: "Hailuo AI pricing and model credits"
    },
    tagline: "Turn a single photo into a short moving insert.",
    description: "In the Hailuo AI video generator, start with a photo for a close-up of a face turning toward the camera, or describe the shot in text if you have no starting image. In Hailuo 2.3, the same 50 credits can buy a longer take or a sharper one. Check the model before comparing that estimate with MiniMax H3.",
    bestFor: "Short inserts where one expression or camera move tells the story.",
    notFor: "A continuous interview or a project requiring precise cuts between recorded takes.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai-generator",
      "online"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    limitedFreeAccess: true,
    freePlanSummary: "Logged-in free users can download watermarked videos. A recurring free credit allowance is unconfirmed.",
    freeExportMax: "Not verified",
    supports1080p: true,
    supports4k: null,
    watermark: "Always on free",
    watermarkConditions: "Hailuo’s subscription terms specify watermarked free downloads and watermark removal for subscribers.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Hailuo 2.3 examples range from 25 to 50 credits. H3 has its own estimate.",
    beginnerFriendly: true,
    outputNote: "Hailuo 2.3 lists 50 credits for six seconds at 1080p. Check whether your account offers that combination before generating. A model price does not guarantee a free 1080p download.",
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Basic access",
        notes: "Watermarked downloads. Check the current credit balance after login."
      },
      {
        plan: "Subscription",
        price: "See checkout",
        billingCycle: "Monthly or annual",
        notes: "Paid plans include priority and watermark removal. The July 14, 2025 terms list Standard at $14.99 per month with 1,000 credits. Confirm the currency, tax and renewal amount at checkout.",
        source: { href: "https://hailuoai.video/doc/payment-policy.html", label: "See dated plan and download terms" }
      }
    ],
    keyFeatures: [
      {
        title: "Hailuo 2.3 image to video",
        detail: "Start with one still. A six-second 768p take costs 25 credits in the published example."
      },
      {
        title: "Length or detail",
        detail: "At 50 credits the examples offer six seconds at 1080p or ten seconds at 768p. Leave a little time at each end for trimming."
      },
      {
        title: "MiniMax H3 references",
        detail: "The H3 workspace accepts up to 12 references. Check its own duration, resolution and cost before reusing a 2.3 budget."
      }
    ],
    quickSteps: [
      "Frame the subject with room for the intended movement.",
      "Try one short motion at 768p. Keep the same still and change only the action if the subject drifts.",
      "Inspect the face or product label at full size, then decide whether extra seconds or finer detail will help the cut."
    ],
    pros: [
      "Published examples make the duration tradeoff clear.",
      "A single still is enough for 2.3."
    ],
    cons: [
      "Free downloads carry branding.",
      "Model changes can alter the budget."
    ],
    alternatives: [
      "kling-ai",
      "vidu-ai",
      "runway"
    ],
    faqs: [
      {
        question: "Is MiniMax Hailuo AI the same as Hailuo 2.3?",
        answer: "Hailuo AI is the creation platform. Hailuo 2.3 and MiniMax H3 are model choices with different inputs and costs."
      },
      {
        question: "Can Hailuo 2.3 generate ten seconds at 1080p?",
        answer: "The published ten-second option is 768p. For 1080p the model guide lists six seconds."
      },
      {
        question: "How do I use Hailuo AI image to video for a product shot?",
        answer: "Start with a clear photo and ask for one change, such as steam rising from a cup. Keep the camera still and check the logo at the end. If you need the same cup from several angles, plan a set of reference images.",
        link: {
          href: "/software/vidu-ai#features",
          label: "Compare Vidu Reference to Video for matching shots"
        }
      },
      {
        question: "How many credits do four test shots need?",
        answer: "Four six-second 768p takes at the published 2.3 rate total 100 credits. Include any retries in your budget."
      },
      {
        question: "Can I download a free Hailuo AI video without a watermark?",
        answer: "The subscription terms reserve clean downloads for paid users. Check your subscription before exporting a client deliverable.",
        link: {
          href: "https://hailuoai.video/doc/payment-policy.html",
          label: "Read Hailuo’s subscription terms"
        }
      }
    ],
    sourceUrl: "https://hailuoai.video/tools/hailuo-2-3-model",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "vidu-ai",
    name: "Vidu AI",
    aliases: [
      "Vidu",
      "Vidu Q4",
      "Vidu Reference to Video"
    ],
    monogram: "V",
    accentColor: "#32439F",
    officialUrl: "https://www.vidu.com/",
    pricingUrl: "https://www.vidu.com/pricing",
    detailIntro: {
      seoTitle: "Vidu AI Video Generator & Free Plan",
      overviewHeading: "Vidu Image to Video vs. Reference to Video",
      summary: "Compare Vidu image to video with Reference to Video. Check Q4 credit costs, monthly reference limits and which plan removes the download watermark.",
      link: {
        href: "/software/hailuo-ai#features",
        label: "Compare single-image animation in Hailuo"
      },
      exportHeading: "Vidu AI free downloads and Q4 resolution",
      pricingHeading: "Vidu AI pricing and reference limits"
    },
    tagline: "Keep a character or product recognizable across a sequence.",
    description: "In the Vidu AI video generator, choose Image to Video if you already have the opening frame, such as a cyclist waiting at a crossing. Choose Reference to Video if the next shot needs a new angle on the same rider. Reuse the rider and helmet as references, then describe the new location and action.",
    bestFor: "Storyboards with recurring people, props or locations.",
    notFor: "Frame-accurate adjustments to an existing multicamera edit.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai-generator",
      "online"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    limitedFreeAccess: true,
    freePlanSummary: "Free includes 10 references a month. The Q4 example lists 540p at two credits per second. Login bonuses can vary. A recurring free generation allowance is unconfirmed.",
    freeExportMax: "Not verified",
    outputNote: "At the listed Q4 rate of two credits per second at 540p, a five-second shot uses ten credits. Check the selected model again after changing resolution. This calculation covers generation only and gives no free download ceiling.",
    supports1080p: null,
    supports4k: null,
    watermark: "Always on free",
    watermarkConditions: "The plan comparison excludes watermark-free downloads on Free and includes them from Standard.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Reference limits and generation credits are separate. Standard lists 800 monthly credits.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Monthly",
        notes: "10 references per month. Clean downloads are excluded."
      },
      {
        plan: "Standard",
        price: "$99",
        currency: "USD",
        billingCycle: "Per year",
        notes: "Pay $99 upfront ($8.25 per month). Standard includes 800 credits and 300 references per month, plus watermark-free downloads."
      }
    ],
    keyFeatures: [
      {
        title: "Reference to Video",
        detail: "Reuse a character and a prop across new angles. Describe the action in each shot separately."
      },
      {
        title: "Image to Video",
        detail: "Animate a composed frame when the initial camera position is already correct."
      },
      {
        title: "Q4 credit planning",
        detail: "At the listed 540p rate, five seconds cost 10 credits. Three versions of that shot cost 30 credits."
      }
    ],
    quickSteps: [
      "Pick a distinguishing feature such as a striped helmet and prepare an unobstructed reference.",
      "Generate a wide shot, then a close-up with the same reference. Keep the color and lighting instructions consistent.",
      "Compare the helmet, clothing and screen direction across the cut before spending credits on more angles."
    ],
    pros: [
      "Separate workflows for a fixed opening and a recurring subject.",
      "The plan table lists reference allowances separately."
    ],
    cons: [
      "Free downloads carry a watermark.",
      "Reference counts alone cannot predict how many clips you can make."
    ],
    alternatives: [
      "hailuo-ai",
      "kling-ai",
      "higgsfield"
    ],
    faqs: [
      {
        question: "Is Vidu AI free for ten videos a month?",
        answer: "The free allowance counts references. The number of clips also depends on your credit balance, model and duration."
      },
      {
        question: "When should I use Vidu image to video?",
        answer: "Use it to animate an existing composition. Choose Reference to Video when the camera angle or scene changes but the subject should remain recognizable."
      },
      {
        question: "How can I change the camera angle without changing the character?",
        answer: "Reuse the same character reference and describe the new viewpoint. Compare details such as helmet stripes between shots. For a continuous camera move, decide where the camera should start and finish instead.",
        link: {
          href: "/software/higgsfield#features",
          label: "Compare pans and dolly moves in Cinema Studio"
        }
      },
      {
        question: "Does Vidu offer downloads without a watermark?",
        answer: "Yes. Standard, Premium and Ultimate include this option in the current plan table."
      },
      {
        question: "Can I specify how the character moves?",
        answer: "Describe the movement in the shot prompt. If a performer has already recorded the timing you want, consider motion transfer.",
        link: {
          href: "/software/kling-ai#features",
          label: "See how Kling Motion Control uses a performance"
        }
      }
    ],
    sourceUrl: "https://www.vidu.com/pricing",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "higgsfield",
    name: "Higgsfield AI",
    aliases: [
      "Higgsfield",
      "Higgsfield Cinema Studio"
    ],
    monogram: "H",
    accentColor: "#42551E",
    officialUrl: "https://higgsfield.ai/",
    pricingUrl: "https://higgsfield.ai/pricing",
    detailIntro: {
      seoTitle: "Higgsfield AI Pricing & Cinema Studio",
      overviewHeading: "How Does the Higgsfield AI Video Generator Work?",
      summary: "Check Higgsfield AI free plan limits and Cinema Studio 4.0 camera controls. Plan a dolly or pan and compare clip length, resolution and watermark rules.",
      link: {
        href: "/software/vidu-ai#features",
        label: "Compare Vidu for subject continuity"
      },
      exportHeading: "Cinema Studio 4.0 output and watermarks",
      pricingHeading: "Higgsfield AI pricing and free limits"
    },
    tagline: "Plan the lens, lighting and camera move for a generated shot.",
    description: "In Cinema Studio 4.0, start a product reveal with a wide view of the shelf. Choose a pan to scan the row or a dolly in to bring one bottle closer. Set the lens and lighting, then generate a short take and check whether the label stays readable.",
    bestFor: "Directors comparing angles, focal lengths and camera movement.",
    notFor: "Fast assembly of a recorded webinar with dozens of cuts.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai-generator",
      "online"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    limitedFreeAccess: true,
    freePlanSummary: "Free accounts can run one generation at a time with selected models and no monthly credit allowance. Check Cinema Studio access separately.",
    freeExportMax: "Not verified",
    supports1080p: true,
    supports4k: null,
    watermark: "Conditional",
    watermarkConditions: "Free generations may show a visible watermark. Paid plans remove visible branding.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: null,
    aiQuota: "Starter lists 270 monthly credits. Model and duration affect the number of videos.",
    beginnerFriendly: false,
    outputNote: "Set the model and duration before comparing plans. A 1080p example from Cinema Studio does not establish the size of a free download. Check the finished shot for both dimensions and visible branding.",
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Limited access",
        notes: "One generation at a time. No monthly credit allocation."
      },
      {
        plan: "Starter",
        price: "$19",
        currency: "USD",
        billingCycle: "Per month",
        notes: "Starter includes 270 monthly credits and watermark-free output. Check the selected model before subscribing.",
        source: { href: "https://higgsfield.ai/blog/higgsfield-pricing-explained", label: "Compare monthly plans and credits" }
      }
    ],
    keyFeatures: [
      {
        title: "Cinema Studio 4.0",
        detail: "Plan a sequence with up to 50 references, a maximum duration of 30 seconds and output up to 1080p for this workflow."
      },
      {
        title: "Camera controls",
        detail: "Choose one movement per shot. Split a pan and a dolly across two shots if you need separate control over when each begins."
      },
      {
        title: "Lens and lighting",
        detail: "Hold lighting constant while testing a different focal length. Compare how much background remains behind the subject."
      }
    ],
    quickSteps: [
      "Set the subject and lighting, then decide what should be visible at the end of the shot.",
      "Choose a pan for lateral discovery or a dolly in to approach the subject. Preview a short take first.",
      "Compare framing and reflections at the cut. Keep the same lens if the next shot should feel continuous."
    ],
    pros: [
      "Camera and lens settings can be planned separately.",
      "Multiple references can guide a sequence."
    ],
    cons: [
      "The free account has no monthly credit allocation.",
      "Studio limits vary from other models on the platform."
    ],
    alternatives: [
      "vidu-ai",
      "kling-ai",
      "pexo-ai"
    ],
    faqs: [
      {
        question: "Is Higgsfield AI free to use?",
        answer: "Yes, with a limited selection of models and one generation at a time. Check which tools your account can open before planning a Cinema Studio project.",
        link: { href: "https://higgsfield.ai/creator-hub/help-center/plans/what-does-the-free-plan-include", label: "Check Higgsfield’s free plan guide" }
      },
      {
        question: "Does Higgsfield Cinema Studio support 4K?",
        answer: "The Cinema Studio 4.0 guide lists up to 1080p. Check the exact workflow before promising a 4K delivery."
      },
      {
        question: "Which Higgsfield camera controls work for a product reveal?",
        answer: "A pan follows a row of items. A dolly in brings one item closer. Start with a still subject so you can judge the move."
      },
      {
        question: "Can I combine a pan and a dolly in one Cinema Studio shot?",
        answer: "Cinema Studio 4.0 lets you choose one camera move per shot. End the pan with the bottle centered, then start a second shot from that framing for the dolly in. For a simpler shot, you can animate a single photo.",
        link: {
          href: "/software/hailuo-ai#features",
          label: "Check Hailuo’s single-image settings and credit costs"
        }
      },
      {
        question: "What if I need narration and captions for the whole video?",
        answer: "For a narrated draft, start with a script and review the scenes against the voiceover.",
        link: {
          href: "/software/pexo-ai#features",
          label: "See Pexo’s script workflow"
        }
      }
    ],
    sourceUrl: "https://higgsfield.ai/blog/cinema-studio-4-0-complete-guide",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  },
  {
    slug: "pexo-ai",
    name: "Pexo AI",
    aliases: [
      "Pexo",
      "Pexo Video Agent"
    ],
    monogram: "P",
    accentColor: "#663BA1",
    officialUrl: "https://pexo.ai/",
    pricingUrl: "https://pexo.ai/pricing",
    detailIntro: {
      seoTitle: "Pexo AI Video Generator, Pricing & Free Plan",
      summary: "See how the Pexo AI video agent turns a brief into narrated scenes. Check free access, Pro downloads, commercial rights and the cost of revisions.",
      link: {
        href: "/software/invideo-ai#pricing",
        label: "Compare InVideo AI plans"
      },
      exportHeading: "Pexo video downloads and usage rights",
      pricingHeading: "Pexo AI pricing and Pro credits"
    },
    tagline: "Draft a narrated video and revise individual scenes in chat.",
    description: "The Pexo AI video generator takes a brief or script and proposes a direction, scenes, voiceover and captions. For a product explainer, start with a customer question and a short demonstration. Check that the narration describes the product actually shown.",
    bestFor: "Teams revising a short explainer, product ad or social video from a brief.",
    notFor: "Editors who need to place every audio cut by timecode.",
    platforms: [
      "Web"
    ],
    categories: [
      "ai-generator",
      "online",
      "ai"
    ],
    pricingModel: "Freemium",
    hasFreePlan: true,
    limitedFreeAccess: true,
    freePlanSummary: "Check the balance on Home. Recurring free credits and free downloads are unconfirmed. Clean exports require an active subscription.",
    freeExportMax: "Not verified",
    outputNote: "Check for a download button on the finished movie before purchasing more generation credits. A remaining credit balance after a subscription ends does not preserve watermark removal. The maximum size of a free download is unconfirmed.",
    supports1080p: null,
    supports4k: null,
    watermark: "Conditional",
    watermarkConditions: "Watermark-free exports require an active Pro, Elite or Max subscription, even if you still have credits after cancellation.",
    accountRequired: "Yes",
    browserSupported: true,
    aiEditing: true,
    autoCaptions: true,
    aiQuota: "Monthly subscription credits expire each cycle, including on annual plans. Promotional and add-on credits have separate expiry dates.",
    beginnerFriendly: true,
    pricingTiers: [
      {
        plan: "Free",
        price: "$0",
        currency: "USD",
        billingCycle: "Starter access",
        notes: "Select the balance on Home to see your available credits."
      },
      {
        plan: "Pro",
        price: "$324",
        currency: "USD",
        billingCycle: "Per year",
        notes: "Pay $324 upfront ($27 per month) or $30 month to month. Pro includes 3,000 monthly credits. A limited-time bonus adds 1,800 for a total of 4,800 while offered. Includes asset downloads, clean exports and commercial use.",
        source: { href: "https://pexo.ai/guide/credits-rules", label: "Check credit expiry and export rights" }
      }
    ],
    keyFeatures: [
      {
        title: "Brief to scenes",
        detail: "Specify the audience, duration and one takeaway. Review the order of scenes before refining images."
      },
      {
        title: "Voiceover and captions",
        detail: "Check names, dates and units against the spoken line. Leave enough time to read the final caption."
      },
      {
        title: "Chat revisions",
        detail: "Ask for one concrete change, such as holding the product close-up through the last sentence. Recheck the surrounding cuts."
      }
    ],
    quickSteps: [
      "Provide a short script with the exact product name and the action you want viewers to take.",
      "Review the proposed scenes. Ask for changes to the demonstration before refining narration and captions.",
      "Check the balance and download rights, then play the finished video once muted to proofread the captions."
    ],
    pros: [
      "Review a draft in ordinary language.",
      "Pro includes separate asset downloads."
    ],
    cons: [
      "Monthly output varies with the models used.",
      "Bonus credits can change the apparent cost per second."
    ],
    alternatives: [
      "invideo-ai",
      "higgsfield",
      "topview"
    ],
    faqs: [
      {
        question: "Is Pexo AI free?",
        answer: "Pexo offers a free account. Free downloads are unconfirmed. Check your balance on Home before starting. An active paid plan is required for watermark-free exports."
      },
      {
        question: "How many videos can I make with Pexo Pro?",
        answer: "Pexo estimates 120 to 300 seconds per month with the limited-time bonus. That works out to four to ten 30-second drafts before revisions, depending on model selection.",
        link: { href: "https://pexo.ai/blog/best-affordable-ai-video-generators-5372", label: "See Pexo’s Pro pricing and output estimates" }
      },
      {
        question: "Do Pexo credits roll over on an annual plan?",
        answer: "No. Each month’s unused subscription credits expire when the next allocation arrives. Check the separate expiry dates for promotional credits and purchased packs.",
        link: { href: "https://pexo.ai/guide/credits-rules", label: "Read the Pexo credit rules" }
      },
      {
        question: "Can I use a Pexo AI video in a paid ad?",
        answer: "Pro includes commercial use rights and watermark-free downloads. Check permissions for any logos, voices or footage you supplied."
      },
      {
        question: "Should I use a video agent for one camera move?",
        answer: "A scene-based draft helps when you need a complete narrative. For a single insert, choose the lens and movement directly.",
        link: {
          href: "/software/higgsfield#features",
          label: "Compare Cinema Studio camera moves"
        }
      }
    ],
    sourceUrl: "https://pexo.ai/guide/intro",
    checkedAt: "2026-12-29",
    updatedAt: "2026-12-31",
    testStatus: "official-docs"
  }
];
