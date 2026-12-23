// Small animation helpers: tweens that return promises, all running off one clock so the whole game can be sped up at once.
const live = new Set();
export const clock = { speed: 1, now: 0 };
export const ease = {
  lin: (t) => t,
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t * t * t,
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  spring: (t) => 1 - Math.cos(t * Math.PI * 4.5) * Math.exp(-t * 6) * (1 - t),
  bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};
export function tween(ms, fn, e = ease.out, delay = 0) {
  return new Promise((done) => { live.add({ t: -delay, ms: Math.max(1, ms), fn, e, done }); });
}
export const wait = (ms) => tween(ms, () => {}, ease.lin);
export function tick(dt) {
  dt = Math.min(dt, 64) * clock.speed;
  clock.now += dt;
  for (const a of live) {
    a.t += dt;
    if (a.t < 0) continue;
    const k = Math.min(1, a.t / a.ms);
    a.fn(a.e(k), k);
    if (k >= 1) { live.delete(a); a.done(); }
  }
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const settled = () => live.size === 0;
