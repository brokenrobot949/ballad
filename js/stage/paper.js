// The pop-up scenery, drawn with code: a sky, a floor and three rows of cut paper for each page.
// paint(page) returns canvases: { sky, ground, far, mid, near }.
import { canvas, seeded, shade, grain, drawIcon } from './tex.js';
import { PAGES2, THINGS2, LOOK2 } from './paper2.js';
import { PAGES3, THINGS3, LOOK3 } from './paper3.js';
import { PAGES4, THINGS4, LOOK4 } from './paper4.js';
import { PAGES5, THINGS5, LOOK5 } from './paper5.js';
import { PAGES6, THINGS6, LOOK6 } from './paper6.js';
import { PAGES7, THINGS7, LOOK7 } from './paper7.js';
import { PAGES8, THINGS8, LOOK8 } from './paper8.js';
import { PAGES9, THINGS9, LOOK9 } from './paper9.js';
import { PAGES10, THINGS10, LOOK10 } from './paper10.js';

const W = 1024, H = 460, TAU = Math.PI * 2;
// ---------------------------------------------------------------- a sheet of paper you can cut shapes from
class Sheet {
  constructor(w, h, seed) { this.w = w; this.h = h; this.c = canvas(w, h); this.g = this.c.getContext('2d'); this.r = seeded(seed); }
  rnd(a, b) { return a + this.r() * (b - a); }
  pick(l) { return l[Math.floor(this.r() * l.length)]; }
  // cut a shape: a little shadow, a little gradient, a pale edge where the scissors went
  cut(path, fill, { edge = 2.5, dark = 0.14, light = 0.08, shadow = 7, edgeColor = 'rgba(255,250,232,.6)' } = {}) {
    const g = this.g;
    g.save(); g.beginPath(); path(g);
    if (shadow) { g.save(); g.shadowColor = 'rgba(20,12,4,.42)'; g.shadowBlur = shadow; g.shadowOffsetY = 3; g.fillStyle = fill; g.fill(); g.restore(); }
    g.fillStyle = fill; g.fill(); g.clip();
    const gr = g.createLinearGradient(0, 0, 0, this.h); gr.addColorStop(0, `rgba(255,255,255,${light})`); gr.addColorStop(1, `rgba(0,0,0,${dark})`);
    g.fillStyle = gr; g.fillRect(0, 0, this.w, this.h);
    g.restore();
    if (edge) { g.save(); g.lineJoin = 'round'; g.beginPath(); path(g); g.strokeStyle = edgeColor; g.lineWidth = edge; g.stroke(); g.restore(); }
  }
  dot(x, y, r, fill, o = { edge: 0, shadow: 0 }) { this.cut((g) => g.arc(x, y, r, 0, TAU), fill, o); }
  rect(x, y, w, h, fill, o) { this.cut((g) => g.rect(x, y, w, h), fill, o); }
  poly(pts, fill, o) { this.cut((g) => { pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }, fill, o); }
  line(pts, color, w) { const g = this.g; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); }
  // rolling ground along the bottom of a sheet
  hills(y, amp, step, fill, o) {
    const pts = []; for (let x = -step; x <= this.w + step; x += step) pts.push([x, y + this.rnd(-amp, amp)]);
    this.cut((g) => { g.moveTo(-20, this.h + 20); g.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2; g.bezierCurveTo(mx, ay, mx, by, bx, by); } g.lineTo(this.w + 20, this.h + 20); g.closePath(); }, fill, o);
  }
  peaks(y, amp, step, fill, o) {
    const pts = [[-20, this.h + 20], [-20, y]]; let up = this.r() < 0.5;
    for (let x = 0; x <= this.w + step; x += step * this.rnd(0.6, 1.3)) { pts.push([x, y + (up ? -amp : amp) * this.rnd(0.5, 1)]); up = !up; }
    pts.push([this.w + 20, this.h + 20]); this.poly(pts, fill, o); return pts;
  }
  // ---- things
  roundTree(x, y, s, leaf, trunk = '#7a5334') {
    this.cut((g) => { g.moveTo(x - 9 * s, y); g.quadraticCurveTo(x - 4 * s, y - 50 * s, x - 6 * s, y - 96 * s); g.lineTo(x + 6 * s, y - 96 * s); g.quadraticCurveTo(x + 4 * s, y - 50 * s, x + 11 * s, y); g.closePath(); }, trunk);
    this.dot(x, y - 132 * s, 60 * s, leaf, {});
    this.dot(x - 34 * s, y - 104 * s, 36 * s, shade(leaf, -0.1), {}); this.dot(x + 36 * s, y - 108 * s, 34 * s, shade(leaf, 0.1), {});
    this.dot(x - 8 * s, y - 140 * s, 36 * s, shade(leaf, 0.12), {});
    const g = this.g; g.save(); g.strokeStyle = shade(leaf, 0.35); g.globalAlpha = 0.7; g.lineWidth = 4 * s; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 9; a += 0.25) { const q = a * 3 * s; const px = x - 8 * s + Math.cos(a) * q, py = y - 140 * s + Math.sin(a) * q; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore();
  }
  pine(x, y, s, leaf, snow) {
    this.rect(x - 7 * s, y - 34 * s, 14 * s, 36 * s, '#54402f');
    for (let i = 0; i < 4; i++) {
      const yy = y - 24 * s - i * 48 * s, w = (74 - i * 14) * s, h = 82 * s;
      this.cut((g) => { g.moveTo(x, yy - h); g.lineTo(x + w * 0.55, yy - h * 0.42); g.lineTo(x + w * 0.44, yy - h * 0.4); g.lineTo(x + w, yy); g.quadraticCurveTo(x, yy + 15 * s, x - w, yy); g.lineTo(x - w * 0.44, yy - h * 0.4); g.lineTo(x - w * 0.55, yy - h * 0.42); g.closePath(); }, shade(leaf, i * 0.07 - 0.08));
      if (snow) this.cut((g) => { g.moveTo(x, yy - h); g.lineTo(x + w * 0.5, yy - h * 0.44); g.quadraticCurveTo(x + w * 0.2, yy - h * 0.62, x + 2, yy - h * 0.4); g.quadraticCurveTo(x - w * 0.24, yy - h * 0.62, x - w * 0.5, yy - h * 0.44); g.closePath(); }, '#f4f8fb', { edge: 0, shadow: 2, dark: 0.02 });
    }
  }
  deadTree(x, y, s, color, dir = 1) {
    const g = this.g; g.save(); g.translate(x, y); g.scale(s * dir, s);
    const limb = (pts, w) => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [c, k] of [['rgba(255,250,232,.45)', 5], [color, 0]]) { g.strokeStyle = c; g.lineWidth = w + k; g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(...pts.slice(2)); g.stroke(); } };
    limb([0, 0, 8, -60, -14, -110, 10, -170], 24); limb([4, -110, 30, -130, 50, -150, 84, -152], 11); limb([84, -152, 96, -156, 104, -170, 106, -186], 6); limb([50, -146, 60, -160, 62, -176, 58, -194], 6);
    limb([2, -140, -24, -160, -40, -176, -66, -176], 10); limb([-40, -172, -50, -184, -50, -200, -44, -214], 5); limb([10, -168, 14, -190, 4, -210, 14, -236], 9);
    g.restore();
  }
  shroom(x, y, s, cap, spots = '#fff4dc') {
    this.cut((g) => { g.moveTo(x - 15 * s, y); g.quadraticCurveTo(x - 7 * s, y - 40 * s, x - 13 * s, y - 80 * s); g.lineTo(x + 13 * s, y - 80 * s); g.quadraticCurveTo(x + 8 * s, y - 40 * s, x + 17 * s, y); g.closePath(); }, '#f3e6c8');
    this.cut((g) => { g.moveTo(x - 62 * s, y - 70 * s); g.bezierCurveTo(x - 60 * s, y - 150 * s, x + 60 * s, y - 150 * s, x + 62 * s, y - 70 * s); g.quadraticCurveTo(x, y - 54 * s, x - 62 * s, y - 70 * s); g.closePath(); }, cap);
    for (const [a, b, r] of [[-28, -96, 9], [4, -112, 12], [32, -92, 8], [-6, -82, 6], [46, -78, 5]]) this.dot(x + a * s, y + b * s, r * s, spots);
  }
  windows(x, y, w, h, cols, rows, on, off, p = 0.55) { const cw = w / cols, ch = h / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { this.g.fillStyle = this.r() < p ? on : off; this.g.fillRect(x + i * cw + cw * 0.22, y + j * ch + ch * 0.2, cw * 0.56, ch * 0.56); } }
  tower(x, y, w, h, stone, roof, lit) {
    this.rect(x - w / 2, y - h, w, h, stone);
    if (roof) this.poly([[x - w * 0.68, y - h + 4], [x, y - h - w * 1.25], [x + w * 0.68, y - h + 4]], roof);
    else for (let i = 0; i < 4; i++) this.rect(x - w * 0.6 + i * w * 0.34, y - h - w * 0.2, w * 0.2, w * 0.24, stone, { edge: 1.5, shadow: 0 });
    const g = this.g; g.fillStyle = lit || 'rgba(20,14,30,.55)'; g.beginPath(); g.roundRect(x - w * 0.12, y - h * 0.76, w * 0.24, w * 0.44, w * 0.12); g.fill();
    this.bricks(x - w / 2, y - h, w, h);
  }
  bricks(x, y, w, h, a = 0.13) { const g = this.g; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = `rgba(20,10,0,${a})`; g.lineWidth = 2; for (let j = 0, yy = y + 14; yy < y + h; yy += 16, j++) for (let xx = x + (j % 2) * 15; xx < x + w; xx += 30) if (this.r() < 0.45) g.strokeRect(xx, yy, 30, 16); g.restore(); }
  banner(x, y, w, h, color, sign) {
    this.line([[x, y + h * 1.8], [x, y - 10]], '#6b4a2c', 7); this.dot(x, y - 12, 7, '#e9c768');
    this.cut((g) => { g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.5, y + 10, x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w * 0.5, y + h * 0.78); g.lineTo(x, y + h); g.closePath(); }, color);
    if (sign) drawIcon(this.g, sign, x + w * 0.22, y + h * 0.18, w * 0.56, '#ffeec2');
  }
  stall(x, y, s, a, b) {
    this.rect(x - 78 * s, y - 62 * s, 156 * s, 62 * s, '#8a5a38'); for (let i = 0; i < 5; i++) this.line([[x - 78 * s + i * 39 * s, y - 60 * s], [x - 78 * s + i * 39 * s, y]], 'rgba(40,18,4,.3)', 2);
    this.rect(x - 74 * s, y - 160 * s, 9 * s, 100 * s, '#6d4426'); this.rect(x + 65 * s, y - 160 * s, 9 * s, 100 * s, '#6d4426');
    for (let i = 0; i < 6; i++) { const q = 30 * s, xx = x - 90 * s + i * q; this.cut((g) => { g.moveTo(xx + 6 * s, y - 196 * s); g.lineTo(xx + q - (i === 5 ? 6 * s : 0), y - 196 * s); g.lineTo(xx + q, y - 148 * s); g.arc(xx + q / 2, y - 148 * s, q / 2, 0, Math.PI); g.closePath(); }, i % 2 ? a : b, { edge: 1.6, shadow: 3 }); }
    for (let i = 0; i < 8; i++) this.dot(x + this.rnd(-64, 64) * s, y - this.rnd(66, 76) * s, this.rnd(7, 12) * s, this.pick(['#d9573f', '#e9b13d', '#7da34b', '#9a5fa8', '#e58f3c']), { edge: 1, shadow: 2 });
  }
  barrel(x, y, s) { this.cut((g) => { g.moveTo(x - 24 * s, y); g.quadraticCurveTo(x - 36 * s, y - 34 * s, x - 24 * s, y - 68 * s); g.lineTo(x + 24 * s, y - 68 * s); g.quadraticCurveTo(x + 36 * s, y - 34 * s, x + 24 * s, y); g.closePath(); }, '#9a6638'); this.line([[x - 29 * s, y - 16 * s], [x + 29 * s, y - 16 * s]], '#5b5a60', 6 * s); this.line([[x - 29 * s, y - 52 * s], [x + 29 * s, y - 52 * s]], '#5b5a60', 6 * s); }
  crate(x, y, s) { this.rect(x - 32 * s, y - 60 * s, 64 * s, 60 * s, '#b98548'); this.line([[x - 28 * s, y - 56 * s], [x + 28 * s, y - 4 * s]], 'rgba(70,36,10,.5)', 5 * s); this.g.strokeStyle = 'rgba(70,36,10,.5)'; this.g.lineWidth = 5 * s; this.g.strokeRect(x - 28 * s, y - 56 * s, 56 * s, 52 * s); }
  crystal(x, y, s, color, n = 5) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.36 + this.rnd(-0.08, 0.08), h = (120 - Math.abs(i - (n - 1) / 2) * 26) * s, w = 17 * s, dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx, t = (u, v) => [x + dx * h * v + px * w * u, y + dy * h * v + py * w * u]; this.poly([t(-0.7, 0), t(-1, 0.72), t(0, 1), t(1, 0.72), t(0.7, 0)], shade(color, (i % 2) * 0.18)); this.poly([t(0, 0), t(0, 1), t(1, 0.72), t(0.7, 0)], shade(color, 0.35), { edge: 0, shadow: 0 }); } }
  grass(x, y, s, color, n = 7) { for (let i = 0; i < n; i++) { const a = (i - n / 2) * 0.2 + this.rnd(-0.1, 0.1), h = this.rnd(28, 60) * s, xx = x + (i - n / 2) * 8 * s; this.cut((g) => { g.moveTo(xx - 4 * s, y); g.quadraticCurveTo(xx + Math.sin(a) * h * 0.4, y - h * 0.6, xx + Math.sin(a) * h, y - Math.cos(a) * h); g.quadraticCurveTo(xx + Math.sin(a) * h * 0.4 + 6 * s, y - h * 0.5, xx + 5 * s, y); g.closePath(); }, shade(color, this.rnd(-0.12, 0.16)), { edge: 1, shadow: 2 }); } }
  flower(x, y, s, petal, eye = '#f7d35a') { this.line([[x, y], [x + this.rnd(-4, 4) * s, y - 44 * s]], '#4e8a3e', 5 * s); for (let i = 0; i < 6; i++) this.dot(x + Math.cos(i / 6 * TAU) * 13 * s, y - 50 * s + Math.sin(i / 6 * TAU) * 13 * s, 10 * s, petal, { edge: 1.2, shadow: 2 }); this.dot(x, y - 50 * s, 9 * s, eye, { edge: 0, shadow: 2 }); }
  stone(x, y, s, color) { this.cut((g) => { g.moveTo(x - 26 * s, y); g.lineTo(x - 22 * s, y - 92 * s); g.quadraticCurveTo(x, y - 116 * s, x + 20 * s, y - 88 * s); g.lineTo(x + 28 * s, y); g.closePath(); }, color); }
  cloud(x, y, s, fill = '#fffdf4', a = 0.9) { this.g.save(); this.g.globalAlpha = a; this.cut((g) => { g.moveTo(x - 90 * s, y); g.arc(x - 56 * s, y - 16 * s, 28 * s, Math.PI * 0.9, Math.PI * 1.7); g.arc(x - 8 * s, y - 36 * s, 40 * s, Math.PI * 1.1, Math.PI * 1.85); g.arc(x + 50 * s, y - 18 * s, 28 * s, Math.PI * 1.35, Math.PI * 2.2); g.closePath(); }, fill, { shadow: 5, dark: 0.02 }); this.g.restore(); }
  flame(x, y, s, a = '#ff8a2a', b = '#ffd45e') { for (const [k, c] of [[1, a], [0.58, b]]) this.cut((g) => { g.moveTo(x, y); g.bezierCurveTo(x - 30 * s * k, y - 6 * s, x - 24 * s * k, y - 44 * s * k, x - 4 * s, y - 84 * s * k); g.bezierCurveTo(x + 2 * s, y - 56 * s * k, x + 30 * s * k, y - 46 * s * k, x + 22 * s * k, y - 14 * s * k); g.quadraticCurveTo(x + 14 * s * k, y, x, y); }, c, { edge: 0, shadow: k === 1 ? 14 : 0 }); }
}

