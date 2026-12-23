// One hero's way through a chapter: where they are, who they've helped, what they've got left. The rules only, like battle.js.
// A run is a plain object that can be saved at any time.
import { SPOTS, SCENES, HELP, BIG } from '../../data/chapter1.js';
import { CLASSES, ABILITIES } from '../../data/classes.js';
import { BACKGROUNDS, PRONOUNS, VOWS } from '../../data/past.js';
import { sheetOf, skillOf } from './hero.js';
import { test, again, settle, die } from './d20.js';
import { keepsVow } from './battle.js';

export const LAMPS = 3;
export function newRun(hero, seed, diff = 'hero') {
  return { v: 1, chapter: 1, hero: { ...structuredClone(hero), level: 1, learned: [], weapon: '' }, diff, rng: seed >>> 0, at: 'mountain', hp: null, embers: null, insp: hero.people === 'human', friends: [], help: [], flags: {}, done: [], lamps: LAMPS, seen: [], vows: 0, tale: {}, wait: null, last: null, big: null };
}
export const firstName = (h) => h.name.trim().split(/\s+/)[0];
// What the words need to know.
export const ask = (run) => ({ h: run.hero, name: firstName(run.hero), people: run.hero.people, cls: run.hero.cls, keep: BACKGROUNDS[run.hero.past].keep, P: PRONOUNS[run.hero.pro], has: (f) => !!run.flags[f], friend: (id) => run.friends.includes(id) });
export const words = (run, v) => { const t = typeof v === 'function' ? v(ask(run)) : v; return t === undefined || t === null ? [] : Array.isArray(t) ? t : [t]; };

const add = (list, x) => { if (!list.includes(x)) list.push(x); };
export const helps = (run, id) => add(run.help, id);
function vow(run, tags, ev) { if (!tags || !keepsVow(run.hero, tags)) return; run.vows++; if (!run.insp) { run.insp = true; ev.push({ t: 'insp', on: true, vow: VOWS[run.hero.vow].name }); } }

// ---------------------------------------------------------------- resting, and coming out of a fight
export function rest(run, long = false) {
  const s = sheetOf(run.hero), hp = run.hp ?? s.hp, em = run.embers ?? s.embers, was = { hp, em };
  run.hp = long ? s.hp : Math.min(s.hp, hp + Math.ceil(s.hp / 2)); run.embers = long ? s.embers : Math.min(s.embers, em + Math.ceil(s.embers / 2));
  return { hp: run.hp - was.hp, embers: run.embers - was.em, now: run.hp, max: s.hp };
}
export function absorb(run, b) {
  if (b.id === 'mountain') return; const s = sheetOf(run.hero), t = b.tale; run.tale[b.id] = t; run.hp = b.end === 'lost' ? Math.ceil(s.hp / 2) : Math.max(1, b.you.hp); run.embers = b.you.embers; run.insp = b.you.insp; run.vows += t.vows; t.help.forEach((h) => helps(run, h));
  if (b.id === 'tomb') { if (b.end === 'mercy') { add(run.friends, 'pockets'); helps(run, 'pockets'); } else if (b.end === 'lost') run.flags.robbed = true; else run.flags.beaten = true; if (b.end === 'statue') run.flags.flat = true; }
  if (b.id === 'hill') { if (b.end !== 'lost') helps(run, 'hill'); if (t.props.includes('bell')) helps(run, 'bell'); }
}

