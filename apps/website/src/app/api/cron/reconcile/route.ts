import { paymentDatabase } from "@/lib/payments/database";
import { reconcileOrder } from "@/lib/payments/reconcile";
import { resolvePaymentAdapter } from "@/lib/payments/registry";

export const maxDuration = 60;

// Daily safety net for buyers who close the checkout tab before redirect.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }
  const adapter = resolvePaymentAdapter();
  if (!adapter) return new Response(null, { status: 503 });
  const db = paymentDatabase();
  const batches = await Promise.all(
    [
      ["pending", "expired"],
      ["paid", "partially_refunded"],
    ].map((statuses, i) =>
      db
        .from("orders")
        .select("id,order_no")
        .eq("mode", adapter.mode)
        .in("status", statuses)
        .gte(
          "created_at",
          new Date(Date.now() - (i ? 180 : 7) * 86400000).toISOString(),
        )
        .order("checked_at", { ascending: true, nullsFirst: true })
        .order("created_at", { ascending: false })
        .limit(10),
    ),
  );
  if (batches.some((b) => b.error)) return new Response(null, { status: 503 });
  const orders = batches.flatMap((b) => b.data ?? []);
  const started = Date.now();
  let scanned = 0;
  let failures = 0;
  for (let i = 0; i < orders.length; i += 5) {
    if (Date.now() - started > 36000) break;
    const jobs = await Promise.allSettled(
      orders.slice(i, i + 5).map((o) => reconcileOrder(o.id, o.order_no, true)),
    );
    scanned += jobs.length;
    failures += jobs.filter(
      (job) => job.status === "rejected" || !job.value,
    ).length;
  }
  return Response.json(
    { scanned, failures, deferred: orders.length - scanned },
    { status: failures ? 503 : 200 },
  );
}
