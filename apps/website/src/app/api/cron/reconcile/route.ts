import { recoverPaymentHooks } from "@/lib/payments/inbox";
import { runReconciliationJob } from "@/lib/payments/reconciliation-job";
import { resolvePaymentAdapter } from "@/lib/payments/registry";

export const maxDuration = 60;
const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401, headers });
  }
  try {
    const adapter = resolvePaymentAdapter();
    if (!adapter) throw new Error("Missing provider");
    const [orders, hooks] = await Promise.allSettled([
      runReconciliationJob(adapter.mode),
      recoverPaymentHooks(adapter.mode),
    ]);
    if (orders.status === "rejected" || hooks.status === "rejected")
      throw new Error("Queue unavailable");
    const result = {
      ...orders.value,
      hooks: hooks.value,
    };
    const incomplete =
      result.hooks.failures +
        result.hooks.deferred +
        result.failures +
        result.deferred >
      0;
    if (incomplete)
      console.error("[payments] Reconciliation incomplete", result);
    return Response.json(result, { status: incomplete ? 503 : 200, headers });
  } catch {
    console.error("[payments] Reconciliation unavailable");
    return Response.json(
      { error: "Reconciliation unavailable" },
      { status: 503, headers },
    );
  }
}
