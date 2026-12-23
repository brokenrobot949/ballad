// A fight: the moment before it, the fight itself, and how it ends. The rules only: no page, no clock, no Math.random.
// A battle is a plain object that can be saved at any time. Every function here changes it and returns a list of events for the screen to act out.
// b.phase says what's being waited for:
//   scene   the hero is choosing how to walk up        told    that's happened: ready to start
//   you     the hero's turn                            choose  a roll failed and something could save it
//   defend  the foe has swung: roll to defend          death   the hero is down
//   over    b.end says how: beat, statue, mercy, lost
import { MOVES, STEPS, CARDS, FRIENDS } from '../../data/moves.js';
import { FOES, DIFF } from '../../data/foes.js';
import { CLASSES, ABILITIES } from '../../data/classes.js';
import { VOWS } from '../../data/past.js';
import { FIGHTS } from '../../data/fights.js';
import { sheetOf, skillOf, bestOf, callName } from './hero.js';
import { die, throwDice, sum, test, settle, again } from './d20.js';

const EASY = 10;
// from: what the hero brings with them, { hero, hp, embers, insp, friends, diff }. Anything missing starts full.
export function newBattle(from, id, seed) {
  const F = FIGHTS[id], hero = { ...from.hero, level: F.level || from.hero.level || 1 }, s = sheetOf(hero), f = FOES[F.foe], own = !F.level, d = DIFF[(own && from.diff) || 'hero'], each = f.each ? Math.max(1, Math.round(f.each * d.hp)) : 0, hp = each ? each * f.count : Math.round(f.hp * d.hp);
  return { v: 2, id, hero, rng: seed >>> 0, phase: F.approach ? 'scene' : 'told', round: 0, atk: f.atk + d.atk, far: !!F.far, free: false, foe: { id: F.foe, hp, max: hp, each, turn: 0, prone: false, frightened: 0, stunned: false, burning: 0 },
    you: { hp: own && from.hp ? Math.min(s.hp, from.hp) : s.hp, max: s.hp, embers: own && from.embers !== null && from.embers !== undefined ? from.embers : s.embers, prone: false, caught: false, insp: own ? !!from.insp : false, bless: false, dodge: false, shield: false, hidden: false, up: '', guard: 0, cover: false, spirit: 0, step: 0, action: 0, bonus: 0, sneaked: false, used: {}, mates: {}, good: 0, bad: 0 },
    friends: F.friends || (F.approach && id !== 'tomb' ? [...(from.friends || [])] : []), next: F.first || '', lit: false, warm: false, wait: null, end: '', tale: { approach: '', approachOk: false, end: '', killer: '', rose: false, twenties: 0, ones: 0, props: [], help: [], vows: 0 } };
}
export const fight = (b) => FIGHTS[b.id];
export const foeOf = (b) => FOES[b.foe.id];
export const standing = (b) => (b.foe.each ? Math.ceil(b.foe.hp / b.foe.each) : b.foe.hp > 0 ? 1 : 0);
export const ranged = (b) => !!fight(b).far;                              // does near and far matter here?

// ---------------------------------------------------------------- rolls that fail can still be saved
const blessing = (b) => (b.you.bless ? [{ s: 4, n: die(b, 4), name: 'Bless' }] : []);
function ways(b, r) {
  const w = []; if (r.ok) return w; const knows = sheetOf(b.hero).moves, y = b.you;
  if (r.what === 'defend') { if (y.cover) return w; if (knows.includes('shield') && !y.shield && y.embers >= 1 && r.nat !== 1 && r.total + 5 >= r.target) w.push('shield'); else if (knows.includes('uncanny') && y.embers >= 1) w.push('uncanny'); }
  if (y.insp) w.push('insp');
  return w;
}
function offer(b, r, ctx, ev) {
  ev.push({ t: 'roll', roll: r }); const w = ways(b, r);
  if (w.length) { b.wait = { roll: r, ctx, ways: w }; b.phase = 'choose'; return ev; }
  return finish(b, r, ctx, ev);
}
export function choose(b, how) {
  if (b.phase !== 'choose') return [];
  const { roll: r, ctx } = b.wait, y = b.you, ev = []; b.wait = null;
  if (how === 'insp' && y.insp) { y.insp = false; ev.push({ t: 'insp', on: false }); again(b, r, ev); return offer(b, r, ctx, ev); }
  if (how === 'shield' && y.embers >= 1) { y.embers--; y.shield = true; r.parts.push(['Shield', 5]); settle(r); ev.push({ t: 'ember', n: y.embers }, { t: 'shield' }, { t: 'roll', roll: r, again: true }); }
  if (how === 'uncanny' && y.embers >= 1) { y.embers--; b.half = true; ev.push({ t: 'ember', n: y.embers }, { t: 'say', k: 'uncanny' }); }
  return finish(b, r, ctx, ev);
}
function finish(b, r, ctx, ev) {
  if (r.nat === 20) b.tale.twenties++; if (r.nat === 1) b.tale.ones++;
  return { approach: () => approached(b, ctx.id, r, ev), first: () => begin(b, r.ok ? 'you' : 'foe', ev), move: () => landed(b, ctx.id, r, ev), defend: () => defended(b, r, ev), death: () => deathSave(b, r, ev) }[ctx.k]();
}

