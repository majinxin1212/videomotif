import { faqSchema } from "@/lib/json-ld";
import type { SoftwareEditor } from "@/data/software";
import { site } from "@/config/site";
import { canonicalUrl } from "@/lib/metadata";

function softwareOffer(editor: SoftwareEditor) {
  // Signup credits alone do not establish an ongoing free offer.
  if (editor.hasFreePlan === null) return undefined;
  const firstPaidMatch = editor.pricingTiers[0]?.price.match(/(\d+(?:\.\d+)?)/);
  return editor.hasFreePlan
    ? {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: editor.freePlanSummary,
      }
    : firstPaidMatch
      ? {
          "@type": "Offer",
          price: firstPaidMatch[1],
          priceCurrency: editor.pricingTiers[0]?.currency || "USD",
          description: `${editor.pricingTiers[0]?.plan}: ${editor.pricingTiers[0]?.price} (${editor.pricingTiers[0]?.billingCycle})`,
        }
      : undefined;
}

export function softwareStructuredData(editor: SoftwareEditor) {
  const schemaOffer = softwareOffer(editor);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: canonicalUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Browse Editors",
            item: canonicalUrl("/software"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: editor.name,
            item: canonicalUrl(`/software/${editor.slug}`),
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: editor.name,
        applicationCategory: "MultimediaApplication",
        operatingSystem: editor.platforms.join(", "),
        url: canonicalUrl(`/software/${editor.slug}`),
        sameAs: editor.officialUrl,
        image: new URL(`/previews/${editor.slug}.jpg`, site.url).href,
        dateModified: editor.updatedAt ?? editor.checkedAt,
        description: editor.description,
        featureList: editor.keyFeatures.map((f) => f.title),
        ...(schemaOffer ? { offers: schemaOffer } : {}),
      },
      faqSchema(editor.faqs),
    ],
  };
}
