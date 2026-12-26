import { paymentDatabase, type PaymentDatabase } from "./database";
import type { NormalizedWebhookEvent } from "./types";

export interface FulfillmentResult {
  updated: boolean;
  orderId?: string;
  paymentId?: string;
  reason?: string;
}

export async function applyPaymentWebhookEvent(
  event: NormalizedWebhookEvent,
  db?: PaymentDatabase,
): Promise<FulfillmentResult> {
  if (event.kind === "ignored") {
    return { updated: false, reason: `ignored:${event.rawEventType}` };
  }

  const { data, error } = await (db ?? paymentDatabase()).rpc(
    "apply_payment_event",
    {
      evt: event,
    },
  );
  if (error || typeof data?.updated !== "boolean") {
    throw new Error(
      `Payment transaction failed: ${error?.code ?? "empty response"}`,
    );
  }
  return data;
}
