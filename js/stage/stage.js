// The table, the book, the paper figures and the dice. Everything three-dimensional lives here, and the rest of the game only talks to `stage`.
import * as THREE from '../../vendor/three.min.js';
import { tween, wait, tick, ease, lerp, clock } from './anim.js';
import { canvas, figure, wood, drawIcon, cover, PAD } from './tex.js';
import { paint, thing, LOOK } from './paper.js';
import { makeDie, SIZE } from './dice.js';

const BW = 9.4, BD = 7.1, HINGE = -3.45, FLOOR = 0.42, LEAN = 1.78;      // the page: width, depth, where the spine is, how high the paper sits, how far the back page opens
const ROWS = [['far', -3.1, 9.1], ['mid', -2.7, 9.2], ['near', -2.15, 9.5]];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const texOf = (c, r = 4) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r; return t; };
const paper = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0, side: THREE.DoubleSide, ...o });
const cutout = (map, o = {}) => paper(map, { alphaTest: 0.5, alphaToCoverage: true, ...o });

// ---------------------------------------------------------------- a paper figure on a round card base
class Mini {
  constructor(stage, layers, { size = 1, color = '#8a6a48', stone = false, burned = false, night = false, fly = 0, pale = false, ink = false, carved = false } = {}) {          // stone: a statue, on a block. carved: made of stone, and walking about
    this.night = night; this.carved = carved; this.pale = pale; this.ink = ink; this.s = stage; this.size = size; this.stone = stone; this.burned = burned; this.fly = fly; this.home = V(0, 0, 0); this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body);
    this.sway = Math.random() * 7; this.off = 0; this.flat = false; this.lay = 0;
    this.dress(layers); const r = 0.58 * Math.min(1.25, size) * (stone ? 1.15 : 1), h = stone ? 0.5 : 0.11;
    this.baseMat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    this.base = new THREE.Mesh(stone ? new THREE.BoxGeometry(r * 2.3, h, r * 1.5) : new THREE.CylinderGeometry(r, r * 1.06, h, 28), this.baseMat); this.base.position.y = h / 2; this.base.castShadow = this.base.receiveShadow = true; this.g.add(this.base); this.lift = h - 0.01 + fly; if (fly) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, fly + 0.3, 8), this.baseMat); p.position.y = h + fly / 2; this.g.add(p); }
    this.body.position.set(0, this.lift, stone ? 0 : 0.16); this.body.rotation.x = stone ? 0 : -0.14; stage.world.add(this.g);
  }
  dress(layers) {
    const f = figure(layers, { stone: this.stone || this.carved, night: this.night, pale: this.pale, ink: this.ink }), k = 2.15 * this.size / 256, S = f.S * k; this.h = (f.foot * f.S - f.box[1]) * k; this.w = f.box[2] * k;
    for (const c of [...this.body.children]) { this.body.remove(c); c.geometry.dispose(); c.material.map.dispose(); c.material.dispose(); }
    const geo = new THREE.PlaneGeometry(S, S); geo.translate(0, S / 2 - S * (1 - f.foot) - 0.03, 0);
    this.mat = this.burned ? cutout(texOf(f.flat), { color: 0x33200f }) : cutout(texOf(f.c)); this.mat.emissiveMap = this.mat.map; this.glow(); const back = new THREE.Mesh(geo, cutout(texOf(f.flat), { color: 0xcdbb98 })), front = new THREE.Mesh(geo, this.mat);
    front.position.z = 0.045; front.castShadow = true; this.body.add(back, front); this.layers = layers; if (this.lit) this.glow(...this.lit);
  }
  paint(c) { this.baseMat.color.set(c); }
  color(on = true) { this.pale = !on; this.dress(this.layers); }          // the color comes back, or goes
  resize(size) { const a = this.size; if (a === size) return; this.size = size; this.dress(this.layers); const r = Math.min(1.25, size) / Math.min(1.25, this.first ||= a); this.base.scale.set(r, 1, r); }
  place(x, z) { this.home.set(x, FLOOR, this.s.z(z)); this.g.position.copy(this.home); return this; }
  top(k = 1) { return V(0, this.lift + this.h * k, 0).applyMatrix4(this.g.matrixWorld); }
  chest() { return this.top(0.55); }
  tint(c, ms = 260) { const t = new THREE.Color(c), w = new THREE.Color(this.burned ? 0x33200f : 0xffffff); return tween(ms, (k) => { this.mat.color.copy(t).lerp(w, k); }); }
  glow(c, i = 1.1) { this.lit = c ? [c, i] : null; this.mat.emissive.set(c || '#fff'); this.mat.emissiveIntensity = c ? i : this.burned ? 0 : this.stone ? 0.05 : 0.24; }      // paper people are always a little brighter than the room
  async enter(delay = 0) { const p = this.g.position, h = this.home; this.g.visible = false; await wait(delay); this.g.visible = true; await tween(430, (k) => { p.set(h.x, h.y + (1 - k) * 6, h.z); }, ease.bounce); }
  hide() { this.g.visible = false; }
  rise(ms = 900) { this.g.visible = true; this.g.position.copy(this.home); return tween(ms, (k) => { this.body.rotation.x = -1.5 + k * 1.36; }, ease.back); }          // too big to drop in: it unfolds out of the page
  // Paper people walk by hopping.
  async walk(x, z, ms = 0) {
    const a = this.g.position.clone(), b = V(x, FLOOR, this.s.z(z)), d = Math.hypot(a.x - b.x, a.z - b.z); this.at = [x, z]; this.home.copy(b); if (d < 0.06) return; const n = Math.max(1, Math.round(d / 1.15)), my = this.trip = (this.trip || 0) + 1;
    await tween(ms || 170 + n * 150, (k) => { if (this.trip !== my || this.gone) return; this.g.position.x = lerp(a.x, b.x, k); this.g.position.z = lerp(a.z, b.z, k); this.off = this.fly ? 0 : Math.abs(Math.sin(k * n * Math.PI)) * 0.36; }, ease.lin); if (this.trip === my) this.off = 0;
  }
  leave() { const p = this.g.position, y = p.y; return tween(300, (k) => { p.y = y + k * 7; }, ease.in); }
  hop(n = 0.45, ms = 260) { return tween(ms, (k) => { this.off = Math.sin(k * Math.PI) * n; }, ease.lin); }
  puff() { return tween(260, (k) => { const s = 1 + Math.sin(k * Math.PI) * 0.09; this.body.scale.set(s, 2 - s, 1); }, ease.lin); }
  lunge(to, ms = 320, reach = 0.7) {
    const p = this.g.position, a = this.home.clone(), b = a.clone().lerp(V(to.x, a.y, to.z), reach); let struck; const hit = new Promise((r) => { struck = r; });
    const all = tween(ms * 0.45, (k) => { p.x = lerp(a.x, b.x, k); p.z = lerp(a.z, b.z, k); this.off = Math.sin(k * Math.PI * 0.5) * 0.5; this.roll(-Math.sign(b.x - a.x || 1) * k * 0.16); }, ease.in).then(() => { struck(); return tween(ms * 0.75, (k) => { p.x = lerp(b.x, a.x, k); p.z = lerp(b.z, a.z, k); this.off = (1 - k) * 0.5; this.roll(-Math.sign(b.x - a.x || 1) * (1 - k) * 0.16); }, ease.out); }).then(() => { p.x = a.x; p.z = a.z; this.off = 0; this.roll(0); });
    return { hit, all };
  }
  dodge() { const p = this.g.position, d = Math.sign(this.home.x) || 1; return tween(380, (k) => { p.x = this.home.x + Math.sin(k * Math.PI) * 0.7 * d; this.roll(-Math.sin(k * Math.PI) * 0.22 * d); }, ease.lin); }
  cast() { return tween(320, (k) => { this.off = Math.sin(k * Math.PI) * 0.35; if (!this.flat) this.body.rotation.x = -0.14 - Math.sin(k * Math.PI) * 0.16; }, ease.lin); }
  shake(n = 0.16, ms = 280) { const p = this.g.position; return tween(ms, (k) => { p.x = this.home.x + Math.sin(k * 26) * n * (1 - k); this.roll(Math.sin(k * 20) * 0.12 * (1 - k)); }, ease.lin); }
  // Knocked flat: over onto its side, since from up here a figure lying on its back looks much like one standing.
  roll(v) { this.body.rotation.z = -this.lay * (this.size >= 2.2 ? 0.24 : this.size >= 1.9 ? 0.5 : 1.42) + v; }          // anything huge only slumps, or it'd be off the page
  tip(k) { this.lay = k; this.body.position.y = this.lift + k * this.w * (this.size >= 2.2 ? 0.1 : 0.3); this.body.rotation.x = -0.14 - k * 0.72; this.roll(0); }
  async fall() { if (this.flat) return; this.flat = true; await tween(460, (k) => this.tip(k), ease.bounce); }
  async stand() { if (!this.flat) return; this.flat = false; await tween(420, (k) => this.tip(1 - k), ease.back); this.tip(0); }
  remove() { this.g.removeFromParent(); this.gone = true; }
  idle(t) { if (this.stone) return; this.g.position.y = this.home.y + this.off; if (this.fly && !this.flat) this.body.position.y = this.lift + Math.sin(t * 0.004 + this.sway) * 0.13; if (!this.flat) this.g.rotation.z = Math.sin(t * 0.0016 + this.sway) * 0.018; }
}

