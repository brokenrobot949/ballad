// One hero's way through a chapter: where they are, who they've helped, what they've got left. The rules only, like battle.js.
// A run is a plain object that can be saved at any time.
import { SCENES, FIRST, book } from '../../data/chapters.js';
import { PATHS } from '../../data/paths.js';
import { CLASSES, ABILITIES } from '../../data/classes.js';
import { BACKGROUNDS, PRONOUNS, VOWS } from '../../data/past.js';
import { sheetOf, bestOf, known, roomy, readied, titleOf, READY } from './hero.js';
import { test, again, settle, die, throwDice, sum } from './d20.js';
import { keepsVow } from './battle.js';

export const LAMPS = 3, WHISTLES = 3, MINUTES = 5, TRUTHS = 3;          // how long you've got in each town, one way or another. A truth always works, and somebody writes it down
export function newRun(hero, seed, diff = 'hero') {
  return { v: 1, chapter: 1, hero: { ...structuredClone(hero), level: 1, learned: [], weapon: '' }, diff, rng: seed >>> 0, at: 'mountain', hp: null, embers: null, insp: hero.people === 'human', friends: [], help: [], flags: {}, done: [], lamps: LAMPS, seen: [], vows: 0, tale: {}, wait: null, last: null, big: null };
}
// On to the next chapter. What happened in this one is put away under run.past, and the run is kept as it stood, so the chapter can be played again.
export function turnChapter(run) {
  const n = run.chapter, was = { help: run.help, tale: run.tale, big: run.big, vows: run.vows, flags: run.flags, done: run.done, said: run.said || {}, stand: run.stand || '', told: run.told || [] }, h = was.help, start = structuredClone({ ...run, start: null }); start.past = { ...(run.past || {}), [n]: was };
  Object.assign(start, { chapter: n + 1, at: FIRST[n + 1], hp: null, embers: null, insp: run.insp || run.hero.people === 'human', help: [], flags: was.flags.keep ? { keep: true } : {}, done: [], seen: [], vows: 0, tale: {}, said: {}, wait: null, last: null, big: null, sung: false, lamps: 0, whistles: 0, lifts: [], items: { ...run.items }, less: 0, team: '', stand: '', minutes: MINUTES, told: [] });
  if (was.flags.keep) helps(start, 'keep'); if (start.friends.includes('pockets')) helps(start, 'pockets');
  if (n === 1) { if (h.includes('posy')) helps(start, 'posy'); if (h.includes('mayor') || h.includes('town') || was.big?.tier === 'day') helps(start, 'restwell'); }
  if (n === 2) { for (const id of ['restwell', 'troll', 'ward', 'nine']) if (h.includes(id)) helps(start, id); if (was.big?.tier === 'blaze') helps(start, 'highmarch'); }
  start.start = structuredClone(start); return start;
}
export const replay = (run) => ({ ...structuredClone(run.start), start: run.start, diff: run.diff });
export const firstName = (h) => h.name.trim().split(/\s+/)[0];
// What the words need to know.
export const ask = (run) => ({ h: run.hero, name: firstName(run.hero), people: run.hero.people, cls: run.hero.cls, keep: BACKGROUNDS[run.hero.past].keep, P: PRONOUNS[run.hero.pro], place: BACKGROUNDS[run.hero.past].place, title: titleOf(run.hero), stand: run.past?.[2]?.stand || 'true', truths: run.told?.length || 0, then2: { tier: run.past?.[2]?.big?.tier || '', bridge: run.past?.[2]?.tale.bridge?.end || '', hounds: run.past?.[2]?.tale.hounds?.end || '', stage: run.past?.[2]?.tale.stage?.end || '', caught: !!run.past?.[2]?.flags.caught }, has: (f) => !!run.flags[f], friend: (id) => run.friends.includes(id), helped: (id) => run.help.includes(id), met: (id) => !!run.past?.[run.chapter - 1]?.help.includes(id), then: { tier: run.past?.[1]?.big?.tier || '', hill: run.past?.[1]?.tale.hill?.end || '', tomb: run.past?.[1]?.tale.tomb?.end || '' } });
export const words = (run, v) => { const t = typeof v === 'function' ? v(ask(run)) : v; return t === undefined || t === null ? [] : Array.isArray(t) ? t : [t]; };

