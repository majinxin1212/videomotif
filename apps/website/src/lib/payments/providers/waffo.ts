import { WaffoPancake, verifyWebhook } from "@waffo/pancake-ts";
import { PAYMENT_CATALOG } from "../catalog";
import { paymentDatabase } from "../database";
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
  if (process.env.VERCEL_ENV === "production") return "prod";
  const explicit =
    process.env.WAFFO_ENV?.trim() || process.env.WAFFO_WEBHOOK_ENV?.trim();
  if (
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development"
  ) {
    return "test";
  }
  if (explicit === "test" || explicit === "prod") return explicit;
  return process.env.NODE_ENV === "production" ? "prod" : "test";
}

function resolveWaffoPrivateKey(): string | undefined {
  const mode = detectWaffoMode();
  if (mode === "prod") {
    return process.env.WAFFO_LIVE_PRIVATE_KEY?.trim() || undefined;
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
    fetch: (input, init) =>
      fetch(input, {
        ...init,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }),
    privateKey: normalizePem(privateKeyRaw),
    ...(baseUrl ? { baseUrl } : {}),
  });
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

const STORE_ID = "STO_6VIpmTK1kmcjRWlHcyRcOk";

type Money = { amount: string; currency: string };
type Payment = {
  id: string;
  orderId: string;
  status: string;
  testMode: boolean;
  orderMerchantExternalId: string;
  amount: Money;
  refundedAmount: Money;
  onetimeOrder: {
    id: string;
    status: string;
    storeId: string;
    testMode: boolean;
    orderMerchantExternalId: string;
    metadata: string | Record<string, unknown> | null;
    currency: string;
    subtotal: Money;
    listTotal: Money;
    discountAmount: Money;
    onetimeProduct: { id: string };
  };
};

// GraphQL Money.amount is an integer string in minor units, unlike webhook amounts.
function cents(money: Money): number {
  if (
    money?.currency?.toUpperCase() !== "USD" ||
    !/^\d+$/.test(money.amount) ||
    !Number.isSafeInteger(Number(money.amount))
  )
    throw new Error("Invalid Waffo money");
  return Number(money.amount);
}

export const PAYMENT_QUERY = `query PaymentByReference($ref: String!) {
  payments(filter: {orderMerchantExternalId: {eq: $ref}, status: {eq: "succeeded"}}, limit: 10) {
    id orderId status testMode orderMerchantExternalId
    amount {amount currency} refundedAmount {amount currency}
    onetimeOrder {
      id status storeId testMode orderMerchantExternalId metadata currency
      onetimeProduct {id}
      subtotal {amount currency} listTotal {amount currency} discountAmount {amount currency}
    }
  }
}`;