// ---------------------------------------------------------------- helpers for these pages
function glow(s, x, y, r, c, over = true) { s.g.save(); if (!over) s.g.globalCompositeOperation = 'source-atop'; const g = s.g.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,200,120,0)'); s.g.fillStyle = g; s.g.fillRect(x - r, y - r, r * 2, r * 2); s.g.restore(); }
function candle(s, x, y, k = 1, h = 50) { glow(s, x, y - (h + 24) * k, 60 * k, 'rgba(255,205,110,.5)', false); s.cut((g) => { g.moveTo(x - 9 * k, y); g.lineTo(x - 9 * k, y - h * k); g.quadraticCurveTo(x, y - (h + 7) * k, x + 9 * k, y - (h - 4) * k); g.lineTo(x + 9 * k, y); g.closePath(); }, '#f2e4c2', { edge: 1.5, shadow: 3 }); s.flame(x, y - (h + 2) * k, 0.36 * k); }
function blocks(s, y0, y1, c, bw = 118, bh = 58) { for (let y = y0, j = 0; y < y1; y += bh, j++) for (let x = -(j % 2) * bw * 0.5 - 10; x < s.w; x += bw) { const q = s.rnd(-0.12, 0.1); s.cut((g) => g.roundRect(x + 2, y + 2, bw - 4, bh - 4, 6), shade(c, q), { edge: 1.2, edgeColor: 'rgba(255,250,232,.12)', shadow: 3, dark: 0.05, light: 0.02 }); } }
function web(s, x, y, r, a0, a1) { s.g.save(); s.g.strokeStyle = 'rgba(235,235,245,.38)'; s.g.lineWidth = 1.6; const n = 5; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; s.g.beginPath(); s.g.moveTo(x, y); s.g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); s.g.stroke(); } for (let q = 1; q < 6; q++) { s.g.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, k = r * q / 6 * (i % 2 ? 0.94 : 1); s.g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } s.g.stroke(); } s.g.restore(); }
function pillar(s, x, y, w, h, c) { s.rect(x - w / 2, y - h, w, h, c); for (let i = 1; i < 4; i++) s.line([[x - w / 2 + i * w / 4, y - h + 26], [x - w / 2 + i * w / 4, y - 24]], 'rgba(10,10,30,.22)', 4); s.rect(x - w * 0.68, y - 24, w * 1.36, 26, shade(c, 0.08)); s.rect(x - w * 0.68, y - h - 6, w * 1.36, 30, shade(c, 0.1)); }
function lantern(s, x, y, k) { s.line([[x, y - 60 * k], [x, y + 4 * k]], '#3a2a1c', 4 * k); glow(s, x, y + 28 * k, 90 * k, 'rgba(255,190,90,.55)', false); s.cut((g) => g.roundRect(x - 17 * k, y + 4 * k, 34 * k, 46 * k, 8 * k), '#ffd87a', { edge: 2 }); s.rect(x - 21 * k, y - 2 * k, 42 * k, 9 * k, '#4a3423'); s.rect(x - 21 * k, y + 46 * k, 42 * k, 9 * k, '#4a3423'); s.line([[x, y + 8 * k], [x, y + 46 * k]], '#4a3423', 3 * k); }
function mug(s, x, y, k = 1) { s.g.strokeStyle = '#d9c9a4'; s.g.lineWidth = 6 * k; s.g.beginPath(); s.g.arc(x + 15 * k, y - 16 * k, 9 * k, -1.4, 1.4); s.g.stroke(); s.rect(x - 14 * k, y - 32 * k, 28 * k, 32 * k, '#b98548', { edge: 1.4, shadow: 2 }); s.dot(x - 6 * k, y - 33 * k, 8 * k, '#fff6e0'); s.dot(x + 6 * k, y - 34 * k, 9 * k, '#fff6e0'); }

