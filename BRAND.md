# The Duckpage brand system

Duckpage makes local-first software. Each project under the name is its own thing — its own mark, its own tagline,
its own book — and they all answer to the same handful of rules. This is that handful: how the brands relate, what
every brand must ship, and how a new one is added. It is written for agents first.

Each project's book is authoritative for that project: [`brands/malleus/BRAND.md`](./brands/malleus/BRAND.md) for
Malleus, [`brands/famulus/BRAND.md`](./brands/famulus/BRAND.md) for Famulus. Where a project book and this one disagree, the project book wins, as long as it doesn't mix or redraw
another brand's marks.

|                |                                                                                     |
| -------------- | ----------------------------------------------------------------------------------- |
| House          | Duckpage: the name over the projects, the repository, the licence                   |
| Project brands | Malleus, Famulus, and whatever comes next — one folder, one mark, one book each     |
| Not a brand    | a package name, a repository name, a version. Those follow the project's own naming |

---

## One system, one mark per project

- A project brand has **one mark**, built from one idea, and it is drawn once and traced once. Everything else —
  icon, lockups, covers, app icons, social — is a variant of that mark, generated, never redrawn by hand.
- Brands **never borrow each other's marks, fields, taglines or type**. A piece belongs to one project: if two
  projects appear together, each is shown with its own lockup, at the same scale, and the piece says which is
  which (a label in mono, not a second logo).
- The house name appears in words, not as a mark, until the house mark exists. "Duckpage" in running text is
  capital D; in a wordmark it would be lowercase, like every project.

## What every brand ships

A brand folder is complete when it has all of these, built from masters by a script:

| Part      | Where                     | What it is                                                             |
| --------- | ------------------------- | ---------------------------------------------------------------------- |
| Masters   | `assets/source/`          | the renders the vectors are traced from, or the vectors themselves     |
| Builder   | `scripts/build-logos.mjs` | `npm run build` regenerates every file below                           |
| Icon      | `logo/svg/icon/`          | the full-bleed app icon, the glyph light/dark/mono, each on its ground |
| Mark      | `logo/svg/mark/`          | the mark alone, and its one-colour artwork                             |
| Lockup    | `logo/svg/lockup/`        | horizontal and stacked, light and dark, transparent and on ground      |
| Covers    | `logo/svg/cover/`         | the 1920 × 640 header form                                             |
| App icons | `logo/svg/app/`           | web, Apple, Android, Windows at each platform's size                   |
| Social    | `logo/svg/social/`        | avatars and banners for X, LinkedIn, YouTube                           |
| Renders   | `logo/png/`, `logo/webp/` | the same tree, for tools that don't take SVG                           |
| Tokens    | `css/`                    | colours, field, type, helpers                                          |
| Book      | `BRAND.md`                | the project's voice, colour, type, layout, rules                       |
| Page      | `showcase/`               | one self-contained page with every asset and its sizes                 |

## The shared grammar

These are the rules a project's book inherits unless it says otherwise.

- **Two grounds only**: an ink and a paper. No third background, no photography as a ground without the ink on
  top of it, no gradient as a ground.
- **One field, confined to the mark**: a brand may have one gradient or flat colour story; it lives inside the
  mark and the app icon, never behind type, never on a button.
- **One accent per piece**, taken from the brand's palette. If the mark is in the piece, that is usually the
  accent.
- **One unit**: `u = the short side of the format ÷ 24` (long side ÷ 48 on formats wider than 2:1), a 2u margin
  and a 24u grid. The type scale and the sizes in each book are multiples of it.
- **The wordmark is artwork**, never typed, never a font file; the tagline is uppercase, letterspaced, fixed.
- **Clear space** is 25% of the asset's height on every side, with nothing inside it.
- **Minimum sizes**: an icon at 16 px, a lockup at 96 px wide. Below that, the mark or the icon alone.
- **Flat, honest, quiet**: no drop shadows, no glows, no bevels, no emoji, no stock photography.
- **Real content**: real commands, real numbers, real sizes, each with its unit. Never invent a benchmark.

Breaking a shared rule is allowed when the project book says so and says why. Mixing two brands is not.

## Adding a brand

```bash
mkdir -p brands/<slug>/{assets/source,scripts,showcase}
cp -r brands/malleus/{css,logo} brands/<slug>/    # then replace the artwork and the tokens
```

1. Choose the slug: lowercase, one word, the same as the project's folder and its package path.
2. Put the masters in `assets/source/` and write the builder so everything in `logo/` comes out of them. Keep the
   build deterministic: the same masters must produce the same bytes.
3. Write `BRAND.md` and `README.md` from the Malleus ones — same sections, different content — and the tokens in
   `css/`.
4. Generate, check every file in `showcase/`, then add the brand to the root `README.md` and
   `showcase/index.html`.
5. Run `npm run build` and commit the generated files with the masters: the repository ships both, and CI fails if
   they disagree.

## The files are the source of truth

Every asset in this repository is generated from a master render by a script that lives next to it, so the SVG,
the PNG, the WebP, the CSS tokens and the book agree by construction. Where a book and the artwork disagree, the
artwork wins and the book is fixed.
