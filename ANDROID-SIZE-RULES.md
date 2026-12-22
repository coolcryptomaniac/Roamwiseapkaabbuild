# Android compatibility and download-size rules

The native app must continue supporting Android 7 (API 24+) and target Android SDK 36. Capacitor 9 requires API 26; the release therefore uses the locked Capacitor 8 stack (the stack used for production 1664). Do not override a library's real minimum SDK or silently migrate major versions. CI verifies the built APK's min and target SDK as well as the AAB signature.

Google Play reported that release candidate 1705 excluded **1,318 device models** and grew the new-install download from **14.4 MB to 50.4 MB**. The following stricter budgets aim to protect install conversion rather than accepting the largest size of competing apps.

| Check | Limit | Result |
|---|---|---|
| AAB size | 32 MiB | Warning; review additional removable content |
| AAB size | 40 MiB | Build fails |
| Uncompressed bundled web payload | 100 MiB | Build fails |
| Any bundled file | 3 MiB | Build fails |
| Bundled PNG | 600 KiB | Build fails |

An AAB's size is not the Play download size. Check the Play Console preview before submitting: compatible device models and download/update size should improve versus 1705. Never publish an unsupported or substantially larger candidate without an explicit decision.

## Keep the offline app useful

- Keep the application shell, booking and checkout scripts, Trail Mesh, nearby support, core itinerary/atlas data and stay/destination photos in the bundle. The interactive Village Atlas and village popup still use bundled itinerary-library data; only full static editorial village pages open the public website.
- Full-resolution artist/gallery and Atelier artwork, promotional film video/photos and social OG images are served from RoamWise on demand. The user may need an internet connection to see those images or editorial pages; the core app remains bundled.
- New media paths must be handled consistently: exclude from the workflow's rsync list, block in the final APK/AAB verification, and map in the Android navigation/media bridge (including late-loaded images, posters, backgrounds, and public GETs). Static CSS URL rewriting uses scripts/online-assets.mjs.
- Existing on-demand paths for shop print art, promotional ads, articles, PDFs, big audio and WebGPU engine remain excluded.
- The root website is never pruned or modified by this packaging change.

Test the native navigation and online asset rules, as well as booking checkout, Google sign-in, notifications, Trail Mesh and offline discovery before release. Do not use a low SDK value to disguise newer incompatible binaries.
