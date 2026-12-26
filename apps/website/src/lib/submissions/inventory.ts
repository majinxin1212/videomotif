import { paymentDatabase } from "@/lib/payments/database";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";

export class SponsorFullError extends Error {}

export async function sponsorInventory(buyer?: string, address?: string) {
  const { data, error } = await paymentDatabase().rpc("sponsor_inventory", {
    environment: detectWaffoMode(),
    buyer: buyer ?? null,
    address: address ?? null,
  });
  if (error || !Number.isInteger(data?.remaining))
    throw new Error("Sponsor availability unavailable");
  return data as {
    remaining: number;
    next_end: string | null;
    existing: {
      id: string;
      order_id: string;
      order_no: string;
      status: string;
    } | null;
  };
}