const add = (list, x) => { if (!list.includes(x)) list.push(x); };
export const helps = (run, id) => add(run.help, id);
function vow(run, tags, ev) { if (!tags || !keepsVow(run.hero, tags)) return; run.vows++; if (!run.insp) { run.insp = true; ev.push({ t: 'insp', on: true, vow: VOWS[run.hero.vow].name }); } }

// ---------------------------------------------------------------- resting, and coming out of a fight
export function rest(run, long = false) {
  if (long) run.less = 0; const s = sheetOf(run.hero), hp = run.hp ?? s.hp, em = run.embers ?? s.embers, was = { hp, em }, top = s.embers - (run.less || 0);          // less: an Ember you gave away, until you sleep
  run.hp = long ? s.hp : Math.min(s.hp, hp + Math.ceil(s.hp / 2)); run.embers = long ? s.embers : Math.max(em, Math.min(top, em + Math.ceil(s.embers / 2)));
  return { hp: run.hp - was.hp, embers: run.embers - was.em, now: run.hp, max: s.hp };
}
export function absorb(run, b) {
  if (b.id === 'mountain') return; const s = sheetOf(run.hero), t = b.tale; run.tale[b.id] = t; run.hp = b.end === 'lost' ? Math.ceil(s.hp / 2) : Math.max(1, b.you.hp); run.embers = b.you.embers; run.insp = b.you.insp; run.vows += t.vows; t.help.forEach((h) => helps(run, h));
  if (b.id === 'tomb') { if (b.end === 'mercy') { add(run.friends, 'pockets'); helps(run, 'pockets'); } else if (b.end === 'lost') run.flags.robbed = true; else run.flags.beaten = true; if (b.end === 'statue') run.flags.flat = true; }
  if (run.items) run.items.potion = b.you.potion;
  if (b.id === 'bridge') { if (b.end === 'paid' || b.end === 'mercy') helps(run, 'troll'); if (b.end === 'paid' || b.end === 'lost') { run.less = 1; run.embers = Math.min(run.embers, s.embers - 1); } }
  if (b.id === 'hounds') { if (b.end === 'mercy') helps(run, 'hounds'); if (b.end !== 'lost' || (t.approach === 'beds' && t.approachOk)) helps(run, 'ward'); }
  if (b.id === 'wood' && b.end === 'mercy') helps(run, 'order'); if (b.id === 'butler' && b.end === 'mercy') helps(run, 'latch');
  if (b.id === 'window') { if (b.end === 'lost') { run.less = 1; run.embers = Math.min(run.embers, s.embers - 1); } else helps(run, 'gloam'); }
  if (b.id === 'hill') { if (b.end !== 'lost') helps(run, 'hill'); if (t.props.includes('bell')) helps(run, 'bell'); }
}

