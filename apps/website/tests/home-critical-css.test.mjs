import assert from "node:assert/strict";
import test from "node:test";
import { inlineCriticalCss } from "../scripts/home-critical-css.mjs";

const link =
  '<link rel="stylesheet" href="/_next/static/chunks/site.css?dpl=version-1" data-precedence="next"/>';
const body = '<h1 class="headline sm:wide dark:contrast">VideoMotif</h1>';
const html = "<html><head>" + link + "</head><body>" + body + "</body></html>";
const css = [
  "@font-face{src:url(../media/abc.woff2)}",
  "@font-face{font-family:Fallback;src:url(../media/full.woff2)}",
  ":root{--ink:#111}.dark{--ink:#eee}",
  "@layer utilities{",
  ".headline{color:var(--ink)}",
  ".dialog-only{position:fixed}",
  ".other,.headline{margin:0}",
  "@media(min-width:640px){.sm\\:wide{width:100%}}",
  ".dark\\:contrast:where(.dark *){color:white}",
  "}",
].join("");

test("home styles retain fonts, themes, shared selectors and responsive utilities", () => {
  const result = inlineCriticalCss(html, (file, assetRoot) => {
    assert.equal(file, "site.css");
    assert.equal(assetRoot, "static");
    return css;
  });
  const head = result.split("</head>")[0];
  assert.ok(head.includes("<style data-home-critical>"));
  assert.ok(head.includes("url(/_next/static/media/abc.woff2)"));
  assert.ok(head.includes("url(/_next/static/media/full.woff2)"));
  assert.ok(head.includes(".dark{--ink:#eee}"));
  assert.ok(head.includes(".other,.headline{margin:0}"));
  assert.ok(head.includes(".sm\\:wide{width:100%}"));
  assert.ok(head.includes(".dark\\:contrast:where(.dark *)"));
  assert.ok(!head.includes("dialog-only"));
  assert.ok(!head.includes(link));
  assert.ok(result.endsWith("<body>" + body + link + "</body></html>"));
  assert.equal(inlineCriticalCss(result, assert.fail), result);
});

test("Vercel builds read immutable chunks and resolve fonts from the same asset root", () => {
  const immutableLink = link.replace(
    "chunks/site.css?dpl=version-1",
    "immutable/chunks/2_cc1v3qi8_u9.css",
  );
  const result = inlineCriticalCss(
    html.replace(link, immutableLink),
    (file, assetRoot) => {
      assert.equal(file, "2_cc1v3qi8_u9.css");
      assert.equal(assetRoot, "static/immutable");
      return css;
    },
  );
  assert.ok(result.includes("<style data-home-critical>"));
  assert.ok(result.includes("url(/_next/static/immutable/media/abc.woff2)"));
  assert.ok(!result.includes("url(/_next/static/media/"));
  assert.ok(
    result.endsWith("<body>" + body + immutableLink + "</body></html>"),
  );
});

test("leave alternate build formats and multi-sheet pages untouched", () => {
  for (const input of [
    html.replace(link, ""),
    html.replace(link, link + link),
    html.replace("/_next/", "https://assets.example.org/_next/"),
    html.replace("/chunks/", "/unknown/chunks/"),
    html.replace('data-precedence="next"', 'media="screen"'),
    html.replace("</body>", ""),
  ]) {
    assert.equal(inlineCriticalCss(input, assert.fail), input);
  }
});

test("keep the original stylesheet if URLs or CSS cannot be safely inlined", () => {
  for (const source of [
    "body{margin:0}",
    css + ".headline{background:url(./image.svg)}",
    css + '.headline:before{content:"</style>"}',
    '@import "assets.css";' + css,
  ]) {
    assert.equal(
      inlineCriticalCss(html, () => source),
      html,
    );
  }
});

test("pricing inlines its own utilities and keeps the complete sheet for navigation", () => {
  const page = html.replace('class="headline', 'class="price');
  const result = inlineCriticalCss(
    page,
    () => css.replace(".headline{", ".price{"),
    "pricing",
  );
  assert.ok(result.includes("<style data-pricing-critical>"));
  assert.ok(result.includes(".price{color:var(--ink)}"));
  assert.ok(!result.includes("dialog-only"));
  assert.ok(result.endsWith(link + "</body></html>"));
});
