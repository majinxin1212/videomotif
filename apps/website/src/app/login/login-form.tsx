"use client";

import { useActionState, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Loader2, LockKeyhole, Mail } from "lucide-react";
import { signIn } from "./actions";

type Mode = "code" | "password" | "setup";
type Props = { next: string; callbackError: boolean };

const field =
  "mt-2 h-11 w-full rounded-lg border bg-elevated px-3 text-base font-normal outline-none focus:border-primary focus:ring-2 focus:ring-brand-500/20 sm:text-sm";
const link =
  "min-h-11 font-semibold text-link hover:underline disabled:cursor-default disabled:text-ink-2 disabled:no-underline";

function Resend({
  pending,
  action,
  sent,
  next,
}: {
  pending: boolean;
  action: (form: FormData) => void;
  sent: string;
  next: string;
}) {
  const [seconds, setSeconds] = useState(60);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <form action={action} onSubmit={() => setSeconds(60)}>
      <input type="hidden" name="intent" value="send" />
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="email" value={sent} />
      <button type="submit" disabled={pending || seconds > 0} className={link}>
        <span>Resend code</span>
        <span translate="no" className="tabular-nums">
          {seconds ? ` (${seconds}s)` : ""}
        </span>
      </button>
    </form>
  );
}

export function LoginForm({ next, callbackError }: Props) {
  const [email, setEmail] = useState("");
  const [mode, setMode] = useState<Mode>("code");
  const [revision, setRevision] = useState(0);
  function changeMode(value: Mode) {
    setMode(value);
    setRevision((current) => current + 1);
  }

  return (
    <LoginPanel
      key={revision}
      next={next}
      callbackError={callbackError && revision === 0}
      mode={mode}
      changeMode={changeMode}
      email={email}
      setEmail={setEmail}
    />
  );
}

function LoginPanel({
  next,
  callbackError,
  mode,
  changeMode,
  email,
  setEmail,
}: Props & {
  mode: Mode;
  changeMode: (value: Mode) => void;
  email: string;
  setEmail: (value: string) => void;
}) {
  const [result, action, pending] = useActionState(signIn, {});
  const { sent } = result;
  const setup = mode === "setup";
  const signingIn = mode === "password";
  const intent = signingIn
    ? "password"
    : !sent
      ? "send"
      : setup
        ? "set-password"
        : "verify";
  const error =
    result.error ??
    (callbackError && !sent
      ? "Sign-in didn’t finish. Try again in the same browser."
      : null);
  const title = setup
    ? "Set or reset password"
    : sent
      ? "Check your email"
      : "Sign in to VideoMotif";
  const subtitle = setup
    ? "We’ll send a code to verify your email before you set a password."
    : next.startsWith("/payment/success")
      ? "Sign in to the account that placed this order."
      : next.startsWith("/payment")
        ? "Sign in to view your orders."
        : "Sign in to submit and track your listings and sponsorships.";

  return (
    <div className="text-sm">
      <div className="mb-6 text-center">
        <Image
          alt=""
          width={44}
          height={44}
          src="/videomotif-icon.svg"
          className="mx-auto mb-4"
          unoptimized
        />
        <h1 key={title} className="text-[26px] font-semibold tracking-tight">
          {title}
        </h1>
        {sent ? (
          <div role="status" className="mt-2 leading-5 text-ink-2">
            <p>Enter the 6-digit code we sent to</p>
            <strong translate="no" className="break-all text-foreground">
              {sent}
            </strong>
          </div>
        ) : (
          <p className="mt-2 leading-5 text-ink-2">{subtitle}</p>
        )}
      </div>
      {!sent && !setup && (
        <div className="mb-4 space-y-4">
          <form action={action}>
            <input type="hidden" name="next" value={next} />
            <input type="hidden" name="provider" value="google" />
            <button
              type="submit"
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
              <span>Continue with Google</span>
            </button>
          </form>
          <div className="flex items-center gap-3 text-xs text-ink-2">
            <span className="flex-1 border-t" />
            <span>or</span>
            <span className="flex-1 border-t" />
          </div>
          <div
            role="group"
            aria-label="Email sign-in method"
            className="flex rounded-xl bg-subtle p-1"
          >
            {(["code", "password"] as const).map((value) => (
              <button
                key={value}
                type="button"
                disabled={pending}
                aria-pressed={mode === value}
                onClick={() => {
                  if (mode !== value) changeMode(value);
                }}
                className="min-h-10 flex-1 rounded-lg font-medium text-ink-2 hover:text-foreground aria-pressed:bg-elevated aria-pressed:text-foreground aria-pressed:shadow-sm"
              >
                <span>{value === "code" ? "Email code" : "Password"}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <form action={action} key={intent} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="intent" value={intent} />
        {sent ? (
          <>
            <input
              type="hidden"
              name="email"
              autoComplete="username"
              value={sent}
            />
            <label className="block font-medium">
              <span>Verification code</span>
              <input
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                autoFocus
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="000000"
                className={
                  field +
                  " text-center font-mono tracking-[0.4em] tabular-nums sm:text-lg"
                }
              />
            </label>
          </>
        ) : (
          <label className="block font-medium">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              placeholder="you@company.com"
              autoComplete="username"
              required
              maxLength={254}
              value={email}
              readOnly={pending}
              onChange={(event) => setEmail(event.target.value)}
              className={field}
            />
          </label>
        )}
        {(signingIn || (sent && setup)) && (
          <label className="block font-medium">
            <span>{setup ? "New password" : "Password"}</span>
            <input
              type="password"
              name="password"
              autoComplete={setup ? "new-password" : "current-password"}
              className={field}
              required
              minLength={setup ? 8 : undefined}
              maxLength={1024}
            />
            {setup && (
              <span className="mt-1 block text-xs font-normal text-ink-2">
                Use at least 8 characters.
              </span>
            )}
          </label>
        )}
        {error && (
          <p key={error} role="alert" className="leading-5 text-danger-text">
            {error}
          </p>
        )}
        {/* Translators replace bare text nodes. Keep labels separate from changing icons. */}
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-3 py-2 font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 aria-hidden className="animate-spin" size={17} />
          ) : intent === "send" ? (
            <Mail aria-hidden size={17} />
          ) : (
            <LockKeyhole aria-hidden size={17} />
          )}
          <span>
            {intent === "send"
              ? "Send code"
              : setup
                ? "Save password and sign in"
                : "Sign in"}
          </span>
        </button>
      </form>
      {sent || setup ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => changeMode(sent ? mode : "password")}
            className={link + " inline-flex items-center gap-1"}
          >
            <ArrowLeft size={15} aria-hidden />
            <span key={String(!!sent)}>
              {sent ? "Change email" : "Back to sign in"}
            </span>
          </button>
          {sent && (
            <Resend pending={pending} action={action} sent={sent} next={next} />
          )}
        </div>
      ) : signingIn ? (
        <button
          type="button"
          disabled={pending}
          className={link + " mt-1 w-full"}
          onClick={() => changeMode("setup")}
        >
          Set or reset password
        </button>
      ) : (
        <p className="mt-4 text-center text-xs leading-5 text-ink-2">
          New here? Your first sign-in creates an account.
        </p>
      )}
    </div>
  );
}
