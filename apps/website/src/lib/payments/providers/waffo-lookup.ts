import { readWaffo } from "./waffo-retry";
import { readPaymentIdentity } from "../database";
import type { PaymentProviderAdapter, NormalizedWebhookEvent } from "../types";
import { createWaffoClient, detectWaffoMode, STORE_ID } from "./waffo-config";
import {
  asString,
  PAYMENT_QUERY,
  normalizeWaffoPayment,
  type Payment,
} from "./waffo-payment";

export const lookupPayment: PaymentProviderAdapter["lookupPayment"] = async (
  orderId,
  providerOrderId,
  snapshot,
) => {
  const response = await readWaffo(() =>
    createWaffoClient(true).graphql.query<{
      payments: Payment[];
    }>({
      query: PAYMENT_QUERY,
      variables: { ref: orderId },
    }),
  );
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

    const mode = detectWaffoMode();
    const data = snapshot ?? (await readPaymentIdentity(orderId, mode));
    if (data.id !== orderId || data.mode !== mode || !data.submission_id)
      throw new Error("Mismatched local order identity");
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
};

export async function lookupCases(
  payment: NormalizedWebhookEvent,
): Promise<NormalizedWebhookEvent[]> {
  if (!payment.providerPaymentId) return [];
  type Case = {
    id: string;
    status: string | null;
    updatedAt: string;
    testMode: boolean;
  };
  const result = await readWaffo(() =>
    createWaffoClient(true).graphql.query<{
      disputeTickets: (Case & { paymentId: string; storeId: string })[];
      payments: { id: string; chargebacks: Case[] }[];
    }>({
      query: `query Cases($id: String!) {
    disputeTickets(filter:{paymentId:{eq:$id}},limit:50){id paymentId storeId testMode status updatedAt}
    payments(filter:{id:{eq:$id}}){id chargebacks{id status testMode updatedAt}}
  }`,
      variables: { id: payment.providerPaymentId },
    }),
  );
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
}
