// Any fight, on screen: walking up, the fight, and how it ends. The rules are in engine/battle.js; this acts them out.
import { $, sheet, redraw, closeSheet, ic, img, esc, em, plus, snd, toast } from './dom.js';
import { now, read, reading, live, wipe, tell, play, second } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, clock, tween, ease } from '../stage/anim.js';
import { audio } from '../audio.js';
import { data, save, seed } from '../save.js';
import { newBattle, approach, start, act, moves, step, walk, mates, mate, endTurn, defend, choose, hold, edge, guard, intent, swinging, diceOf, keepsVow, anythingLeft, modOf, standing, ranged, foeOf, gratis, fight as rules } from '../engine/battle.js';
import { figure, skillOf, bestOf, sheetOf } from '../engine/hero.js';
import { words } from '../engine/story.js';
import { MOVES, CONDITIONS } from '../../data/moves.js';
import { LINES } from '../../data/fights.js';
import { PEOPLES, LEGEND, CAST, DRAWN } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { PAGES } from '../../data/chapters.js';
import { fillMove } from './card.js';
import { turnTo, hud, dress } from './book.js';

const LOW = { x: 0, half: 3.7, top: 3.3, front: 3.2, back: -2.2 };
const ROOMS = { mountain: { x: 0, half: 3.9, top: 5.4, front: 3.2, back: -2.2 }, tomb: LOW, lamps: { ...LOW, top: 3.8 }, hill: { ...LOW, top: 4 }, bridge: { ...LOW, top: 4.1 }, hounds: LOW, stage: { ...LOW, top: 4.1 }, wood: { ...LOW, top: 3.7 }, butler: { ...LOW, top: 4.2 }, window: { ...LOW, top: 4.3 }, crab: { ...LOW, half: 4.15, top: 3.9 }, keeper: { ...LOW, top: 3.7 }, maud: { ...LOW, half: 4.3, top: 4.4 }, bones: { ...LOW, top: 4 }, glass: { ...LOW, top: 4.4 }, face: { ...LOW, half: 4.1, top: 5.3 }, suit: { ...LOW, top: 4 }, slayer: { ...LOW, half: 3.9, top: 4.2 }, ingle: { ...LOW, half: 4.1, top: 5.4 } };
const DUST = { tomb: 'red', lamps: 'dust', bridge: 'stone', wood: 'star', butler: 'stone', window: 'paper', crab: 'stone', keeper: 'white', maud: 'petal', bones: 'white', glass: 'star', face: 'stone', suit: 'paper', slayer: 'star', ingle: 'white' }, HERE = ['suit', 'slayer', 'bones', 'glass', 'hill', 'mountain', 'bridge', 'wood', 'butler', 'window', 'crab', 'keeper', 'maud'];          // what flies off them, and who's already on the page when you get there
const SPOT = { mountain: { you: [-1.7, 0.9], foe: [1.35, -1.1] }, tomb: { you: [-1.75, 0.9], foe: [1.75, 0.7] }, near: { you: [-1.2, 0.95], foe: [1.35, 0.45] }, far: { you: [-2.25, 0.95], foe: [2, 0.3] } };
const PALS = { bram: [1.28, '#8a5a3a'], pockets: [0.92, '#5a7a4a'], friend: [1.15, '#2a1a10'], dorrie: [1.1, '#a3312a'], keeper: [1.1, '#b8902e'], jory: [1.05, '#c99a3a'], snib: [0.82, '#6a9a5a'] };
let kit = {}, shade = null;          // things on the page that can be used, and your own shadow when it's got up
let b = null, me = null, foe = null, pals = {}, shown = null, told = null, after = null, settled = false;
const one = (l) => l[Math.floor(Math.random() * l.length)];
const F = () => foeOf(b), it = () => (F().many ? ['They', 'they', 'them', 'their', '’re'] : F().she ? ['She', 'she', 'her', 'her', '’s'] : F().he ? ['He', 'he', 'him', 'his', '’s'] : ['It', 'it', 'it', 'its', '’s']);
const pal = (t) => t.replaceAll('{pal}', b.pal || 'your friend');          // whatever you called them
const suit = (t) => { const [They, they, them, their, re] = it(), many = F().many; return pal(t).replaceAll('{They}', They).replaceAll('{they}', they).replaceAll('{them}', them).replaceAll('{their}', their).replaceAll('{re}', re).replaceAll('{s}', many ? '' : 's').replaceAll('{es}', many ? '' : 'es'); };
function say(k, sub) { const own = rules(b).lines[k], l = own ? (sub ? own[sub] : own) : LINES[k]; if (l && l.length) tell(em(suit(one(l)))); }
const who = (e) => (e.to === 'foe' ? foe : me);
const room = () => ROOMS[b.id];
const spot = (w) => (ranged(b) ? SPOT[shown.far ? 'far' : 'near'] : SPOT[b.id])[w];
const beside = (i) => { const [x, z] = spot('you'); return b.id === 'mountain' ? [x - 1.15, z - 0.75] : [[x - 0.95, z - 1], [x + 0.45, z - 1.55]][i]; };
const lamp = () => stage.light(shown.you <= 0 ? 6 : shown.cond.you.has('caught') ? 9 : shown.hidden ? 12 : 20 + 20 * shown.you / b.you.max);          // the hero is the lamp, so the light says how they're doing

