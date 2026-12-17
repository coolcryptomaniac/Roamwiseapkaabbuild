# RoamWise canonical Android brand
The golden-border ChatGPT v1.1.1 mark is the only RoamWise launcher/logo source.
These are checked-in local fallback exports from coolcryptomaniac/roamwise
(`icons/android/` and `icons/play-store-icon-512.png`). The CI build copies the
five custom inputs from the current website main commit before generating native
density resources; no stock logo is allowed on asset generation failure.

- icon.png and icon-only.png: 1024px on navy (legacy/standard)
- icon-foreground.png and icon-background.png: separate 1024px adaptive layers
- splash.png and splash-dark.png: 2732px, centered logo on #07090F
- play-store-icon-512.png: upload to the Play Console store listing separately
- Android 12+ splash uses the adaptive launcher icon and matching background.
- The monochrome notification silhouette is intentionally separate.

The 256px published source is upscaled, not redrawn. Keep the submitted connector
URL immutable. Regenerate from website `tools/brand/export_icons.py`.
