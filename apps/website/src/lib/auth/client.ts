import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

export const sessionCookie = "vm-auth";

export function authClient(cookies: CookieMethodsServer) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;

  // Login, refresh and logout all run on the server. No client JS needs tokens.
  return createServerClient(url, key, {
    cookieOptions: {
      name: sessionCookie,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
    cookies,
  });
}