// ---------------------------------------------------------------- before the fight
export function keepsVow(h, tags) { return tags.some((t) => VOWS[h.vow].tags.includes(t)); }
function vow(b, tags, ev) { if (!keepsVow(b.hero, tags)) return; b.tale.vows++; if (!b.you.insp) { b.you.insp = true; ev.push({ t: 'insp', on: true, vow: VOWS[b.hero.vow].name }); } }
export function approach(b, id) {
  if (b.phase !== 'scene') return [];
  const a = fight(b).approach[id], k = skillOf(b.hero, a.skill), ev = []; b.tale.approach = id; vow(b, a.tags, ev);
  const r = test(b, ev, { label: k.name, parts: k.parts, target: a.target, adv: k.adv }); r.what = 'check';
  return offer(b, r, { k: 'approach', id }, ev);
}
function approached(b, id, r, ev) {
  const a = fight(b).approach[id], e = r.ok ? a.good : a.bad; b.tale.approachOk = r.ok;
  ev.push({ t: 'told', text: r.ok ? a.yes : a.no, line: r.ok ? a.yesSay : a.noSay });
  if (e.fear) { b.foe.frightened = e.fear; ev.push({ t: 'cond', to: 'foe', id: 'frightened', on: true }); }
  if (e.warm) b.warm = true; if (e.upper) b.you.up = e.upper; if (e.loose) b.you.used.wobble = 1; if (e.help) b.tale.help.push(e.help);
  b.next = e.first || ''; b.phase = 'told'; return ev;
}
// Who goes first? Sometimes that's already settled.
export function start(b) {
  const ev = []; if (b.phase !== 'told') return ev; ev.push({ t: 'fight' });
  if (b.next) return begin(b, b.next, ev);
  const s = sheetOf(b.hero), r = test(b, ev, { label: 'Who goes first?', parts: [['Dexterity', s.mod.dex]], target: EASY + foeOf(b).first, adv: b.hero.people === 'elf' ? ['Quick as Light'] : [] }); r.what = 'first';
  return offer(b, r, { k: 'first' }, ev);
}
function begin(b, who, ev) { ev.push({ t: 'first', who }); return who === 'you' ? yourTurn(b, ev) : foeTurn(b, ev); }

// ---------------------------------------------------------------- your turn
function yourTurn(b, ev) {
  const y = b.you; b.round++; b.phase = 'you'; Object.assign(y, { action: 1, bonus: 1, step: ranged(b) ? 1 : 0, sneaked: false, dodge: false, shield: false, guard: 0, mates: {} });
  ev.push({ t: 'turn', who: 'you', round: b.round });
  if (y.prone) { y.prone = false; y.bonus = 0; ev.push({ t: 'cond', to: 'you', id: 'prone', on: false }); }
  return ev;
}
export const modOf = (b, m) => sheetOf(b.hero).mod[m.by || CLASSES[b.hero.cls].attack];
export const bloodied = (b) => b.foe.hp > 0 && b.foe.hp <= b.foe.max / 2;

