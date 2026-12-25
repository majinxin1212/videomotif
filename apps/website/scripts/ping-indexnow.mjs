#!/usr/bin/env node
/**
 * Push all canonical URLs from /sitemap.xml to IndexNow
 * (notifies Bing, Yandex, Naver, Seznam, and Yep simultaneously).
 *
 * Usage: node apps/website/scripts/ping-indexnow.mjs [baseUrl]
 */

const INDEXNOW_KEY = "a98dae4778c4c93acb4479b19f188922";
const baseUrl = (process.argv[2] || "https://videomotif.com").replace(/\/$/, "");
const host = new URL(baseUrl).host;
const keyLocation = `${baseUrl}/${INDEXNOW_KEY}.txt`;

async function run() {
  // 1. Verify key file is live
  const keyRes = await fetch(keyLocation);
  const keyBody = (await keyRes.text()).trim();
  if (!keyRes.ok || keyBody !== INDEXNOW_KEY) {
    console.error(
      `❌ Key file verification failed at ${keyLocation} (HTTP ${keyRes.status})`,
    );
    process.exit(1);
  }
  console.log(`✅ IndexNow key file verified: ${keyLocation}`);

  // 2. Fetch sitemap URLs
  const smRes = await fetch(`${baseUrl}/sitemap.xml`);
  if (!smRes.ok) {
    console.error(`❌ Failed to fetch ${baseUrl}/sitemap.xml (HTTP ${smRes.status})`);
    process.exit(1);
  }
  const smXml = await smRes.text();
  const urlList = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urlList.length === 0) {
    console.error("❌ No URLs found in sitemap.xml");
    process.exit(1);
  }
  console.log(`📄 Found ${urlList.length} canonical URLs in sitemap.xml`);

  // 3. Submit to IndexNow API
  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation,
    urlList,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (res.status === 200 || res.status === 202) {
    console.log(
      `🎉 IndexNow accepted ${urlList.length} URLs (HTTP ${res.status}) — broadcast to Bing, Yandex, Naver, Seznam & Yep!`,
    );
  } else {
    const errText = await res.text();
    console.error(`❌ IndexNow returned HTTP ${res.status}: ${errText}`);
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
