// A fight: the moment before it, the fight itself, and how it ends. The rules only: no page, no clock, no Math.random.
// A battle is a plain object that can be saved at any time. Every function here changes it and returns a list of events for the screen to act out.
// b.phase says what's being waited for:
//   scene   the hero is choosing how to walk up        told    that's happened: ready to start
//   you     the hero's turn                            choose  a roll failed and something could save it
//   defend  the foe has swung: roll to defend          death   the hero is down
//   over    b.end says how: beat, statue, mercy, paid, lost
import { MOVES, STEPS, CARDS, FRIENDS } from '../../data/moves.js';
import { FOES, DIFF } from '../../data/foes.js';
import { CLASSES, ABILITIES } from '../../data/classes.js';
import { VOWS } from '../../data/past.js';
import { FIGHTS } from '../../data/fights.js';
import { BACK } from '../../data/fights10.js';
import { sheetOf, skillOf, bestOf, callName, pathOf, beastly, diceFor, practiced, layOf, smiteOf, markOf } from './hero.js';
import { die, throwDice, sum, test, settle, again } from './d20.js';

const EVEN = 40, EASY = 10, GROW = { hp: 0.12, atk: 0.34, dmg: 3 };          // the realms can be done in any order, so whoever's waiting there grows along with you
// from: what the hero brings with them, { hero, hp, embers, insp, friends, diff, team, items }. Anything missing starts full.
const beside = (from, F, id) => (F.friends ? F.friends : F.with === 'chosen' ? ['dorrie', from.team || 'bram'] : ['old', 'jory', 'snib', 'ada', 'gloam', 'inky'].includes(F.with) ? [F.with === 'old' ? 'keeper' : F.with, from.team || 'bram'] : F.with ? [...F.with] : F.approach && id !== 'tomb' ? (from.friends || []).filter((f) => f !== 'dorrie') : []);
// How a fight you've had came out, whichever chapter it was in.
export const ended = (run, id) => [...Object.values(run.past || {}), run].map((p) => p.tale?.[id]?.end).find(Boolean) || '';
const FEARS = ['maud', 'face', 'ingle', 'interest'];          // what the Night Mare comes as. If you made friends with it, it can't frighten you
const aim = (from, id, over) => { const F = FIGHTS[id]; return FOES[F.foe].atk + DIFF[(!F.level && from.diff) || 'hero'].atk + (F.knows ? from.told || 0 : 0) + Math.round(over * GROW.atk); };
export const freshen = (b, from) => { if (FIGHTS[b.id]?.level) b.hero.old = true; if (!b.fair) { b.atk = aim(from, b.id, b.over || 0); b.fair = true; } return b; };          // a fight saved before the foes' aim and damage were rebalanced
// What there is to turn back to, latest first: the chapters, with the realms in whatever order you went, and then the very first page.
const leaves = (from) => { const p = from.past || {}; return ['9', '8', ...[7, 6, 5, 4].map((n) => p[n]?.realm || ['shore', 'steps', 'stair', 'crown'][n - 4]), '3', '2', '1', '0']; };
export function newBattle(from, id, seed) {
  const F = FIGHTS[id], hero = { ...from.hero, level: F.level || from.hero.level || 1, ...(F.level ? { old: true } : {}) }, s = sheetOf(hero), f = FOES[F.foe], own = !F.level, d = DIFF[(own && from.diff) || 'hero'], over = F.at ? Math.max(0, hero.level - F.at) : 0, much = d.hp * (1 + over * GROW.hp), each = f.each ? Math.max(1, Math.round(f.each * much)) : 0, hp = each ? each * f.count : Math.round(f.hp * much);          // over: how many levels past the first time you could have come here
  return { v: 2, id, hero, rng: seed >>> 0, phase: F.approach ? 'scene' : 'told', round: 0, over, pal: from.pal || '', atk: aim(from, id, over), fair: true, far: !!F.far, free: false, foe: { id: F.foe, hp, max: hp, each, turn: 0, prone: false, frightened: 0, stunned: false, burning: 0, bare: false, small: 0, noShadow: 0, seared: false, rattled: false, tangled: 0, glow: 0, shut: false, panes: 0, sheep: 0, as: '', quiver: 0, nod: 0, care: 0, blind: 0, took: 0, grown: 0, agape: false }, lamps: F.lamps ? from.wicks ?? 4 : 0, light: true, pinched: false, heard: false, pages: F.pages || 0, leaves: F.pages ? leaves(from) : [], props: F.packs ? [...(from.load || [])] : F.props || [],          // some fights use whatever you've carried up there with you
    you: { hp: own && from.hp ? Math.min(s.hp, from.hp) : s.hp, max: s.hp, embers: own && from.embers !== null && from.embers !== undefined ? from.embers : s.embers, prone: false, caught: false, insp: own ? !!from.insp || !!pathOf(hero).noted : false, bless: false, dodge: false, shield: false, hidden: false, up: hero.prayer === 'brave' ? 'Somebody asked' : '', brave: hero.prayer === 'brave', guard: 0, cover: false, spirit: 0, spiritAs: '', aura: '', faded: false, ward: 0, coat: '', line: 0, flourish: false, potion: own ? from.items?.potion || 0 : 0, step: 0, action: 0, bonus: 0, sneaked: false, used: {}, mates: {}, good: 0, bad: 0, rage: 0, open: false, beast: 0, beastMax: 0, hearten: 0, hurts: 0, grudge: 0, calm: false, struck: false, did: '', was: '', haste: 0, warded: false, tough: 0, holes: 0, doubts: 0, holy: 0, seen: false },
    friends: beside(from, F, id), last: null, next: F.first || '', fears: F.fears ? FEARS.filter((k) => ended(from, k)).map((k) => ({ id: k, how: ended(from, k) })) : [], lit: false, warm: false, wait: null, end: '', tale: { approach: '', approachOk: false, end: '', killer: '', rose: false, twenties: 0, ones: 0, props: [], help: [], vows: 0 } };
}
export const fight = (b) => FIGHTS[b.id];
export const foeOf = (b) => FOES[b.foe.id];
export const standing = (b) => (b.foe.each ? Math.ceil(b.foe.hp / b.foe.each) : b.foe.hp > 0 ? 1 : 0);
export const ranged = (b) => !!fight(b).far;                              // does near and far matter here?

// ---------------------------------------------------------------- rolls that fail can still be saved
const blessing = (b) => (b.you.bless ? [{ s: 4, n: die(b, 4), name: 'Bless' }] : []);
const enough = (b, r) => sum(r.dmg.dice) + r.dmg.plus >= b.foe.hp * (b.foe.shut ? 2 : 1);          // it's going down anyway
const smites = (b, r, ctx) => { const m = ctx.k === 'move' && MOVES[ctx.id], y = b.you; return !!m && r.attack && r.what === 'attack' && !r.smote && m.look === 'cut' && m.use === 'action' && !!r.dmg && y.bonus > 0 && y.embers >= 1 && sheetOf(b.hero).moves.includes('smite') && !enough(b, r); };
function ways(b, r, ctx) {
  const w = []; if (r.ok) return smites(b, r, ctx) ? ['smite'] : w; const knows = sheetOf(b.hero).moves, y = b.you;
  if (r.what === 'defend') { if (y.cover) return w; if (knows.includes('shield') && !y.shield && y.embers >= 1 && r.nat !== 1 && r.total + 5 >= r.target) w.push('shield'); else if (knows.includes('uncanny') && y.embers >= 1) w.push('uncanny'); if (y.embers >= 1 && !y.beast) for (const id of knows) if (MOVES[id].deflect) w.push(id); if (knows.includes('indomitable') && !y.used.indomitable) w.push('indomitable');
    if (knows.includes('clear') && y.embers >= 1) w.push('clear'); if (knows.includes('rebuke') && y.embers >= 1 && !b.rebuke) w.push('rebuke'); if (knows.includes('counter') && y.embers >= 2 && !y.used.counter) w.push('counter'); }
  if (r.attack && r.what === 'attack' && knows.includes('seeking') && y.embers >= 1 && !r.sought) w.push('seeking');
  if (r.attack && r.what === 'attack' && knows.includes('boonAim') && (y.used.boonAim || 0) < 3) w.push('boonAim'); if (r.what !== 'death' && knows.includes('boonFate') && (y.used.boonFate || 0) < 2 && !(r.attack && r.nat === 1) && r.total + 8 >= r.target) w.push('boonFate');
  if (r.what !== 'death' && knows.includes('muse') && !y.beast && !r.mused && (y.embers >= 1 || gratis(b)) && !(r.attack && r.nat === 1) && r.total + 8 >= r.target) w.push('muse');
  if (r.what !== 'death' && knows.includes('stroke') && !y.used.stroke && !y.beast) w.push('stroke');
  if (y.insp) w.push('insp');
  return w;
}
export const gratis = (b) => pathOf(b.hero).gratis && !b.you.used.muse;          // the first one's free, for some
function offer(b, r, ctx, ev) {
  ev.push({ t: 'roll', roll: r }); const w = ways(b, r, ctx);
  if (w.length) { b.wait = { roll: r, ctx, ways: w }; b.phase = 'choose'; return ev; }
  return finish(b, r, ctx, ev);
}
export function choose(b, how) {
  if (b.phase !== 'choose') return [];
  const { roll: r, ctx } = b.wait, y = b.you, ev = []; b.wait = null;
  if (how === 'insp' && y.insp) { y.insp = false; ev.push({ t: 'insp', on: false }); again(b, r, ev); return offer(b, r, ctx, ev); }
  if (how === 'stroke' && !y.used.stroke) { y.used.stroke = 1; r.fresh = Math.max(0, r.d.indexOf(r.nat)); r.d = r.d.map(() => 20); settle(r); ev.push({ t: 'say', k: 'stroke' }); return offer(b, r, ctx, ev); }
  if (how === 'boonFate' && (y.used.boonFate || 0) < 2) { y.used.boonFate = (y.used.boonFate || 0) + 1; for (let i = 0; i < 2; i++) r.extra.push({ s: 4, n: die(b, 4), name: 'Boon of Fate' }); settle(r); ev.push({ t: 'say', k: 'boonFate' }); return offer(b, r, ctx, ev); }
  if (how === 'boonAim' && (y.used.boonAim || 0) < 3) { y.used.boonAim = (y.used.boonAim || 0) + 1; r.parts.push(['Combat Prowess', Math.max(0, r.target - r.total)]); settle(r); r.ok = true; ev.push({ t: 'say', k: 'boonAim' }); return offer(b, r, ctx, ev); }
  if (how === 'shield' && y.embers >= 1) { y.embers--; y.shield = true; r.parts.push(['Shield', 5]); settle(r); ev.push({ t: 'ember', n: y.embers }, { t: 'shield' }, { t: 'roll', roll: r, again: true }); }
  if (how === 'uncanny' && y.embers >= 1) { y.embers--; b.half = true; ev.push({ t: 'ember', n: y.embers }, { t: 'say', k: 'uncanny' }); }
  if (how === 'indomitable' && !y.used.indomitable) { y.used.indomitable = 1; r.parts.push(['Indomitable', b.hero.level]); again(b, r, ev); ev.push({ t: 'say', k: 'indomitable' }); return offer(b, r, ctx, ev); }
  if (MOVES[how]?.deflect && y.embers >= 1) { y.embers--; const dice = throwDice(b, MOVES[how].deflect), plus = modOf(b, {}); b.less = sum(dice) + plus; ev.push({ t: 'ember', n: y.embers }, { t: 'say', k: how }, { t: 'dice', dice, plus, label: MOVES[how].name }); }
  if (how === 'smite' && smites(b, r, ctx)) { r.smote = true; y.bonus--; y.embers--; const dice = throwDice(b, smiteOf(b.hero)).map((d) => ({ ...d, sneak: true })); r.dmg.dice.push(...dice); if (pathOf(b.hero).halo) y.halo = pathOf(b.hero).halo; ev.push({ t: 'ember', n: y.embers }, { t: 'smite' }, { t: 'dice', dice, plus: 0, label: MOVES.smite.name }); }
  if (how === 'clear' && y.embers >= 1) { y.embers--; b.half = true; b.hop = true; ev.push({ t: 'ember', n: y.embers }, { t: 'say', k: 'clear' }); }
  if (how === 'rebuke' && y.embers >= 1) { b.rebuke = true; spend(b, 1, ev); }
  if (how === 'counter' && y.embers >= 2 && !y.used.counter) { y.used.counter = 1; spend(b, 2, ev); ev.push({ t: 'say', k: 'counter' }); turnAside(r, MOVES.counter.name); ev.push({ t: 'roll', roll: r, again: true }); }
  if (how === 'seeking' && y.embers >= 1 && !r.sought) { y.embers--; r.sought = true; ev.push({ t: 'ember', n: y.embers }, { t: 'say', k: 'seeking' }); again(b, r, ev); return offer(b, r, ctx, ev); }
  if (how === 'muse' && (y.embers >= 1 || gratis(b))) { if (gratis(b)) y.used.muse = 1; else { y.embers--; ev.push({ t: 'ember', n: y.embers }); } r.mused = true; r.extra.push({ s: 8, n: die(b, 8), name: 'Bardic Inspiration' }); settle(r); ev.push({ t: 'muse', roll: r }); return offer(b, r, ctx, ev); }
  return finish(b, r, ctx, ev);
}
const turnAside = (r, why) => { r.parts.push([why, Math.max(0, r.target - r.total)]); settle(r); r.ok = true; };          // it was going to hit you, and now it isn't
const spend = (b, n, ev) => { b.you.embers -= n; ev.push({ t: 'ember', n: b.you.embers }); tithe(b, n, ev); };
// Somebody downstairs gives you something back for every Ember.
function tithe(b, cost, ev) { const y = b.you, n = Math.min(y.max - y.hp, cost * modOf(b, {})); if (!pathOf(b.hero).tithe || n <= 0) return; y.hp += n; ev.push({ t: 'heal', n, hp: y.hp }); color(b, ev); }
function finish(b, r, ctx, ev) {
  if (r.nat === 20) b.tale.twenties++; if (r.nat === 1) b.tale.ones++;
  return { approach: () => approached(b, ctx.id, r, ev), first: () => begin(b, r.ok ? 'you' : 'foe', ev), move: () => landed(b, ctx.id, r, ev), defend: () => defended(b, r, ev), death: () => deathSave(b, r, ev) }[ctx.k]();
}