// ---------------------------------------------------------------- talking to people
export const spots = (run) => { const x = ask(run); return Object.entries(book(run).SPOTS).filter(([, s]) => !s.if || s.if(x)).map(([id, s]) => ({ id, ...s, been: run.done.includes(id) })); };
export function choices(run, id) {
  const x = ask(run); return SCENES[id].choices.filter((c) => !c.if || c.if(x)).map((c) => ({ ...c, target: typeof c.target === 'function' ? c.target(x) : c.target, vow: keepsVow(run.hero, c.tags || []), k: c.skill ? bestOf(run.hero, c.skill) : null, poor: !!c.cost && glow(run) < c.cost, spent: !!c.truth && (run.told?.length || 0) >= TRUTHS }));
}
const glow = (run) => run.embers ?? sheetOf(run.hero).embers;
export function pick(run, id, cid) {
  const c = choices(run, id).find((x) => x.id === cid), ev = []; if (!c || c.poor || c.spent || run.done.includes(id) || run.wait) return ev;
  vow(run, c.tags, ev); if (c.cost) { run.embers = glow(run) - c.cost; ev.push({ t: 'ember', n: run.embers }); } if (!c.skill) return settled(run, id, c, true, ev);
  const r = test(run, ev, { label: c.k.name, parts: c.k.parts, target: c.target, adv: c.k.adv }); r.what = 'check'; return offer(run, r, { k: 'scene', id, cid }, ev);
}
function offer(run, r, ctx, ev) { ev.push({ t: 'roll', roll: r }); if (run.insp && (ctx.k === 'big' ? tier(run, r.total) !== book(run).BIG.tiers[0] : !r.ok)) { run.wait = { roll: r, ctx }; return ev; } return finish(run, r, ctx, ev); }
export function choose(run, how) {
  if (!run.wait) return []; const { roll: r, ctx } = run.wait, ev = []; run.wait = null;
  if (how === 'insp' && run.insp) { run.insp = false; ev.push({ t: 'insp', on: false }); again(run, r, ev); return offer(run, r, ctx, ev); }
  return finish(run, r, ctx, ev);
}
function finish(run, r, ctx, ev) { if (ctx.k === 'big') { run.big = { total: r.total, nat: r.nat, tier: tier(run, r.total).id, dice: r.extra.length }; ev.push({ t: 'big', tier: run.big.tier }); return ev; } return settled(run, ctx.id, choices(run, ctx.id).find((c) => c.id === ctx.cid), r.ok, ev); }
function settled(run, id, c, ok, ev) {
  const o = ok ? c.yes : c.no; run.done.push(id); run.last = { id, cid: c.id, ok }; run.said = { ...run.said, [id]: { cid: c.id, ok } }; if (o.help) helps(run, o.help); if (o.flag) run.flags[o.flag] = true; if (o.join) add(run.friends, o.join); const spot = book(run).SPOTS[id]; let whistle = false;
  if (spot && run.chapter === 1) { if (!o.relight) run.lamps--; else run.flags.relit = true; } else if (run.chapter === 3) { if (spot) run.minutes--; if (c.truth) run.told.push(id); } else if (spot && !ok) { run.whistles++; whistle = true; if (run.whistles >= WHISTLES) run.flags.caught = true; }
  if (o.hurt) { const dice = throwDice(run, o.hurt), hp = run.hp ?? sheetOf(run.hero).hp; run.hp = Math.max(1, hp - sum(dice)); ev.push({ t: 'dice', dice, plus: 0, label: 'Hit Points gone', foe: true }); }
  if (id === 'dorrie') { add(run.friends, 'dorrie'); if (run.flags.warm) helps(run, 'dorrie'); } if (id === 'talkDorrie' || id === 'talkDorrie3') helps(run, 'dorrie'); if (id === 'talkInky') helps(run, 'inky');
  ev.push({ t: 'told', ok, text: words(run, o.text)[0] || '', say: words(run, o.say)[0] || '', sayFirst: Object.keys(o).indexOf('say') < Object.keys(o).indexOf('text'), help: o.help || '', join: o.join || '', relight: !!o.relight, whistle, truth: !!c.truth }); return ev;
}
export function lift(run, id) {                                          // a flap in the market
  const L = book(run).LIFTS?.[id]; if (!L || run.lifts.includes(id)) return null; run.lifts.push(id); if (L.item) run.items[L.item] = (run.items[L.item] || 0) + 1; if (L.ember) run.embers = Math.min(sheetOf(run.hero).embers - (run.less || 0), glow(run) + 1); return L;
}

