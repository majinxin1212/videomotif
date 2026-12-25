import { waffoProviderAdapter } from "./providers/waffo";
import type {
  PaymentProviderAdapter,
  PaymentProviderId,
  PublicProviderInfo,
} from "./types";

/**
 * Central multi-provider registry.
 * To add Creem, Stripe, or Paddle in the future, implement `PaymentProviderAdapter`
 * under `./providers/<name>.ts` and append it here.
 */
const ADAPTERS: readonly PaymentProviderAdapter[] = [waffoProviderAdapter];

const ADAPTER_BY_ID = new Map<PaymentProviderId, PaymentProviderAdapter>(
  ADAPTERS.map((adapter) => [adapter.id, adapter]),
);

export function getPaymentAdapter(
  id: string,
): PaymentProviderAdapter | undefined {
  return ADAPTER_BY_ID.get(id as PaymentProviderId);
}

export function getEnabledPaymentProviders(): PublicProviderInfo[] {
  return ADAPTERS.filter((a) => a.isConfigured()).map((a) => ({
    id: a.id,
    label: a.label,
    description: a.description,
  }));
}

export function resolvePaymentAdapter(
  preferredId?: string | null,
): PaymentProviderAdapter | null {
  if (preferredId) {
    const requested = getPaymentAdapter(preferredId);
    if (requested?.isConfigured()) return requested;
  }

  const defaultFromEnv = process.env.DEFAULT_PAYMENT_PROVIDER?.trim();
  if (defaultFromEnv) {
    const envAdapter = getPaymentAdapter(defaultFromEnv);
    if (envAdapter?.isConfigured()) return envAdapter;
  }

  return ADAPTERS.find((a) => a.isConfigured()) ?? null;
}
