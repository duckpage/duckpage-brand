#!/usr/bin/env node
/**
 * Malleus brand — asset builder.
 *
 * The three master renders in assets/source/ are the source of truth for the artwork:
 *
 *   malleus-logo-icon.png    1020 × 1020  the full-bleed app icon (forge gradient + hammer)
 *   malleus-logo-square.png  1020 × 1020  the stacked lockup (mark + wordmark + tagline)
 *   malleus-cover.png        1920 × 640   the horizontal cover
 *
 * This script traces the artwork out of them into vector paths, then composes every
 * file in logo/svg/ from those paths and renders logo/png/ and logo/webp/ from the SVGs.
 * Nothing is drawn by hand except the colour fields, the tile and the layout maths.
 *
 *   npm install
 *   npm run build
 *
 * Requires Node 18+.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import potrace from 'potrace';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = {
	icon: path.join(ROOT, 'assets/source/malleus-logo-icon.png'),
	square: path.join(ROOT, 'assets/source/malleus-logo-square.png'),
	cover: path.join(ROOT, 'assets/source/malleus-cover.png'),
};

/* ------------------------------------------------------------------------------------------------
 * Palette (see css/colors.css — these values must stay in step with it)
 * ---------------------------------------------------------------------------------------------- */

const C = {
	ink: '#080628',
	paper: '#f7f5f2',
	blue: '#4635c1',
	violet: '#6c32ac',
	pink: '#c62c7b',
	spark: '#6a61db',
	sparkInk: '#4a40c0',
	white: '#ffffff',
};

