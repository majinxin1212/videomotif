import { SOFTWARE_LIST } from "@/data/software";
import { EDITORIAL_GUIDES } from "@/data/seo-hubs";
import { canonicalUrl } from "@/lib/metadata";
import { site } from "@/config/site";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const items = [
    ...EDITORIAL_GUIDES.map((g) => ({
      title: g.title,
      link: canonicalUrl(`/blog/${g.slug}`),
      description: g.excerpt,
      pubDate: new Date(g.updatedAt).toUTCString(),
    })),
    ...SOFTWARE_LIST.map((ed) => ({
      title: `${ed.name} — ${ed.pricingModel} Video Software` +
        (ed.freeExportMax === "Not verified" ? "" : ` (${ed.freeExportMax})`),
      link: canonicalUrl(`/software/${ed.slug}`),
      description: ed.tagline,
      pubDate: new Date(ed.updatedAt ?? ed.checkedAt).toUTCString(),
    })),
  ];

  const pubDate = new Date(Math.max(...items.map((item) => Date.parse(item.pubDate)))).toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)} — Best Video Software Directory</title>
    <link>${escapeXml(canonicalUrl("/"))}</link>
    <description>${escapeXml(site.slogan)}</description>
    <language>en-us</language>
    <lastBuildDate>${pubDate}</lastBuildDate>
    <atom:link href="${escapeXml(new URL("/feed.xml", site.url).toString())}" rel="self" type="application/rss+xml" />
    ${items
      .map(
        (item) => `<item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid>${escapeXml(item.link)}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <description>${escapeXml(item.description)}</description>
    </item>`,
      )
      .join("\n    ")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