// ---------------------------------------------------------------- setting the page
export async function fight(id, done) {
  const run = data.run, old = data.battle, F0 = PAGES[id] || {}; b = old && old.v === 2 && old.id === id ? old : newBattle({ ...run, diff: data.settings.diff, told: run.told?.length || 0 }, id, seed()); data.battle = b; save(); after = done; const mine = ++now.turn, y = b.you, f = b.foe; wipe(); told = null; now.busy = false;
  shown = { you: y.hp, foe: f.hp, embers: y.embers, insp: y.insp, hidden: y.hidden, far: b.far, beast: y.beast || 0, cond: { you: new Set(['prone', 'caught', 'faded', 'rage', 'open'].filter((c) => y[c])), foe: new Set(['prone', 'frightened', 'stunned', 'burning', 'bare', 'small', 'rattled', 'tangled', 'glow', 'shut', 'sheep', 'nod', 'care'].filter((c) => f[c])) } };
  const R = rules(b), early = b.phase === 'scene' || b.phase === 'told'; audio.music(early ? 'road' : R.music); closeSheet(); hud(R.chapter || F0.chapter, R.title || F0.title); await turnTo(f.late ? R.late?.page || 'gape' : R.page, room()); if (mine !== now.turn) return;
  await props(); await cast(); if (mine !== now.turn) return;
  if (b.phase === 'over') { over(); return; }
  if (early && !b.round && (b.phase === 'scene' || id === 'mountain')) { intro(F0, R); return; }
  await enter(mine); if (mine === now.turn) panel(true);
}
async function props() {
  kit = {}; const f = () => b.foe, up = (name, id, x, z, o, delay = 120) => { const t = stage.put(id, x, z, o); if (name) kit[name] = t; t.enter(delay); return t; }, used = b.you.used;
  if (b.id === 'bridge') { up('', 'heap', 3.05, -1.35, { s: 0.95 }, 60).bright(0.7); if (!used.brazier) { up('brazier', 'brazier', 0.35, -0.95, { s: 0.85 }).bright(0.8); stage.lamps([[3.05, 1, -1.2], [0.35, 1.3, -0.8]], 2); } else stage.lamps([[3.05, 1, -1.2]], 1); }
  if (b.id === 'hounds') { [[-3.35, -1.1, ':warm'], [3.35, -1.15, ''], [3.5, 0.35, '']].forEach(([x, z, k], i) => up('', 'bed' + k, x, z, { s: 0.72 }, 60 + i * 60)); if (!used.trolley) up('trolley', 'trolley', 0.1, -1.05, { s: 0.85 }, 260); }
  if (b.id === 'stage') { up('sun', 'bigSun', 0.1, -1.75, { s: 0.78, y: 1.5 }, 60); if (!used.trapdoor) up('trapdoor', 'lever', 3.3, 1.75, { s: 0.85 }, 200); up('limelight', 'limelight', -3.3, 1.85, { s: 0.85 }, 160).bright(used.limelight ? 1.4 : 0.3); }
  if (b.id === 'wood') { if (!used.lid) up('lid', 'lid', 0.35, -1.05, { s: 0.85 }); stage.lamps([[-0.75, 1.5, -1], [1.4, 1.5, -1.2]], 2); }
  if (b.id === 'butler') { up('', 'desk', -2.35, -1.15, { s: 0.85 }, 60); if (!used.shelves) up('shelves', 'shelves', 0.45, -1.6, { s: 0.92 }, 160); stage.lamps([[-1.7, 1.5, -1.1]], 1); }
  if (b.id === 'window') { up('', 'seat:founder', -0.75, -1.62, { s: 0.75 }, 60); up('', 'seat:hero', 0.75, -1.62, { s: 0.75 }, 100); up('cloth', used.cloth ? 'longtable:bare' : 'longtable', 0, -1.12, { s: 0.92 }, 160); if (!used.gong) up('gong', 'gong', 3.4, -0.75, { s: 0.75 }, 240); stage.lamps(f().late ? [] : [[-2.6, 1.3, -1], [2.4, 1.3, -1]], f().late ? 0 : 2); }
  if (b.id === 'crab') { if (b.end !== 'mercy') up('boat', 'redboat', -3.15, -0.75, { s: 0.75 }, 60); if (!used.anchor) up('anchor', 'bower', 0.3, -1.25, { s: 0.92, y: 1.75, hang: true }, 160); }
  if (b.id === 'keeper') { if (!used.net) up('net', 'netting', 0.35, -1.45, { s: 0.85, y: 1.7, hang: true }, 100); if (!used.bucket) up('bucket', 'pail', 0.3, 0.05, { s: 0.68 }, 200); }
  if (b.id === 'maud') { up('horn', 'foghorn', -3.05, -0.85, { s: 0.72 }, 160); if (b.end !== 'lost') { up('lens', 'lens', ...(f().late ? [1.5, 0.85] : [0, -1.3]), { s: f().late ? 0.5 : 0.7 }, 100).bright(f().late ? 1.2 : 0.9); stage.lamps(f().late ? [] : [[0, 1.8, -1.2]], f().late ? 0 : 1); } }
  if (b.id === 'bones') { up('', 'hut', -3.35, -1.2, { s: 0.85 }, 60); if (!used.stall) up('stall', 'relicstall', 0.35, -1.45, { s: 0.92 }, 120); }
  if (b.id === 'glass') { if (!used.pews) up('pews', 'pewrow', 0.2, -1.5, { s: 0.8 }, 100); up('bigbell', 'ropebell', -3.2, -1.05, { s: 0.98, y: 3.9, hang: true }, 200); stage.lamps([[-2.1, 1.6, -1.6], [2.1, 1.6, -1.6]], 2); }
  if (b.id === 'face') { up('choir', used.choir ? 'singers:quiet' : 'singers', -3, -1.3, { s: 0.8 }, 80); if (!used.icicles) up('icicles', 'gutter', 0.5, -1.7, { s: 0.85, y: 3.4, hang: true }, 180); }
  if (b.id === 'suit') { up('', 'gate', -3.05, -1.25, { s: 0.85 }, 60); if (!used.sign) up('sign', 'bignotice', 0.15, -1.45, { s: 0.8 }, 120); }
  if (b.id === 'slayer') { up('winch', 'gerald', 1.75, -1.5, { s: 0.78 }, 60); up('', 'picnic', -3.2, -1.2, { s: 0.72 }, 160); if (!used.cornice) up('cornice', 'cornice', -0.75, -1.9, { s: 0.7, y: 3.35, hang: true }, 200); }
  if (b.id === 'ingle') (b.props || []).forEach((k, i) => { if (!used[k]) up(k, PACK[k][0], ...HEAP[i], { s: PACK[k][1] }, 160 + i * 90); });
  if (b.id === 'tomb') { stage.statue = stage.add(LEGEND, 1.95, -1.3, { size: 1.3, stone: true }); if (b.you.used.statue) stage.rubble(); else stage.statue.enter(0).then(() => snd('land')); }
  if (b.id === 'lamps') { dress('dark'); if (!b.you.used.lamp) { stage.put('crook', 1.1, -0.95, { s: 0.86 }).enter(80); stage.hung = stage.put('bigLamp', 1.72, -0.85, { y: 3.26, s: 0.86, hang: true }); stage.hung.enter(200); stage.hung.bright(0.8); stage.lamps([[1.72, 2.4, -0.85]], 1); } else stage.lamps([], 0); }
  if (b.id === 'hill') { stage.put('belfry', -0.35, -1.55, { s: 0.92 }).enter(60); stage.bell = stage.put('bell', -0.35, -1.45, { y: 2.8, s: 0.9, hang: true }); stage.bell.enter(200); }
}
const PACK = { churn: ['churn', 0.72], quilt: ['blanket', 0.5], gravel: ['volume', 0.72], lullaby: ['tune', 0.68], flock: ['sheeps', 0.72], flat: ['mrflat', 0.66], pillow: ['cushion', 0.7] }, HEAP = [[-3.35, -0.95], [-2.2, -1.45], [-0.95, -1.6]];          // what you carried up, and where you've put it down
const worn = () => CAST[(b.foe.panes && F().stages?.[b.foe.panes]) || F().spr], flock = (on) => { foe.resize(on ? 1.15 : F().size); foe.dress(on ? CAST.sheep : worn()); };
const BEAR = 1.45, own = () => 1.12 * PEOPLES[b.hero.people].size;
const shape = (on) => { me.resize(on ? BEAR : own()); me.dress(on ? CAST.bear : figure(b.hero)); };
async function cast() {
  const h = b.hero; me = stage.hero = stage.add(b.you.beast ? CAST.bear : figure(h), ...spot('you'), { size: b.you.beast ? BEAR : own(), color: CLASSES[h.cls].color }); pals = {};
  b.friends.forEach((id, i) => { pals[id] = stage.add(CAST[id], ...beside(i), { size: PALS[id][0], color: PALS[id][1], burned: id === 'friend' }); });
  const o = { size: F().size, color: F().color, fly: F().fly || 0, night: b.id === 'mountain', [DRAWN[F().spr] || 'plain']: true }, l = CAST[F().spr]; foe = stage.foe = F().each ? stage.crowd(Array.from({ length: F().count }, () => stage.add(l, 0, 0, o)), ...spot('foe')) : stage.add(l, ...spot('foe'), o); foe.hide(); lamp();
  if (F().each) { const left = standing(b); foe.up.splice(left).forEach((m) => m.hide()); }
  if (b.foe.panes) foe.dress(worn()); if (b.foe.sheep) flock(true); if (shown.cond.you.has('faded')) me.color(false); if (b.foe.small) foe.resize(F().size * 0.6); shade = null;
  if (b.id === 'stage') { shade = stage.add(figure(h), 0.1, -0.55, { size: 1.18 * PEOPLES[h.people].size, color: '#15131f', ink: 'flat' }); shade.hide(); }
  Object.values(pals).forEach((m, i) => m.enter(260 + i * 110)); await me.enter(140); snd('land');
}
function intro(P, R) {
  const text = (R.intro ? words(data.run, R.intro) : words(data.run, P.text)).map(pal); const here = HERE.includes(b.id); if (here) enter(now.turn);
  sheet(`<p class="chapter">${R.chapter || P.chapter}</p><h2>${R.title || P.title}</h2>${text.map((t) => `<p class="story">${em(t)}</p>`).join('')}<div class="stack"><button class="btn go" data-act="up">${P.go || R.go || (b.id === 'lamps' ? 'Stand with him' : 'Get closer')}</button>${P.skip ? `<button class="btn quiet" data-act="skip">${ic('fast-forward-button')} ${P.skip}</button>` : ''}</div>`,
    { up: async () => { const mine = now.turn; closeSheet(); if (!here) await enter(mine); if (mine !== now.turn) return; if (b.phase === 'scene') scene(); else go(() => start(b)); }, skip: () => { data.battle = null; untag(); after(null); } }, { near: room() });
}
async function enter(mine) {
  if (b.id === 'mountain' || b.id === 'ingle') { snd('thunder'); stage.shake(0.4); await foe.rise(b.id === 'ingle' ? 1500 : 1000); } else { if (b.id === 'lamps') snd('whoosh'); await foe.enter(0); snd('land'); } if (mine !== now.turn) return;
  if (shade && !b.foe.noShadow) { shade.rise(700); await wait(300); } if (mine !== now.turn) return;
  if (shown.cond.foe.has('prone') || shown.cond.foe.has('stunned')) foe.fall(); if (shown.cond.you.has('prone') || shown.you <= 0) me.fall(); if (shown.cond.foe.has('burning')) foe.glow('#ff8a3a', 1.1); tags();
}
const arrange = (first) => { const list = [[me, spot('you')], [foe, spot('foe')], ...Object.values(pals).map((m, i) => [m, beside(i)])]; if (first === 'foe') list.unshift(list.splice(1, 1)[0]); return Promise.all(list.map(([m, p], i) => wait(i * 60).then(() => m.walk(...p)))); };

// ---------------------------------------------------------------- the moment before
const easy = (n) => (n <= 10 ? 'Easy' : n <= 15 ? 'Medium' : 'Hard');
export const ways = (list, act = 'way') => `<div class="ways">${list.map((a) => `<button class="way" data-act="${act}" data-id="${a.id}" ${a.poor || a.spent ? 'disabled' : ''}>${ic(a.icon)}<span><b>${a.name}</b>${a.k ? `<small>${a.k.name} ${plus(a.k.bonus)} · ${easy(a.target)}${a.k.adv.length ? ' · advantage' : ''}</small>` : a.poor ? '<small>You haven’t an Ember to spare</small>' : a.spent ? '<small>You’ve told them plenty</small>' : a.cost ? `<small>Costs ${a.cost} Ember. No roll</small>` : a.truth ? '<small>It’s true. It always works</small>' : a.small ? `<small>${a.small}</small>` : ''}</span>${a.vow ? `<i class="vow">${ic('round-star')}<small>your vow</small></i>` : ''}</button>`).join('')}</div>`;
function scene() {
  const R = rules(b), list = Object.entries(R.approach).map(([id, a]) => ({ ...a, id, name: pal(a.name), k: a.skill ? bestOf(b.hero, a.skill) : null, vow: keepsVow(b.hero, a.tags) })), line = PAGES[b.id]?.scene || R.scene || (F().many ? 'They haven’t seen you yet. What do you do?' : 'It hasn’t turned round yet. What do you do?');
  sheet(`<p class="story">${line}</p>${ways(list)}`, { way: ({ id }) => go(() => approach(b, id)) }, { near: room() });
}

