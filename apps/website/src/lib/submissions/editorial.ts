import { SOFTWARE_LIST } from "@/data/software";

// Match public.listing_website for editorial URLs stored outside Postgres.
function website(address: string) {
  return address
    .split(/[?#]/, 1)[0]
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}
const sites = new Set(SOFTWARE_LIST.map((item) => website(item.officialUrl)));
export function editorialWebsite(address: string) {
  return sites.has(website(address));
}
