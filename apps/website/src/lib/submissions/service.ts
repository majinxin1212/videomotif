import crypto from "node:crypto";
import type { SubmissionNotificationPayload } from "@/lib/notifications/webhook";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { formatBeijingTime } from "@/lib/time";
import { createOrderAndCheckout } from "./checkout";
import { persistFreeSubmission } from "./free-storage";
import type { parseSoftware } from "./software";
import type { parseSponsor } from "./sponsor";

type Submission = Extract<
  ReturnType<typeof parseSoftware | typeof parseSponsor>,
  { fields: unknown }
>;

export async function saveSubmission(
  input: Submission,
  clientIp: string | null,
  preferredProvider?: string,
) {
  const record = {
    ...input.fields,
    id: crypto.randomUUID(),
    submitter_ip: clientIp,
    created_at_bj: formatBeijingTime(),
    status: "pending",
  };

  // Paid submissions are inserted only by the atomic save_checkout RPC.
  const checkout = input.plan.sku
    ? await createOrderAndCheckout(record, input.plan.sku, preferredProvider)
    : null;
  const storage = checkout ? "supabase" : await persistFreeSubmission(record);
  const paymentProvider = checkout?.provider ?? null;

  const notification: SubmissionNotificationPayload = {
    kind: input.kind,
    submissionId: record.id,
    name: record.name,
    officialUrl: record.official_url,
    tagline: record.tagline,
    contactEmail: record.contact_email,
    category: record.category,
    paymentProvider,
    paymentStatus: checkout ? "pending" : "unpaid",
    storage,
    ...notificationDetails(input),
  };

  const response = {
    ok: true,
    id: record.id,
    orderId: checkout?.orderId,
    orderNo: checkout?.orderNo,
    storage,
    checkoutUrl: checkout?.checkoutUrl ?? null,
    paymentProvider,
    message:
      input.kind === "sponsor_slot"
        ? "Sponsor slot reservation received."
        : checkout
          ? "Submission received and checkout initialized."
          : "Submission received and queued for editorial review.",
  };
  return { response, notification };
}

function notificationDetails(input: Submission) {
  const { plan } = input;
  if (input.kind === "sponsor_slot") {
    return {
      tierOrPlan: `Sponsor Slot · ${input.plan.label}`,
      priceLabel: input.plan.price,
    };
  }

  const spec = plan.sku ? PAYMENT_CATALOG[plan.sku] : null;
  return {
    tierOrPlan: spec?.label ?? input.fields.tier,
    priceLabel: spec ? `${plan.price} ${spec.currency}` : "Free",
    platforms: input.fields.platforms,
    pricingModel: input.fields.pricing_model,
    backlinkUrl: input.fields.backlink_url,
    promoCode: input.fields.promo_code,
  };
}