/** The forge field: a radial run from magenta at the bottom-right corner to indigo. */
const FIELD = [
	[0, '#c42c7c'],
	[0.15, '#b62d83'],
	[0.3, '#a12e90'],
	[0.45, '#8d3099'],
	[0.6, '#7a31a4'],
	[0.75, '#6833af'],
	[0.9, '#5734b9'],
	[1, '#4635c1'],
];
const FIELD_RGB = FIELD.map(([offset, hex]) => [offset, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]);
const FORGE_STOPS = FIELD.map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`).join('');

/** The tile's field: the same run, stretched over the tile's box. */
const FORGE_TILE = `<radialGradient id="forge" cx="1" cy="1" r="0.93">${FORGE_STOPS}</radialGradient>`;

/** The full-bleed field: the same run, centred on the 1020 frame's bottom-right corner. */
const FORGE_FULL = `<radialGradient id="forgeFull" gradientUnits="userSpaceOnUse" cx="${1020}" cy="${1020}" r="850">${FORGE_STOPS}</radialGradient>`;

/* ------------------------------------------------------------------------------------------------
 * Geometry of the masters (measured in source pixels)
 * ---------------------------------------------------------------------------------------------- */

const FRAME = 1020; // the icon and stacked lockup canvases
const TILE = { x: 120, y: 111, w: 765, h: 521, r: 66 }; // the rounded mark inside the stacked lockup
const WORDMASK = { x: 0, y: 660, w: FRAME, h: 200 }; // region holding the wordmark
const TAGMASK = { x: 0, y: 860, w: FRAME, h: 100 }; // region holding the tagline
const STACK_TEXT = { wordY: 683, tagY: 877 }; // baselines of the stacked lockup

/* Layout of the horizontal lockup, measured on the cover: mark 268 high, wordmark 568 × 112,
 * tagline 564 wide, 62 of air between the mark and the type, 36 between the two lines. */
const LOCK = { h: 268, wordW: 568, tagW: 564, gap: 62, vgap: 36 };

/* The traces carry a pixel of anti-aliased margin around the ink; drop it when sizing. */
const PAD = { word: { x: 1, y: 1 }, tag: { x: 1, y: 2 } };

/* ------------------------------------------------------------------------------------------------
 * Small helpers
 * ---------------------------------------------------------------------------------------------- */

const round = (n, p = 2) => Math.round(n * 10 ** p) / 10 ** p;
const fmt = (n) => String(round(n));

/** The field's colour at a normalised distance from the bottom-right corner, clamped to 0..1. */
function forgeColor(t) {
	const u = Math.min(1, Math.max(0, t));
	let i = 1;
	while (i < FIELD_RGB.length - 1 && FIELD_RGB[i][0] < u) i++;
	const [o0, c0] = FIELD_RGB[i - 1];
	const [o1, c1] = FIELD_RGB[i];
	const k = o1 === o0 ? 0 : (u - o0) / (o1 - o0);
	return c0.map((c, j) => c + (c1[j] - c) * k);
}

async function readPixels(file) {
	const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	return { data, width: info.width, height: info.height };
}

/* ------------------------------------------------------------------------------------------------
 * Masks → paths
 * ---------------------------------------------------------------------------------------------- */

/**
 * Builds a 1-bit mask out of a region of an image, using the projection of each pixel onto the
 * line between the background and the foreground colour. That keeps anti-aliased edges at 50%.
 */
function buildMask(image, region, sample) {
	const { x, y, w, h } = region;
	const mask = Buffer.alloc(w * h);
	for (let j = 0; j < h; j++) {
		for (let i = 0; i < w; i++) {
			const p = ((y + j) * image.width + (x + i)) * 3;
			const alpha = sample(image.data[p], image.data[p + 1], image.data[p + 2], x + i, y + j);
			mask[j * w + i] = alpha > 0.5 ? 255 : 0;
		}
	}
	return { mask, w, h };
}

/** Alpha of a pixel between a flat background and a flat foreground. */
function projection(r, g, b, bg, fg) {
	const v = [fg[0] - bg[0], fg[1] - bg[1], fg[2] - bg[2]];
	const vv = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1;
	return [r - bg[0], g - bg[1], b - bg[2]].reduce((s, d, i) => s + d * v[i], 0) / vv;
}

/** White artwork on the forge field, where tOf gives the normalised distance from its centre. */
const onForge = (tOf) => (r, g, b, x, y) => projection(r, g, b, forgeColor(tOf(x, y)), [255, 255, 255]);

/** Flat artwork on a flat ground. */
const onFlat = (bg, fg) => (r, g, b) => projection(r, g, b, bg, fg);

async function traceMask({ mask, w, h }, name) {
	const png = await sharp(mask, { raw: { width: w, height: h, channels: 1 } })
		.png()
		.toBuffer();
	const svg = await new Promise((resolve, reject) => {
		potrace.trace(
			png,
			{
				threshold: 128,
				turdSize: 2,
				alphaMax: 1,
				optCurve: true,
				optTolerance: 0.15,
				color: 'black',
				background: 'transparent',
				blackOnWhite: false,
			},
			(err, out) => (err ? reject(err) : resolve(out)),
		);
	});
	const match = svg.match(/d="([^"]+)"/);
	if (!match) throw new Error(`potrace produced no path for ${name}`);
	return match[1];
}

/** Every command potrace emits is absolute and takes x,y pairs, so a flat pass is safe. */
function mapPath(d, fn) {
	const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi);
	const out = [];
	for (let i = 0; i < tokens.length; ) {
		if (/[A-Za-z]/.test(tokens[i])) {
			out.push(tokens[i++]);
			continue;
		}
		const [x, y] = fn(Number(tokens[i]), Number(tokens[i + 1]));
		out.push(fmt(x), fmt(y));
		i += 2;
	}
	return out.join(' ');
}

function bboxOf(d) {
	const nums = d.match(/-?(?:\d+\.?\d*|\.\d+)/g).map(Number);
	let x0 = Infinity;
	let y0 = Infinity;
	let x1 = -Infinity;
	let y1 = -Infinity;
	for (let i = 0; i < nums.length; i += 2) {
		x0 = Math.min(x0, nums[i]);
		x1 = Math.max(x1, nums[i]);
		y0 = Math.min(y0, nums[i + 1]);
		y1 = Math.max(y1, nums[i + 1]);
	}
	return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Moves a path so its tight box starts at 0,0. */
function normalize(d) {
	const box = bboxOf(d);
	return { d: mapPath(d, (x, y) => [x - box.x, y - box.y]), w: box.w, h: box.h };
}

/* ------------------------------------------------------------------------------------------------
 * Trace the four layers
 * ---------------------------------------------------------------------------------------------- */

async function traceArtwork() {
	const icon = await readPixels(SRC.icon);
	const square = await readPixels(SRC.square);

	const glyphRaw = await traceMask(
		buildMask(
			icon,
			{ x: 0, y: 0, w: FRAME, h: FRAME },
			onForge((x, y) => Math.hypot(FRAME - x, FRAME - y) / 850),
		),
		'glyph',
	);
	const artRaw = await traceMask(
		buildMask(
			square,
			{ x: TILE.x, y: TILE.y, w: TILE.w, h: TILE.h },
			onForge((x, y) => Math.hypot((TILE.x + TILE.w - x) / TILE.w, (TILE.y + TILE.h - y) / TILE.h) / 0.93),
		),
		'tile art',
	);
	const wordRaw = await traceMask(buildMask(square, WORDMASK, onFlat([8, 6, 40], [198, 44, 123])), 'wordmark');
	const tagRaw = await traceMask(buildMask(square, TAGMASK, onFlat([8, 6, 40], [106, 97, 219])), 'tagline');

	const glyphBox = bboxOf(glyphRaw);
	const word = normalize(mapPath(wordRaw, (x, y) => [x, y]));
	const tag = normalize(mapPath(tagRaw, (x, y) => [x, y]));

	return {
		glyph: { d: mapPath(glyphRaw, (x, y) => [x, y]), box: glyphBox },
		art: { d: mapPath(artRaw, (x, y) => [x, y]), w: TILE.w, h: TILE.h },
		word,
		tag,
	};
}

/* ------------------------------------------------------------------------------------------------
 * SVG composition
 * ---------------------------------------------------------------------------------------------- */

const A = {}; // filled by main()

function svgDoc(w, h, body, defs = '') {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
${defs ? `<defs>\n${defs}\n</defs>\n` : ''}${body}
</svg>
`;
}

