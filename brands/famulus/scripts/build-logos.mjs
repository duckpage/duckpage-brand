#!/usr/bin/env node
/**
 * Famulus brand — asset builder.
 *
 * The master in assets/source/ is the source of truth for the artwork:
 *
 *   famulus-logo-square.svg  1020.5 × 1020.5  the stacked lockup (mark + wordmark + tagline), as vectors
 *
 * Unlike Malleus, the master is already vector artwork, so nothing is traced: this script reads the SVG,
 * sorts its layers into the tile, the pliers glyph, the rest of the tile artwork, the wordmark and the
 * tagline, then composes every file in logo/svg/ from those layers and renders logo/png/ and logo/webp/
 * from the SVGs. Nothing is drawn by hand except the app icon's field and the layout maths.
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

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets/source/famulus-logo-square.svg');

/* ------------------------------------------------------------------------------------------------
 * Palette (see css/colors.css — these values must stay in step with it; the build checks the
 * master's colours against them and stops if they drift)
 * ---------------------------------------------------------------------------------------------- */

const C = {
	ink: '#080628',
	paper: '#f7f5f2',
	lime: '#cefd47', // the bright end of the field
	leaf: '#6fd070', // the middle of the field, and the tagline on ink
	green: '#00963c', // the deep end of the field, the wordmark, the tagline on paper
	white: '#ffffff',
};

/* ------------------------------------------------------------------------------------------------
 * Layout numbers
 * ---------------------------------------------------------------------------------------------- */

const FRAME = 1020; // the icon canvas
/* The horizontal lockup, on the same numbers as Malleus: mark 268 high, 62 of air, wordmark 568 wide.
 * The tagline keeps the place it has under the wordmark in the master, scaled with it. */
const LOCK = { h: 268, wordW: 568, gap: 62 };
/* The pliers on the full-bleed icon: their longer side at 740 of the 1020 frame, centred. */
const GLYPH_FIT = 740;
/* The full-bleed field: the master's run, its bright centre pulled into the top-right corner, so the
 * white jaws sit on the middle of the run and not on the lime. */
const FIELD_FULL = { cx: 0.9, cy: 0.1, r: 1.15 };

/* ------------------------------------------------------------------------------------------------
 * Small helpers
 * ---------------------------------------------------------------------------------------------- */

const round = (n, p = 2) => Math.round(n * 10 ** p) / 10 ** p;
const fmt = (n) => String(round(n));

/* ------------------------------------------------------------------------------------------------
 * Reading the master: a minimal XML reader and the class → style resolver Illustrator needs
 * ---------------------------------------------------------------------------------------------- */

function parseXml(src) {
	const root = { name: '#root', attrs: {}, children: [] };
	const stack = [root];
	const re =
		/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*"[^"]*")*)\s*(\/?)>|([^<]+)/g;
	for (const m of src.matchAll(re)) {
		const top = stack[stack.length - 1];
		if (m[2]) {
			if (top.name !== m[2]) throw new Error(`master: </${m[2]}> closes <${top.name}>`);
			stack.pop();
		} else if (m[3]) {
			const attrs = {};
			for (const a of m[4].matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g)) attrs[a[1]] = a[2];
			const node = { name: m[3], attrs, children: [] };
			top.children.push(node);
			if (!m[5]) stack.push(node);
		} else if (m[1] !== undefined || m[6] !== undefined) {
			top.children.push({ name: '#text', text: m[1] ?? m[6] });
		}
	}
	return root;
}

const elements = (node) => node.children.filter((c) => c.name !== '#text');

function find(node, test) {
	if (test(node)) return node;
	for (const c of node.children ?? []) {
		const hit = find(c, test);
		if (hit) return hit;
	}
	return null;
}

function leaves(node) {
	const kids = elements(node);
	return kids.length ? kids.flatMap(leaves) : [node];
}

function parseCss(css) {
	const rules = [];
	for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
		const classes = m[1].split(',').map((s) => s.trim().replace(/^\./, ''));
		const decls = {};
		for (const d of m[2].split(';')) {
			const [k, ...v] = d.split(':');
			if (k.trim()) decls[k.trim()] = v.join(':').trim();
		}
		rules.push({ classes, decls });
	}
	return rules;
}