// ---------------------------------------------------------------- talking to people
export const spots = (run) => { const x = ask(run); return Object.entries(SPOTS).filter(([, s]) => !s.if || s.if(x)).map(([id, s]) => ({ id, ...s, been: run.done.includes(id) })); };
export function choices(run, id) {
  const x = ask(run); return SCENES[id].choices.filter((c) => !c.if || c.if(x)).map((c) => ({ ...c, vow: keepsVow(run.hero, c.tags || []), k: c.skill ? skillOf(run.hero, c.skill) : null }));
}
export function pick(run, id, cid) {
  const c = choices(run, id).find((x) => x.id === cid), ev = []; if (!c || run.done.includes(id) || run.wait) return ev;
  vow(run, c.tags, ev); if (!c.skill) return settled(run, id, c, true, ev);
  const r = test(run, ev, { label: c.k.name, parts: c.k.parts, target: c.target, adv: c.k.adv }); r.what = 'check'; return offer(run, r, { k: 'scene', id, cid }, ev);
}
function offer(run, r, ctx, ev) { ev.push({ t: 'roll', roll: r }); if (run.insp && (ctx.k === 'big' ? tier(r.total).id !== 'day' : !r.ok)) { run.wait = { roll: r, ctx }; return ev; } return finish(run, r, ctx, ev); }
export function choose(run, how) {
  if (!run.wait) return []; const { roll: r, ctx } = run.wait, ev = []; run.wait = null;
  if (how === 'insp' && run.insp) { run.insp = false; ev.push({ t: 'insp', on: false }); again(run, r, ev); return offer(run, r, ctx, ev); }
  return finish(run, r, ctx, ev);
}
function finish(run, r, ctx, ev) { if (ctx.k === 'big') { run.big = { total: r.total, nat: r.nat, tier: tier(r.total).id, dice: r.extra.length }; ev.push({ t: 'big', tier: run.big.tier }); return ev; } return settled(run, ctx.id, choices(run, ctx.id).find((c) => c.id === ctx.cid), r.ok, ev); }
function settled(run, id, c, ok, ev) {
  const o = ok ? c.yes : c.no; run.done.push(id); run.last = { id, cid: c.id, ok }; if (o.help) helps(run, o.help); if (o.flag) run.flags[o.flag] = true; if (o.join) add(run.friends, o.join); if (SPOTS[id] && !o.relight) run.lamps--; else if (SPOTS[id]) run.flags.relit = true;
  ev.push({ t: 'told', ok, text: words(run, o.text)[0] || '', say: words(run, o.say)[0] || '', sayFirst: Object.keys(o).indexOf('say') < Object.keys(o).indexOf('text'), help: o.help || '', join: o.join || '', relight: !!o.relight }); return ev;
}

// ---------------------------------------------------------------- the camp
export function learn(run, id) { if (run.hero.learned.length || !CLASSES[run.hero.cls].learn.includes(id)) return false; run.hero.learned = [id]; return true; }
export const callIt = (run, name) => { run.hero.weapon = name.trim().slice(0, 22); };

// ---------------------------------------------------------------- the Big Roll: everyone you helped puts a d4 in your hand
export function helpers(run) { const x = ask(run), ids = [...run.help]; if (run.vows) ids.push('vow'); return Object.keys(HELP).filter((id) => ids.includes(id)).map((id) => { const w = (v) => (typeof v === 'function' ? v(x) : v); return { id, name: w(HELP[id].name), icon: HELP[id].icon, line: w(HELP[id].line) }; }); }
export const tier = (n) => BIG.tiers.find((t) => n >= t.from);
export function bigRoll(run) {
  if (run.big || run.wait) return []; const ev = [], s = sheetOf(run.hero), a = CLASSES[run.hero.cls].attack;
  const r = test(run, ev, { label: BIG.name, parts: [[ABILITIES[a], s.mod[a]], ['Training', s.prof]], target: BIG.tiers[0].from, extra: helpers(run).map((h) => ({ s: 4, n: die(run, 4), name: h.name })) }); r.what = 'big'; settle(r); return offer(run, r, { k: 'big' }, ev);
}
export function levelUp(run) { const a = sheetOf(run.hero); if (run.hero.level < 2) run.hero.level = 2; const b = sheetOf(run.hero), k = (run.hero.order || CLASSES[run.hero.cls].order)[0]; run.hp = b.hp; run.embers = b.embers; return { from: a, to: b, ability: ABILITIES[k], was: a.mod[k], now: b.mod[k] }; }
