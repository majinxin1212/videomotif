import Link from "next/link";
import { Mail, Rss } from "lucide-react";
import { site } from "@/config/site";
import { SOFTWARE_CATEGORIES } from "@/data/categories";
import { SOFTWARE_LIST } from "@/data/software";
import { localePath } from "@/lib/i18n";
import { Logo } from "./logo";

const PRODUCT_LINKS = [
  { href: "/software", label: "Browse All Video Software" },
  { href: "/best-free-video-editing-software", label: "Best Free Editors" },
  { href: "/best-video-editing-software-for-beginners", label: "Best for Beginners" },
  { href: "/best-video-editing-software-for-youtube", label: "Best for YouTube" },
  { href: "/ai-video-editors", label: "Best AI Video Editors" },
  { href: "/online-video-editors", label: "Online & Browser Editors" },
  { href: "/pricing", label: "Listing & Sponsor Pricing" },
  { href: "/submit", label: "Submit Tool" },
  { href: "/advertise", label: "Feature Your Tool" },
  { href: "/payment", label: "My Orders" },
];

// Radix dropdowns in the header mount only when opened, so their links never
// reach the server HTML. Categories and top alternative pages therefore get
// sitewide, crawlable footer links.
const CATEGORY_LINKS = [
  { href: "/categories", label: "All Software Categories" },
  ...SOFTWARE_CATEGORIES.map((cat) => ({
    href: `/categories/${cat.slug}`,
    label: cat.label,
  })),
];

const RESOURCE_LINKS = [
  { href: "/compare", label: "Head-to-Head Comparisons" },
  { href: "/alternatives", label: "Alternatives Directory" },
  { href: "/alternatives/capcut", label: "CapCut Alternative" },
  { href: "/alternatives/descript", label: "Descript Alternatives" },
  { href: "/alternatives/loom", label: "Loom Alternatives" },
  { href: "/blog", label: "Blog & Buying Guides" },
  { href: "/how-we-pick", label: "How We Pick" },
  { href: "/feed.xml", label: "RSS Feed" },
  { href: "/sitemap.xml", label: "Sitemap" },
];

const AI_AGENT_LINKS = [
  { href: "/llms.txt", label: "llms.txt" },
  { href: "/llms-full.txt", label: "llms-full.txt" },
];

/** Keep root-level files (e.g. /sitemap.xml, /feed.xml) and absolute URLs as-is. */
function footerHref(href: string) {
  if (href.startsWith("mailto:") || href.startsWith("http")) return href;
  if (/^\/[a-zA-Z0-9._-]+\.[a-zA-Z0-9]+$/.test(href)) return href;
  return localePath(href);
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.02 1.46-4.02 4.14v2.28H7.5V13h2.77v8h3.23Z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.2 22 12 22 12s0-3.2-.4-4.8ZM10 15V9l5.2 3-5.2 3Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "Facebook", href: site.social.facebook, external: true, icon: <FacebookIcon /> },
  { label: "YouTube", href: site.social.youtube, external: true, icon: <YoutubeIcon /> },
  { label: "RSS Feed", href: "/feed.xml", external: false, icon: <Rss size={15} aria-hidden="true" /> },
  {
    label: "Email",
    href: `mailto:${site.contactEmail}`,
    external: false,
    icon: <Mail size={15} aria-hidden="true" />,
  },
].filter((item) => Boolean(item.href));

export function Footer() {
  return (
    <footer className="mt-auto bg-page">
      <div className="layout-frame mx-auto max-w-[1360px] py-8 lg:py-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-6 lg:gap-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 space-y-3 lg:col-span-1">
            <Logo />
            <p className="max-w-lg text-[13px] leading-5 text-muted-foreground">
              {site.name} is an independent directory. Compare{" "}
              {SOFTWARE_LIST.length}+ third-party video tools by export quality,
              watermarks, and cost. We offer listing reviews and sponsor placements
              for software publishers.
            </p>
            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href || site.url.toString()}
                  aria-label={item.label}
                  target={item.external && item.href ? "_blank" : undefined}
                  rel={item.external && item.href ? "noopener noreferrer" : undefined}
                  className="grid size-8 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-foreground/40 hover:bg-subtle"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-foreground">Directory</h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-5 text-muted-foreground">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link prefetch={false} href={footerHref(item.href)} className="hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-foreground">Categories</h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-5 text-muted-foreground">
              {CATEGORY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link prefetch={false} href={footerHref(item.href)} className="hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-foreground">Resources</h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-5 text-muted-foreground">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link prefetch={false} href={footerHref(item.href)} className="hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-foreground">For AI Agents</h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-5 text-muted-foreground">
              {AI_AGENT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    prefetch={false}
                    href={footerHref(item.href)}
                    className="font-mono text-xs hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {site.name}. Some outbound links may
            earn a commission and featured placements may be sponsored.
          </p>
          <nav aria-label="Legal" className="flex items-center gap-4 text-[11px]">
            <Link prefetch={false} href={localePath("/privacy")} className="hover:text-foreground">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
            <Link prefetch={false} href={localePath("/terms")} className="hover:text-foreground">
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
