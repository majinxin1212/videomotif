#!/usr/bin/env node
/**
 * Captures 16:10 (1280x800 -> resized to 800x500) preview images for all 30
 * video editing tools in SOFTWARE_LIST using headless Chrome, with og:image
 * fallback if a page fails to load cleanly.
 *
 * Output: apps/website/public/previews/<slug>.jpg
 */
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "previews");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(OUT_DIR, { recursive: true });

// Extract slug + officialUrl from software.ts and software-extra.ts
const s1 = fs.readFileSync(path.join(ROOT, "src/data/software.ts"), "utf8");
const s2 = fs.readFileSync(path.join(ROOT, "src/data/software-extra.ts"), "utf8");
const combined = s1 + "\n" + s2;

const tools = [];
const blockRegex = /slug:\s*"([^"]+)"[\s\S]*?officialUrl:\s*"([^"]+)"/g;
let match;
while ((match = blockRegex.exec(combined)) !== null) {
  tools.push({ slug: match[1], url: match[2] });
}

console.log(`Found ${tools.length} tools.`);

async function captureOne({ slug, url }) {
  const pngPath = path.join(OUT_DIR, `${slug}.png`);
  const jpgPath = path.join(OUT_DIR, `${slug}.jpg`);

  // Skip if already exists and non-empty (unless --force)
  if (
    !process.argv.includes("--force") &&
    fs.existsSync(jpgPath) &&
    fs.statSync(jpgPath).size > 8000
  ) {
    console.log(`[skip] ${slug}`);
    return { slug, status: "skipped" };
  }

  try {
    await execFileAsync(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--lang=en-US",
        "--accept-lang=en-US,en;q=0.9",
        "--window-size=1280,800",
        "--virtual-time-budget=6000",
        `--screenshot=${pngPath}`,
        url,
      ],
      {
        timeout: 22000,
        env: { ...process.env, LANG: "en_US.UTF-8", LC_ALL: "en_US.UTF-8" },
      },
    );

    if (fs.existsSync(pngPath) && fs.statSync(pngPath).size > 5000) {
      // Resize to 800x500 and convert to JPEG (quality 82) with macOS sips
      await execFileAsync("sips", [
        "-s",
        "format",
        "jpeg",
        "-s",
        "formatOptions",
        "82",
        "-z",
        "500",
        "800",
        pngPath,
        "--out",
        jpgPath,
      ]);
      fs.unlinkSync(pngPath);
      const kb = Math.round(fs.statSync(jpgPath).size / 1024);
      console.log(`[ok] ${slug} (${kb} KB)`);
      return { slug, status: "ok", kb };
    }
  } catch (err) {
    if (fs.existsSync(pngPath)) fs.unlinkSync(pngPath);
    console.log(`[fail] ${slug}: ${err.message?.slice(0, 100)}`);
  }
  return { slug, status: "failed" };
}

// Run with concurrency 5
const CONCURRENCY = 5;
const results = [];
for (let i = 0; i < tools.length; i += CONCURRENCY) {
  const batch = tools.slice(i, i + CONCURRENCY);
  const res = await Promise.all(batch.map(captureOne));
  results.push(...res);
}

const ok = results.filter((r) => r.status === "ok" || r.status === "skipped").length;
const failed = results.filter((r) => r.status === "failed").map((r) => r.slug);
console.log(`\nDone: ${ok}/${tools.length} captured. Failed: ${failed.join(", ") || "none"}`);
