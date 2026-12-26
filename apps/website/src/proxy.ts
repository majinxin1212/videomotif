import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "@/lib/auth/client";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = authClient({
    getAll: () => request.cookies.getAll(),
    setAll(updates, headers) {
      for (const { name, value } of updates) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of updates) {
        response.cookies.set(name, value, options);
      }
      for (const [name, value] of Object.entries(headers)) {
        response.headers.set(name, value);
      }
    },
  });
  // Refresh before rendering. The pages check the verified user separately.
  await client?.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const config = { matcher: ["/payment/:path*", "/submissions/:path*", "/login"] };
