import { notifyPaidOrder } from "@/lib/notifications/paid-order";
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

  const client = db ?? paymentDatabase();
  const { data, error } = await client.rpc("apply_payment_event", {
    evt: event,
  });
  if (error || typeof data?.updated !== "boolean") {
    throw new Error(
      `Payment transaction failed: ${error?.code ?? "empty response"}`,
    );
  }
  if (event.kind === "payment.succeeded" && data.updated && data.orderId) {
    await notifyPaidOrder(client, data.orderId, event.mode);
  }
  return data;
}
