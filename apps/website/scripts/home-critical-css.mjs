import { existsSync, readFileSync, writeFileSync } from "node:fs";
import postcss from "postcss";

// Keep the full sheet for menus, dialogs and subsequent App Router navigations.
// Only optimize the known, single-stylesheet static homepage emitted by Next.
export function inlineHomeCss(html, readCss) {
  const headEnd = html.indexOf("</head>");
  if (headEnd < 0 || !html.includes("</body>")) return html;
  const head = html.slice(0, headEnd);
  const links = head.match(/<link\b[^>]*\brel="stylesheet"[^>]*>/g) ?? [];
  if (links.length !== 1) return html;
  const [link] = links;
  const file = link.match(
    /^<link rel="stylesheet" href="\/_next\/static\/chunks\/([\w.-]+\.css)(?:\?dpl=[\w-]+)?" data-precedence="next"\s*\/>$/,
  )?.[1];
  if (!file) return html;

  // Cover all server-rendered content, even on tall screens. Keep theme rules,
  // responsive variants, font faces, and selectors we cannot classify safely.
  const classes = new Set(
    [...html.matchAll(/\bclass="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)),
  );
  if (!classes.size || [...classes].some((name) => name.includes("&")))
    return html;
  const source = readCss(file);
  if (/<\/style|@import\b/i.test(source)) return html;
  const css = postcss.parse(source);
  let hasUtilities = false;
  css.walkAtRules("layer", (layer) => {
    if (layer.params !== "utilities") return;
    hasUtilities = true;
    layer.walkRules((rule) => {
      const unused = rule.selectors.every((selector) => {
        const first = selector.match(
          /^\.((?:\\[^\da-fA-F]|[\w-])+)(?=$|[ :>+~\[])/,
        )?.[1];
        return first && !classes.has(first.replace(/\\(.)/g, "$1"));
      });
      if (unused) rule.remove();
    });
  });

  // Relative font paths originally resolve against /_next/static/chunks/.
  if (!hasUtilities) return html;
  const critical = css
    .toString()
    .replaceAll("url(../media/", "url(/_next/static/media/");
  if (/url\((?!\/|data:|https?:|#)/i.test(critical)) return html;

  // Native body stylesheets don't block the preceding content. Preserve Next's
  // link and cache key without an onload handler or a dependency on hydration.
  return html
    .replace(link, () => "<style data-home-critical>" + critical + "</style>")
    .replace("</body>", () => link + "</body>");
}

if (import.meta.main) {
  const file = ".next/server/app/index.html";
  if (existsSync(file)) {
    const html = readFileSync(file, "utf8");
    const optimized = inlineHomeCss(html, (name) =>
      readFileSync(".next/static/chunks/" + name, "utf8"),
    );
    if (optimized === html) {
      console.warn(
        "Homepage CSS unchanged. Check the generated stylesheet layout.",
      );
    } else {
      writeFileSync(file, optimized);
    }
  }
}
