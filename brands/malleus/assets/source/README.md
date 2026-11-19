# Masters

The three renders the whole repository is built from. They are kept here, untouched, so the vector
artwork can always be traced again from the same source.

| File                      | Size        | What it is                                                     |
| ------------------------- | ----------- | -------------------------------------------------------------- |
| `malleus-logo-icon.png`   | 1020 × 1020 | the app icon: forge field edge to edge, the hammer in white    |
| `malleus-logo-square.png` | 1020 × 1020 | the stacked lockup on ink: the mark, the wordmark, the tagline |
| `malleus-cover.png`       | 1920 × 640  | the cover: the horizontal lockup on ink                        |

`scripts/build-logos.mjs` traces the artwork out of them — the hammer glyph, the tile artwork (hammer,
bolt, quantised blocks), the wordmark and the tagline — and composes every file in `logo/` from those paths.
The fields, the tile and the layout numbers are the only things drawn by hand.

Replacing a master is fine: keep the same canvas and the same placement of the artwork, run `npm run build`,
and check the result against `showcase/`. The measurements the builder expects are listed in
[`logo/README.md`](../../logo/README.md) and at the top of the script.

These files are not published to npm; they are here for the maintainers.
