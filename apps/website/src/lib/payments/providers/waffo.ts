import { verifyWebhook } from "@waffo/pancake-ts";
import { PAYMENT_CATALOG } from "../catalog";
import {
  createWaffoClient,
  detectWaffoMode,
  getWaffoProductId,
  normalizePem,
  resolveWaffoPrivateKey,
  STORE_ID,
} from "./waffo-config";
import { asString } from "./waffo-payment";
import { lookupPayment, lookupCases } from "./waffo-lookup";
import type {
  CreateCheckoutInput,
  CreateCheckoutResult,
  NormalizedPaymentEventKind,
  NormalizedWebhookEvent,
  PaymentProviderAdapter,
} from "../types";

export { normalizeWaffoPayment, PAYMENT_QUERY } from "./waffo-payment";

export const waffoProviderAdapter: PaymentProviderAdapter = {
  id: "waffo",
  get mode() {
    return detectWaffoMode();
  },
  label: "Waffo Pay",
  description: "Global cards, Apple Pay, Google Pay & local methods (MoR)",

  isConfigured(): boolean {
    return Boolean(
      process.env.WAFFO_MERCHANT_ID?.trim() && resolveWaffoPrivateKey(),
    );
  },

  async createCheckout(
    input: CreateCheckoutInput,
  ): Promise<CreateCheckoutResult> {
    const client = createWaffoClient();
    const spec = PAYMENT_CATALOG[input.sku];
    const productId = getWaffoProductId(input.sku);

    const session = await client.checkout.createSession(
      {
        productId,
        currency: spec.currency,
        buyerEmail: input.buyerEmail,
        lockBuyerEmail: true,
        expiresInSeconds: 86400,
        successUrl: input.successUrl,
        orderMerchantExternalId: input.orderId,
        metadata: {
          orderId: input.orderId,
          orderNo: input.orderNo,
          submissionId: input.submissionId,
          sku: input.sku,
          productName: input.productName.slice(0, 80),
          ...(input.metadata ?? {}),
        },
      },
      { idempotencyKey: input.orderId },
    );

    return {
      provider: "waffo",
      mode: detectWaffoMode(),
      sessionId: session.sessionId,
      checkoutUrl: session.checkoutUrl,
      expiresAt: session.expiresAt,
    };
  },

  async expireCheckout(sessionId) {
    const result = await createWaffoClient().checkout.expireSession({
      checkoutSessionId: sessionId,
    });
    if (result.status !== "expired" || result.checkoutSessionId !== sessionId)
      throw new Error("Unconfirmed session closure");
  },

  lookupPayment,
  lookupCases,

  async verifyAndParseWebhook(
    rawBody: string,
    headers: Headers,
  ): Promise<NormalizedWebhookEvent> {
    const signature =
      headers.get("x-waffo-signature") || headers.get("x-signature");
    const environment = detectWaffoMode();
    const publicKey = process.env.WAFFO_WEBHOOK_PUBLIC_KEY?.trim()
      ? normalizePem(process.env.WAFFO_WEBHOOK_PUBLIC_KEY)
      : undefined;

    const event = verifyWebhook<Record<string, unknown>>(rawBody, signature, {
      environment,
      ...(publicKey ? { publicKey } : {}),
    });

    if (event.mode !== environment || event.storeId !== STORE_ID) {
      throw new Error("Invalid Waffo environment or store.");
    }
    // An entity ID can be shared by multiple updates to a dispute.
    const eventId = asString(event.eventId);
    if (!eventId || !asString(event.eventType))
      throw new Error("Missing Waffo event identity.");

    const data = (event.data ?? {}) as Record<string, unknown>;
    const orderMetadata =
      (data.orderMetadata as Record<string, unknown> | undefined) ??
      (data.metadata as Record<string, unknown> | undefined) ??
      {};

    const orderId =
      asString(data.orderMerchantExternalId) || asString(orderMetadata.orderId);
    const orderNo = asString(orderMetadata.orderNo);
    const submissionId = asString(orderMetadata.submissionId);
    const checkoutSessionId = asString(data.sessionId);
    const dispute = data.dispute as Record<string, unknown> | undefined;
    const chargeback = data.chargeback as Record<string, unknown> | undefined;
    const providerOrderId =
      asString(data.orderId) ?? asString(dispute?.orderId);

    let kind: NormalizedPaymentEventKind = "ignored";
    // checkout.completed only identifies the session. Wait for the priced order.
    if (event.eventType === "order.completed") {
      kind = "payment.succeeded";
    } else if (event.eventType === "checkout.expired") {
      kind = "checkout.expired";
    } else if (
      event.eventType === "refund.succeeded" ||
      event.eventType === "refund.completed"
    ) {
      kind = "payment.refunded";
    } else if (/^(chargeback|dispute)\./.test(event.eventType)) {
      kind = "payment.case";
    }

    return {
      provider: "waffo",
      eventId: `${event.eventType}:${eventId}`,
      rawEventType: event.eventType,
      kind,
      orderId,
      orderNo,
      submissionId,
      checkoutSessionId,
      providerOrderId,
      providerPaymentId:
        asString(data.paymentId) ?? asString(dispute?.paymentId),
      caseId:
        asString(dispute?.disputeId) ?? asString(chargeback?.chargebackId),
      caseStatus:
        asString(dispute?.status) ??
        asString(chargeback?.status) ??
        (kind === "payment.case" ? "open" : undefined),
      caseTime: event.timestamp,
      mode: environment,
    };
  },
};
