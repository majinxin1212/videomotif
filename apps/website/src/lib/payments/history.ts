export const historyCookie = "vm-orders";
export const historyLimit = 20;

export function validReference(id: unknown, orderNo: unknown) {
  return typeof id === "string" && typeof orderNo === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) &&
    /^VM-\d{8}-[A-F0-9]{6}$/.test(orderNo);
}

export function references(value = "") {
  return value.split("~").slice(0, historyLimit).flatMap(entry => {
    const [id, orderNo, ...extra] = entry.split(".");
    return !extra.length && validReference(id, orderNo) ? [{id, orderNo}] : [];
  });
}

export function addReference(value: string | undefined, id: string, orderNo: string) {
  return [{id,orderNo}, ...references(value).filter(ref=>ref.id !== id)]
    .slice(0, historyLimit).map(ref=>ref.id+"."+ref.orderNo).join("~");
}