// ---------------------------------------------------------------- a crowd that moves, and gets hit, as one
const RING = [[0, 0], [-0.75, -0.75], [0.8, -0.6], [-0.35, 0.85], [0.85, 0.6], [0.1, -1.35]];
export class Flock {
  constructor(list, x, z) { this.all = list; this.up = [...list]; this.at = [x, z]; this.up.forEach((m, i) => { m.at = [x + RING[i][0], z + RING[i][1]]; m.place(...m.at); }); this.size = 1; }
  get one() { return this.up[0] || this.all[0]; } get home() { const h = this.one.home.clone(); h.x = this.all[0].s ? this.at[0] : h.x; return h; } get h() { return this.one.h + this.one.lift; } get flat() { return this.one.flat; } get g() { return this.one.g; }
  top(k) { return this.one.top(k); }
  chest() { return this.up[Math.floor(Math.random() * this.up.length)]?.chest() || this.one.chest(); }
  each(f) { return Promise.all(this.up.map(f)); }
  hide() { this.all.forEach((m) => m.hide()); } enter(d = 0) { return this.each((m, i) => m.enter(d + i * 90)); } walk(x, z) { this.at = [x, z]; return this.each((m, i) => { const [a, b] = RING[this.all.indexOf(m)]; return wait(i * 50).then(() => m.walk(x + a, z + b)); }); }
  hop(...a) { return this.each((m, i) => wait(i * 40).then(() => m.hop(...a))); } shake(...a) { return this.each((m) => m.shake(...a)); } dodge() { return this.each((m) => m.dodge()); } tint(...a) { this.each((m) => m.tint(...a)); } glow(...a) { this.up.forEach((m) => m.glow(...a)); } fall() { return this.each((m, i) => wait(i * 60).then(() => m.fall())); } stand() { return this.each((m) => m.stand()); } puff() { return this.each((m) => m.puff()); } cast() { return this.each((m) => m.cast()); }
  lunge(to, ms) { const runs = this.up.map((m, i) => new Promise((ok) => setTimeout(() => ok(m.lunge(to, ms)), i * 45 / clock.speed))); return { hit: runs[0].then((r) => r.hit), all: Promise.all(runs.map((p) => p.then((r) => r.all))) }; }
  resize(n) { this.all.forEach((m) => m.resize(n)); }
  async cull(left) { const out = this.up.splice(Math.max(0, left)); await Promise.all(out.map((m, i) => wait(i * 80).then(async () => { m.flat = false; await m.fall(); await m.leave(); m.hide(); }))); }
}

