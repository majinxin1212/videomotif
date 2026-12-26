import { existsSync, readFileSync, writeFileSync } from "node:fs";
import postcss from "postcss";

// Keep the full sheet for menus, dialogs and subsequent App Router navigations.
// Only optimize the known, single-stylesheet static pages emitted by Next.
export function inlineCriticalCss(html, readCss, page = "home") {
  const headEnd = html.indexOf("</head>");
  if (headEnd < 0 || !html.includes("</body>")) return html;
  const head = html.slice(0, headEnd);
  const links = head.match(/<link\b[^>]*\brel="stylesheet"[^>]*>/g) ?? [];
  if (links.length !== 1) return html;
  const [link] = links;
  const match = link.match(
    /^<link rel="stylesheet" href="\/_next\/(static(?:\/immutable)?)\/chunks\/([\w.-]+\.css)(?:\?dpl=[\w-]+)?" data-precedence="next"\s*\/>$/,
  );
  if (!match) return html;
  const [, assetRoot, file] = match;

  // Cover all server-rendered content, even on tall screens. Keep theme rules,
  // responsive variants, font faces, and selectors we cannot classify safely.
  const classes = new Set(
    [...html.matchAll(/\bclass="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)),
  );
  if (!classes.size || [...classes].some((name) => name.includes("&")))
    return html;
  const source = readCss(file, assetRoot);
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

  // Next emits chunks and media as siblings under the same asset root.
  if (!hasUtilities) return html;
  const critical = css
    .toString()
    .replaceAll("url(../media/", `url(/_next/${assetRoot}/media/`);
  if (/url\((?!\/|data:|https?:|#)/i.test(critical)) return html;

  // Native body stylesheets don't block the preceding content. Preserve Next's
  // link and cache key without an onload handler or a dependency on hydration.
  return html
    .replace(link, () => `<style data-${page}-critical>${critical}</style>`)
    .replace("</body>", () => link + "</body>");
}

if (import.meta.main) {
  for (const slug of ["index", "pricing"]) {
    const file = `.next/server/app/${slug}.html`;
    if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    const optimized = inlineCriticalCss(
      html,
      (name, assetRoot) =>
        readFileSync(`.next/${assetRoot}/chunks/${name}`, "utf8"),
      slug === "index" ? "home" : slug,
    );
    if (optimized === html) {
      console.warn(
        `${slug}.html CSS unchanged. Check the generated stylesheet layout.`,
      );
    } else {
      writeFileSync(file, optimized);
    }
  }
}