/** The node's own computed presentation: its class rules, in source order. */
function styleOf(node, rules) {
	const classes = (node.attrs?.class ?? '').split(/\s+/).filter(Boolean);
	const out = {};
	for (const r of rules) if (r.classes.some((c) => classes.includes(c))) Object.assign(out, r.decls);
	return out;
}

const normHex = (v) => {
	if (!v || !v.startsWith('#')) return v;
	const h = v.toLowerCase();
	return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
};

const GEOMETRY = [
	'd',
	'points',
	'x',
	'y',
	'width',
	'height',
	'rx',
	'ry',
	'x1',
	'y1',
	'x2',
	'y2',
	'cx',
	'cy',
	'r',
	'transform',
];
const PAINT = ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'stroke-miterlimit', 'fill-rule'];

/**
 * Writes a layer back out with its styles inlined, its ids and classes dropped, clip paths removed
 * (the builder clips to the tile itself) and every colour passed through `paint`.
 */
function serialize(node, rules, paint) {
	const style = styleOf(node, rules);
	if (style.display === 'none') return '';
	const attrs = [];
	for (const k of GEOMETRY) if (node.attrs[k] !== undefined) attrs.push(`${k}="${node.attrs[k]}"`);
	for (const k of PAINT) {
		let v = style[k] ?? node.attrs[k];
		if (v === undefined) continue;
		if (k === 'fill' || k === 'stroke') v = v === 'none' ? 'none' : paint(normHex(v));
		if (k === 'stroke-width') v = v.replace(/px$/, '');
		attrs.push(`${k}="${v}"`);
	}
	const head = `<${node.name}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
	const kids = elements(node)
		.map((c) => serialize(c, rules, paint))
		.join('');
	return node.name === 'g' ? (kids ? `${head}>${kids}</g>` : '') : `${head}/>`;
}

/* ------------------------------------------------------------------------------------------------
 * Sorting the master into layers
 * ---------------------------------------------------------------------------------------------- */

async function readMaster() {
	const src = await fs.readFile(SRC, 'utf8');
	const doc = parseXml(src);
	const svg = find(doc, (n) => n.name === 'svg');
	const css = find(svg, (n) => n.name === 'style');
	const rules = parseCss(css.children.map((c) => c.text ?? '').join(''));
	const [, , vw, vh] = svg.attrs.viewBox.split(/\s+/).map(Number);

	const grad = find(svg, (n) => n.name === 'radialGradient');
	const stops = elements(grad).map((s) => [Number(s.attrs.offset), normHex(s.attrs['stop-color'])]);

	/* The visible artwork is the one group that is not hidden. */
	const layer = elements(svg).find((n) => n.name === 'g' && styleOf(n, rules).display !== 'none');
	const fillOf = (n) => normHex(styleOf(n, rules).fill ?? n.attrs.fill);

	let tile = null;
	const art = []; // every white layer, in drawing order: blocks, the thrown block, the spark, the pliers
	const glyph = []; // the pliers alone: the group drawn as filled paths
	let word = null;
	let tag = null;
	for (const n of elements(layer)) {
		if (n.name === 'rect' && /^url\(/.test(fillOf(n) ?? '')) {
			tile = Object.fromEntries(['x', 'y', 'width', 'height', 'rx'].map((k) => [k, Number(n.attrs[k])]));
			continue;
		}
		const inks = new Set(
			leaves(n).flatMap((l) => {
				const s = styleOf(l, rules);
				return [s.fill, s.stroke].map(normHex).filter((v) => v && v !== 'none');
			}),
		);
		if (inks.size === 1 && inks.has(C.green)) word = n;
		else if (inks.size === 1 && inks.has(C.leaf)) tag = n;
		else if ([...inks].every((v) => v === '#ffffff')) {
			art.push(n);
			if (n.attrs.id !== 'tokens' && leaves(n).every((l) => l.name === 'path' && !styleOf(l, rules).stroke))
				glyph.push(n);
		} else throw new Error(`master: a layer in colours the builder does not know: ${[...inks].join(', ')}`);
	}
	if (!tile || !word || !tag || !glyph.length) throw new Error('master: missing the tile, wordmark, tagline or pliers');

	/* The CSS and this script carry the palette; the master must agree with them. */
	const expected = [C.lime, C.leaf, C.green];
	if (stops.map(([, c]) => c).join() !== expected.join())
		throw new Error(`master: field stops ${stops.map(([, c]) => c).join()} ≠ ${expected.join()}`);

	return {
		size: { w: vw, h: vh },
		rules,
		tile: { x: tile.x, y: tile.y, w: tile.width, h: tile.height, r: tile.rx },
		field: { cx: Number(grad.attrs.cx), cy: Number(grad.attrs.cy), r: Number(grad.attrs.r), stops },
		art,
		glyph,
		word,
		tag,
	};
}

/** Tight box of some artwork in master units, measured by rendering it at 4× and trimming. */
async function measure(body, w, h) {
	const k = 4;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
	const { info } = await sharp(Buffer.from(svg))
		.trim({ background: '#00000000', threshold: 1 })
		.toBuffer({ resolveWithObject: true });
	return {
		x: round(-info.trimOffsetLeft / k, 1),
		y: round(-info.trimOffsetTop / k, 1),
		w: round(info.width / k, 1),
		h: round(info.height / k, 1),
	};
}

/* ------------------------------------------------------------------------------------------------
 * SVG composition
 * ---------------------------------------------------------------------------------------------- */

const M = {}; // the master's layers, filled by main()

const white = () => C.white;
const as = (fill) => () => fill;
const layers = (nodes, paint) => nodes.map((n) => serialize(n, M.rules, paint)).join('');

function svgDoc(w, h, body, defs = '', viewBox = `0 0 ${w} ${h}`) {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}">
${defs ? `<defs>\n${defs}\n</defs>\n` : ''}${body}
</svg>
`;
}