// ---------------------------------------------------------------- the panel
const embers = () => (sheetOf(b.hero).embers > 5 ? `<i class="on">${ic('small-fire')}</i><b>${shown.embers}</b>` : Array.from({ length: Math.max(3, sheetOf(b.hero).embers) }, (_, i) => `<i class="${i < shown.embers ? 'on' : ''}">${ic('small-fire')}</i>`).join(''));
const pips = () => `<div class="status"><span class="pip ${b.phase === 'you' && b.you.action ? 'on' : ''}">${b.you.action > 1 ? `${b.you.action} actions` : 'Action'}</span><span class="pip ${b.phase === 'you' && b.you.bonus ? 'on' : ''}">Bonus</span>${ranged(b) ? `<span class="range ${shown.far ? 'far' : ''}">${shown.far ? 'Far' : 'Near'}</span>` : ''}<span class="embers" aria-label="${shown.embers} Embers">${embers()}</span><span class="insp ${shown.insp ? 'on' : ''}" title="Inspiration">${ic('round-star')}</span></div>`;
function next() {
  const t = intent(b), [They, they, , , re] = it(), f = b.foe, mend = F().hymn ? (b.hush || f.hp >= f.max ? '' : ` ${They}’ll mend ${F().regen} first, because they’re singing.`) : F().regen && f.hp < f.max ? (f.burning || f.seared ? ` ${They} can’t mend this turn.` : ` ${They}’ll mend ${F().regen} first, unless you use fire or light.`) : ''; if (b.foe.stunned) return `<p class="next">${ic('night-sleep')} <span>${They}${re} out cold, and will lose ${it()[3]} next turn.</span></p>`;
  if (t.idle) return `<p class="next">${ic(t.icon)} <span>Next: <b>your own shadow</b>. It copies the last attack you make this turn. If you don’t attack, it does nothing.</span></p>`;
  if (t.shut) return `<p class="next">${ic(t.icon)} <span>Next: <b>it goes in, and shuts the door</b>. It won’t hit you, but everything will do half damage until its turn after that. Knock it down, and the door comes open.</span></p>`;
  const plus2 = `${t.prone ? ', and knocks you down' : ''}${t.eats ? ', and puts out an Ember' : ''}${t.catches ? ', and traps you' : ''}${t.fades ? ', and takes your color' : ''}${f.bare || f.small || f.care ? ', for <b class="adv">half damage</b>' : ''}`, tip = t.over ? ` <b class="adv">You’re too close for “${t.over}”.</b>` : t.reach === 'only' ? ' <b>Close in, and it goes over your head.</b>' : !ranged(b) || t.reach === 'far' ? '' : b.far ? (t.heavy ? ' <b class="adv">You’re Far, so ' + they + '’ll miss.</b>' : ` ${They}’ll have to come to you.`) : t.heavy ? ' <b>Fall back, and it hits nobody.</b>' : '';
  return `<p class="next ${t.heavy ? 'heavy' : ''}">${ic(t.icon)} <span>Next: <b>${t.name[0].toLowerCase() + t.name.slice(1)}</b>${t.from ? ` copies your <b>${esc(t.from)}</b>` : ''}. ${diceOf(b, t)}${t.plus ? ` + ${t.plus}` : ''}${plus2}.${tip}${mend}${f.shut ? ` <b class="dis">${They}${re} shut in, so you do half damage.</b>` : ''}</span></p>`;
}
function card(m) {
  const h = b.hero, tellN = m.vs ? Math.max(2, F()[m.vs] - modOf(b, m) - sheetOf(h).prof) : m.skill && m.id !== 'mercy' ? Math.max(1, m.target - bestOf(h, m.skill).bonus) : 0, e = m.vs ? edge(b, m) : null, up = e && e.adv.length && !e.dis.length, dn = e && e.dis.length && !e.adv.length;
  return `<button class="mv ${m.use} ${m.id === 'mercy' ? 'kind' : ''} ${m.prop ? 'prop' : ''}" data-act="do" data-id="${m.id}" ${m.ok ? '' : 'disabled'}>${ic(m.icon)}<span><b>${esc(m.name)}</b><small>${m.why && !m.ok ? m.why : fillMove(h, m.short, m.id) + (tellN ? ` · ${tellN}+ to ${m.vs ? 'hit' : 'do it'}` : '')}</small></span><i>${m.cost ? (m.cost > 2 ? `${m.cost}${ic('small-fire')}` : ic('small-fire').repeat(m.cost)) : ''}${up ? '<u>▲▲</u>' : dn ? '<u class="dn">▼▼</u>' : ''}</i></button>`;
}
function chips() {
  const s = step(b), list = []; if (s && b.you.step) list.push(`<button class="chip walk" data-act="walk" ${s.ok ? '' : 'disabled'}>${ic(s.icon)}<span><b>${s.name}</b><small>${s.ok ? s.short : s.why}</small></span></button>`);
  for (const f of mates(b)) for (const c of f.cards) if (c.ok) list.push(`<button class="chip" data-act="mate" data-id="${c.id}" aria-label="${f.name}: ${c.name}, ${c.short}">${f.who === 'friend' ? ic(c.icon) : img(CAST[f.who])}<span><b>${c.name}</b><small>${c.short}</small></span></button>`);
  return list.length ? `<div class="chips ${list.length > 2 ? 'many' : ''}">${list.join('')}</div>` : '';
}
function body() {
  const p = b.phase, on = {}; let html = '';
  if (p === 'told') { html = `<div class="read">${now.rolled}</div>${told ? `<p class="story">${em(pal(told.text))}</p>${told.line ? `<p class="story i">${em(pal(told.line))}</p>` : ''}` : ''}<div class="row"><button class="btn go" data-act="start">${ic('crossed-swords')} ${b.next ? 'Fight!' : 'Roll to see who goes first'}</button></div>`; on.start = () => go(() => start(b)); }
  else if (p === 'choose') { html = second(b.wait.roll, b.wait.ways, gratis(b)); on.pick = ({ k }) => go(() => choose(b, k)); }
  else if (p === 'defend') { const t = swinging(b), g = guard(b), bonus = g.parts.reduce((n, x) => n + x[1], 0), e = g.adv.length && !g.dis.length ? `<b class="adv">Advantage:</b> ${g.adv.join(', ')}.` : g.dis.length && !g.adv.length ? `<b class="dis">Disadvantage:</b> ${g.dis.join(', ')}.` : ''; html = `${read()}<p class="swing ${t.heavy ? 'heavy' : ''}">${ic(t.icon)} <span><b>${t.name}!</b> ${diceOf(b, t)}${t.plus ? ` + ${t.plus}` : ''} damage if it hits${b.foe.bare || b.foe.small || b.foe.care ? ', halved' : ''}. Roll ${Math.max(2, g.target - bonus)} or more to dodge. ${e}${b.you.cover ? ` <b class="adv">If you miss, ${{ mirror: 'it hits the other you', keeper: 'you’ll both duck it' }[b.you.cover] || 'Bram takes it'}.</b>` : ''}</span></p><div class="row"><button class="btn go huge" data-act="def">${ic('shield')} Roll to defend</button></div>`; on.def = () => go(() => defend(b)); }
  else if (p === 'death') { const y = b.you, row = (n, c) => `<span class="saves ${c}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; html = `${read()}<div class="deaths"><span>Get up ${row(y.good, 'good')}</span><span>Go out ${row(y.bad, 'bad')}</span></div><p class="hint">Roll 10 or more, three times, before you miss three.</p><div class="row"><button class="btn go huge" data-act="hold">${ic('small-fire')} Hold on</button></div>`; on.hold = () => go(() => hold(b)); }
  else if (p === 'you') { const left = anythingLeft(b); html = `${read()}${pips()}${next()}${chips()}<div class="mvs">${moves(b).filter((m) => m.use !== 'auto' && !(m.once && m.why === 'Used')).map(card).join('')}</div><div class="row end"><button class="btn ${left ? 'quiet' : 'go'}" data-act="endt">End your turn</button></div>`; on.do = ({ id }) => go(() => act(b, id)); on.walk = () => go(() => walk(b)); on.mate = ({ id }) => go(() => mate(b, id)); on.endt = () => go(() => endTurn(b)); }
  return [html, on];
}
function panel(first) { const [html, on] = body(), el = $('#sheet'); if (first || el.hidden) sheet(html, on, { cls: 'fight', near: room() }); else { el.className = 'sheet fight in p-' + b.phase; redraw(html, on); } tags(); }

// ---------------------------------------------------------------- names and Hit Points over the figures, and the tab to pull
const PULLS = { tomb: [['statue', () => stage.statue, 1.5, 1.5]], hill: [['bell', () => stage.bell, 0, -0.9]], lamps: [['lamp', () => stage.hung, 1.5, -1.1]], bridge: [['brazier', () => kit.brazier, 0, 0.1]], hounds: [['trolley', () => kit.trolley, 0, 0.1]], stage: [['trapdoor', () => kit.trapdoor, 0, 0.2], ['limelight', () => kit.limelight, 0, 0.5]], wood: [['lid', () => kit.lid, 0, 0.1]], butler: [['shelves', () => kit.shelves, 0, 0.2], ['key', () => foe, 0.95, 0.5]], window: [['cloth', () => kit.cloth, -1.9, 0], ['gong', () => kit.gong, 0, 0.1]],
  crab: [['anchor', () => kit.anchor, 0, -0.35], ['doorbell', () => foe, -0.95, 0.9]], keeper: [['bucket', () => kit.bucket, 0, 0.1], ['net', () => kit.net, 0, -0.3]], maud: [['horn', () => kit.horn, 0, 0.1], ['lens', () => kit.lens, 0, 0.3]],
  bones: [['stall', () => kit.stall, 0.95, 0.5], ['dog', () => me, -1.15, 0.7]], glass: [['bigbell', () => kit.bigbell, 0, -3.1], ['pews', () => kit.pews, 0, 0.2]], face: [['choir', () => kit.choir, 0, 0.3], ['icicles', () => kit.icicles, 0, -0.9]],
  suit: [['bellows', () => foe, 1.05, 0.9], ['sign', () => kit.sign, 0, 0.2]], slayer: [['winch', () => kit.winch, 0, 0.5], ['cornice', () => kit.cornice, 0, -0.9]] };          // what it is, where it is, and how far the tab hangs from there
const pulls = () => (rules(b).packs ? (b.props || []).map((id) => [id, () => kit[id], 0, 0.1]) : PULLS[b.id] || []);
function tags() {
  const o = $('#over'), P = pulls(); o.hidden = false; if (!$('.tag.y', o)) o.innerHTML = `<div class="tag y"></div><div class="tag f"></div>${P.map(([id]) => `<button class="pull" data-act="pull" data-id="${id}" aria-label="${MOVES[id].name}"><b>PULL</b></button>`).join('')}`; const on = b.phase !== 'scene' && b.phase !== 'told' && b.phase !== 'over';
  const bar = (n, max, name, cond, you, bear) => `<b>${esc(name)}</b><span class="hp"><i style="width:${Math.max(0, n / max * 100)}%"></i><em>${n} / ${max}</em></span>${cond.size || bear ? `<span class="cs">${bear ? `<span title="The bear has ${bear} Hit Points left. They go before yours.">${ic('bear-face')} Bear ${bear}</span>` : ''}${[...cond].map((c) => `<span title="${CONDITIONS[c].name}: ${you ? CONDITIONS[c].you || CONDITIONS[c].text : CONDITIONS[c].text}">${ic(CONDITIONS[c].icon)} ${CONDITIONS[c].name}</span>`).join('')}</span>` : ''}`;
  const n = b.foe.each ? Math.ceil(shown.foe / b.foe.each) : 0; $('.tag.y', o).innerHTML = bar(shown.you, b.you.max, b.hero.name.split(' ')[0], shown.cond.you, true, shown.beast); $('.tag.f', o).innerHTML = bar(shown.foe, b.foe.max, n ? `${n} ${n > 1 ? F().name : F().name.replace(/s$/, '')}` : F().name, shown.cond.foe); o.classList.toggle('on', on);
  const can = b.phase === 'you' && !now.busy ? moves(b) : []; for (const pull of o.querySelectorAll('.pull')) { pull.hidden = !can.some((m) => m.id === pull.dataset.id && m.ok);
    if (!pull.wired) { pull.wired = true; let y0 = null; pull.onpointerdown = (e) => { y0 = e.clientY; pull.setPointerCapture(e.pointerId); }; pull.onpointermove = (e) => { if (y0 === null) return; const d = Math.max(0, Math.min(46, e.clientY - y0)); pull.style.setProperty('--pull', d + 'px'); }; pull.onpointerup = pull.onpointercancel = () => { y0 = null; pull.style.setProperty('--pull', '0px'); }; } }
  stage.onFrame = place;
}
export const pull = ({ id }) => { if (b && !$('#over').hidden) go(() => act(b, id)); };
export function untag() { stage.onFrame = null; $('#over').hidden = true; $('#over').innerHTML = ''; }
function place() {
  if (!me || !foe) return; const full = [], right = innerWidth - (stage.safe.right || 0), low = innerHeight - (stage.safe.bottom || 0);          // where the name tags are, so a pull tab can hang somewhere else
  const at = (el, v) => { if (!el || el.hidden) return; const p = stage.toScreen(v), w = el.offsetWidth / 2, h = el.offsetHeight, in4 = ([x, y]) => [Math.max(w + 6, Math.min(right - w - 6, x)), Math.max(56 + h, y)], free = ([x, y]) => y <= low && full.every(([a, b2, c, d]) => x + w < a || x - w > c || y < b2 || y - h > d); let to = in4([p.x, p.y]);
    if (el.matches('.pull') && !free(to)) { const [x, y] = to, near = ([q, z]) => Math.hypot(q - x, z - y); to = full.flatMap(([a, b2, c, d]) => [[c + w + 2, y], [a - w - 2, y], [x, d + h + 2], [x, b2 - 2]]).filter((q) => free(q) && near(in4(q)) === near(q)).sort((q, z) => near(q) - near(z))[0] || to; }
    if (w) full.push([to[0] - w, to[1] - h, to[0] + w, to[1]]); el.style.transform = `translate(${Math.round(to[0])}px,${Math.round(to[1])}px) translate(-50%,-100%)`; };
  const head = (m) => { const v = m.home.clone(); v.y += m.h + 0.35; return v; }; at($('.tag.y'), head(me)); at($('.tag.f'), b.id === 'mountain' ? foe.home.clone().setY(1.3) : head(foe)); for (const [id, get, dx, dy] of pulls()) { const t = get(), el = $(`.pull[data-id="${id}"]`); if (t && el) { const v = t.home.clone(); v.x += dx; v.y += dy; at(el, v); } }
}
function pop(m, text, cls) { const v = m.home.clone(); v.y += m.h * 0.75; const p = stage.toScreen(v), e = document.createElement('div'); e.className = 'pop ' + cls; e.textContent = text; e.style.left = p.x + 'px'; e.style.top = Math.max(90, p.y) + 'px'; $('#over').append(e); setTimeout(() => e.remove(), 1200); }
function banner(text) { const e = document.createElement('div'); e.className = 'banner'; e.textContent = text; $('#over').append(e); setTimeout(() => e.remove(), 1300); }

// ---------------------------------------------------------------- acting it out
async function go(f) {
  if (now.busy) return; const ev = f(); if (!ev || !ev.length) return; save(); wipe(); live(); document.querySelectorAll('.pull').forEach((e) => { e.hidden = true; });
  if (!await play(ev, ACT)) return; if (b.phase === 'over') ending(); else panel();
}
const FLY = { holy: 'holy', fire: 'ember', song: 'note', vine: 'petal', missile: 'arcane', sleep: 'zzz', breath: 'ember', throw: 'axe' };
const ACT = {
  async strike({ id, ok, crit, part }) {
    const m = MOVES[id], kind = FLY[m.look], lands2 = ok || m.half || part; if (crit) { stage.shake(0.35); say('crit'); }
    if (m.look === 'meteor') { me.cast(); snd('thunder'); await stage.meteors(foe.chest(), 10); if (!ok) say('miss'); }
    else if (m.look === 'thunder') { me.cast(); snd('thunder'); stage.shake(0.4); stage.burst(me.chest(), 'arcane', 24, { up: 1.2, out: 7, g: 0, size: 0.4 }); await wait(260); if (!ok) say('miss'); }
    else if (m.look === 'bell') { me.hop(0.45); snd('breath'); stage.shake(0.35); stage.burst(me.chest(), 'dust', 18, { up: 1.4, out: 7, g: 0, size: 0.5 }); await wait(320); if (!ok) say('miss'); }
    else if (kind) { if (m.chorus) Object.values(pals).forEach((p) => p.hop(0.4)); me.cast(); if (m.look === 'song') audio.tune([0, 4, 7, 12], 0.08, { len: 0.3, vol: 0.07 }); else snd(m.look === 'breath' ? 'breath' : m.look === 'vine' ? 'creak' : 'whoosh'); const n = m.look === 'missile' || m.look === 'song' ? 3 : m.look === 'breath' || m.look === 'vine' ? 7 : 1, to = foe.chest(); if (!lands2) to.x += 1.6; await Promise.all(Array.from({ length: n }, (_, i) => stage.fly(kind, me.chest(), n > 1 ? foe.chest() : to, { arc: n > 1 ? 0.3 + (i % 3) * 0.6 : 0.8, delay: i * 70, size: n > 3 ? 0.7 : 0.6 }))); if (lands2) stage.burst(foe.chest(), kind, 16, { up: 2.6, out: 2.4 }); else foe.dodge(); if (!ok) say('miss'); }
    else { const { hit } = me.lunge(foe.home); await hit; if (lands2 && m.look === 'arcane') stage.burst(foe.chest(), 'arcane', 18, { up: 2, out: 2.6 }); if (ok) snd('strike'); else { snd('whoosh'); foe.dodge(); say('miss'); } await wait(120); }
    if (ok && !crit && m.dmg && !m.stun) say('hit');
  },
  async harm({ to, n, hp, look, fell, left, beast }) {
    const m = who({ to }); shown[to] = hp; if (beast !== undefined) shown.beast = beast; tags(); if (n) pop(m, `−${n}`, to === 'you' ? 'ouch' : 'dmg'); snd(to === 'you' ? 'hurt' : 'hit'); stage.shake(Math.min(0.6, to === 'you' ? 0.3 : 0.14 + n * 0.012)); const dust = to === 'foe' && b.id !== 'tomb', bit = DUST[b.id] || 'dark'; stage.burst(m.chest(), look === 'fire' || look === 'breath' || look === 'meteor' ? 'ember' : dust ? bit : 'red', Math.min(16, 5 + n), { up: 2.8, out: 2.2, size: dust ? 0.3 : 0.17 }); m.tint(to === 'you' ? '#ff6a55' : '#ff9a80'); if (!m.flat) m.shake(); if (to === 'you') lamp(); if (fell && foe.cull) { say('fell'); foe.cull(left); stage.burst(foe.chest(), 'spark', 4 * fell, { up: 3, out: 2 }); } await wait(520);
  },
  async heal({ n, hp }) { shown.you = hp; tags(); pop(me, `+${n}`, 'heal'); audio.heal(); stage.burst(me.chest(), 'heart', 6, { up: 2.4, out: 1.2, g: 1 }); lamp(); await wait(480); },
  async cond({ to, id, on }) {
    shown.cond[to][on ? 'add' : 'delete'](id); tags(); const m = who({ to }); if (id === 'prone') { if (on) { if (to === 'foe') say('prone'); snd('fall'); await m.fall(); } else await m.stand(); }
    if (id === 'stunned') { say(on ? 'stunned' : 'wake'); if (on) { stage.burst(m.chest(), 'zzz', 5, { up: 1.6, out: 0.8, g: 0.2, life: 1500, size: 0.42 }); await m.fall(); } else await m.stand(); } if (id === 'burning') { m.glow(on ? '#ff8a3a' : '', 1.1); if (on) stage.burst(m.chest(), 'ember', 14, { up: 3 }); } if (id === 'frightened' && on) await m.shake(0.12, 420);
    if (id === 'faded') { me.color(!on); stage.burst(me.chest(), on ? 'white' : 'spark', 20, { up: 2.4, out: 2, size: 0.18 }); if (!on) audio.heal(); await wait(320); } if (id === 'small') { foe.resize(F().size * (on ? 0.6 : 1)); snd('pop'); } if (id === 'bare' && on) { stage.burst(foe.chest(), 'star', 5, { up: 2, out: 1.2 }); snd('coins'); }
    if (id === 'tangled' && on) { say('tangled'); stage.burst(foe.home.clone(), 'petal', 22, { up: 3, out: 1.6, g: 3, life: 1100 }); await foe.shake(0.08); } if (id === 'glow') { foe.glow(on ? '#c9a0ff' : '', 0.9); if (on) { say('glowing'); stage.burst(foe.chest(), 'arcane', 18, { up: 2, out: 2, g: 0 }); } } if (id === 'rattled' && on) { say('rattled'); await foe.shake(0.08, 300); } if (id === 'rage') { me.glow(on ? '#ff4a2a' : '', 0.7); }
    if (id === 'sheep') { say(on ? 'sheepYes' : 'sheepEnd'); snd('pop'); stage.burst(foe.chest(), on ? 'white' : 'smoke', 24, { up: 2.6, out: 2.4, g: on ? 2 : 0 }); if (foe.flat) await foe.stand(); flock(on); if (on) shown.cond.foe.delete('prone'); tags(); await foe.hop(0.4); }
    if (id === 'nod' && on) { stage.burst(foe.chest(), 'zzz', 7, { up: 1.8, out: 1.4, g: 0.1, life: 1900, size: 0.5 }); await foe.shake(0.04, 700); } if (id === 'care' && on) { stage.burst(foe.chest(), 'heart', 8, { up: 2.4, out: 1.6, g: 0.8 }); await foe.hop(0.12); }
    if (id === 'shut') { if (on) { snd('stamp'); stage.shake(0.3); stage.burst(foe.home.clone(), 'stone', 14, { up: 1.4, out: 4, size: 0.24 }); } else { snd('creak'); await foe.hop(0.18); } }
    if (id === 'caught') { say(on ? 'caught' : 'freed'); snd(on ? 'fall' : 'block'); stage.burst(me.chest(), on ? 'dark' : 'spark', 22, { up: 2, out: 2, size: 0.5 }); lamp(); await wait(420); }
  },
  ember({ n }) { shown.embers = n; const s = $('#sheet .status'); if (s) s.outerHTML = pips(); },
  async insp({ on, vow }) { shown.insp = on; if (on) { toast(`${ic('round-star')} <b>You kept your vow.</b> ${vow}. You have Inspiration: roll any d20 again.`, 3400); audio.good(); stage.burst(me.chest(), 'star', 8, { up: 3, out: 1.6, g: 3 }); await wait(500); } },
  async told(e) { told = e; if (b.tale.approachOk) me.hop(0.3); else foe.hop(0.5); await wait(200); },
  fight() { audio.music(rules(b).music); told = null; tags(); }, async first({ who: w }) { say('first', w); await wait(500); },
  async turn({ who: w }) { shown.hidden = b.you.hidden && w !== 'you' ? shown.hidden : b.you.hidden; if (w === 'you') { stage.clearDice(); banner('Your turn'); lamp(); if (intent(b).heavy && b.phase === 'you') say(b.foe.late && rules(b).lines.windup2 ? 'windup2' : 'windup'); await wait(360); } else { banner(`${F().kind}’${F().kind.endsWith('s') ? '' : 's'} turn`); await wait(420); } },
  async surge({ k } = {}) { say(k || 'surge'); audio.good(); stage.burst(me.chest(), 'spark', 16); await me.hop(0.4); }, async dodge({ k }) { say(k || 'dodge'); snd('slide'); await me.puff(); }, async bless({ k }) { if (k === 'spirit') tell('A hammer made of light hangs in the air beside you.'); else say(k || 'bless'); audio.heal(); stage.burst(me.chest(), 'holy', 18, { up: 2.4, g: 0.5, life: 1100 }); await wait(420); }, async shield({ k }) { say(k || 'shield'); stage.burst(me.chest(), 'arcane', 18, { up: 1.6, out: 2.6, g: 0 }); await wait(260); },
  async talk({ ok }) { if (ok) { audio.good(); foe.hop(0.2); } else { say('mercyNo'); foe.hop(0.4); } await wait(500); },
  async hide({ ok, k }) { say(k || (ok ? 'hideYes' : 'hideNo')); shown.hidden = ok; lamp(); snd('slide'); await wait(400); },
  async prop({ id, ok }) {
    say(id + (ok ? 'Yes' : 'No'));
    if (id === 'statue') { snd('creak'); if (ok) { const t = stage.topple(foe); await wait(640); snd('fall'); await t; } else await stage.wobble(); }
    if (kit[id]) {
      const t = kit[id], at = foe.chest(); if (!ok) { snd('creak'); await t.swing(0.12, 600, 2); return; }
      if (id === 'brazier') { snd('creak'); await t.drop(at, 420); snd('breath'); stage.burst(at, 'ember', 40, { up: 5, out: 4, size: 0.34, life: 1000 }); stage.lamps([[3.05, 1, -1.2]], 1); }
      if (id === 'trolley') { snd('slide'); const p = t.g.position, x0 = p.x, z0 = p.z; await tween(420, (k) => { p.x = x0 + (at.x - x0) * k; p.z = z0 + (at.z + 0.3 - z0) * k; }, ease.in); snd('shatter'); snd('glass'); stage.shake(0.35); stage.burst(at, 'white', 30, { up: 5, out: 4, size: 0.2 }); t.swing(1.2, 300, 1).then(() => t.hide()); }
      if (id === 'lid') { snd('creak'); await t.swing(0.1, 260, 1); snd('stamp'); stage.shake(0.35); stage.burst(t.chest(), 'spark', 16, { up: 3, out: 3 }); await foe.shake(0.14, 360); t.leave().then(() => t.hide()); }
      if (id === 'shelves') { snd('creak'); await t.drop(at, 520); snd('fall'); stage.shake(0.45); stage.burst(at, 'paper', 34, { up: 5, out: 4, size: 0.26, life: 1200 }); }
      if (id === 'cloth') { snd('whoosh'); const [x, z] = t.at; t.hide(); kit.cloth = stage.put('longtable:bare', x, z, { s: 0.92 }); const c = stage.put('cloth', x, z + 0.1, { s: 0.92 }), p = c.g.position, x0 = p.x, z0 = p.z; await tween(420, (k) => { p.x = x0 + (at.x - x0) * k; p.z = z0 + (at.z + 0.35 - z0) * k; p.y = 1.1 * Math.sin(k * Math.PI) + c.home.y; c.body.rotation.z = k * 0.5; }, ease.lin); snd('fall'); stage.burst(at, 'white', 18, { up: 2.6, out: 3, size: 0.2 }); await wait(260); c.leave().then(() => c.hide()); }
      if (id === 'gong') { audio.bell(); t.swing(0.4, 1500, 3); for (let i = 0; i < 2; i++) { stage.burst(t.chest(), 'arcane', 16, { up: 1, out: 6, g: 0, size: 0.3, life: 800 }); stage.shake(0.3); await wait(260); } }
      if (id === 'stall') { snd('creak'); await t.drop(at, 480); snd('fall'); snd('shatter'); stage.shake(0.45); stage.burst(at, 'white', 34, { up: 5, out: 4, size: 0.28, life: 1100 }); }
      if (id === 'bigbell') { me.hop(0.7); await t.swing(0.22, 700, 1); audio.bell(); t.swing(0.3, 1800, 4); for (let i = 0; i < 3; i++) { stage.burst(t.chest(), 'spark', 14, { up: 1, out: 7, g: 0, size: 0.3, life: 800 }); stage.shake(0.35); await wait(220); } await foe.shake(0.08, 420); }
      if (id === 'pews') { for (let i = 0; i < 4; i++) { snd('stamp'); await t.swing(0.03 + i * 0.012, 130, 1); } const p = t.g.position, x0 = p.x, z0 = p.z; await tween(300, (k) => { p.x = x0 + (at.x - x0) * k; p.z = z0 + (at.z + 0.3 - z0) * k; t.body.rotation.x = -k * 0.9; }, ease.in); snd('fall'); stage.shake(0.4); stage.burst(at.setY(0.7), 'dust', 20, { up: 2, out: 4, size: 0.4 }); t.leave().then(() => t.hide()); }
      if (id === 'choir') { me.hop(0.7); await wait(260); audio.music(''); const [x, z] = t.at; t.hide(); kit.choir = stage.put('singers:quiet', x, z, { s: 0.8 }); kit.choir.enter(0); await wait(900); await foe.shake(0.05, 500); audio.music(rules(b).music); }
      if (id === 'icicles') { snd('stamp'); await t.swing(0.06, 260, 1); await t.drop(at, 380); for (let i = 0; i < 3; i++) { snd('glass'); stage.burst(at, 'white', 14, { up: 4, out: 4, size: 0.24, life: 900 }); await wait(110); } snd('shatter'); stage.shake(0.45); }
      if (id === 'anchor') { snd('creak'); await t.swing(0.16, 420, 1); await t.drop(at, 420); audio.note(-17, { vol: 0.2, len: 1.6 }); snd('strike'); stage.shake(0.5); stage.burst(at, 'stone', 30, { up: 5, out: 4, size: 0.26 }); t.leave().then(() => t.hide()); }
      if (id === 'bucket') { snd('block'); const p = t.g.position, x0 = p.x, z0 = p.z; await tween(360, (k) => { p.x = x0 + (at.x - 0.5 - x0) * k; p.z = z0 + (at.z + 0.3 - z0) * k; t.body.rotation.z = -k * 1.5; }, ease.in); snd('slide'); stage.burst(at.setY(0.5), 'white', 34, { up: 3, out: 5, size: 0.24, life: 1100 }); wait(700).then(() => t.leave()).then(() => t.hide()); }
      if (id === 'net') { snd('whoosh'); await t.drop(at, 460); snd('fall'); stage.shake(0.2); await foe.shake(0.1, 420); t.leave().then(() => t.hide()); }
      if (id === 'horn') { for (const n of [-19, -26]) audio.note(n, { vol: 0.24, len: 1.9, type: 'sawtooth' }); t.swing(0.05, 1300, 5); for (let i = 0; i < 3; i++) { stage.burst(t.chest(), i ? 'arcane' : 'white', 18, { up: 1.6, out: 7, g: 0, size: 0.32, life: 900 }); stage.shake(0.35); await wait(240); } }
      if (id === 'lens') { snd('creak'); stage.light(8); await t.swing(0.14, 420, 1); t.bright(1.6); audio.good(); for (let i = 0; i < 3; i++) stage.fly('holy', t.chest(), at, { arc: 0.3, size: 1.3, ms: 300, delay: i * 80 }); await wait(420); stage.burst(at, 'holy', 30, { up: 3, out: 4, g: 0, life: 1000 }); await foe.shake(0.12, 420); t.bright(b.foe.late ? 1.2 : 0.9); lamp(); }
      if (id === 'sign') { snd('creak'); await t.drop(at, 460); snd('stamp'); snd('fall'); stage.shake(0.45); stage.burst(at, 'dust', 26, { up: 4, out: 4, size: 0.34 }); }
      if (id === 'winch') { me.hop(0.4); snd('stamp'); await wait(160); for (let i = 0; i < 4; i++) { snd('creak'); await t.swing(0.03, 120, 1); } foe.hop(0.7, 420); stage.burst(foe.chest(), 'star', 12, { up: 3, out: 3 }); await foe.shake(0.16, 420); }
      if (id === 'cornice') { me.cast(); snd('breath'); await wait(520); snd('creak'); await t.swing(0.05, 520, 2); const p = foe.home.clone(); await t.drop(p.setY(1), 420); snd('thunder'); stage.shake(0.6); for (let i = 0; i < 3; i++) stage.burst(foe.home.clone().setY(1.4 - i * 0.4), 'white', 22, { up: 3, out: 5, size: 0.34, life: 1300 }); await wait(260); }
      if (['churn', 'quilt', 'gravel', 'lullaby', 'flock', 'flat', 'pillow'].includes(id)) await pack(id, t, at);
      if (id === 'trapdoor') { snd('stamp'); t.swing(0.3, 300, 1); await wait(160); const y = foe.home.y; snd('creak'); await tween(240, (k) => { foe.home.y = y - k * 4; }, ease.in); snd('fall'); stage.shake(0.4); await wait(260); await tween(320, (k) => { foe.home.y = y - (1 - k) * 4; }, ease.back); stage.burst(foe.chest(), 'smoke', 14, { up: 2, out: 2, g: 0 }); }
      if (id === 'limelight') { snd('creak'); await t.swing(0.2, 500, 1); t.bright(1.5); audio.good(); stage.light(70); stage.burst(me.chest(), 'holy', 26, { up: 3, out: 4, g: 0, life: 1100 }); if (shade) { stage.burst(shade.chest(), 'dark', 16, { up: 2, out: 2 }); shade.leave().then(() => shade.hide()); } await wait(500); lamp(); }
    }
    if (id === 'bellows') { me.hop(0.7); await wait(260); snd('stamp'); if (ok) { await foe.shake(0.05, 300); snd('breath'); for (let i = 0; i < 4; i++) stage.burst(foe.chest().add({ x: (i - 1.5) * 0.6, y: (i % 2) * 0.5, z: 0.2 }), i % 2 ? 'smoke' : 'ember', 10, { up: 3, out: 2, g: -0.5 }); await foe.hop(0.4); } else await foe.hop(0.2); }
    if (id === 'dog') { audio.note(19, { vol: 0.12, len: 0.18 }); audio.note(24, { at: 0.2, vol: 0.12, len: 0.4 }); me.hop(0.3); await wait(420); const d = stage.add(CAST.biscuit, 4.6, 1.5, { size: 0.62, color: '#8a6a4a' }); if (ok) { await d.walk(foe.at[0] + 0.5, foe.at[1] + 0.5); snd('strike'); stage.burst(foe.home.clone().setY(0.8), 'white', 14, { up: 3, out: 3, size: 0.24 }); d.walk(-4.9, 1.8).then(() => d.hide()); await foe.hop(0.4); } else { await d.walk(3.4, 1.5); await d.hop(0.2); await wait(300); d.walk(4.9, 1.6).then(() => d.hide()); } }
    if (id === 'doorbell') { audio.note(12, { vol: 0.14, len: 0.9 }); audio.note(8, { at: 0.28, vol: 0.14, len: 1.2 }); me.hop(0.4); await wait(520); if (ok) { snd('stamp'); await foe.shake(0.14, 420); } else await foe.hop(0.15); }
    if (id === 'key') { snd('creak'); me.hop(0.7); await wait(260); await foe.shake(ok ? 0.12 : 0.2, 520); if (ok) { snd('coins'); stage.burst(foe.chest(), 'spark', 10, { up: 3, out: 2 }); } }
    if (id === 'lamp') { snd('creak'); if (ok) { await stage.dropLamp(foe); snd('shatter'); snd('breath'); stage.lamps([], 0); } else await stage.hung?.swing(0.3, 800, 2); }
    if (id === 'bell') { if (ok) { audio.bell(); await stage.ring(); } else { snd('creak'); await stage.bell?.swing(0.08, 600, 2); } }
  },
  // ---- what Chapter Three brought with it
  async muse({ roll }) { say('muse'); audio.tune([0, 3, 7], 0.09, { len: 0.35, vol: 0.09 }); stage.burst(me.chest(), 'note', 8, { up: 2.4, out: 1.6, g: 0.4, size: 0.4 }); now.rolled = reading(roll); live(); await wait(620); },
  async shape({ on, n, worn }) { shown.beast = on ? n : 0; say(on ? 'shape' : worn ? 'worn' : 'unshape'); snd(on ? 'breath' : 'pop'); stage.burst(me.chest(), 'smoke', 14, { up: 2, out: 2.2, g: 0 }); shape(on); tags(); if (on) stage.shake(0.25); await me.hop(0.3); await wait(260); },
  async shut() { say('shut'); await foe.hop(0.35, 300); await wait(200); },
  async late() { say('late'); if (b.id === 'ingle') { stage.shake(0.6); snd('creak'); await foe.hop(0.5, 700); } audio.music(''); snd('thunder'); stage.lamps([], 0); if (b.id === 'maud' && kit.lens) { const t = kit.lens, to = foe.home; snd('glass'); await t.drop(foe.chest(), 420); t.hide(); kit.lens = stage.put('lens', to.x - 0.25, 0.95, { s: 0.5 }); kit.lens.bright(1.2); kit.lens.enter(200); } await stage.repaint(rules(b).late?.page || 'gape', foe.chest().setY(3.4), 'smoke'); audio.music('boss'); lamp(); await wait(400); },
  // ---- and A Thousand Steps
  async pane({ n }) { if (b.id === 'suit') { await peel(n); return; } snd('shatter'); snd('glass'); stage.shake(0.4); stage.burst(foe.chest(), n > 1 ? 'arcane' : 'spark', 34, { up: 4, out: 4, size: 0.3, life: 1200 }); if (!b.foe.sheep) foe.dress(worn()); say('pane' + n); await foe.shake(0.1, 420); await wait(500); },
  async baa() { say('baa'); await foe.hop(0.25); await wait(620); },
  // ---- what Chapter Two brought with it
  async pay() { me.cast(); audio.heal(); await stage.fly('holy', me.chest(), foe.chest(), { arc: 1.4, size: 0.9, ms: 700 }); audio.good(); stage.burst(foe.chest(), 'petal', 20, { up: 3, out: 2.4, g: 3, life: 1300 }); foe.hop(0.35); await wait(500); },
  async fewer() { shown.foe = b.foe.hp; tags(); const m = foe.up.length > 1 && foe.up.pop(); if (m) { m.hop(0.3); await m.walk(2.6, -1.35); m.hop(0.2); } await wait(200); },
  async regen({ n, hp }) { shown.foe = hp; tags(); say('regen'); pop(foe, `+${n}`, 'heal'); stage.burst(foe.chest(), 'spark', 6, { up: 2, out: 1.2 }); await wait(620); },
  async idle() { say('idle'); if (shade) { await shade.hop(0.3); await shade.shake(0.1); } await wait(500); },
  async riposte({ k } = {}) { say(k || 'riposte'); const { hit } = me.lunge(foe.home, 300); await hit; snd('strike'); await wait(120); },
  async step({ who: w, far, quiet }) { shown.far = far; if (!quiet) say(w === 'you' ? (far ? 'fallBack' : 'closeIn') : far ? 'push' : 'foeIn'); snd('slide'); const s = $('#sheet .status'); if (s) s.outerHTML = pips(); await arrange(w); },
  async mate({ id, who: w }) { say(id === 'lampUp' ? 'guard' : id); const m = pals[w]; m?.hop(0.4); snd('slide'); if (id === 'lob' && m) { await stage.fly('star', m.chest(), foe.chest(), { arc: 1.4, size: 0.5 }); } else if (m) { stage.burst(m.chest(), id === 'stepIn' ? 'star' : 'spark', 8, { up: 2, out: 1.4 }); await wait(420); } },
  async cover({ by }) { say({ mirror: 'mirrorHit', keeper: 'both' }[by] || 'cover'); snd({ mirror: 'glass', keeper: 'whoosh' }[by] || 'block'); if (by === 'mirror') stage.burst(me.chest(), 'arcane', 22, { up: 2, out: 3 }); const m = pals[by]; if (by === 'keeper') await Promise.all([me.dodge(), m?.dodge()]); else if (m) { m.tint('#ff6a55'); await m.shake(); } await wait(420); },
  async spirit({ k } = {}) { if (k === 'wolves') { snd('whoosh'); await Promise.all([0, 1].map((i) => stage.fly('dark', me.home.clone().setX(me.home.x - 1 + i * 0.6).setY(0.9), foe.home.clone().setY(0.9), { arc: 0.5, size: 0.7, delay: i * 120 }))); snd('strike'); stage.burst(foe.home.clone().setY(0.8), 'dark', 12, { up: 2, out: 2 }); return; } if (k === 'animate') { snd('pop'); await Promise.all([0, 1, 2, 3].map((i) => stage.fly(i % 2 ? 'star' : 'note', me.home.clone().setX(me.home.x + (i - 1.5) * 1.1).setY(0.8), foe.chest(), { arc: 0.8, size: 0.5, delay: i * 80 }))); snd('strike'); stage.burst(foe.chest(), 'star', 12, { up: 2, out: 2 }); return; } if (k === 'guardians') { stage.burst(me.chest(), 'holy', 14, { up: 1.4, out: 3.4, g: 0 }); await wait(260); snd('block'); stage.burst(foe.chest(), 'holy', 12); return; } await stage.fly('holy', me.chest().add({ x: 0, y: 1, z: 0 }), foe.chest(), { arc: 1.2, size: 1 }); snd('block'); stage.burst(foe.chest(), 'holy', 12); },
  async wasted() { say('wasted'); foe.hop(0.6, 380); snd('whoosh'); stage.shake(0.2); await wait(620); },
  async bloodied() { say('bloodied'); await wait(300); }, async burn() { say('burn'); stage.burst(foe.chest(), 'ember', 14, { up: 3 }); await wait(260); }, async skip() { say('skip'); await wait(700); },
  async say({ k }) { say(k); if (k === 'saved') { pals.friend?.hop(0.4); audio.good(); await wait(500); } if (k === 'eat') { stage.burst(me.chest(), 'smoke', 8, { up: 1.6, out: 0.8, g: -1 }); await wait(300); } },
  async windup({ heavy, free, copy, instead, over }) { if (free) say('free'); if (over && !free) { say('over'); await loose(true); await wait(400); } if (instead) say('noShadow'); if (copy && shade) { shade.hop(0.5, 360); snd('whoosh'); await wait(240); return; } if (heavy) foe.hop(0.5, 380); else foe.hop(0.2); snd('whoosh'); await wait(220); },
  async swing({ ok, heavy, crit, cover, copy }) { if (copy && shade) { const { hit, all } = shade.lunge(me.home, 340); await hit; if (ok) { snd('whoosh'); say('copyDuck'); await me.dodge(); await all; } else if (!cover) { say('copy'); if (crit) stage.shake(0.45); } return; }
    const { hit, all } = heavy && LOOSE[b.id] && !b.foe.late ? loose() : foe.lunge(me.home, heavy ? 440 : 320); await hit; if (ok) { snd(Math.random() < 0.5 ? 'block' : 'whoosh'); say('duck'); await me.dodge(); await all; } else if (!cover) { say(heavy ? 'heavy' : 'hurt'); if (crit || heavy) stage.shake(0.45); } },
  async down() { say('down'); audio.music(''); audio.bad(); snd('fall'); lamp(); await me.fall(); await wait(500); },
  async save({ ok }) { say(ok ? 'holdYes' : 'holdNo'); stage.light(ok ? 14 : 4); audio.note(ok ? 3 : -9, { vol: 0.1 }); await wait(450); },
  async up({ hp }) { shown.you = hp; shown.cond.you.clear(); tags(); say('up'); audio.music(rules(b).music); audio.grand(); stage.burst(me.chest(), 'spark', 30, { up: 5, out: 3 }); lamp(); await me.stand(); await wait(500); },
};

// The big ones on the Dragon's Stair, which come from a long way off. over: they've gone right over your head.
const LOOSE = {
  slayer: (to) => { const g = kit.winch; if (!g) return wait(200); snd('creak'); g.swing(0.05, 360, 2); return wait(140).then(() => { snd('whoosh'); return stage.fly('axe', g.chest(), to, { arc: 0.2, size: 0.9, ms: 260 }); }); },
  ingle: (to) => { snd('breath'); stage.shake(0.4); return Promise.all(Array.from({ length: 9 }, (_, i) => stage.fly(i % 3 ? 'white' : 'smoke', foe.chest().add({ x: -0.7, y: 0.9, z: 0 }), to.clone().add({ x: (i % 3 - 1) * 0.4, y: (i % 2) * 0.4, z: 0 }), { arc: 0.1, size: 0.8, ms: 380, delay: i * 35 }))); },
};
function loose(over) { const to = me.chest(); if (over) to.add({ x: -2.6, y: 2.6, z: 0 }); foe.hop(0.16); const hit = LOOSE[b.id]?.(to) || wait(0); return over ? hit : { hit, all: hit }; }
// A piece of the Terrible Dragon has had enough.
async function peel(n) { snd('slide'); snd('pop'); stage.burst(foe.chest(), 'paper', 26, { up: 4, out: 3.4, size: 0.26, life: 1100 }); const [x, z] = foe.at, k = stage.add(CAST[n > 1 ? 'kob3' : 'kob2'], x + 0.8, z - 0.1, { size: 0.9, color: '#8a5a3a' }); foe.dress(worn()); say('pane' + n); k.hop(0.6, 300).then(() => k.walk(4.9, -0.9)).then(() => k.hide()); await foe.shake(0.1, 420); await wait(600); }
// What you carried up the mountain, and what she makes of it.
async function pack(id, t, at) {
  const slide = async (to, ms = 460, spin = 0) => { const p = t.g.position, a = p.clone(); await tween(ms, (k) => { p.set(a.x + (to.x - a.x) * k, a.y + Math.sin(k * Math.PI) * 0.4, a.z + (to.z + 0.5 - a.z) * k); t.body.rotation.z = -spin * k; }, ease.io); }, gone = () => t.leave().then(() => t.hide()), toes = foe.home.clone(); toes.x -= 1;
  if (id === 'churn') { snd('block'); await slide(toes, 560, 1.5); snd('slide'); for (let i = 0; i < 3; i++) { stage.burst(t.chest(), 'white', 12, { up: 2.4, out: 1.8, size: 0.2 }); foe.shake(0.03, 200); await wait(220); } gone(); }
  if (id === 'quilt') { snd('whoosh'); await t.raise(2.4, 320); await t.drop(at.clone().setY(2.4), 420); snd('fall'); stage.burst(at, 'petal', 24, { up: 2, out: 4, g: 3, life: 1200 }); await foe.shake(0.08, 500); }
  if (id === 'gravel') { t.swing(0.06, 900, 2); snd('page'); me.hop(0.12); await wait(500); snd('page'); await wait(420); gone(); }
  if (id === 'lullaby') { me.cast(); audio.tune([7, 5, 3, 0, 3, 5, 3], 0.22, { len: 0.6, vol: 0.08 }); await Promise.all([0, 1, 2, 3].map((i) => stage.fly('note', me.chest(), at, { arc: 1.4, size: 0.6, ms: 800, delay: i * 240 }))); gone(); }
  if (id === 'flock') { t.hide(); const list = [0, 1, 2, 3, 4].map((i) => stage.add(CAST.sheep, -4.4 - i * 0.55, 1.25 + (i % 2) * 0.2, { size: i === 4 ? 0.42 : 0.58, color: '#8a9a6a' })); list.forEach((m, i) => { m.enter(i * 40); wait(i * 150).then(() => m.walk(4.9, 1 + (i % 2) * 0.2, 1700)).then(() => m.hide()); }); for (let i = 0; i < 5; i++) { snd('place'); await wait(170); } await foe.hop(0.5, 420); }
  if (id === 'flat') { await slide(toes, 700); await t.raise(1.5, 700); await wait(260); gone(); }
  if (id === 'pillow') { snd('whoosh'); await t.drop(at, 360); snd('land'); stage.burst(at, 'white', 26, { up: 3.4, out: 3, size: 0.18, g: 1, life: 1700 }); await foe.shake(0.05, 300); }
}

// ---------------------------------------------------------------- how it ends
async function ending() {
  const mine = now.turn, how = b.end; await wait(300); if (mine !== now.turn) return;
  if (how === 'beat') { snd('fall'); if (b.id === 'mountain') { stage.burst(foe.chest(), 'dark', 50, { up: 5, out: 5, size: 1.1, life: 1500 }); foe.leave().then(() => foe.hide()); } else if (!foe.cull && !AFTER[b.id]) foe.fall(); } if (how === 'statue') { foe.hide(); const s = stage.add(LEGEND, 0.75, 0.75, { size: 1.3, stone: true }); s.base.visible = false; s.flat = true; s.tip(1); }          // the goblin is somewhere underneath
  if (how === 'mercy') { foe.stand(); shown.cond.foe.clear(); } if (how === 'lost') stage.light(5); else lamp(); if (b.id === 'hill' && how !== 'lost') for (let i = 0; i < 5; i++) setTimeout(() => stage.burst(foe.chest(), 'spark', 18, { up: 5, out: 3.6, g: 1, life: 1900, size: 0.34 }), i * 240);
  stage.clearDice(); untag(); audio.music(how === 'lost' ? 'defeat' : b.id === 'mountain' ? '' : 'victory', false); if (how !== 'lost' && b.id !== 'mountain') { audio.grand(); stage.burst(me.chest(), 'spark', 30, { up: 5, out: 3, life: 1200 }); me.hop(0.7); } if (AFTER[b.id]) { await AFTER[b.id](how); settled = true; } await wait(700); if (mine === now.turn) over();
}
// What the page looks like afterwards, for the ones who don't just fall over.
const AFTER = {
  async suit(how, quick) { if (how === 'lost') return; const [x, z] = foe.at, list = [['snib', x - 0.75, z + 0.55, 0.82], ['kob2', x + 0.35, z + 0.75, 0.95], ['kob3', x + 1.3, z + 0.35, 0.9]].map(([id, a, c, size]) => stage.add(CAST[id], a, c, { size, color: '#6a9a5a' })); list.forEach((m) => m.hide()); if (how === 'beat') { if (!quick) snd('fall'); foe.fall(); } else { foe.stand(); foe.dress(CAST.suit); } if (!quick) await wait(420); for (const m of list) { m.enter(0); if (!quick) { snd('pop'); await wait(200); } } },
  async slayer(how, quick) { const g = kit.winch; if (how === 'beat') { if (!quick) snd('fall'); foe.fall(); if (!quick && g) { await wait(300); snd('creak'); g.swing(0.1, 700, 3); await wait(240); snd('whoosh'); stage.shake(0.35); await stage.fly('axe', g.chest(), g.chest().add({ x: 0.2, y: 7, z: 0 }), { arc: 0, size: 0.9, ms: 700 }); } } else if (how === 'mercy') { foe.stand(); if (!quick) for (let i = 0; i < 4; i++) { snd('place'); g?.swing(0.015, 160, 1); await wait(190); } } },
  async ingle(how, quick) { if (how === 'beat') { if (!quick) { snd('fall'); stage.shake(0.6); stage.burst(foe.home.clone().setY(0.6), 'white', 40, { up: 3, out: 6, size: 0.32, life: 1400 }); } foe.fall(); } else { foe.stand(); if (!quick) { stage.burst(foe.chest(), 'heart', 8, { up: 2.4, out: 2, g: 0.6 }); await foe.hop(0.1); } } },
  async crab(how, quick) { if (how === 'lost') return; const [x, z] = foe.at; foe.stand(); foe.dress(CAST.crabBare); foe.resize(1.3); const home = stage.put('cottage', x + 0.35, z - 0.35, { s: 0.8 }); home.enter(0); if (!quick) { snd('stamp'); stage.burst(home.chest(), 'stone', 16, { up: 2, out: 3 }); await wait(500); }
    if (how === 'mercy') { if (!quick) { await foe.walk(-2.7, -0.3); snd('pop'); } else foe.place(-2.7, -0.3); foe.dress(CAST.crabBoat); foe.resize(1.5); kit.boat?.hide(); if (!quick) await foe.hop(0.4); } else if (quick) foe.hide(); else foe.walk(4.9, 1.4).then(() => foe.hide()); },
  async bones(how, quick) { if (how === 'lost') return; if (quick) foe.hide(); else { snd('fall'); stage.burst(foe.chest(), 'white', 30, { up: 4, out: 3, size: 0.26 }); await foe.shake(0.1, 300); foe.hide(); } const w = stage.put('barrow', foe.home.x - 0.1, 0.35, { s: 0.85 }); w.enter(0); if (!quick) { snd('land'); await wait(500); } },
  async glass(how, quick) { if (how === 'mercy') { foe.dress(CAST.pane); foe.stand(); if (quick) { foe.hide(); return; } await foe.walk(0.4, -1.2); stage.burst(foe.chest(), 'spark', 30, { up: 2, out: 3, g: 0, life: 1400 }); await wait(300); const y = foe.home.y; await tween(900, (k) => { foe.home.y = y + k * 1.1; }, ease.io); } else if (how === 'beat') { if (!quick) { for (let i = 0; i < 4; i++) { snd('glass'); stage.burst(foe.chest(), ['red', 'arcane', 'spark', 'star'][i], 22, { up: 3.4, out: 3.4, size: 0.26, life: 1500 }); await wait(130); } snd('shatter'); stage.light(60); } foe.hide(); } },
  async face(how, quick) { foe.stand(); foe.dress(CAST.aldousClean); const y = foe.home.y, low = foe.h * 0.36; if (quick) { foe.home.y = y - low; return; } snd('creak'); await tween(1500, (k) => { foe.home.y = y - low * k; }, ease.in); snd('fall'); stage.shake(0.6); stage.burst(foe.home.clone().setY(0.6), 'white', 34, { up: 2.4, out: 5, size: 0.3 }); await wait(300); },
  async keeper(how, quick) { const to = [me.at[0] + (how === 'lost' ? 1.95 : 1.4), me.at[1] + (how === 'lost' ? -0.1 : 0.22)]; foe.stand(); foe.dress(CAST.old); if (quick) { foe.place(...to); return; } snd('fall'); if (how === 'lost') me.fall(); await foe.walk(...to); await foe.hop(0.2); },
  async maud(how, quick) { if (how === 'mercy' && !quick) { const j = stage.put('nightlight', foe.home.x - 0.7, 0.9, { s: 0.75, y: 0.9 }); j.bright(1.2); await j.enter(0); audio.heal(); await wait(500); j.raise(-3, 1700).then(() => j.hide()); } if (how === 'lost') kit.lens?.hide(); foe.stand(); if (quick) { foe.hide(); return; } const y = foe.home.y; snd('slide'); await tween(1500, (k) => { foe.home.y = y - k * 4.4; }, ease.in); foe.hide(); stage.shake(0.2); },
};
function over() {
  const e = rules(b).endings[b.end], cut = b.id === 'mountain', stays = b; if (b.id === 'tomb' && b.end !== 'mercy') foe.hide(); if (AFTER[b.id] && !settled) AFTER[b.id](b.end, true); settled = false;
  sheet(`<h2>${e.title}</h2>${e.text.map((t) => `<p class="story">${em(pal(t))}</p>`).join('')}<div class="row"><button class="btn go" data-act="on">${cut ? 'Turn the page' : 'Go on'}</button></div>`, { on: () => after(stays) }, { cls: 'end', near: room() });
}
// A tap on the page rolls when a roll is all that's wanted, and hurries things along when they're already moving.
export function tapStage() { if (now.busy) { clock.speed = 2.6; return; } if (!b || $('#over').hidden) return; if (b.phase === 'defend') go(() => defend(b)); else if (b.phase === 'death') go(() => hold(b)); }
