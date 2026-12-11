# The Famulus brand

This is the brand book for **Famulus** — local AI agents, built for Malleus — one of the [Duckpage](../../BRAND.md)
brands. It covers the mark, the lockups, the colour, the type and the layout of everything the project makes: the
Web UI, the site, the README and the docs, posts and posters, release images, link previews, banners and swag. It
is written for agents first: read it, then use the files in this folder, never a redraw of them.

**The files are the source of truth.** Every asset here is generated from the vector master in `assets/source/` by
`scripts/build-logos.mjs`, so the SVG, the PNG, the WebP, the CSS tokens and this book all agree. Where this book
and the artwork disagree, the artwork wins.

| Path                      | What is there                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| `logo/svg/`               | the icon, the mark, the lockups, the covers, app icons and social profiles, as vector source |
| `logo/png/`, `logo/webp/` | the same files rendered, for tools that don't take SVG                                       |
| `css/`                    | the colours, the field, the type settings and the helpers                                    |
| `showcase/`               | one page with every asset, its sizes and its rules                                           |
| `assets/source/`          | the vector master everything is composed from                                                |
| `scripts/`                | the builder that regenerates `logo/` from the master                                         |

---

## What we stand for

Agents that work on your own machines. Famulus takes the work as it arrives — an email, a webhook, an Odoo event —
and hands it to an agent with a real workspace, while a person can watch every run. Malleus runs the model on your
hardware; Famulus puts it to work. Your data stays yours.

The pliers in the mark are the work: a tool that takes a piece from the forge and hands it on, held firmly, put
where it is needed. The block it holds is the same quantised block Malleus breaks down — Famulus doesn't make the
model, it serves it. The spark is the moment the work changes hands.

We say that by showing it. The real modules, the real commands, the run a person can open and read. Never "fully
autonomous", never "replaces your team".

### Voice

- Plain words, real commands, short sentences. A figure always carries its unit.
- Calm and dependable: an assistant that does the job and shows its work, not a genie.
- A person is always in the picture: who watches the run, who approves the reply.
- Name the systems it works with in words (email, Odoo, a webhook), never with their logos.
- No hype, no fear, no "AI employees", no emoji.

| We say                                       | We don't                             |
| -------------------------------------------- | ------------------------------------ |
| An email arrives; an agent drafts the reply. | Your new AI employee.                |
| Every run is there for a person to read.     | Fully autonomous. Set it and forget. |
| Runs on your machines, on your model.        | Powered by the smartest AI on Earth. |
| Your data stays yours.                       | Never worry about privacy again.     |

---

## The name

- **Famulus** is the project: capital F in running text. It is Latin for _servant_, the scholar's or the smith's
  assistant — say it once, in the about page or the README, and then leave it alone.
- **famulus** in the wordmark is always lowercase, always the drawn artwork, never typed.
- Package and module names (`@famulus/core`, `famulus-email`, `famulus-odoo`, `famulus-chat`) are code, set in
  mono; they are not brand names and take no logo.
- The tagline is **FORGED TO SERVE LOCAL AI**, uppercase, letterspaced, always in English. Don't translate it,
  don't rewrite it per piece, don't put a full stop after it.

---

## Famulus and Malleus

Famulus is built for Malleus, and the mark says so on purpose. This is the one place this book departs from the
house rule that brands never borrow from each other, and it does it within limits:

- **Shared on purpose**: the quantised block (the material both work on), the forge vocabulary of the tagline,
  and the letterforms of the wordmark, so the two names read as a pair.
- **Its own**: the tool (pliers, not a hammer), the field (greens, not indigo and magenta), the colours of the
  type, the icon.
- **Never**: the pliers on the forge field or the hammer on the green field, a lockup with both glyphs, the Malleus
  tagline under the Famulus wordmark or the reverse. When the two appear together, each is shown with its own
  lockup at the same scale, as the house book says.

---

## The logo

Everything in `logo/` is a variant of three things: the mark, the icon and the lockup.

