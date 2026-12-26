"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { loginDestination, returnCookie } from "@/lib/auth/identity";
import { serverAuth } from "@/lib/auth/server";

export type LoginState = { sent?: string; error?: string };

async function callbackUrl() {
  const origin = (await headers()).get("origin");
  if (
    process.env.NODE_ENV === "development" &&
    origin &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return origin + "/auth/callback";
  }
  return new URL("/auth/callback", site.url).href;
}

export async function signIn(
  _: LoginState,
  form: FormData,
): Promise<LoginState> {
  const client = await serverAuth();
  if (!client)
    return { error: "Sign-in is not configured. Please contact support." };
  const google = form.get("provider") === "google";
  const email = String(form.get("email") ?? "").trim();
  if (
    !google &&
    (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  ) {
    return { error: "Enter a valid email address." };
  }

  const redirectTo = await callbackUrl();
  // Keep order references out of Google URLs and emails.
  (await cookies()).set(returnCookie, loginDestination(form.get("next")), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 3600,
  });
  let url: string;
  try {
    if (!google) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo },
      });
      if (error)
        return {
          error:
            error.status === 429
              ? "Please wait a minute before requesting another link."
              : "We couldn’t send a link. Try again or use Google.",
        };
      return { sent: email };
    }
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error || !data.url)
      return { error: "Google sign-in is unavailable. Try using email." };
    url = data.url;
  } catch {
    return {
      error: "We couldn’t reach the sign-in service. Please try again.",
    };
  }
  redirect(url);
}
