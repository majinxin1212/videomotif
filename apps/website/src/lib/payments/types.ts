/**
 * Provider-agnostic payment domain types.
 *
 * Adding a new payment company (Creem, Stripe, Lemon Squeezy, Paddle, etc.)
 * only requires implementing `PaymentProviderAdapter` in `providers/<id>.ts`
 * and registering it in `registry.ts`.
 */

export type PaymentProviderId = "waffo" | "creem" | "stripe" | "paddle";

export type PaymentSku =
  | "submit:fastpass"
  | "submit:featured"
  | "sponsor:1m"
  | "sponsor:3m"
  | "sponsor:6m";

export type OrderStatus =
  | "pending"
  | "paid"
  | "expired"
  | "canceled"
  | "partially_refunded"
  | "refunded";

export type PaymentAttemptStatus =
  | "initiated"
  | "succeeded"
  | "expired"
  | "failed"
  | "partially_refunded"
  | "refunded";

export interface PaymentSkuSpec {
  sku: PaymentSku;
  label: string;
  amountCents: number;
  currency: "USD";
  kind: "submission" | "sponsor";
  slaLabel: string;
}

export interface CreateCheckoutInput {
  orderId: string;
  orderNo: string;
  submissionId: string;
  sku: PaymentSku;
  buyerEmail: string;
  productName: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

export interface CreateCheckoutResult {
  provider: PaymentProviderId;
  mode: "test" | "prod";
  sessionId: string;
  checkoutUrl: string;
  expiresAt?: string;
}

export type NormalizedPaymentEventKind =
  | "payment.succeeded"
  | "checkout.expired"
  | "payment.refunded"
  | "payment.case"
  | "ignored";

export interface NormalizedWebhookEvent {
  provider: PaymentProviderId;
  eventId: string;
  rawEventType: string;
  kind: NormalizedPaymentEventKind;
  orderId?: string;
  orderNo?: string;
  submissionId?: string;
  checkoutSessionId?: string;
  providerOrderId?: string;
  amountCents?: number;
  currency?: string;
  mode?: "test" | "prod";
  attemptId?: string;
  providerPaymentId?: string;
  sku?: PaymentSku;
  subtotalCents?: number;
  listCents?: number;
  discountCents?: number;
  refundedCents?: number;
  caseId?: string;
  caseStatus?: string;
  caseTime?: string;
  rawPayload?: Record<string, unknown>;
}

export interface PublicProviderInfo {
  id: PaymentProviderId;
  label: string;
  description: string;
}

/** Local identity read by a trusted server-side lookup, never from URL metadata. */
export interface PaymentOrderIdentity {
  id: string;
  order_no: string;
  mode: string;
  submission_id: string | null;
  sku: string;
}

export interface PaymentProviderAdapter {
  readonly id: PaymentProviderId;
  readonly mode: "test" | "prod";
  readonly label: string;
  readonly description: string;

  /** Returns true when required server-side credentials are configured. */
  isConfigured(): boolean;

  /** Create a hosted checkout session for a known order & SKU. */
  createCheckout(input: CreateCheckoutInput): Promise<CreateCheckoutResult>;

  expireCheckout(
    sessionId: string,
    context?: { orderId: string; mode: string; expiresAt?: string | null },
  ): Promise<void | "deferred">;
  lookupPayment(
    orderId: string,
    providerOrderId?: string,
    order?: PaymentOrderIdentity,
  ): Promise<NormalizedWebhookEvent | null>;

  lookupCases?(
    payment: NormalizedWebhookEvent,
  ): Promise<NormalizedWebhookEvent[]>;

  /** Verify raw webhook authenticity and normalize into a provider-agnostic event. */
  verifyAndParseWebhook(
    rawBody: string,
    headers: Headers,
  ): Promise<NormalizedWebhookEvent>;
}