const glyphPath = (fill) => `<path d="${A.glyph.d}" fill="${fill}" fill-rule="evenodd"/>`;

/** The glyph alone, optically untouched, on a transparent frame. */
function svgGlyph(fill, frame = FRAME) {
	return svgDoc(frame, frame, `<g transform="scale(${frame / FRAME})">${glyphPath(fill)}</g>`);
}

/** The glyph on a flat field. */
function svgGlyphOn(fill, ground, frame = FRAME) {
	return svgDoc(
		frame,
		frame,
		`<rect width="${frame}" height="${frame}" fill="${ground}"/>
<g transform="scale(${frame / FRAME})">${glyphPath(fill)}</g>`,
	);
}

/** The full-bleed app icon: forge field, white hammer. */
function svgIcon(size = FRAME) {
	return svgDoc(
		size,
		size,
		`<g transform="scale(${size / FRAME})">
	<rect width="${FRAME}" height="${FRAME}" fill="url(#forgeFull)"/>
	${glyphPath(C.white)}
</g>`,
		FORGE_FULL,
	);
}

/** Width / height of the mark at its natural size. */
const MARK = { w: TILE.w, h: TILE.h };

/** The mark: rounded forge tile, the hammer breaking the quantised blocks. */
function markGroup(x = 0, y = 0, s = 1) {
	return `<g transform="translate(${x} ${y}) scale(${s})">
	<g clip-path="url(#tileClip)">
		<rect width="${TILE.w}" height="${TILE.h}" fill="url(#forge)"/>
		<path d="${A.art.d}" fill="${C.white}" fill-rule="evenodd"/>
	</g>
</g>`;
}

