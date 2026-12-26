import type { OrderStatus } from "./types";

export function paymentStatus(
  order: {
    status: OrderStatus;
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
