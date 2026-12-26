import { currentAccount } from "@/lib/auth/server";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const account = await currentAccount();
    return Response.json({ email: account?.email ?? null }, { headers });
  } catch {
    return Response.json({ email: null }, { headers, status: 503 });
  }
}
