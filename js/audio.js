// Sound: recorded effects (assets/audio/sfx), a few notes made on the spot, and music that fades from one piece to the next.
const FILES = 'back bookclose bookopen chop clang1 clang2 coins1 creak die1 die2 die3 die4 drop glass hit1 hit2 hit3 latch no page1 page2 page3 pen1 pen2 pen3 place1 place2 pop1 pop2 roll1 roll2 roll3 shatter slice1 slice2 slide1 slide2 tap thud1 thud2 thunder whoosh1 whoosh2'.split(' ');
// what the rest of the game asks for -> which files might play, and how loud
const SETS = {
  tap: [['tap'], 0.5], back: [['back'], 0.6], no: [['no'], 0.5], roll: [['roll1', 'roll2', 'roll3'], 0.9], die: [['die1', 'die2', 'die4'], 0.7],
  page: [['page1', 'page2'], 1], flip: [['page3', 'slide1'], 0.7], pop: [['pop1'], 0.8], open: [['bookopen'], 1], close: [['bookclose'], 1], land: [['place1', 'thud1'], 0.4], place: [['place1', 'place2'], 0.6], slide: [['slide1', 'slide2'], 0.5],
  thunder: [['thunder'], 0.8], shatter: [['shatter'], 0.7], glass: [['glass'], 0.5], coins: [['coins1'], 0.6],
  strike: [['slice1', 'slice2'], 0.7], hit: [['hit1', 'hit2', 'hit3'], 0.7], hurt: [['chop', 'hit3'], 0.7], block: [['clang1', 'clang2'], 0.45], fall: [['thud2', 'drop'], 0.9], pen: [['pen1', 'pen2', 'pen3'], 0.9], creak: [['creak'], 0.7], whoosh: [['whoosh1'], 0.5], breath: [['whoosh2'], 0.8], stamp: [['latch', 'thud1'], 0.8],
};
class Audio2 {
  constructor() { this.buf = {}; this.vol = { music: 0.6, sfx: 0.8 }; this.want = ''; this.now = null; this.last = {}; }
  async start() {                       // browsers only allow sound after a tap
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C(); this.fx = this.ctx.createGain(); this.mu = this.ctx.createGain(); this.fx.connect(this.ctx.destination); this.mu.connect(this.ctx.destination); this.levels();
    if (this.want) { const w = this.want; this.want = ''; this.music(w); }
    await Promise.all(FILES.map(async (f) => { try { const r = await fetch(`assets/audio/sfx/${f}.mp3`); this.buf[f] = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch { /* one missing sound shouldn't stop the game */ } }));
  }
  levels() { if (!this.ctx) return; this.fx.gain.value = this.vol.sfx; this.mu.gain.setTargetAtTime(this.vol.music * 0.62, this.ctx.currentTime, 0.1); }
  set(k, v) { this.vol[k] = v; this.levels(); if (k === 'music') { if (v === 0) this.now?.el.pause(); else if (this.now?.el.paused) this.now.el.play().catch(() => {}); } }
  play(name, { rate = 1, delay = 0, gain = 1 } = {}) {
    if (!this.ctx || !this.vol.sfx) return;
    const s = SETS[name]; if (!s) return;
    const t = this.ctx.currentTime; if (t - (this.last[name] || 0) < 0.035) return; this.last[name] = t;
    const b = this.buf[s[0][Math.floor(Math.random() * s[0].length)]]; if (!b) return;
    const n = this.ctx.createBufferSource(), g = this.ctx.createGain(); n.buffer = b; n.playbackRate.value = rate * (0.95 + Math.random() * 0.1); g.gain.value = s[1] * gain; n.connect(g).connect(this.fx); n.start(t + delay);
  }
  // a soft plucked note; notes are half-steps from A
  note(n, { at = 0, len = 0.5, vol = 0.16, type = 'triangle' } = {}) {
    if (!this.ctx || !this.vol.sfx) return;
    const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), o2 = this.ctx.createOscillator(), g = this.ctx.createGain(), f = 440 * 2 ** (n / 12);
    o.type = type; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    const q = this.ctx.createGain(); q.gain.value = 0.35; o.connect(g); o2.connect(q).connect(g); g.connect(this.fx); o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
  }
  tune(list, gap = 0.075, o = {}) { list.forEach((n, i) => this.note(n, { at: i * gap, ...o })); }
  heal() { this.tune([10, 15, 19], 0.06, { len: 0.6, vol: 0.1, type: 'sine' }); }
  good() { this.tune([3, 7, 10, 15], 0.08, { len: 0.7 }); }
  grand() { this.tune([-9, -2, 3, 7, 10, 15, 19, 22], 0.085, { len: 1.1, vol: 0.15 }); }
  bell() { for (const [n, v, l] of [[-21, 0.2, 3.6], [-9, 0.13, 2.8], [-5.8, 0.08, 2], [3, 0.06, 1.4], [8.3, 0.035, 0.9]]) this.note(n, { vol: v, len: l, type: 'sine' }); }
  whistle() { this.tune([31, 34, 31, 34, 31, 34, 33], 0.055, { len: 0.14, vol: 0.055, type: 'square' }); }
  bad() { this.tune([3, 2, -2, -5], 0.13, { len: 0.7, vol: 0.12 }); }
  music(name, loop = true) {
    if (this.want === name) return; this.want = name;
    if (!this.ctx) return;
    const old = this.now, t = this.ctx.currentTime;
    if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0, t + 0.9); setTimeout(() => { old.el.pause(); old.el.src = ''; }, 1000); }
    if (!name) { this.now = null; return; }
    const el = new Audio(`assets/audio/music/${name}.mp3`); el.loop = loop; el.preload = 'auto';
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.4); this.ctx.createMediaElementSource(el).connect(g).connect(this.mu);
    this.now = { el, g }; if (this.vol.music > 0) el.play().catch(() => {});
  }
  hush(on) { if (!this.ctx) return; if (on) { this.ctx.suspend(); this.now?.el.pause(); } else { this.ctx.resume(); if (this.now && this.vol.music > 0) this.now.el.play().catch(() => {}); } }
}
export const audio = new Audio2();