// ---------------------------------------------------------------- before the fight
export function keepsVow(h, tags) { return tags.some((t) => VOWS[h.vow].tags.includes(t)); }
function vow(b, tags, ev) { if (!keepsVow(b.hero, tags)) return; b.tale.vows++; if (!b.you.insp) { b.you.insp = true; ev.push({ t: 'insp', on: true, vow: VOWS[b.hero.vow].name }); } }
export function approach(b, id) {
  if (b.phase !== 'scene') return [];
  const a = fight(b).approach[id], ev = []; b.tale.approach = id; vow(b, a.tags, ev);
  if (a.pays) { b.tale.approachOk = true; ev.push({ t: 'pay' }); return over(b, 'paid', ev); }
  const k = bestOf(b.hero, a.skill);
  const r = test(b, ev, { label: k.name, parts: k.parts, target: a.target, adv: k.adv }); r.what = 'check';
  return offer(b, r, { k: 'approach', id }, ev);
}
function approached(b, id, r, ev) {
  const a = fight(b).approach[id], e = r.ok ? a.good : a.bad; b.tale.approachOk = r.ok;
  ev.push({ t: 'told', text: r.ok ? a.yes : a.no, line: r.ok ? a.yesSay : a.noSay });
  if (e.fear) { b.foe.frightened = e.fear; ev.push({ t: 'cond', to: 'foe', id: 'frightened', on: true }); }
  if (e.near && b.far) { b.far = false; ev.push({ t: 'step', who: 'you', far: false, quiet: true }); }
  if (e.warm) b.warm = true; if (e.pages) b.pages = (b.pages || 0) + e.pages; if (e.upper) b.you.up = e.upper; if (e.loose) b.you.used.wobble = 1; if (e.help) b.tale.help.push(e.help);
  if (e.dark) b.foe.noShadow = e.dark; if (e.fewer) { b.foe.hp -= b.foe.each * e.fewer; b.foe.max = b.foe.hp; ev.push({ t: 'fewer', left: standing(b) }); }
  b.next = e.first || ''; b.phase = 'told'; return ev;
}
// Who goes first? Sometimes that's already settled.
export function start(b) {
  const ev = []; if (b.phase !== 'told') return ev; ev.push({ t: 'fight' });
  if (b.hero.lent === 'watch' && b.next !== 'you') { ev.push({ t: 'gift', name: 'The watch', text: 'It’s eleven minutes fast. So are you.' }); return begin(b, 'you', ev); }
  if (b.next !== 'you' && sheetOf(b.hero).moves.includes('foresight')) { ev.push({ t: 'say', k: 'foresight' }); return begin(b, 'you', ev); }
  if (b.next) return begin(b, b.next, ev);
  const s = sheetOf(b.hero), r = test(b, ev, { label: 'Who goes first?', parts: [['Dexterity', s.mod.dex]], target: EASY + foeOf(b).first, adv: [...(b.hero.people === 'elf' ? ['Quick as Light'] : []), ...(pathOf(b.hero).quick ? [pathOf(b.hero).name] : [])] }); r.what = 'first';
  return offer(b, r, { k: 'first' }, ev);
}
// She's one thing after another, for as long as there's anything left that she hasn't tried. When there isn't, she's a horse.
function becomes(b, ev) { const f = b.foe; if (f.late || !b.fears?.length || f.hp <= 0) return; const k = b.fears.shift(); b.fears.push(k); if (f.as === k.id) return; f.as = k.id; ev.push({ t: 'as', id: k.id, how: k.how }); }
export const dread = (b) => (b.foe.as && b.fears.find((k) => k.id === b.foe.as)) || null;
const friendly = (b) => dread(b)?.how === 'mercy';
function begin(b, who, ev) { const y = b.you; ev.push({ t: 'first', who }); if (who === 'foe') becomes(b, ev); if (sheetOf(b.hero).moves.includes('foresight')) { y.up = y.up || 'You saw it coming'; y.seen = true; } if (sheetOf(b.hero).moves.includes('persistent')) { y.rage = 99; ev.push({ t: 'surge', k: 'persistent' }, { t: 'cond', to: 'you', id: 'rage', on: true }); } return who === 'you' ? yourTurn(b, ev) : foeTurn(b, ev); }

// ---------------------------------------------------------------- your turn
function yourTurn(b, ev) {
  const y = b.you; b.round++; b.phase = 'you'; b.foe.took = 0; if (y.open) ev.push({ t: 'cond', to: 'you', id: 'open', on: false }); Object.assign(y, { action: 1, bonus: 1, step: ranged(b) ? 1 : 0, sneaked: false, dodge: false, shield: false, guard: 0, line: 0, mates: {}, open: false, was: y.did || '', did: '', calm: !!pathOf(b.hero).still && !y.struck, struck: false }); b.last = null; b.heard = false;
  ev.push({ t: 'turn', who: 'you', round: b.round });
  if (y.prone) { y.prone = false; y.bonus = fight(b).pages && b.pages < 2 ? 1 : 0; ev.push({ t: 'cond', to: 'you', id: 'prone', on: false }); }
  if (b.round === 1 && sheetOf(b.hero).moves.includes('reflexes')) { y.action++; y.bonus++; ev.push({ t: 'say', k: 'reflexes' }); }
  if (!y.insp && !y.used.heroic && sheetOf(b.hero).moves.includes('heroic')) { y.used.heroic = 1; y.insp = true; ev.push({ t: 'say', k: 'heroic' }, { t: 'gift', name: 'Heroic Warrior', text: 'You have Inspiration: roll any d20 again.' }); }
  if (y.holy && !--y.holy) ev.push({ t: 'cond', to: 'you', id: 'holy', on: false });
  if (y.haste) { y.haste--; y.action++; ev.push({ t: 'say', k: y.haste ? 'hasteOn' : 'hasteEnd' }); }
  y.halo = 0; y.bit = false; if (y.blur && !--y.blur) ev.push({ t: 'cond', to: 'you', id: 'blur', on: false }); if (y.innate && y.innate < 90 && !--y.innate) ev.push({ t: 'cond', to: 'you', id: 'innate', on: false }, { t: 'say', k: 'innateEnd' });
  if (y.innate && sheetOf(b.hero).moves.includes('apotheosis') && y.embers < sheetOf(b.hero).embers) { y.embers++; ev.push({ t: 'say', k: 'apotheosis' }, { t: 'ember', n: y.embers }); }
  if (foeOf(b).grows && b.round > 1) { b.foe.grown = (b.foe.grown || 0) + foeOf(b).grows; ev.push({ t: 'grown', n: b.foe.grown }); }
  if (y.tough && !--y.tough) ev.push({ t: 'cond', to: 'you', id: 'tough', on: false }, { t: 'say', k: 'stoneEnd' });
  if (y.rage && y.rage < 90 && !--y.rage) ev.push({ t: 'cond', to: 'you', id: 'rage', on: false }, { t: 'say', k: 'rageEnd' });
  if (y.hearten) { y.hearten--; const n = Math.min(y.max - y.hp, modOf(b, {})); if (n > 0) { y.hp += n; ev.push({ t: 'say', k: 'hearten' }, { t: 'heal', n, hp: y.hp }); color(b, ev); } }
  if (y.hp > 0 && y.hp <= y.max / 2 && sheetOf(b.hero).moves.includes('survivor')) { const n = 5 + Math.max(0, sheetOf(b.hero).mod.con); y.hp += n; ev.push({ t: 'say', k: 'survivor' }, { t: 'heal', n, hp: y.hp }); color(b, ev); }
  if (b.foe.quiver && !--b.foe.quiver) { const dice = throwDice(b, MOVES.quivering.quiver); ev.push({ t: 'cond', to: 'foe', id: 'quiver', on: false }, { t: 'say', k: 'quiver' }, { t: 'dice', dice, plus: 0, label: MOVES.quivering.name }); hurtFoe(b, sum(dice), 'cut', ev); if (b.foe.hp <= 0) return after(b, ev); }
  if (fight(b).pages && b.round > 1 && b.pages > 0) { b.pages--; ev.push({ t: 'leaf', n: b.pages }); }
  becomes(b, ev); return ev;
}
const notes = (b, id) => ((pathOf(b.hero).notes || []).includes(id) ? modOf(b, {}) : 0) + (id === 'blast' && sheetOf(b.hero).moves.includes('agonizing') ? modOf(b, {}) : 0) + (b.hero.kept === 'gloves' && practiced(b.hero, MOVES[id]) ? 2 : 0) + (b.hero.shape === 'keen' && practiced(b.hero, MOVES[id]) ? 3 : 0);          // the gloves they kept for you: 2 more on everything that's free. A keen blade: 3 more
export const modOf = (b, m) => sheetOf(b.hero).mod[m.by || CLASSES[b.hero.cls].attack];
export const needs = (b, m) => foeOf(b)[m.vs] - (m.vs === 'ac' ? b.foe.melted || 0 : 0);          // what you've got to roll, all told
export const bloodied = (b) => b.foe.hp > 0 && (!!b.foe.halved || b.foe.hp <= b.foe.max / 2);          // halved: it's been down to half, and it'll go on listening even if it mends

