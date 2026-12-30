import { platformLabel } from "@/data/editor-limits";
import { faqSchema } from "@/lib/json-ld";
import { INFO_CARD_SLUGS, type SoftwareEditor } from "@/data/software";
import { site } from "@/config/site";
import { canonicalUrl } from "@/lib/metadata";

function softwareOffer(editor: SoftwareEditor) {
  if (editor.hasFreePlan === true) {
    return {
      "@type": "Offer",
      name: editor.limitedFreeAccess ? "Limited free access" : editor.pricingTiers.find(t => t.price === "$0")?.plan ?? "Free access",
      price: "0",
      priceCurrency: "USD",
      description: editor.freePlanSummary,
    };
  }

  // Never infer an app price from a trial, an API rate or a multi-price string.
  const tier = editor.pricingTiers.find(t => t.paidOffer) ??
    (editor.hasFreePlan === false ? editor.pricingTiers[0] : undefined);
  if (!tier || tier.currency !== "USD") return undefined;
  const match = tier.price.trim().match(/^\$((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?:\/(mo|yr|wk))?$/);
  if (!match) return undefined;
  const price = match[1].replaceAll(",", "");
  if (Number(price) <= 0) return undefined;
  const unitCode = tier.priceUnit ??
    ({ mo: "MON", yr: "ANN", wk: "WEE" } as Record<string, string>)[match[2]];
  return {
    "@type": "Offer",
    name: tier.plan,
    price,
    priceCurrency: tier.currency,
    description: `${tier.plan} · ${tier.price} · ${tier.billingCycle}. ${tier.notes}`,
    ...(unitCode && {
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price,
        priceCurrency: tier.currency,
        unitCode,
        description: tier.billingCycle,
      },
    }),
  };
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
        operatingSystem: editor.platforms.map(p => platformLabel(p, editor.appleSiliconOnly)).join(", "),
        url: canonicalUrl(`/software/${editor.slug}`),
        sameAs: editor.officialUrl,
        ...(!INFO_CARD_SLUGS.has(editor.slug) && {
          image: new URL(`/previews/${editor.slug}.jpg`, site.url).href,
        }),
        dateModified: editor.updatedAt ?? editor.checkedAt,
        description: editor.description,
        featureList: editor.keyFeatures.map((f) => f.title),
        ...(schemaOffer ? { offers: schemaOffer } : {}),
      },
      faqSchema(editor.faqs),
    ],
  };
}
