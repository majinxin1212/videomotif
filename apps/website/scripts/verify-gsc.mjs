#!/usr/bin/env node
/**
 * Pre-launch GSC & SEO smoke check script.
 * Usage: node apps/website/scripts/verify-gsc.mjs [baseUrl]
 * Example: node apps/website/scripts/verify-gsc.mjs http://localhost:3015
 */

const baseUrl = (process.argv[2] || `http://127.0.0.1:${process.env.PORT || 6001}`).replace(/\/$/, "");

let failed = 0;

function pass(msg) {
  console.log(`✅ ${msg}`);
}
function fail(msg) {
  console.error(`❌ ${msg}`);
  failed++;
}

async function run() {
  console.log(`\nRunning GSC pre-launch checks against ${baseUrl}\n`);

  // 1. Check root / returns HTTP 200 directly (no /en prefix)
  const rootRes = await fetch(`${baseUrl}/`, { redirect: "manual" });
  if (rootRes.status === 200) {
    pass(`Root / returns HTTP 200 directly`);
  } else {
    fail(`Root / expected HTTP 200, got ${rootRes.status}`);
  }

  // 2. Check /robots.txt
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  if (robotsRes.ok && /Sitemap:\s*https?:\/\/.+\/sitemap\.xml/i.test(robotsTxt)) {
    pass(`/robots.txt OK and declares sitemap.xml`);
  } else {
    fail(`/robots.txt invalid (status ${robotsRes.status})`);
  }

  // 3. Check /feed.xml
  const feedRes = await fetch(`${baseUrl}/feed.xml`);
  const feedXml = await feedRes.text();
  if (feedRes.ok && feedXml.includes("<rss") && feedXml.includes("<item>")) {
    pass(`/feed.xml valid RSS 2.0 feed`);
  } else {
    fail(`/feed.xml failed (status ${feedRes.status})`);
  }

  // 3b. Check GEO endpoints: /llms.txt and /llms-full.txt
  const llmsRes = await fetch(`${baseUrl}/llms.txt`);
  const llmsTxt = await llmsRes.text();
  if (llmsRes.ok && llmsTxt.includes("# VideoMotif") && llmsTxt.includes("llms-full.txt")) {
    pass(`/llms.txt valid GEO index`);
  } else {
    fail(`/llms.txt failed (status ${llmsRes.status})`);
  }

  const llmsFullRes = await fetch(`${baseUrl}/llms-full.txt`);
  const llmsFullTxt = await llmsFullRes.text();
  if (llmsFullRes.ok && llmsFullTxt.includes("Complete Software Profiles")) {
    pass(`/llms-full.txt valid GEO specification matrix`);
  } else {
    fail(`/llms-full.txt failed (status ${llmsFullRes.status})`);
  }

  // 4. Check root / HTML title, H1, canonical
  const homeRes = await fetch(`${baseUrl}/`, { redirect: "manual" });
  if (homeRes.status !== 200) {
    fail(`Homepage / expected HTTP 200, got ${homeRes.status}`);
  }
  const homeHtml = await homeRes.text();
  const titleMatch = homeHtml.match(/<title>([^<]+)<\/title>/i);
  const h1Match = homeHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const canonMatch = homeHtml.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);

  const title = titleMatch?.[1]?.trim() || "";
  const h1 = h1Match?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "";
  const canonical = canonMatch?.[1] || "";

  if (title.includes("Best Video Editing Software")) {
    pass(`Homepage <title>: "${title}"`);
  } else {
    fail(`Homepage <title> missing main keyword: "${title}"`);
  }

  if (h1.toLowerCase().includes("best video editing software")) {
    pass(`Homepage <h1>: "${h1}"`);
  } else {
    fail(`Homepage <h1> missing main keyword: "${h1}"`);
  }

  if (canonical && !canonical.includes("/en")) {
    pass(`Homepage canonical: ${canonical}`);
  } else {
    fail(`Homepage canonical unexpected: "${canonical}"`);
  }

  // 5. Check /sitemap.xml and verify every URL returns 200
  const smRes = await fetch(`${baseUrl}/sitemap.xml`);
  const smXml = await smRes.text();
  const locs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  if (!smRes.ok || locs.length === 0) {
    fail(`/sitemap.xml empty or failed (status ${smRes.status})`);
  } else {
    pass(`/sitemap.xml contains ${locs.length} canonical URLs`);
  }

  const pricing = locs.filter((u) => new URL(u).pathname === "/pricing");
  if (pricing.length !== 1) {
    fail(`Sitemap expected one /pricing URL, got ${pricing.length}`);
  }

  const forbidden = locs.filter((u) =>
    /\/(en|advertise|tags|privacy|terms|cookies)(\/|$)/.test(u),
  );
  if (forbidden.length === 0) {
    pass(`Sitemap has zero redundant/legal URLs`);
  } else {
    fail(`Sitemap still contains excluded URLs: ${forbidden.join(", ")}`);
  }

  // Test every sitemap path against baseUrl
  let brokenCount = 0;
  for (const locUrl of locs) {
    const u = new URL(locUrl);
    const res = await fetch(`${baseUrl}${u.pathname}`, { redirect: "manual" });
    if (res.status !== 200) {
      fail(`Sitemap URL returned HTTP ${res.status}: ${u.pathname}`);
      brokenCount++;
    }
  }
  if (brokenCount === 0 && locs.length > 0) {
    pass(`All ${locs.length}/${locs.length} sitemap URLs return HTTP 200`);
  }

  console.log("");
  if (failed > 0) {
    console.error(`GSC verification finished with ${failed} failure(s).`);
    process.exit(1);
  } else {
    console.log("🎉 All GSC pre-launch checks passed!");
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
