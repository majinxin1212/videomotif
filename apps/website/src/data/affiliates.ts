/**
 * Centralized outbound affiliate URL overrides by software slug.
 * Leave blank until approved by each vendor's affiliate program.
 * Once a URL is set here, getOutboundUrl() returns it automatically
 * and getOutboundRel() adds "sponsored" for FTC & Google Search compliance.
 */
export const AFFILIATE_URLS: Partial<Record<string, string>> = {
  // High-value video SaaS affiliate programs (paste tracking URL once approved):
  // descript: "",
  // opusclip: "",
  // filmora: "",
  // veed: "",
  // heygen: "",
  // "invideo-ai": "",
  // kapwing: "",
  // "screen-studio": "",
  // camtasia: "",
  // "adobe-premiere": "",
};

export function getOutboundUrl(slug: string, officialUrl: string): string {
  const affiliate = AFFILIATE_URLS[slug]?.trim();
  return affiliate || officialUrl;
}

export function getOutboundRel(slug: string): string {
  return AFFILIATE_URLS[slug]?.trim()
    ? "noopener noreferrer nofollow sponsored"
    : "noopener noreferrer nofollow";
}
