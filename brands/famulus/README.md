# Famulus

**Famulus** — _forged to serve local AI_ — is one of the [Duckpage](../../README.md) brands. This file is the asset
index: the logo, the icon, the lockups, the covers, the app icons and social profiles, and the colours and core
CSS that everything the brand makes is built on, from the Web UI and the docs to posts, posters and swag.

The project book is [`BRAND.md`](./BRAND.md); the house rules it inherits are in
[`../../BRAND.md`](../../BRAND.md).

```
logo/     the icon, the mark, the lockups, the covers, app icons and social profiles as SVG, PNG and WebP
css/      the colours, the field, the type settings and the helpers
assets/   the vector master the artwork is read from
scripts/  build-logos.mjs, which rebuilds logo/ from the master
showcase/ one self-contained page with every asset, its sizes and the rules
BRAND.md  the brand book, written for agents first
```

Install it from npm (once published) and import files by path — or copy `logo/` and `css/` straight out of this
repository:

```bash
npm i @duckpage/brand
```

```css
@import '@duckpage/brand/brands/famulus/css/brand.css';
```

```js
import logo from '@duckpage/brand/brands/famulus/logo/svg/lockup/logo-dark.svg';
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

The horizontal lockup puts the tile beside the wordmark, 62 units of air between them; the wordmark is the
lowercase geometric sans of the master in green `#00963c` on every ground, the tagline is uppercase in leaf
`#6fd070` on ink and green `#00963c` on paper.

### Stacked lockup

| Dark ground                                                      | Light ground                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Stacked lockup dark](./logo/svg/lockup/logo-stack-dark-bg.svg) | ![Stacked lockup light](./logo/svg/lockup/logo-stack-light-bg.svg) |

The square form for social profiles and print, and the master itself: the mark 764 wide, the wordmark 48 under
it, the tagline 41 under that.

### Mark and icon

| Mark                              | Icon                              | Glyph on paper                              |
| --------------------------------- | --------------------------------- | ------------------------------------------- |
| ![Mark](./logo/png/mark/mark.png) | ![Icon](./logo/png/icon/icon.png) | ![Glyph](./logo/svg/icon/icon-light-bg.svg) |

- The **mark** (`logo/svg/mark/mark.svg`, 764 × 523.4) is the tile: a rounded rectangle whose field runs from
  lime `#cefd47` through leaf `#6fd070` to green `#00963c`, a pair of pliers handing over a quantised block with
  a spark around it, and two more blocks at the base, cut by the tile's edge.
- The **icon** (`logo/svg/icon/icon.svg`, 1020 × 1020) is the app icon: the field edge to edge, the pliers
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

| Token               | Value     | Role                                                 |
| ------------------- | --------- | ---------------------------------------------------- |
| `--brand-ink`       | `#080628` | the default ground                                   |
| `--brand-paper`     | `#f7f5f2` | the light ground                                     |
| `--brand-lime`      | `#cefd47` | the bright centre of the field, never type           |
| `--brand-leaf`      | `#6fd070` | the middle of the field; the tagline and text on ink |
| `--brand-green`     | `#00963c` | the wordmark, the accent, the tagline on paper       |
| `--brand-green-ink` | `#017c32` | running text and small labels on paper, 4.9:1        |

The field lives in `--field` and `--field-tile`:

```css
background-image: var(--field); /* the app icon: lime at 90% 10%, 115% of the side */
background-image: var(--field-tile); /* the mark: the master's own run */
```

It belongs to the mark and to the app icon, never to a ground, a button or type. The ramps (`--green-*`,
`--neutral-*`) are for interface states, charts and hairlines, not for new brand colour. Contrast: paper on ink
18.1:1, green on ink 5.1:1, leaf on ink 10.3:1, green on paper 3.6:1 (logo and 24 px type only), green-ink on
paper 4.9:1.

---

## Type

The wordmark and the tagline are **artwork** — drawn as paths in `logo/svg/wordmark/`, never typed and never a
font file. Everything else is the system's sans and mono, so nothing here ships a font:

| Role     | Size  | Notes                           |
| -------- | ----- | ------------------------------- |
| Display  | 3.2u  | 700, line height 0.92, -0.035em |
| Headline | 2u    | 700, line height 0.98, -0.02em  |
| Lede     | 0.84u | 400, line height 1.3            |
| Body     | 0.62u | 400, line height 1.4            |
| Label    | 0.54u | 500, uppercase, 0.12em          |
| Mono     | 0.58u | commands, URLs, module names    |

`u` is the short side of the format ÷ 24. `css/type.css` carries the sizes and the tracking; figures are
tabular throughout. Where the wordmark cannot be used, the fallback in `css/type.css` is the name in the sans
at 600, lowercase, -0.02em — and it is not a logo.

---

## App icons

Every file is a full-bleed square, so each platform masks it to its own shape; the maskable files keep the
pliers inside the 80% safe circle, the field still edge to edge.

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

The vector master in `assets/source/` is the source of truth; every SVG is composed from its layers, from
the repository root:

```bash
npm install
npm run build   # → brands/famulus/logo/{svg,png,webp}/
npm run preview # http://localhost:8000 → the index of brands
```

`logo/README.md` lists every file, its size and the layout numbers; `showcase/index.html` shows them all on one
page. Change the master, the colours or the numbers in `scripts/build-logos.mjs`, run the build, and commit
the result.

---

## Licence

The marks are licensed under [CC BY-NC 4.0](../../LICENSE) and the CSS and scripts under the
[MIT License](./css/LICENSE). Reading [`BRAND-USAGE.md`](../../BRAND-USAGE.md) is part of using them: it grants
the redistribution that packaging and integration needs, and rules out redrawing the mark or implying
endorsement. Trademark rights are not licensed.