const stopsOf = (stops) => stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');

/** The tile's field: the master's own gradient, moved into the tile's frame. */
const FIELD_TILE = () =>
	`<radialGradient id="field" gradientUnits="userSpaceOnUse" cx="${fmt(M.field.cx - M.tile.x)}" cy="${fmt(M.field.cy - M.tile.y)}" r="${fmt(M.field.r)}">${stopsOf(M.field.stops)}</radialGradient>`;

/** The full-bleed field: the same run, its bright centre at the top right of the square. */
const FIELD_SQUARE = () =>
	`<radialGradient id="fieldFull" gradientUnits="userSpaceOnUse" cx="${fmt(FRAME * FIELD_FULL.cx)}" cy="${fmt(FRAME * FIELD_FULL.cy)}" r="${fmt(FRAME * FIELD_FULL.r)}">${stopsOf(M.field.stops)}</radialGradient>`;

const TILE_DEFS = () => `${FIELD_TILE()}
<clipPath id="tileClip"><rect width="${M.tile.w}" height="${M.tile.h}" rx="${M.tile.r}"/></clipPath>`;

/* The pliers, fitted and centred on the 1020 frame. */
function glyphGroup(fill, frame = FRAME) {
	const b = M.glyphBox;
	const s = (GLYPH_FIT / Math.max(b.w, b.h)) * (frame / FRAME);
	const x = (frame - b.w * s) / 2 - b.x * s;
	const y = (frame - b.h * s) / 2 - b.y * s;
	return `<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s * 1e4) / 1e4})">${layers(M.glyph, as(fill))}</g>`;
}

function svgGlyph(fill) {
	return svgDoc(FRAME, FRAME, glyphGroup(fill));
}

function svgGlyphOn(fill, ground) {
	return svgDoc(FRAME, FRAME, `<rect width="${FRAME}" height="${FRAME}" fill="${ground}"/>\n${glyphGroup(fill)}`);
}