// What could be done right now, and if not, why not.
export function moves(b) {
  const y = b.you, F = fight(b), list = [...sheetOf(b.hero).moves, ...(F.props || [])]; if (y.caught) list.unshift('breakFree'); if (F.mercy && bloodied(b)) list.push('mercy');
  return list.map((id) => {
    const m = MOVES[id], cost = m.cost || 0; let why = '';
    if (m.once && y.used[id]) why = 'Used'; else if (m.use === 'auto') why = 'Waits'; else if (m.use === 'action' && !y.action) why = 'No action left'; else if (m.use === 'bonus' && !y.bonus) why = 'No bonus action left';
    else if (cost > y.embers) why = 'Not enough Embers'; else if (m.near && b.far) why = 'Too far. Close in'; else if (m.heal && y.hp >= y.max) why = 'You’re not hurt'; else if (m.bless && y.bless) why = 'Already blessed'; else if (m.hide && y.hidden) why = 'Already hidden'; else if (m.extra && y.action) why = 'Use your action first'; else if (m.stun && b.foe.stunned) why = 'It’s already out'; else if (m.spirit && y.spirit) why = 'Already swinging'; else if (m.aim && y.up) why = 'You’re already set'; else if (m.misty && (b.far || y.caught)) why = y.caught ? 'You’re under the cap' : 'Already Far';
    return { ...m, id, name: callName(b.hero, id), cost, target: id === 'mercy' ? F.mercy : m.target, ok: b.phase === 'you' && !why, why };
  });
}
export function step(b) {                                               // the one bit of walking on offer, or nothing
  if (!ranged(b) || b.phase !== 'you') return null; const y = b.you, id = b.far ? 'closeIn' : 'fallBack', clear = b.hero.cls === 'rogue' ? 'You slip away clean' : y.hidden ? 'It can’t see you' : b.foe.prone || b.foe.stunned ? 'It can’t stop you' : '', why = y.caught ? 'You’re under the cap' : !y.step ? 'You’ve moved' : '';
  return { ...STEPS[id], id, short: id === 'fallBack' && clear ? clear : STEPS[id].short, swing: id === 'fallBack' && !clear, ok: !why, why };
}
export function mates(b) {                                              // what the people beside you are offering
  const y = b.you; return b.friends.map((who) => ({ who, name: FRIENDS[who].name, cards: FRIENDS[who].cards.map((id) => { const c = CARDS[id], why = y.mates[who] ? 'Done for now' : c.once && y.used[id] ? 'Used' : c.prone && b.foe.prone ? 'Already Prone' : c.aim && y.up ? 'Already set' : ''; return { ...c, id, ok: b.phase === 'you' && !why, why }; }) }));
}
export const anythingLeft = (b) => moves(b).some((m) => m.ok) || mates(b).some((f) => f.cards.some((c) => c.ok));
// What the next attack would get, for the screen and for the roll itself.
export function edge(b, m) {
  const adv = [], dis = [], f = b.foe, y = b.you, it = foeOf(b).many ? 'They’re' : 'It’s';
  if (m.vs !== 'will') { if (f.prone) adv.push(`${it} Prone`); if (f.stunned) adv.push(`${it} Stunned`); if (b.lit) adv.push('Guiding Bolt'); if (y.hidden) adv.push('Hidden'); if (y.up) adv.push(y.up); }
  if (m.adv) adv.push(m.adv); if (y.prone) dis.push('You’re Prone'); if (y.caught) dis.push('Restrained');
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
  y.mates[c.who] = 1; if (c.once) y.used[id] = 1; ev.push({ t: 'mate', id, who: c.who });
  if (c.aim) y.up = c.aim; if (c.guard) y.guard = c.guard; if (c.cover) y.cover = true; if (c.prone) knock(b, ev);
  if (c.dmg) { const dice = throwDice(b, c.dmg); ev.push({ t: 'dice', dice, plus: 0, label: FRIENDS[c.who].name }); hurtFoe(b, sum(dice), 'cut', ev); return after(b, ev); }
  return ev;
}
export function act(b, id) {
  const m = moves(b).find((x) => x.id === id), ev = []; if (!m || !m.ok) return ev; const y = b.you;
  if (m.use === 'action') y.action--; if (m.use === 'bonus') y.bonus--; if (m.cost) { y.embers -= m.cost; ev.push({ t: 'ember', n: y.embers }); } if (m.once && !m.prop) y.used[id] = 1;
  if (m.extra) { y.action += m.extra === true ? 1 : m.extra; ev.push({ t: 'surge' }); return ev; }
  if (m.dodge) { y.dodge = true; ev.push({ t: 'dodge' }); return ev; }
  if (m.bless) { y.bless = true; ev.push({ t: 'bless' }); return ev; }
  if (m.aim) { y.up = 'Steady aim'; y.step = 0; ev.push({ t: 'dodge', k: 'aim' }); return ev; }
  if (m.spirit) { y.spirit = 3; ev.push({ t: 'bless', k: 'spirit' }); return ev; }
  if (m.misty) { y.dodge = true; ev.push({ t: 'shield', k: 'misty' }); if (ranged(b)) { b.far = true; ev.push({ t: 'step', who: 'you', far: true, quiet: true }); } return ev; }
  if (m.heal) { const dice = throwDice(b, m.heal), plus = m.plus === 'mod' ? modOf(b, m) : m.plus, n = Math.min(y.max - y.hp, sum(dice) + plus); y.hp += n; ev.push({ t: 'dice', dice, plus, label: m.name }, { t: 'heal', n, hp: y.hp }); return ev; }
  if (m.skill) {
    const k = bestOf(b.hero, m.skill), adv = [...k.adv]; if (m.mercy && b.warm) adv.push(b.id === 'tomb' ? 'You asked nicely' : 'You asked first'); if (m.prop && y.used.wobble) adv.push('It’s loose'); if (m.mercy) vow(b, ['spare', 'kind'], ev);
    const r = test(b, ev, { label: k.name, parts: k.parts, target: m.target, adv, dmg: m.dmg ? { dice: throwDice(b, m.dmg), plus: 0 } : null }); r.what = 'check'; return offer(b, r, { k: 'move', id }, ev);
  }
  if (!m.vs) { const dice = throwDice(b, m.dmg); ev.push({ t: 'dice', dice, plus: m.flat, label: m.name }, { t: 'strike', id, ok: true }); hurtFoe(b, sum(dice) + m.flat, m.look, ev); return after(b, ev); }          // never misses
  const mod = modOf(b, m), { adv, dis } = edge(b, m), sneak = m.sneak && !y.sneaked && adv.length && !dis.length;
  const dmg = m.dmg ? { dice: [...throwDice(b, m.dmg), ...(sneak ? [{ s: 6, n: die(b, 6), sneak: true }] : [])], plus: m.add ? mod : m.plus || 0 } : null;
  const r = test(b, ev, { label: m.name, parts: [[ABILITIES[m.by || CLASSES[b.hero.cls].attack], mod], ['Training', sheetOf(b.hero).prof]], target: foeOf(b)[m.vs], vs: m.vs, adv, dis, extra: blessing(b), dmg }); r.attack = true; r.what = 'attack'; r.sneak = !!sneak; settle(r);
  y.hidden = false; y.up = ''; b.lit = false;
  return offer(b, r, { k: 'move', id }, ev);
}
function landed(b, id, r, ev) {
  const m = MOVES[id], y = b.you, f = b.foe; if (b.phase === 'choose') b.phase = 'you';
  if (m.mercy) { ev.push({ t: 'talk', ok: r.ok }); return r.ok ? over(b, 'mercy', ev) : after(b, ev); }
  if (m.hide) { y.hidden = r.ok; ev.push({ t: 'hide', ok: r.ok }); return ev; }
  if (m.free) { if (r.ok) { y.caught = false; ev.push({ t: 'cond', to: 'you', id: 'caught', on: false }); } else ev.push({ t: 'say', k: 'snag' }); return ev; }
  if (m.prop) { ev.push({ t: 'prop', id, ok: r.ok }); if (r.ok) { y.used[id] = 1; b.tale.props.push(id); hurtFoe(b, sum(r.dmg.dice), m.look, ev, id); if (m.prone) knock(b, ev); if (m.burn) ignite(b, ev); if (m.stun) stun(b, ev); } else y.used.wobble = 1; return after(b, ev); }
  const crit = r.ok && r.nat === 20; ev.push({ t: 'strike', id, ok: r.ok, crit });
  if (r.ok) {
    if (r.sneak) y.sneaked = true; if (m.stun) { stun(b, ev); return after(b, ev); }
    let n = sum(r.dmg.dice) + r.dmg.plus;
    if (crit) { const more = r.dmg.dice.map((d) => ({ s: d.s, n: die(b, d.s) })); ev.push({ t: 'dice', dice: more, plus: 0, label: 'Natural 20: roll the damage again' }); n += sum(more); }
    hurtFoe(b, n, m.look, ev); if (m.prone) knock(b, ev); if (m.lit && f.hp > 0) b.lit = true; if (m.burn || (crit && m.look === 'fire')) ignite(b, ev);
    if (m.push && ranged(b) && f.hp > 0 && !b.far) { b.far = true; ev.push({ t: 'step', who: 'foe', far: true }); }
  } else if (m.half) hurtFoe(b, Math.floor((sum(r.dmg.dice) + r.dmg.plus) / 2), m.look, ev); else if (m.graze) { ev.push({ t: 'say', k: 'graze' }); hurtFoe(b, m.add ? modOf(b, m) : m.plus, m.look, ev); }
  return after(b, ev);
}
function knock(b, ev) { if (b.foe.hp > 0 && !b.foe.prone) { b.foe.prone = true; ev.push({ t: 'cond', to: 'foe', id: 'prone', on: true }); } }
function stun(b, ev) { if (b.foe.hp > 0 && !b.foe.stunned) { b.foe.stunned = true; ev.push({ t: 'cond', to: 'foe', id: 'stunned', on: true }); } }
function ignite(b, ev) { if (b.foe.hp > 0) { b.foe.burning = 2; ev.push({ t: 'cond', to: 'foe', id: 'burning', on: true }); } }
function hurtFoe(b, n, look, ev, by = '') { const f = b.foe, was = f.hp, stood = standing(b); f.hp = Math.max(0, f.hp - n); ev.push({ t: 'harm', to: 'foe', n, hp: f.hp, look, fell: stood - standing(b), left: standing(b) }); if (f.hp === 0) b.tale.killer = by; else if (was > f.max / 2 && f.hp <= f.max / 2) ev.push({ t: 'bloodied' }); }
function after(b, ev) {
  if (b.phase === 'over') return ev;
  if (b.foe.hp <= 0) { vow(b, ['finish'], ev); return over(b, fight(b).endings[b.tale.killer] ? b.tale.killer : 'beat', ev); }
  return ev;
}
export function endTurn(b) {
  if (b.phase !== 'you') return []; const ev = [], y = b.you;
  if (y.spirit) { y.spirit--; const dice = throwDice(b, '1d6'); ev.push({ t: 'say', k: 'spirit' }, { t: 'spirit' }, { t: 'dice', dice, plus: 0, label: 'Spiritual Weapon' }); hurtFoe(b, sum(dice), 'holy', ev); if (b.foe.hp <= 0) return after(b, ev); }
  return foeTurn(b, ev);
}

