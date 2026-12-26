import { runReconciliationJob } from "@/lib/payments/reconciliation-job";
import { resolvePaymentAdapter } from "@/lib/payments/registry";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }
  try {
    const adapter = resolvePaymentAdapter();
    if (!adapter) return new Response(null, { status: 503 });
    const result = await runReconciliationJob(adapter.mode);
    const incomplete = result.failures > 0 || result.deferred > 0;
    if (incomplete)
      console.warn("[payments] Reconciliation incomplete", result);
    return Response.json(result, { status: incomplete ? 503 : 200 });
  } catch {
    console.error("[payments] Reconciliation queue unavailable");
    return new Response(null, { status: 503 });
  }
}
