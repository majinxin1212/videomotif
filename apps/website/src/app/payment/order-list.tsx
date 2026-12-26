import { AccountRow } from "@/components/account/history";
import type { orderHistory } from "@/lib/payments/history";
import {
  orderDestination,
  type OrderFilters,
} from "@/lib/payments/order-links";
import { paymentAmounts } from "@/lib/payments/order-view";
import { Badge, money, paymentStatus, Product } from "./order";

type Order = Awaited<ReturnType<typeof orderHistory>>["orders"][number];

export function OrderList({
  orders,
  filters,
  page,
}: {
  orders: Order[];
  filters: OrderFilters;
  page: number;
}) {
  return orders.map((order) => {
    const { refund, charged, total, label } = paymentAmounts(order);
    return (
      <AccountRow
        key={order.id}
        href={orderDestination(order.id, order.order_no, { filters, page })}
        product={<Product sku={order.sku} item={order.item_name} />}
        reference={
          <span className="font-mono text-xs max-[360px]:text-[11px] lg:text-[13px]">
            <span className="sr-only">Order number </span>
            {order.order_no}
          </span>
        }
        createdAt={order.created_at}
        badge={<Badge status={paymentStatus(order)} />}
        trailing={
          <div className="text-right font-semibold tabular-nums">
            <span className="sr-only">{label} </span>
            {money(total, order.currency)}
            {refund > 0 && charged != null && (
              <del className="mt-0.5 block text-xs font-normal text-ink-2">
                <span className="sr-only">Originally charged </span>
                {money(charged, order.currency)}
              </del>
            )}
          </div>
        }
      />
    );
  });
}