// ---------------------------------------------------------------- its turn
const turnOf = (b, n) => { const t = foeOf(b).turns; return t[n % t.length]; };
export const intent = (b) => turnOf(b, b.foe.turn);
export const swinging = (b) => (b.free ? turnOf(b, 0) : intent(b));          // turn your back on something and it does the first thing it knows
export const diceOf = (b, a) => (a.per ? Math.max(1, Math.ceil(standing(b) / 2)) + a.per : a.dmg);
export const lands = (b, a) => !b.far || a.reach === 'far';                  // would it reach you from where you are?
function foeTurn(b, ev) {
  const f = b.foe, a = intent(b); ev.push({ t: 'turn', who: 'foe' });
  if (f.burning) { const n = die(b, 4); f.burning--; ev.push({ t: 'burn' }); hurtFoe(b, n, 'fire', ev); if (!f.burning) ev.push({ t: 'cond', to: 'foe', id: 'burning', on: false }); if (f.hp <= 0) return after(b, ev); }
  if (f.stunned) { f.stunned = false; f.prone = false; ev.push({ t: 'skip' }, { t: 'cond', to: 'foe', id: 'stunned', on: false }); return yourTurn(b, ev); }
  if (!lands(b, a)) { if (a.heavy) { ev.push({ t: 'wasted' }); f.turn++; settleDown(b, ev); b.far = false; ev.push({ t: 'step', who: 'foe', far: false, quiet: true }); return yourTurn(b, ev); } b.far = false; ev.push({ t: 'step', who: 'foe', far: false }); }
  b.phase = 'defend'; ev.push({ t: 'windup', name: a.name, heavy: !!a.heavy }); return ev;
}
function settleDown(b, ev) { const f = b.foe; if (f.prone) { f.prone = false; ev.push({ t: 'cond', to: 'foe', id: 'prone', on: false }); } if (f.frightened) { f.frightened--; if (!f.frightened) ev.push({ t: 'cond', to: 'foe', id: 'frightened', on: false }); } }
export function guard(b) {               // what you'd defend with, for the screen and for the roll
  const y = b.you, f = b.foe, adv = [], dis = [], parts = [['Armor', sheetOf(b.hero).ac - 10]], it = foeOf(b).many ? 'They’re' : 'It’s';
  if (y.shield) parts.push(['Shield', 5]); if (y.guard) parts.push(['Bram', y.guard]);
  if (y.dodge) adv.push('Dodging'); if (y.hidden) adv.push('You’re hidden'); if (f.prone) adv.push(`${it} Prone`); if (f.frightened) adv.push(`${it} Frightened`); if (y.prone) dis.push('You’re Prone'); if (y.caught) dis.push('Restrained');
  return { parts, adv, dis, target: 12 + b.atk };
}
export function defend(b) {
  if (b.phase !== 'defend') return [];
  const a = swinging(b), g = guard(b), ev = [], r = test(b, ev, { label: 'Defend', parts: g.parts, target: g.target, adv: g.adv, dis: g.dis, extra: blessing(b), dmg: { dice: throwDice(b, diceOf(b, a)), plus: a.plus, foe: true } });
  r.attack = true; r.what = 'defend'; settle(r); return offer(b, r, { k: 'defend' }, ev);
}
function defended(b, r, ev) {
  const y = b.you, f = b.foe, a = swinging(b), h = b.hero, free = b.free, half = b.half; b.half = false; b.free = false; y.hidden = false; if (!free) { f.turn++; settleDown(b, ev); }
  const next = () => { if (!free) return yourTurn(b, ev); b.phase = 'you'; if (!y.caught && !y.prone) { b.far = true; ev.push({ t: 'step', who: 'you', far: true }); } return ev; };
  ev.push({ t: 'swing', ok: r.ok, heavy: !!a.heavy, crit: r.nat === 1, name: a.name, cover: !r.ok && y.cover });
  if (r.ok) { if (r.nat === 20) { ev.push({ t: 'say', k: 'trip' }); knock(b, ev); } return next(); }
  if (y.cover) { y.cover = false; ev.push({ t: 'cover' }); return next(); }
  let n = sum(r.dmg.dice) + r.dmg.plus;
  if (r.nat === 1) { const more = r.dmg.dice.map((d) => ({ s: d.s, n: die(b, d.s) })); ev.push({ t: 'dice', dice: more, plus: 0, foe: true, label: 'Natural 1: it hits twice as hard' }); n += sum(more); }
  if (half) n = Math.floor(n / 2);
  if (h.people === 'goliath' && !y.used.stone) { const d = die(b, 12); y.used.stone = 1; ev.push({ t: 'dice', dice: [{ s: 12, n: d }], plus: 0, label: 'Stone’s Endurance' }); n = Math.max(0, n - d); ev.push({ t: 'gift', name: 'Stone’s Endurance', text: `${d} less damage.` }); }
  y.hp = Math.max(0, y.hp - n); ev.push({ t: 'harm', to: 'you', n, hp: y.hp, look: 'cut' });
  if (y.hp === 0 && fight(b).safe) { y.hp = Math.ceil(y.max / 2); ev.push({ t: 'say', k: 'saved' }, { t: 'heal', n: y.hp, hp: y.hp }); }
  if (y.hp === 0 && h.people === 'orc' && !y.used.relentless) { y.used.relentless = 1; y.hp = 1; ev.push({ t: 'gift', name: 'Relentless', text: 'Not yet. 1 Hit Point.' }, { t: 'heal', n: 1, hp: 1 }); }
  if (h.people === 'tiefling' && !y.used.rebuke && n > 0) { const d = die(b, 10); y.used.rebuke = 1; ev.push({ t: 'gift', name: 'Hellish Rebuke', text: 'It wishes it hadn’t.' }, { t: 'dice', dice: [{ s: 10, n: d }], plus: 0, label: 'Hellish Rebuke' }); hurtFoe(b, d, 'fire', ev); if (f.hp <= 0) { if (y.hp === 0) y.hp = 1; b.phase = 'you'; return after(b, ev); } }
  if (y.hp === 0) { y.good = y.bad = 0; b.phase = 'death'; ev.push({ t: 'down' }); return ev; }
  if (a.eats && !free && y.embers > 0) { y.embers--; ev.push({ t: 'say', k: 'eat' }, { t: 'ember', n: y.embers }); }
  if (a.prone && !free) { y.prone = true; ev.push({ t: 'cond', to: 'you', id: 'prone', on: true }); }
  if (a.catches && !free && !y.caught) { y.caught = true; ev.push({ t: 'cond', to: 'you', id: 'caught', on: true }); }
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
  if (y.good >= 3) { y.hp = Math.ceil(y.max / 2); y.prone = y.caught = false; y.up = foeOf(b).many ? 'They thought you were finished' : 'It thought you were finished'; b.tale.rose = true; ev.push({ t: 'up', hp: y.hp }); return yourTurn(b, ev); }
  return y.bad >= 3 ? over(b, 'lost', ev) : ev;
}
function over(b, how, ev) { b.phase = 'over'; b.end = b.tale.end = how; ev.push({ t: 'end', how }); return ev; }