const TILE_DEFS = `${FORGE_TILE}
<clipPath id="tileClip"><rect width="${TILE.w}" height="${TILE.h}" rx="${TILE.r}"/></clipPath>`;

function svgMark() {
	return svgDoc(TILE.w, TILE.h, markGroup(), TILE_DEFS);
}

/** One-colour version of the mark's artwork, for stamps and themed icons. */
function svgMarkMono(fill = 'currentColor') {
	return svgDoc(TILE.w, TILE.h, `<path d="${A.art.d}" fill="${fill}" fill-rule="evenodd"/>`);
}

/** The horizontal lockup, computed once the traced sizes are known. */
let LOCKUP;
let STACK;
function buildLayout() {
	LOCKUP = computeLockup();
	STACK = computeStack();
}

function computeLockup() {
	const hs = LOCK.h / TILE.h;
	const markW = TILE.w * hs;
	const wordInk = { w: A.word.w - PAD.word.x * 2, h: A.word.h - PAD.word.y * 2 };
	const tagInk = { w: A.tag.w - PAD.tag.x * 2, h: A.tag.h - PAD.tag.y * 2 };
	const wordS = LOCK.wordW / wordInk.w;
	const tagS = LOCK.tagW / tagInk.w;
	const wordW = wordInk.w * wordS;
	const wordH = wordInk.h * wordS;
	const tagW = tagInk.w * tagS;
	const tagH = tagInk.h * tagS;
	const blockH = wordH + LOCK.vgap + tagH;
	const textX = markW + LOCK.gap;
	return {
		hs,
		markW,
		textX,
		wordS,
		tagS,
		wordW,
		tagH,
		wordY: (LOCK.h - blockH) / 2,
		tagY: (LOCK.h - blockH) / 2 + wordH + LOCK.vgap,
		w: textX + Math.max(wordW, tagW),
		h: LOCK.h,
	};
}

function lockupGroup(x = 0, y = 0, s = 1, tagFill = C.spark) {
	return `<g transform="translate(${x} ${y}) scale(${s})">
	${markGroup(0, 0, LOCKUP.hs)}
	<g transform="translate(${LOCKUP.textX} 0)">
		<g transform="translate(${fmt(-PAD.word.x * LOCKUP.wordS)} ${fmt(LOCKUP.wordY - PAD.word.y * LOCKUP.wordS)}) scale(${fmt(LOCKUP.wordS)})">
			<path d="${A.word.d}" fill="${C.pink}" fill-rule="evenodd"/>
		</g>
		<g transform="translate(${fmt(-PAD.tag.x * LOCKUP.tagS)} ${fmt(LOCKUP.tagY - PAD.tag.y * LOCKUP.tagS)}) scale(${fmt(LOCKUP.tagS)})">
			<path d="${A.tag.d}" fill="${tagFill}" fill-rule="evenodd"/>
		</g>
	</g>
</g>`;
}

/** The stacked lockup, on the 1020 canvas of the master square. */
function computeStack() {
	return {
		tileX: (FRAME - TILE.w) / 2,
		wordX: (FRAME - A.word.w) / 2,
		tagX: (FRAME - A.tag.w) / 2,
		w: FRAME,
		h: FRAME,
	};
}

function stackGroup(tagFill = C.spark) {
	return `${markGroup(STACK.tileX, TILE.y)}
<g transform="translate(${fmt(STACK.wordX)} ${STACK_TEXT.wordY})"><path d="${A.word.d}" fill="${C.pink}" fill-rule="evenodd"/></g>
<g transform="translate(${fmt(STACK.tagX)} ${STACK_TEXT.tagY})"><path d="${A.tag.d}" fill="${tagFill}" fill-rule="evenodd"/></g>`;
}

