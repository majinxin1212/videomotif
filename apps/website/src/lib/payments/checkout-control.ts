import { staleUpgrade } from "@/lib/submissions/plans";
import type { PaymentDatabase } from "./database";
import { getPaymentAdapter } from "./registry";
import type { OrderSnapshot } from "./reconcile";
import { paymentStatus } from "./status";
import { readAccountOrder } from "./history";
import { applyPaymentWebhookEvent } from "./fulfill";
import {
  closeRequest,
  finishRequest,
  requestClosure,
  type CloseRequest,
} from "./closure-request";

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
  request?: CloseRequest,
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
  const result = await adapter.expireCheckout(attempt.checkout_session_id, {
    orderId: order.id,
    mode: order.mode,
    expiresAt: attempt.expires_at,
  });
  if (result === "deferred") {
    if (request) return requestClosure(db, order, attempt.id, request);
    return;
  }
  const deferred = await closeRequest(db, order, attempt.id);
  if (deferred && deferred.action !== "cancel") {
    // Commit expiration first. Expired orders remain eligible for retry if
    // the subsequent submission RPC fails or the worker stops.
    await markClosed(db, order, attempt.id, "expired");
    await finishRequest(db, order, deferred);
  }
  await markClosed(db, order, attempt.id, deferred ? "canceled" : reason);
}

export async function retryClosedRequest(
  db: PaymentDatabase,
  order: OrderSnapshot,
) {
  if (order.status !== "expired" || order.confirming_at || !order.user_id)
    return;
  const expired = order.payments.filter(
    (p) => p.mode === order.mode && p.status === "expired",
  );
  if (expired.length !== 1) return;
  const request = await closeRequest(db, order, expired[0].id);
  if (!request) return;
  await finishRequest(db, order, request);
  await markClosed(db, order, expired[0].id, "canceled");
}

async function markClosed(
  db: PaymentDatabase,
  order: OrderSnapshot,
  attemptId: string,
  reason: "canceled" | "expired",
) {
  const { data, error } = await db.rpc("close_checkout", {
    oid: order.id,
    aid: attemptId,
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
  request: CloseRequest = { action: "cancel" },
) {
  const read = () => readAccountOrder(db, userId, id, orderNo);
  const order = await read();
  // The action still needs the original instruction (including its revision)
  // on a retry. Use the payment's own state for the provider check.
  if (!order || paymentStatus({ ...order, closeAction: null }) !== "pending")
    return null;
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
  if (
    !current ||
    paymentStatus({ ...current, closeAction: null }) !== "pending"
  )
    return null;
  const latest = activeAttempt(current);
  if (!latest || latest.id !== attempt.id) return null;
  const closing = await closeRequest(db, current, attempt.id);
  if (closing) {
    if (action === "resume") return null;
    return current.closeAction === "cancel"
      ? { action: "cancel" as const }
      : closing;
  }
  if (action === "cancel" || staleUpgrade(current)) {
    return (
      (await closeCheckout(
        db,
        current,
        "canceled",
        action === "cancel" ? request : undefined,
      )) ?? null
    );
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
