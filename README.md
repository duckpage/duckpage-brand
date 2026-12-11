# duckpage-brand

Brand assets for the projects of **Duckpage**. Each project keeps its own mark, its own book and its own folder —
this repository is the one place they live, and the one place the rules they share live too.

| Brand       | What it is                                                              | Assets                                          | Book                                    |
| ----------- | ----------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------- |
| **Malleus** | local AI, forged: hammer, quantised blocks, bolt, pink and indigo       | [`brands/malleus/`](./brands/malleus/README.md) | [`BRAND.md`](./brands/malleus/BRAND.md) |
| **Famulus** | local AI agents, built for Malleus: pliers handing over a block, greens | [`brands/famulus/`](./brands/famulus/README.md) | [`BRAND.md`](./brands/famulus/BRAND.md) |

The house mark itself is not here yet; when it lands it goes in `brands/duckpage/` like any other brand.

```
brands/
  <brand>/          one project, one folder, one book
    BRAND.md        the project's brand book, authoritative for that project
    README.md       what is in the folder, file by file
    assets/source/  the masters the vectors are traced or read from
    css/            colours, the field, the type settings, the helpers
    logo/           svg/, png/ and webp/: icon, mark, lockups, covers, app icons, social
    scripts/        the builder that regenerates logo/ from the masters
    showcase/       one self-contained page with every asset, its sizes and the rules
BRAND.md            the house rules: how the projects relate, how a brand is added
BRAND-USAGE.md      what may and may not be done with the marks
LICENSE             CC BY-NC 4.0, for all the marks in this repository
showcase/           the index of brands
index.html          a redirect to the index, for `npm run preview`
```

## Use

Install it from npm (once published) and import by path — or copy a brand's `logo/` and `css/` straight out of
this repository:

```bash
npm i @duckpage/brand
```

```css
@import '@duckpage/brand/brands/malleus/css/brand.css';
```

```js
import logo from '@duckpage/brand/brands/malleus/logo/svg/lockup/logo-dark.svg';
```

Every brand is self-contained: its own palette, its own field, its own builder. Nothing in one brand's folder is
imported by another.

## Adding a brand

1. Copy the shape of `brands/malleus/`: `BRAND.md`, `README.md`, `assets/source/`, `css/`, `logo/`, `scripts/`,
   `showcase/`.
2. Put the masters (renders or vectors) in `assets/source/` and write `scripts/build-logos.mjs` so `npm run build` regenerates
   `logo/svg/`, `logo/png/` and `logo/webp/` with no manual steps.
3. Write the brand book: mark, lockups, colour, type, layout, voice. It wins over the house book for that project.
4. Add the brand to the table above and to `showcase/index.html`.
5. Run `npm run build`, then `npm run preview` and open the showcase.

The house rules in [`BRAND.md`](./BRAND.md) still bind: two grounds, one accent, the field confined to the mark,
marks never mixed, nothing redrawn. If a project needs to break one, it says so in its own book and says why.

## Build

```bash
npm install
npm run build    # regenerates every brand's logo/ from its masters
npm run preview  # http://localhost:8000 → the index of brands
npm run lint     # prettier
```

CI (`.github/workflows/brand.yml`) rebuilds on every push and fails if the generated files are out of date.

---

## Licence

The marks are licensed under [CC BY-NC 4.0](./LICENSE); the CSS and the scripts under the
[MIT License](./brands/malleus/css/LICENSE). Reading [`BRAND-USAGE.md`](./BRAND-USAGE.md) is part of using them:
it grants the redistribution that packaging and integration need, and rules out redrawing a mark or implying
endorsement. Trademark rights are not licensed.
