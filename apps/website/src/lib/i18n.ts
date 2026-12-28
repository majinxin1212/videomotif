export const SUPPORTED_LOCALES = ["en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/**
 * Normalize an internal route path (e.g. "software" -> "/software").
 * Preserves external URLs, query strings, and hash fragments.
 */
export function localePath(path: string, locale: Locale = DEFAULT_LOCALE): string {
  if (path.startsWith("#")) return path;
  if (!path || path === "/") {
    return locale === DEFAULT_LOCALE ? "/" : `/${locale}`;
  }
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("mailto:")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }
  if (normalized === `/${locale}` || normalized.startsWith(`/${locale}/`)) {
    return normalized;
  }
  return `/${locale}${normalized}`;
}
