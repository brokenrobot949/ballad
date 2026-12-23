// One small seeded random number generator. The state lives in whatever object you hand it (as .rng), so it saves with the game.
export function next(o) {
  o.rng = (o.rng + 0x6D2B79F5) >>> 0;
  let t = o.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const int = (o, n) => Math.floor(next(o) * n);
export const pick = (o, list) => list[int(o, list.length)];
export function weighted(o, pairs) {          // [[thing, weight], ...]
  let sum = 0;
  for (const p of pairs) sum += p[1];
  let r = next(o) * sum;
  for (const p of pairs) { r -= p[1]; if (r < 0) return p[0]; }
  return pairs[pairs.length - 1][0];
}
export function shuffle(o, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = int(o, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
