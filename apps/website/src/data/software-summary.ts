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
  | "freePlatforms"
  | "appleSiliconOnly"
  | "categories"
  | "hasFreePlan"
  | "limitedFreeAccess"
  | "freeExportMax"
  | "supports4k"
  | "browserSupported"
  | "autoCaptions"
  | "featuredUntil"
> & {
  submitted?: boolean;
  pricingModel: SoftwareEditor["pricingModel"] | "Not verified";
  watermark: SoftwareEditor["watermark"] | "Not verified";
  accountRequired: SoftwareEditor["accountRequired"] | "Not verified";
};

export function toSoftwareCardData(editor: SoftwareCardData): SoftwareCardData {
  return {
    slug: editor.slug,
    name: editor.name,
    monogram: editor.monogram,
    accentColor: editor.accentColor,
    officialUrl: editor.officialUrl,
    webAppUrl: editor.webAppUrl,
    tagline: editor.tagline,
    platforms: editor.platforms,
    freePlatforms: editor.freePlatforms,
    appleSiliconOnly: editor.appleSiliconOnly,
    categories: editor.categories,
    pricingModel: editor.pricingModel,
    hasFreePlan: editor.hasFreePlan,
    limitedFreeAccess: editor.limitedFreeAccess,
    freeExportMax: editor.freeExportMax,
    supports4k: editor.supports4k,
    watermark: editor.watermark,
    accountRequired: editor.accountRequired,
    browserSupported: editor.browserSupported,
    autoCaptions: editor.autoCaptions,
    featuredUntil: getFeaturedUntil(editor),
    ...(editor.submitted && { submitted: true }),
  };
}

export function toDirectoryEditor(editor: SoftwareEditor) {
  return {
    ...toSoftwareCardData(editor),
    aliases: editor.aliases,
    bestFor: editor.bestFor,
    aiEditing: editor.aiEditing,
    beginnerFriendly: editor.beginnerFriendly,
  };
}

export type DirectoryEditor = ReturnType<typeof toDirectoryEditor>;

// The builder and the lazy dialog use the same public comparison fields.
export function toComparisonEditor(editor: SoftwareEditor) {
  return {
    slug: editor.slug,
    name: editor.name,
    monogram: editor.monogram,
    accentColor: editor.accentColor,
    officialUrl: editor.officialUrl,
    bestFor: editor.bestFor,
    notFor: editor.notFor,
    platforms: editor.platforms,
    freePlatforms: editor.freePlatforms,
    appleSiliconOnly: editor.appleSiliconOnly,
    pricingModel: editor.pricingModel,
    hasFreePlan: editor.hasFreePlan,
    limitedFreeAccess: editor.limitedFreeAccess,
    freeExportMax: editor.freeExportMax,
    watermark: editor.watermark,
    watermarkConditions: editor.watermarkConditions,
    accountRequired: editor.accountRequired,
    browserSupported: editor.browserSupported,
    aiEditing: editor.aiEditing,
    autoCaptions: editor.autoCaptions,
    aiQuota: editor.aiQuota,
    beginnerFriendly: editor.beginnerFriendly,
  };
}

export type ComparisonEditor = ReturnType<typeof toComparisonEditor>;
