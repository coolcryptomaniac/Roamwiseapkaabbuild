# Android app size rules

The app bundles the website (`coolcryptomaniac/roamwise`) into the APK/AAB. These rules keep it light.
`.github/workflows/build-android.yml` enforces them on every build.

## Budget
| Check | Limit | What happens |
|---|---|---|
| AAB size | 45 MB | Warning in the build log |
| AAB size | 60 MB | Build fails, lists the 15 biggest files |
| Any single bundled file | 3 MB | Build fails |
| Any bundled PNG | 600 KB | Build fails (convert to WebP) |

For reference (Dec 2026): Trip.com about 54 MB, Booking.com about 73 MB, MakeMyTrip about 120–145 MB.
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
`shop/curated-src/`, `assets/email/`, `assets/editorial/`, `itinerary-library/villages/photos.json`,
`certificates/files/`, plus the earlier website-only sections, `assets/audio/`, `promo.mp4`,
the opening animation and `vendor/webllm/`.

A separate "lite" app is not planned: everything heavy already streams from the website, so one app stays small.
