# VideoMotif Launch, GSC & 10-Editor Benchmark Playbook

## 1. Production Deployment & GSC Verification Checklist

1. **Check the Vercel Production settings before building.** Use [the project setup guide](../README.md) for Supabase, authentication, and payment configuration. The public site uses these values.
   - `NEXT_PUBLIC_SITE_URL=https://videomotif.com`
   - `NEXT_PUBLIC_CONTACT_EMAIL=support@videomotif.com`
   - `NEXT_PUBLIC_LEGAL_ENTITY=VideoMotif`
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is optional. For HTML tag verification, set it to the token from the tag’s `content` attribute. [The root layout](../apps/website/src/app/layout.tsx) renders the tag.
2. **Run the smoke check from the repository root after deployment.** Use the public production domain. The protected `test.videomotif.com` preview can return 401 to this script.

   ```sh
   node apps/website/scripts/verify-gsc.mjs https://videomotif.com
   ```

   [The script](../apps/website/scripts/verify-gsc.mjs) checks the homepage, robots.txt, RSS feed, both LLM text endpoints, sitemap exclusions and the HTTP status of every listed path. Check the canonical hostname separately. [The sitemap](../apps/website/src/app/sitemap.xml/route.ts) includes `/submit` and published software profiles, and excludes `/advertise`. Its URL count changes with publication. On a 503, check access to Supabase’s `live_listings` view using `NEXT_PUBLIC_SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY`. Retry once the data source recovers.
3. **Verify ownership and submit the production sitemap in Google Search Console.**
   - Add Domain Property (DNS TXT recommended) or URL Prefix Property (`https://videomotif.com`).
   - Open **Sitemaps** → submit `sitemap.xml`.
   - Use **URL Inspection** to review these priority pages and request indexing as needed.
     1. `/`
     2. `/best-free-video-editing-software`
     3. `/ai-video-editors`
     4. `/online-video-editors`
     5. `/alternatives/capcut`
     6. `/compare/capcut-vs-davinci-resolve`

---

## 2. Affiliate candidates

The [affiliate configuration](../apps/website/src/data/affiliates.ts) currently contains no active overrides. Confirm availability and terms with each vendor before applying.

| Software | Slug in `affiliates.ts` | Program to investigate |
| :--- | :--- | :--- |
| Descript | `descript` | Recurring SaaS affiliate |
| OpusClip | `opusclip` | Recurring SaaS affiliate |
| Wondershare Filmora | `filmora` | Desktop CPA / revshare |
| VEED | `veed` | Recurring SaaS affiliate |
| HeyGen | `heygen` | Recurring AI video affiliate |
| InVideo AI | `invideo-ai` | Recurring / CPA affiliate |
| Kapwing | `kapwing` | Recurring SaaS affiliate |
| Screen Studio | `screen-studio` | Direct Lemon Squeezy / partner affiliate |
| TechSmith Camtasia | `camtasia` | Impact / CJ affiliate |
| Adobe Premiere | `adobe-premiere` | Adobe Affiliate Program |

After approval, add the tracking URL to `AFFILIATE_URLS` under the matching slug. For nonempty entries, `getOutboundUrl()` returns that URL and `getOutboundRel()` adds `sponsored`. Verify the link, the footer disclosure and the explanation on `/how-we-pick`.

---

## 3. Planned 4K benchmark for ten editors

Follow the [published methodology](../apps/website/src/app/how-we-pick/page.tsx). Use the same machine and source material for every editor. Record the OS, editor version, plan, region and test date.

- **Multi-track export.** Use a 60-second 4K (3840×2160) 60 fps H.264 MP4, one background music track, one title overlay and one cross-dissolve.
- **Vertical captions.** Caption a 9:16 talking-head clip and check the exported frames.
- **Record six observations per editor.**
  1. Installer size / browser load time
  2. Account requirement (`accountRequired` accepts `Yes`, `Optional` or `No`)
  3. Maximum free export (`freeExportMax` accepts `720p`, `1080p`, `4K`, `Trial only` or `Not verified`). Document any export block and its cause in the test notes.
  4. Watermark status and conditions (`watermark`, `watermarkConditions`). Save a screenshot of an exported frame when available.
  5. Export render time (seconds) & final MP4 file size (MB)
  6. Paywall surprises encountered during editing (e.g. Pro-locked captions/transitions)

### Priority 10 Editors to Test First
1. DaVinci Resolve (Free)
2. CapCut (Desktop / Web Free)
3. Microsoft Clipchamp (Free)
4. Kdenlive
5. Shotcut
6. Apple iMovie (macOS)
7. Final Cut Pro (Apple Creator Studio trial)
8. Adobe Premiere (trial)
9. Wondershare Filmora (Free vs Paid)
10. Descript (Free tier)

Keep `testStatus` at `official-docs` until the hands-on checks are complete. Then update the tested [software profile](../apps/website/src/data/software.ts) with `hands-on`, `checkedAt` and the supporting `sourceUrl`. Add verified results to `EDITORIAL_GUIDES` in [seo-hubs.ts](../apps/website/src/data/seo-hubs.ts) using `keyFacts`, `sections` and `recommendedSlugs`. Check the resulting `/blog/<slug>` page and sitemap entry.
