import { WaffoPancake, verifyWebhook } from "@waffo/pancake-ts";
import { PAYMENT_CATALOG } from "../catalog";
import type {
  CreateCheckoutInput,
  CreateCheckoutResult,
  NormalizedPaymentEventKind,
  NormalizedWebhookEvent,
  PaymentProviderAdapter,
  PaymentSku,
} from "../types";

/**
 * Waffo Pancake Product IDs created in the dedicated VideoMotif store
 * (`STO_6VIpmTK1kmcjRWlHcyRcOk`) for both Live (Production) and Test Mode.
 * Automatically selected by `detectWaffoMode()`, and overridable via env vars.
 */
const LIVE_WAFFO_PRODUCT_IDS: Record<PaymentSku, string> = {
  "submit:fastpass": "PROD_6ShiRxSy8R5ug9ygPHqwIQ",
  "submit:featured": "PROD_4zzLZyBsSwi9LbTYIJ1vjW",
  "sponsor:1m": "PROD_4IgaJoxrE2ZIENG2VNb8AS",
  "sponsor:3m": "PROD_0TwSkwkFIB7fmYudGFcorg",
  "sponsor:6m": "PROD_2HdM7Vcf4Pdxnp0XpnJFpI",
};

const TEST_WAFFO_PRODUCT_IDS: Record<PaymentSku, string> = {
  "submit:fastpass": "PROD_6vjnvB6NcLtqEPYuDotp9f",
  "submit:featured": "PROD_5S9VOIBXzaHidO0kFI98Gh",
  "sponsor:1m": "PROD_4R0vaK5v0nBWnSgWdv9KUf",
  "sponsor:3m": "PROD_4DCnlQtvjfZJwMsMGW1aXm",
  "sponsor:6m": "PROD_6hMH8u32RNJSNhm3aLmSGM",
};

const WAFFO_PRODUCT_ENV_KEYS: Record<PaymentSku, string> = {
  "submit:fastpass": "WAFFO_PRODUCT_FASTPASS",
  "submit:featured": "WAFFO_PRODUCT_FEATURED",
  "sponsor:1m": "WAFFO_PRODUCT_SPONSOR_1M",
  "sponsor:3m": "WAFFO_PRODUCT_SPONSOR_3M",
  "sponsor:6m": "WAFFO_PRODUCT_SPONSOR_6M",
};

function normalizePem(raw: string): string {
  return raw.replace(/\\n/g, "\n").trim();
}

function getWaffoProductId(sku: PaymentSku): string {
  const envKey = WAFFO_PRODUCT_ENV_KEYS[sku];
  const fromEnv = process.env[envKey]?.trim();
  if (fromEnv) return fromEnv;
  return detectWaffoMode() === "prod"
    ? LIVE_WAFFO_PRODUCT_IDS[sku]
    : TEST_WAFFO_PRODUCT_IDS[sku];
}

function detectWaffoMode(): "test" | "prod" {
  const explicit = process.env.WAFFO_ENV?.trim() || process.env.WAFFO_WEBHOOK_ENV?.trim();
  if (explicit === "test" || explicit === "prod") return explicit;
  if (process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development") {
    return "test";
  }
  return process.env.NODE_ENV === "production" ? "prod" : "test";
}

function resolveWaffoPrivateKey(): string | undefined {
  const mode = detectWaffoMode();
  if (mode === "prod") {
    return (
      process.env.WAFFO_LIVE_PRIVATE_KEY?.trim() ||
      process.env.WAFFO_PRIVATE_KEY?.trim() ||
      undefined
    );
  }
  return (
    process.env.WAFFO_TEST_PRIVATE_KEY?.trim() ||
    process.env.WAFFO_PRIVATE_KEY?.trim() ||
    undefined
  );
}

function createWaffoClient(): WaffoPancake {
  const merchantId = process.env.WAFFO_MERCHANT_ID?.trim();
  const privateKeyRaw = resolveWaffoPrivateKey();
  if (!merchantId || !privateKeyRaw) {
    throw new Error("Waffo Pancake credentials are not configured.");
  }
  const baseUrl = process.env.WAFFO_BASE_URL?.trim() || undefined;
  return new WaffoPancake({
    merchantId,
    privateKey: normalizePem(privateKeyRaw),
    ...(baseUrl ? { baseUrl } : {}),
  });
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function parseAmountCents(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(value * 100);
  }
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) return Math.round(parsed * 100);
  }
  return undefined;
}

export const waffoProviderAdapter: PaymentProviderAdapter = {
  id: "waffo",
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

    const session = await client.checkout.createSession({
      productId,
      currency: spec.currency,
      buyerEmail: input.buyerEmail,
      lockBuyerEmail: false,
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
    });

    return {
      provider: "waffo",
      mode: detectWaffoMode(),
      sessionId: session.sessionId,
      checkoutUrl: session.checkoutUrl,
      expiresAt: session.expiresAt,
    };
  },

  async verifyAndParseWebhook(
    rawBody: string,
    headers: Headers,
  ): Promise<NormalizedWebhookEvent> {
    const signature =
      headers.get("x-waffo-signature") || headers.get("x-signature");
    const envOverride =
      process.env.WAFFO_WEBHOOK_ENV?.trim() || process.env.WAFFO_ENV?.trim();
    const environment =
      envOverride === "test" || envOverride === "prod"
        ? envOverride
        : undefined;
    const publicKey = process.env.WAFFO_WEBHOOK_PUBLIC_KEY?.trim()
      ? normalizePem(process.env.WAFFO_WEBHOOK_PUBLIC_KEY)
      : undefined;

    const event = verifyWebhook<Record<string, unknown>>(rawBody, signature, {
      ...(environment ? { environment } : {}),
      ...(publicKey ? { publicKey } : {}),
    });

    const data = (event.data ?? {}) as Record<string, unknown>;
    const orderMetadata =
      (data.orderMetadata as Record<string, unknown> | undefined) ??
      (data.metadata as Record<string, unknown> | undefined) ??
      {};

    const orderId =
      asString(data.orderMerchantExternalId) ||
      asString(orderMetadata.orderId);
    const orderNo = asString(orderMetadata.orderNo);
    const submissionId = asString(orderMetadata.submissionId);
    const checkoutSessionId = asString(data.sessionId);
    const providerOrderId = asString(data.orderId) || asString(data.paymentId);

    let kind: NormalizedPaymentEventKind = "ignored";
    if (
      event.eventType === "order.completed" ||
      event.eventType === "checkout.completed"
    ) {
      kind = "payment.succeeded";
    } else if (event.eventType === "checkout.expired") {
      kind = "checkout.expired";
    } else if (
      event.eventType === "refund.succeeded" ||
      event.eventType === "refund.completed"
    ) {
      kind = "payment.refunded";
    }

    return {
      provider: "waffo",
      eventId: `${event.eventType}:${event.eventId || event.id}`,
      rawEventType: event.eventType,
      kind,
      orderId,
      orderNo,
      submissionId,
      checkoutSessionId,
      providerOrderId,
      amountCents: parseAmountCents(data.amount),
      currency: asString(data.currency),
      mode: event.mode === "test" ? "test" : "prod",
      rawPayload: event as unknown as Record<string, unknown>,
    };
  },
};
