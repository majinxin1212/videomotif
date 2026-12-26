import { SPONSOR_DURATIONS, SUBMIT_TIERS } from "@/config/pricing";
import type { LegalTranslations } from "./types";

const listingPrices = SUBMIT_TIERS.map((tier) => `${tier.name} (${tier.price})`).join(", ");
const sponsorPrices = SPONSOR_DURATIONS.map((term) => `${term.price} for ${term.label.toLowerCase()}`).join(", ");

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
    updated: "December 27, 2026",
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
              "When you submit a tool or request a sponsorship, we collect the product details, URLs, pricing notes and contact email you provide so our editors can verify and respond to your submission. We may record your IP address to prevent abuse.",
          },
          {
            title: "Accounts and drafts",
            description:
              "Sign-in is required for free and paid submissions. We link your submissions and orders to your account ID. During sign-in your browser stores a form draft that can be restored for up to one hour.",
          },
          {
            title: "Orders and payments",
            description:
              "We use your account email for checkout, even if you enter a different contact email on the form. Order records include your product name, plan, order and transaction references, dates, amounts, currency and payment status. Our submission forms do not collect card numbers or security codes.",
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
          "To fulfill orders, verify payments, handle refunds and disputes, and keep accounting records.",
          "To keep software specifications, pricing notes, and watermark policies accurate.",
          "To protect forms against spam and abuse and maintain website uptime and security.",
          "To understand aggregate page performance and which comparison guides are most helpful.",
        ],
      },
      {
        id: "affiliates",
        heading: "4. Outbound links, affiliates, and third-party sites",
        paragraphs: [
          "VideoMotif links to official third-party software websites, pricing pages, and app stores. Some outbound links may earn us an affiliate commission at no extra cost to you. Featured listings carry a Featured badge. Sponsored placements are marked as ads.",
        ],
        callout:
          "Once you click an outbound link to a third-party vendor, that vendor's own privacy policy and cookie practices govern your visit. We do not control third-party websites.",
      },
      {
        id: "processors",
        heading: "5. Service providers",
        paragraphs: [
          "We use the following providers to run the directory, respond to requests and process orders.",
        ],
        bullets: [
          "**Supabase** handles account authentication and stores submissions and orders. If you choose Google sign-in, Google authenticates your account.",
          "**Resend** handles email delivery and our support inbox. It processes email addresses, message content and delivery information.",
          "If team notifications are enabled, we may send submission details, contact emails and payment updates to our team through **Feishu** or another configured notification service.",
          "**Waffo Pancake** acts as merchant of record for purchases made through its checkout. We may share the buyer email, product name, plan, currency and order or submission references. Waffo collects payment details and reports transaction references, amounts and payment, refund or dispute status to us.",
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
          "We keep submissions, support messages and order records for as long as needed to review listings, deliver placements, resolve disputes and meet accounting or legal obligations. Server logs are rotated automatically. You can request deletion at {{contactEmail}}. We may need to keep records required by law.",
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
    updated: "December 27, 2026",
    intro:
      "These Terms of Service (\"Terms\") govern your access to and use of the VideoMotif software directory website operated by {{legalEntity}} (\"we\", \"us\"). By accessing or using VideoMotif, you agree to these Terms.",
    relatedBody:
      "Review how we collect and handle site data.",
    sections: [
      {
        id: "service",
        heading: "1. About the directory",
        paragraphs: [
          "VideoMotif is an independent directory. Anyone can browse and compare third-party video software for free. We sell editorial reviews, featured listings and sponsored placements on VideoMotif to software publishers.",
          "The software makers operate the tools described in the directory. VideoMotif does not generate or edit images or video, offer AI models or sell access to third-party software.",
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
          "When you [submit a tool](/submit) or [request a sponsorship](/advertise), you confirm that your information is accurate and you have permission to submit it. Our editors check claims, may edit descriptions for clarity and may reject submissions. Payment does not guarantee approval or a favorable review.",
          "We publish approved listings on VideoMotif. Featured includes a 30-day highlight. Approved sponsorships run for the purchased term and are labeled as ads.",
        ],
      },
      {
        id: "billing",
        heading: "4. Prices and billing",
        paragraphs: [
          "All prices are in US dollars. Each paid plan is a one-time purchase with no subscription or automatic renewal. See [pricing and plan details](/pricing) before ordering.",
          `**Directory listings** — ${listingPrices}.`,
          `**Sponsored placements** — ${sponsorPrices}.`,
          "Sign in to submit a tool or sponsorship request. Submitting the form does not charge you. For paid plans, review the total, including any applicable tax, at Waffo Pancake checkout before confirming payment. Waffo Pancake is the merchant of record. Paid submissions enter editorial review once payment is confirmed.",
        ],
      },
      {
        id: "refunds",
        heading: "5. Cancellations and refunds",
        paragraphs: [
          "You can cancel eligible unpaid orders at no charge in [My orders](/payment) or withdraw eligible submissions in [My submissions](/submissions). For cancellation help or a refund, email {{contactEmail}} with your product URL and submission or order reference.",
          "If we issue a final rejection of a paid listing or sponsorship, we will refund the full amount paid. A request for corrections gives you a chance to resubmit before a final decision.",
          "If you withdraw a paid request or ask for a refund after publication, our team reviews your request individually, taking into account the review work completed and any placement already delivered. Withdrawal alone does not trigger an automatic refund. Your mandatory consumer rights remain unaffected.",
        ],
      },
      {
        id: "acceptable-use",
        heading: "6. Acceptable use and enforcement",
        paragraphs: ["You agree not to use VideoMotif to:"],
        bullets: [
          "Submit false, misleading, malicious, or infringing product listings or URLs.",
          "Spam our submission forms, bypass rate limits, or disrupt site infrastructure.",
          "Republish or mirror our compiled specification tables or editorial guides in bulk without permission.",
        ],
        paragraphsAfterBullets: [
          "Report abuse or infringement to {{contactEmail}} with the relevant URL and a description. Our editors review reports and the submitted material. We may request corrections, reject or remove a listing or ad, or restrict submissions or suspend an account for serious or repeated violations. You can request a review of a decision by emailing us.",
        ],
      },
      {
        id: "ip",
        heading: "7. Intellectual property and trademarks",
        paragraphs: [
          "All original VideoMotif editorial copy, comparison layouts, and site branding are owned by {{legalEntity}}. Third-party software names, logos, and interface previews belong to their respective trademark holders and are displayed solely for identification and comparative reference.",
        ],
      },
      {
        id: "disclaimer",
        heading: "8. Disclaimers",
        paragraphs: [
          "VideoMotif is provided on an \"as is\" and \"as available\" basis without warranties of any kind. We are not responsible for the availability, performance, licensing changes, or privacy practices of any third-party software linked from this site.",
        ],
      },
      {
        id: "liability",
        heading: "9. Limitation of liability",
        paragraphs: [
          "To the maximum extent permitted by law, {{legalEntity}} will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss arising from your use of third-party software discovered through VideoMotif. Our aggregate liability for any claim is limited to the amount you paid us, if any, in the twelve months preceding the claim.",
        ],
      },
      {
        id: "changes",
        heading: "10. Changes to these Terms",
        paragraphs: [
          "We may revise these Terms from time to time by updating the \"Last updated\" date on this page. Continued use of the website after changes take effect constitutes acceptance of the revised Terms.",
        ],
      },
      {
        id: "law",
        heading: "11. Governing law and contact",
        paragraphs: [
          "These Terms are governed by applicable law, without depriving consumers of mandatory statutory protections in their country of residence. For questions, corrections, or takedown requests, contact {{contactEmail}}.",
        ],
      },
    ],
  },
};
