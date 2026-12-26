"use server";

import type { CookieOptions } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { authClient } from "@/lib/auth/client";
import { emailSignIn } from "@/lib/auth/email-login";
import { loginDestination, returnCookie } from "@/lib/auth/identity";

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
  previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  const jar = await cookies();
  // Supabase writes the session during verifyOtp, before updateUser finishes.
  // Commit cookies only when the entire operation succeeds.
  const changes = new Map<string, { value: string; options: CookieOptions }>();
  const client = authClient({
    getAll: () => jar.getAll(),
    setAll(updates) {
      for (const update of updates) changes.set(update.name, update);
    },
  });
  if (!client)
    return { error: "Sign-in is not configured. Please contact support." };

  const next = loginDestination(form.get("next"));
  let destination = next;
  if (form.get("provider") === "google") {
    try {
      const { data, error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: await callbackUrl() },
      });
      if (error || !data.url)
        return { error: "Google sign-in is unavailable. Try using email." };
      destination = data.url;
    } catch {
      return {
        error: "We couldn’t reach the sign-in service. Please try again.",
      };
    }
    jar.set(returnCookie, next, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 3600,
    });
  } else {
    const result = await emailSignIn(client.auth, form);
    if (!("signedIn" in result)) {
      // A throttled resend must not hide the input for the previous code.
      if (
        form.get("intent") === "send" &&
        "error" in result &&
        previous.sent &&
        previous.sent === form.get("email")
      )
        return { sent: previous.sent, error: result.error };
      return result;
    }
    jar.delete(returnCookie);
    jar.delete("vm-orders");
  }
  for (const [name, { value, options }] of changes)
    jar.set(name, value, options);
  redirect(destination);
}