const SHIFT = ['claws', 'sitOn', 'unshape', 'dodge'];          // what a bear can do
// What could be done right now, and if not, why not.
export function moves(b) {
  const y = b.you, F = fight(b), scary = dread(b), list = [...(y.beast ? SHIFT : sheetOf(b.hero).moves), ...(b.props || F.props || [])], path = pathOf(b.hero); if (y.potion) list.push('potion'); if (y.faded) list.unshift('warm'); if (y.doubts) list.unshift('shakeOff'); if (F.lamps) { if (b.light) list.push('douse'); else list.unshift('relight'); } if (F.dark && !b.heard) list.unshift('listen'); if (F.lid && b.foe.shut) list.unshift('knockLid'); if (F.pages && b.leaves?.length) list.unshift('turnBack'); if (y.caught) list.unshift('breakFree'); if (F.mercy && bloodied(b)) list.push('mercy'); if (scary) list.unshift('only');
  return list.map((id) => {
    const m = MOVES[id].prop && path.nimble ? { ...MOVES[id], use: 'free' } : id === 'only' ? { ...MOVES[id], use: friendly(b) ? 'free' : 'bonus', target: friendly(b) ? 0 : scary.how === 'beat' ? 13 : 16 } : id === 'relight' ? { ...MOVES[id], use: b.pinched || b.lamps ? 'free' : 'bonus', short: b.pinched ? 'It’s the same one' : b.lamps ? `${b.lamps} left in the bag` : 'Undo your top button' } : id === 'turnBack' ? { ...MOVES[id], name: `Turn back to ${BACK[b.leaves[0]].name}`, short: BACK[b.leaves[0]].short, icon: BACK[b.leaves[0]].icon } : MOVES[id], cost = Math.max(0, (m.cost || 0) - (m.shape && path.wild ? 1 : 0)), f = b.foe; let why = '';
    if (m.once && (y.used[id] || 0) >= (id === 'layOn' && sheetOf(b.hero).moves.includes('restoring') ? 2 : 1)) why = 'Used'; else if (m.word && !bloodied(b)) why = 'Not till it’s down to half'; else if (m.quiver && f.quiver) why = 'Any minute now'; else if (m.use === 'auto') why = 'Waits'; else if (m.use === 'action' && !y.action) why = 'No action left'; else if (m.use === 'bonus' && !y.bonus) why = 'No bonus action left';
    else if (cost > y.embers) why = 'Not enough Embers'; else if (m.near && b.far) why = 'Too far. Close in'; else if (m.mercy && y.beast) why = 'You’re a bear'; else if ((m.heal || m.heals) && y.hp >= y.max && !(m.gain && y.embers < sheetOf(b.hero).embers)) why = 'You’re not hurt'; else if (m.rage && y.rage) why = 'You already are'; else if (m.refill && y.embers >= sheetOf(b.hero).embers) why = 'You’ve got plenty'; else if (m.deathWard && y.warded) why = 'You’ve got one'; else if (m.haste && y.haste) why = 'Already quick'; else if (m.hearten && y.hearten) why = 'Already humming'; else if (m.glow && f.glow) why = 'It’s glowing'; else if (m.blind && !m.dmg && f.blind) why = 'It can’t see'; else if (m.tough && y.tough) why = 'Already set'; else if (m.holy && y.holy) why = 'Already shining'; else if (m.tangle && f.tangled) why = 'It’s stuck'; else if (m.fear && f.frightened) why = 'Already Frightened'; else if (m.dodge && y.dodge) why = 'Already set'; else if (m.night && y.tough) why = 'Already set'; else if (m.bless && y.bless) why = 'Already blessed'; else if (m.hide && y.hidden) why = 'Already hidden'; else if (m.extra && y.action) why = 'Use your action first'; else if (m.stun && b.foe.stunned) why = 'It’s already out'; else if (m.sheep && f.sheep) why = 'It’s a sheep'; else if (m.aura && y.aura) why = id === 'nimbus' ? 'Already shining' : 'They’re already here'; else if (m.mark && f[m.mark]) why = 'You’ve picked it out'; else if ((m.favor && y.favor) || (m.sacred && y.sacred)) why = 'Already shining'; else if (m.innate && y.innate) why = 'You already are'; else if (m.blur && y.blur) why = 'Already blurred'; else if (m.soothe && f.care) why = 'It’s thinking about it'; else if (m.thorns && f.thorns) why = 'Already there'; else if (m.dominates && (f.turned || f.stunned)) why = 'It’s not itself'; else if (m.cage && f.tangled) why = 'It’s stuck'; else if (m.spirit && y.spirit) why = 'Already swinging'; else if (m.aim && y.up) why = 'You’re already set'; else if (m.misty && (b.far || y.caught)) why = y.caught ? stuck(b) : 'Already Far'; else if (m.healTo && y.hp >= Math.ceil(y.max * m.healTo)) why = 'Not hurt enough'; else if (m.coat && y.coat) why = 'It’s on the blade'; else if ((m.ward && y.ward) || (m.line && y.line)) why = 'Already up'; else if (m.double && y.cover) why = 'Somebody’s got you'; else if (m.steal && f.bare) why = 'You’ve got it'; else if (m.shrink && f.small) why = 'Already small'; else if (m.noShadow && f.noShadow > 1) why = 'No shadow';
    return { ...m, id, name: m.leaf ? m.name : callName(b.hero, id), ...(id === 'mercy' ? F.mercyAs : null), ...(id === 'only' ? { name: `“It’s only ${F.fears[scary.id].who}”`, icon: F.fears[scary.id].turn.icon, short: friendly(b) ? '3d6. You’re friends, so no roll' : MOVES.only.short } : null), dmg: diceFor(b.hero, m), cost, target: id === 'mercy' ? F.mercy : m.target, ok: b.phase === 'you' && !why, why };
  });
}
const stuck = (b) => `You’re ${fight(b).held || 'held fast'}`;          // under a cap, in a box, or in somebody's arm
export function step(b) {                                               // the one bit of walking on offer, or nothing
  if (!ranged(b) || b.phase !== 'you') return null; const y = b.you, id = b.far ? 'closeIn' : 'fallBack', clear = b.hero.cls === 'rogue' ? 'You slip away clean' : y.hidden ? 'It can’t see you' : b.foe.prone || b.foe.stunned ? 'It can’t stop you' : '', why = y.caught ? stuck(b) : !y.step ? 'You’ve moved' : '';
  return { ...STEPS[id], id, short: id === 'fallBack' && clear ? clear : STEPS[id].short, swing: id === 'fallBack' && !clear, ok: !why, why };
}
export function mates(b) {                                              // what the people beside you are offering
  const y = b.you; return b.friends.map((who) => ({ who, name: (who === 'keeper' && b.pal) || FRIENDS[who].name, cards: FRIENDS[who].cards.map((id) => { const c = CARDS[id], why = y.mates[who] ? 'Done for now' : c.once && (y.used[id] || 0) >= (pathOf(b.hero).twice ? 2 : 1) ? 'Used' : c.cover && y.cover ? 'Already set' : c.fear && b.foe.frightened ? 'Already Frightened' : c.glow && b.foe.glow ? 'It’s glowing' : c.prone && b.foe.prone ? 'Already Prone' : c.aim && y.up ? 'Already set' : c.hides && y.hidden ? 'Already hidden' : ''; return { ...c, id, ok: b.phase === 'you' && !why, why }; }) }));
}
export const anythingLeft = (b) => moves(b).some((m) => m.ok) || mates(b).some((f) => f.cards.some((c) => c.ok));
// What the next attack would get, for the screen and for the roll itself.
export function edge(b, m) {
  const adv = [], dis = [], f = b.foe, y = b.you, it = foeOf(b).many ? 'They’re' : 'It’s';
  if (m.vs !== 'will') { if (f.prone) adv.push(`${it} Prone`); if (f.stunned) adv.push(`${it} Stunned`); if (f.sheep) adv.push('It’s a sheep'); if (f.tangled) adv.push(`${it} Restrained`); if (f.glow) adv.push(b.you.used.match || fight(b).pages || b.hero.cls === 'paladin' ? `${it} lit up` : 'Faerie Fire'); if (f.blind) adv.push(`${it} Blinded`); if (f.agape) adv.push('Its lid’s up'); if (b.lit) adv.push('Guiding Bolt'); if (y.hidden) adv.push('Hidden'); if (y.up) adv.push(y.up); }
  if (y.innate) adv.push('Innate Sorcery'); if (f.marked && sheetOf(b.hero).moves.includes('precise')) adv.push('Hunter’s Mark');
  if (foeOf(b).wise && m.use === 'action' && y.was === m.id) dis.push('They’ve seen that one'); if (m.adv) adv.push(m.adv); if (y.prone) dis.push('You’re Prone'); if (y.caught) dis.push('Restrained'); if (y.faded) dis.push('Faded'); if (fight(b).lamps && b.light === false) dis.push('It’s dark');
  return { adv, dis };
}
export function walk(b) {
  const s = step(b), ev = []; if (!s || !s.ok) return ev; b.you.step = 0;
  if (s.id === 'closeIn') { b.far = false; ev.push({ t: 'step', who: 'you', far: false }); return ev; }
  if (!s.swing) { b.far = true; ev.push({ t: 'step', who: 'you', far: true }); return ev; }
  b.free = true; b.phase = 'defend'; ev.push({ t: 'windup', name: swinging(b).name, free: true }); return ev;
}
export function mate(b, id) {
  const c = mates(b).flatMap((f) => f.cards).find((x) => x.id === id), ev = [], y = b.you; if (!c || !c.ok) return ev;
  y.mates[c.who] = 1; if (c.once) y.used[id] = (y.used[id] || 0) + 1; ev.push({ t: 'mate', id, who: c.who });
  if (c.aim) y.up = c.aim; if (c.guard) { y.guard = c.guard; y.guardAs = FRIENDS[c.who].name; } if (c.cover) y.cover = c.who; if (c.flourish) y.flourish = true; if (c.hides) { y.hidden = true; ev.push({ t: 'hide', ok: true, k: 'none' }); } if (c.fear) { b.foe.frightened = c.fear; ev.push({ t: 'cond', to: 'foe', id: 'frightened', on: true }); } if (c.glow) { b.foe.glow = c.glow; ev.push({ t: 'cond', to: 'foe', id: 'glow', on: true }); } if (c.prone) knock(b, ev);
  if (c.dmg) { const dice = throwDice(b, c.dmg); ev.push({ t: 'dice', dice, plus: 0, label: (c.who === 'keeper' && b.pal) || FRIENDS[c.who].name }); hurtFoe(b, sum(dice), 'cut', ev); return after(b, ev); }
  return ev;
}
const more = (b) => (pathOf(b.hero).mend ? pathOf(b.hero).mend + b.hero.level : 0);
export function act(b, id) {
  const m = moves(b).find((x) => x.id === id), ev = []; if (!m || !m.ok) return ev; const y = b.you;
  if (m.use === 'action') y.action--; if (m.use === 'bonus') y.bonus--; if (m.cost) { spend(b, m.cost, ev); if (sheetOf(b.hero).moves.includes('boonRecall')) { const n = die(b, 4); ev.push({ t: 'dice', dice: [{ s: 4, n }], plus: 0, label: 'Spell Recall' }); if (n > 2) { y.embers += m.cost; ev.push({ t: 'say', k: 'boonRecall' }, { t: 'ember', n: y.embers }); } } } if (m.once && !m.prop) y.used[id] = (y.used[id] || 0) + 1;
  if (m.cost && !m.hic && pathOf(b.hero).hiccup) { const n = die(b, 6), up = n >= pathOf(b.hero).hiccup; ev.push({ t: 'dice', dice: [{ s: 6, n }], plus: 0, label: up ? 'Hic!' : 'No hiccup' }); if (up) { ev.push({ t: 'hic' }); spray(b, ev); } }
  if (m.extra) { y.action += m.extra === true ? 1 : m.extra; ev.push({ t: 'surge', k: id === 'quicken' ? id : '' }); return ev; }
  if (m.word) { ev.push({ t: 'say', k: id }, { t: 'strike', id, ok: true }); stun(b, ev); return ev; }
  if (m.only && !m.target) return faced(b, null, ev);
  if (m.mark) { b.foe[m.mark] = true; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'foe', id: m.mark, on: true }); return ev; }
  if (m.favor || m.sacred) { y[m.favor ? 'favor' : 'sacred'] = true; ev.push({ t: 'bless', k: id }); return ev; }
  if (m.innate) { y.innate = sheetOf(b.hero).moves.includes('incarnate') ? 99 : m.innate; ev.push({ t: 'surge', k: id }, { t: 'cond', to: 'you', id: 'innate', on: true }); return ev; }
  if (m.blur) { y.blur = m.blur; ev.push({ t: 'shield', k: id }, { t: 'cond', to: 'you', id: 'blur', on: true }); return ev; }
  if (m.thorns && !m.vs) { b.foe.thorns = id; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'foe', id, on: true }); return ev; }
  if (m.cage) { b.foe.tangled = m.cage; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'foe', id: 'tangled', on: true, k: 'cage' }); return ev; }
  if (m.dodge) { y.dodge = true; ev.push({ t: 'dodge', k: m.use === 'bonus' ? id : '' }); return ev; }
  if (m.rage) { y.rage = m.rage; ev.push({ t: 'surge', k: 'rage' }, { t: 'cond', to: 'you', id: 'rage', on: true }); return ev; }
  if (m.shape) { y.beast = y.beastMax = beastly(b.hero); ev.push({ t: 'shape', on: true, n: y.beast }); return ev; }
  if (m.unshape) { y.beast = 0; ev.push({ t: 'shape', on: false }); return ev; }
  if (m.tough) { y.tough = m.tough; ev.push({ t: 'bless', k: id }, { t: 'cond', to: 'you', id: 'tough', on: true }); return ev; }
  if (m.holy) { y.holy = m.holy; ev.push({ t: 'bless', k: id }, { t: 'cond', to: 'you', id: 'holy', on: true }); return ev; }
  if (m.listen) { b.heard = true; ev.push({ t: 'heard' }); return ev; }
  if (m.knocks) { open(b, ev); b.foe.agape = true; ev.push({ t: 'say', k: 'knock' }, { t: 'cond', to: 'foe', id: 'agape', on: true }); return ev; }
  if (m.leaf) return leafBack(b, ev);
  if (m.night) { y.tough = m.night; y.hidden = true; ev.push({ t: 'bless', k: id }, { t: 'cond', to: 'you', id: 'tough', on: true }, { t: 'hide', ok: true, k: 'none' }); return ev; }
  if (m.shake) { y.doubts = 0; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'you', id: 'doubts', on: false }); return ev; }
  if (m.douse) { b.light = false; b.pinched = true; ev.push({ t: 'lamp', on: false, how: 'douse', left: b.lamps }); return ev; }
  if (m.relight) { const how = b.pinched ? 'again' : b.lamps ? 'relight' : 'noLamp'; if (how === 'relight') b.lamps--; b.light = true; b.pinched = false; ev.push({ t: 'lamp', on: true, how, left: b.lamps }); return ev; }
  if (m.haste) { y.haste = m.haste; ev.push({ t: 'surge', k: id }); return ev; }
  if (m.deathWard) { y.warded = true; ev.push({ t: 'bless', k: id }); return ev; }
  if (m.refill) { y.embers = Math.min(sheetOf(b.hero).embers, y.embers + m.refill); ev.push({ t: 'surge', k: id }, { t: 'ember', n: y.embers }); return ev; }
  if (m.hearten && !m.skill) { y.hearten = m.hearten; ev.push({ t: 'bless', k: 'heroism' }); return ev; }
  if (m.heals) { const n = Math.min(y.max - y.hp, (m.heals === 'lay' ? layOf(b.hero) : m.heals) + more(b)); y.hp += n; ev.push({ t: 'say', k: id }, { t: 'heal', n, hp: y.hp }); color(b, ev); if (id === 'layOn' && sheetOf(b.hero).moves.includes('restoring')) letGo(b, ev); return ev; }
  if (m.leap && b.far) { b.far = false; ev.push({ t: 'step', who: 'you', far: false, quiet: true }); }
  if (m.bless) { y.bless = true; ev.push({ t: 'bless' }); return ev; }
  if (m.aim) { y.up = 'Steady aim'; y.step = 0; ev.push({ t: 'dodge', k: 'aim' }); return ev; }
  if (m.spirit) { y.spirit = 3; y.spiritAs = id; ev.push({ t: 'bless', k: id === 'spirit' ? 'spirit' : id }); return ev; }
  if (m.aura) { y.aura = id; ev.push({ t: 'bless', k: id }); return ev; }
  if (m.misty) { y.dodge = true; ev.push({ t: 'shield', k: m.misty === true ? 'misty' : m.misty }); if (ranged(b)) { b.far = true; ev.push({ t: 'step', who: 'you', far: true, quiet: true }); } return ev; }
  if (m.warm) { color(b, ev, 'warm'); return ev; }
  if (m.dark) { y.hidden = true; ev.push({ t: 'hide', ok: true, k: m.dark === true ? 'pinchOut' : m.dark }); return ev; }
  if (m.line) { y.line = m.line; y.lineAs = m.name; ev.push({ t: 'dodge', k: id }); return ev; }
  if (m.coat) { y.coat = m.coat; ev.push({ t: 'dodge', k: 'vial' }); return ev; }
  if (m.ward) { y.ward = m.ward; y.wardAs = m.name; ev.push({ t: 'bless', k: id }); return ev; }
  if (m.double) { y.cover = 'mirror'; ev.push({ t: 'shield', k: 'mirror' }); return ev; }
  if (m.healTo) { const n = Math.ceil(y.max * m.healTo) - y.hp; y.hp += n; ev.push({ t: 'say', k: m.frees ? id : 'preserve' }, { t: 'heal', n, hp: y.hp }); color(b, ev); if (m.frees) letGo(b, ev); return ev; }
  if (m.heal) { const dice = throwDice(b, m.heal), plus = (m.plus === 'mod' ? modOf(b, m) : m.plus) + more(b), n = Math.min(y.max - y.hp, sum(dice) + plus); y.hp += n; if (id === 'potion') { y.potion--; ev.push({ t: 'say', k: 'potion' }); } if (id === 'heal' || id === 'cure') ev.push({ t: 'say', k: id }); ev.push({ t: 'dice', dice, plus, label: m.name }, { t: 'heal', n, hp: y.hp }); if (m.gain) { y.embers = Math.min(sheetOf(b.hero).embers, y.embers + m.gain); ev.push({ t: 'ember', n: y.embers }); } color(b, ev); return ev; }
  if (m.skill) {
    const k = bestOf(b.hero, m.skill), adv = [...k.adv]; if (m.mercy && b.warm) adv.push(typeof b.warm === 'string' ? b.warm : fight(b).kindly || (b.id === 'tomb' ? 'You asked nicely' : 'You asked first')); if (m.mercy && b.hero.shape === 'kind') adv.push('It’s gone kind'); if (m.prop && y.used.wobble) adv.push('It’s loose'); if (m.prop && pathOf(b.hero).nimble) adv.push('Thief'); if (m.mercy) vow(b, ['spare', 'kind'], ev);
    const might = (m.prop || m.free) && k.name === 'Athletics' && sheetOf(b.hero).moves.includes('might'), r = test(b, ev, { label: k.name, parts: k.parts, target: m.target, adv, dmg: m.dmg ? { dice: [...throwDice(b, m.dmg), ...(might ? gold(b, 6, 2) : [])], plus: 0 } : null }); r.what = 'check'; if (might && !r.ok) { r.parts = [...r.parts, ['Indomitable Might', r.target - r.total]]; settle(r); } return offer(b, r, { k: 'move', id }, ev);
  }
  if (m.dmg) b.last = { name: m.name, dmg: m.dmg, plus: (m.add ? modOf(b, m) : m.plus || m.flat || 0) + notes(b, id) + angry(b, m) }; if (m.use === 'action') y.did = id;          // something may be watching what you do
  if (!m.vs) { const dice = [...cast(b, m), ...(m.chorus ? b.friends.map(() => ({ s: 6, n: die(b, 6), sneak: true })) : []), ...encore(b, m, id)], plus = m.flat + notes(b, id); ev.push({ t: 'dice', dice, plus, label: m.name }, { t: 'strike', id, ok: true }); hurtFoe(b, sum(dice) + plus, m.look, ev); if (m.prone) knock(b, ev); if (m.hic && b.foe.hp > 0) { ev.push({ t: 'hic' }); spray(b, ev); } return after(b, ev); }          // never misses
  const mod = modOf(b, m), { adv, dis } = edge(b, m), sneak = m.sneak && !y.sneaked && adv.length && !dis.length, sly = sneak ? (y.hidden && pathOf(b.hero).lurk ? 2 : 1) : 0, wet = y.coat && m.dmg ? throwDice(b, y.coat).map((d) => ({ ...d, sneak: true })) : [];
  const dmg = m.dmg ? { dice: [...cast(b, m), ...Array.from({ length: sly }, () => ({ s: 6, n: die(b, 6), sneak: true })), ...wet, ...encore(b, m, id), ...owed(b, m), ...picked(b, m, id), ...(y.brave ? gold(b, 8, 1) : [])], plus: (m.add ? mod : m.plus || 0) + notes(b, id) + angry(b, m) } : null;
  const r = test(b, ev, { label: m.name, parts: [[ABILITIES[m.by || CLASSES[b.hero.cls].attack], mod], ['Training', sheetOf(b.hero).prof], ...(y.sacred ? [['Sacred Weapon', sheetOf(b.hero).mod.cha]] : []), ...(sure(b) ? [['Glasses', sure(b)]] : []), ...(y.doubts ? [['Doubts', -y.doubts]] : [])], target: needs(b, m), vs: m.vs, adv, dis, extra: [...blessing(b), ...(y.flourish ? [{ s: 4, n: die(b, 4), name: 'Flourish' }] : [])], dmg }); r.attack = true; r.what = 'attack'; if (m.reckless) { y.open = true; ev.push({ t: 'cond', to: 'you', id: 'open', on: true }); } r.sneak = !!sneak; r.crit = keen(b); settle(r);
  if (!r.ok && b.hero.lent === 'penny' && !y.used.penny) { y.used.penny = 1; ev.push({ t: 'roll', roll: { ...r, d: [...r.d] } }, { t: 'gift', name: 'The lucky penny', text: 'It’s got a head on both sides. Roll again.' }); again(b, r, ev); }          // show the miss first, as it was: r is about to change
  y.flourish = false; y.hidden = false; y.up = ''; y.brave = false; b.lit = false;
  return offer(b, r, { k: 'move', id }, ev);
}
export const sure = (b) => (b.hero.lent === 'specs' ? 1 : 0);          // somebody's glasses: you can see what you're aiming at
const keen = (b) => (pathOf(b.hero).crit || 20) - (b.hero.hoard === 'tooth' ? 1 : 0);          // the dragon's first tooth: one more number that hits twice as hard
// The little extras some specialties add to a swing.
const gold = (b, s, n) => Array.from({ length: n }, () => ({ s, n: die(b, s), sneak: true })), axe = (m) => m.look === 'cut' || m.look === 'throw';
const angry = (b, m) => (b.you.rage && axe(m) && !m.prop ? 2 : 0);
const encore = (b, m, id) => (pathOf(b.hero).verse && m.use === 'action' && b.you.was !== id ? gold(b, 8, 1) : id === 'flurry' && sheetOf(b.hero).moves.includes('heightened') ? gold(b, 10, 1) : []);
const owed = (b, m) => { const y = b.you, p = pathOf(b.hero); return [...gold(b, 6, p.frenzy && y.rage && axe(m) ? 1 : 0), ...gold(b, 8, (p.grudge ? Math.min(3, y.grudge || 0) : 0) + (m.tally ? Math.min(m.tally, y.hurts || 0) : 0)), ...gold(b, 6, y.calm ? 2 : 0)]; };
// Dice that go off: some of them roll again, and some of them come in pairs.
function cast(b, m) {
  const dice = throwDice(b, m.dmg), at = (m.bursts || 0) - (b.you.innate && sheetOf(b.hero).moves.includes('apotheosis') ? 1 : 0);
  if (m.bursts) for (let i = 0; i < dice.length && dice.length < 14; i++) if (dice[i].n >= at) dice.push({ s: dice[i].s, n: die(b, dice[i].s), sneak: true, boom: true });
  if (m.twins && new Set(dice.map((d) => d.n)).size < dice.length) dice.push(...throwDice(b, m.twins).map((d) => ({ ...d, sneak: true, twin: true }))); return dice;
}
// What the later classes add to a hit: a mark, a hex, a bit of light, a second go at the same place.
const arrow = (m) => m.look === 'arrow' || m.look === 'volley';
const picked = (b, m, id) => { const y = b.you, f = b.foe, knows = sheetOf(b.hero).moves, p = pathOf(b.hero); return [...gold(b, 4, y.favor && (axe(m) || arrow(m)) ? 1 : 0), ...gold(b, 8, (m.look === 'cut' && m.use === 'action' && knows.includes('radiant') ? 1 : 0) + (p.wounded && m.use === 'action' && f.hp < f.max ? 1 : 0)), ...gold(b, 6, (f.marked && arrow(m) && m.use === 'action' ? markOf(b.hero) : 0) + (f.hexed ? 1 : 0)), ...(id === 'blast' && knows.includes('lifedrinker') ? gold(b, 8, 1).map((d) => ({ ...d, drunk: true })) : [])]; };
const letGo = (b, ev) => { for (const k of ['caught', 'prone', 'doubts']) if (b.you[k]) { b.you[k] = k === 'doubts' ? 0 : false; ev.push({ t: 'cond', to: 'you', id: k, on: false }); } };
// Two pages back, and there's somebody there who'd like a word.
function leafBack(b, ev) {
  const y = b.you, k = b.leaves.shift(), d = BACK[k].does, roll = (x, plus, label) => { const dice = throwDice(b, x); ev.push({ t: 'dice', dice, plus, label }); return sum(dice) + plus; }; b.pages += 2; ev.push({ t: 'back', k, n: b.pages });
  if (d.cover) y.cover = d.cover; if (d.insp) { y.insp = true; ev.push({ t: 'insp', on: true }); } if (d.bless) { y.bless = true; ev.push({ t: 'bless' }); }
  if (d.embers) { y.embers = Math.min(sheetOf(b.hero).embers, y.embers + d.embers); ev.push({ t: 'ember', n: y.embers }); }
  if (d.heal) { const n = Math.min(y.max - y.hp, roll(d.heal, d.plus, 'Hit Points')); y.hp += n; ev.push({ t: 'heal', n, hp: y.hp }); color(b, ev); }
  if (d.dmg) { hurtFoe(b, roll(d.dmg, d.plus || 0, 'From the page before'), d.look, ev); if (b.foe.hp <= 0) return after(b, ev); }
  if (d.prone) knock(b, ev); if (d.burn) ignite(b, ev); for (const [c, n] of [['glow', d.glow], ['tangled', d.tangle], ['frightened', d.fear]]) if (n) { b.foe[c] = n; ev.push({ t: 'cond', to: 'foe', id: c, on: true }); }
  return ev;
}
// You've looked at it properly. r: the roll, or nothing if you were friends already.
function faced(b, r, ev) {
  const f = b.foe, k = dread(b), ok = !r || r.ok; ev.push({ t: 'only', id: k.id, how: k.how, ok }); if (!ok) return after(b, ev);
  const dice = r ? r.dmg.dice : throwDice(b, MOVES.only.dmg); if (!r) ev.push({ t: 'dice', dice, plus: 0, label: MOVES.only.name }); b.fears = b.fears.filter((x) => x.id !== k.id); f.as = ''; ev.push({ t: 'as', id: '', last: !b.fears.length }); hurtFoe(b, sum(dice), 'talk', ev);
  if (f.hp > 0) { f.care = 1; ev.push({ t: 'cond', to: 'foe', id: 'care', on: true }); } return after(b, ev);
}
function landed(b, id, r, ev) {
  const m = MOVES[id], y = b.you, f = b.foe; if (b.phase === 'choose') b.phase = 'you';
  if (m.only) return faced(b, r, ev);
  if (m.quiver) { ev.push({ t: 'strike', id, ok: r.ok }); if (r.ok) { f.quiver = 1; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'foe', id: 'quiver', on: true }); } return after(b, ev); }
  if (m.mercy) { ev.push({ t: 'talk', ok: r.ok }); return r.ok ? over(b, 'mercy', ev) : after(b, ev); }
  if (m.steal) { if (r.ok) b.foe.bare = true; ev.push({ t: 'say', k: r.ok ? 'stealYes' : 'stealNo' }); if (r.ok) ev.push({ t: 'cond', to: 'foe', id: 'bare', on: true }); return ev; }
  if (m.hide) { y.hidden = r.ok; ev.push({ t: 'hide', ok: r.ok }); return ev; }
  if (m.free) { if (r.ok) { y.caught = false; ev.push({ t: 'cond', to: 'you', id: 'caught', on: false }); } else ev.push({ t: 'say', k: 'snag' }); return ev; }
  if (m.prop) { ev.push({ t: 'prop', id, ok: r.ok }); if (r.ok) { y.used[id] = 1; b.tale.props.push(id); if (m.noShadow) b.foe.noShadow = 99; if (m.hush) b.hush = 1; if (m.rub) b.foe.grown = 0; if (r.dmg) hurtFoe(b, sum(r.dmg.dice), m.look, ev, id); if (m.prone) knock(b, ev); if (m.burn) ignite(b, ev); if (m.stun) stun(b, ev); for (const k of ['nod', 'care']) if (m[k] && b.foe.hp > 0) { b.foe[k] = m[k]; ev.push({ t: 'cond', to: 'foe', id: k, on: true }); } if (m.care) b.warm = m.kindly; if (m.hearten) y.hearten = Math.max(y.hearten, m.hearten); if (m.rattle && b.foe.hp > 0) { b.foe.rattled = true; ev.push({ t: 'cond', to: 'foe', id: 'rattled', on: true }); } if (m.blind && b.foe.hp > 0) { b.foe.blind = m.blind; ev.push({ t: 'cond', to: 'foe', id: 'blind', on: true }); } if (m.tangle && b.foe.hp > 0) { b.foe.tangled = m.tangle; ev.push({ t: 'cond', to: 'foe', id: 'tangled', on: true }); } if (m.fear && b.foe.hp > 0) { b.foe.frightened = m.fear; ev.push({ t: 'cond', to: 'foe', id: 'frightened', on: true }); } } else y.used.wobble = 1; return after(b, ev); }
  const path = pathOf(b.hero), crit = r.ok && r.nat >= (r.crit || 20), part = !r.ok && (m.half || (path.sure && id === 'fireBolt')), burn = m.burn || (path.flare && (id === 'sacredFlame' || id === 'guidingBolt')); ev.push({ t: 'strike', id, ok: r.ok, crit, part });
  if (r.ok && m.shrink) { f.small = m.shrink; ev.push({ t: 'cond', to: 'foe', id: 'small', on: true }); return after(b, ev); } if (!r.ok && m.shrink) return ev;
  if (m.soothe || m.thorns || m.dominates) { const [k, v] = m.soothe ? ['care', m.soothe] : m.thorns ? ['thorns', id] : ['turned', true]; if (r.ok) { if (m.dominates) open(b, ev); f[k] = v; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'foe', id: m.thorns ? id : k, on: true }); } return after(b, ev); }
  if (m.melts && (f.melted || 0) < m.melts) { f.melted = m.melts; ev.push({ t: 'say', k: id }, { t: 'cond', to: 'foe', id: 'melted', on: true }); }
  if (m.sheep) { if (r.ok) { f.sheep = m.sheep; f.prone = false; ev.push({ t: 'cond', to: 'foe', id: 'sheep', on: true }); } return after(b, ev); }
  if (!r.ok && sheetOf(b.hero).moves.includes('studied')) { y.up = 'You studied it'; ev.push({ t: 'say', k: 'studied' }); }
  if (m.fear || m.tangle || m.glow || (m.blind && !m.dmg)) { const k = m.fear ? 'frightened' : m.tangle ? 'tangled' : m.glow ? 'glow' : 'blind'; if (r.ok) { f[k] = m.fear || m.tangle || m.glow || m.blind; ev.push({ t: 'cond', to: 'foe', id: k, on: true }); } return after(b, ev); }
  if (r.ok) {
    if (r.sneak) y.sneaked = true; if (r.dmg) { y.coat = ''; y.grudge = 0; y.calm = false; } if (m.stun && !r.dmg) { stun(b, ev); return after(b, ev); }
    let n = sum(r.dmg.dice) + r.dmg.plus;
    if (crit) { const more = r.dmg.dice.map((d) => ({ s: d.s, n: die(b, d.s) })); ev.push({ t: 'dice', dice: more, plus: 0, label: `Natural ${r.nat}: roll the damage again` }); n += sum(more); if (path.spark && y.embers < sheetOf(b.hero).embers) { y.embers++; ev.push({ t: 'ember', n: y.embers }); } }
    if (r.dmg.dice.some((d) => d.boom)) ev.push({ t: 'say', k: 'boom' }); else if (r.dmg.dice.some((d) => d.twin)) ev.push({ t: 'say', k: 'twins' }); y.bit = true; const lit = r.smote || (m.look === 'cut' && (y.favor || sheetOf(b.hero).moves.includes('radiant'))); if (lit) f.seared = true;
    hurtFoe(b, n, m.look, ev); for (const [k, v] of [['glow', m.glows], ['tangled', m.binds], ['frightened', m.scares]]) if (v && f.hp > 0) { f[k] = Math.max(f[k], v); ev.push({ t: 'cond', to: 'foe', id: k, on: true, k: m.binds ? id : '' }); } if (lit) color(b, ev); const sip = Math.min(y.max - y.hp, sum(r.dmg.dice.filter((d) => d.drunk))); if (sip > 0) { y.hp += sip; ev.push({ t: 'heal', n: sip, hp: y.hp }); color(b, ev); } if (m.prism && f.hp > 0) spray(b, ev); if (m.prone || (path.topple && id === 'flurry')) knock(b, ev); if (m.stun) stun(b, ev); if (m.blind && f.hp > 0) { f.blind = m.blind; ev.push({ t: 'cond', to: 'foe', id: 'blind', on: true }); } if (m.rattle && f.hp > 0 && !f.rattled) { f.rattled = true; ev.push({ t: 'cond', to: 'foe', id: 'rattled', on: true }); } if (m.lit && f.hp > 0) b.lit = true; if (burn || (crit && m.look === 'fire')) ignite(b, ev); if (LIGHT.includes(m.look)) color(b, ev);
    if (m.push && ranged(b) && f.hp > 0 && !b.far) { b.far = true; ev.push({ t: 'step', who: 'foe', far: true }); }
  } else if (part) { hurtFoe(b, Math.floor((sum(r.dmg.dice) + r.dmg.plus) / 2), m.look, ev); if (m.fells) knock(b, ev); } else if (m.graze) { ev.push({ t: 'say', k: 'graze' }); hurtFoe(b, m.add ? modOf(b, m) : m.plus, m.look, ev); }
  if (m.drink && y.hp < y.max) { const dice = throwDice(b, m.drink), n = Math.min(y.max - y.hp, sum(dice) + 2); y.hp += n; ev.push({ t: 'dice', dice, plus: 2, label: m.name }, { t: 'heal', n, hp: y.hp }); color(b, ev); }
  return after(b, ev);
}
// Prismatic Spray: a d6 for the color, and each of them does something else.
function spray(b, ev) {
  const f = b.foe, n = die(b, 6); ev.push({ t: 'dice', dice: [{ s: 6, n }], plus: 0, label: ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet'][n - 1] }, { t: 'say', k: 'prism' + n });
  if (n === 1) return ignite(b, ev); if (n === 2) return knock(b, ev); if (n === 6) return stun(b, ev);
  const k = { 3: 'blind', 4: 'tangled', 5: 'frightened' }[n]; f[k] = Math.max(f[k], 2); ev.push({ t: 'cond', to: 'foe', id: k, on: true });
}
const LIGHT = ['fire', 'holy', 'breath', 'meteor'];
function color(b, ev, k = 'warmed') { if (!b.you.faded) return; b.you.faded = false; ev.push({ t: 'say', k }, { t: 'cond', to: 'you', id: 'faded', on: false }); }          // it comes back with healing, or with fire
const open = (b, ev) => { if (b.foe.shut) { b.foe.shut = false; ev.push({ t: 'cond', to: 'foe', id: 'shut', on: false }); } };          // over it goes, and the door comes open
function knock(b, ev) { if (b.foe.hp > 0) open(b, ev); if (b.foe.hp > 0 && !b.foe.prone) { b.foe.prone = true; ev.push({ t: 'cond', to: 'foe', id: 'prone', on: true }); if (!b.foe.stunned && turnOf(b, b.foe.turn).lifts) { ev.push({ t: 'topple' }); passed(b); stun(b, ev); } } }          // on one leg, it goes right over
function stun(b, ev) { if (b.foe.hp > 0) open(b, ev); if (b.foe.hp > 0 && !b.foe.stunned) { b.foe.stunned = true; ev.push({ t: 'cond', to: 'foe', id: 'stunned', on: true }); } }
function ignite(b, ev) { if (b.foe.hp > 0) { b.foe.burning = 2; ev.push({ t: 'cond', to: 'foe', id: 'burning', on: true }); } }
function hurtFoe(b, n, look, ev, by = '') { if (b.foe.shut) n = Math.ceil(n / 2); const f = b.foe, was = f.hp, stood = standing(b); if (LIGHT.includes(look)) f.seared = true; f.hp = Math.max(0, f.hp - n); f.took = (f.took || 0) + n; ev.push({ t: 'harm', to: 'foe', n, hp: f.hp, look, fell: stood - standing(b), left: standing(b) }); if (f.hp > 0 && foeOf(b).panes) { const gone = f.hp <= f.max / 3 ? 2 : f.hp <= f.max * 2 / 3 ? 1 : 0; while ((f.panes || 0) < gone) { f.panes = (f.panes || 0) + 1; ev.push({ t: 'pane', n: f.panes }); } } if (f.hp === 0) b.tale.killer = by; else if (!f.halved && was > f.max / 2 && f.hp <= f.max / 2) { f.halved = true; ev.push({ t: 'bloodied' }); if (foeOf(b).later && !f.late) { f.late = true; f.turn = 0; f.as = ''; b.fears = []; ev.push({ t: 'late' }); if (b.pages > 2) { b.pages = 2; ev.push({ t: 'leaf', n: 2, quiet: true }); } } } }
function after(b, ev) {
  if (b.phase === 'over') return ev;
  if (b.foe.hp <= 0) { vow(b, ['finish'], ev); return over(b, fight(b).endings[b.tale.killer] ? b.tale.killer : 'beat', ev); }
  return ev;
}
export function endTurn(b) {
  if (b.phase !== 'you') return []; const ev = [], y = b.you;
  if (y.spirit) { y.spirit--; const id = y.spiritAs || 'spirit', m = MOVES[id], dice = throwDice(b, m.swells ? `${2 * (3 - y.spirit)}d6` : m.spirit === true ? '1d6' : m.spirit); ev.push({ t: 'say', k: id }, { t: 'spirit', k: id }, { t: 'dice', dice, plus: 0, label: m.name }); hurtFoe(b, sum(dice), id === 'spirit' ? 'holy' : 'cut', ev); if (b.foe.hp <= 0) return after(b, ev); }
  if (y.aura && !(ranged(b) && b.far)) { const m = MOVES[y.aura], dice = throwDice(b, m.aura); ev.push({ t: 'say', k: y.aura === 'nimbus' ? 'nimbusOn' : 'aura' }, { t: 'spirit', k: y.aura }, { t: 'dice', dice, plus: 0, label: m.name }); hurtFoe(b, sum(dice), 'holy', ev); if (b.foe.hp <= 0) return after(b, ev); }
  if (y.bit && pathOf(b.hero).badger) { const dice = throwDice(b, pathOf(b.hero).badger), plus = 0; ev.push({ t: 'say', k: 'badger' }, { t: 'spirit', k: 'badger' }, { t: 'dice', dice, plus, label: 'The badger' }); hurtFoe(b, sum(dice) + plus, 'cut', ev); if (b.foe.hp <= 0) return after(b, ev); }
  return foeTurn(b, ev);
}

// ---------------------------------------------------------------- its turn
const turnOf = (b, n) => { const F = foeOf(b), lost = (F.panes && b.foe.panes) || 0, t = b.foe.late ? F.later : lost ? F.turns.slice(0, F.turns.length - lost) : F.turns, of = t[n % t.length], a = of.as && b.foe.as ? { ...of, ...fight(b).fears[b.foe.as].turn } : of; return (b.over || lost || b.foe.grown) && a.dmg ? { ...a, plus: a.plus + (b.foe.grown || 0) + 2 * lost + Math.round(b.over * GROW.dmg * (a.heavy ? 2 : 1)) } : a; };
export function intent(b) {                                           // what's coming next. Your shadow does whatever you did last, and nothing if you hurt nobody. Something that's only any good from Far goes over your head if you're Near, so it does the first thing it knows instead
  if (fight(b).slam && b.pages <= 0) return fight(b).slam; const a = turnOf(b, b.foe.turn); if (a.reach === 'only' && ranged(b) && !b.far) return { ...turnOf(b, 0), over: a.name }; if (a.even) { const n = Math.floor(Math.min(EVEN + 8 * b.over, b.foe.took || 0) / 2); return n ? { ...a, dmg: '1d4', plus: n } : { ...a, idle: true }; } if (!a.copy) return a; if (b.foe.noShadow) return { ...turnOf(b, 0), instead: true };
  return b.last ? { ...a, dmg: b.last.dmg, plus: b.last.plus, from: b.last.name } : { ...a, idle: true };
}
function passed(b) { const f = b.foe; if (fight(b).slam && b.pages <= 0) { b.pages = fight(b).again; return; } if (turnOf(b, f.turn).copy && f.noShadow > 0 && f.noShadow < 9) f.noShadow--; f.turn++; }
export const swinging = (b) => (b.free ? turnOf(b, 0) : intent(b));          // turn your back on something and it does the first thing it knows
export const diceOf = (b, a) => (a.per ? Math.max(1, Math.ceil(standing(b) / (foeOf(b).every ? 1 : 2))) + a.per : a.dmg);
export const lands = (b, a) => !b.far || a.reach === 'far' || a.reach === 'only';                  // would it reach you from where you are?
function foeTurn(b, ev) {
  if (b.foe.agape) { b.foe.agape = false; ev.push({ t: 'cond', to: 'foe', id: 'agape', on: false }); }
  const f = b.foe, a = intent(b), hymn = foeOf(b).hymn, regen = hymn && b.hush ? 0 : foeOf(b).regen; ev.push({ t: 'turn', who: 'foe' }); if (f.glow && !--f.glow) ev.push({ t: 'cond', to: 'foe', id: 'glow', on: false });
  if (hymn && b.hush === 1) { b.hush = 2; ev.push({ t: 'say', k: 'noRegen' }); }
  if (regen && !hymn && (f.burning || f.seared)) ev.push({ t: 'say', k: 'noRegen' }); else if (regen && f.hp < f.max) { const n = Math.min(regen, f.max - f.hp); f.hp += n; ev.push({ t: 'regen', n, hp: f.hp }); } f.seared = false;
  if (f.burning) { const n = die(b, 4); f.burning--; ev.push({ t: 'burn' }); hurtFoe(b, n, 'fire', ev); if (!f.burning) ev.push({ t: 'cond', to: 'foe', id: 'burning', on: false }); if (f.hp <= 0) return after(b, ev); }
  if (f.sheep) { f.sheep--; f.prone = false; ev.push({ t: 'baa' }); if (!f.sheep) ev.push({ t: 'cond', to: 'foe', id: 'sheep', on: false }); return yourTurn(b, ev); }
  if (f.stunned) { f.stunned = false; f.prone = false; ev.push({ t: 'skip' }, { t: 'cond', to: 'foe', id: 'stunned', on: false }); return yourTurn(b, ev); }
  if (f.turned) { f.turned = false; f.prone = false; const dice = throwDice(b, MOVES.dominate.dominates); ev.push({ t: 'turned' }, { t: 'dice', dice, plus: 0, label: MOVES.dominate.name }); hurtFoe(b, sum(dice), 'cut', ev); ev.push({ t: 'cond', to: 'foe', id: 'turned', on: false }); return f.hp <= 0 ? after(b, ev) : yourTurn(b, ev); }          // it hits the nearest thing to it, and that's itself
  if (f.shut) { f.shut = false; ev.push({ t: 'cond', to: 'foe', id: 'shut', on: false }); }
  if (a.shut) { f.shut = true; ev.push({ t: 'shut' }, { t: 'cond', to: 'foe', id: 'shut', on: true }); passed(b); settleDown(b, ev); return yourTurn(b, ev); }          // it goes in, and shuts the door
  if (a.idle) { ev.push({ t: 'idle', k: a.even ? 'evenNone' : a.still ? 'still' : '' }); passed(b); settleDown(b, ev); return yourTurn(b, ev); }
  if (a.mends) { const stuck = f.prone || f.tangled, n = stuck ? 0 : Math.min(a.mends, f.max - f.hp); f.hp += n; ev.push({ t: 'mend', ok: !stuck, n, hp: f.hp }); passed(b); settleDown(b, ev); return yourTurn(b, ev); }          // it gets up, if it can
  if (a.seeks && fight(b).lamps && b.light === false) { ev.push({ t: 'past' }); passed(b); settleDown(b, ev); return yourTurn(b, ev); }          // it's looking for a light, and there isn't one
  if (!lands(b, a)) { if (a.heavy) { ev.push({ t: 'wasted' }); passed(b); settleDown(b, ev); b.far = false; ev.push({ t: 'step', who: 'foe', far: false, quiet: true }); if (a.flops) { ev.push({ t: 'say', k: 'flop' }); knock(b, ev); } return yourTurn(b, ev); } b.far = false; ev.push({ t: 'step', who: 'foe', far: false }); }
  if (f.thorns) { const dice = throwDice(b, MOVES[f.thorns].thorns); ev.push({ t: 'say', k: `${f.thorns}On` }, { t: 'thorns', k: f.thorns }, { t: 'dice', dice, plus: 0, label: MOVES[f.thorns].name }); hurtFoe(b, sum(dice), 'cut', ev); if (f.hp <= 0) return after(b, ev); }
  b.phase = 'defend'; ev.push({ t: 'windup', name: a.name, heavy: !!a.heavy, copy: !!a.copy, instead: !!a.instead, over: !!a.over, slam: !!a.slam }); return ev;
}
function settleDown(b, ev) { const f = b.foe; if (f.prone) { f.prone = false; ev.push({ t: 'cond', to: 'foe', id: 'prone', on: false }); } if (f.frightened) { f.frightened--; if (!f.frightened) ev.push({ t: 'cond', to: 'foe', id: 'frightened', on: false }); } if (f.tangled && !--f.tangled) ev.push({ t: 'cond', to: 'foe', id: 'tangled', on: false }); if (f.blind && !--f.blind) ev.push({ t: 'cond', to: 'foe', id: 'blind', on: false }); if (f.nod && !--f.nod) ev.push({ t: 'cond', to: 'foe', id: 'nod', on: false }); if (f.rattled) { f.rattled = false; ev.push({ t: 'cond', to: 'foe', id: 'rattled', on: false }); } }
export function guard(b) {               // what you'd defend with, for the screen and for the roll
  const y = b.you, f = b.foe, adv = [], dis = [], parts = [['Armor', sheetOf(b.hero).ac - 10]], it = foeOf(b).many ? 'They’re' : 'It’s';
  if (y.shield) parts.push(['Shield', 5]); if (y.guard) parts.push([y.guardAs || 'Bram', y.guard]); if (y.holes) parts.push(['Holes', -y.holes]); if (y.ward) parts.push([y.wardAs || 'Shield of Faith', y.ward]); if (y.line) parts.push([y.lineAs || 'Hold the line', y.line]); if (y.halo) parts.push(['Devotion', y.halo]); if (sheetOf(b.hero).moves.includes('auraP')) parts.push(['Your aura', 2]);
  if (y.dodge) adv.push('Dodging'); if (y.blur) adv.push('Blurred'); if (sheetOf(b.hero).moves.includes('feral') && swinging(b).heavy) adv.push('Feral Senses'); if (y.holy) adv.push('Holy Aura'); if (b.heard) adv.push('You heard it coming'); if (y.seen) adv.push('You saw it coming'); if (y.hidden) adv.push('You’re hidden'); if (f.prone) adv.push(`${it} Prone`); if (f.frightened) adv.push(`${it} Frightened`); if (f.rattled) adv.push(`${it} put off`); if (f.nod) adv.push(`${it} nodding off`); if (f.blind) adv.push(`${it} Blinded`); if (f.tangled) adv.push(`${it} Restrained`); if (y.open) dis.push('Reckless'); if (y.prone) dis.push('You’re Prone'); if (y.caught) dis.push('Restrained');
  return { parts, adv, dis, target: 12 + b.atk };
}
export function defend(b) {
  if (b.phase !== 'defend') return [];
  const a = swinging(b), g = guard(b), ev = [], r = test(b, ev, { label: 'Defend', parts: g.parts, target: g.target, adv: g.adv, dis: g.dis, extra: blessing(b), dmg: { dice: throwDice(b, diceOf(b, a)), plus: a.plus, foe: true } });
  r.attack = true; r.what = 'defend'; settle(r);
  if (!r.ok && pathOf(b.hero).reader && !b.you.used.reader) { b.you.used.reader = 1; ev.push({ t: 'roll', roll: { ...r, parts: [...r.parts], d: [...r.d] } }, { t: 'gift', name: 'Somebody Reading', text: 'They’ve tilted the book. It slides straight past you.' }); turnAside(r, 'Tilted'); ev.push({ t: 'roll', roll: r, again: true }); return finish(b, r, { k: 'defend' }, ev); }
  return offer(b, r, { k: 'defend' }, ev);
}
function defended(b, r, ev) {
  const y = b.you, f = b.foe, a = swinging(b), h = b.hero, free = b.free, half = b.half, less = b.less || 0, hop = b.hop, back = b.rebuke; b.half = false; b.less = 0; b.hop = false; b.rebuke = false; b.free = false; y.hidden = false; y.seen = false; const weak = f.bare || f.small > 0 || f.care > 0, bare = f.bare; if (!free) { passed(b); settleDown(b, ev); }
  if (f.bare) { f.bare = false; ev.push({ t: 'cond', to: 'foe', id: 'bare', on: false }); } if (f.small && !--f.small) ev.push({ t: 'cond', to: 'foe', id: 'small', on: false }); if (f.care && !--f.care) ev.push({ t: 'cond', to: 'foe', id: 'care', on: false });
  const next = () => { if (hop && ranged(b) && !b.far && !free && !y.caught) { b.far = true; ev.push({ t: 'step', who: 'you', far: true, quiet: true }); } if (!free) { if (a.flops && f.hp > 0) { ev.push({ t: 'say', k: 'flop' }); knock(b, ev); } return yourTurn(b, ev); } b.phase = 'you'; if (!y.caught && !y.prone) { b.far = true; ev.push({ t: 'step', who: 'you', far: true }); } return ev; };
  ev.push({ t: 'swing', ok: r.ok, slam: !!a.slam, heavy: !!a.heavy, crit: r.nat === 1, name: a.name, cover: !r.ok && !!y.cover, copy: !!a.copy, even: !!a.even });
  if (r.ok) {
    if (r.nat === 20) { ev.push({ t: 'say', k: 'trip' }); knock(b, ev); }
    if (pathOf(h).goat && f.hp > 0) { const dice = throwDice(b, pathOf(h).goat), plus = 0; ev.push({ t: 'say', k: 'goat' }, { t: 'spirit', k: 'goat' }, { t: 'dice', dice, plus, label: 'The goat' }); hurtFoe(b, sum(dice) + plus, 'cut', ev); if (f.hp <= 0) { b.phase = 'you'; return after(b, ev); } }
    if (y.line && !b.far && !free) { const dice = throwDice(b, MOVES.holdLine.riposte), plus = modOf(b, {}); ev.push({ t: 'riposte' }, { t: 'dice', dice, plus, label: 'You hit back' }); hurtFoe(b, sum(dice) + plus, 'cut', ev); if (f.hp <= 0) { b.phase = 'you'; return after(b, ev); } }
    return next();
  }
  if (y.cover) { const by = y.cover; y.cover = false; ev.push({ t: 'cover', by }); return next(); }
  let n = sum(r.dmg.dice) + r.dmg.plus;
  if (r.nat === 1) { const more = r.dmg.dice.map((d) => ({ s: d.s, n: die(b, d.s) })); ev.push({ t: 'dice', dice: more, plus: 0, foe: true, label: 'Natural 1: it hits twice as hard' }); n += sum(more); }
  n = Math.max(0, n - less); if (half) n = Math.floor(n / 2); if (weak) n = Math.floor(n / 2); if (y.rage || y.tough) n = Math.floor(n / 2);
  if (r.target - r.total <= 5 && n > 1 && sheetOf(h).moves.includes('evasion')) { n = Math.floor(n / 2); ev.push({ t: 'gift', name: 'Evasion', text: 'You’re mostly somewhere else. Half damage.' }); }
  if (less && !n) { ev.push({ t: 'say', k: 'allOfIt' }); return next(); }
  if (h.prayer === 'safe' && !y.used.prayer && n > 0) { y.used.prayer = 1; n = Math.floor(n / 2); ev.push({ t: 'gift', name: 'Somebody asked', text: '“Keep them safe.” Half damage.' }); }
  if (h.people === 'goliath' && !y.used.stone) { const d = die(b, 12); y.used.stone = 1; ev.push({ t: 'dice', dice: [{ s: 12, n: d }], plus: 0, label: 'Stone’s Endurance' }); n = Math.max(0, n - d); ev.push({ t: 'gift', name: 'Stone’s Endurance', text: `${d} less damage.` }); }
  if (n > 0) { y.struck = true; y.hurts = (y.hurts || 0) + 1; y.grudge = (y.grudge || 0) + 1; }
  if (y.beast) { const took = Math.min(y.beast, n); y.beast -= took; n -= took; ev.push({ t: 'harm', to: 'you', n: took, hp: y.hp, beast: y.beast, look: 'cut' }); if (!y.beast) ev.push({ t: 'shape', on: false, worn: true }); }          // the bear gets it first
  if (n || !y.beastMax) { y.hp = Math.max(0, y.hp - n); ev.push({ t: 'harm', to: 'you', n, hp: y.hp, look: 'cut' }); }
  if (h.shape === 'mended' && !y.used.mended && y.hp > 0 && y.hp <= y.max / 2) { y.used.mended = 1; y.hp += 20; ev.push({ t: 'gift', name: 'It’s mended before', text: 'It shows you how it’s done. 20 Hit Points.' }, { t: 'heal', n: 20, hp: y.hp }); }
  if (y.hp === 0 && fight(b).safe) { y.hp = Math.ceil(y.max / 2); ev.push({ t: 'say', k: 'saved' }, { t: 'heal', n: y.hp, hp: y.hp }); }
  if (y.hp === 0 && y.warded) { y.warded = false; y.hp = Math.ceil(y.max / 3); ev.push({ t: 'gift', name: 'Death Ward', text: `You were about to go down. You don’t. ${y.hp} Hit Points.` }, { t: 'heal', n: y.hp, hp: y.hp }); }
  if (y.hp === 0 && y.rage && !y.used.relentRage && sheetOf(h).moves.includes('relentRage')) { y.used.relentRage = 1; y.hp = Math.ceil(y.max / 4); ev.push({ t: 'gift', name: 'Relentless Rage', text: `You go down. You’re far too *busy* to go down. ${y.hp} Hit Points.`.replaceAll('*', '') }, { t: 'heal', n: y.hp, hp: y.hp }); }
  if (y.hp === 0 && h.people === 'orc' && !y.used.relentless) { y.used.relentless = 1; y.hp = 1; ev.push({ t: 'gift', name: 'Relentless', text: 'Not yet. 1 Hit Point.' }, { t: 'heal', n: 1, hp: 1 }); }
  if (y.hp === 0 && h.kept === 'scarf' && !y.used.scarf) { y.used.scarf = 1; y.hp = 1; ev.push({ t: 'gift', name: 'The scarf', text: 'Somebody’s got you by the scarf. 1 Hit Point.' }, { t: 'heal', n: 1, hp: 1 }); }
  if (h.people === 'tiefling' && !y.used.rebuke && n > 0) { const d = die(b, 10); y.used.rebuke = 1; ev.push({ t: 'gift', name: 'Hellish Rebuke', text: 'It wishes it hadn’t.' }, { t: 'dice', dice: [{ s: 10, n: d }], plus: 0, label: 'Hellish Rebuke' }); hurtFoe(b, d, 'fire', ev); if (f.hp <= 0) { if (y.hp === 0) y.hp = 1; b.phase = 'you'; return after(b, ev); } }
  if (back) { const dice = throwDice(b, '1d10'), plus = h.level; ev.push({ t: 'say', k: 'rebuke' }, { t: 'spirit', k: 'rebuke' }, { t: 'dice', dice, plus, label: MOVES.rebuke.name }); hurtFoe(b, sum(dice) + plus, 'fire', ev); if (f.hp <= 0) { if (y.hp === 0) y.hp = 1; b.phase = 'you'; return after(b, ev); } }
  if (n > 0 && y.hp > 0 && !free && !b.far && sheetOf(h).moves.includes('retaliate')) { const dice = throwDice(b, MOVES.retaliate.dmg); ev.push({ t: 'riposte', k: 'retaliate' }, { t: 'dice', dice, plus: 0, label: 'Retaliation' }); hurtFoe(b, sum(dice), 'cut', ev); if (f.hp <= 0) { b.phase = 'you'; return after(b, ev); } }
  if (y.hp === 0) { y.good = y.bad = 0; b.phase = 'death'; ev.push({ t: 'down' }); return ev; }
  if (bare) return next();
  if (a.fades && !free && !y.faded) { y.faded = true; ev.push({ t: 'say', k: 'fade' }, { t: 'cond', to: 'you', id: 'faded', on: true }); }
  if (a.holes && !free && y.holes < 3) { y.holes = (y.holes || 0) + 1; ev.push({ t: 'say', k: 'hole' }, { t: 'cond', to: 'you', id: 'holes', on: true }); }
  if (a.doubts && !free && (y.doubts || 0) < 3) { y.doubts = (y.doubts || 0) + 1; ev.push({ t: 'say', k: 'doubt' }, { t: 'cond', to: 'you', id: 'doubts', on: true }); }
  if (a.snuffs && !free && b.light) { b.light = false; b.pinched = false; ev.push({ t: 'lamp', on: false, how: 'snuff', left: b.lamps }); }
  if (a.eats && !free && y.embers > 0) { y.embers--; ev.push({ t: 'say', k: 'eat' }, { t: 'ember', n: y.embers }); }
  if (a.drags && !free && ranged(b) && b.far) { b.far = false; ev.push({ t: 'say', k: 'dragged' }, { t: 'step', who: 'you', far: false, quiet: true }); }
  if (a.shoves && !free && ranged(b) && !b.far) { b.far = true; ev.push({ t: 'say', k: 'shoved' }, { t: 'step', who: 'you', far: true, quiet: true }); }
  if (a.prone && !free) { y.prone = true; ev.push({ t: 'cond', to: 'you', id: 'prone', on: true }); }
  if (a.catches && !free && !hop && !y.caught) { y.caught = true; ev.push({ t: 'cond', to: 'you', id: 'caught', on: true }); }
  return next();
}

// ---------------------------------------------------------------- down, but not out
export function hold(b) {
  if (b.phase !== 'death') return [];
  const ev = [], r = test(b, ev, { label: 'Hold on', parts: [], target: EASY }); r.what = 'death'; r.raw = true; settle(r); return offer(b, r, { k: 'death' }, ev);
}
function deathSave(b, r, ev) {
  const y = b.you; b.phase = 'death'; if (r.ok) y.good += r.nat === 20 ? 3 : 1; else y.bad += r.nat === 1 ? 2 : 1; y.good = Math.min(3, y.good); y.bad = Math.min(3, y.bad);
  ev.push({ t: 'save', good: y.good, bad: y.bad, ok: r.ok });
  if (y.good >= 3) { y.hp = Math.ceil(y.max / 2); y.prone = y.caught = y.faded = false; y.rage = y.tough = y.doubts = 0; y.up = foeOf(b).many ? 'They thought you were finished' : 'It thought you were finished'; b.tale.rose = true; ev.push({ t: 'up', hp: y.hp }); return yourTurn(b, ev); }
  return y.bad >= 3 ? over(b, 'lost', ev) : ev;
}
function over(b, how, ev) { b.phase = 'over'; b.end = b.tale.end = how; ev.push({ t: 'end', how }); return ev; }
