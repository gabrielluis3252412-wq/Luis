// Utilitarios basicos do motor de animacao
const path = require('path');
const { createCanvas, GlobalFonts, Path2D } = require('@napi-rs/canvas');

const ROOT = path.join(__dirname, '..');
const FS = path.join(ROOT, 'node_modules', '@fontsource');
GlobalFonts.registerFromPath(path.join(FS, 'montserrat/files/montserrat-latin-900-normal.woff2'), 'MontBlack');
GlobalFonts.registerFromPath(path.join(FS, 'montserrat/files/montserrat-latin-800-normal.woff2'), 'MontXB');
GlobalFonts.registerFromPath(path.join(FS, 'anton/files/anton-latin-400-normal.woff2'), 'Anton');

const W = 2560, H = 1440;
const D2R = Math.PI / 180;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const sstep = (a, b, v) => { const t = inv(a, b, v); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;
const outBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const outElastic = (t) => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1);

function hash(n) { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
function hash2(a, b) { return hash(a * 157.31 + b * 113.97); }
function noise1(x) { const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// interpolacao entre chaves: keys = [[t, valor], ...] (valor numero ou array)
function kf(keys, t, ease = easeInOut) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const u = ease(inv(t0, t1, t));
      if (Array.isArray(v0)) return v0.map((x, k) => lerp(x, v1[k], u));
      return lerp(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.abs(r), 0, Math.PI * 2); }
function starPath(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1; const a = rot + i * Math.PI / n; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}
function heartPath(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.4, x - s * 0.45, y - s * 1.1, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.45, y - s * 1.1, x + s * 1.1, y - s * 0.4, x, y + s * 0.35); ctx.closePath();
}
function lingrad(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function radgrad(ctx, x, y, r0, r1, stops, x1, y1) { const g = ctx.createRadialGradient(x, y, r0, x1 ?? x, y1 ?? y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

// cores
function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgba(h, a) { const [r, g, b] = hexToRgb(h); return `rgba(${r},${g},${b},${a})`; }
function shade(h, k) { // k<0 escurece, k>0 clareia
  const [r, g, b] = hexToRgb(h);
  const f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

// texturas geradas uma vez
const texCache = {};
function noiseTex(key, w, h, fn) {
  if (texCache[key]) return texCache[key];
  const c = createCanvas(w, h); const x = c.getContext('2d');
  fn(x, w, h); texCache[key] = c; return c;
}
function grainTex() {
  return noiseTex('grain', 512, 512, (x, w, h) => {
    const id = x.createImageData(w, h); const r = mulberry(7);
    for (let i = 0; i < w * h; i++) { const v = Math.floor(r() * 255); id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
  });
}

// camera: centro (x,y) no mundo e zoom z
function applyCam(ctx, cam, depth = 1) {
  const z = 1 + (cam.z - 1) * depth;
  const cx = lerp(W / 2, cam.x, depth), cy = lerp(H / 2, cam.y, depth);
  ctx.translate(W / 2 + (cam.sx || 0), H / 2 + (cam.sy || 0));
  if (cam.r) ctx.rotate(cam.r);
  ctx.scale(z, z);
  ctx.translate(-cx, -cy);
}
function layer(ctx, cam, depth, fn) { ctx.save(); applyCam(ctx, cam, depth); fn(); ctx.restore(); }

module.exports = {
  createCanvas, Path2D, W, H, D2R, clamp, lerp, inv, sstep, easeInOut, easeOut, easeIn, outBack, outElastic,
  hash, hash2, noise1, mulberry, kf, rr, ell, circ, starPath, heartPath, lingrad, radgrad, rgba, shade, hexToRgb,
  noiseTex, grainTex, applyCam, layer,
};
