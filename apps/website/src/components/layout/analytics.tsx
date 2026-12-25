"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";
import {
  getConsentServerSnapshot,
  getConsentSnapshot,
  subscribeConsent,
} from "@/components/legal/CookieConsent";

/**
 * Environment-gated analytics scripts.
 * - Cookie-based GA4 only loads after explicit user consent ("accepted").
 * - Cookieless privacy-first beacons (Cloudflare Web Analytics / Plausible)
 *   load only when their env var is configured.
 * - Zero scripts are rendered when env vars are unset.
 */
export function Analytics() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot,
  );

  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim();
  const plausibleSrc =
    process.env.NEXT_PUBLIC_PLAUSIBLE_SRC?.trim() ||
    "https://plausible.io/js/script.js";
  const cfToken = process.env.NEXT_PUBLIC_CLOUDFLARE_BEACON_TOKEN?.trim();

  return (
    <>
      {gaId && consent === "accepted" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaId)});`}
          </Script>
        </>
      )}

      {plausibleDomain && (
        <Script
          src={plausibleSrc}
          data-domain={plausibleDomain}
          strategy="afterInteractive"
        />
      )}

      {cfToken && (
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: cfToken })}
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
