// Everything painted at run time: the paper figures (pasted together from layers), the book's cover, and the paper and wood themselves.
import { COLS, LAYERS } from '../../data/layers.js';
import { ICONS } from '../../data/icons.js';

export const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let sheet = null;
export async function loadSheet() { const im = new Image(); im.src = 'assets/img/layers.png'; await im.decode(); const c = canvas(im.width, im.height); sheet = c.getContext('2d', { willReadFrequently: true }); sheet.drawImage(im, 0, 0); }

const paths = new Map();
const icon = (name) => { let p = paths.get(name); if (!p) { p = new Path2D(ICONS[name] || ''); paths.set(name, p); } return p; };
export function drawIcon(g, name, x, y, size, fill) { g.save(); g.translate(x, y); g.scale(size / 512, size / 512); g.fillStyle = fill; g.fill(icon(name)); g.restore(); }
export const iconSvg = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 512 512" aria-hidden="true"><path d="${ICONS[name] || ''}"/></svg>`;
export const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const shade = (c, k) => { const q = c[0] === '#' ? rgb(c) : c.match(/\d+/g).map(Number); return `rgb(${q.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))).join(',')})`; };

// ---------------------------------------------------------------- layers
const ink = (d, i) => Math.max(d[i], d[i + 1], d[i + 2]) <= 16;                  // the black outline. Some bodies are painted very dark, so this is strict
const lum = (r, g, b) => r * 0.3 + g * 0.59 + b * 0.11;
const cut = new Map();
// One layer, 32 x 32. With a color, its light and dark stay and everything else takes the color, so one body or haircut does for all of them.
function layer(l) {
  const [name, color] = Array.isArray(l) ? l : [l, ''], key = name + color; if (cut.has(key)) return cut.get(key);
  const at = LAYERS[name], im = sheet.getImageData((at % COLS) * 32, Math.floor(at / COLS) * 32, 32, 32), d = im.data;
  if (color) {
    const tone = rgb(color), seen = []; let sat = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 100) { const v = lum(d[i], d[i + 1], d[i + 2]); if (!ink(d, i)) { seen.push(v); sat += (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; } }
    seen.sort((a, b) => a - b); const mid = seen[Math.floor(seen.length * 0.7)] || 255, colorful = sat / (seen.length || 1) > 0.12;
    for (let i = 0; i < d.length; i += 4) {
      const v = lum(d[i], d[i + 1], d[i + 2]); if (d[i + 3] < 100 || ink(d, i)) continue;
      const s = (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255;
      if (v > mid * 2.4 || (colorful && s < 0.06)) continue;                    // eyes and cloth keep their own color
      const k = 0.3 + 0.7 * Math.min(1.35, v / mid); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, tone[j] * k + (k > 1 ? (k - 1) * 90 : 0));
    }
  }
  const c = canvas(32); c.getContext('2d').putImageData(im, 0, 0); cut.set(key, c); return c;
}
function scale2x(src, w, h) {                 // pixel art made smooth
  const out = new Uint32Array(w * h * 4), W = w * 2, at = (x, y) => src[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = src[y * w + x], a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1), o = (y * 2) * W + x * 2;
    out[o] = c === a && c !== d && a !== b ? a : p; out[o + 1] = a === b && a !== c && b !== d ? b : p; out[o + W] = d === c && d !== b && c !== a ? c : p; out[o + W + 1] = b === d && b !== a && d !== c ? d : p;
  }
  return out;
}
export const PAD = 16;
const done = new Map();
// A paper figure cut out of card. The whole 32 px square is kept, so a figure stays put when its clothes change.
// { c: picture, flat: the bare card behind it, foot: where the feet are (0-1 down the picture), box: what's drawn, in picture pixels }
// pale: the color has gone out of them. ink: cut out of black paper, though anything silver stays silver.
// stone: carved. night: cut out of the night sky, with only the eyes left as they were.
export function figure(layers, { stone = false, night = false, pale = false, ink: black = false } = {}) {
  const key = JSON.stringify(layers) + stone + night + pale + black; if (done.has(key)) return done.get(key);
  const c0 = canvas(32), g0 = c0.getContext('2d', { willReadFrequently: true }); for (const l of layers) g0.drawImage(layer(l), 0, 0);
  const im = g0.getImageData(0, 0, 32, 32), d = im.data; let x0 = 32, x1 = 0, y0 = 32, y1 = 0;
  for (let i = 0; i < 1024; i++) {
    const o = i * 4; if (d[o + 3] > 100) { const x = i % 32, y = i >> 5; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); d[o + 3] = 255; } else d[o + 3] = 0;
    if (night && d[o + 3]) { const v = lum(d[o], d[o + 1], d[o + 2]) / 255; if (!(d[o] > 110 && d[o] > d[o + 1] * 1.9)) { const k = v > 0.5 ? 1.55 : v > 0.2 ? 1.15 : 0.85; d[o] = 34 * k; d[o + 1] = 24 * k; d[o + 2] = 66 * k; } else { d[o] = 255; d[o + 1] = 150; d[o + 2] = 60; } }
    if (pale && d[o + 3]) { const v = lum(d[o], d[o + 1], d[o + 2]) / 255, red = layers.includes('own/mitten') && d[o] > 170 && d[o + 1] < 70, k = v < 0.07 ? 0.62 : 0.86 + v * 0.14; if (!red) { d[o] = 246 * k; d[o + 1] = 244 * k; d[o + 2] = 248 * k; } }
    if (black && d[o + 3]) { const v = lum(d[o], d[o + 1], d[o + 2]) / 255; if (black === 'flat') { d[o] = 24 + v * 20; d[o + 1] = 21 + v * 18; d[o + 2] = 38 + v * 30; } else if (d[o] > 150 && d[o + 1] < 60) { d[o] = 214; d[o + 1] = 208; d[o + 2] = 240; } else if (v < 0.72) { d[o] = 20 + v * 46; d[o + 1] = 18 + v * 42; d[o + 2] = 32 + v * 66; } }
    if (stone) { const v = lum(d[o], d[o + 1], d[o + 2]) / 255, k = 0.24 + v * 0.62; d[o] = 236 * k; d[o + 1] = 228 * k; d[o + 2] = 214 * k; }
  }
  if (x0 > x1) { x0 = y0 = 0; x1 = y1 = 32; }
  let px = new Uint32Array(d.buffer.slice(0)), n = 32; for (let k = 0; k < 3; k++) { px = scale2x(px, n, n); n *= 2; }
  const big = canvas(256); big.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer), 256, 256), 0, 0);
  if (night) { const q = big.getContext('2d'), r = seeded(5); q.globalCompositeOperation = 'source-atop'; const w = q.createRadialGradient(128, 90, 10, 128, 120, 170); w.addColorStop(0, 'rgba(110,70,170,.35)'); w.addColorStop(1, 'rgba(6,2,20,.55)'); q.fillStyle = w; q.fillRect(0, 96, 256, 160); for (let i = 0; i < 70; i++) { q.fillStyle = r() < 0.3 ? '#ffe3a0' : '#e6e2ff'; q.globalAlpha = 0.4 + r() * 0.6; q.beginPath(); q.arc(r() * 256, 96 + r() * 160, 0.6 + r() * 1.3, 0, 7); q.fill(); } q.globalAlpha = 1; }
  const S = 256 + PAD * 2, c = canvas(S), g = c.getContext('2d'), flat = canvas(S), f = flat.getContext('2d');
  for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; f.drawImage(big, PAD + Math.cos(t) * 10, PAD + Math.sin(t) * 10); }
  f.globalCompositeOperation = 'source-in'; f.fillStyle = stone ? '#d8d0bf' : black ? '#8f8aa6' : '#f7efdc'; f.fillRect(0, 0, S, S); g.drawImage(flat, 0, 0); g.drawImage(big, PAD, PAD);
  const out = { c, flat, S, box: [PAD + x0 * 8 - 11, PAD + y0 * 8 - 11, (x1 - x0) * 8 + 22, (y1 - y0) * 8 + 22] }; out.foot = (out.box[1] + out.box[3]) / S;
  if (done.size > 160) done.delete(done.keys().next().value); done.set(key, out); return out;
}
const urls = new Map();
export function figureUrl(layers, o) {
  const key = JSON.stringify(layers) + JSON.stringify(o || 0); if (urls.has(key)) return urls.get(key);
  const f = figure(layers, o), [x, y, w, h] = f.box, c = canvas(w, h); c.getContext('2d').drawImage(f.c, x, y, w, h, 0, 0, w, h);
  const u = c.toDataURL(); if (urls.size > 260) urls.delete(urls.keys().next().value); urls.set(key, u); return u;
}