| Asset              | File                                  | What it is                                                        |
| ------------------ | ------------------------------------- | ----------------------------------------------------------------- |
| The mark           | `logo/svg/mark/mark.svg`              | the tile: rounded rectangle, pliers, the block they hold, a spark |
| The icon           | `logo/svg/icon/icon.svg`              | the full-bleed app icon: the field, edge to edge, and the pliers  |
| The lockup         | `logo/svg/lockup/logo-dark.svg`       | the mark beside the wordmark and the tagline                      |
| The stacked lockup | `logo/svg/lockup/logo-stack-dark.svg` | the master itself: the three parts on a square, social and print  |

### How the mark is built

- The tile is a rounded rectangle of **764 × 523.4**, its corners at **73.5** (14% of the height). The field is a
  radial run from lime `#cefd47` through leaf `#6fd070` to green `#00963c`, centred behind the block the pliers
  hold, a circle of 667.8 — so the light falls on the hand-over and the far corner sits in deep green.
- The pliers open from the left, their handles curved, the pivot a ring with the field showing through. Their jaws
  hold one quantised block; four strokes around it make the spark.
- Two more blocks stand at the base and are **cut by the tile's bottom edge**, so the tile reads as a crop of a
  larger workshop rather than a container.
- The mark is landscape (1.46:1). Don't crop it, don't round it further, don't place it in a second frame.

### How the icon is built

- The icon is the pliers alone — as the Malleus icon is the hammer alone — white on the field, edge to edge.
- The pliers are centred on the 1020 square, their longer side at **740** (72.5% of the side). The block and the
  spark stay in the mark: at icon sizes they would turn into specks.
- The icon's field is the same run with its lime centre in the top-right corner (90%, 10%), a circle of 115% of
  the side, so the white jaws sit on the middle of the run, not on the lime.

### How the lockups are built

- The horizontal lockup is **1022 × 268**: mark 268 high, 62 of air, then the wordmark at 568 wide with the tagline
  under it, both scaled together from the master so the space between them is the master's. The type block is
  centred on the mark.
- The stacked lockup is the master, untouched: the 1020.5 square, the tile at (120.3, 111.5), the wordmark 48
  under it, the tagline 41 under that.
- The wordmark is set in green `#00963c` on every ground. The tagline is leaf `#6fd070` on ink and green
  `#00963c` on paper.
- **Never re-type the wordmark.** It is artwork. The fallback in `css/type.css` exists only for places that
  cannot take an image, and it is not a logo.

### Clear space and sizes

- Keep clear of the mark and of both lockups: **25% of their height** on every side, with nothing else inside it
  — no second line of type, no badge, no chip, no border.
- Smallest sizes: the icon **16 px**, the horizontal lockup **120 px wide**, the stacked lockup **96 px wide**,
  print 25 mm and 20 mm. Below the lockups' minimum, use the mark or the icon alone.
- Use `logo-dark-*` on ink and on photography dark enough to hold it, `logo-light-*` on paper and light grounds.
  `-bg` files carry their own field, for places that can't supply a background.

---

## Colour

Two grounds, three greens, one accent. Nothing else.

| Token               | Value     | Role                                                                      |
| ------------------- | --------- | ------------------------------------------------------------------------- |
| `--brand-ink`       | `#080628` | the default ground, and the ink on paper                                  |
| `--brand-paper`     | `#f7f5f2` | the light ground                                                          |
| `--brand-lime`      | `#cefd47` | the bright centre of the field                                            |
| `--brand-leaf`      | `#6fd070` | the middle of the field; the tagline and labels **on ink**                |
| `--brand-green`     | `#00963c` | the deep end of the field: the wordmark, the accent, the tagline on paper |
| `--brand-green-ink` | `#017c32` | running text and small labels **on paper**                                |

- **The field belongs to the mark and the app icon.** It is never a background for a piece, never a button,
  never a chart series, never type. A piece on colour uses ink or paper and lets the mark carry the gradient.
- **Green is the accent.** One green thing per piece: the figure, the chosen path, a tag, the wordmark. If the
  wordmark is in the piece, that is usually the green thing.
- **Leaf is for the tagline, labels and running text on ink**, never for headlines on paper: on paper it reads at
  1.8:1.
- **Lime is for the field only.** It is never type, never a line, never an accent: on paper it reads at 1.1:1.
- Contrast, measured: paper on ink 18.1:1, green on ink 5.1:1, leaf on ink 10.3:1, lime on ink 16.7:1, green on
  paper 3.6:1 (the wordmark, the tagline and type at 24 px and up only), green-ink on paper 4.9:1 for anything
  smaller.
