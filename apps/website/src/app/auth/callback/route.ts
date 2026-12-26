import { cookies } from "next/headers";
import { serverAuth } from "@/lib/auth/server";
import {
  loginDestination,
  returnCookie,
  verifiedEmail,
} from "@/lib/auth/identity";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const jar = await cookies();
  const next = loginDestination(jar.get(returnCookie)?.value);
  const client = await serverAuth();
  let signedIn = false;
  if (client && code) {
    try {
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      signedIn = !error && !!verifiedEmail(data.user);
    } catch {
      console.warn("[auth] Unable to finish sign-in.");
    }
  }
  jar.delete(returnCookie);
  jar.delete("vm-orders");
  return new Response(null, {
    status: 303,
    headers: {
      Location: signedIn
        ? next
        : "/login?error=callback&next=" + encodeURIComponent(next),
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
