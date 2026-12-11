# Master

The one file the whole brand is built from. It is kept here, untouched, exactly as it came out of Illustrator.

| File                      | Size            | What it is                                                         |
| ------------------------- | --------------- | ------------------------------------------------------------------ |
| `famulus-logo-square.svg` | 1020.5 × 1020.5 | the stacked lockup as vectors: the mark, the wordmark, the tagline |

Unlike the Malleus masters, this one is already vector artwork, with its type outlined, so nothing is traced.
`scripts/build-logos.mjs` reads it and sorts its layers by colour and shape:

- the rounded rectangle filled with the radial gradient is the **tile**, and the gradient is the **field**;
- the white groups are the **tile artwork**, in drawing order: the two blocks at the base (clipped to the tile),
  the block in the jaws, the spark, the pliers;
- of those, the group drawn only as filled paths is the **pliers**, the glyph of the app icon;
- the group in `#00963c` is the **wordmark**, the group in `#6fd070` the **tagline**.

The hidden layer with the ink square is ignored. The icon's field, the lockup maths and the platform layouts are
the only things the builder adds.

Replacing the master is fine: keep the same structure (one visible layer, the tile as a rect with a gradient fill,
the pliers as filled paths, the wordmark and the tagline in their own groups) and the same colours, run
`npm run build`, and check the result against `showcase/`. The build stops if it finds a layer in a colour it does
not know, or field colours that no longer match `css/colors.css`.

This file is not published to npm; it is here for the maintainers.
