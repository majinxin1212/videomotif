import { paymentDatabase } from "@/lib/payments/database";
import { activeAttempt } from "@/lib/payments/checkout-control";
import { checkOrder } from "@/lib/payments/reconcile";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";

export class SponsorFullError extends Error {}

type DueHold = { id: string; checked_at: string | null };
type Inventory = {
  remaining: number;
  next_end: string | null;
  existing: {
    id: string;
    order_id: string;
    order_no: string;
    status: string;
  } | null;
  due: DueHold[];
};

export async function sponsorInventory(buyer?: string, address?: string) {
  const db = paymentDatabase();
  const mode = detectWaffoMode();
  async function read() {
    const { data, error } = await db.rpc("sponsor_inventory", {
      environment: mode,
      buyer: buyer ?? null,
      address: address ?? null,
    });
    if (error || !Number.isInteger(data?.remaining) || !Array.isArray(data.due))
      throw new Error("Sponsor availability unavailable");
    const { due, ...inventory } = data as Inventory;
    return { due, inventory };
  }
  const { due, inventory } = await read();
  if (!due.length) return inventory;

  // Reconcile even if the expiry webhook hasn't arrived. Time alone never
  // releases a slot.
  const holds = new Map(due.slice(0, 3).map((hold) => [hold.id, hold]));
  const { data, error } = await db
    .from("orders")
    .select(
      "id,order_no,submission_id,sku,mode,user_id,status,confirming_at,expires_at,payments(id,provider,mode,status,checkout_session_id,expires_at)",
    )
    .in("id", [...holds.keys()])
    .eq("mode", mode)
    .eq("status", "pending")
    .is("confirming_at", null)
    .lte("expires_at", new Date().toISOString());
  if (error || !data) {
    console.warn("[sponsors] Unable to check expired reservations.");
    return inventory;
  }

  await Promise.all(
    data.map(async (order) => {
      const hold = holds.get(order.id);
      const attempt = activeAttempt(order);
      if (
        !hold ||
        !order.sku.startsWith("sponsor:") ||
        attempt?.provider !== "waffo" ||
        !(Date.parse(attempt.expires_at ?? "") <= Date.now())
      )
        return;
      try {
        await checkOrder(db, order, hold);
      } catch {
        console.warn(
          "[sponsors] Pending checkout could not be verified.",
          order.id,
        );
      }
    }),
  );
  // Includes competing queries, late payments and any unresolved holds.
  return (await read()).inventory;
}
