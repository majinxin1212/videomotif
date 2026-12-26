import { SPONSOR_DURATIONS } from "@/config/pricing";
import { cleanText, parseContact, type SubmissionBody } from "./request";

export function parseSponsor(body: SubmissionBody) {
  const duration = cleanText(body.duration, 10);
  const plan = SPONSOR_DURATIONS.find((item) => item.id === duration);
  if (!plan) return { error: "Invalid sponsorship duration selected." };
  const contact = parseContact(body, true);
  if ("error" in contact) return contact;

  const accent = cleanText(body.accent, 20) || "#ff5a36";
  const booking = `${plan.label} (${plan.price} · ${plan.monthlySub}), Brand Accent: ${accent}`;
  return {
    kind: "sponsor_slot" as const,
    plan,
    fields: {
      ...contact,
      tier: "sponsored",
      pricing_url: null,
      download_url: null,
      app_store_url: null,
      google_play_url: null,
      web_app_url: null,
      logo_url: null,
      screenshot_url: null,
      demo_video_url: null,
      description: `Sponsor Slot reservation — ${booking}`,
      category: "Sponsor Slot",
      platforms: ["Web"],
      pricing_model: "Paid",
      starting_price: `${plan.label} (${plan.price})`,
      free_export_max: "1080p",
      watermark: "None",
      account_required: "Optional",
      ai_editing: false,
      auto_captions: false,
      beginner_friendly: false,
      browser_supported: true,
      free_limits_details: `Sponsor Slot booking: ${booking}.`,
      hardware_requirements: null,
      key_features: null,
      use_cases: null,
      best_for: null,
      not_for: null,
      alternatives_text: null,
      company_name: null,
      social_url: null,
      promo_code: null,
      backlink_url: null,
    },
  };
}
