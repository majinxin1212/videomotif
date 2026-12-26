import { WaffoPancakeError } from "@waffo/pancake-ts";
import { createWaffoClient, detectWaffoMode, STORE_ID } from "./waffo-config";
import { readWaffo } from "./waffo-retry";
import type { PaymentProviderAdapter } from "../types";

// Legacy links, including links issued when the buyer presses Back, share
// the original expiry. A 404 alone says nothing about whether they can charge.
export const expireWaffoCheckout: PaymentProviderAdapter["expireCheckout"] =
  async (sessionId, context) => {
    try {
      const result = await createWaffoClient().checkout.expireSession({
        checkoutSessionId: sessionId,
      });
      if (result.status !== "expired" || result.checkoutSessionId !== sessionId)
        throw new Error("Unconfirmed session closure");
      return;
    } catch (error) {
      if (!(error instanceof WaffoPancakeError)) throw error;
      const code = error.errors?.[0]?.message;
      if (
        !(error.status === 404 && code === "SESSION_NOT_FOUND") &&
        !(error.status === 409 && code === "SESSION_FALLEN_BACK")
      )
        throw error;
      // A failed checkout insert never exposed the link. There is no local order to close.
      if (!context) return;
    }

    const { expiresAt, orderId, mode } = context;
    const deadline = Date.parse(expiresAt ?? "");
    if (!Number.isFinite(deadline) || !orderId || mode !== detectWaffoMode())
      throw new Error("Missing Waffo checkout identity");
    if (Date.now() < deadline) return "deferred";

    // The standard payment query only returns successes. Check all activity
    // after the provider deadline, including attempts still being processed.
    type Activity = {
      id: string;
      status: string;
      orderMerchantExternalId: string;
      testMode: boolean;
    };
    const response = await readWaffo(() =>
      createWaffoClient(true).graphql.query<{
        store: { id: string };
        onetimeOrders: (Activity & { storeId: string })[];
        payments: Activity[];
      }>({
        query: `query CheckoutActivity($store: String!, $ref: String!) {
    store(id: $store) { id }
    onetimeOrders(storeId: $store, filter: {orderMerchantExternalId:{eq:$ref}}, limit:50) {
      id orderMerchantExternalId storeId testMode status
    }
    payments(filter: {orderMerchantExternalId:{eq:$ref}}, limit:50) {
      id orderMerchantExternalId testMode status
    }
  }`,
        variables: { store: STORE_ID, ref: orderId },
      }),
    );
    const data = response.data;
    const matches = (row: Activity) =>
      !!row.id &&
      row.testMode === (mode === "test") &&
      row.orderMerchantExternalId === orderId;
    if (
      response.errors?.length ||
      data?.store?.id !== STORE_ID ||
      !Array.isArray(data.onetimeOrders) ||
      !Array.isArray(data.payments) ||
      data.onetimeOrders.length >= 50 ||
      data.payments.length >= 50 ||
      !data.onetimeOrders.every(
        (row) =>
          matches(row) && row.storeId === STORE_ID && row.status === "canceled",
      ) ||
      !data.payments.every((row) => matches(row) && row.status === "failed")
    )
      throw new Error("Waffo checkout is not confirmed unpaid");
  };