- No second accent, no red (it means danger in interfaces), no gradient other than the field, no glow, no drop
  shadow on type.
- The ramps `--green-*` and `--neutral-*` are for interface states, charts and hairlines. They are not new brand
  colours.

---

## Type

The wordmark and the tagline are drawn. Everything people read is set in the system's sans, so pages ship no font
files — the same settings as every Duckpage brand, in `css/type.css`:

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
| Mono     | 0.58u | `--font-mono`, for commands, URLs, module names and event payloads.          |
| Footer   | 0.58u | Who it is from, and the promise.                                             |

- Type that has to hold tightens its tracking before it shrinks, as in the Malleus book.
- Figures are tabular everywhere: `font-variant-numeric: tabular-nums`.
- The name in running text is "Famulus"; the tagline, where it appears as text, is set in caps with 0.22em
  tracking and is never broken across lines.

---

## Layout and formats

One unit per piece: **u = the short side ÷ 24** (on formats wider than 2:1, the long side ÷ 48). The margin is 2u
on every side plus the platform's safe area. Square formats have 6 columns, wide ones 12, gutter ½u.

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
| App icon        | 1024 × 1024 | Stores, launchers and the Web UI, from `logo/svg/app/`         | —     |

---

## Building blocks

- **Header**: the lockup on the left, the URL in mono on the right, at least 2u apart. If the row can't hold both,
  the URL goes beside the thing it points to, or into the footer.
- **Footer**: who it is from on the left, the promise on the right — "Your data stays yours" — in muted ink.
- **Chip**: a mono pill, outline for a module (`email`, `odoo`, `chat`), solid for a tag, green once.
- **Figure**: one big number in green with a mono label under it, and its unit always attached.
- **Command**: a terminal line in mono with a leaf `$` on ink (green-ink on paper), on the ground's inset fill,
  never wrapped.
- **Run card**: what came in (the trigger, in mono), what the agent did, in one sentence, and who approved it.
  The status is a word, not a colour: _done_, _waiting_, _failed_.
- **App icon in a piece**: the mark from `logo/svg/mark/mark.svg`, about 2.4u, with at least 1u clear around it.
  Never draw a second frame around it.
- **Motifs**: the quantised block, the pliers' jaws, the spark — drawn in the ground's ink, one detail in green.
  A motif under 4.5u of height is left out rather than drawn as a speck.
- **Product shot**: the real Web UI, a real run, never a mock-up.

### Key visuals

| Key visual | Use it for                        | Shape                                                |
| ---------- | --------------------------------- | ---------------------------------------------------- |
| Statement  | a launch line, a manifesto        | display headline, lede, the mark large               |
| Product    | the Web UI itself, link previews  | headline beside the product shot, a caption chip     |
| Flow       | what happens to one piece of work | trigger → agent → person, three run cards in a row   |
| Modules    | what it connects to               | headline, one chip per module, the command to add it |
| Bulletin   | what's new, release notes         | headline and lede, a lead item and a side column     |

---

## Rules

- One green thing per piece. If green is the figure, it is not also the chip.
- Ink or paper as the ground; colour comes from the mark. No gradients outside the mark, no glows, no shadows.
- The logo is artwork: no redrawing, no stretching, no outlining, no recolouring, no effect filters, no rotation.
- Never the pliers with the hammer, never the green field with the forge field. Famulus and Malleus share a block,
  not a mark.
- Keep the margin: nothing touches the edge of a piece except a product shot that runs off it on purpose.
- Two runs of text on one line keep at least 2u between them, so they never read as one line.
- Real commands, real modules, real runs. Never invent a customer or a number.
- No emoji, no stock photography, no robots, no mascots.

---

## Rebuilding the assets

```bash
npm install
npm run build
```

`brands/famulus/scripts/build-logos.mjs` reads the master, composes every SVG, then renders the PNG and WebP
files. `logo/README.md` has the per-family sizes and the layout numbers. `npm run preview` serves the repository
on <http://localhost:8000> so this folder's `showcase/` can be opened with the real files.