/** The full-bleed app icon: the field edge to edge, the pliers in white. */
function svgIcon(size = FRAME) {
	return svgDoc(
		size,
		size,
		`<g transform="scale(${fmt((size / FRAME) * 1e4) / 1e4})">
	<rect width="${FRAME}" height="${FRAME}" fill="url(#fieldFull)"/>
	${glyphGroup(C.white)}
</g>`,
		FIELD_SQUARE(),
	);
}

/** The mark: the rounded tile, the pliers handing over a block, two more cut by the tile's edge. */
function markGroup(x = 0, y = 0, s = 1) {
	return `<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s * 1e4) / 1e4})">
	<g clip-path="url(#tileClip)">
		<rect width="${M.tile.w}" height="${M.tile.h}" fill="url(#field)"/>
		<g transform="translate(${-M.tile.x} ${-M.tile.y})">${layers(M.art, white)}</g>
	</g>
</g>`;
}

function svgMark() {
	return svgDoc(M.tile.w, M.tile.h, markGroup(), TILE_DEFS());
}

/** One-colour version of the mark's artwork, for stamps and themed icons. */
function svgMarkMono(fill = 'currentColor') {
	return svgDoc(
		M.tile.w,
		M.tile.h,
		`<g clip-path="url(#tileClip)"><g transform="translate(${-M.tile.x} ${-M.tile.y})">${layers(M.art, as(fill))}</g></g>`,
		`<clipPath id="tileClip"><rect width="${M.tile.w}" height="${M.tile.h}" rx="${M.tile.r}"/></clipPath>`,
	);
}

const wordLayer = () => layers([M.word], as(C.green));
const tagLayer = (fill) => layers([M.tag], as(fill));

/** The wordmark or the tagline alone, cropped to its ink. */
function svgType(body, box) {
	return svgDoc(fmt(box.w), fmt(box.h), `<g transform="translate(${-box.x} ${-box.y})">${body}</g>`);
}

/** The horizontal lockup: the mark, then the master's type block scaled to a 568-wide wordmark. */
let LOCKUP;
function computeLockup() {
	const hs = LOCK.h / M.tile.h;
	const markW = M.tile.w * hs;
	const s = LOCK.wordW / M.wordBox.w;
	const top = M.wordBox.y;
	const bottom = M.tagBox.y + M.tagBox.h;
	const blockH = (bottom - top) * s;
	const textX = markW + LOCK.gap;
	const right = Math.max(M.wordBox.x + M.wordBox.w, M.tagBox.x + M.tagBox.w);
	return {
		hs,
		s,
		textX,
		tx: textX - M.wordBox.x * s,
		ty: (LOCK.h - blockH) / 2 - top * s,
		w: textX + (right - M.wordBox.x) * s,
		h: LOCK.h,
	};
}

function lockupGroup(x = 0, y = 0, s = 1, tagFill = C.leaf) {
	return `<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s * 1e4) / 1e4})">
	${markGroup(0, 0, LOCKUP.hs)}
	<g transform="translate(${fmt(LOCKUP.tx)} ${fmt(LOCKUP.ty)}) scale(${fmt(LOCKUP.s * 1e4) / 1e4})">${wordLayer()}${tagLayer(tagFill)}</g>
</g>`;
}

function svgHorizontal(ground = null, tagFill = C.leaf, pad = 0) {
	const w = Math.ceil(LOCKUP.w) + pad * 2;
	const h = LOCKUP.h + pad * 2;
	const bg = ground ? `<rect width="${w}" height="${h}" fill="${ground}"/>` : '';
	return svgDoc(w, h, `${bg}${lockupGroup(pad, pad, 1, tagFill)}`, TILE_DEFS());
}

/** The stacked lockup: the master's own layout, untouched, on its 1020.5 canvas. */
function svgStack(ground = null, tagFill = C.leaf) {
	const { w, h } = M.size;
	const bg = ground ? `<rect width="${w}" height="${h}" fill="${ground}"/>` : '';
	return svgDoc(
		FRAME,
		FRAME,
		`${bg}${markGroup(M.tile.x, M.tile.y)}
${wordLayer()}${tagLayer(tagFill)}`,
		TILE_DEFS(),
		`0 0 ${w} ${h}`,
	);
}

