import { editorialWebsite } from "@/lib/submissions/editorial";
import { parseSoftware } from "./software";
import { parseContact } from "./request";
import { submissionIntent } from "./intent";

export const ownerOperations = ["edit", "resubmit", "withdraw"];
export const reviewerOperations = [
  "start",
  "approve",
  "request_changes",
  "reject",
];

type Stage = {
  status: string;
  allow_resubmit: boolean;
  refund_review: boolean;
};
export function ownerOptions(row: Stage) {
  const canResubmit =
    row.status === "changes_requested" ||
    (["rejected", "withdrawn"].includes(row.status) && row.allow_resubmit);
  return {
    edit:
      !row.refund_review &&
      (canResubmit || ["pending", "draft"].includes(row.status)),
    resubmit: !row.refund_review && canResubmit,
    withdraw: ["draft", "pending", "reviewing", "changes_requested"].includes(
      row.status,
    ),
  };
}

export function parseRevision(
  form: FormData,
  original: { tier: string; official_url: string; description: string | null },
) {
  const body = Object.fromEntries(form);
  if (original.tier === "sponsored") {
    const contact = parseContact(body, true);
    if ("error" in contact) return contact;
    if (contact.official_url !== original.official_url)
      return { error: "The ad destination is locked to the original order." };
    const accent = String(form.get("accent") ?? "");
    if (!/^#[0-9a-f]{6}$/i.test(accent))
      return { error: "Choose a valid brand color." };
    return {
      patch: {
        ...contact,
        description:
          original.description?.replace(
            /Brand Accent: #[0-9a-f]{6}/i,
            "Brand Accent: " + accent,
          ) ?? null,
      },
    };
  }
  const parsed = parseSoftware({
    ...body,
    tier: original.tier,
    platforms: form.getAll("platforms"),
  });
  if ("error" in parsed) return { error: parsed.error };
  const {
    name,
    official_url,
    tagline,
    contact_email,
    category,
    pricing_model,
    platforms,
    browser_supported,
    pricing_url,
    free_export_max,
    watermark,
    description,
    logo_url,
    screenshot_url,
    demo_video_url,
    promo_code,
    backlink_url,
  } = parsed.fields;
  if (official_url !== original.official_url && editorialWebsite(official_url))
    return { error: "This website is already listed." };
  if (original.tier !== "free" && official_url !== original.official_url)
    return { error: "The website is locked to your order." };
  return {
    patch: {
      name,
      official_url,
      tagline,
      contact_email,
      category,
      pricing_model,
      platforms,
      browser_supported,
      pricing_url,
      free_export_max,
      watermark,
      description,
      logo_url,
      screenshot_url,
      demo_video_url,
      promo_code,
      backlink_url,
      ...(official_url !== original.official_url
        ? { intent_key: submissionIntent(official_url, null) }
        : {}),
    },
  };
}