function svgStack(ground = null, tagFill = C.spark) {
	const bg = ground ? `<rect width="${FRAME}" height="${FRAME}" fill="${ground}"/>` : '';
	return svgDoc(FRAME, FRAME, `${bg}${stackGroup(tagFill)}`, TILE_DEFS);
}

function svgHorizontal(ground = null, tagFill = C.spark, pad = 0) {
	const w = Math.ceil(LOCKUP.w) + pad * 2;
	const h = LOCKUP.h + pad * 2;
	const bg = ground ? `<rect width="${fmt(w)}" height="${fmt(h)}" fill="${ground}"/>` : '';
	return svgDoc(fmt(w), fmt(h), `${bg}${lockupGroup(pad, pad, 1, tagFill)}`, TILE_DEFS);
}

/** A flat ground with the horizontal lockup centred in it. */
function svgLockupOn(w, h, ground, tagFill, scale) {
	const lw = LOCKUP.w * scale;
	const lh = LOCKUP.h * scale;
	const bg = ground === 'none' ? '' : `<rect width="${w}" height="${h}" fill="${ground}"/>`;
	return svgDoc(
		w,
		h,
		`${bg}
${lockupGroup((w - lw) / 2, (h - lh) / 2, scale, tagFill)}`,
		TILE_DEFS,
	);
}

/** The mark centred in a square ground, for avatars. */
function svgAvatar(side, ground, fill = 0.62) {
	const s = (side * fill) / TILE.w;
	return svgDoc(
		side,
		side,
		`<rect width="${side}" height="${side}" fill="${ground}"/>
${markGroup((side - TILE.w * s) / 2, (side - TILE.h * s) / 2, s)}`,
		TILE_DEFS,
	);
}

/* App icons ---------------------------------------------------------------------------------- */

function svgFullBleed(size) {
	return svgIcon(size);
}

/** Full-bleed square with the artwork pulled inside the platform's safe circle. */
function svgMaskable(size, inset = 0.8) {
	const s = size * inset;
	const off = (size - s) / 2;
	return svgDoc(
		size,
		size,
		`<g transform="translate(${fmt(off)} ${fmt(off)}) scale(${fmt(s / FRAME)})">
	<rect width="${FRAME}" height="${FRAME}" fill="url(#forgeFull)"/>
	${glyphPath(C.white)}
</g>`,
		FORGE_FULL,
	);
}

function svgMacIcon(size = 1024) {
	const side = 824;
	const off = (size - side) / 2;
	return svgDoc(
		size,
		size,
		`<g transform="translate(${off} ${off})">
	<g clip-path="url(#appleTile)">
		<g transform="scale(${fmt(side / FRAME)})">
			<rect width="${FRAME}" height="${FRAME}" fill="url(#forgeFull)"/>
			${glyphPath(C.white)}
		</g>
	</g>
</g>`,
		`${FORGE_FULL}
<clipPath id="appleTile"><rect width="${side}" height="${side}" rx="185.4"/></clipPath>`,
	);
}

/** The glyph on transparent, fitted into a box — Android foreground, monochrome, favicons. */
function svgGlyphFitted(size, fit, fill) {
	const box = A.glyph.box;
	const s = Math.min(fit / box.w, fit / box.h);
	const x = (size - box.w * s) / 2 - box.x * s;
	const y = (size - box.h * s) / 2 - box.y * s;
	return svgDoc(size, size, `<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s)})">${glyphPath(fill)}</g>`);
}

/** The mark fitted into a box and centred — wide tiles, favicons on odd canvases. */
function svgMarkFitted(w, h, fill) {
	const s = (h * fill) / TILE.h;
	const mw = TILE.w * s;
	const mh = TILE.h * s;
	return svgDoc(
		w,
		h,
		`<g transform="translate(${fmt((w - mw) / 2)} ${fmt((h - mh) / 2)}) scale(${fmt(s)})">
	${markGroup(0, 0, 1)}
</g>`,
		TILE_DEFS,
	);
}