/** A flat ground with the horizontal lockup centred in it. */
function svgLockupOn(w, h, ground, tagFill, scale) {
	const lw = LOCKUP.w * scale;
	const lh = LOCKUP.h * scale;
	const bg = ground === 'none' ? '' : `<rect width="${w}" height="${h}" fill="${ground}"/>`;
	return svgDoc(w, h, `${bg}\n${lockupGroup((w - lw) / 2, (h - lh) / 2, scale, tagFill)}`, TILE_DEFS());
}

/** The mark centred in a square ground, for avatars. */
function svgAvatar(side, ground, fill = 0.62) {
	const s = (side * fill) / M.tile.w;
	return svgDoc(
		side,
		side,
		`<rect width="${side}" height="${side}" fill="${ground}"/>
${markGroup((side - M.tile.w * s) / 2, (side - M.tile.h * s) / 2, s)}`,
		TILE_DEFS(),
	);
}

/* App icons ---------------------------------------------------------------------------------- */

/** Full-bleed square with the artwork pulled inside the platform's safe circle. */
function svgMaskable(size, inset = 0.8) {
	const k = size / FRAME;
	return svgDoc(
		size,
		size,
		`<g transform="scale(${fmt(k * 1e4) / 1e4})">
	<rect width="${FRAME}" height="${FRAME}" fill="url(#fieldFull)"/>
	<g transform="translate(${fmt((FRAME * (1 - inset)) / 2)} ${fmt((FRAME * (1 - inset)) / 2)}) scale(${inset})">${glyphGroup(C.white)}</g>
</g>`,
		FIELD_SQUARE(),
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
		<g transform="scale(${fmt((side / FRAME) * 1e4) / 1e4})">
			<rect width="${FRAME}" height="${FRAME}" fill="url(#fieldFull)"/>
			${glyphGroup(C.white)}
		</g>
	</g>
</g>`,
		`${FIELD_SQUARE()}
<clipPath id="appleTile"><rect width="${side}" height="${side}" rx="185.4"/></clipPath>`,
	);
}

/** The pliers on transparent, fitted into a box — Android foreground and monochrome. */
function svgGlyphFitted(size, fit, fill) {
	const b = M.glyphBox;
	const s = Math.min(fit / b.w, fit / b.h);
	const x = (size - b.w * s) / 2 - b.x * s;
	const y = (size - b.h * s) / 2 - b.y * s;
	return svgDoc(
		size,
		size,
		`<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s * 1e4) / 1e4})">${layers(M.glyph, as(fill))}</g>`,
	);
}

/** The mark fitted into a box and centred — wide tiles. */
function svgMarkFitted(w, h, fill) {
	const s = (h * fill) / M.tile.h;
	return svgDoc(w, h, markGroup((w - M.tile.w * s) / 2, (h - M.tile.h * s) / 2, s), TILE_DEFS());
}

