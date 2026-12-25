# VideoMotif Launch, GSC & 10-Editor Benchmark Playbook

## 1. Production Deployment & GSC Verification Checklist

1. **Set production environment variables** (Vercel / Cloudflare / Docker):
   - `NEXT_PUBLIC_SITE_URL=https://videomotif.com` (your live domain, no trailing slash)
   - `NEXT_PUBLIC_CONTACT_EMAIL=support@videomotif.com`
   - `NEXT_PUBLIC_LEGAL_ENTITY=VideoMotif`
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` (optional — paste only the `content="..."` token from GSC HTML tag method; wired directly into `src/app/layout.tsx`)
2. **Run automated smoke check against your live domain**:
   ```sh
   node apps/website/scripts/verify-gsc.mjs https://videomotif.com
   ```
3. **Submit to Google Search Console**:
   - Add Domain Property (DNS TXT recommended) or URL Prefix Property (`https://videomotif.com`).
   - Open **Sitemaps** → submit `sitemap.xml` (74 verified canonical URLs).
   - Use **URL Inspection** to request immediate indexing for the 6 priority entry pages:
     1. `/`
     2. `/best-free-video-editing-software`
     3. `/ai-video-editors`
     4. `/online-video-editors`
     5. `/alternatives/capcut`
     6. `/compare/capcut-vs-davinci-resolve`

---

## 2. Week-1 Affiliate Programs to Apply (Paste Approved Links into `src/data/affiliates.ts`)

| Software | Slug in `affiliates.ts` | Typical Program |
| :--- | :--- | :--- |
| Descript | `descript` | Recurring SaaS affiliate |
| OpusClip | `opusclip` | Recurring SaaS affiliate |
| Wondershare Filmora | `filmora` | High-converting desktop CPA / revshare |
| VEED | `veed` | Recurring SaaS affiliate |
| HeyGen | `heygen` | Recurring AI video affiliate |
| InVideo AI | `invideo-ai` | Recurring / CPA affiliate |
| Kapwing | `kapwing` | Recurring SaaS affiliate |
| Screen Studio | `screen-studio` | Direct Lemon Squeezy / partner affiliate |
| TechSmith Camtasia | `camtasia` | Impact / CJ affiliate |
| Adobe Premiere Pro | `adobe-premiere` | Adobe Affiliate Program |

> Once approved, paste the tracking URL into `apps/website/src/data/affiliates.ts`. `getOutboundRel()` automatically adds `sponsored` for Google & FTC compliance, and the footer already displays the affiliate disclosure.

---

## 3. Standardized 10-Editor 4K Hands-On Benchmark Protocol (First Original Link-Magnet Report)

To earn genuine organic backlinks and satisfy Google's Product Reviews E-E-A-T guidelines, test the **top 10 video editors** on the exact same machine using the exact same source clip:

- **Standard Test Clip**: 60-second 4K (3840×2160) 60fps H.264 MP4 + 1 background music track + 1 text title overlay + 1 simple cross-dissolve transition.
- **Record 6 Objective Metrics per Editor**:
  1. Installer size / browser load time
  2. Account required before first export? (`Yes` / `No`)
  3. Actual max free export resolution (`720p` / `1080p` / `4K` / `Blocked`)
  4. Watermark on exported MP4? (Capture 1 real screenshot of the exported frame)
  5. Export render time (seconds) & final MP4 file size (MB)
  6. Paywall surprises encountered during editing (e.g. Pro-locked captions/transitions)

### Priority 10 Editors to Test First
1. DaVinci Resolve (Free)
2. CapCut (Desktop / Web Free)
3. Microsoft Clipchamp (Free)
4. Kdenlive
5. Shotcut
6. Apple iMovie (macOS)
7. Final Cut Pro (90-day Trial)
8. Adobe Premiere Pro (7-day Trial)
9. Wondershare Filmora (Free vs Paid)
10. Descript (Free tier)

Publish the findings as a new guide in `src/data/seo-hubs.ts` and share the benchmark table on `r/VideoEditing`, `r/NewTubers`, and YouTube creator communities.
