import crypto from "node:crypto";
import { site } from "@/config/site";
import { PAYMENT_CATALOG } from "@/lib/payments/catalog";
import { paymentDatabase } from "@/lib/payments/database";
import { resolvePaymentAdapter } from "@/lib/payments/registry";
import type { PaymentSku } from "@/lib/payments/types";
import { formatBeijingTime } from "@/lib/time";

function generateOrderNo(): string {
  const datePart = formatBeijingTime().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `VM-${datePart}-${randPart}`;
}

export async function createOrderAndCheckout(
  submission: {
    id: string;
    contact_email: string;
    name: string;
    user_id: string;
    submitter_ip?: string | null;
  },
  buyerEmail: string,
  sku: PaymentSku,
  preferredProvider?: string,
) {
  const productName = submission.name;
  const spec = PAYMENT_CATALOG[sku];

  const orderId = crypto.randomUUID();
  const orderNo = generateOrderNo();
  const attemptId = crypto.randomUUID();
  const supabase = paymentDatabase();
  const adapter = resolvePaymentAdapter(preferredProvider);
  if (!adapter) throw new Error("Checkout unavailable.");

  const successParams = new URLSearchParams({ id: orderId, orderNo });
  const origin = site.url.origin;

  const checkout = await adapter.createCheckout({
    orderId,
    orderNo,
    submissionId: submission.id,
    metadata: { attemptId },
    sku,
    buyerEmail,
    productName,
    successUrl: `${origin}/payment/success?${successParams.toString()}&returned=1`,
    cancelUrl: `${origin}/payment/success?${successParams.toString()}`,
  });

  let safeToExpire = true;
  try {
    if (
      !checkout.sessionId ||
      !checkout.checkoutUrl ||
      checkout.mode !== adapter.mode ||
      checkout.provider !== adapter.id ||
      new URL(checkout.checkoutUrl).protocol !== "https:"
    ) {
      throw new Error("Invalid checkout session.");
    }
    safeToExpire = false;
    const { error } = await supabase.rpc("save_checkout", {
      submission,
      purchase: {
        id: orderId,
        order_no: orderNo,
        buyerEmail,
        sku,
        mode: adapter.mode,
        item_name: `${spec.label} — ${productName}`,
        amount_cents: spec.amountCents,
        currency: spec.currency,
      },
      attempt: {
        id: attemptId,
        provider: adapter.id,
        sessionId: checkout.sessionId,
        checkoutUrl: checkout.checkoutUrl,
        expiresAt: checkout.expiresAt,
      },
    });
    safeToExpire = !!error?.code && /^([0-9A-Z]{5}|PGRST\d+)$/.test(error.code);
    if (error) throw new Error(`Checkout transaction failed: ${error.code}`);
  } catch (err) {
    if (safeToExpire && checkout.sessionId) {
      await adapter
        .expireCheckout(checkout.sessionId)
        .catch(() =>
          console.error("[payments] Session cleanup failed", orderId),
        );
    }
    throw err;
  }

  return {
    orderId,
    orderNo,
    provider: checkout.provider,
    checkoutUrl: checkout.checkoutUrl,
  };
}