// ---------------------------------------------------------------- the camp
export const lessons = (run) => { const c = CLASSES[run.hero.cls]; return [...(run.chapter > 2 ? c.third : []), ...(run.chapter > 1 ? c.later : []), ...c.learn].filter((id) => !run.hero.learned.includes(id)); };          // what could come back to you tonight
export function learn(run, id) { if (run.hero.learned.length >= run.chapter || !lessons(run).includes(id)) return false; run.hero.learned = [...run.hero.learned, id]; return true; }
export function takePath(run, id) { if (run.hero.path || PATHS[id]?.cls !== run.hero.cls) return false; run.hero.path = id; return true; }
// Which moves are ready, when you know more than there's room for.
export const crowded = (h) => known(h).filter((id) => !roomy(id)).length > READY;
export function swapReady(h, id) { const list = readied(h).filter((m) => !roomy(m)); if (list.includes(id)) { if (list.length > 1) h.ready = list.filter((m) => m !== id); } else if (known(h).includes(id) && list.length < READY) h.ready = [...list, id]; else return false; return true; }
export const cloaked = (run, id) => { run.hero.look = { ...run.hero.look, cloak: id }; run.hero.charm = 'cloak'; };          // your old cloak, out of the trunk: +1 Armor
export function stand(run, id) { const c = book(run).STANDS?.choices.find((x) => x.id === id), ev = []; if (!c || run.stand) return ev; run.stand = id; vow(run, c.tags, ev); ev.push({ t: 'stand', id }); return ev; }
// The door with a wheel in it. The right words open it. Three wrong ones do as well, but somebody hears.
export function spin(run, id) { const f = run.flags; if (f.wheel) return f.wheel; if (id === book(run).WHEEL.right) { run.insp = true; return f.wheel = 'open'; } f.tries = [...(f.tries || []), id]; return f.tries.length > 2 ? (f.wheel = 'late') : 'no'; }
// Evening clothes, and what the butler shouts.
export function wear(run, id) { run.hero.wear = id; run.hero.plain = false; }
export const titles = (run) => { const x = ask(run); return book(run).TITLES.filter((t) => t.if(x)).map((t) => ({ id: t.id, name: titleOf({ ...run.hero, title: t.id }) })); };
export const entitle = (run, id) => { run.hero.title = id; };
export const callIt = (run, name) => { run.hero.weapon = name.trim().slice(0, 22); };

// ---------------------------------------------------------------- the Big Roll: everyone you helped puts a d4 in your hand
export function helpers(run) { const x = ask(run), ids = [...run.help], HELP = book(run).HELP; if (run.vows) ids.push('vow'); return Object.keys(HELP).filter((id) => ids.includes(id)).map((id) => { const w = (v) => (typeof v === 'function' ? v(x) : v); return { id, name: w(HELP[id].name), icon: HELP[id].icon, line: w(HELP[id].line) }; }); }
export const tier = (run, n) => book(run).BIG.tiers.find((t) => n >= t.from);
export function bigRoll(run) {
  if (run.big || run.wait) return []; const BIG = book(run).BIG, ev = [], s = sheetOf(run.hero), a = CLASSES[run.hero.cls].attack;
  const r = test(run, ev, { label: BIG.name, parts: [[ABILITIES[a], s.mod[a]], ['Training', s.prof]], target: BIG.tiers[0].from, extra: helpers(run).map((h) => ({ s: 4, n: die(run, 4), name: h.name })) }); r.what = 'big'; settle(r); return offer(run, r, { k: 'big' }, ev);
}
export function levelUp(run) { const a = sheetOf(run.hero); if (run.hero.level < run.chapter + 1) run.hero.level = run.chapter + 1; const b = sheetOf(run.hero), k = (run.hero.order || CLASSES[run.hero.cls].order)[0]; run.hp = b.hp; run.embers = b.embers; return { from: a, to: b, ability: ABILITIES[k], was: a.mod[k], now: b.mod[k] }; }
