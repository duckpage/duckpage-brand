# The Famulus logo

```
svg/        the source artwork, drawn as paths (no font is needed to open any of it)
  icon/       the full-bleed app icon, the pliers alone (light, dark, mono) and on their ground (-bg)
  mark/       the tile, and its artwork in one colour
  lockup/     the horizontal and the stacked lockups, light and dark, transparent and on their ground (-bg)
  wordmark/   the drawn wordmark, and the tagline for ink and for paper
  cover/      1920 × 640 covers, light and dark
  app/        web, Apple, Android and Windows icons at each platform's size
  social/     avatars and banners for X, LinkedIn and YouTube, at each platform's size
png/        every SVG rendered to PNG, the same tree
webp/       the same renders as lossless WebP
scripts/    build-logos.mjs, which reads the master and rebuilds svg/, png/ and webp/
```

## Where the artwork comes from

The vector master in `assets/source/` is the source of truth. The builder reads it, sorts its layers, and composes
every file in this folder from them with the paths untouched — the icon's field, the lockup maths and the platform
layouts are the only things written by hand.

| Master | Size | Layers read out of it |
| --- | --- | --- |
| `famulus-logo-square.svg` | 1020.5 × 1020.5 | the tile and its field, the tile artwork (blocks, spark, pliers), the pliers alone, the wordmark, the tagline |

Numbers taken from the master and kept in `scripts/build-logos.mjs`:

- the tile: 764 × 523.4 at (120.3, 111.5), corners at 73.5 (14% of the height);
- the tile's field: radial, `#cefd47` → `#6fd070` → `#00963c`, centred at (721.6, 280.8) of the master, radius 667.8;
- the stacked lockup: the master's own layout — wordmark 767.8 × 152.5 at 683, tagline 762.3 × 35.5 at 877;
- the horizontal lockup: mark 268 high, 62 between mark and type, wordmark 568 wide, the tagline scaled with it
  (0.74 of the master), 1022 × 268 in all;
- the icon: the pliers (425.3 × 361.5 in the master) with their longer side at 740 of 1020, centred; the field's
  lime centre at (90%, 10%), radius 115% of the side.

The boxes of the pliers, the wordmark and the tagline are measured by rendering each layer at 4× and trimming it.

## Building

```bash
npm install
npm run build
```

Needs Node 18+. It reads one SVG, measures three layers, writes 43 SVGs, then 43 PNG and 43 WebP renders. Run it
after any change to the master, the colours or the layout numbers, and commit the generated files.

Raster scales: the icon, the mark, the lockups and the wordmark at **2×**; the covers, app icons and social
profiles at **1×**, so those PNG and WebP files are exactly the size the platform asks for.

## Files

### Icon and mark

| File | Size | Use |
| --- | --- | --- |
| `svg/icon/icon.svg` | 1020 × 1020 | the app icon: the field edge to edge, white pliers |
| `svg/icon/icon-dark.svg` / `-light.svg` | 1020 × 1020 | the pliers alone, in white or in ink, transparent |
| `svg/icon/icon-dark-bg.svg` / `-light-bg.svg` | 1020 × 1020 | the pliers on an ink or paper square |
| `svg/icon/icon-mono.svg` | 1020 × 1020 | the pliers in `currentColor` |
| `svg/mark/mark.svg` | 764 × 523.4 | the tile, transparent corners |
| `svg/mark/mark-mono.svg` | 764 × 523.4 | the tile's artwork in `currentColor`, for stamps |

### Lockups

| File | Size | Ground |
| --- | --- | --- |
| `svg/lockup/logo-dark.svg` | 1022 × 268 | transparent, for ink and dark grounds |
| `svg/lockup/logo-light.svg` | 1022 × 268 | transparent, for paper and light grounds |
| `svg/lockup/logo-dark-bg.svg` | 1166 × 412 | on ink, 72 of margin |
| `svg/lockup/logo-light-bg.svg` | 1166 × 412 | on paper, 72 of margin |
| `svg/lockup/logo-stack-dark.svg` | 1020 × 1020 | transparent, square |
| `svg/lockup/logo-stack-light.svg` | 1020 × 1020 | transparent, square |
| `svg/lockup/logo-stack-dark-bg.svg` | 1020 × 1020 | on ink |
| `svg/lockup/logo-stack-light-bg.svg` | 1020 × 1020 | on paper |

The wordmark is green `#00963c` everywhere; the light files only change the tagline, from leaf `#6fd070` (1.8:1 on
paper, unreadable) to green `#00963c`, the colour of the wordmark.

### Covers

| File | Size |
| --- | --- |
| `svg/cover/cover-dark.svg` | 1920 × 640, ink |
| `svg/cover/cover-light.svg` | 1920 × 640, paper |

### App icons

All full-bleed squares, so each platform masks them to its own shape. The maskable files carry the pliers at 80% of
their icon size, inside the safe circle; the macOS file is the icon on Apple's 824 rounded square (radius 185.4) on
a transparent 1024 canvas.

| Platform | Files |
| --- | --- |
| Web | `favicon.svg`, `pwa-512.svg`, `pwa-maskable-512.svg`, `maskable-icon-512.svg`, `apple-touch-icon-180.svg` |
| Apple | `ios-1024.svg`, `macos-1024.svg`, `apple-touch-icon-180.svg` |
| Android | `android-play-512.svg`, `android-adaptive-foreground-432.svg`, `android-adaptive-background-432.svg`, `android-monochrome-432.svg` |
| Windows | `windows-app-icon-256.svg`, `windows-tile-150.svg`, `windows-tile-wide-310x150.svg` |

The Android foreground and the monochrome file keep the pliers inside the 238 px circle every launcher shows; the
Windows icons are transparent, with the mark inset and centred.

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

`showcase/index.html` is one self-contained page with every asset, its sizes and the rules, next to the colour and
type. Open it after `npm run preview`, or straight from disk — it reads the SVG files in this folder by relative
path. Nothing to install, nothing to build.
