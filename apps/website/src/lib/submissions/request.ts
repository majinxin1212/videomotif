export function getClientIp(request: Pick<Request, "headers">): string | null {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp.slice(0, 64);

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return null;
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function cleanText(val: unknown, maxLen: number): string {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

export type SubmissionBody = Record<string, unknown>;

export function isSubmissionBody(value: unknown): value is SubmissionBody {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

interface ContactFields {
  name: string;
  official_url: string;
  tagline: string;
  contact_email: string;
}

export function parseContact(
  body: SubmissionBody,
  sponsor: boolean,
): ContactFields | { error: string } {
  const name = cleanText(body.name, 80);
  const official_url = cleanText(body.officialUrl, 300);
  const tagline = cleanText(body.tagline, 180);
  const contact_email = cleanText(body.contactEmail, 120);

  if (name.length < 2) {
    return {
      error: `${sponsor ? "Product" : "Software"} name must be at least 2 characters.`,
    };
  }
  if (!isSafeHttpUrl(official_url)) {
    return {
      error: sponsor
        ? "Please enter a valid destination URL starting with https://."
        : "Please enter a valid Official Website URL starting with https://.",
    };
  }
  if (tagline.length < 10) {
    return { error: "Short tagline must be at least 10 characters." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email)) {
    return {
      error: `Please enter a valid ${sponsor ? "work" : "contact"} email address.`,
    };
  }
  return { name, official_url, tagline, contact_email };
}
