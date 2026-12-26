import { createHash } from "node:crypto";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";

export function submissionIntent(officialUrl: string, sku: string | null) {
  const url = new URL(officialUrl);
  const product =
    url.host.replace(/^www\./, "") +
    url.pathname.replace(/\/+$/, "") +
    url.search;
  return createHash("sha256")
    .update(JSON.stringify([sku ? detectWaffoMode() : "free", sku, product]))
    .digest("hex");
}
