# The Malleus logo

```
svg/        the source artwork, drawn as paths (no font is needed to open any of it)
  icon/       the full-bleed app icon, the glyph alone (light, dark, mono) and on its ground (-bg)
  mark/       the forge tile, and its artwork in one colour
  lockup/     the horizontal and the stacked lockups, light and dark, transparent and on their ground (-bg)
  wordmark/   the drawn wordmark, and the tagline for ink and for paper
  cover/      1920 × 640 covers, light and dark
  app/        web, Apple, Android and Windows icons at each platform's size
  social/     avatars and banners for X, LinkedIn and YouTube, at each platform's size
png/        every SVG rendered to PNG, the same tree
webp/       the same renders as lossless WebP
scripts/    build-logos.mjs, which traces the masters and rebuilds svg/, png/ and webp/
```

## Where the artwork comes from

The three masters in `assets/source/` are the source of truth. The builder traces the artwork out of them into
vector paths, with potrace, then composes every file in this folder from those paths — the fields, the tile,
the lockup maths and the platform layouts are the only things written by hand.

| Master | Size | Layers traced out of it |
| --- | --- | --- |
| `malleus-logo-icon.png` | 1020 × 1020 | the hammer glyph |
| `malleus-logo-square.png` | 1020 × 1020 | the tile artwork (hammer, bolt, blocks), the wordmark, the tagline |
| `malleus-cover.png` | 1920 × 640 | the layout of the horizontal lockup |

Numbers taken from the masters and kept in `scripts/build-logos.mjs`:

- the tile: 765 × 521 at (120, 111), corners at 66 (12.7% of the height);
- the stacked lockup: mark at 111, wordmark at 683, tagline at 877 on the 1020 canvas;
- the horizontal lockup: mark 268 high, wordmark 568 × 112, tagline 564 wide, 62 between mark and type,
  36 between the lines;
- the forge field: a radial run from `#c42c7c` at the bottom-right corner to `#4635c1`, flat over the last
  tenth — an ellipse of 83.3% on the app icon, 93% of the box on the tile.

The traces keep a pixel of anti-aliased margin, which the builder removes when it sizes the type, so the
lockups land on the masters within a pixel.

## Building

```bash
npm install
npm run build
```

Needs Node 18+. It takes a few seconds: four masks, four traces, 43 SVGs, then 43 PNG and 43 WebP renders.
Run it after any change to the masters, the colours or the layout numbers, and commit the generated files.

Raster scales: the icon, the mark, the lockups and the wordmark at **2×**; the covers, app icons and social
profiles at **1×**, so those PNG and WebP files are exactly the size the platform asks for.

## Files

### Icon and mark

| File | Size | Use |
| --- | --- | --- |
| `svg/icon/icon.svg` | 1020 × 1020 | the app icon: forge field edge to edge, white hammer |
| `svg/icon/icon-dark.svg` / `-light.svg` | 1020 × 1020 | the glyph alone, in white or in ink, transparent |
| `svg/icon/icon-dark-bg.svg` / `-light-bg.svg` | 1020 × 1020 | the glyph on an ink or paper square |
| `svg/icon/icon-mono.svg` | 1020 × 1020 | the glyph in `currentColor` |
| `svg/mark/mark.svg` | 765 × 521 | the forge tile, transparent corners |
| `svg/mark/mark-mono.svg` | 765 × 521 | the tile's artwork in `currentColor`, for stamps |

### Lockups

| File | Size | Ground |
| --- | --- | --- |
| `svg/lockup/logo-dark.svg` | 1024 × 268 | transparent, for ink and dark grounds |
| `svg/lockup/logo-light.svg` | 1024 × 268 | transparent, for paper and light grounds |
| `svg/lockup/logo-dark-bg.svg` | 1168 × 412 | on ink, 72 of margin |
| `svg/lockup/logo-light-bg.svg` | 1168 × 412 | on paper, 72 of margin |
| `svg/lockup/logo-stack-dark.svg` | 1020 × 1020 | transparent, square |
| `svg/lockup/logo-stack-light.svg` | 1020 × 1020 | transparent, square |
| `svg/lockup/logo-stack-dark-bg.svg` | 1020 × 1020 | on ink |
| `svg/lockup/logo-stack-light-bg.svg` | 1020 × 1020 | on paper |

The light files keep the pink wordmark and only change the tagline (`#4a40c0` instead of `#6a61db`): pink on
paper reads at 4.8:1, spark on paper does not.

### Covers

| File | Size |
| --- | --- |
| `svg/cover/cover-dark.svg` | 1920 × 640, ink |
| `svg/cover/cover-light.svg` | 1920 × 640, paper |

### App icons

All full-bleed squares, so each platform masks them to its own shape. The maskable, Touch and Play files carry
the icon at 80% of the side, inside the safe circle; the macOS file is the icon on Apple's 824 rounded square
(radius 185.4) on a transparent 1024 canvas.

| Platform | Files |
| --- | --- |
| Web | `favicon.svg`, `pwa-512.svg`, `pwa-maskable-512.svg`, `maskable-icon-512.svg`, `apple-touch-icon-180.svg` |
| Apple | `ios-1024.svg`, `macos-1024.svg`, `apple-touch-icon-180.svg` |
| Android | `android-play-512.svg`, `android-adaptive-foreground-432.svg`, `android-adaptive-background-432.svg`, `android-monochrome-432.svg` |
| Windows | `windows-app-icon-256.svg`, `windows-tile-150.svg`, `windows-tile-wide-310x150.svg` |

The Android foreground and the monochrome file keep the glyph inside the 238 px circle every launcher shows;
the Windows icons are transparent, with the mark inset and centred.

### Social

| Platform | Files |
| --- | --- |
| X | `x-avatar-400.svg`, `x-header-1500x500.svg` |
| LinkedIn | `linkedin-avatar-400.svg`, `linkedin-cover-1584x396.svg`, `linkedin-page-cover-1128x191.svg` |
| YouTube | `youtube-avatar-800.svg`, `youtube-banner-2560x1440.svg` |

Avatars are the mark at 62% of the side on ink, so a circle crop never touches it. Banners put the horizontal
lockup centred in the platform's safe area: 62% of the width on X, 60% on LinkedIn's cover, 62% of the height on
the page cover, and 72% of YouTube's 1546 × 423 safe area.

## The showcase

`showcase/index.html` is one self-contained page with every asset, its sizes and the rules, next to the colour
and type. Open it after `npm run preview`, or straight from disk — it reads the SVG files in this folder by
relative path. Nothing to install, nothing to build.
