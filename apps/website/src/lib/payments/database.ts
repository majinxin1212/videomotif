import { createClient } from "@supabase/supabase-js";

export function paymentDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("Payment database is not configured.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type PaymentDatabase = ReturnType<typeof paymentDatabase>;

// Callers without an order snapshot must resolve identity in the provider's mode.
export async function readPaymentIdentity(id: string, mode: "test" | "prod") {
  const { data, error } = await paymentDatabase()
    .from("orders")
    .select("id, order_no, mode, submission_id, sku")
    .eq("id", id)
    .eq("mode", mode)
    .single();
  if (error || !data) throw new Error("Payment order lookup failed");
  return data;
}
