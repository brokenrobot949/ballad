// The Last Shore's pages that aren't fights: the harbor, the walk over the sea bed, the door that wants a knock, two chairs by a stove, and the boats.
// It borrows people, talking and dice from tale.js, and the night's rest from tale2.js. The words are in data/shore.js and the rules in engine/story.js.
import { $, sheet, closeSheet, ic, esc, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, tween, ease } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save, seed } from '../save.js';
import { words, stand, helpers, fork, rap, callThem, keepIt, left } from '../engine/story.js';
import { figure } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { PAGES, SPOTS, FORKS, KNOCK, NAMING, TRUTH, LETTER, KEPT, BOX, REST, STANDS, BIG, TOLD, HOOK } from '../../data/shore.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets'), FAR = { ...ROOM, top: 5.2 }, OUT = { ...WIDE, top: 5.4 };          // far enough back to see the light

// ---------------------------------------------------------------- a harbor with no sea in it, and a man wearing a boat
export async function quay(next) {
  const gone = stale(), r = run(), P = await open('quay', FAR, 'road'); if (gone()) return;
  await arrive([heroAt(-0.35, 0.95), folk('bram', -1.5, 0.55), folk('dorrie', -2.4, 1.05), ...(pal() ? [folk('pockets', -0.95, 1.65)] : []), folk('ferry', 1.55, 0.25)], 110); if (gone()) return; stage.light(30); stage.prepare('crab');
  const line = () => { stage.shake(0.12); audio.note(-21, { vol: 0.14, len: 2.4 }); Object.values(cast).forEach((m, i) => wait(i * 60).then(() => m.hop(0.15))); sheet(`${story(P.after)}${button(`${ic('sprint')} ${P.on}`)}`, { on: async () => { closeSheet(); for (const k of ['bram', 'dorrie', 'pockets']) cast[k]?.walk(0, 2.6); await cast.hero.walk(0, 2.7); if (!gone()) next(); } }, { near: FAR }); };
  if (r.done.includes('ferry')) { line(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); await cast.hero.walk(0.45, 0.6); if (!gone()) talk('ferry', ROOM, (e) => { if (e?.ok) cast.ferry.hop(0.4); if (!gone()) line(); }); } }, { near: FAR });
}