function svgMarkOn(size, ground, fill) {
	const s = (size * fill) / TILE.w;
	const bg = ground === 'none' ? '' : `<rect width="${size}" height="${size}" fill="${ground}"/>`;
	return svgDoc(
		size,
		size,
		`${bg}
${markGroup((size - TILE.w * s) / 2, (size - TILE.h * s) / 2, s)}`,
		TILE_DEFS,
	);
}

/* ------------------------------------------------------------------------------------------------
 * Output
 * ---------------------------------------------------------------------------------------------- */

const count = { svg: 0, png: 0, webp: 0 };
let bytes = 0;

async function write(rel, svg, opts = {}) {
	const scale = opts.scale ?? (['icon/', 'mark/', 'lockup/', 'wordmark/'].some((p) => rel.startsWith(p)) ? 2 : 1);
	const dims = svg.match(/^<svg[^>]*width="([\d.]+)"[^>]*height="([\d.]+)"/);
	if (!dims) throw new Error(`no size on ${rel}`);
	const width = Number(dims[1]);
	const height = Number(dims[2]);
	const svgFile = path.join(ROOT, 'logo/svg', `${rel}.svg`);
	await fs.mkdir(path.dirname(svgFile), { recursive: true });
	await fs.writeFile(svgFile, svg);
	count.svg++;
	bytes += Buffer.byteLength(svg);

	const w = Math.round(width * scale);
	const h = Math.round(height * scale);
	const base = sharp(Buffer.from(svg), { density: 72 }).resize(w, h, { fit: 'fill' });

	const pngFile = path.join(ROOT, 'logo/png', `${rel}.png`);
	await fs.mkdir(path.dirname(pngFile), { recursive: true });
	await base.clone().png({ compressionLevel: 9, palette: false }).toFile(pngFile);
	count.png++;

	const webpFile = path.join(ROOT, 'logo/webp', `${rel}.webp`);
	await fs.mkdir(path.dirname(webpFile), { recursive: true });
	await base.clone().webp({ lossless: true, effort: 6 }).toFile(webpFile);
	count.webp++;
}

/* ------------------------------------------------------------------------------------------------
 * Main
 * ---------------------------------------------------------------------------------------------- */

