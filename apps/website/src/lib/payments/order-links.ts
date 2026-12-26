import {
  listParams,
  listUrl,
  type ListFilters,
} from "@/lib/account/list-links";

export {
  listFilters as orderFilters,
  pageNumber,
} from "@/lib/account/list-links";
export type OrderFilters = ListFilters;

export function historyUrl(filters: OrderFilters, page = 1) {
  return listUrl("orders", filters, page);
}

export function orderDestination(
  id: unknown,
  orderNo: unknown,
  context?: { filters: OrderFilters; page: number; returned?: boolean },
) {
  const valid =
    typeof id === "string" &&
    typeof orderNo === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) &&
    /^VM-\d{8}-[A-F0-9]{6}$/.test(orderNo);
  if (!valid) return "/payment";
  const base = `/payment/success?id=${id}&orderNo=${orderNo}`;
  const params = context ? listParams(context.filters, context.page) : "";
  return (
    base +
    (context?.returned ? "&returned=1" : "") +
    (params ? "&" + params : "")
  );
}