// ---------------------------------------------------------------- the cover, with a gap where the name goes
export function cover(name = '', letters = 99, tall = 1) {
  const W = 1024, H = Math.round(W * 0.745 * tall), c = canvas(W, H), g = c.getContext('2d'), r = seeded(12);
  g.fillStyle = '#5d2320'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,4,2,.10)' : 'rgba(255,190,150,.05)'; g.beginPath(); g.ellipse(r() * W, r() * H, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.68); v.addColorStop(0, 'rgba(255,170,120,.12)'); v.addColorStop(1, 'rgba(20,2,0,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const gold = g.createLinearGradient(0, 0, W, H); ['#b98a34', '#f6dc92', '#c99a3f', '#ffeeb4', '#b98a34'].forEach((q, i) => gold.addColorStop(i / 4, q));
  g.shadowColor = 'rgba(15,2,0,.8)'; g.shadowOffsetY = -2; g.shadowBlur = 2; g.strokeStyle = gold; g.fillStyle = gold;
  g.lineWidth = 9; g.strokeRect(38, 38, W - 76, H - 76); g.lineWidth = 3; g.strokeRect(58, 58, W - 116, H - 116);
  for (const [x, y] of [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-19, -19, 38, 38); g.restore(); }
  sun(g, W / 2, H * 0.245, Math.min(74, H * 0.095));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '560 74px "Grenze Gotisch", serif'; g.fillText('The Ballad of', W / 2, H * 0.46);
  if (name) {
    let size = 168; g.font = `680 ${size}px "Grenze Gotisch", serif`; while (g.measureText(name).width > W - 190 && size > 54) { size -= 4; g.font = `680 ${size}px "Grenze Gotisch", serif`; }
    const w = g.measureText(name).width; g.textAlign = 'left'; g.fillText(name.slice(0, letters), W / 2 - w / 2, H * 0.64);
  } else { g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.2, H * 0.69); g.lineTo(W * 0.8, H * 0.69); g.stroke(); }
  g.beginPath(); g.moveTo(W * 0.36, H * 0.84); g.lineTo(W * 0.46, H * 0.84); g.moveTo(W * 0.54, H * 0.84); g.lineTo(W * 0.64, H * 0.84); g.lineWidth = 4; g.stroke(); g.save(); g.translate(W / 2, H * 0.84); g.rotate(Math.PI / 4); g.fillRect(-10, -10, 20, 20); g.restore();
  return c;
}
function sun(g, x, y, r) { g.save(); g.translate(x, y); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * Math.PI * 2); g.beginPath(); g.moveTo(-r * 0.12, -r * 0.66); g.lineTo(0, -r * (i % 2 ? 1.05 : 1.4)); g.lineTo(r * 0.12, -r * 0.66); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, r * 0.52, 0, 7); g.fill(); g.restore(); }