function wash(s, stops) { const g = s.g.createLinearGradient(0, 0, 0, s.h); for (const [a, c] of stops) g.addColorStop(a, c); s.g.fillStyle = g; s.g.fillRect(0, 0, s.w, s.h); }
function stars(s, n, low) { for (let i = 0; i < n; i++) s.dot(s.rnd(0, s.w), s.rnd(0, low), s.rnd(1, 2.8), s.pick(['#f4ecd0', '#dfe4ff', '#ffe9b8'])); }

// ---------------------------------------------------------------- the pages (Chapter Two's are in paper2.js, Three's in paper3.js, the Last Shore's in paper4.js, A Thousand Steps' in paper5.js, the Dragon's Stair's in paper6.js, Aldermark's in paper7.js, and Chapter Eight's in paper8.js)
export { glow, candle, blocks, web, lantern, wash, stars };
const P = {
  ...PAGES2, ...PAGES3, ...PAGES4, ...PAGES5, ...PAGES6, ...PAGES7, ...PAGES8, ...PAGES9, ...PAGES10,
  tavern: {
    sky(s) {
      for (let i = 0; i < 15; i++) s.rect(i * 70 - 6, -10, 70, 760, shade('#7a5230', s.rnd(-0.16, 0.06)), { edge: 1, edgeColor: 'rgba(255,230,180,.12)', shadow: 3 });
      s.rect(-10, 236, 1050, 30, '#54371f'); s.rect(-10, 560, 1050, 34, '#54371f');
      // a window: a hundred years on, and the sun is late
      s.cut((g) => { g.roundRect(120, 60, 214, 250, [107, 107, 6, 6]); }, '#3e2815'); s.cut((g) => { g.roundRect(136, 76, 182, 220, [91, 91, 4, 4]); }, '#1c2450', { edge: 0 }); s.dot(262, 140, 24, '#efe8d2'); s.dot(253, 134, 22, '#1c2450'); for (let i = 0; i < 15; i++) s.dot(s.rnd(150, 300), s.rnd(100, 280), s.rnd(1.2, 3), '#f4ecd0'); s.line([[227, 78], [227, 298]], '#3e2815', 9); s.line([[134, 196], [320, 196]], '#3e2815', 9);
      // shelves
      for (const y of [150, 236]) { s.rect(690, y, 250, 14, '#4a2f19'); for (let i = 0; i < 6; i++) { const x = 712 + i * 41; if (s.r() < 0.45) mug(s, x, y, 0.85); else s.cut((g) => { g.moveTo(x - 11, y); g.lineTo(x - 11, y - 30); g.quadraticCurveTo(x - 4, y - 38, x - 4, y - 54); g.lineTo(x + 4, y - 54); g.quadraticCurveTo(x + 4, y - 38, x + 11, y - 30); g.lineTo(x + 11, y); g.closePath(); }, s.pick(['#4d7d52', '#7a3b34', '#3f6483', '#a5823c']), { edge: 1.4, shadow: 2 }); } }
      s.rect(440, 72, 176, 118, '#c9973f'); s.rect(452, 84, 152, 94, '#33406b', { edge: 0 }); s.poly([[452, 178], [506, 108], [540, 146], [566, 120], [604, 178]], '#56628f', { edge: 1 }); s.dot(560, 108, 13, '#ffd977');
    },
    ground(s) { for (let i = 0; i < 9; i++) s.rect(-10, i * 82, 1050, 82, shade('#8a5d36', s.rnd(-0.14, 0.08)), { edge: 1, edgeColor: 'rgba(255,235,200,.1)', shadow: 2 }); for (let i = 0; i < 70; i++) { s.g.strokeStyle = 'rgba(40,18,4,.18)'; s.g.lineWidth = 1.5; const x = s.rnd(0, 1000), y = s.rnd(0, 720); s.g.beginPath(); s.g.moveTo(x, y); s.g.lineTo(x + s.rnd(30, 170), y + s.rnd(-3, 3)); s.g.stroke(); }
      const e = (rx, ry, c) => s.cut((g) => g.ellipse(512, 390, rx, ry, 0, 0, TAU), c, { edge: 2, shadow: 4 }); e(390, 232, '#6d2620'); e(356, 206, '#d9b468'); e(338, 194, '#8c352b'); e(230, 130, '#d9b468'); e(216, 120, '#39527e'); },
    far(s) {
      s.rect(330, 70, 364, 400, '#77706a'); s.bricks(330, 70, 364, 400, 0.3); s.rect(306, 128, 412, 34, '#5a3b20'); s.cut((g) => { g.moveTo(396, 470); g.lineTo(396, 286); g.quadraticCurveTo(512, 196, 628, 286); g.lineTo(628, 470); g.closePath(); }, '#1f1210');
      glow(s, 512, 410, 190, 'rgba(255,140,40,.75)', false); s.flame(470, 452, 1.4); s.flame(548, 452, 1.6); s.flame(512, 456, 2.1, '#ff9a33', '#ffe07a'); s.line([[430, 454], [598, 442]], '#5b3a1e', 20); s.line([[440, 440], [590, 456]], '#6d4726', 18);
      candle(s, 356, 128, 0.8); candle(s, 660, 128, 0.8, 34); s.dot(512, 108, 24, '#e9c768'); drawIcon(s.g, 'sun', 495, 91, 34, '#7a4a12');
    },
    mid(s) { for (const [x, k] of [[120, 1], [905, 1.05]]) { s.rect(x - 104 * k, 356, 208 * k, 20, '#9a6638'); s.rect(x - 82 * k, 374, 18, 88, '#6d4426'); s.rect(x + 64 * k, 374, 18, 88, '#6d4426'); mug(s, x - 52, 356); mug(s, x + 40, 356, 1.1); candle(s, x, 356, 0.8, 40); } s.barrel(262, 460, 1.15); s.barrel(782, 460, 1.05); s.barrel(720, 462, 0.75); },
    near(s) { for (const x of [34, 990]) { s.rect(x - 30, -20, 60, 490, '#5d3d22'); s.line([[x - 8, 0], [x - 8, 460]], 'rgba(20,8,0,.3)', 4); } s.poly([[64, 0], [170, 0], [64, 118]], '#54361d'); s.poly([[960, 0], [854, 0], [960, 118]], '#54361d'); lantern(s, 128, 92, 1); lantern(s, 896, 92, 1); },
  },
  tomb: {
    sky(s) {
      blocks(s, -6, 720, '#5c6484', 128, 66);
      // the story, carved over the coffin: somebody very large, holding up the sun
      s.cut((g) => { g.moveTo(262, 640); g.lineTo(262, 250); g.quadraticCurveTo(512, 10, 762, 250); g.lineTo(762, 640); g.closePath(); }, '#4d5474', { edge: 4 });
      s.g.save(); s.g.translate(512, 226); for (let i = 0; i < 20; i++) { s.g.save(); s.g.rotate(i / 20 * TAU); s.cut((g) => { g.moveTo(-9, -66); g.lineTo(0, i % 2 ? -116 : -150); g.lineTo(9, -66); g.closePath(); }, '#8b8fa4', { edge: 1, shadow: 3 }); s.g.restore(); } s.g.restore(); s.dot(512, 226, 56, '#9a9db0', { edge: 2, shadow: 5 }); s.g.strokeStyle = 'rgba(20,20,50,.5)'; s.g.lineWidth = 4; s.g.beginPath(); s.g.moveTo(490, 176); s.g.lineTo(516, 214); s.g.lineTo(502, 236); s.g.lineTo(530, 280); s.g.stroke();
      s.poly([[330, 640], [452, 408], [520, 520], [600, 386], [700, 640]], '#666d8c', { edge: 2 });
      // the way out, and no morning in it
      s.cut((g) => { g.moveTo(66, 640); g.lineTo(66, 330); g.quadraticCurveTo(140, 250, 214, 330); g.lineTo(214, 640); g.closePath(); }, '#363c59', { edge: 3 }); s.cut((g) => { g.moveTo(80, 640); g.lineTo(80, 338); g.quadraticCurveTo(140, 272, 200, 338); g.lineTo(200, 640); g.closePath(); }, '#141a3a', { edge: 0 }); for (let i = 0; i < 16; i++) s.dot(s.rnd(90, 190), s.rnd(312, 500), s.rnd(1.3, 3), '#dfe4ff'); for (let i = 0; i < 4; i++) s.rect(80 + i * 8, 604 - i * 30, 120 - i * 16, 36, shade('#4a5070', i * 0.05), { edge: 1 });
      web(s, 1004, 20, 170, Math.PI * 0.5, Math.PI); web(s, 20, 20, 130, 0, Math.PI * 0.5);
    },
    ground(s) {
      s.g.fillStyle = '#4e546e'; s.g.fillRect(0, 0, W, 720); for (let j = 0; j < 7; j++) for (let i = -1; i < 8; i++) s.cut((g) => g.roundRect(i * 150 + (j % 2) * 75 + 3, j * 106 + 3, 144, 100, 8), shade('#717995', s.rnd(-0.16, 0.08)), { edge: 1.4, edgeColor: 'rgba(255,250,232,.18)', shadow: 3 });
      s.cut((g) => { g.moveTo(330, -20); g.lineTo(694, -20); g.lineTo(740, 740); g.lineTo(284, 740); g.closePath(); }, '#7a2b34', { edge: 2 }); s.g.strokeStyle = '#c9a24c'; s.g.lineWidth = 8; s.g.beginPath(); s.g.moveTo(354, -20); s.g.lineTo(312, 740); s.g.moveTo(670, -20); s.g.lineTo(712, 740); s.g.stroke();
      for (let i = 0; i < 44; i++) { const x = s.rnd(60, 960), y = s.rnd(40, 700), a = s.rnd(0, 6); s.cut((g) => g.ellipse(x, y, 11, 6, a, 0, TAU), s.pick(['#d9a0a8', '#f0e2cf', '#c9808e']), { edge: 0.8, shadow: 2 }); }
    },
    far(s) { for (const x of [250, 780]) pillar(s, x, 466, 66, 380, '#6f7795'); for (const [x, c] of [[60, '#7d6a4a'], [958, '#6a5a80']]) { s.rect(x - 44, 372, 88, 92, '#5a6180'); s.cut((g) => { g.moveTo(x - 15, 372); g.bezierCurveTo(x - 50, 340, x - 34, 292, x - 14, 286); g.lineTo(x - 18, 270); g.lineTo(x + 18, 270); g.lineTo(x + 14, 286); g.bezierCurveTo(x + 34, 292, x + 50, 340, x + 15, 372); g.closePath(); }, c); } for (const x of [340, 372, 398, 640, 672, 700]) candle(s, x, 462, 0.95, s.rnd(26, 74)); },
    mid(s) {      // your coffin, with the lid off
      s.poly([[40, 462], [58, 352], [404, 352], [420, 462]], '#838bab'); s.rect(40, 336, 380, 24, '#959dbb'); for (let i = 0; i < 4; i++) { s.rect(74 + i * 84, 376, 62, 62, '#737b9b', { edge: 1.4, shadow: 2 }); drawIcon(s.g, 'sun', 84 + i * 84, 386, 42, 'rgba(230,226,240,.55)'); }
      s.poly([[430, 462], [398, 306], [424, 298], [458, 462]], '#a2a9c4'); s.rect(66, 322, 330, 17, '#8e2f3a', { edge: 1.4 }); for (const [x, k, h] of [[60, 0.9, 38], [92, 0.8, 24]]) candle(s, x, 336, k, h);
      for (const x of [900, 934, 970, 862]) candle(s, x, 462, 1.05, s.rnd(30, 88)); s.dot(826, 446, 22, '#b98548', { edge: 1.5 }); s.dot(812, 432, 9, '#c9453a', { edge: 1 }); s.dot(832, 428, 9, '#d9a13a', { edge: 1 });
    },
    near(s) { s.poly([[-20, 470], [-20, 150], [26, 112], [58, 158], [76, 470]], '#565d7c'); s.poly([[1044, 470], [1044, 60], [1000, 40], [962, 96], [950, 470]], '#565d7c'); s.bricks(-20, 150, 90, 320, 0.2); s.bricks(950, 90, 90, 380, 0.2); web(s, 950, 110, 110, Math.PI * 0.55, Math.PI * 1.02); for (const [x, h] of [[104, 60], [132, 34], [908, 30], [884, 64]]) candle(s, x, 460, 1.15, h); s.g.save(); s.g.restore(); s.flower(170, 460, 0.7, '#e9dccb'); s.flower(196, 462, 0.55, '#d9a0a8'); },
  },
  // ---- a hundred years ago: the sun coming apart over the top of the world
  mountain: {
    sky(s) {
      wash(s, [[0, '#120c26'], [0.45, '#3b1c46'], [0.75, '#8a3a3c'], [1, '#d9763a']]); stars(s, 60, 260);
      glow(s, 512, 250, 330, 'rgba(255,150,60,.6)'); s.g.save(); s.g.translate(512, 250); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = i % 3 ? 150 : 205; s.g.save(); s.g.rotate(a); s.cut((g) => { g.moveTo(-13, -92); g.lineTo(s.rnd(-6, 6), -r); g.lineTo(13, -92); g.closePath(); }, i % 2 ? '#f0a040' : '#d9682c', { edge: 1, shadow: 3 }); s.g.restore(); } s.g.restore();
      s.dot(512, 250, 92, '#ffcf62', { edge: 3, shadow: 12 }); s.poly([[512, 150], [534, 214], [500, 246], [548, 300], [520, 352], [600, 330], [612, 240], [580, 172]], '#1d1230', { edge: 1.5, shadow: 0 });
      for (const [x, y, k] of [[640, 170, 1], [676, 236, 0.7], [628, 330, 0.85], [700, 306, 0.5]]) s.poly([[x, y], [x + 34 * k, y - 16 * k], [x + 44 * k, y + 18 * k], [x + 12 * k, y + 30 * k]], '#ffb648', { edge: 2 });
      for (let i = 0; i < 7; i++) { const y = 40 + i * 64; s.cut((g) => { g.moveTo(-20, y); g.bezierCurveTo(200, y - 70, 300, y + 80, 420 - i * 22, y + 20); g.bezierCurveTo(300, y + 110, 180, y - 10, -20, y + 46); g.closePath(); }, shade('#1a1030', i * 0.02), { edge: 1, edgeColor: 'rgba(200,170,230,.25)', shadow: 6 }); s.cut((g) => { g.moveTo(1044, y); g.bezierCurveTo(860, y - 60, 780, y + 70, 690 + i * 14, y + 26); g.bezierCurveTo(800, y + 100, 880, y, 1044, y + 50); g.closePath(); }, shade('#1a1030', i * 0.02), { edge: 1, edgeColor: 'rgba(200,170,230,.25)', shadow: 6 }); }
    },
    ground(s) {
      s.g.fillStyle = '#5c5672'; s.g.fillRect(0, 0, W, 720); for (let i = 0; i < 60; i++) { const x = s.rnd(-20, 1040), y = s.rnd(-10, 730), r = s.rnd(40, 110); s.poly([[x - r, y], [x - r * 0.3, y - r * 0.4], [x + r * 0.7, y - r * 0.3], [x + r, y + r * 0.2], [x, y + r * 0.42]], shade('#6e6786', s.rnd(-0.2, 0.12)), { edge: 1.2, edgeColor: 'rgba(255,250,240,.16)', shadow: 3 }); }
      for (let i = 0; i < 16; i++) { const x = s.rnd(0, 1000), y = s.rnd(0, 700); s.cut((g) => g.ellipse(x, y, s.rnd(40, 110), s.rnd(14, 34), 0, 0, TAU), '#e9e6f2', { edge: 0, shadow: 2, dark: 0.03 }); } for (const x0 of [300, 640, 820]) { const p = [[x0, 0]]; for (let y = 60; y <= 720; y += 60) p.push([p[p.length - 1][0] + s.rnd(-46, 46), y]); s.line(p, '#241a38', 7); s.line(p, 'rgba(255,150,60,.55)', 2); }
    },
    far(s) { s.peaks(240, 96, 150, '#4a3f62'); const g = s.g; for (const [x, y] of [[96, 162], [402, 158], [716, 150], [946, 176]]) s.poly([[x - 40, y + 52], [x, y - 12], [x + 44, y + 56], [x + 18, y + 42], [x - 2, y + 60], [x - 20, y + 40]], '#efeaf6', { edge: 0, shadow: 2 }); void g; },
    mid(s) { s.peaks(352, 48, 120, '#372f4e'); for (const [x, k] of [[140, 1.1], [872, 1.25]]) s.stone(x, 462, k, '#6a6183'); s.banner(250, 268, 66, 84, '#b8443a', 'sun'); },
    near(s) { s.poly([[-20, 470], [-20, 236], [58, 200], [126, 306], [186, 340], [232, 470]], '#2b2440'); s.poly([[1044, 470], [1044, 190], [958, 236], [914, 330], [850, 372], [812, 470]], '#2b2440'); for (const [x, y] of [[58, 212], [956, 250]]) s.cut((g) => g.ellipse(x, y, 34, 11, 0.2, 0, TAU), '#efeaf6', { edge: 0, shadow: 2 }); },
  },
  // ---- the page somebody cut out
  torn: {
    sky(s) { s.g.fillStyle = '#efe3c6'; s.g.fillRect(0, 0, W, 720); for (let i = 0; i < 9; i++) s.line([[170, 150 + i * 46], [s.rnd(720, 860), 150 + i * 46]], 'rgba(120,90,50,.07)', 14); },
    ground(s) {
      s.g.fillStyle = '#e6d6b2'; s.g.fillRect(0, 0, W, 720); for (const [r, w, a] of [[118, 9, 0.16], [112, 3, 0.2]]) { s.g.strokeStyle = `rgba(110,62,20,${a})`; s.g.lineWidth = w; s.g.beginPath(); s.g.ellipse(716, 500, r, r * 0.78, 0.1, 0.4, TAU + 0.1); s.g.stroke(); }          // somebody's cup
      s.g.save(); s.g.globalAlpha = 0.09; s.g.fillStyle = '#5a3416'; s.g.font = 'italic 500 58px Alegreya, serif'; s.g.textAlign = 'left'; for (const [t, x, y] of [['and then', 120, 330], ['and said', 250, 430], ['the door', 96, 560]]) s.g.fillText(t, x, y); s.g.restore();          // what the pen pressed through
      s.rect(-10, -10, 1050, 186, '#fbf2dc', { edge: 0, shadow: 26 }); s.line([[0, 176], [1024, 176]], '#fffdf4', 4); for (let i = 0; i < 30; i++) s.line([[34 + i * 34, 0], [34 + i * 34, 9]], 'rgba(90,50,20,.5)', 4);
      for (const [x, w, y] of [[96, 60, 60], [176, 34, 60], [232, 88, 60], [342, 26, 60], [390, 70, 60], [482, 52, 60], [560, 94, 60], [676, 40, 60], [738, 66, 60], [828, 82, 60], [96, 44, 116], [162, 92, 116], [276, 30, 116], [328, 74, 116], [424, 96, 116], [542, 38, 116], [602, 64, 116], [688, 86, 116], [796, 48, 116], [866, 58, 116]]) { const p = []; for (let q = 0; q <= w; q += 9) p.push([x + q, y + Math.sin(q * 0.9) * 7]); s.line(p, 'rgba(60,34,16,.62)', 4); }
      for (const [x, w] of [[96, 70], [188, 40], [250, 96], [368, 58], [448, 30], [500, 88], [610, 46], [676, 72], [770, 34], [826, 90]]) s.line([[x, 176], [x + w * 0.22, 163], [x + w * 0.45, 175], [x + w * 0.7, 161], [x + w, 176]], 'rgba(60,34,16,.62)', 4);          // the tops of the letters it was cut through
    },
    far() {}, mid() {}, near() {},
  },
  square: town(false), dawn: town(true),
  // ---- the hollow halfway up, out of the wind
  camp: {
    sky(s) { wash(s, [[0, '#0c1230'], [0.6, '#1c2a55'], [1, '#2f4a72']]); stars(s, 130, 520); s.hills(500, 30, 200, '#16213f', { edge: 2 }); s.hills(570, 24, 160, '#121a33', { edge: 2 }); },
    ground(s) { s.g.fillStyle = '#3f5a43'; s.g.fillRect(0, 0, W, 720); for (let i = 0; i < 50; i++) s.cut((g) => g.ellipse(s.rnd(0, 1024), s.rnd(0, 720), s.rnd(40, 120), s.rnd(18, 44), 0, 0, TAU), shade('#4b6a4c', s.rnd(-0.16, 0.12)), { edge: 0, shadow: 2 }); s.cut((g) => { g.moveTo(420, 740); g.bezierCurveTo(380, 560, 600, 520, 560, 330); g.bezierCurveTo(540, 200, 700, 130, 690, -20); g.lineTo(790, -20); g.bezierCurveTo(780, 170, 640, 230, 670, 360); g.bezierCurveTo(710, 540, 560, 600, 590, 740); g.closePath(); }, '#8a7454', { edge: 2, shadow: 4 }); for (let i = 0; i < 26; i++) s.grass(s.rnd(20, 1000), s.rnd(40, 700), s.rnd(0.5, 0.9), '#5c8055', 5); s.cut((g) => g.ellipse(470, 372, 150, 84, 0, 0, TAU), '#5a4a38', { edge: 1.5, shadow: 3 }); },
    far(s) { s.hills(352, 24, 180, '#1d3440'); for (let i = 0; i < 11; i++) s.pine(40 + i * 96 + s.rnd(-18, 18), 440, s.rnd(0.9, 1.35), shade('#28483f', s.rnd(-0.2, 0.1))); },
    mid(s) { s.hills(430, 12, 150, '#33503f'); for (const [x, k] of [[90, 1], [150, 0.6], [930, 1.15], [860, 0.7]]) s.stone(x, 462, k, '#76808a'); s.grass(230, 460, 1, '#5c8055'); s.grass(780, 460, 1.1, '#5c8055'); },
    near(s) { s.pine(24, 466, 1.75, '#203c34'); s.pine(1006, 466, 1.85, '#1d3730'); s.grass(130, 462, 1.2, '#4c7049'); s.grass(890, 462, 1.2, '#4c7049'); },
  },
  // ---- Bell Hill
  hill: {
    sky(s) { wash(s, [[0, '#0a0c1e'], [0.55, '#1c1d3f'], [1, '#3c3560']]); stars(s, 60, 360); for (let i = 0; i < 5; i++) s.cloud(110 + i * 210, 190 + (i % 2) * 90, 1.5, '#23233f', 0.8); s.hills(500, 26, 200, '#15172c', { edge: 2 }); for (let i = 0; i < 13; i++) { const x = 190 + i * 26, y = 540 + (i % 3) * 14; s.poly([[x - 15, y], [x, y - 16], [x + 15, y]], '#0d0f1f', { edge: 1, shadow: 1 }); s.rect(x - 12, y, 24, 20, '#11142a', { edge: 1, shadow: 1 }); } },
    ground(s) { s.g.fillStyle = '#4a4658'; s.g.fillRect(0, 0, W, 720); for (let i = 0; i < 46; i++) s.cut((g) => g.ellipse(s.rnd(0, 1024), s.rnd(0, 720), s.rnd(40, 130), s.rnd(16, 42), 0, 0, TAU), shade('#5a566a', s.rnd(-0.18, 0.1)), { edge: 0, shadow: 2 }); for (let i = 0; i < 80; i++) { const x = s.rnd(10, 1010), y = s.rnd(10, 710); s.cut((g) => g.ellipse(x, y, 10, 5, s.rnd(0, 6), 0, TAU), s.pick(['#7a6a5c', '#8f7a62', '#5e5450']), { edge: 0.6, shadow: 2 }); } for (let i = 0; i < 22; i++) s.grass(s.rnd(20, 1000), s.rnd(40, 700), s.rnd(0.5, 0.8), '#77716f', 5); },
    far(s) { s.hills(360, 20, 210, '#2a2944'); s.rect(-10, 398, 1050, 70, '#3a3850'); s.bricks(-10, 398, 1050, 70, 0.3); for (let i = 0; i < 6; i++) s.deadTree(60 + i * 178, 404, s.rnd(0.72, 1), '#26243a', i % 2 ? 1 : -1); },
    mid(s) { s.hills(436, 10, 170, '#4a4760'); for (const [x, k, d] of [[150, 1.35, 1], [420, 1.1, -1], [880, 1.5, -1]]) s.deadTree(x, 452, k, '#3a3348', d); s.stone(640, 462, 0.6, '#77768a'); },
    near(s) { s.deadTree(28, 470, 1.9, '#241f30', 1); s.deadTree(1000, 470, 1.85, '#241f30', -1); s.grass(150, 462, 1, '#6a6468'); s.grass(870, 462, 1, '#6a6468'); s.grass(230, 464, 0.8, '#6a6468'); },
  },
};
// Restwell, before and after somebody lights the lamp. The same page twice, so it can change where it stands.
function town(lit) {
  const wall = lit ? ['#e9c98f', '#d99a6a', '#e6d6b0', '#c98a6a'] : ['#5a5a7e', '#6a5f7a', '#55607e', '#5e5272'], roof = lit ? ['#a8453a', '#8a5a3a', '#b8663a', '#6d4a5a'] : ['#3a3050', '#2f3450', '#453048', '#33304a'], p = lit ? 0.92 : 0.05, on = lit ? '#fff0a8' : '#ffcf72', off = lit ? '#7a5a4a' : '#1c1e3a';
  const house = (s, x, y, w, h, i) => { const c = wall[i % 4], r = roof[i % 4]; s.rect(x, y - h, w, h, c); for (const q of [0.33, 0.66]) s.line([[x + w * q, y - h], [x + w * q, y]], lit ? 'rgba(90,40,10,.35)' : 'rgba(10,8,30,.35)', 5); s.poly([[x - 14, y - h + 4], [x + w * 0.5, y - h - w * s.rnd(0.5, 0.75)], [x + w + 14, y - h + 4]], r); s.windows(x + 8, y - h + 16, w - 16, h * 0.62, 2, Math.max(2, Math.round(h / 80)), on, off, p); if (s.r() < 0.6) s.rect(x + w * 0.72, y - h - w * 0.42, 16, 34, shade(c, -0.2)); };
  return {
    sky(s) {
      if (lit) { wash(s, [[0, '#7fa3d8'], [0.4, '#f3cf8a'], [1, '#f6a85a']]); glow(s, 512, 330, 520, 'rgba(255,240,170,.9)'); s.g.save(); s.g.translate(512, 330); for (let i = 0; i < 24; i++) { s.g.rotate(TAU / 24); s.g.fillStyle = i % 2 ? 'rgba(255,244,190,.34)' : 'rgba(255,220,130,.2)'; s.g.beginPath(); s.g.moveTo(0, 0); s.g.lineTo(-60, -900); s.g.lineTo(60, -900); s.g.fill(); } s.g.restore(); for (const [x, y, k] of [[150, 130, 1.1], [860, 110, 1.3], [700, 210, 0.7]]) s.cloud(x, y, k, '#fff4dc', 0.95); }
      else { wash(s, [[0, '#0b0e24'], [0.6, '#1b2048'], [1, '#2d2c58']]); stars(s, 90, 380); }
      s.cut((g) => { g.moveTo(560, 640); g.quadraticCurveTo(720, 330, 846, 320); g.quadraticCurveTo(960, 330, 1060, 560); g.lineTo(1060, 640); g.closePath(); }, lit ? '#9aa860' : '#1a1f3a', { edge: 2 }); s.rect(822, 268, 8, 56, lit ? '#6a4a30' : '#0e1126', { edge: 1 }); s.rect(864, 268, 8, 56, lit ? '#6a4a30' : '#0e1126', { edge: 1 }); s.poly([[812, 270], [847, 242], [882, 270]], lit ? '#8a4a3a' : '#0e1126', { edge: 1 }); s.dot(847, 292, 11, lit ? '#e9b13d' : '#2a2f52');
      if (!lit) for (let i = 0; i < 9; i++) s.dot(640 + i * 22, 520 - i * 20 - Math.sin(i) * 8, 2.6, '#ffd77a');
    },
    ground(s) {
      s.g.fillStyle = lit ? '#b98f62' : '#3d4260'; s.g.fillRect(0, 0, W, 720); const c = lit ? '#d9b483' : '#565d80'; for (let y = 0, j = 0; y < 730; y += 40, j++) for (let x = -(j % 2) * 28; x < 1040; x += 56) s.cut((g) => g.roundRect(x + 2, y + 2, 52, 36, 13), shade(c, s.rnd(-0.18, 0.1)), { edge: 1, edgeColor: 'rgba(255,250,232,.14)', shadow: 2 });
      const e = (r, f) => s.cut((g) => g.ellipse(512, 372, r, r * 0.62, 0, 0, TAU), f, { edge: 2, shadow: 3 }); e(236, lit ? '#a86a42' : '#474a70'); e(214, lit ? '#e6c890' : '#5f648a'); s.g.save(); s.g.translate(512, 372); s.g.scale(1, 0.62); for (let i = 0; i < 16; i++) { s.g.rotate(TAU / 16); s.cut((g) => { g.moveTo(-15, -92); g.lineTo(0, i % 2 ? -150 : -196); g.lineTo(15, -92); g.closePath(); }, lit ? '#e39a32' : '#8a83a4', { edge: 1, shadow: 2 }); } s.g.restore(); e(84, lit ? '#f4c04a' : '#9a92ae');
      for (let i = 0; i < 34; i++) s.dot(s.rnd(10, 1010), s.rnd(10, 710), s.rnd(3, 6), s.pick(['#d9573f', '#e9b13d', '#5a8fc0', '#f3e6c8']), { edge: 0, shadow: 1 });
    },
    far(s) { for (let i = 0, x = -30; x < 1020; i++) { const w = s.rnd(100, 146); house(s, x, 466, w, s.rnd(170, 268), i); x += w + s.rnd(4, 20); } },
    mid(s) {      // the stall, the inn, the town hall
      house(s, 236, 462, 190, 236, 2); s.rect(296, 372, 62, 90, lit ? '#6d3a24' : '#241c30'); s.dot(346, 420, 5, '#e9c768'); s.line([[236, 282], [184, 282]], '#4a3423', 7); s.rect(166, 288, 66, 60, lit ? '#8c352b' : '#5a2c38'); drawIcon(s.g, 'sun', 176, 295, 46, '#f4d38a');
      s.rect(662, 214, 268, 248, lit ? '#e8dcc0' : '#6e7092'); s.poly([[640, 218], [796, 118], [952, 218]], lit ? '#b0584a' : '#484c70'); s.dot(796, 176, 23, '#f3e6c8', { edge: 2, shadow: 2 }); s.line([[796, 176], [796, 160]], '#3a2a1c', 4); s.line([[796, 176], [786, 184]], '#3a2a1c', 4); for (const x of [690, 750, 842, 902]) s.rect(x - 11, 236, 22, 200, lit ? '#fbf4e2' : '#8b8db0', { edge: 1.5, shadow: 3 }); s.rect(770, 300, 52, 136, lit ? '#6d3a24' : '#241c30'); for (let i = 0; i < 3; i++) s.rect(650 - i * 12, 432 + i * 11, 292 + i * 24, 14, lit ? '#d9cba8' : '#7c7ea0', { edge: 1.4, shadow: 2 });
      s.stall(82, 462, 0.95, lit ? '#c9453a' : '#7a3a4e', lit ? '#f3e6c8' : '#9a94ac'); s.barrel(566, 462, 0.7); s.crate(616, 462, 0.7);
    },
    near(s) {      // bunting for the Hundredth Dawnday
      for (const [x0, y0, x1, y1, d] of [[-10, 34, 520, 26, 78], [500, 26, 1034, 40, 84]]) { const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * d], pts = []; for (let i = 0; i <= 24; i++) pts.push(at(i / 24)); s.line(pts, '#d9c9a4', 3); for (let i = 1; i < 12; i++) { const [x, y] = at(i / 12); s.poly([[x - 15, y], [x + 15, y + 2], [x, y + 34]], shade(['#c9453a', '#e9b13d', '#4f78ab', '#6a9a5c'][i % 4], lit ? 0.1 : -0.25), { edge: 1.4, shadow: 3 }); } }
      s.line([[36, 470], [36, 330]], '#6b4a2c', 12); s.line([[152, 470], [152, 330]], '#6b4a2c', 12); s.rect(8, 318, 172, 62, lit ? '#e9d3a0' : '#8a86a0'); s.g.fillStyle = '#35261a'; s.g.font = '650 38px "Grenze Gotisch", serif'; s.g.textAlign = 'center'; s.g.textBaseline = 'middle'; s.g.fillText('Restwell', 94, 350); s.flower(206, 464, 0.6, '#e9dccb'); s.flower(980, 464, 0.7, '#d9a0a8'); s.flower(956, 466, 0.5, '#e9dccb'); s.crate(1000, 466, 0.8);
    },
  };
}
// ---------------------------------------------------------------- things that stand on the page by themselves. 110 to the unit.
const THINGS = {
  ...THINGS2, ...THINGS3, ...THINGS4, ...THINGS5, ...THINGS6, ...THINGS7, ...THINGS8, ...THINGS9, ...THINGS10,
  post: [96, 400, (s) => { s.rect(42, 92, 13, 306, '#2f2c3c'); s.rect(26, 380, 46, 18, '#3c394c'); s.rect(20, 92, 58, 10, '#2f2c3c'); s.poly([[26, 92], [32, 34], [66, 34], [72, 92]], '#8a83a0', { edge: 2 }); s.poly([[20, 36], [49, 8], [78, 36]], '#2f2c3c'); }],
  crook: [240, 440, (s) => { s.rect(18, 20, 17, 416, '#5a4030'); s.rect(18, 20, 196, 15, '#5a4030'); s.line([[30, 104], [104, 30]], '#5a4030', 12); s.rect(4, 418, 46, 18, '#4a3428'); }],
  bigLamp: [150, 190, (s) => { s.line([[75, 2], [75, 34]], '#c9c2b2', 5); s.poly([[34, 66], [75, 30], [116, 66]], '#4a3a30'); s.poly([[38, 66], [112, 66], [102, 160], [48, 160]], '#ffcf6a', { edge: 2.5 }); s.flame(75, 156, 0.86); s.line([[75, 66], [75, 160]], '#4a3a30', 4); s.rect(36, 158, 78, 14, '#4a3a30'); }],
  ladder: [130, 300, (s) => { for (let i = 0; i < 6; i++) s.line([[30 + i * 3, 262 - i * 44], [100 - i * 3, 262 - i * 44]], '#a87848', 9); s.line([[22, 294], [44, 10]], '#8a5e36', 12); s.line([[108, 294], [86, 10]], '#8a5e36', 12); }],
  stocks: [260, 170, (s) => { s.rect(18, 10, 22, 156, '#6d4a2c'); s.rect(220, 10, 22, 156, '#6d4a2c'); s.rect(8, 58, 244, 30, '#9a6d40'); s.rect(8, 90, 244, 30, '#8a5e36'); for (const [x, r] of [[78, 12], [130, 22], [182, 12]]) s.dot(x, 89, r, '#2a1c14'); s.rect(196, 74, 12, 34, '#c9c2b2', { edge: 1 }); }],
  belfry: [330, 420, (s) => { s.poly([[34, 416], [62, 60], [84, 60], [60, 416]], '#5a4838'); s.poly([[296, 416], [268, 60], [246, 60], [270, 416]], '#5a4838'); s.rect(44, 74, 242, 22, '#6d5844'); s.poly([[22, 66], [165, 6], [308, 66]], '#3f3448'); s.line([[56, 250], [274, 250]], '#4a3b2e', 12); }],
  bell: [150, 190, (s) => { s.rect(66, 0, 18, 26, '#4a3b2e', { edge: 1 }); s.cut((g) => { g.moveTo(75, 14); g.bezierCurveTo(118, 18, 108, 92, 138, 134); g.lineTo(12, 134); g.bezierCurveTo(42, 92, 32, 18, 75, 14); g.closePath(); }, '#b98a3a', { edge: 3 }); s.rect(10, 126, 130, 13, '#d9ae55'); s.dot(75, 150, 13, '#6a5230', { edge: 1.5 }); s.line([[75, 160], [75, 188]], '#d9c9a4', 5); }],
  tent: [420, 270, (s) => { s.poly([[14, 262], [178, 26], [212, 26], [120, 262]], '#a8683a'); s.poly([[120, 262], [212, 26], [406, 262]], '#c98a4e'); s.poly([[176, 262], [212, 60], [268, 262]], '#33201a', { edge: 2 }); s.poly([[212, 60], [268, 262], [308, 262]], '#e0a868', { edge: 1.5 }); s.line([[204, 34], [220, 4]], '#6b4a2c', 8); s.rect(318, 176, 34, 30, '#8c352b', { edge: 1 }); s.rect(336, 212, 28, 26, '#5a7a92', { edge: 1 }); }],
  fire: [190, 170, (s) => { glow(s, 95, 100, 94, 'rgba(255,170,70,.7)'); s.flame(66, 142, 1); s.flame(124, 142, 1.05); s.flame(95, 146, 1.6, '#ff9a33', '#ffe07a'); s.line([[36, 150], [150, 132]], '#5b3a1e', 17); s.line([[44, 132], [156, 152]], '#6d4726', 15); for (const x of [22, 58, 96, 134, 168]) s.dot(x, 158, 13, '#8a8794', { edge: 1.5 }); }],
  bowl: [220, 150, (s) => { s.cut((g) => { g.moveTo(10, 40); g.bezierCurveTo(20, 130, 80, 140, 110, 140); g.bezierCurveTo(140, 140, 200, 130, 210, 40); g.closePath(); }, '#b98a3a', { edge: 3 }); s.rect(4, 32, 212, 16, '#d9ae55'); drawIcon(s.g, 'sun', 84, 64, 52, '#7a4a12'); }],
  blaze: [220, 220, (s) => { glow(s, 110, 130, 108, 'rgba(255,210,110,.85)'); s.flame(66, 214, 1.7); s.flame(154, 214, 1.75); s.flame(110, 216, 2.5, '#ffb03a', '#fff0a0'); }],
};
const madeThings = new Map();
export function thing(id) { if (!madeThings.has(id)) { const [name, how] = id.split(':'), [w, h, draw] = THINGS[name], s = new Sheet(w, h, id.length * 7 + 3); draw(s, how);          // 'leaf:sun' is a leaf with a sun on it
    grain(s.g, w, h, 0.7); madeThings.set(id, rim(s, 3)); } return madeThings.get(id); }
