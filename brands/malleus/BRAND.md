# The Malleus brand

This is the brand book for **Malleus** — the hammer that makes local AI fit — one of the
[Duckpage](../../BRAND.md) brands. It covers the mark, the lockups, the colour, the type and the layout of
everything the project makes: the app, the site, posts and posters, release images, link previews, banners and
swag. It is written for agents first: read it, then use the files in this folder, never a redraw of them.

**The files are the source of truth.** Every asset here is generated from the three master renders in
`assets/source/` by `scripts/build-logos.mjs`, so the SVG, the PNG, the WebP, the CSS tokens and this book all
agree. Where this book and the artwork disagree, the artwork wins.

| Path                      | What is there                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| `logo/svg/`               | the icon, the mark, the lockups, the covers, app icons and social profiles, as vector source |
| `logo/png/`, `logo/webp/` | the same files rendered, for tools that don't take SVG                                       |
| `css/`                    | the colours, the forge field, the type settings and the helpers                              |
| `showcase/`               | one page with every asset, its sizes and its rules                                           |
| `assets/source/`          | the master renders everything is traced from                                                 |
| `scripts/`                | the builder that regenerates `logo/` from the masters                                        |

---

## What we stand for

A model that runs here: on the laptop, the desktop, the phone you already own. Weights crushed down until they
fit, tokens made to move, no account, no cloud, no waiting on someone else's machine. The hammer in the mark is
the work: quantising, cutting, shaping something heavy until it runs on your desk. The bolt is the payoff —
local isn't the slow option.

We say that by showing it. Real sizes in gigabytes, real tokens per second, the machine it runs on. Never "the
most powerful", never "blazing fast".

### Voice

- Plain words, real numbers, short sentences. A figure always carries its unit.
- Calm and practical. Heavy things made easy, not made dramatic.
- Show the machine it runs on and the model it runs; name model makers in words, never with their logos.
- Lean, not clipped: keep the words that give a line its life.
- No hype, no fear, no "AI will change everything", no emoji.

| We say                                | We don't                               |
| ------------------------------------- | -------------------------------------- |
| Runs on the laptop you already have.  | The most powerful AI ever built.       |
| 4.2 GB. Fits in 8 GB of memory.       | Insanely fast. Blazing quick.          |
| Your prompts never leave the machine. | They are watching everything you type. |
| Every open model, one hammer.         | The future of intelligence is here.    |

---

## The name

- **Malleus** is the project: capital M in running text. It is Latin for _hammer_ — say it once, in the
  about page or the README, and then leave it alone.
- **malleus** in the wordmark is always lowercase, always the drawn artwork, never typed.
- There is no second name, no `.app`, no `.ai`, no qualifier. The tagline does that work:
  **FORGED FOR LOCAL AI**, uppercase, letterspaced, always in English.
- Don't translate the tagline, don't rewrite it per piece, don't put a full stop after it.

---

## The logo

Everything in `logo/` is a variant of three things: the mark, the icon and the lockup.

| Asset              | File                                  | What it is                                                             |
| ------------------ | ------------------------------------- | ---------------------------------------------------------------------- |
| The mark           | `logo/svg/mark/mark.svg`              | the forge tile: rounded square, hammer, bolt, quantised blocks         |
| The icon           | `logo/svg/icon/icon.svg`              | the full-bleed app icon: the forge field, edge to edge, and the hammer |
| The lockup         | `logo/svg/lockup/logo-dark.svg`       | the mark beside the wordmark and the tagline                           |
| The stacked lockup | `logo/svg/lockup/logo-stack-dark.svg` | the same three parts centred on a square, the social and print form    |

### How the mark is built

- The tile is a rounded rectangle of **765 × 521**, its corners at **12.7%** of the height (66 units). The
  field is the forge gradient: a radial run from `#c42c7c` at the bottom-right corner to `#4635c1`, flat over
  the last tenth.
- The hammer comes down at the same diagonal as the field, its head hexagonal, its handle cut with a rounded
  end. A bolt sits in the air to its right: the speed that comes from the weight.
- Three quantised blocks take the blow: one thrown clear, two broken at the base and **cut by the tile's
  bottom edge**, so the tile reads as a crop of a larger scene rather than a container.
- The mark is landscape (1.47:1). Don't crop it, don't round it further, don't place it in a second frame.

