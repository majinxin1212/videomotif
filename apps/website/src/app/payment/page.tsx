import { AccountHistory } from "@/components/account/history";
import { requireAccount } from "@/lib/auth/server";
import { pageMetadata } from "@/lib/metadata";
import { orderHistory, pageNumber } from "@/lib/payments/history";
import { historyUrl, orderFilters } from "@/lib/payments/order-links";
import { paymentDatabase } from "@/lib/payments/database";
import { OrderFrame } from "./order";
import { OrderList } from "./order-list";

export const metadata = pageMetadata(
  "/payment",
  "My Orders | VideoMotif",
  "View recent orders and payment details.",
  { noIndex: true },
);

export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; group?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = pageNumber(params.page);
  const filters = orderFilters(params);
  const url = historyUrl(filters, page);
  const account = await requireAccount(url);
  let result;
  try {
    result = await orderHistory(paymentDatabase(), account.id, page, filters);
  } catch {
    result = null;
  }

  return (
    <OrderFrame title="My orders">
      <AccountHistory
        section="orders"
        filters={filters}
        page={page}
        hasNext={result?.hasNext}
        failed={!result}
      >
        {result?.orders.length ? (
          <OrderList orders={result.orders} filters={filters} page={page} />
        ) : null}
      </AccountHistory>
    </OrderFrame>
  );
}