// ---------------------------------------------------------------- a cut-out that isn't a person: a tent, a bell, a lamp on a hook
class Thing {
  constructor(stage, id, x, z, { y = 0, s = 1, hang = false, hinge = '' } = {}) {          // hinge: left or right, for doors, or top, for flaps
    this.s = stage; this.id = id; this.y = y; const c = thing(id), k = s / 110, w = c.width * k, h = this.h = c.height * k, geo = new THREE.PlaneGeometry(w, h); geo.translate(hinge === 'left' ? w / 2 : hinge === 'right' ? -w / 2 : 0, hang || hinge === 'top' ? -h / 2 : h / 2, 0); this.w = w; this.hinge = hinge; this.mat = cutout(texOf(c)); this.mat.emissiveMap = this.mat.map; this.mat.emissive.set('#fff'); this.mat.emissiveIntensity = 0.12;
    const m = new THREE.Mesh(geo, this.mat); m.castShadow = true; m.receiveShadow = true; this.body = new THREE.Group(); this.body.add(m); this.g = new THREE.Group(); this.g.add(this.body); this.home = V(0, 0, 0); this.at = [x, z]; this.place(x, z); stage.world.add(this.g);
  }
  place(x, z) { this.home.set(x, FLOOR + this.y, this.s.z(z)); this.g.position.copy(this.home); return this; }
  chest() { return V(this.home.x, this.home.y + this.h * 0.5, this.home.z); } bright(n) { this.mat.emissiveIntensity = n; } hide() { this.g.visible = false; } idle() {}
  async enter(delay = 0) { this.body.rotation.x = -1.5; this.g.visible = false; await wait(delay); this.g.visible = true; await tween(420, (k) => { this.body.rotation.x = -1.5 * (1 - k); }, ease.back); }
  leave() { return tween(260, (k) => { this.body.rotation.x = -1.5 * k; }, ease.in); }
  remove() { this.g.removeFromParent(); this.gone = true; }
  swing(n = 0.2, ms = 900, turns = 3) { return tween(ms, (k) => { this.body.rotation.z = Math.sin(k * Math.PI * 2 * turns) * n * (1 - k); }, ease.lin); }
  open(k1 = 1, ms = 700) { const k0 = this.wide || 0; this.wide = k1; return tween(ms, (k) => { const v = lerp(k0, k1, k); if (this.hinge === 'top') this.body.rotation.x = -v * 2.1; else this.body.rotation.y = (this.hinge === 'left' ? -1 : 1) * v * 1.9; }, ease.io); }
  raise(dy, ms = 1200) { const p = this.g.position, y = p.y; this.home.y = y + dy; return tween(ms, (k) => { p.y = y + dy * k; }, ease.io); }
  drop(to, ms = 460) { const p = this.g.position, a = p.clone(); return tween(ms, (k) => { p.set(lerp(a.x, to.x, k), lerp(a.y, FLOOR + 1.2, k * k), lerp(a.z, to.z + 0.3, k)); this.body.rotation.z = k * 1.3; }, ease.lin).then(() => this.hide()); }
}