### How the lockups are built

- The horizontal lockup is **1024 × 268**: mark 268 high, 62 of air, then the wordmark at 568 wide, with the
  tagline 36 under it. The type block is centred on the mark.
- The stacked lockup is the 1020 square of the master: mark 765 wide, the wordmark 51 under it, the tagline 49
  under that, the whole thing optically centred.
- The wordmark is set in the lowercase geometric sans of the masters, in pink `#c62c7b`. The tagline is
  uppercase, letterspaced 0.22em, in spark `#6a61db` on ink and `#4a40c0` on paper.
- **Never re-type the wordmark.** It is artwork. The fallback in `css/type.css` exists only for places that
  cannot take an image, and it is not a logo.

### Clear space and sizes

- Keep clear of the mark and of both lockups: **25% of their height** on every side, with nothing else inside
  it — no second line of type, no badge, no chip, no border.
- Smallest sizes: the icon **16 px**, the horizontal lockup **120 px wide**, the stacked lockup **96 px wide**,
  print 25 mm and 20 mm. Below the lockups' minimum, use the mark or the icon alone.
- Use `logo-dark-*` on ink and on photography dark enough to hold it, `logo-light-*` on paper and light
  grounds. `-bg` files carry their own field, for places that can't supply a background.

---

## Colour

Two grounds, four marks, one accent. Nothing else.

| Token            | Value     | Role                                                          |
| ---------------- | --------- | ------------------------------------------------------------- |
| `--brand-ink`    | `#080628` | the default ground, and the ink on paper                      |
| `--brand-paper`  | `#f7f5f2` | the light ground                                              |
| `--brand-blue`   | `#4635c1` | the quiet end of the forge field                              |
| `--brand-violet` | `#6c32ac` | the middle of the forge field                                 |
| `--brand-pink`   | `#c62c7b` | the strike: the wordmark, the accent, the figure that matters |
| `--brand-spark`  | `#6a61db` | the tagline and small labels **on ink**                       |

- **The forge field belongs to the mark and the app icon.** It is never a background for a piece, never a
  button, never a chart series, never type. A piece on colour uses ink or paper and lets the mark carry the
  gradient.
- **Pink is the accent.** One pink thing per piece: the figure, the chosen path, a tag, the wordmark. If the
  wordmark is in the piece, that is usually the pink thing.
- **Spark is for the tagline, labels and small print on ink**, never for headlines or long text.
- Contrast, measured: paper on ink 18.1:1, pink on paper 4.8:1, pink on ink 3.8:1 (logo sizes and above only),
  spark on ink 4.1:1 (labels 12 px and up), `--brand-spark-light` `#9a96ea` on ink 7.4:1 for anything longer.
- No third accent, no red (it means danger in interfaces), no gradient other than the field, no glow, no
  drop shadow on type.
- The ramps `--indigo-*`, `--magenta-*` and `--neutral-*` are for interface states, charts and hairlines. They
  are not new brand colours.

---

## Type

The wordmark and the tagline are drawn. Everything people read is set in the system's sans, so pages ship no
font files:

```css
font-family:
	ui-sans-serif,
	system-ui,
	-apple-system,
	'Segoe UI',
	Inter,
	Roboto,
	sans-serif;
```

| Role     | Size  | Notes                                                                        |
| -------- | ----- | ---------------------------------------------------------------------------- |
| Display  | 3.2u  | 700, line height 0.92, tracking -0.035em. One statement, two to three lines. |
| Headline | 2u    | 700, line height 0.98, tracking -0.02em.                                     |
| Figure   | 5u    | 700, tabular. One number that carries the piece, with its unit.              |
| Lede     | 0.84u | 400, line height 1.3; at most 17u wide (about 40 characters a line).         |
| Body     | 0.62u | 400, line height 1.4.                                                        |
| Label    | 0.54u | 500, uppercase, 0.12em tracking.                                             |
| Mono     | 0.58u | `--font-mono`, for commands, URLs, repo ids and figures in tables.           |
| Footer   | 0.58u | Who it is from, and the promise.                                             |

- Type that has to hold tightens its tracking before it shrinks: a lede at 1u sits at -0.015em and 1.25 line
  height, a headline down to -0.035em, mono at 0.6u and up at -0.02em.
