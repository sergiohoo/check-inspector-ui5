// Generates synthetic handwriting-like signatures as grayscale PNGs (400x200, white background).
// No dependencies; deterministic (seeded PRNG), so re-running reproduces the same files.
// Usage: node scripts/generate-signatures.mjs [outDir] [count]
import { deflateSync, crc32 } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 400;
const H = 200;
const outDir = process.argv[2] || "webapp/localService/mockdata/images";
const count = Number(process.argv[3]) || 8;

function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// Catmull-Rom spline through points, sampled densely.
function spline(pts, steps = 24) {
	const out = [];
	for (let i = 0; i < pts.length - 1; i++) {
		const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
		for (let s = 0; s < steps; s++) {
			const t = s / steps, t2 = t * t, t3 = t2 * t;
			const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
			out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
		}
	}
	out.push(pts[pts.length - 1]);
	return out;
}

// Stamp an anti-aliased disk (radius r) on the coverage buffer.
function stamp(buf, cx, cy, r) {
	const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(W - 1, Math.ceil(cx + r + 1));
	const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(H - 1, Math.ceil(cy + r + 1));
	for (let y = y0; y <= y1; y++) {
		for (let x = x0; x <= x1; x++) {
			const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
			const c = Math.max(0, Math.min(1, r + 0.5 - d));
			if (c > buf[y * W + x]) buf[y * W + x] = c;
		}
	}
}

function drawPath(buf, path, width) {
	for (let i = 0; i < path.length - 1; i++) {
		const [ax, ay] = path[i], [bx, by] = path[i + 1];
		const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.5));
		for (let k = 0; k <= n; k++) {
			const t = k / n;
			// Slight pressure variation along the stroke.
			const r = (width / 2) * (0.75 + 0.25 * Math.sin((i + t) * 0.07));
			stamp(buf, ax + (bx - ax) * t, ay + (by - ay) * t, r);
		}
	}
}

function makeSignature(seed) {
	const rnd = mulberry32(seed * 7919 + 13);
	const buf = new Float32Array(W * H);
	const cy = 95 + (rnd() - 0.5) * 20;
	// Main name stroke: left to right, alternating peaks and valleys with a few loops.
	const letters = 6 + Math.floor(rnd() * 4);
	const pts = [[34 + rnd() * 20, cy + 20]];
	let x = pts[0][0];
	const span = (340 - x) / letters;
	for (let i = 0; i < letters; i++) {
		const amp = 18 + rnd() * 48;
		x += span * (0.6 + rnd() * 0.8);
		pts.push([Math.min(x, 366), cy - amp * (i % 2 === 0 ? 1 : -0.45) + (rnd() - 0.5) * 10]);
		if (rnd() > 0.55) { // small loop
			const lx = Math.min(x + 6, 366), ly = pts[pts.length - 1][1];
			pts.push([lx + 8, ly - 12], [lx + 14, ly + 2], [lx + 4, ly + 8]);
		}
	}
	drawPath(buf, spline(pts), 2.6 + rnd() * 0.8);
	// Underline flourish.
	const uy = cy + 40 + rnd() * 18;
	const u = [[30 + rnd() * 30, uy + 6], [120 + rnd() * 40, uy - 4 - rnd() * 6], [240 + rnd() * 40, uy + 2 + rnd() * 6], [330 + rnd() * 40, uy - 8 - rnd() * 8]];
	drawPath(buf, spline(u), 2 + rnd() * 0.6);
	// Optional dot or cross stroke.
	if (rnd() > 0.4) {
		const sx = 120 + rnd() * 160, sy = cy - 50 - rnd() * 15;
		drawPath(buf, spline([[sx, sy + 8], [sx + 22, sy - 4], [sx + 46, sy + 2]]), 2);
	}
	return buf;
}

function png(buf) {
	const raw = Buffer.alloc((W + 1) * H);
	for (let y = 0; y < H; y++) {
		raw[y * (W + 1)] = 0; // filter: none
		for (let x = 0; x < W; x++) raw[y * (W + 1) + 1 + x] = Math.round(255 - buf[y * W + x] * 235); // dark ink, not pure black
	}
	const chunk = (type, data) => {
		const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
		const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
		const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0);
		return Buffer.concat([len, td, crc]);
	};
	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
	ihdr[8] = 8; ihdr[9] = 0; // 8-bit grayscale
	return Buffer.concat([
		Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
		chunk("IHDR", ihdr),
		chunk("IDAT", deflateSync(raw, { level: 9 })),
		chunk("IEND", Buffer.alloc(0))
	]);
}

mkdirSync(outDir, { recursive: true });
for (let i = 1; i <= count; i++) {
	const name = `signature-${String(i).padStart(2, "0")}.png`;
	const data = png(makeSignature(i));
	writeFileSync(join(outDir, name), data);
	console.log(`${name} ${data.length} bytes`);
}
