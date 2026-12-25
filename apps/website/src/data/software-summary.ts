import type { SoftwareEditor } from "./software";
import { getFeaturedUntil } from "./featured";

/**
 * Lightweight projection of SoftwareEditor containing only the fields needed
 * to render directory cards, hashtags, and the homepage spec matrix.
 * Prevents serializing full editorial descriptions, FAQs, pros/cons, and pricing
 * tiers across the RSC -> Client boundary on summary views.
 */
export type SoftwareCardData = Pick<
  SoftwareEditor,
  | "slug"
  | "name"
  | "monogram"
  | "accentColor"
  | "officialUrl"
  | "webAppUrl"
  | "tagline"
  | "platforms"
  | "categories"
  | "pricingModel"
  | "hasFreePlan"
  | "freeExportMax"
  | "supports4k"
  | "watermark"
  | "accountRequired"
  | "browserSupported"
  | "autoCaptions"
  | "featuredUntil"
>;

export function toSoftwareCardData(editor: SoftwareEditor): SoftwareCardData {
  return {
    slug: editor.slug,
    name: editor.name,
    monogram: editor.monogram,
    accentColor: editor.accentColor,
    officialUrl: editor.officialUrl,
    webAppUrl: editor.webAppUrl,
    tagline: editor.tagline,
    platforms: editor.platforms,
    categories: editor.categories,
    pricingModel: editor.pricingModel,
    hasFreePlan: editor.hasFreePlan,
    freeExportMax: editor.freeExportMax,
    supports4k: editor.supports4k,
    watermark: editor.watermark,
    accountRequired: editor.accountRequired,
    browserSupported: editor.browserSupported,
    autoCaptions: editor.autoCaptions,
    featuredUntil: getFeaturedUntil(editor),
  };
}
