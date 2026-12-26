import type { LegalTranslations } from "./types";

export const en: LegalTranslations = {
  ui: {
    toc: "On this page",
    more: "Read more",
    related: "Related policies",
    relatedBody:
      "Review how we handle site data and the terms governing VideoMotif.",
    legalLabel: "Legal",
    legalDocs: "Legal documents",
    bannerTitle: "Your privacy matters",
    bannerBody:
      "We use essential cookies for sign-in, local storage for your preferences and aggregate analytics to measure site performance. We do not sell personal data or run cross-site ad trackers.",
    bannerAccept: "Got it",
    bannerManage: "Manage",
    consentHeading: "Before you continue",
    consentBody:
      "By submitting a tool or sponsor inquiry, you agree to our Terms of Service and acknowledge our Privacy Policy.",
    consentPrivacy: "Privacy Policy",
    consentTerms: "Terms of Service",
    effectiveNote: "Last updated:",
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    shortTitle: "Privacy",
    updated: "December 26, 2026",
    intro:
      "This Privacy Policy explains how {{legalEntity}} (\"VideoMotif\", \"we\", \"us\") collects, uses, and protects information when you browse our video software directory, compare tools, or submit a software listing or sponsorship inquiry. It is designed to meet the requirements of the GDPR, the UK GDPR, the California Consumer Privacy Act (CCPA/CPRA), and applicable international privacy laws.",
    relatedBody:
      "Review the terms that govern your use of VideoMotif.",
    sections: [
      {
        id: "controller",
        heading: "1. Data controller and contact",
        paragraphs: [
          "The data controller for information processed through this website is {{legalEntity}}. For any privacy question, data request, or complaint, contact us at {{contactEmail}}.",
          "If you are in the European Economic Area, the United Kingdom, or another region with a data protection authority, you also have the right to lodge a complaint with your local supervisory authority.",
        ],
      },
      {
        id: "data-we-collect",
        heading: "2. Information we collect",
        paragraphs: [
          "VideoMotif does not require an account to browse, filter, or compare video software. We keep data collection to the minimum needed to operate the directory:",
        ],
        cards: [
          {
            title: "Tool & sponsor submissions",
            description:
              "When you submit a tool on /submit or reserve a placement on /advertise, we collect the product details, URLs, pricing notes, and work contact email you voluntarily provide so our editors can verify and respond to your submission.",
          },
          {
            title: "Accounts and orders",
            description:
              "Sign-in is required for free and paid submissions. We link your submissions and orders to your account ID. During sign-in your browser stores a form draft that can be restored for up to one hour. Payment processing and order history include the plan, reference number, amounts, dates and payment status.",
          },
          {
            title: "Local browser preferences",
            description:
              "Your light/dark theme preference and cookie notice acknowledgment are stored locally in your browser's localStorage. This preference data stays on your device.",
          },
          {
            title: "Aggregate analytics & logs",
            description:
              "We may use privacy-first aggregate analytics (such as Cloudflare Web Analytics) and standard hosting server logs (IP address, user agent, request timestamps) to measure page performance, prevent spam, and keep the site reliable.",
          },
          {
            title: "Direct correspondence",
            description:
              "If you email us at {{contactEmail}} with a spec correction, partnership inquiry, or privacy request, we retain your message and email address only as needed to reply.",
          },
        ],
      },
      {
        id: "how-we-use",
        heading: "3. How we use information and legal bases",
        paragraphs: [
          "Under the GDPR, we rely on legitimate interests (operating a secure, accurate directory and measuring aggregate traffic), performance of a contract or pre-contractual steps (reviewing software submissions and sponsor bookings you request), and compliance with legal obligations.",
        ],
        bullets: [
          "To review, verify, and publish tool submissions and communicate with submitters or sponsors.",
          "To keep software specifications, pricing notes, and watermark policies accurate.",
          "To protect forms against spam and abuse and maintain website uptime and security.",
          "To understand aggregate page performance and which comparison guides are most helpful.",
        ],
      },
      {
        id: "affiliates",
        heading: "4. Outbound links, affiliates, and third-party sites",
        paragraphs: [
          "VideoMotif links to official third-party software websites, pricing pages, and app stores. Some outbound links may be affiliate links that earn us a commission at no extra cost to you, and featured placements are clearly labeled as sponsored.",
        ],
        callout:
          "Once you click an outbound link to a third-party vendor, that vendor's own privacy policy and cookie practices govern your visit. We do not control third-party websites.",
      },
      {
        id: "processors",
        heading: "5. Service providers",
        paragraphs: [
          "We rely on a small number of infrastructure providers to host the website and store submission records:",
        ],
        bullets: [
          "**Supabase:** account authentication and storage for submissions and orders.",
          "**Cloud hosting & CDN (Vercel / Cloudflare):** serving web pages, protecting against abuse, and privacy-first aggregate web analytics.",
        ],
        paragraphsAfterBullets: [
          "We do not sell your personal information and do not share form contact emails with third-party data brokers.",
        ],
      },
      {
        id: "retention",
        heading: "6. Retention and deletion",
        paragraphs: [
          "Submission and sponsor inquiry records are retained only as long as needed to review listings, manage active placements, and comply with accounting or legal obligations. Server logs are rotated automatically. You may request deletion of your contact email or submission record at any time by emailing {{contactEmail}}.",
        ],
      },
      {
        id: "cookies",
        heading: "7. Cookies and local storage",
        paragraphs: [
          "We do not set advertising or cross-site tracking cookies. We use essential cookies to complete sign-in and maintain your session. Browser localStorage remembers your theme and privacy notice preferences. If optional analytics are enabled, they operate in aggregate to measure page views and Web Vitals.",
        ],
      },
      {
        id: "security",
        heading: "8. Security",
        paragraphs: [
          "We use HTTPS encryption, server-side input validation, honeypot spam filtering, and Row Level Security (RLS) access controls on submission databases to protect information sent to us. No online transmission is 100% immune from risk, so we cannot guarantee absolute security.",
        ],
      },
      {
        id: "rights",
        heading: "9. Your privacy rights",
        paragraphs: [
          "Depending on your jurisdiction (including GDPR, UK GDPR, and CCPA/CPRA), you may have the right to access, correct, export, or delete personal data you have submitted to us, or object to certain processing. We do not sell or share personal information for cross-context behavioral advertising.",
          "To exercise your rights, email {{contactEmail}} and we will respond within the timeframe required by applicable law.",
        ],
      },
      {
        id: "children",
        heading: "10. Children's privacy",
        paragraphs: [
          "VideoMotif is a general-audience software reference directory and is not directed to children under 16. We do not knowingly collect personal information from children. If you believe a child submitted personal details through our forms, contact {{contactEmail}} and we will delete them promptly.",
        ],
      },
      {
        id: "changes",
        heading: "11. Changes to this policy",
        paragraphs: [
          "We may update this Privacy Policy as the directory evolves. We will update the \"Last updated\" date at the top of this page whenever changes are posted.",
        ],
      },
      {
        id: "contact",
        heading: "12. Contact us",
        paragraphs: [
          "Questions or requests about this Privacy Policy can be sent to {{contactEmail}}.",
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms of Service",
    shortTitle: "Terms",
    updated: "December 25, 2026",
    intro:
      "These Terms of Service (\"Terms\") govern your access to and use of the VideoMotif software directory website operated by {{legalEntity}} (\"we\", \"us\"). By accessing or using VideoMotif, you agree to these Terms.",
    relatedBody:
      "Review how we collect and handle site data.",
    sections: [
      {
        id: "service",
        heading: "1. About the directory",
        paragraphs: [
          "VideoMotif is an independent informational directory comparing video editing software, AI video tools, and screen recorders by pricing, platforms, export limits, and watermark policies. We do not develop, sell, or provide technical support for third-party software listed in the directory.",
        ],
      },
      {
        id: "accuracy",
        heading: "2. Pricing, specs, and editorial independence",
        paragraphs: [
          "Software vendors frequently change pricing tiers, free export caps, watermark rules, and regional availability. While we verify specifications against official documentation and display last-checked dates, you should always confirm live pricing and license terms on the vendor's official website before purchasing.",
          "Some outbound links are affiliate links and certain placements may be sponsored. Sponsored placements are clearly labeled and do not alter our factual export-limit or watermark disclosures.",
        ],
      },
      {
        id: "submissions",
        heading: "3. Tool submissions and sponsorships",
        paragraphs: [
          "If you submit a product via /submit or request a sponsored placement via /advertise, you represent that the information you provide is accurate and that you are authorized to submit it. We reserve the right to edit descriptions for clarity, verify claims independently, or decline submissions that do not meet our directory criteria.",
        ],
      },
      {
        id: "acceptable-use",
        heading: "4. Acceptable use",
        paragraphs: ["You agree not to use VideoMotif to:"],
        bullets: [
          "Submit false, misleading, malicious, or infringing product listings or URLs.",
          "Spam our submission forms, bypass rate limits, or disrupt site infrastructure.",
          "Republish or mirror our compiled specification tables or editorial guides in bulk without permission.",
        ],
      },
      {
        id: "ip",
        heading: "5. Intellectual property and trademarks",
        paragraphs: [
          "All original VideoMotif editorial copy, comparison layouts, and site branding are owned by {{legalEntity}}. Third-party software names, logos, and interface previews belong to their respective trademark holders and are displayed solely for identification and comparative reference.",
        ],
      },
      {
        id: "disclaimer",
        heading: "6. Disclaimers",
        paragraphs: [
          "VideoMotif is provided on an \"as is\" and \"as available\" basis without warranties of any kind. We are not responsible for the availability, performance, licensing changes, or privacy practices of any third-party software linked from this site.",
        ],
      },
      {
        id: "liability",
        heading: "7. Limitation of liability",
        paragraphs: [
          "To the maximum extent permitted by law, {{legalEntity}} will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss arising from your use of third-party software discovered through VideoMotif. Our aggregate liability for any claim is limited to the amount you paid us, if any, in the twelve months preceding the claim.",
        ],
      },
      {
        id: "changes",
        heading: "8. Changes to these Terms",
        paragraphs: [
          "We may revise these Terms from time to time by updating the \"Last updated\" date on this page. Continued use of the website after changes take effect constitutes acceptance of the revised Terms.",
        ],
      },
      {
        id: "law",
        heading: "9. Governing law and contact",
        paragraphs: [
          "These Terms are governed by applicable law, without depriving consumers of mandatory statutory protections in their country of residence. For questions, corrections, or takedown requests, contact {{contactEmail}}.",
        ],
      },
    ],
  },
};
