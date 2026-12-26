import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "geist/css/mono.css";
import { ThemeProvider } from "next-themes";
import { site } from "@/config/site";
import { SOFTWARE_LIST } from "@/data/software";
import { AccountProvider } from "@/components/auth/account";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Analytics } from "@/components/layout/analytics";
import { CompareProvider } from "@/components/directory/compare-context";
import { CookieConsent } from "@/components/legal/CookieConsent";

const EDITOR_NAMES: Record<string, string> = Object.fromEntries(
  SOFTWARE_LIST.map((ed) => [ed.slug, ed.name]),
);

const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

// subset-font 2.10.0 over geist 1.10.0's variable WOFF2, retaining all weights.
// U+0020–007E, 00A0–00FF, 2000–206F, 2190–2199 and €™−ﬀﬁﬂ.
// The original face in geist/css/mono.css covers the remaining glyphs on demand.
const monoLatin = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-mono-latin",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: site.url,
  title: {
    default: "Best Video Editing Software Compared | VideoMotif",
    template: "%s",
  },
  description:
    "Find the right video editor for your device, budget, and creative workflow. Compare features, pricing, watermarks, and free export limits side by side.",
  icons: { icon: "/videomotif-favicon.svg" },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${monoLatin.variable}`}
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <CompareProvider editorNames={EDITOR_NAMES}>
            <AccountProvider>
              <Header toolCount={SOFTWARE_LIST.length} />
              <main className="flex-1">{children}</main>
            </AccountProvider>
            <Footer />
            <CookieConsent />
          </CompareProvider>
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
