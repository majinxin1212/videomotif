import type { OrderStatus } from "./types";
import type { CloseRequest } from "./closure-request";

export const closingLabels = {
  withdrawing: "Withdrawing",
  canceling: "Canceling",
  switching: "Switching to free",
} as const;

export function paymentStatus(
  order: {
    status: OrderStatus;
    closeAction?: CloseRequest["action"] | null;
    payment_cases: unknown;
    checkFailed?: boolean;
    confirming_at?: string | null;
    expires_at?: string | null;
  } | null,
  returned = false,
) {
  if (!order) return "unknown";
  const review = Object.values(order.payment_cases ?? {}).some(
    (entry) =>
      !["resolved", "closed", "won"].includes(
        String(entry?.status).toLowerCase(),
      ),
  );
  if (review && order.status !== "refunded") return "review";
  // The buyer's instruction can outlive the deadline until Waffo confirms
  // closure. Never give it precedence over a settled charge or a dispute.
  if (order.status === "pending" || order.status === "expired") {
    if (order.closeAction === "withdraw") return "withdrawing";
    if (order.closeAction === "cancel") return "canceling";
    if (order.closeAction === "free") return "switching";
  }
  if (
    order.status === "pending" &&
    (returned ||
      order.checkFailed ||
      order.confirming_at ||
      (order.expires_at && Date.parse(order.expires_at) <= Date.now()))
  )
    return "confirming";
  return order.status;
}
