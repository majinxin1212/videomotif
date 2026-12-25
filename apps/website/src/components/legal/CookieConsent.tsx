"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { getLegal } from "@/content/legal";
import { localePath } from "@/lib/i18n";

export const COOKIE_CONSENT_KEY = "videomotif:cookie-consent";
export const COOKIE_CONSENT_EVENT = "videomotif:cookie-consent-change";

export type ConsentState = "unset" | "accepted" | "declined";

export function subscribeConsent(callback: () => void) {
  window.addEventListener(COOKIE_CONSENT_EVENT, callback);
  return () => window.removeEventListener(COOKIE_CONSENT_EVENT, callback);
}

export function getConsentSnapshot(): ConsentState {
  try {
    const val = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (val === "accepted" || val === "declined") return val;
    return "unset";
  } catch {
    return "declined";
  }
}

export function getConsentServerSnapshot(): ConsentState {
  return "declined";
}

export function CookieConsent() {
  const ui = getLegal().ui;
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot,
  );

  if (consent !== "unset") return null;

  function choose(value: "accepted" | "declined") {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, value);
    } catch {
      // Ignore storage failures.
    }
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
  }

  return (
    <div
      role="dialog"
      aria-label={ui.bannerTitle}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-elevated shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.25)]"
    >
      <div className="layout-frame mx-auto flex max-w-[1360px] flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold">{ui.bannerTitle}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {ui.bannerBody}{" "}
            <Link
              href={localePath("/privacy")}
              className="text-link underline underline-offset-4"
            >
              {ui.consentPrivacy}
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose("declined")}
            className="h-10 rounded-md border border-border bg-subtle px-4 text-xs font-semibold text-foreground transition-colors hover:border-border-strong"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="btn-brand h-10 rounded-md px-5 text-sm font-semibold"
          >
            {ui.bannerAccept}
          </button>
        </div>
      </div>
    </div>
  );
}