export const LOOK = {      // light and the color of the book's cover
  ...LOOK2, ...LOOK3, ...LOOK4, ...LOOK5, ...LOOK6, ...LOOK7, ...LOOK8, ...LOOK9, ...LOOK10,
  tavern: { sun: '#ffe6c4', power: 2.1, fill: '#ffdcb0', fillPower: 1.3, candle: 22, lamp: 0, bg: '#1b100a' },
  tomb: { sun: '#93a4e0', power: 0.85, fill: '#7f8cc9', fillPower: 0.62, candle: 9, lamp: 46, bg: '#0d0b14' },
  mountain: { sun: '#ff9a62', power: 1.5, fill: '#a88ad0', fillPower: 0.95, candle: 12, lamp: 40, bg: '#140a18' },
  torn: { sun: '#fff0d6', power: 1.9, fill: '#ffe6c8', fillPower: 1.1, candle: 20, lamp: 0, bg: '#1b100a' },
  square: { sun: '#8f9ce6', power: 0.9, fill: '#7a84c8', fillPower: 0.72, candle: 8, lamp: 34, bg: '#0b0a14' },
  dawn: { sun: '#ffe2a6', power: 2.5, fill: '#fff0d0', fillPower: 1.5, candle: 18, lamp: 0, bg: '#2a180c' },
  camp: { sun: '#8ea6d8', power: 0.85, fill: '#8a90b8', fillPower: 0.7, candle: 10, lamp: 26, bg: '#0a0d14' },
  hill: { sun: '#8c8fd0', power: 0.85, fill: '#7a76b8', fillPower: 0.68, candle: 6, lamp: 40, bg: '#0a0912' },
  cover: { sun: '#fff0d6', power: 2.1, fill: '#ffe6c8', fillPower: 1.15, candle: 24, lamp: 0, bg: '#1b100a' },
};
function rim(s, px = 4) { const c = canvas(s.w, s.h), g = c.getContext('2d'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.drawImage(s.c, Math.cos(a) * px, Math.sin(a) * px); } g.globalCompositeOperation = 'source-in'; g.fillStyle = '#f8f0dc'; g.fillRect(0, 0, s.w, s.h); g.globalCompositeOperation = 'source-over'; g.drawImage(s.c, 0, 0); return c; }
function frame(g, w, h) { g.save(); g.strokeStyle = '#f4ead2'; g.lineWidth = 34; g.strokeRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,25,.35)'; g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40); g.restore(); }
const kept = new Map();
export function paint(id) {
  if (kept.has(id)) return kept.get(id); const p = P[id], out = {};
  for (const [k, n] of [['sky', 11], ['ground', 12]]) { const s = new Sheet(W, 720, n); p[k](s); grain(s.g, W, 720, 0.8); frame(s.g, W, 720); out[k] = s.c; }
  for (const [k, n] of [['far', 13], ['mid', 14], ['near', 15]]) { const s = new Sheet(W, H, n); p[k](s); grain(s.g, W, H, 0.7); out[k] = rim(s); }
  kept.set(id, out); if (kept.size > 3) kept.delete(kept.keys().next().value); return out;      // three pages at a time is plenty for a phone to hold
}
