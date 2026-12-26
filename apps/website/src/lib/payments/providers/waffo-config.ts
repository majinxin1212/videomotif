import { WaffoPancake } from "@waffo/pancake-ts";
import type { PaymentSku } from "../types";

export const STORE_ID = "STO_6VIpmTK1kmcjRWlHcyRcOk";

/**
 * Waffo Pancake Product IDs created in the dedicated VideoMotif store
 * (`STO_6VIpmTK1kmcjRWlHcyRcOk`) for both Live (Production) and Test Mode.
 * Automatically selected by `detectWaffoMode()`, and overridable via env vars.
 */
const LIVE_WAFFO_PRODUCT_IDS: Record<PaymentSku, string> = {
  "submit:fastpass": "PROD_6ShiRxSy8R5ug9ygPHqwIQ",
  "submit:featured": "PROD_4zzLZyBsSwi9LbTYIJ1vjW",
  "sponsor:1m": "PROD_4IgaJoxrE2ZIENG2VNb8AS",
  "sponsor:3m": "PROD_0TwSkwkFIB7fmYudGFcorg",
  "sponsor:6m": "PROD_2HdM7Vcf4Pdxnp0XpnJFpI",
};

const TEST_WAFFO_PRODUCT_IDS: Record<PaymentSku, string> = {
  "submit:fastpass": "PROD_6vjnvB6NcLtqEPYuDotp9f",
  "submit:featured": "PROD_5S9VOIBXzaHidO0kFI98Gh",
  "sponsor:1m": "PROD_4R0vaK5v0nBWnSgWdv9KUf",
  "sponsor:3m": "PROD_4DCnlQtvjfZJwMsMGW1aXm",
  "sponsor:6m": "PROD_6hMH8u32RNJSNhm3aLmSGM",
};

const WAFFO_PRODUCT_ENV_KEYS: Record<PaymentSku, string> = {
  "submit:fastpass": "WAFFO_PRODUCT_FASTPASS",
  "submit:featured": "WAFFO_PRODUCT_FEATURED",
  "sponsor:1m": "WAFFO_PRODUCT_SPONSOR_1M",
  "sponsor:3m": "WAFFO_PRODUCT_SPONSOR_3M",
  "sponsor:6m": "WAFFO_PRODUCT_SPONSOR_6M",
};

export function normalizePem(raw: string): string {
  return raw.replace(/\\n/g, "\n").trim();
}

export function getWaffoProductId(sku: PaymentSku): string {
  const envKey = WAFFO_PRODUCT_ENV_KEYS[sku];
  const fromEnv = process.env[envKey]?.trim();
  if (fromEnv) return fromEnv;
  return detectWaffoMode() === "prod"
    ? LIVE_WAFFO_PRODUCT_IDS[sku]
    : TEST_WAFFO_PRODUCT_IDS[sku];
}

export function detectWaffoMode(): "test" | "prod" {
  if (process.env.VERCEL_ENV === "production") return "prod";
  const explicit =
    process.env.WAFFO_ENV?.trim() || process.env.WAFFO_WEBHOOK_ENV?.trim();
  if (
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development"
  ) {
    return "test";
  }
  if (explicit === "test" || explicit === "prod") return explicit;
  return process.env.NODE_ENV === "production" ? "prod" : "test";
}

export function resolveWaffoPrivateKey(): string | undefined {
  const mode = detectWaffoMode();
  if (mode === "prod") {
    return process.env.WAFFO_LIVE_PRIVATE_KEY?.trim() || undefined;
  }
  return (
    process.env.WAFFO_TEST_PRIVATE_KEY?.trim() ||
    process.env.WAFFO_PRIVATE_KEY?.trim() ||
    undefined
  );
}

export function createWaffoClient(lookup = false): WaffoPancake {
  const merchantId = process.env.WAFFO_MERCHANT_ID?.trim();
  const privateKeyRaw = resolveWaffoPrivateKey();
  if (!merchantId || !privateKeyRaw) {
    throw new Error("Waffo Pancake credentials are not configured.");
  }
  const baseUrl = process.env.WAFFO_BASE_URL?.trim() || undefined;
  return new WaffoPancake({
    merchantId,
    fetch: async (input, init) => {
      const response = await fetch(input, {
        ...init,
        cache: "no-store",
        signal: AbortSignal.timeout(lookup ? 5000 : 8000),
      });
      if (lookup && !response.ok) {
        await response.body?.cancel().catch(() => {});
        throw Object.assign(new Error("Waffo query HTTP error"), {
          status: response.status,
        });
      }
      // SDK converts body-read failures to "non-JSON" errors. Read within
      // the timeout here so a stalled response body is still retryable.
      if (lookup && response.body)
        return new Response(await response.arrayBuffer(), {
          status: response.status,
          headers: response.headers,
        });
      return response;
    },
    privateKey: normalizePem(privateKeyRaw),
    ...(baseUrl ? { baseUrl } : {}),
  });
}
