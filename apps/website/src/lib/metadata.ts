import type { Metadata } from "next";
import { site } from "@/config/site";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  localePath,
  type Locale,
} from "@/lib/i18n";

export function canonicalUrl(
  path: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return new URL(localePath(path, locale), site.url).href;
}

export interface PageMetadataOptions {
  locale?: Locale;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  localeOrOptions: Locale | PageMetadataOptions = DEFAULT_LOCALE,
): Metadata {
  const opts: PageMetadataOptions =
    typeof localeOrOptions === "string"
      ? { locale: localeOrOptions }
      : localeOrOptions;

  const locale = opts.locale ?? DEFAULT_LOCALE;
  const url = canonicalUrl(path, locale);

  const languages: Record<string, string> | undefined =
    SUPPORTED_LOCALES.length > 1
      ? {
          ...Object.fromEntries(
            SUPPORTED_LOCALES.map((loc) => [loc, canonicalUrl(path, loc)]),
          ),
          "x-default": canonicalUrl(path, DEFAULT_LOCALE),
        }
      : undefined;

  const resolvedImage = opts.image
    ? new URL(opts.image, site.url).href
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
    ...(opts.noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      siteName: site.name,
      url,
      locale: "en_US",
      type: opts.type ?? "website",
      ...(resolvedImage
        ? {
            images: [
              {
                url: resolvedImage,
                alt: opts.imageAlt ?? title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(resolvedImage ? { images: [resolvedImage] } : {}),
    },
  };
}
