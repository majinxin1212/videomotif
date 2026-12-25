#!/usr/bin/env python3
"""Collect first-party app-store rating data for VideoMotif's editor directory.

Sources (no scraping of review-text content, no auth, no personal data):
  - Apple iTunes Search/Lookup API (public, official)
  - Google Play store listing pages (public, official)

Output: apps/website/src/data/market-ratings.ts (typed TS data contract).
Only fields actually returned by the sources are emitted; failures are reported
to stderr and skipped rather than fabricated.
"""

from __future__ import annotations

import datetime as dt
import html as html_lib
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)

# slug -> Apple iTunes trackId (US store, verified by exact lookup)
APPLE_APPS: dict[str, int] = {
    "capcut": 1500855883,
    "adobe-premiere": 6742757464,
    "imovie": 377298193,
    "canva": 897446215,
    "veed": 1634439688,
    "filmora": 1019382747,
    "inshot": 997362197,
    "lumafusion": 1062022008,
    "kinemaster": 1609369954,
    "powerdirector": 1473574597,
    "vn-video-editor": 1343581380,
    "splice": 409838725,
    "movavi": 1226251139,
}

# slug -> Google Play package name (US store, verified via Play search)
PLAY_APPS: dict[str, str] = {
    "capcut": "com.lemon.lvoverseas",
    "canva": "com.canva.editor",
    "filmora": "com.wondershare.filmorago",
    "inshot": "com.camerasideas.instashot",
    "kinemaster": "com.nexstreaming.app.kinemasterfree",
    "powerdirector": "com.cyberlink.powerdirector.DRA140225_01",
    "vn-video-editor": "com.frontrow.vlog",
}


def fetch(url: str, timeout: int = 15, attempts: int = 3) -> str:
    last_exc: Exception | None = None
    for attempt in range(attempts):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read().decode("utf-8", "ignore")
        except (urllib.error.URLError, TimeoutError) as exc:
            last_exc = exc
            time.sleep(0.4 * (attempt + 1))
    assert last_exc is not None
    raise last_exc


def fetch_apple(slug: str, track_id: int) -> dict | None:
    url = "https://itunes.apple.com/lookup?" + urllib.parse.urlencode(
        {"id": track_id, "country": "us"}
    )
    try:
        results = json.loads(fetch(url)).get("results", [])
    except (urllib.error.URLError, json.JSONDecodeError, TimeoutError) as exc:
        print(f"[apple] {slug}: {exc}", file=sys.stderr)
        return None
    if not results:
        print(f"[apple] {slug}: no result for id={track_id}", file=sys.stderr)
        return None
    r = results[0]
    rating = float(r.get("averageUserRating") or 0)
    count = int(r.get("userRatingCount") or 0)
    if rating <= 0 or count <= 0:
        print(f"[apple] {slug}: no published ratings", file=sys.stderr)
        return None
    return {
        "store": "app-store",
        "appId": str(track_id),
        "appName": r.get("trackName", ""),
        "publisher": r.get("sellerName", ""),
        "rating": round(rating, 2),
        "ratingCount": count,
        "version": r.get("version"),
        "updatedAt": (r.get("currentVersionReleaseDate") or "")[:10] or None,
        "price": r.get("formattedPrice"),
        "url": r.get("trackViewUrl", "").split("?")[0],
    }


def fetch_play(slug: str, package: str) -> dict | None:
    url = f"https://play.google.com/store/apps/details?id={package}&hl=en&gl=US"
    try:
        html = fetch(url)
    except (urllib.error.URLError, TimeoutError) as exc:
        print(f"[play] {slug}: {exc}", file=sys.stderr)
        return None

    rating_m = re.search(r'([0-9]\.[0-9])\s*star', html)
    downloads_m = re.search(r'<div class="ClM7O">([^<]+)</div><div class="g1rdde">Downloads', html)
    reviews_m = re.search(r'([\d,]+)\s*reviews', html)
    updated_m = re.search(r'<div class="lXlx5">Updated on</div><div class="xg1aie">([^<]+)</div>', html)
    title_m = re.search(r'<meta property="og:title" content="([^"]+)"', html) or re.search(
        r'<title[^>]*>([^<]+)</title>', html
    )

    if not rating_m:
        print(f"[play] {slug}: rating not found", file=sys.stderr)
        return None

    count = None
    if reviews_m:
        try:
            count = int(reviews_m.group(1).replace(",", ""))
        except ValueError:
            pass
    updated = None
    if updated_m:
        try:
            updated = dt.datetime.strptime(updated_m.group(1), "%b %d, %Y").strftime("%Y-%m-%d")
        except ValueError:
            updated = updated_m.group(1)

    return {
        "store": "google-play",
        "appId": package,
        "appName": html_lib.unescape(
            title_m.group(1).split(" - Apps on Google Play")[0].split(" - Google Play")[0]
            if title_m
            else package
        ),
        "publisher": None,
        "rating": float(rating_m.group(1)),
        "ratingCount": count,
        "downloads": downloads_m.group(1) if downloads_m else None,
        "updatedAt": updated,
        "version": None,
        "price": None,
        "url": url,
    }


def main() -> int:
    checked_at = dt.date.today().isoformat()
    by_slug: dict[str, list[dict]] = {}

    for slug, track_id in APPLE_APPS.items():
        record = fetch_apple(slug, track_id)
        if record:
            by_slug.setdefault(slug, []).append(record)
        time.sleep(0.15)

    for slug, package in PLAY_APPS.items():
        record = fetch_play(slug, package)
        if record:
            by_slug.setdefault(slug, []).append(record)
        time.sleep(0.15)

    payload = {
        "checkedAt": checked_at,
        "method": "Official Apple iTunes Lookup API + public Google Play listing pages",
        "stores": {
            "app-store": "https://itunes.apple.com/",
            "google-play": "https://play.google.com/store",
        },
        "bySlug": by_slug,
    }

    out = Path(__file__).resolve().parents[1] / "src" / "data" / "market-ratings.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {out} ({len(by_slug)} slugs, {sum(len(v) for v in by_slug.values())} store records)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