async function main() {
	console.log('→ tracing assets/source/ …');
	const traced = await traceArtwork();
	Object.assign(A, traced);
	buildLayout();
	console.log(
		`  glyph ${A.glyph.box.w.toFixed(0)}×${A.glyph.box.h.toFixed(0)} · ` +
			`wordmark ${A.word.w.toFixed(0)}×${A.word.h.toFixed(0)} · ` +
			`tagline ${A.tag.w.toFixed(0)}×${A.tag.h.toFixed(0)}`,
	);

	const assets = [];
	const add = (rel, svg, opts = {}) => assets.push({ rel, svg, ...opts });

	/* Icons */
	add('icon/icon', svgIcon());
	add('icon/icon-mono', svgGlyph('currentColor'));
	add('icon/icon-dark', svgGlyph(C.white));
	add('icon/icon-light', svgGlyph(C.ink));
	add('icon/icon-dark-bg', svgGlyphOn(C.white, C.ink));
	add('icon/icon-light-bg', svgGlyphOn(C.ink, C.paper));

	/* Mark */
	add('mark/mark', svgMark());
	add('mark/mark-mono', svgMarkMono());

	/* Wordmark and tagline */
	add(
		'wordmark/wordmark',
		svgDoc(Math.ceil(A.word.w), Math.ceil(A.word.h), `<path d="${A.word.d}" fill="${C.pink}" fill-rule="evenodd"/>`),
	);
	add(
		'wordmark/tagline-dark',
		svgDoc(Math.ceil(A.tag.w), Math.ceil(A.tag.h), `<path d="${A.tag.d}" fill="${C.spark}" fill-rule="evenodd"/>`),
	);
	add(
		'wordmark/tagline-light',
		svgDoc(Math.ceil(A.tag.w), Math.ceil(A.tag.h), `<path d="${A.tag.d}" fill="${C.sparkInk}" fill-rule="evenodd"/>`),
	);

	/* Lockups */
	const hW = Math.ceil(LOCKUP.w);
	const hH = LOCKUP.h;
	add('lockup/logo-dark', svgHorizontal(null, C.spark));
	add('lockup/logo-light', svgHorizontal(null, C.sparkInk));
	add('lockup/logo-dark-bg', svgHorizontal(C.ink, C.spark, 72));
	add('lockup/logo-light-bg', svgHorizontal(C.paper, C.sparkInk, 72));
	add('lockup/logo-stack-dark', svgStack(null, C.spark));
	add('lockup/logo-stack-light', svgStack(null, C.sparkInk));
	add('lockup/logo-stack-dark-bg', svgStack(C.ink, C.spark));
	add('lockup/logo-stack-light-bg', svgStack(C.paper, C.sparkInk));

	/* Covers */
	add('cover/cover-dark', svgLockupOn(1920, 640, C.ink, C.spark, 1));
	add('cover/cover-light', svgLockupOn(1920, 640, C.paper, C.sparkInk, 1));

	/* App icons */
	add('app/web/favicon', svgFullBleed(512));
	add('app/web/pwa-512', svgFullBleed(512));
	add('app/web/pwa-maskable-512', svgMaskable(512));
	add('app/web/maskable-icon-512', svgMaskable(512));
	add('app/web/apple-touch-icon-180', svgFullBleed(180));

	add('app/apple/ios-1024', svgFullBleed(1024));
	add('app/apple/macos-1024', svgMacIcon(1024));
	add('app/apple/apple-touch-icon-180', svgFullBleed(180));

	add('app/android/android-play-512', svgFullBleed(512));
	add('app/android/android-adaptive-foreground-432', svgGlyphFitted(432, 238, C.white));
	add(
		'app/android/android-adaptive-background-432',
		svgDoc(432, 432, `<rect width="432" height="432" fill="url(#forgeFull)"/>`, FORGE_FULL),
		{ width: 432, height: 432 },
	);
	add('app/android/android-monochrome-432', svgGlyphFitted(432, 238, C.white));

	add('app/windows/windows-app-icon-256', svgMarkOn(256, 'none', 0.9375));
	add('app/windows/windows-tile-150', svgMarkOn(150, 'none', 0.86));
	add('app/windows/windows-tile-wide-310x150', svgMarkFitted(310, 150, 0.72));

	/* Social */
	add('social/x/x-avatar-400', svgAvatar(400, C.ink));
	add('social/x/x-header-1500x500', svgLockupOn(1500, 500, C.ink, C.spark, (0.62 * 1500) / LOCKUP.w));
	add('social/linkedin/linkedin-avatar-400', svgAvatar(400, C.ink));
	add('social/linkedin/linkedin-cover-1584x396', svgLockupOn(1584, 396, C.ink, C.spark, (0.6 * 1584) / LOCKUP.w));
	add('social/linkedin/linkedin-page-cover-1128x191', svgLockupOn(1128, 191, C.ink, C.spark, (0.62 * 191) / LOCKUP.h));
	add('social/youtube/youtube-avatar-800', svgAvatar(800, C.ink));
	add('social/youtube/youtube-banner-2560x1440', svgLockupOn(2560, 1440, C.ink, C.spark, (0.72 * 1546) / LOCKUP.w));

	for (const asset of assets) await write(asset.rel, asset.svg, asset);

	console.log(`✓ ${count.svg} svg · ${count.png} png · ${count.webp} webp — ${(bytes / 1024).toFixed(0)} KB of SVG`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