// ---------------------------------------------------------------- the bottom of the sea: two boats at a time, and only time for one
const SET = {          // the people, and what they've got with them: [what, x, z, how]
  margaret: { who: ['skipper', -1.45, 0.15], with: [['sitters', -2.55, -0.72, { s: 0.72, y: 0.92 }], ['patient', -2.55, -0.62, { s: 0.8 }]], by: [-0.6, 0.55] },
  nessa: { who: ['nessa', 2.4, 0.05], with: [['puddle', 2.4, 0.4, { s: 0.92 }]], by: [1.2, 0.6] },
  post: { who: ['post', -2.4, 0], with: [['postboat', -2.4, 0.25, { s: 0.95 }]], by: [-1.15, 0.6] },
  wrecker: { who: ['wrecker', 2.4, -0.1], up: 0.95, with: [['perchrock', 2.4, 0.12, { s: 0.95 }]], by: [1.15, 0.6] },
  whale: { who: null, with: [['whale', -2.3, -0.75, { s: 0.82 }]], by: [-0.7, 0.35] },
  kettle4: { who: ['kettle', 1.55, 0.2], with: [['salvage', 2.75, -0.55, { s: 0.85 }]], by: [0.6, 0.7] },
};
export async function flats(next) {
  const gone = stale(), r = run(), P = await open('flats', WIDE, 'road'); if (gone()) return; const line = [heroAt(0, 1.05), folk('bram', -0.95, 1.35), folk('dorrie', 0.95, 1.4), ...(pal() ? [folk('pockets', 0.1, 1.85)] : [])]; await arrive(line, 90); if (gone()) return; stage.light(32); stage.prepare('knock'); let out = [];
  const lay = async () => { out = []; const F = FORKS[fork(r)]; for (const id of F.ids) { const S = SET[id], set = S.with.map(([what, x, z, o]) => stage.put(what, x, z, o)), who = S.who && folk(...S.who); if (who && S.up) who.home.y += S.up; out.push(...set, ...(who ? [who] : [])); set.forEach((t, i) => t.enter(80 + i * 60)); who?.enter(260).then(() => snd('land')); } await wait(620); };
  const clearOut = async () => { snd('whoosh'); await Promise.all(out.map((t) => t.leave())); out.forEach((t) => t.hide()); };
  const roar = (n) => { audio.note(-21 + n * 2, { vol: 0.08 + n * 0.04, len: 2.2 }); stage.shake(0.06 + n * 0.08); };
  const three = (n) => `<div class="lampline tide">${[0, 1, 2].map((i) => `<i class="${i <= n ? 'on' : ''}">${ic('waves')}</i>`).join('')}<span>${FORKS[n].wave}</span></div>`;
  const pickOne = async () => {
    const i = fork(r); if (i >= FORKS.length) { next(); return; } const F = FORKS[i]; await lay(); if (gone()) return; roar(i); wipe(); stage.clearDice();
    sheet(`${three(i)}<p class="story">${em(F.text)}</p><div class="ways pair">${F.ids.map((id) => `<button class="way" data-act="spot" data-id="${id}">${ic(SPOTS[id].icon)}<span><b>${SPOTS[id].name}</b></span></button>`).join('')}</div><p class="hint">There’s only time for one of them.</p>`, { spot: ({ id }) => visit(id, F) }, { near: WIDE });
  };
  const visit = async (id, F) => {
    const S = SET[id], x = S.with[0][1], near = { x: Math.sign(x) * 1.3, half: 2.75, top: 3.1, front: 3.2, back: -1.9 }; closeSheet(); aim(near, 700); if (id === 'whale') cast.bram.walk(-1.75, 0.35); await cast.hero.walk(...S.by); if (gone()) return; if (S.who) cast[SPOTS[id].who]?.hop(0.25);
    talk(id, near, async () => { if (gone()) return; const other = F.ids.find((k) => k !== id); audio.note(-24, { vol: 0.14, len: 1.8 }); stage.shake(0.15); cast.hero.walk(0, 1.05); cast.bram.walk(-0.95, 1.35); sheet(`${story([F.lost[other]])}${button(fork(r) >= FORKS.length ? `${ic('sprint')} Run for it` : 'Keep going')}`, { on: async () => { closeSheet(); await clearOut(); if (!gone()) pickOne(); } }, { near: WIDE }); });
  };
  if (fork(r)) pickOne(); else sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { closeSheet(); pickOne(); } }, { near: WIDE });
}

