import { staleUpgrade } from "@/lib/submissions/plans";
import type { PaymentDatabase } from "./database";
import { getPaymentAdapter } from "./registry";
import type { OrderSnapshot } from "./reconcile";
import { paymentStatus } from "./status";
import { readAccountOrder } from "./history";
import { applyPaymentWebhookEvent } from "./fulfill";

export function activeAttempt(order: OrderSnapshot) {
  const attempts = order.payments.filter((p) => p.status === "initiated");
  const attempt = attempts[0];
  if (
    attempts.length !== 1 ||
    attempt.mode !== order.mode ||
    !attempt.checkout_session_id ||
    !attempt.id
  )
    return null;
  return attempt;
}

export async function closeCheckout(
  db: PaymentDatabase,
  order: OrderSnapshot,
  reason: "expired" | "canceled",
) {
  const attempt = activeAttempt(order);
  if (
    !attempt?.checkout_session_id ||
    order.status !== "pending" ||
    order.confirming_at
  )
    throw new Error("No closable checkout");
  const adapter = getPaymentAdapter(attempt.provider);
  if (!adapter?.isConfigured() || adapter.mode !== order.mode)
    throw new Error("Checkout unavailable");
  // A failed inquiry or an in-flight payment must never cause a local close.
  await adapter.expireCheckout(attempt.checkout_session_id);
  const { data, error } = await db.rpc("close_checkout", {
    oid: order.id,
    aid: attempt.id,
    owner_id: order.user_id,
    environment: order.mode,
    reason,
  });
  if (error || !data) throw new Error("Checkout status changed");
}

export async function actOnCheckout(
  db: PaymentDatabase,
  userId: string,
  id: string,
  orderNo: string,
  action: "resume" | "cancel",
) {
  const read = () => readAccountOrder(db, userId, id, orderNo);
  const order = await read();
  if (!order || paymentStatus(order) !== "pending") return null;
  const attempt = activeAttempt(order);
  const adapter = attempt && getPaymentAdapter(attempt.provider);
  if (!attempt || !adapter?.isConfigured() || adapter.mode !== order.mode)
    throw new Error("No active checkout");
  const event = await adapter.lookupPayment(id, undefined, order);
  if (event) {
    await applyPaymentWebhookEvent(event, db);
    return null;
  }
  const current = await read();
  if (!current || paymentStatus(current) !== "pending") return null;
  const latest = activeAttempt(current);
  if (!latest || latest.id !== attempt.id) return null;
  if (action === "cancel" || staleUpgrade(current)) {
    await closeCheckout(db, current, "canceled");
    return null;
  }
  if (
    !latest.checkout_url ||
    !latest.expires_at ||
    !(Date.parse(latest.expires_at) > Date.now())
  )
    throw new Error("No valid checkout link");
  const url = new URL(latest.checkout_url);
  if (url.protocol !== "https:" || url.username || url.password)
    throw new Error("Invalid checkout link");
  return url.href;
}