export function normalizeWaffoPayment(
  payment: Payment,
  ref: string,
): NormalizedWebhookEvent {
  const o = payment.onetimeOrder;
  const mode = detectWaffoMode();
  if (
    !o ||
    !payment.id ||
    !o.id ||
    o.id !== payment.orderId ||
    payment.status !== "succeeded" ||
    o.status !== "completed" ||
    o.storeId !== STORE_ID ||
    o.currency.toUpperCase() !== "USD" ||
    payment.testMode !== (mode === "test") ||
    o.testMode !== payment.testMode ||
    o.orderMerchantExternalId !== ref ||
    payment.orderMerchantExternalId !== ref
  ) {
    throw new Error("Unexpected Waffo payment identity");
  }
  const rawMeta =
    typeof o.metadata === "string" ? JSON.parse(o.metadata) : o.metadata;
  if (!rawMeta || typeof rawMeta !== "object") {
    throw new Error("Unexpected Waffo payment metadata");
  }
  const meta = rawMeta as Record<string, unknown>;
  const sku = meta.sku as PaymentSku;
  const orderNo = asString(meta.orderNo);
  const submissionId = asString(meta.submissionId);
  if (
    meta.orderId !== ref ||
    !orderNo ||
    !submissionId ||
    !Object.hasOwn(PAYMENT_CATALOG, sku) ||
    o.onetimeProduct?.id !== getWaffoProductId(sku)
  ) {
    throw new Error("Unexpected Waffo payment metadata");
  }
  const amountCents = cents(payment.amount);
  const refundedCents = cents(payment.refundedAmount);
  const listCents = cents(o.listTotal);
  const discountCents = cents(o.discountAmount);
  const subtotalCents = cents(o.subtotal);
  if (
    amountCents !== listCents - discountCents ||
    refundedCents > amountCents ||
    subtotalCents > listCents
  )
    throw new Error("Waffo totals do not reconcile");
  return {
    provider: "waffo",
    mode,
    orderId: ref,
    orderNo,
    submissionId,
    attemptId: asString(meta.attemptId),
    providerOrderId: o.id,
    providerPaymentId: payment.id,
    sku,
    amountCents,
    refundedCents,
    listCents,
    discountCents,
    subtotalCents,
    currency: "USD",
    eventId: `waffo:${payment.id}:${refundedCents}`,
    rawEventType: "payment.lookup",
    kind: refundedCents > 0 ? "payment.refunded" : "payment.succeeded",
  };
}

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
    await createWaffoClient().checkout.expireSession({
      checkoutSessionId: sessionId,
    });
  },

  async lookupPayment(orderId, providerOrderId) {
    const response = await createWaffoClient().graphql.query<{
      payments: Payment[];
    }>({
      query: PAYMENT_QUERY,
      variables: { ref: orderId },
    });
    if (response.errors?.length || !response.data?.payments)
      throw new Error("Waffo lookup failed");
    const matches = response.data.payments.filter(
      (p) => !providerOrderId || p.orderId === providerOrderId,
    );
    if (matches.length > 1)
      throw new Error("Multiple successful Waffo payments require review");
    const payment = matches[0];
    if (!payment) return null;
    const order = payment.onetimeOrder;
    // Waffo can omit checkout metadata on a completed one-time order.
    // Never replace supplied metadata or infer an attempt from recency.
    if (order?.metadata === null) {
      if (
        payment.orderMerchantExternalId !== orderId ||
        order.orderMerchantExternalId !== orderId
      ) {
        throw new Error("Unexpected Waffo merchant reference");
      }
      const { data, error } = await paymentDatabase()
        .from("orders")
        .select("id, order_no, submission_id, sku")
        .eq("id", orderId)
        .eq("mode", this.mode)
        .single();
      if (error || !data) throw new Error("Waffo order lookup failed");
      // apply_payment_event checks the price and resolves only a bound or
      // unambiguous payment attempt under the same provider and mode.
      order.metadata = {
        orderId: data.id,
        orderNo: data.order_no,
        submissionId: data.submission_id,
        sku: data.sku,
      };
    }
    return normalizeWaffoPayment(payment, orderId);
  },

  async lookupCases(payment) {
    if (!payment.providerPaymentId) return [];
    type Case = {
      id: string;
      status: string | null;
      updatedAt: string;
      testMode: boolean;
    };
    const result = await createWaffoClient().graphql.query<{
      disputeTickets: (Case & { paymentId: string; storeId: string })[];
      payments: { id: string; chargebacks: Case[] }[];
    }>({
      query: `query Cases($id: String!) {
        disputeTickets(filter:{paymentId:{eq:$id}},limit:50){id paymentId storeId testMode status updatedAt}
        payments(filter:{id:{eq:$id}}){id chargebacks{id status testMode updatedAt}}
      }`,
      variables: { id: payment.providerPaymentId },
    });
    if (result.errors?.length || !result.data)
      throw new Error("Case lookup failed");
    const normalize = (item: Case, type: string): NormalizedWebhookEvent => {
      if (item.testMode !== (payment.mode === "test"))
        throw new Error("Case environment mismatch");
      return {
        provider: "waffo",
        mode: payment.mode,
        kind: "payment.case",
        providerPaymentId: payment.providerPaymentId,
        providerOrderId: payment.providerOrderId,
        orderId: payment.orderId,
        caseId: item.id,
        caseTime: item.updatedAt,
        caseStatus: asString(item.status) ?? "open",
        rawEventType: type,
        eventId: `${type}:${item.id}:${item.updatedAt}`,
      };
    };
    return [
      ...result.data.disputeTickets
        .filter(
          (d) =>
            d.storeId === STORE_ID && d.paymentId === payment.providerPaymentId,
        )
        .map((d) => normalize(d, "dispute.lookup")),
      ...result.data.payments
        .filter((p) => p.id === payment.providerPaymentId)
        .flatMap((p) =>
          p.chargebacks.map((c) => normalize(c, "chargeback.lookup")),
        ),
    ];
  },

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
    if (!event.eventId && !event.id) throw new Error("Missing Waffo event ID.");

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
      eventId: `${event.eventType}:${event.eventId || event.id}`,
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
