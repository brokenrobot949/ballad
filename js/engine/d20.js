// The dice, and the one d20 roll everything goes through, in fights and out of them.
// `o` is whatever the roll belongs to (a battle or a chapter): it carries .rng and .hero.
import { int } from './rng.js';
import { sides, count } from './hero.js';
export const die = (o, s) => int(o, s) + 1;
export const throwDice = (o, d) => Array.from({ length: count(d) }, () => ({ s: sides(d), n: die(o, sides(d)) }));
export const sum = (l) => l.reduce((n, x) => n + x.n, 0);
export function d20(o, ev) { let n = die(o, 20); if (n === 1 && o.hero.people === 'halfling') { n = die(o, 20); if (ev) ev.push({ t: 'gift', name: 'Lucky', text: `A 1? No. Again: ${n}.` }); } return n; }
export function test(o, ev, { label, parts, target, adv = [], dis = [], extra = [], dmg = null, vs = '' }) {
  const mode = adv.length && !dis.length ? 'adv' : dis.length && !adv.length ? 'dis' : '', d = [d20(o, ev)]; if (mode) d.push(d20(o, ev));
  return settle({ label, parts, target, vs, mode, why: mode === 'adv' ? adv : mode === 'dis' ? dis : [], d, extra, dmg });
}
export function settle(r) {
  r.nat = r.mode === 'adv' ? Math.max(...r.d) : r.mode === 'dis' ? Math.min(...r.d) : r.d[0];
  r.total = r.nat + r.parts.reduce((n, p) => n + p[1], 0) + sum(r.extra);
  r.ok = r.attack ? (r.nat >= (r.crit || 20) || (r.nat !== 1 && r.total >= r.target)) : r.raw ? r.nat >= r.target : r.total >= r.target;
  return r;
}
export function again(o, r, ev) { const i = r.d.indexOf(Math.min(...r.d)); r.d[i] = d20(o, ev); r.fresh = i; return settle(r); }          // Inspiration: roll the worse die again
