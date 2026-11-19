# Malleus

**Malleus** — _forged for local AI_ — is one of the [Duckpage](../../README.md) brands. This file is the asset
index: the logo, the icon, the lockups, the covers, the app icons and social profiles, and the colours and core
CSS that everything the brand makes is built on, from the app to posts, posters and swag.

The project book is [`BRAND.md`](./BRAND.md); the house rules it inherits are in
[`../../BRAND.md`](../../BRAND.md).

```
logo/     the icon, the mark, the lockups, the covers, app icons and social profiles as SVG, PNG and WebP
css/      the colours, the forge field, the type settings and the helpers
assets/   the master renders the vector artwork is traced from
scripts/  build-logos.mjs, which rebuilds logo/ from the masters
showcase/ one self-contained page with every asset, its sizes and the rules
BRAND.md  the brand book, written for agents first
```

Install it from npm (once published) and import files by path — or copy `logo/` and `css/` straight out of this
repository:

```bash
npm i @duckpage/brand
```

```css
@import '@duckpage/brand/brands/malleus/css/brand.css';
```

```js
import logo from '@duckpage/brand/brands/malleus/logo/svg/lockup/logo-dark.svg';
```

---

## Logos

### Lockups

| Dark ground                                        | Light ground                                         |
| -------------------------------------------------- | ---------------------------------------------------- |
| ![Lockup dark](./logo/svg/lockup/logo-dark-bg.svg) | ![Lockup light](./logo/svg/lockup/logo-light-bg.svg) |

Transparent: [`logo-dark.svg`](./logo/svg/lockup/logo-dark.svg) ·
[`logo-light.svg`](./logo/svg/lockup/logo-light.svg) — and the same pair on their ground
(`-bg`), for places that can't supply a background.

The horizontal lockup puts the forge tile beside the wordmark, 62 units of air between them; the wordmark is
the lowercase geometric sans of the masters in `#c62c7b`, the tagline is uppercase with 0.22em tracking in
`#6a61db` on ink, `#4a40c0` on paper.

### Stacked lockup

| Dark ground                                                      | Light ground                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Stacked lockup dark](./logo/svg/lockup/logo-stack-dark-bg.svg) | ![Stacked lockup light](./logo/svg/lockup/logo-stack-light-bg.svg) |

The square form for social profiles and print: the mark 765 wide, the wordmark 51 under it, the tagline 49
under that.

### Mark and icon

| Mark                              | Icon                              | Glyph on paper                              |
| --------------------------------- | --------------------------------- | ------------------------------------------- |
| ![Mark](./logo/png/mark/mark.png) | ![Icon](./logo/png/icon/icon.png) | ![Glyph](./logo/svg/icon/icon-light-bg.svg) |

- The **mark** (`logo/svg/mark/mark.svg`, 765 × 521) is the forge tile: a rounded rectangle whose field runs
  from `#4635c1` to `#c42c7c`, a hammer striking three quantised blocks — two broken at the base, cut by the
  tile's edge — and a bolt for the speed that comes out of the weight.
- The **icon** (`logo/svg/icon/icon.svg`, 1020 × 1020) is the app icon: the field edge to edge, the hammer
  white. It is the same glyph in `logo/svg/icon/icon-{light,dark,mono}.svg`, on transparent.
- Every icon comes on its ground too (`-bg`), and `icon-mono.svg` takes `currentColor`.

### Covers

| Dark                                           | Light                                            |
| ---------------------------------------------- | ------------------------------------------------ |
| ![Cover dark](./logo/png/cover/cover-dark.png) | ![Cover light](./logo/png/cover/cover-light.png) |

1920 × 640, for repository and site headers. The horizontal lockup centred, nothing else.

### Clear space and sizes

Keep 25% of the asset's height clear on every side. Smallest sizes: icon 16 px, horizontal lockup 120 px wide,
stacked lockup 96 px wide; print 25 mm and 20 mm. Below that, use the mark alone.

---

## Colour

| Token                 | Value     | Role                                              |
| --------------------- | --------- | ------------------------------------------------- |
| `--brand-ink`         | `#080628` | the default ground                                |
| `--brand-paper`       | `#f7f5f2` | the light ground                                  |
| `--brand-blue`        | `#4635c1` | the quiet end of the forge field                  |
| `--brand-violet`      | `#6c32ac` | the middle of the field                           |
| `--brand-pink`        | `#c62c7b` | the wordmark, the accent, the figure that matters |
| `--brand-spark`       | `#6a61db` | the tagline and labels on ink                     |
| `--brand-spark-ink`   | `#4a40c0` | the tagline on paper                              |
| `--brand-spark-light` | `#9a96ea` | running text on ink, 7.4:1                        |

The forge field lives in `--forge` and `--forge-tile`:

```css
background-image: var(--forge); /* the app icon: ellipse 83.3% at 100% 100% */
background-image: var(--forge-tile); /* the mark: 93% of the box */
```