// ---------------------------------------------------------------- paper and wood
export function seeded(n) { let s = n >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let grainTile = null;
export function grain(g, w, h, a = 0.5) {
  if (!grainTile) {
    grainTile = canvas(256); const q = grainTile.getContext('2d'), im = q.createImageData(256, 256), r = seeded(9);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = r() * 16; }
    q.putImageData(im, 0, 0);
  }
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(grainTile, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
export function wood() {
  const c = canvas(1024), g = c.getContext('2d'), r = seeded(4); g.fillStyle = '#4a2d1c'; g.fillRect(0, 0, 1024, 1024);
  for (let p = 0; p < 6; p++) {
    const y = p * 171; g.fillStyle = ['#50311e', '#472a19', '#55351f', '#4b2d1b', '#432717', '#523220'][p]; g.fillRect(0, y, 1024, 168);
    for (let i = 0; i < 46; i++) { g.strokeStyle = r() < 0.6 ? 'rgba(20,8,2,.22)' : 'rgba(255,190,120,.07)'; g.lineWidth = 0.6 + r() * 2.4; const yy = y + r() * 168, amp = r() * 9; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, yy + Math.sin(x * 0.006 + i) * amp); g.stroke(); }
    for (let k = 0; k < 2; k++) { const kx = r() * 1024, ky = y + 30 + r() * 108; for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(20,8,2,${0.12 + 0.05 * (5 - q)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, q * 7, q * 3.4, 0, 0, 7); g.stroke(); } }
    g.fillStyle = 'rgba(10,4,0,.55)'; g.fillRect(0, y + 167, 1024, 4);
  }
  return c;
}
