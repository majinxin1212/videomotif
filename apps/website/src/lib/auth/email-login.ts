import type { SupabaseClient } from "@supabase/supabase-js";
import { verifiedEmail } from "./identity";

type EmailAuth = Pick<
  SupabaseClient["auth"],
  | "signInWithOtp"
  | "verifyOtp"
  | "signInWithPassword"
  | "updateUser"
  | "signOut"
>;

type EmailResult =
  { signedIn: true } | { sent: string; error?: string } | { error: string };

const throttled = "Too many attempts. Please wait a minute and try again.";
const unavailable = "We couldn’t reach the sign-in service. Please try again.";

export async function emailSignIn(
  auth: EmailAuth,
  form: FormData,
): Promise<EmailResult> {
  const intent = form.get("intent");
  function field(name: string) {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  }
  const email = field("email").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "Enter a valid email address." };

  const setup = intent === "set-password";
  const needsCode = setup || intent === "verify";
  if (!needsCode && intent !== "send" && intent !== "password")
    return { error: "Choose a sign-in method." };

  const password = field("password");
  const code = field("code");
  if (needsCode && !/^\d{6}$/.test(code))
    return { sent: email, error: "Enter the 6-digit code from your email." };
  if (setup && password.length < 8)
    return {
      sent: email,
      error: "Use at least 8 characters for your password.",
    };
  if (intent === "password" && !password)
    return { error: "Enter your password." };
  if ((setup || intent === "password") && password.length > 1024)
    return { error: "Enter a valid password." };

  let verified = false;
  try {
    if (intent === "send") {
      // Both signup and returning-user templates contain the same email OTP.
      const { error } = await auth.signInWithOtp({ email });
      if (!error) return { sent: email };
      return {
        error:
          error.status === 429
            ? throttled
            : "We couldn’t send a code. Try again or use Google.",
      };
    }

    const { data, error } = needsCode
      ? await auth.verifyOtp({ email, token: code, type: "email" })
      : await auth.signInWithPassword({ email, password });
    if (
      error ||
      !data.session?.user?.id ||
      data.session.user.id !== data.user?.id ||
      verifiedEmail(data.user) !== email ||
      verifiedEmail(data.session.user) !== email
    ) {
      if (error && (!error.status || error.status >= 500))
        return needsCode
          ? { sent: email, error: unavailable }
          : { error: unavailable };
      const limited = error?.status === 429;
      return needsCode
        ? {
            sent: email,
            error: limited
              ? throttled
              : "Invalid or expired code. Try again or request a new code.",
          }
        : {
            error: limited
              ? throttled
              : "Incorrect email or password. Try again or sign in with a code.",
          };
    }

    if (setup) {
      // Only the session established by this request may change the password.
      verified = true;
      const updated = await auth.updateUser({ password });
      if (
        updated.error ||
        updated.data.user?.id !== data.user.id ||
        verifiedEmail(updated.data.user) !== email
      ) {
        throw new Error("Password update failed");
      }
    }
    return { signedIn: true };
  } catch {
    if (verified) {
      await auth.signOut({ scope: "local" }).catch(() => {});
      return {
        error:
          "Password not saved. Request a new code and choose a different password.",
      };
    }
    return needsCode
      ? { sent: email, error: unavailable }
      : { error: unavailable };
  }
}