// ---------------------------------------------------------------- the stage itself
class Stage {
  constructor() { this.cast = []; this.dice = []; this.safe = { top: 60, bottom: 220, right: 0 }; this.view = null; this.kick = 0; this.quality = 'high'; this.still = false; this.id = ''; this.deep = 1; this.shut = 1; this.lampPower = 0; this.lampWant = 0; }
  z(v) { return HINGE + (v - HINGE) * this.deep; }                     // on a tall screen the page is deeper, so there's room between the rows
  init(el, quality = 'high') {
    this.quality = quality; const r = this.r = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.16; r.shadowMap.enabled = quality !== 'low'; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#1b100a'); this.scene.fog = new THREE.Fog('#1b100a', 26, 52); this.world = new THREE.Group(); this.scene.add(this.world); this.cam = new THREE.PerspectiveCamera(30, 1, 1, 90);
    this.hemi = new THREE.HemisphereLight('#fff8ec', '#6b4c34', 1.2); this.scene.add(this.hemi);
    const d = this.sun = new THREE.DirectionalLight('#fff6e4', 2); d.position.set(-5.5, 12, 9.5); d.castShadow = quality !== 'low'; const m = quality === 'high' ? 2048 : 1024; d.shadow.mapSize.set(m, m); d.shadow.bias = -0.0008; d.shadow.normalBias = 0.03; d.shadow.radius = 5; Object.assign(d.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 34 }); this.scene.add(d);
    this.candle = new THREE.PointLight('#ffb35a', 22, 17, 1.7); this.scene.add(this.candle); this.candlePower = 22;
    this.lamp = new THREE.PointLight('#ffb765', 0, 13, 1.25); this.scene.add(this.lamp);              // the light the hero carries
    this.wicks = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffc060', 0, 7.5, 1.4); this.scene.add(l); return { l, want: 0, now: 0, s: null }; });          // street lamps. Made once, since adding lights later makes a phone stutter
    this.table(); this.book(); this.fxInit(); addEventListener('resize', () => this.resize()); this.resize(); this.mood('cover', 0);
    let last = performance.now(); const loop = (now) => { requestAnimationFrame(loop); const dt = now - last; last = now; this.frame(dt, now); }; requestAnimationFrame(loop);
  }
  resize() {
    const w = this.w = innerWidth, h = this.h = innerHeight, q = this.quality; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, q === 'high' ? 2 : 1)); this.r.setSize(w, h, false);
    const port = h / w, deep = port > 1.25 ? Math.min(1.42, 1.18 + (port - 1.25) * 0.3) : 1.06;
    if (deep !== this.deep) { this.deep = deep; this.low.scale.z = this.turner.scale.z = deep; this.up.scale.z = lerp(1, deep, this.shut); for (const m of this.cast) if (m.at) m.place(...m.at); if (this.coverName !== undefined) this.name(this.coverName); }
    this.cam.aspect = w / h; this.aim(this.safe, 0);
  }
  // Point the camera so the book (or the part of it in `near`) fills the room the panels leave.
  aim(safe, ms = 600) {
    this.safe = { ...this.safe, right: 0, near: null, ...safe }; const { w, h } = this, room = w - this.safe.right, port = h / w, shut = this.safe.shut, box = { y0: this.safe.top, y1: h - this.safe.bottom }, n = this.safe.near;
    const pitch = shut ? 1.12 : port > 1.25 ? 0.86 : 0.78, half = n ? n.half : port > 1.25 ? 4.28 : 5.1, cx = n ? n.x : 0, top = n ? n.top : 3.9, front = this.z(n ? n.front : HINGE + BD - 0.1), back = n ? this.z(n.back) : HINGE - 0.8;
    const pts = shut ? [[-4.95, 1, HINGE], [4.95, 1, HINGE], [-4.95, 1, this.z(HINGE + BD + 0.2)], [4.95, 1, this.z(HINGE + BD + 0.2)]].map((p) => V(...p)) : [V(cx - half, FLOOR, front), V(cx + half, FLOOR, front), V(cx - half, top, back), V(cx + half, top, back)];
    const cam = this.cam, look = V(cx, 0.4, this.z(0.2)), dir = V(0, Math.sin(pitch), Math.cos(pitch));
    const probe = (d) => { cam.clearViewOffset(); cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { const q = p.clone().project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } return { w: (x1 - x0) / 2 * w, h: (y1 - y0) / 2 * h, cy: (1 - (y0 + y1) / 2) / 2 * h }; };
    let lo = 6, hi = 60; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2, b = probe(d); if (b.w > room || b.h > box.y1 - box.y0) lo = d; else hi = d; }
    const b = probe(hi), want = { d: hi, pitch, x: cx, lz: look.z, dy: b.cy - (box.y0 + box.y1) / 2, dx: this.safe.right / 2 }, id = this.aiming = (this.aiming || 0) + 1;
    if (!this.view || !ms) { this.view = want; this.sight(); return Promise.resolve(); }
    const from = { ...this.view }; return tween(ms, (k) => { if (this.aiming !== id) return; for (const q in want) this.view[q] = lerp(from[q], want[q], k); }, ease.io);
  }
  sight() {
    const { d, pitch, x, lz, dy, dx } = this.view, c = this.cam, k = this.kick; this.scene.fog.near = d + 9; this.scene.fog.far = d + 32; c.position.set(x, 0.4 + Math.sin(pitch) * d, lz + Math.cos(pitch) * d); c.lookAt(x, 0.4, lz);
    if (k > 0.002 && !this.still) { c.position.x += (Math.random() - 0.5) * k; c.position.y += (Math.random() - 0.5) * k; } c.setViewOffset(this.w, this.h, dx, dy, this.w, this.h); c.updateMatrixWorld();
  }
  toScreen(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h }; }
  shake(n = 0.25) { this.kick = Math.max(this.kick, n); }
  frame(dt, now) {
    tick(dt); this.kick *= Math.exp(-dt * 0.009); if (this.view) this.sight();
    const f = this.still ? 1 : 1 + Math.sin(now * 0.011) * 0.05 + Math.sin(now * 0.027) * 0.05 + Math.sin(now * 0.0043) * 0.04;
    this.candle.intensity = this.candlePower * f; this.flame.scale.set(0.34 * (2 - f), 0.72 * f, 1);
    this.lampPower += (this.lampWant - this.lampPower) * Math.min(1, dt * 0.004); const h = this.hero; this.lamp.intensity = this.lampPower * (1 + (f - 1) * 0.6);
    this.heart.visible = !!h && !h.gone && this.lampPower > 1; if (this.heart.visible) { const c = h.chest(); this.lamp.position.set(c.x + 0.5, c.y + 1.5, c.z + 2.1); this.heart.position.set(c.x, c.y - 0.05, c.z + 0.16); const s = (0.34 + this.lampPower * 0.009) * (1 + Math.sin(now * 0.003) * 0.09); this.heart.scale.set(s, s, 1); this.heart.material.opacity = Math.min(0.72, this.lampPower / 50); }
    for (const w of this.wicks) { if (!w.s) continue; w.now += (w.want - w.now) * Math.min(1, dt * 0.006); w.l.intensity = w.now * 13 * f; w.s.visible = w.now > 0.02; w.s.scale.setScalar(1.15 * w.now * f); w.s.material.opacity = w.now; }
    for (const m of this.cast) if (!m.gone) m.idle(this.still ? 0 : now);
    this.fxTick(dt * clock.speed); if (this.onFrame) this.onFrame(now); this.r.render(this.scene, this.cam);
  }
  light(n) { this.lampWant = n; }
  lamps(list, lit = list.length) { this.wicks.forEach((w, i) => { const p = list[i]; if (!w.s) { w.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.kinds.spark, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); w.s.visible = false; this.world.add(w.s); } w.want = p && i < lit ? 1 : 0; if (p) { w.l.position.set(p[0], FLOOR + p[1], this.z(p[2]) + 0.5); w.s.position.set(p[0], FLOOR + p[1], this.z(p[2]) + 0.12); } }); }
  lampOut(i, on = false) { const w = this.wicks[i]; if (w) { w.want = on ? 1 : 0; this.burst(w.s.position, on ? 'spark' : 'smoke', 8, { up: 1.6, out: 0.7, g: -1, life: 900, size: 0.3 }); } }

  // ---------------------------------------------------------------- the furniture
  table() {
    const t = texOf(wood()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); const m = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 })); m.rotation.x = -Math.PI / 2; m.position.y = -0.36; m.receiveShadow = true; this.world.add(m);
    const wax = new THREE.MeshStandardMaterial({ color: '#f0e2c0', roughness: 0.5, emissive: '#a0581c', emissiveIntensity: 0.25 }), brass = new THREE.MeshStandardMaterial({ color: '#c9973f', roughness: 0.35, metalness: 0.7 });
    const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.world.add(o); return o; };
    add(new THREE.CylinderGeometry(0.95, 1.05, 0.12, 30), brass, -6.8, -0.28, 0.2); add(new THREE.CylinderGeometry(0.42, 0.46, 1.9, 22), wax, -6.8, 0.7, 0.2); add(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 6), new THREE.MeshBasicMaterial({ color: '#22140a' }), -6.8, 1.74, 0.2);
    const fc = canvas(64, 128), g = fc.getContext('2d'), gr = g.createRadialGradient(32, 84, 2, 32, 74, 46); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.35, 'rgba(255,205,90,.95)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(56, 50, 60, 116, 32, 122); g.bezierCurveTo(4, 116, 8, 50, 32, 4); g.fill();
    this.flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: texOf(fc), transparent: true, depthWrite: false })); this.flame.position.set(-6.8, 2.15, 0.2); this.world.add(this.flame); this.candle.position.set(-6.4, 2.8, 0.6);
    const glass = new THREE.MeshStandardMaterial({ color: '#1d2b4a', roughness: 0.15, metalness: 0.1 }); add(new THREE.CylinderGeometry(0.62, 0.78, 0.95, 8), glass, 6.9, 0.12, 1.3); add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16), brass, 6.9, 0.7, 1.3);
    const qc = canvas(96, 384), q = qc.getContext('2d'); q.strokeStyle = '#e8dcc0'; q.lineWidth = 5; q.beginPath(); q.moveTo(48, 380); q.quadraticCurveTo(40, 200, 60, 10); q.stroke(); q.fillStyle = '#b8443a'; q.beginPath(); q.moveTo(46, 250); q.bezierCurveTo(-10, 190, 14, 60, 62, 6); q.bezierCurveTo(100, 80, 92, 180, 48, 250); q.fill();
    const quill = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 3.4), cutout(texOf(qc), { alphaTest: 0.3 })); quill.position.set(7.3, 2.0, 1.2); quill.rotation.set(-0.2, -0.3, -0.36); quill.castShadow = true; this.world.add(quill);
  }
  book() {
    const edge = canvas(64, 32), g = edge.getContext('2d'); g.fillStyle = '#efe4c8'; g.fillRect(0, 0, 64, 32); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(110,80,40,${0.1 + (i % 3) * 0.08})`; g.fillRect(0, i * 2, 64, 1); }
    const side = new THREE.MeshStandardMaterial({ map: texOf(edge), roughness: 1 }), leather = new THREE.MeshStandardMaterial({ color: '#5d2320', roughness: 0.62 });
    const half = () => { const o = new THREE.Group(), c = new THREE.Mesh(new THREE.RoundedBoxGeometry(BW + 0.5, 0.16, BD + 0.3, 2, 0.06), leather), p = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.5, BD), side); c.position.set(0, -0.5, BD / 2 + 0.05); p.position.set(0, -0.26, BD / 2); c.castShadow = c.receiveShadow = p.receiveShadow = p.castShadow = true; o.add(c, p); o.position.set(0, FLOOR, HINGE); this.world.add(o); return o; };
    const leaf = (o, back) => { const geo = new THREE.PlaneGeometry(BW, BD); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.004, BD / 2); if (back) { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), 1 - u.getY(i)); } const m = new THREE.Mesh(geo, paper(null)); m.receiveShadow = true; o.add(m); return m; };
    this.low = half(); this.up = half(); this.up.rotation.x = -0.012; this.up.children.forEach((c) => { c.position.y *= -1; }); this.ground = leaf(this.low); this.sky = leaf(this.up, true);
    const front = new THREE.PlaneGeometry(BW + 0.4, BD + 0.2); front.rotateX(-Math.PI / 2); front.translate(0, 0.5 + 0.083, BD / 2 + 0.05); this.front = new THREE.Mesh(front, new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.08 })); this.front.receiveShadow = true; this.up.add(this.front);
    this.turner = new THREE.Group(); this.turner.position.set(0, FLOOR + 0.02, HINGE); this.world.add(this.turner); this.turnTop = leaf(this.turner); this.turnUnder = leaf(this.turner, true); this.turnUnder.position.y = -0.012; this.turner.visible = false; this.turnTop.castShadow = true;
    this.rows = {}; for (const [k, z, w] of ROWS) { const h = w * 460 / 1024, geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0); const m = new THREE.Mesh(geo, cutout(null)); m.position.set(0, FLOOR, z); m.castShadow = m.receiveShadow = true; m.rotation.x = 1.55; m.visible = false; this.world.add(m); this.rows[k] = m; }
  }
  setTex(mat, c) { const old = mat.map; mat.map = texOf(c, 8); mat.needsUpdate = true; if (old) old.dispose(); }
  name(name, letters = 99) { this.coverName = name; this.setTex(this.front.material, cover(name, letters, this.deep)); }
  mood(id, ms = 800) {
    const L = LOOK[id], s = this.sun, h = this.hemi, a = { c: s.color.clone(), i: s.intensity, hc: h.color.clone(), hi: h.intensity, k: this.candlePower, b: this.scene.background.clone() }, c = new THREE.Color(L.sun), f = new THREE.Color(L.fill), b = new THREE.Color(L.bg); this.lampWant = L.lamp;
    const set = (k) => { s.color.copy(a.c).lerp(c, k); s.intensity = lerp(a.i, L.power, k); h.color.copy(a.hc).lerp(f, k); h.intensity = lerp(a.hi, L.fillPower, k); this.candlePower = lerp(a.k, L.candle, k); this.scene.background.copy(a.b).lerp(b, k); this.scene.fog.color.copy(this.scene.background); }; if (!ms) { set(1); return null; } return tween(ms, set);
  }
  async fold(sound) { this.lamps([], 0); this.cast.forEach((m, i) => wait(i * 40).then(() => m.leave())); this.clearDice(true); await Promise.all(['near', 'mid', 'far'].map((k, i) => tween(230, (t) => { this.rows[k].rotation.x = t * 1.55; }, ease.in, i * 60))); await wait(120); for (const [k] of ROWS) this.rows[k].visible = false; this.cast.forEach((m) => m.remove()); this.cast = []; this.hero = this.foe = this.statue = this.bell = this.hung = null; void sound; }
  async unfold(art, sound) { for (const [k] of ROWS) { this.setTex(this.rows[k].material, art[k]); this.rows[k].visible = true; this.rows[k].rotation.x = 1.55; } sound('pop'); await Promise.all(ROWS.map(([k], i) => tween(460, (t) => { this.rows[k].rotation.x = 1.55 * (1 - t); }, ease.back, i * 90))); }
  // Open the book at a page.
  async open(id, { quick = false, sound = () => {} } = {}) {
    const art = paint(id); this.id = id; this.setTex(this.ground.material, art.ground); this.setTex(this.sky.material, art.sky);
    if (quick) { this.shut = 0; this.up.rotation.x = -LEAN; this.up.scale.z = 1; for (const [k] of ROWS) { this.setTex(this.rows[k].material, art[k]); this.rows[k].visible = true; this.rows[k].rotation.x = 0; } this.mood(id, 0); return; }
    sound('open'); this.mood(id, 1100); await tween(1000, (k) => { this.shut = 1 - k; this.up.rotation.x = -0.012 - k * (LEAN - 0.012); this.up.scale.z = lerp(this.deep, 1, k); }, ease.io); await this.unfold(art, sound);
  }
  async close({ sound = () => {} } = {}) { await this.fold(); this.mood('cover', 1000); wait(720).then(() => sound('close')); await tween(900, (k) => { this.shut = k; this.up.rotation.x = -LEAN + k * (LEAN - 0.012); this.up.scale.z = lerp(1, this.deep, k); }, ease.in); this.shake(0.14); this.id = ''; }
  async page(id, { sound = () => {} } = {}) {          // turn from one page to the next
    const art = paint(id); await this.fold(); this.id = id; this.turner.visible = true; this.turner.rotation.x = 0; this.turnTop.material.map = this.ground.material.map; this.ground.material.map = null; this.turnTop.material.needsUpdate = true; this.setTex(this.ground.material, art.ground); this.setTex(this.turnUnder.material, art.sky);
    this.mood(id); sound('page'); await tween(720, (k) => { this.turner.rotation.x = -k * (LEAN - 0.012); }, ease.io); const old = this.sky.material.map; this.sky.material.map = this.turnUnder.material.map; this.sky.material.needsUpdate = true; this.turnUnder.material.map = null; if (old) old.dispose(); this.turnTop.material.map?.dispose(); this.turnTop.material.map = null; this.turner.visible = false; await this.unfold(art, sound);
  }

  // The same page, changed where it stands: somebody lit the lamp.
  async repaint(id, at, bits = 'spark') { const art = paint(id); this.id = id; this.burst(at, bits, 60, { up: 6, out: 9, size: 0.42, life: 1700, g: 2 }); this.shake(0.3); this.setTex(this.ground.material, art.ground); this.setTex(this.sky.material, art.sky); for (const [k] of ROWS) this.setTex(this.rows[k].material, art[k]); await this.mood(id, 1500); }
  prepare(id) { setTimeout(() => { if (this.id !== id) paint(id); }, 900); }          // draw the next page while this one's being read

  // ---------------------------------------------------------------- who is on the page
  put(id, x, z, o) { const t = new Thing(this, id, x, z, o); this.cast.push(t); return t; }
  crowd(list, x, z) { return new Flock(list, x, z); }
  add(layers, x, z, o = {}) { const m = new Mini(this, layers, o); m.at = [x, z]; m.place(x, z); this.cast.push(m); return m; }
  // New clothes: what's new drops on from above like a cut-out, then becomes part of the figure.
  async redress(m, layers) {
    const key = (l) => JSON.stringify(l), had = new Set(m.layers.map(key)), fresh = layers.filter((l) => !had.has(key(l))); const turn = m.turn = (m.turn || 0) + 1;
    if (!fresh.length) { m.dress(layers); m.puff(); return; }
    const f = figure(fresh), k = 2.15 * m.size / 256, S = f.S * k, base = figure(layers), geo = new THREE.PlaneGeometry(S, S); geo.translate(0, S / 2 - S * (1 - base.foot) - 0.03, 0); const bit = new THREE.Mesh(geo, cutout(texOf(f.c))); bit.castShadow = true; m.body.add(bit);
    const side = (Math.random() - 0.5) * 1.2; await tween(230, (q) => { bit.position.set(side * (1 - q), (1 - q) * 2.6, 0.12 + (1 - q) * 0.9); bit.rotation.z = (1 - q) * side * 0.6; }, ease.in); bit.removeFromParent(); geo.dispose(); bit.material.map.dispose(); bit.material.dispose(); if (m.gone || m.turn !== turn) return; m.dress(layers); m.puff(); this.burst(m.chest(), 'paper', 5, { up: 1.6, out: 1.5, size: 0.13, life: 500 });
  }
  // The statue comes down on whoever is standing in front of it.
  async topple(onto) { const s = this.statue; if (!s) return; await tween(260, (k) => { s.g.rotation.x = -Math.sin(k * Math.PI) * 0.06; }, ease.lin); await tween(520, (k) => { s.body.rotation.x = k * 1.38; }, ease.in); this.shake(0.5); this.burst(onto.chest(), 'stone', 26, { up: 4, out: 3.4, size: 0.24, life: 900 }); s.body.visible = false; this.toppled = true; }
  rubble() { if (this.statue) this.statue.body.visible = false; }
  async ring() { const b = this.bell; if (!b) return; b.swing(0.42, 1700, 3); for (let i = 0; i < 3; i++) { this.burst(b.chest(), 'arcane', 16, { up: 1, out: 6, g: 0, size: 0.3, life: 800 }); this.shake(0.34 - i * 0.08); await wait(300); } }
  async dropLamp(onto) { const l = this.hung; if (!l) return; await l.swing(0.2, 260, 1); await l.drop(onto.chest()); this.shake(0.4); this.burst(onto.chest(), 'ember', 40, { up: 5, out: 4, size: 0.34, life: 1000 }); }
  wobble() { const s = this.statue; return s && tween(700, (k) => { s.body.rotation.x = Math.sin(k * 14) * 0.12 * (1 - k); }, ease.lin); }

  // ---------------------------------------------------------------- dice
  // list: [{ s: sides, n: what it shows, look }]. They land in a row at the front of the page, big ones first, and stay until cleared.
  async throwDice(list, { sound = () => {}, z = 2.55, keep = false } = {}) {
    if (!keep) this.clearDice(true); const have = this.dice.length, tall = this.deep > 1.1, big = tall ? 1.18 : 1, w = list.map((d) => SIZE[d.s] * big * 2.02), rowMax = 7.6, made = []; let rows = [[]], sum = 0; w.forEach((v, i) => { if (sum + v > rowMax) { rows.push([]); sum = 0; } rows[rows.length - 1].push(i); sum += v; });
    rows.forEach((row, ri) => { let x = -row.reduce((n, i) => n + w[i], 0) / 2; for (const i of row) { const d = makeDie(list[i].s, list[i].look), size = SIZE[d.s] * big; d.m.scale.setScalar(size); d.size = size; d.home = V(x + w[i] / 2, FLOOR + size * 0.84, this.z(z) - (rows.length - 1 - ri) * 1.45 - (keep && have ? 1.6 : 0)); x += w[i]; d.end = d.face(list[i].n, this.cam.position.clone().sub(d.home)); d.info = list[i]; made.push(d); this.dice.push(d); this.world.add(d.m); d.m.visible = false; } });
    sound('roll'); await Promise.all(made.map((d, i) => { const from = V(4.4 + Math.random(), 0, this.z(4.6)), ax = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), spin = 15 + Math.random() * 7, q = new THREE.Quaternion(); return tween(d.s === 20 ? 940 : 820, (k, r) => { d.m.visible = true; const o = ease.out(r), b = ease.bounce(r); d.m.position.set(lerp(from.x, d.home.x, o), d.home.y + (1 - b) * 2.9, lerp(from.z, d.home.z, o)); q.setFromAxisAngle(ax, (1 - o) * spin); d.m.quaternion.copy(d.end).premultiply(q); }, ease.lin, i * 45); })); sound('die'); return made;
  }
  async rethrow(i, n, sound = () => {}) { const d = this.dice[i]; if (!d) return; this.undim(d); d.end = d.face(n, this.cam.position.clone().sub(d.home)); const ax = V(0.6, 0.4, -0.5).normalize(), q = new THREE.Quaternion(); sound('roll'); await tween(900, (k, r) => { d.m.position.y = d.home.y + (1 - ease.bounce(r)) * 2.6 * Math.min(1, r * 8); q.setFromAxisAngle(ax, (1 - ease.out(r)) * 17); d.m.quaternion.copy(d.end).premultiply(q); }, ease.lin); d.m.position.copy(d.home); sound('die'); }
  dim(i) { const m = this.dice[i]?.m; if (m) tween(200, (k) => { const c = 1 - k * 0.7; m.material.color.setRGB(c, c, c); m.material.emissiveIntensity = 0.42 * (1 - k * 0.85); }); }
  undim(d) { d.m.material.color.set('#fff'); d.m.material.emissiveIntensity = 0.42; }
  cheer(i) { const d = this.dice[i]; if (d) tween(300, (k) => { d.m.scale.setScalar(d.size * (1 + Math.sin(k * Math.PI) * 0.22)); }, ease.lin); }
  clearDice(now = false) { const old = this.dice; this.dice = []; for (const d of old) { if (now) d.m.removeFromParent(); else tween(220, (k) => { d.m.scale.setScalar(d.size * (1 - k) + 0.001); }, ease.in).then(() => d.m.removeFromParent()); } }

  // ---------------------------------------------------------------- bits of paper, sparks and stone
  fxInit() {
    const spr = (draw, s = 64) => { const c = canvas(s), g = c.getContext('2d'); draw(g, s); return texOf(c); }, ic = (n, f) => spr((g) => { g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 4; drawIcon(g, n, 6, 6, 52, f); }), ball = (a, b, c) => spr((g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, a); r.addColorStop(0.32, b); r.addColorStop(1, c); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), bit = (f) => spr((g) => { g.fillStyle = f; g.beginPath(); g.moveTo(10, 14); g.lineTo(52, 8); g.lineTo(56, 44); g.lineTo(18, 54); g.fill(); g.strokeStyle = 'rgba(60,40,20,.3)'; g.lineWidth = 2; g.stroke(); });
    this.kinds = { spark: ball('#fffbe6', 'rgba(255,214,110,.9)', 'rgba(255,150,40,0)'), ember: ball('#ffe9a0', 'rgba(255,120,30,.9)', 'rgba(200,40,0,0)'), arcane: ball('#fff', 'rgba(170,140,255,.9)', 'rgba(90,60,255,0)'), holy: ball('#fff', 'rgba(255,240,170,.95)', 'rgba(255,220,90,0)'), paper: bit('#f7efdc'), red: bit('#c8402f'), stone: bit('#c9c2b2'), heart: ic('hearts', '#e85a6a'), star: ic('round-star', '#ffd75e'), zzz: ic('night-sleep', '#b9c6ff'), smoke: ball('rgba(190,190,205,.7)', 'rgba(120,120,140,.45)', 'rgba(80,80,100,0)'), dark: ball('#2a1a3e', 'rgba(20,10,34,.9)', 'rgba(10,4,20,0)'), dust: bit('#b9b2cc'), petal: bit('#ffd9e2'), note: ic('musical-notes', '#ffe39a'), axe: ic('sharp-axe', '#efe9dc'), acid: ball('#f6ffc0', 'rgba(150,226,60,.9)', 'rgba(90,180,20,0)'), orb: ball('#fff', 'rgba(110,232,255,.95)', 'rgba(255,80,190,0)'), arrow: spr((g) => { g.strokeStyle = '#ffe7b8'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, 32); g.lineTo(46, 32); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(62, 32); g.lineTo(43, 22); g.lineTo(43, 42); g.fill(); g.fillStyle = '#ff9a7a'; for (const y of [-1, 1]) { g.beginPath(); g.moveTo(18, 32); g.lineTo(3, 32 + y * 11); g.lineTo(0, 32 + y * 3); g.fill(); } }), white: bit('#f4f2fa') };
    this.bits = []; for (let i = 0; i < 110; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; this.world.add(s); this.bits.push({ s, on: false, v: V(0, 0, 0) }); }
    this.heart = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.kinds.spark, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.heart.visible = false; this.world.add(this.heart);
  }
  burst(at, kind, n = 10, o = {}) {
    if (this.still) n = Math.ceil(n / 3); const { up = 3.4, out = 2, g = 7, size = 0.3, life = 760, spread = 0.2 } = o, bright = ['spark', 'ember', 'arcane', 'holy', 'acid'].includes(kind);
    for (const b of this.bits) { if (!n) break; if (b.on) continue; n--; const a = Math.random() * 7, r = out * (0.4 + Math.random() * 0.8), m = b.s.material; b.on = true; b.t = 0; b.life = life * (0.7 + Math.random() * 0.6); b.g = g; b.spin = (Math.random() - 0.5) * 9; b.v.set(Math.cos(a) * r, up * (0.5 + Math.random() * 0.8), Math.sin(a) * r * 0.6); b.s.position.set(at.x + (Math.random() - 0.5) * spread, at.y + (Math.random() - 0.5) * spread, at.z + 0.2 + Math.random() * 0.2); if (m.map !== this.kinds[kind]) { m.map = this.kinds[kind]; m.needsUpdate = true; } m.blending = bright ? THREE.AdditiveBlending : THREE.NormalBlending; m.opacity = 1; b.s.visible = true; b.s.scale.setScalar(size * (0.7 + Math.random() * 0.6)); }
  }
  fxTick(ms) { const dt = Math.min(ms, 60) / 1000; for (const b of this.bits) { if (!b.on) continue; b.t += dt * 1000; if (b.t > b.life) { b.on = false; b.s.visible = false; continue; } b.v.y -= b.g * dt; b.s.position.addScaledVector(b.v, dt); b.s.material.rotation += b.spin * dt; const k = b.t / b.life; b.s.material.opacity = k > 0.6 ? (1 - k) / 0.4 : 1; } }
  async meteors(at, n = 9) { await Promise.all(Array.from({ length: n }, (_, i) => { const to = at.clone(); to.x += (Math.random() - 0.5) * 3.4; to.y += (Math.random() - 0.5) * 2; const from = to.clone().add(V(5 + Math.random() * 3, 8, 1)); return this.fly('ember', from, to, { ms: 420, arc: 0, delay: i * 85, size: 1.3 }).then(() => { this.shake(0.3); this.burst(to, 'ember', 9, { up: 4, out: 4, size: 0.4 }); }); })); }
  async fly(kind, a, b, { ms = 380, arc = 0.9, size = 0.5, delay = 0, aim = false } = {}) {          // aim: it points where it's going, and doesn't spin
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.kinds[kind], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); s.visible = false; this.world.add(s); await tween(ms, (k, r) => { s.visible = true; s.position.lerpVectors(a, b, k); s.position.y += Math.sin(r * Math.PI) * arc; s.position.z += 0.3; s.material.rotation = aim ? Math.atan2(b.y - a.y + Math.cos(r * Math.PI) * Math.PI * arc, b.x - a.x) : r * 5; }, ease.lin, delay); s.removeFromParent(); s.material.dispose(); }
}
export const stage = new Stage();
export { V, FLOOR, PAD };
