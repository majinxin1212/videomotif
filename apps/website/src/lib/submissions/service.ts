import { editorialWebsite } from "@/lib/submissions/editorial";
import { sponsorInventory, SponsorFullError } from "./inventory";
import { paymentDatabase } from "@/lib/payments/database";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { orderDestination } from "@/lib/payments/order-links";
import { submissionIntent } from "./intent";
import crypto from "node:crypto";
import type { SubmissionNotificationPayload } from "@/lib/notifications/webhook";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { formatBeijingTime } from "@/lib/time";
import { createOrderAndCheckout } from "./checkout";
import { persistFreeSubmission } from "./free-storage";
import type { parseSoftware } from "./software";
import type { parseSponsor } from "./sponsor";

export class AlreadyListedError extends Error {}

type Submission = Extract<
  ReturnType<typeof parseSoftware | typeof parseSponsor>,
  { fields: unknown }
>;

export async function saveSubmission(
  input: Submission,
  account: { id: string; email: string },
  clientIp: string | null,
  preferredProvider?: string,
) {
  const record = {
    ...input.fields,
    user_id: account.id,
    intent_key: submissionIntent(input.fields.official_url, input.plan.sku),
    id: crypto.randomUUID(),
    submitter_ip: clientIp,
    created_at_bj: formatBeijingTime(),
    status: input.plan.sku ? "draft" : "pending",
  };

  async function existing() {
    if (input.kind === "sponsor_slot") {
      const { remaining, existing } = await sponsorInventory(
        account.id,
        record.official_url,
      );
      if (existing) {
        const redirectTo =
          existing.status === "pending"
            ? orderDestination(existing.order_id, existing.order_no)
            : "/submissions/" + existing.id;
        return {
          notification: null,
          response: { ok: true, id: existing.id, redirectTo },
        };
      }
      if (remaining < 1)
        throw new SponsorFullError(
          "Sponsor slots are fully booked. Check availability again later.",
        );
      return null;
    } else {
      const { data: match, error } = await paymentDatabase().rpc(
        "listing_conflict",
        {
          buyer: account.id,
          address: record.official_url,
          environment: detectWaffoMode(),
        },
      );
      if (error) throw error;
      if (match?.listed || (!match && editorialWebsite(record.official_url)))
        throw new AlreadyListedError(
          "This website is already listed. Contact support@videomotif.com for help.",
        );
      if (match) {
        const order = match.orders[0];
        // Keep a pending checkout intact until the owner explicitly cancels it.
        const redirectTo =
          order?.status === "pending" &&
          order.user_id === account.id &&
          order.mode === detectWaffoMode()
            ? orderDestination(order.id, order.order_no)
            : "/submissions/" + match.id;
        return {
          notification: null,
          response: { ok: true, id: match.id, redirectTo },
        };
      }
    }
    const keys = [record.intent_key];
    if (input.plan.sku?.startsWith("submit:"))
      keys.push(submissionIntent(record.official_url, null));
    const { data, error } = await paymentDatabase()
      .from("software_submissions")
      .select("id,tier,status,orders(id,order_no,user_id,mode,status)")
      .eq("user_id", account.id)
      .in("intent_key", keys)
      .in("status", [
        "draft",
        "pending",
        "reviewing",
        "changes_requested",
        "rejected",
        "withdrawn",
      ])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const order =
      input.plan.sku &&
      !["rejected", "changes_requested", "withdrawn"].includes(data.status) &&
      data.orders.find(
        (o) =>
          o.user_id === account.id &&
          o.mode === detectWaffoMode() &&
          ["paid", "pending", "partially_refunded"].includes(o.status),
      );
    return {
      notification: null,
      response: {
        ok: true,
        id: data.id,
        redirectTo: order
          ? orderDestination(order.id, order.order_no)
          : "/submissions",
      },
    };
  }
  const prior = await existing();
  if (prior) return prior;
  let checkout;
  try {
    if (input.plan.sku)
      checkout = await createOrderAndCheckout(
        record,
        account.email,
        input.plan.sku,
        preferredProvider,
      );
    else await persistFreeSubmission(record);
  } catch (error) {
    // The unique index arbitrates parallel tabs and retries after a lost response.
    const winner = await existing();
    if (winner) return winner;
    throw error;
  }
  const storage = "supabase";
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
    paymentStatus: checkout ? "pending" : "not_applicable",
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
