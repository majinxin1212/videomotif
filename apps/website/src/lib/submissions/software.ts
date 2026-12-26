import { SUBMIT_TIERS } from "@/config/pricing";
import {
  cleanText,
  isSafeHttpUrl,
  parseContact,
  type SubmissionBody,
} from "./request";

const VALID_PRICING = new Set(["Free", "Freemium", "One-time", "Paid"]);
const VALID_EXPORT_MAX = new Set(["4K", "1080p", "720p", "Trial only"]);
const VALID_WATERMARK = new Set([
  "None",
  "Conditional",
  "Always on free",
  "Trial only",
]);
const VALID_ACCOUNT = new Set(["No", "Optional", "Yes"]);
const VALID_PLATFORMS = new Set([
  "Windows",
  "macOS",
  "Linux",
  "Web",
  "iOS",
  "Android",
  "iPadOS",
]);

function parseFeatures(value: unknown) {
  const text = cleanText(value, 1000);
  if (!text) return null;
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 8);
}

export function parseSoftware(body: SubmissionBody) {
  const tier = cleanText(body.tier, 20);
  const plan = SUBMIT_TIERS.find((item) => item.id === tier);
  if (!plan) return { error: "Invalid listing tier selected." };
  const contact = parseContact(body, false);
  if ("error" in contact) return contact;

  const pricingUrl = cleanText(body.pricingUrl, 300) || null;
  const downloadUrl = cleanText(body.downloadUrl, 300) || null;
  const appStoreUrl = cleanText(body.appStoreUrl, 300) || null;
  const googlePlayUrl = cleanText(body.googlePlayUrl, 300) || null;
  const webAppUrl = cleanText(body.webAppUrl, 300) || null;
  const logoUrl = cleanText(body.logoUrl, 300) || null;
  const screenshotUrl = cleanText(body.screenshotUrl, 300) || null;
  const demoVideoUrl = cleanText(body.demoVideoUrl, 300) || null;
  const category = cleanText(body.category, 60);
  const pricingModel = cleanText(body.pricingModel, 20);
  const freeExportMax = cleanText(body.freeExportMax, 20) || null;
  const watermark = cleanText(body.watermark, 20) || null;
  const accountRequired = cleanText(body.accountRequired, 20) || null;
  const freeLimitsDetails = cleanText(body.freeLimitsDetails, 1000) || null;
  const socialUrl = cleanText(body.socialUrl, 300) || null;
  const backlinkUrl = cleanText(body.backlinkUrl, 300) || null;
  const rawPlatforms = Array.isArray(body.platforms) ? body.platforms : [];
  const platforms = rawPlatforms
    .filter((p): p is string => typeof p === "string" && VALID_PLATFORMS.has(p))
    .slice(0, 7);
  for (const [label, optUrl] of [
    ["Pricing URL", pricingUrl],
    ["Download Page URL", downloadUrl],
    ["Apple App Store URL", appStoreUrl],
    ["Google Play URL", googlePlayUrl],
    ["Web App URL", webAppUrl],
    ["Logo URL", logoUrl],
    ["Screenshot URL", screenshotUrl],
    ["Demo Video URL", demoVideoUrl],
    ["Social / GitHub URL", socialUrl],
    ["Backlink URL", backlinkUrl],
  ] as const) {
    if (optUrl && !isSafeHttpUrl(optUrl)) {
      return { error: `${label} must be a valid http(s) URL.` };
    }
  }
  if (!category) return { error: "Please select a primary category." };
  if (!platforms.length)
    return { error: "Please select at least one supported platform." };
  if (!VALID_PRICING.has(pricingModel))
    return { error: "Invalid pricing model." };
  if (freeExportMax && !VALID_EXPORT_MAX.has(freeExportMax)) {
    return { error: "Invalid max free export resolution." };
  }
  if (watermark && !VALID_WATERMARK.has(watermark)) {
    return { error: "Invalid watermark policy." };
  }
  if (accountRequired && !VALID_ACCOUNT.has(accountRequired)) {
    return { error: "Invalid account requirement value." };
  }
  if (freeLimitsDetails && freeLimitsDetails.length < 10) {
    return {
      error:
        "Please describe your free plan export limits and watermark rules (at least 10 characters).",
    };
  }

  return {
    kind: "software_submission" as const,
    plan,
    fields: {
      ...contact,
      tier,
      pricing_url: pricingUrl,
      download_url: downloadUrl,
      app_store_url: appStoreUrl,
      google_play_url: googlePlayUrl,
      web_app_url: webAppUrl,
      logo_url: logoUrl,
      screenshot_url: screenshotUrl,
      demo_video_url: demoVideoUrl,

      description: cleanText(body.description, 1500) || null,
      category,
      platforms,
      pricing_model: pricingModel,
      starting_price: cleanText(body.startingPrice, 60) || null,
      free_export_max: freeExportMax,
      watermark,
      account_required: accountRequired,
      ai_editing: typeof body.aiEditing === "boolean" ? body.aiEditing : null,
      auto_captions:
        typeof body.autoCaptions === "boolean" ? body.autoCaptions : null,
      beginner_friendly:
        typeof body.beginnerFriendly === "boolean"
          ? body.beginnerFriendly
          : null,
      browser_supported:
        Boolean(body.browserSupported) || platforms.includes("Web"),
      free_limits_details: freeLimitsDetails,
      hardware_requirements: cleanText(body.hardwareRequirements, 200) || null,
      key_features: parseFeatures(body.keyFeaturesText),
      use_cases: cleanText(body.useCases, 400) || null,
      best_for: cleanText(body.bestFor, 240) || null,
      not_for: cleanText(body.notFor, 240) || null,
      alternatives_text: cleanText(body.alternativesText, 240) || null,
      company_name: cleanText(body.companyName, 100) || null,
      social_url: socialUrl,
      promo_code: cleanText(body.promoCode, 80) || null,
      backlink_url: backlinkUrl,
    },
  };
}