- Figures are tabular everywhere: `font-variant-numeric: tabular-nums`.
- The name in running text is "Malleus"; the tagline, where it appears as text, is set in caps with 0.22em
  tracking and is never broken across lines.

---

## Layout and formats

One unit per piece: **u = the short side ÷ 24** (on formats wider than 2:1, the long side ÷ 48). The margin is
2u on every side plus the platform's safe area. Square formats have 6 columns, wide ones 12, gutter ½u.

| Format          | Size        | For                                                            | u     |
| --------------- | ----------- | -------------------------------------------------------------- | ----- |
| Square          | 1080 × 1080 | Instagram, LinkedIn, X                                         | 45    |
| Portrait 4:5    | 1080 × 1350 | Instagram, LinkedIn                                            | 45    |
| Story 9:16      | 1080 × 1920 | Stories, Shorts, TikTok; keep the top 220 and bottom 320 clear | 45    |
| Landscape 16:9  | 1600 × 900  | X, Bluesky, slides, video thumbnails                           | 37.5  |
| Link preview    | 1200 × 630  | Open Graph and GitHub's social preview                         | 26.25 |
| Cover           | 1920 × 640  | The repository and site headers (`logo/svg/cover/`)            | 26.7  |
| Poster A-series | 1240 × 1754 | Print at 150 dpi                                               | 51.7  |
| Billboard 3:1   | 2400 × 800  | Banners and screens at events                                  | 50    |
| App icon        | 1024 × 1024 | Stores and launchers, from `logo/svg/app/`                     | —     |

---

## Building blocks

- **Header**: the lockup on the left, the URL in mono on the right, at least 2u apart. If the row can't hold
  both, the URL goes beside the thing it points to, or into the footer.
- **Footer**: who it is from on the left, the promise on the right — "Runs on your machine" — in muted ink.
- **Chip**: a mono pill, outline for a use case, solid for a tag, pink once.
- **Figure**: one big number in pink with a mono label under it, and its unit always attached.
- **Command**: a terminal line in mono with a spark `$`, on the ground's inset fill, never wrapped.
- **Model card**: maker and purpose, the name, one sentence, the size in GB in pink, then the quantisation
  and the memory it needs in mono. A name never breaks; a repo id breaks only after its owner.
- **App icon in a piece**: the mark from `logo/svg/mark/mark.svg`, about 2.4u, with at least 1u clear around
  it. Never draw a second frame around it.
- **Motifs**: the tensor block (a cube of 3 × 3 quantised cells), the bolt, the anvil, an offcut — a sliver of
  a crushed block. Drawn in the ground's ink, one detail in pink. A motif under 4.5u of height is left out
  rather than drawn as a speck.
- **Product shot**: the real app, never a mock-up.

### Key visuals

| Key visual | Use it for                                     | Shape                                            |
| ---------- | ---------------------------------------------- | ------------------------------------------------ |
| Statement  | a launch line, a manifesto                     | display headline, lede, the mark large           |
| Product    | the app itself, link previews                  | headline beside the product shot, a caption chip |
| Roster     | several models of one kind                     | headline, chips, a row of model cards            |
| Bulletin   | what's new, release notes                      | headline and lede, a lead item and a side column |
| Numeral    | one figure that carries the point: size, speed | the figure huge in pink over a block motif       |

---

## Rules

- One pink thing per piece. If pink is the figure, it is not also the chip.
- Ink or paper as the ground; colour comes from the mark. No gradients outside the mark, no glows, no shadows.
- The logo is artwork: no redrawing, no stretching, no outlining, no recolouring, no effect filters, no
  rotation.
- Keep the margin: nothing touches the edge of a piece except a product shot that runs off it on purpose.
- Two runs of text on one line keep at least 2u between them, so they never read as one line.
- Real commands, real numbers, real sizes. Never invent a benchmark.
- No emoji, no stock photography, no mascots.
- When a piece runs out of room, tighten the tracking and the leading first, then move the split between text
  and motif, and only then cut padding. Don't shrink the type below the phone sizes in Type.

---

## Rebuilding the assets

```bash
npm install
npm run build
```

`brands/malleus/scripts/build-logos.mjs` traces the masters, composes every SVG, then renders the PNG and WebP
files. `logo/README.md` has the per-family sizes and the layout numbers. `npm run preview` serves the repository
on <http://localhost:8000> so this folder's `showcase/` can be opened with the real files.
