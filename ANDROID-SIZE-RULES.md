# Android app size rules

The app bundles the website (`coolcryptomaniac/roamwise`) into the APK/AAB. These rules keep it light.
`.github/workflows/build-android.yml` enforces them on every build.

## Budget
| Check | Limit | What happens |
|---|---|---|
| AAB size | 80 MB | Warning in the build log (Booking.com level) |
| AAB size | 150 MB | Build fails, lists the 15 biggest files (MakeMyTrip level, the largest top travel app) |
| Any single bundled file | 3 MB | Build fails |
| Any bundled PNG | 600 KB | Build fails (convert to WebP) |

The cap matches the largest of the top travel apps (Dec 2026, latest known Android sizes; full APKs,
the Play download is a little smaller):

| App | Size |
|---|---|
| MakeMyTrip | 120–142 MB (2026) |
| Goibibo | ~133 MB (Nov 2025) |
| Agoda | ~127 MB (Aug 2025) |
| Airbnb | ~116 MB (Jun 2026) |
| Wanderlog | ~75 MB (Play, Dec 2026) |
| Booking.com | ~73 MB (Play, Dec 2026) |
| ixigo Trains | ~63 MB (Nov 2025) |
| Trip.com | ~54 MB (Play, Dec 2026) |
| EaseMyTrip | ~42 MB (2024) |

Speed matters more than the cap: keep heavy media online even when there is room under it.
Our AAB was 47 MB on 29 Nov 2026, 78 MB on 30 Nov 2026 (shop print art packed by mistake), and is
expected to be about 30–35 MB after these rules.

## How to add heavy content
1. **Photos for the app UI:** WebP, about 1600 px wide at most, quality around 80.
2. **Print art, article photos, certificates, big data lists, videos:** keep them on the website or R2,
   not in the app. Add the path to:
   - the `--exclude` list in `build-android.yml` (so it is not packed),
   - `FORBIDDEN` in the same file (so the build fails if it slips back in),
   - `REMOTE_ONLY` in `scripts/android-bridge.js` (so images, fetches and links to it load from
     https://www.roamwise.co.in inside the app).
3. **Website-only sections** (admin, staff, invest and so on) go in the exclude list and `webOnly`
   in `android-bridge.js`.

## Served online in the app (not bundled)
`shop/curated-src/`, `shop/ads/` and `media-shop/ads/` (ad reels), `assets/email/`, `assets/editorial/`, `itinerary-library/villages/photos.json`,
`certificates/files/`, plus the earlier website-only sections, `assets/audio/`, `promo.mp4`,
the opening animation and `vendor/webllm/`.

A separate "lite" app is not planned: everything heavy already streams from the website, so one app stays small.
