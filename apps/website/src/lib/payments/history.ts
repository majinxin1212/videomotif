import { searchPattern } from "@/lib/account/search";
import type { OrderFilters } from "./order-links";
import type { PaymentDatabase } from "./database";
import { detectWaffoMode } from "./providers/waffo-config";

export const pageSize = 20;

export { pageNumber } from "./order-links";

// The service role bypasses RLS. Always scope both list and detail reads.
function accountOrders<Fields extends string>(
  db: PaymentDatabase,
  fields: Fields,
  userId: string,
) {
  if (!userId) throw new Error("An account is required.");
  return db
    .from("orders")
    .select(fields)
    .eq("mode", detectWaffoMode())
    .eq("user_id", userId);
}

export async function orderHistory(
  db: PaymentDatabase,
  userId: string,
  page: number,
  filters?: OrderFilters,
) {
  const start = (page - 1) * pageSize;
  const query = accountOrders(
    db,
    "id,order_no,user_id,item_name,created_at,status,expires_at,confirming_at,payment_cases,sku,amount_cents,charged_cents,refunded_cents,currency,closeAction:checkout_close_action",
    userId,
  );
  if (filters?.group === "listing") query.like("sku", "submit:%");
  if (filters?.group === "sponsor") query.like("sku", "sponsor:%");
  if (filters?.q) {
    const term = searchPattern(filters.q);
    query.or(`item_name.ilike.${term},order_no.ilike.${term}`);
  }
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + pageSize);
  if (error || !data) throw new Error("Unable to load orders");
  const rows = data.filter((order) => order.user_id === userId);
  return { orders: rows.slice(0, pageSize), hasNext: rows.length > pageSize };
}

export async function readAccountOrder(
  db: PaymentDatabase,
  userId: string,
  id: string,
  orderNo: string,
) {
  const { data, error } = await accountOrders(
    db,
    "id, order_no, user_id, item_name, buyer_email, submission_id, status, sku, mode, created_at, paid_at, amount_cents, charged_cents, refunded_cents, currency, payment_cases, confirming_at, expires_at, closeAction:checkout_close_action,listing:software_submissions(tier,status),payments(id, provider, mode, status, provider_payment_id, checkout_session_id, checkout_url, expires_at)",
    userId,
  )
    .eq("id", id)
    .eq("order_no", orderNo)
    .maybeSingle();
  if (error) throw error;
  return data?.user_id === userId ? data : null;
}