// ---------------------------------------------------------------- nine bolts, and a knock that only two people know
export async function knock(next) {
  const gone = stale(), r = run(), near = { x: 0, half: 2.9, top: 3.9, front: 3.1, back: -2 }, P = await open('knock', near, ''); if (gone()) return;
  stage.put('lightframe', 0, -1.08, { s: 0.98 }).enter(60); const leaf = stage.put('lightdoor', -1.03, -1, { s: 0.98, hinge: 'left' }); leaf.enter(120); await arrive([heroAt(-0.15, 0.75), folk('bram', -1.75, 0.95), folk('dorrie', 1.6, 0.95), ...(pal() ? [folk('pockets', 0.8, 1.6)] : [])], 100); if (gone()) return; stage.light(34); stage.prepare('keeper');
  let tapped = '', quiet = 0; const rapped = (k) => { quiet = Date.now(); audio.note(-9, { vol: 0.16, len: k === 'l' ? 1.3 : 0.3 }); snd('block'); stage.shake(0.05); cast.hero.hop(k === 'l' ? 0.16 : 0.08); };
  const flash = async () => { while (!gone() && !r.flags.knock) { await wait(1500); for (const n of [900, 900, 260]) { if (gone() || r.flags.knock) return; if (Date.now() - quiet > 1800) stage.light(58); await wait(n); if (gone()) return; stage.light(30); await wait(320); } } };          // the light keeps telling you
  const inside = () => { sheet(`${story(r.flags.knock === 'open' ? KNOCK.open : KNOCK.late)}${r.flags.knock === 'open' ? kept('round-star', '<b>You have Inspiration.</b> Roll any d20 again.') : ''}${button('Go in')}`, { on: async () => { closeSheet(); snd('creak'); await leaf.open(1, 900); if (gone()) return; stage.light(60); await cast.hero.walk(0, -0.75); if (!gone()) next(); } }, { near }); };
  const board = (line = '') => { tapped = ''; const marks = () => [0, 1, 2].map((i) => `<i class="${{ l: 'long', s: 'short' }[tapped[i]] || ''}"></i>`).join('');
    sheet(`<p class="story">${em(line || KNOCK.ask)}</p><p class="hint">${KNOCK.hint}</p><div class="knocks" aria-live="polite">${marks()}</div><div class="row even"><button class="btn" data-act="tap" data-k="l">Long</button><button class="btn" data-act="tap" data-k="s">Short</button></div>`, { tap: async ({ k }) => { if (tapped.length > 2) return; tapped += k; $('#sheet .knocks').innerHTML = marks(); rapped(k); if (tapped.length < 3) return; const t = rap(r, tapped); save(); await wait(900); if (!gone()) heard(t); } }, { near }); };
  const heard = async (t) => { closeSheet(); if (t === 'no') { snd('stamp'); await wait(500); if (!gone()) board(KNOCK.no[r.flags.raps]); return; } audio.music(''); if (t === 'open') { snd('shatter'); await wait(700); audio.good(); } for (let i = 0; i < 9; i++) { if (gone()) return; snd('place'); leaf.swing(0.006, 120, 1); await wait(t === 'open' ? 240 - i * 12 : 90); } if (!gone()) inside(); };
  if (r.flags.knock) { inside(); return; } flash(); if (r.flags.raps) board(KNOCK.no[r.flags.raps]); else sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => board() }, { near });
}

