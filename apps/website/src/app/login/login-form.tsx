"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Loader2, Mail, MailCheck } from "lucide-react";
import { signIn } from "./actions";

export function LoginForm({
  next,
  callbackError,
}: {
  next: string;
  callbackError: boolean;
}) {
  const [result, action, pending] = useActionState(signIn, {});
  const [edit, setEdit] = useState(false);
  const [email, setEmail] = useState("");
  const error =
    result.error ??
    (callbackError && !result.sent
      ? "This sign-in link didn’t work. Try again in the browser where you started."
      : null);

  if (result.sent && !edit && !pending)
    return (
      <div role="status" className="text-center">
        <MailCheck
          className="mx-auto mb-5 text-success-text"
          size={38}
          strokeWidth={1.6}
        />
        <h1 className="text-2xl font-semibold tracking-tight">
          Check your email
        </h1>
        <p className="my-4 text-sm leading-6 text-ink-2">
          Open the link sent to{" "}
          <strong className="break-all text-foreground">{result.sent}</strong>{" "}
          in this browser to finish signing in.
        </p>
        <button
          type="button"
          onClick={() => setEdit(true)}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </button>
      </div>
    );

  return (
    <>
      <div className="mb-7 text-center">
        <Image
          alt=""
          width={44}
          height={44}
          src="/videomotif-icon.svg"
          className="mx-auto mb-5"
          unoptimized
        />
        <h1 className="text-[26px] font-semibold tracking-tight">
          Sign in to VideoMotif
        </h1>
        <p className="mt-2 text-sm leading-5 text-ink-2">
          {next.startsWith("/payment/success")
            ? "Sign in to the account that placed this order."
            : next.startsWith("/payment")
              ? "Sign in to view your orders."
              : "Sign in to submit and track your listings and sponsorships."}
        </p>
      </div>
      <div className="space-y-4 text-sm">
        <form action={action}>
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            name="provider"
            value="google"
            formNoValidate
            disabled={pending}
            className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border bg-white font-medium text-[#1f1f1f] transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <Image
              src="/google-sign-in.svg"
              width={18}
              height={18}
              unoptimized
              alt=""
            />
            Continue with Google
          </button>
        </form>
        <div className="flex items-center gap-3 text-xs text-ink-2">
          <span className="flex-1 border-t" />
          or
          <span className="flex-1 border-t" />
        </div>
        <form
          action={action}
          onSubmit={() => setEdit(false)}
          className="space-y-4"
        >
          <input type="hidden" name="next" value={next} />
          <label className="block font-medium">
            Email address
            <input
              type="email"
              name="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border bg-elevated px-3 text-base font-normal outline-none focus:border-primary focus:ring-2 focus:ring-brand-500/20 sm:text-sm"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm leading-5 text-danger-text">
              {error}
            </p>
          )}
          <button
            type="submit"
            name="provider"
            value="email"
            disabled={pending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-foreground font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="animate-spin" size={17} />
            ) : (
              <Mail size={17} />
            )}
            Email me a sign-in link
          </button>
          <p className="text-center text-xs leading-5 text-ink-2">
            New here? Your first sign-in creates an account.
          </p>
        </form>
      </div>
    </>
  );
}
