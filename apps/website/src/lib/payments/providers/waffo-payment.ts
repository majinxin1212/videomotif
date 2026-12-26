import { PAYMENT_CATALOG } from "../catalog";
import type { PaymentSku, NormalizedWebhookEvent } from "../types";
import { detectWaffoMode, getWaffoProductId, STORE_ID } from "./waffo-config";

export function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

type Money = { amount: string; currency: string };
export type Payment = {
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