It belongs to the mark and to the app icon, never to a ground, a button or type. Ink and paper ramps
(`--indigo-*`, `--magenta-*`, `--neutral-*`) are for interface states, charts and hairlines, not for new brand
colour. Contrast: paper on ink 18.1:1, pink on paper 4.8:1, pink on ink 3.8:1 (logo sizes only), spark on
ink 4.1:1.

---

## Type

The wordmark and the tagline are **artwork** — drawn as paths in `logo/svg/wordmark/`, never typed and never a
font file. Everything else is the system's sans and mono, so nothing here ships a font:

| Role     | Size  | Notes                             |
| -------- | ----- | --------------------------------- |
| Display  | 3.2u  | 700, line height 0.92, -0.035em   |
| Headline | 2u    | 700, line height 0.98, -0.02em    |
| Lede     | 0.84u | 400, line height 1.3              |
| Body     | 0.62u | 400, line height 1.4              |
| Label    | 0.54u | 500, uppercase, 0.12em            |
| Mono     | 0.58u | commands, URLs, repo ids, figures |

`u` is the short side of the format ÷ 24. `css/type.css` carries the sizes and the tracking; figures are
tabular throughout. Where the wordmark cannot be used, the fallback in `css/type.css` is the name in the sans
at 600, lowercase, -0.02em — and it is not a logo.

---

## App icons

Every file is a full-bleed square, so each platform masks it to its own shape; the maskable, Touch and Play
files keep the artwork inside the 80% safe circle.

| Platform | Files                                                                                                                                                                                                                                                                                                                                         |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web      | [`favicon.svg`](./logo/svg/app/web/favicon.svg) · [`pwa-512.svg`](./logo/svg/app/web/pwa-512.svg) · [`pwa-maskable-512.svg`](./logo/svg/app/web/pwa-maskable-512.svg) · [`apple-touch-icon-180.svg`](./logo/svg/app/web/apple-touch-icon-180.svg)                                                                                             |
| Apple    | [`ios-1024.svg`](./logo/svg/app/apple/ios-1024.svg) · [`macos-1024.svg`](./logo/svg/app/apple/macos-1024.svg) · [`apple-touch-icon-180.svg`](./logo/svg/app/apple/apple-touch-icon-180.svg)                                                                                                                                                   |
| Android  | [`android-play-512.svg`](./logo/svg/app/android/android-play-512.svg) · [`adaptive-foreground-432.svg`](./logo/svg/app/android/android-adaptive-foreground-432.svg) · [`adaptive-background-432.svg`](./logo/svg/app/android/android-adaptive-background-432.svg) · [`monochrome-432.svg`](./logo/svg/app/android/android-monochrome-432.svg) |
| Windows  | [`windows-app-icon-256.svg`](./logo/svg/app/windows/windows-app-icon-256.svg) · [`windows-tile-150.svg`](./logo/svg/app/windows/windows-tile-150.svg) · [`windows-tile-wide-310x150.svg`](./logo/svg/app/windows/windows-tile-wide-310x150.svg)                                                                                               |

---

## Social

| Platform | Avatar                                                          | Banner                                                                                                                                                            |
| -------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| X        | [400 × 400](./logo/svg/social/x/x-avatar-400.svg)               | [header 1500 × 500](./logo/svg/social/x/x-header-1500x500.svg)                                                                                                    |
| LinkedIn | [400 × 400](./logo/svg/social/linkedin/linkedin-avatar-400.svg) | [cover 1584 × 396](./logo/svg/social/linkedin/linkedin-cover-1584x396.svg) · [page cover 1128 × 191](./logo/svg/social/linkedin/linkedin-page-cover-1128x191.svg) |
| YouTube  | [800 × 800](./logo/svg/social/youtube/youtube-avatar-800.svg)   | [banner 2560 × 1440](./logo/svg/social/youtube/youtube-banner-2560x1440.svg)                                                                                      |

Avatars are the mark at 62% of the side on ink, so the circle crop never touches it. Banners put the horizontal
lockup in the platform's safe area.

---

## Building the assets

The three masters in `assets/source/` are the source of truth; every SVG is traced and composed from them, from
the repository root:

```bash
npm install
npm run build   # → brands/malleus/logo/{svg,png,webp}/
npm run preview # http://localhost:8000 → the index of brands
```

`logo/README.md` lists every file, its size and the layout numbers; `showcase/index.html` shows them all on one
page. Change the masters, the colours or the numbers in `scripts/build-logos.mjs`, run the build, and commit
the result.

---

## Licence

The marks are licensed under [CC BY-NC 4.0](../../LICENSE) and the CSS and scripts under the
[MIT License](./css/LICENSE). Reading [`BRAND-USAGE.md`](../../BRAND-USAGE.md) is part of using them: it grants
the redistribution that packaging and integration needs, and rules out redrawing the mark or implying
endorsement. Trademark rights are not licensed.