function svgMarkOn(size, ground, fill) {
	const s = (size * fill) / M.tile.w;
	const bg = ground === 'none' ? '' : `<rect width="${size}" height="${size}" fill="${ground}"/>`;
	return svgDoc(
		size,
		size,
		`${bg}\n${markGroup((size - M.tile.w * s) / 2, (size - M.tile.h * s) / 2, s)}`,
		TILE_DEFS(),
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
	const base = sharp(Buffer.from(svg), { density: 72 * scale }).resize(w, h, { fit: 'fill' });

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
	console.log('→ reading assets/source/famulus-logo-square.svg …');
	Object.assign(M, await readMaster());
	const { w, h } = M.size;
	M.glyphBox = await measure(layers(M.glyph, white), w, h);
	M.wordBox = await measure(wordLayer(), w, h);
	M.tagBox = await measure(tagLayer(C.leaf), w, h);
	LOCKUP = computeLockup();
	console.log(
		`  tile ${M.tile.w}×${M.tile.h} · pliers ${M.glyphBox.w}×${M.glyphBox.h} · ` +
			`wordmark ${M.wordBox.w}×${M.wordBox.h} · tagline ${M.tagBox.w}×${M.tagBox.h} · ` +
			`lockup ${Math.ceil(LOCKUP.w)}×${LOCKUP.h}`,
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
	add('wordmark/wordmark', svgType(wordLayer(), M.wordBox));
	add('wordmark/tagline-dark', svgType(tagLayer(C.leaf), M.tagBox));
	add('wordmark/tagline-light', svgType(tagLayer(C.green), M.tagBox));

	/* Lockups */
	add('lockup/logo-dark', svgHorizontal(null, C.leaf));
	add('lockup/logo-light', svgHorizontal(null, C.green));
	add('lockup/logo-dark-bg', svgHorizontal(C.ink, C.leaf, 72));
	add('lockup/logo-light-bg', svgHorizontal(C.paper, C.green, 72));
	add('lockup/logo-stack-dark', svgStack(null, C.leaf));
	add('lockup/logo-stack-light', svgStack(null, C.green));
	add('lockup/logo-stack-dark-bg', svgStack(C.ink, C.leaf));
	add('lockup/logo-stack-light-bg', svgStack(C.paper, C.green));

	/* Covers */
	add('cover/cover-dark', svgLockupOn(1920, 640, C.ink, C.leaf, 1));
	add('cover/cover-light', svgLockupOn(1920, 640, C.paper, C.green, 1));

	/* App icons */
	add('app/web/favicon', svgIcon(512));
	add('app/web/pwa-512', svgIcon(512));
	add('app/web/pwa-maskable-512', svgMaskable(512));
	add('app/web/maskable-icon-512', svgMaskable(512));
	add('app/web/apple-touch-icon-180', svgIcon(180));

	add('app/apple/ios-1024', svgIcon(1024));
	add('app/apple/macos-1024', svgMacIcon(1024));
	add('app/apple/apple-touch-icon-180', svgIcon(180));

	add('app/android/android-play-512', svgIcon(512));
	add('app/android/android-adaptive-foreground-432', svgGlyphFitted(432, 238, C.white));
	add(
		'app/android/android-adaptive-background-432',
		svgDoc(
			432,
			432,
			`<g transform="scale(${fmt((432 / FRAME) * 1e4) / 1e4})"><rect width="${FRAME}" height="${FRAME}" fill="url(#fieldFull)"/></g>`,
			FIELD_SQUARE(),
		),
	);
	add('app/android/android-monochrome-432', svgGlyphFitted(432, 238, C.white));

	add('app/windows/windows-app-icon-256', svgMarkOn(256, 'none', 0.9375));
	add('app/windows/windows-tile-150', svgMarkOn(150, 'none', 0.86));
	add('app/windows/windows-tile-wide-310x150', svgMarkFitted(310, 150, 0.72));

	/* Social */
	add('social/x/x-avatar-400', svgAvatar(400, C.ink));
	add('social/x/x-header-1500x500', svgLockupOn(1500, 500, C.ink, C.leaf, (0.62 * 1500) / LOCKUP.w));
	add('social/linkedin/linkedin-avatar-400', svgAvatar(400, C.ink));
	add('social/linkedin/linkedin-cover-1584x396', svgLockupOn(1584, 396, C.ink, C.leaf, (0.6 * 1584) / LOCKUP.w));
	add('social/linkedin/linkedin-page-cover-1128x191', svgLockupOn(1128, 191, C.ink, C.leaf, (0.62 * 191) / LOCKUP.h));
	add('social/youtube/youtube-avatar-800', svgAvatar(800, C.ink));
	add('social/youtube/youtube-banner-2560x1440', svgLockupOn(2560, 1440, C.ink, C.leaf, (0.72 * 1546) / LOCKUP.w));

	for (const asset of assets) await write(asset.rel, asset.svg, asset);

	console.log(`✓ ${count.svg} svg · ${count.png} png · ${count.webp} webp — ${(bytes / 1024).toFixed(0)} KB of SVG`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
