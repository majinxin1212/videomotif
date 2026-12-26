import { cookies } from "next/headers";
import { sessionCookie } from "@/lib/auth/client";
import { returnCookie } from "@/lib/auth/identity";
import { serverAuth } from "@/lib/auth/server";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    !origin ||
    !URL.canParse(origin) ||
    new URL(origin).host !== request.headers.get("host")
  ) {
    return new Response(null, { status: 403 });
  }
  const client = await serverAuth();
  try {
    await client?.auth.signOut({ scope: "local" });
  } catch {
    // Clearing this browser must still work if the Auth server is offline.
    console.warn("[auth] Remote sign-out unavailable.");
  }
  const jar = await cookies();
  for (const { name } of jar.getAll()) {
    if (
      name.startsWith(sessionCookie) ||
      name === returnCookie ||
      name === "vm-orders"
    ) {
      jar.delete(name);
    }
  }
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "private, no-store" },
  });
}