// ---------------------------------------------------------------- two chairs: a name, the truth or a quarter of it, a box under the bed, and a night's sleep
export async function hearth(next) {
  const gone = stale(), r = run(), P = await open('hearth', ROOM, 'tavern'); if (gone()) return; r.team ||= 'bram';
  stage.put('armchair:yours', -1.15, -0.75, { s: 0.92 }).enter(40); stage.put('armchair:theirs', 1.05, -0.75, { s: 0.92 }).enter(80); await arrive([heroAt(-0.8, 0.4), folk('old', 0.8, 0.35), folk('dorrie', 2.25, 0.75), folk('bram', -2.35, 0.7), ...(pal() ? [folk('pockets', -1.5, 1.45)] : [])], 110); if (gone()) return; stage.light(20); stage.prepare('maud');
  const f = r.flags, step = () => { if (gone()) return; if (!r.pal) name(); else if (!r.done.includes('why')) talk('why', ROOM, step); else if (!f.truth) truth(0); else if (f.letter && !f.gave) letter(); else if (!r.hero.kept) box(); else rest(); };
  const name = (sug = some()) => { const take = () => { const n = $('#pal'), v = n.value.replace(/\s+/g, ' ').trim(); if (!v) { n.focus(); return; } callThem(r, v); save(); n.blur(); called(); };
    sheet(`<h2>${NAMING.title}</h2>${story(NAMING.text.slice(1))}<label class="namer"><span class="sr">${NAMING.hint}</span><input id="pal" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="${NAMING.hint}"><button class="btn quiet" data-act="roll" aria-label="Suggest a name">${ic('rolling-dices')}</button></label><div class="names">${sug.map((n) => `<button class="btn quiet" data-act="take" data-n="${n}">${n}</button>`).join('')}</div>${button(NAMING.go)}`,
      { take: ({ n }) => { $('#pal').value = n; snd('place'); }, roll: () => { const l = NAMING.names, n = $('#pal'); let x = n.value; while (x === n.value) x = l[seed() % l.length]; n.value = x; snd('die'); }, on: take }, { near: ROOM, cls: 'make' }); $('#pal').onkeydown = (e) => { if (e.key === 'Enter') take(); }; };
  const some = () => { const l = [...NAMING.names], out = []; while (out.length < 4) out.push(...l.splice(seed() % l.length, 1)); return out; };
  const called = () => { audio.grand(); const at = cast.old.chest(); stage.burst(at, 'ember', 24, { up: 4, out: 4, life: 1400 }); cast.old.hop(0.5); hud(P.chapter, P.title); sheet(`${story(words(r, NAMING.after))}${button(NAMING.on)}`, { on: step }, { near: ROOM }); };
  const truth = (i) => { const L = words(r, TRUTH.list); if (i === 1) cast.old.shake(0.04); audio.music(i ? '' : 'tavern'); sheet(`${i ? '' : `<h2>${TRUTH.title}</h2>`}${story(L[i])}${button(TRUTH.go[i])}`, { on: () => { if (i < L.length - 1) truth(i + 1); else { f.truth = true; save(); audio.music('tavern'); step(); } } }, { near: ROOM }); };
  const letter = () => { cast.hero.hop(0.15); sheet(`<div class="letter"><small>${esc(LETTER.label)}</small>${LETTER.text.map((t) => `<p>${em(t.replace(/^\*|\*$/g, ''))}</p>`).join('')}</div>${button(LETTER.go)}`, { on: () => { cast.old.walk(1.7, -0.3); sheet(`${story(words(r, LETTER.after))}${button(LETTER.on)}`, { on: () => { f.gave = true; save(); cast.old.walk(0.8, 0.35); step(); } }, { near: ROOM }); } }, { near: ROOM, sound: 'page' }); };
  const box = (sel = '') => { const h = r.hero, look = (id) => figure({ ...h, kept: id }); sheet(`${sel ? '' : `<h2>${BOX.title}</h2>${story(words(r, BOX.text))}`}<div class="ways boxes">${Object.entries(KEPT).map(([id, k]) => `<button class="way tall ${sel === id ? 'sel' : ''}" data-act="try" data-id="${id}" aria-pressed="${sel === id}">${ic(k.icon)}<span><b>${k.name}</b><small>${k.does}</small>${sel === id ? `<em>${em(k.text)}</em>` : ''}</span></button>`).join('')}</div><div class="row"><button class="btn go" data-act="on" ${sel ? '' : 'disabled'}>${sel ? 'I’ll take this one' : 'Pick something up'}</button></div>`,
    { try: ({ id }) => { stage.redress(cast.hero, look(id)); snd('place'); box(id); }, on: () => { if (!keepIt(r, sel)) return; save(); cast.hero.dress(figure(r.hero)); cast.hero.hop(0.5); audio.good(); stage.burst(cast.hero.chest(), 'spark', 14, { up: 3, out: 2 }); sheet(`${kept(KEPT[sel].icon, `<b>${KEPT[sel].name}.</b> ${KEPT[sel].does}`)}${story([BOX.again])}${button('Have a sleep')}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); step(); } }, { near: ROOM }); } }, { near: ROOM, sound: sel ? '' : 'slide' }); };
  const rest = () => pause(creak, { hint: REST.hint, again: rest, go: REST.go, team: `Up there with you and ${esc(r.pal)}`, chats: [['talkPal', 'teapot', `Talk to ${esc(r.pal)}`], ['talkDorrie4', 'theater-curtains', 'Talk to Dorrie'], ['talkBram4', 'conversation', 'Talk to Bram'], ...(pal() ? [['talkPockets4', 'swap-bag', 'Talk to Pockets']] : [])] });
  const creak = () => { audio.music(''); snd('creak'); stage.shake(0.35); audio.note(-24, { vol: 0.2, len: 2.6 }); Object.values(cast).forEach((m) => m.shake(0.05, 500)); sheet(`${story(REST.rattle)}${button(`${ic('sprint')} Up the stairs`)}`, { on: next }, { near: ROOM }); };
  if (r.pal) step(); else sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); cast.hero.walk(-1.05, -0.35); await cast.old.walk(0.95, -0.3); if (gone()) return; audio.music(''); sheet(`${story(NAMING.text.slice(0, 1))}${button(NAMING.ask)}`, { on: () => name() }, { near: ROOM }); } }, { near: ROOM });
}

// ---------------------------------------------------------------- a light to steer by, and everybody who's got a boat
const CROWD = [[-1.55, 1.2], [1.6, 1.15], [-2.45, 0.7], [2.5, 0.75], [-3.3, 1.25], [3.35, 1.3], [-2.05, -0.05], [2.05, -0.05], [-3.45, 0.2], [3.45, 0.25], [-1.1, 1.85], [1.15, 1.85]];
const COMES = { ferry: 'ferry', whelk: 'whelk', margaret: 'skipper', nessa: 'nessa', post: 'post', wrecker: 'wrecker', kettle: 'kettle' };          // who comes out to help, by what they're called in the list of dice
const FLEET = [[-3.1, -1.3, 0.62, 'r'], [3.05, -1.35, 0.6, 'b'], [-1.75, -1.75, 0.5, 'g'], [1.7, -1.8, 0.48, 'w'], [-0.75, -1.45, 0.42, 'b'], [0.95, -1.4, 0.44, 'r']];
const sail = (n, slow = false) => FLEET.slice(0, n).map(([x, z, s, c], i) => { const t = stage.put(`boatlet:${c}`, x, z, { s }), p = t.g.position, x0 = x + Math.sign(x) * 3.4; t.enter(slow ? i * 260 : 0); if (slow) { p.x = x0; tween(2200 + i * 200, (k) => { p.x = x0 + (t.home.x - x0) * k; t.body.rotation.z = Math.sin(k * 14) * 0.06 * (1 - k); }, ease.io); } return t; });
const boats = (tier) => ({ all: 6, most: 4, one: 1 }[tier] || 0);
async function shoreline(tier) {
  const r = run(), ids = helpers(r).map((x) => x.id), who = Object.keys(COMES).filter((k) => ids.includes(k)), list = [heroAt(-0.42, 0.55), folk('old', 0.5, 0.5), folk('bram', ...CROWD[0]), folk('dorrie', ...CROWD[1])]; if (pal()) list.push(folk('pockets', -0.05, 1.45)); who.forEach((k, i) => list.push(folk(COMES[k], ...CROWD[i + 2], {}, k)));
  if (ids.includes('maud')) { const m = folk('maud', -2.95, -1.55, { size: 1.55 }); list.push(m); } if (ids.includes('crab')) list.push(folk('crabBoat', 2.75, -0.75, {}, 'crab')); if (ids.includes('whale')) { const w = stage.put('whale', 0.4, -1.9, { s: 0.55 }); w.enter(200); w.hop = () => w.swing(0.05, 700, 1); cast.whale = w; }
  stage.fleet = tier ? sail(boats(tier)) : []; await arrive(list, 60); stage.light(tier === 'all' || tier === 'most' ? 16 : 44);
}
const scenery = (tier) => (tier === 'all' || tier === 'most' ? 'boats' : 'lamp');
export async function lamp(next) {
  const gone = stale(), r = run(); if (r.big) { await open('lamp', OUT, r.big.tier === 'one' ? 'tavern' : 'ending', scenery(r.big.tier)); if (gone()) return; await shoreline(r.big.tier); if (!gone()) verdict(next); return; }
  const P = await open('lamp', OUT, ''); if (gone()) return; await shoreline(''); if (gone()) return; stage.prepare('boats'); const roll = () => count(() => shine(next)); if (r.stand) { roll(); return; }
  const promise = () => { const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })); cast.old.hop(0.2); stage.burst(cast.old.chest(), 'holy', 16, { up: 1.6, out: 1.4, g: 0, life: 1200 }); stage.light(56); sheet(`${story(words(r, STANDS.text))}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); audio.good(); await given(id); if (gone()) return; if (!await play(ev, {})) return; await wait(500); if (!gone()) roll(); } }, { near: OUT }); };
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: async () => { closeSheet(); cast.hero.walk(-0.32, 0.55); await cast.old.walk(0.38, 0.5); if (!gone()) promise(); } }, { near: OUT });
}
async function given(id) {          // where the light goes
  const a = cast.hero, b = cast.old, fly = (from, to, delay = 0) => stage.fly('holy', from.chest(), to.chest(), { arc: 0.9, size: 0.55, ms: 520, delay }).then(() => { to.hop?.(0.3); stage.burst(to.chest(), 'spark', 6, { up: 2, out: 1.2 }); });
  if (id === 'home') { await fly(b, a); a.glow('#ffd98a', 0.5); } else if (id === 'keep') { await fly(a, b); b.glow('#ffd98a', 0.5); } else { const all = Object.values(cast).filter((m) => m !== a && m !== b); await fly(b, a); await Promise.all(all.map((m, i) => fly(a, m, i * 90))); }
}
async function shine(next) {
  const gone = stale(), r = run(), t = r.big.tier, at = cast.hero.chest(), all = Object.values(cast); closeSheet(); stage.clearDice(); snd('breath'); stage.burst(at, 'ember', 20, { up: 5, out: 3 }); await wait(500); if (gone()) return;
  if (t === 'one') { audio.music('tavern'); stage.light(24); stage.burst(at, 'smoke', 12, { up: 2, out: 1.4, g: -1, life: 1300 }); await wait(1100); if (gone()) return; stage.fleet = sail(1, true); await wait(1500); snd('block'); stage.shake(0.12); all.forEach((m, i) => wait(200 + i * 160).then(() => { if (!gone()) { stage.burst(m.chest(), 'spark', 5, { up: 1.6, out: 0.8 }); audio.note([3, 7, 10, 12, 15, 19, 22, 24][i % 8] - 12, { vol: 0.05 }); } })); await wait(1300); }
  else { audio.music('ending'); if (t === 'all') audio.grand(); else audio.good(); await stage.repaint('boats', at, 'spark'); if (gone()) return; stage.light(16); stage.fleet = sail(boats(t), true); all.forEach((m, i) => wait(i * 60).then(() => m.hop?.(t === 'all' ? 0.7 : 0.4))); await wait(1500); }
  if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text)}${button('Go on')}`, { on: () => { cast.old.hop(0.2); sheet(`${story(words(r, TOLD[r.stand || 'keep'][t.id]))}${button('Go on')}`, { on: () => round(next) }, { near: OUT, cls: 'end' }); } }, { near: OUT, cls: 'end' }); }
async function round(next) { const gone = stale(); closeSheet(); for (const n of [50, 14, 50]) { if (gone()) return; stage.light(n); snd('slide'); await wait(520); } if (gone()) return; stage.light(24); sheet(`<h2>${HOOK.title}</h2>${story(words(run(), HOOK.text))}${button(`${ic('compass')} ${left(run()).length ? HOOK.go : 'Go on'}`)}`, { on: next }, { near: OUT, cls: 'end' }); }
export async function endShore() {
  const gone = stale(), t = run().big?.tier || 'most'; if (!stage.fleet?.length || stage.shut > 0.5 || !stage.fleet.every((b) => stage.cast.includes(b))) { closeSheet(); clear(); audio.music(t === 'one' ? 'tavern' : 'ending'); await turnTo(scenery(t), WIDE); if (gone()) return; await shoreline(t); if (gone()) return; } else audio.music(t === 'one' ? 'tavern' : 'ending');
  finale();
}
