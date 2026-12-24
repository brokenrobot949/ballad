// A Thousand Steps, the pages that aren't fights: the bottom of the stairs, three landings, the room under the altar, and four hundred people in the dark.
// It borrows people, talking and dice from tale.js, and the night's rest from tale2.js. The words are in data/steps.js and the rules in engine/story.js.
import { sheet, closeSheet, ic, esc, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, stand, helpers, climbOn, climbed, lay, answer, left } from '../engine/story.js';
import { figure, sheetOf } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { PEOPLES } from '../../data/peoples.js';
import { PAGES, LANDINGS, SPOTS, CLIMB, STRIPS, TRUTH, PRAYERS, GIFT, REST, STANDS, BIG, TOLD, HOOK } from '../../data/steps.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets'), TALL = { ...WIDE, top: 5.9 }, UP = { x: 0, half: 2.6, top: 6.6, front: 0.7, back: -3 }, sung = (t) => t.replaceAll('{name}', esc(run().hero.name.split(' ')[0]));          // TALL: far enough back to see where the face was

// ---------------------------------------------------------------- a ticket, and a stall
export async function foot(next) {
  const gone = stale(), r = run(), P = await open('foot', WIDE, 'road'); if (gone()) return;
  stage.put('hut', -2.45, -1.15, { s: 0.86 }).enter(40); const stall = stage.put('relicstall', 2.25, -1.2, { s: 0.88 }); stall.enter(90);
  await arrive([heroAt(0, 0.95), folk('bram', 1.05, 1.15), folk('dorrie', -1.05, 1.5), ...(pal() ? [folk('pockets', 0.45, 1.8)] : []), folk('jory', -1.5, -0.15), folk('marrow', 3.05, -0.15)], 100); if (gone()) return; stage.light(30); stage.prepare('climb');
  const near = { x: 0.9, half: 3, top: 3.5, front: 3.2, back: -2 };
  const rattle = async () => { cast.jory.walk(-0.75, 0.35); cast.hero.walk(1.05, 0.55); cast.marrow.hop(0.25); sheet(`${story(P.after)}${button(P.on)}`, { on: async () => { closeSheet(); for (let i = 0; i < 4; i++) { if (gone()) return; snd('place'); stage.shake(0.08 + i * 0.06); stage.burst(stall.chest(), 'white', 5 + i * 4, { up: 2, out: 2, size: 0.2 }); await stall.swing(0.02 + i * 0.015, 260, 2); } if (!gone()) next(); } }, { near }); };
  if (r.done.includes('jory')) { rattle(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); await cast.hero.walk(-0.55, 0.45); if (!gone()) talk('jory', { x: -0.9, half: 3, top: 3.5, front: 3.2, back: -2 }, (e) => { if (e?.ok) cast.jory.hop(0.4); if (!gone()) rattle(); }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- the stairs: three landings, and two people on each. You can see them all, but what you give away is gone
const SET = {          // the people, what they've got with them, and where you stand to talk
  goose: { who: ['dunnock', -2.15, 0], with: [['bench', -2.2, -0.75, { s: 0.92 }]], by: [-0.95, 0.6] },
  knees: { who: ['ambrose', 2.15, 0], with: [['votives', 3.05, -0.45, { s: 0.6 }]], by: [1.05, 0.65] },
  twins: { who: ['twins', -2.75, 0.1], and: [['twin2', -1.7, 0.2]], with: [['bench:ice', -2.3, -0.8, { s: 0.92 }], ['halfway', -2.2, 0.42, { s: 0.7 }]], by: [-0.75, 0.65] },
  mason: { who: ['mason', 2.35, -0.2], up: 0.86, with: [['parapet', 2.35, 0.05, { s: 0.92 }]], by: [1.05, 0.6] },
  tally: { who: ['tally', -2, 0], with: [['crosses', -2.95, -0.6, { s: 0.88 }]], by: [-0.85, 0.65] },
  down: { who: ['orrin', 2.15, 0], with: [], by: [1.05, 0.65] },
};
export async function climb(next) {
  const gone = stale(), r = run(), P = await open('climb', WIDE, 'road'); if (gone()) return; const line = [heroAt(0, 1.05), folk('jory', 1.05, 1.95), folk('bram', -1.2, 1.95), folk('dorrie', 2.15, 2.25), ...(pal() ? [folk('pockets', -0.1, 2.3)] : [])]; await arrive(line, 90); if (gone()) return; stage.light(32); stage.prepare('nave'); let out = [];
  const shine = (id) => { if (r.said?.[id]?.cid === 'light') cast[SPOTS[id].who]?.glow('#ffd98a', 0.6); };
  const set = async (i) => { const L = LANDINGS[i], m = stage.put(`stepstone:${L.step}`, 0.1, -1.5, { s: 0.8 }); out = [m]; m.enter(40); for (const id of L.ids) { const S = SET[id], who = folk(...S.who), more = (S.and || []).map((a) => folk(...a)); if (S.up) who.home.y += S.up; const things = S.with.map(([what, x, z, o]) => stage.put(what, x, z, o)); things.forEach((t, j) => t.enter(80 + j * 60)); [who, ...more].forEach((f, j) => f.enter(240 + j * 90).then(() => snd('land'))); out.push(...things, who, ...more); shine(id); } await wait(680); };
  const off = async () => { snd('whoosh'); for (const m of line) m.hop(0.25); await Promise.all(out.map((t) => t.leave())); out.forEach((t) => t.hide()); };
  const track = (n) => { const left = r.embers ?? sheetOf(r.hero).embers; return `<div class="lampline climb"><span class="grp">${LANDINGS.map((_, i) => `<i class="${i <= n ? 'on' : ''}">${ic('stairs')}</i>`).join('')}</span><span class="grp ember" aria-label="${left} Embers">${left > 5 ? `<i class="on">${ic('small-fire')}</i><b>${left}</b>` : Array.from({ length: Math.max(left, 3) }, (_, i) => `<i class="${i < left ? 'on' : ''}">${ic('small-fire')}</i>`).join('')}</span></div>`; };
  const landing = async (fresh = true) => {
    const i = climbed(r); if (i >= LANDINGS.length) { top(); return; } const L = LANDINGS[i]; if (fresh) { await set(i); if (gone()) return; } cast.hero.walk(0, 1.05); wipe(); stage.clearDice(); const seen = L.ids.filter((id) => r.done.includes(id)).length;
    sheet(`${track(i)}${seen ? '' : `<p class="story">${em(L.text)}</p>`}<div class="ways pair">${L.ids.map((id) => { const been = r.done.includes(id); return `<button class="way" data-act="spot" data-id="${id}" ${been ? 'disabled' : ''}>${ic(been ? 'check-mark' : SPOTS[id].icon)}<span><b>${SPOTS[id].name}</b>${been ? `<small>${CLIMB.been}</small>` : ''}</span></button>`; }).join('')}</div>${i || seen ? '' : `<p class="hint">${CLIMB.hint}</p>`}<div class="row"><button class="btn ${seen === L.ids.length ? 'go' : 'quiet'}" data-act="on">${L.on}</button></div>`, { spot: ({ id }) => visit(id), on: async () => { closeSheet(); climbOn(r); save(); await off(); if (!gone()) landing(); } }, { near: WIDE });
  };
  const visit = async (id) => { const S = SET[id], near = { x: Math.sign(S.who[1]) * 1.3, half: 2.75, top: 3.1, front: 3.2, back: -1.9 }, who = SPOTS[id].who; closeSheet(); aim(near, 700); await cast.hero.walk(...S.by); if (gone()) return; cast[who]?.hop(0.25);
    talk(id, near, async (e) => { if (gone()) return; const cid = r.said[id]?.cid; if (e?.ok && cid === 'light') { shine(id); snd('breath'); } if (e?.ok && cid === 'whistle') { const d = folk('biscuit', 0.2, 3); out.push(d); d.enter(0); await d.walk(-2.2, 0.75); d.hop(0.35); cast.twins?.hop(0.3); cast.twin2?.hop(0.3); } if (id === 'down' && e?.ok) cast.orrin?.walk(1.75, -0.35); if (!gone()) landing(false); }); };
  const top = () => { cast.hero.walk(0, 0.75); if (r.flags.lit) { audio.good(); stage.light(46); for (let i = 0; i < 5; i++) stage.burst(cast.hero.home.clone().setX((i - 2) * 1.5).setY(0.7), 'spark', 6, { up: 1.6, out: 0.6, life: 1400 }); } sheet(`${story([...CLIMB.top, r.flags.lit ? CLIMB.lit : CLIMB.dark])}${r.flags.lit ? kept('round-star', '<b>You have Inspiration.</b> Roll any d20 again.') : ''}${button(CLIMB.go)}`, { on: async () => { closeSheet(); await Promise.all([cast.hero.walk(0, -0.9), cast.jory.walk(0.8, -0.6)]); if (!gone()) next(); } }, { near: WIDE }); };
  if (climbed(r) || LANDINGS[0].ids.some((id) => r.done.includes(id))) landing(); else sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => { closeSheet(); landing(); } }, { near: WIDE });
}

// ---------------------------------------------------------------- the thousandth stair: somebody who's been expecting you, four strips of paper, a candle, and a night's sleep
export async function crypt(next) {
  const gone = stale(), r = run(), f = r.flags, P = await open('crypt', ROOM, 'tavern'); if (gone()) return; r.team ||= 'bram'; const marlo = Object.values(r.past || {}).some((p) => p.help?.includes('marlo'));
  stage.put('casket', 0.05, -1.25, { s: 0.92 }).enter(40); stage.put('ladder', 2.3, -1.35, { s: 0.95 }).enter(90); await arrive([heroAt(-0.75, 0.45), folk('plinth', 0.85, 0.15), folk('joryVest', 2.25, 0.35, {}, 'jory'), folk('dorrie', -2.55, 0.15), folk('bram', -1.75, 1.05), ...(pal() ? [folk('pockets', -0.9, 1.6)] : [])], 110); if (gone()) return; stage.light(20); stage.prepare('front');
  let boxes = null, tray = null; const step = () => { if (gone()) return; if (!r.done.includes('plinth')) talk('plinth', ROOM, step); else if (!f.strips) found(); else if (!f.truth) truth(0); else if (!r.hero.prayer) gift(); else rest(); };
  const found = () => { if (!boxes) { boxes = stage.put('mysteries', 0.1, 0.75, { s: 0.6 }); boxes.enter(0); snd('coins'); } if (f.mislaid) puzzle(STRIPS.no[f.mislaid]); else sheet(`<h2>${STRIPS.title}</h2>${story(words(r, STRIPS.text))}${button(STRIPS.go)}`, { on: () => { snd('page'); puzzle(); } }, { near: ROOM }); };
  const puzzle = (line = '', order = []) => { const full = order.length === 4;
    sheet(`<p class="story">${em(line || STRIPS.ask)}</p>${line ? '' : `<p class="hint top">${STRIPS.hint}</p>`}<div class="strips">${STRIPS.mixed.map((i) => { const at = order.indexOf(i); return `<button class="slip ${at < 0 ? '' : 'on'}" data-act="lay" data-id="${i}" aria-pressed="${at >= 0}"><i>${at < 0 ? '' : at + 1}</i><span>${sung(STRIPS.lines[i])}</span></button>`; }).join('')}</div><div class="row"><button class="btn quiet" data-act="again" ${order.length ? '' : 'disabled'}>${STRIPS.again}</button><button class="btn go" data-act="read" ${full ? '' : 'disabled'}>${STRIPS.put}</button></div>`,
      { lay: ({ id }) => { const i = +id; snd('place'); if (order.includes(i)) puzzle(line, order.filter((x) => x !== i)); else { audio.note([0, 3, 7, 12][order.length], { vol: 0.08 }); puzzle(line, [...order, i]); } }, again: () => puzzle(line), read: async () => { const t = lay(r, order); save(); if (t === 'no') { closeSheet(); audio.bad(); cast.plinth.shake(0.06); await wait(500); if (!gone()) puzzle(STRIPS.no[f.mislaid]); } else verse(t); } }, { near: ROOM, sound: '' }); };
  const verse = async (t) => { closeSheet(); audio.music(''); await wait(400); if (gone()) return; if (t === 'late') cast.dorrie.walk(-1.6, 0.35); audio.tune([0, 3, 7, 5, 3, 7, 12], 0.24, { len: 0.7, vol: 0.09 }); stage.burst(cast.hero.chest(), 'spark', 16, { up: 2, out: 2, g: 0.4, life: 1500 }); stage.light(34);
    sheet(`${story(STRIPS[t])}${slips()}${t === 'open' ? kept('round-star', '<b>You have Inspiration.</b> Roll any d20 again.') : ''}${button(STRIPS.on)}`, { on: step }, { near: ROOM }); };
  const slips = () => `<div class="found">${STRIPS.lines.map((l) => `<p>${sung(l)}</p>`).join('')}</div>`;
  const truth = (i) => { const L = words(r, TRUTH.list); audio.music(''); if (i === 1) { cast.hero.glow('#ffd98a', 0.5); stage.light(44); for (const k of ['jory', 'dorrie', 'plinth', 'bram']) cast[k]?.hop(0.12); } sheet(`${i ? '' : `<h2>${TRUTH.title}</h2>${slips()}`}${story(L[i])}${button(TRUTH.go[i])}`, { on: () => { if (i < L.length - 1) truth(i + 1); else { f.truth = true; save(); audio.music('tavern'); cast.hero.glow(''); stage.light(20); step(); } } }, { near: ROOM }); };
  const gift = (sel) => { if (!tray) { boxes?.leave().then(() => boxes.hide()); tray = stage.put('votives', 0.1, 0.7, { s: 0.62 }); tray.enter(120); tray.bright(0.5); } if (sel === undefined) { sheet(`<h2>${GIFT.title}</h2>${story(words(r, GIFT.text))}${button(GIFT.go)}`, { on: () => gift('') }, { near: ROOM, sound: 'slide' }); return; } sheet(`${sel ? '' : story([GIFT.ask])}<div class="ways boxes">${Object.entries(PRAYERS).map(([id, k]) => `<button class="way tall ${sel === id ? 'sel' : ''}" data-act="try" data-id="${id}" aria-pressed="${sel === id}">${ic(k.icon)}<span><b>${k.name}</b><small>${k.does}</small>${sel === id ? `<em>${em(k.text)}</em>` : ''}</span></button>`).join('')}</div><div class="row"><button class="btn go" data-act="on" ${sel ? '' : 'disabled'}>${sel ? 'I’ll take this one' : 'Look at the candles'}</button></div>`,
    { try: ({ id }) => { snd('breath'); stage.burst(tray.chest(), 'ember', 6, { up: 2, out: 0.8 }); gift(id); }, on: () => { if (!answer(r, sel)) return; save(); audio.good(); stage.fly('holy', tray.chest(), cast.hero.chest(), { arc: 1, size: 0.7, ms: 600 }).then(() => { stage.burst(cast.hero.chest(), 'spark', 14, { up: 3, out: 2 }); cast.hero.hop(0.4); }); sheet(`${kept(PRAYERS[sel].icon, `<b>${PRAYERS[sel].name}</b> ${PRAYERS[sel].does}`)}${story([GIFT.again])}${button('Have a sleep')}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); step(); } }, { near: ROOM }); } }, { near: ROOM, sound: '' }); };
  const rest = () => { if (marlo && !cast.marlo) { folk('marlo', 0.95, 1.4).enter(0); } pause(crack, { hint: REST.hint, again: rest, go: REST.go, team: 'Up there with you and Jory', chats: [['talkJory', 'visored-helm', 'Talk to Jory'], ...(marlo ? [['talkMarlo5', 'musical-notes', 'Talk to Old Marlo']] : []), ['talkDorrie5', 'theater-curtains', 'Talk to Dorrie'], ['talkBram5', 'conversation', 'Talk to Bram'], ...(pal() ? [['talkPockets5', 'swap-bag', 'Talk to Pockets']] : [])] }); };
  const crack = () => { audio.music(''); snd('stamp'); stage.shake(0.4); audio.note(-26, { vol: 0.2, len: 2.8 }); for (let i = 0; i < 4; i++) wait(i * 160).then(() => { if (!gone()) stage.burst(cast.hero.home.clone().setX((i - 1.5) * 1.5).setY(3.4), 'white', 8, { up: 0.2, out: 1, g: 5, size: 0.2, life: 1200 }); }); Object.values(cast).forEach((m) => m.shake(0.05, 500)); sheet(`${story(REST.rattle)}${button(`${ic('sprint')} Up the one stair`)}`, { on: next }, { near: ROOM }); };
  if (r.done.includes('plinth')) step(); else sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => { closeSheet(); step(); } }, { near: ROOM });
}

// ---------------------------------------------------------------- the top of the stairs, in the dark: what goes where the face was, and a light for everybody
const CROWD = [[-1.6, 1.15], [1.65, 1.15], [-2.5, 0.7], [2.55, 0.72], [-3.3, 1.2], [3.35, 1.25], [-2.05, 0], [2.1, 0], [-3.4, 0.15], [3.45, 0.2], [-2.75, -0.55], [2.8, -0.5]], COMES = { mason: 'mason', orrin: 'orrin', ambrose: 'ambrose', tally: 'tally', marrow: 'marrow', marlo: 'marlo' };          // who comes out to help, by what they're called in the list of dice
async function steps(tier) {
  const r = run(), ids = helpers(r).map((x) => x.id), list = [heroAt(-0.3, 0.5), folk('jory', 0.55, 0.55), folk('plinth', -1.1, 0.35), folk('bram', ...CROWD[0]), folk('dorrie', ...CROWD[1])]; if (pal()) list.push(folk('pockets', 0.2, 1.4));
  Object.keys(COMES).filter((k) => ids.includes(k)).forEach((k, i) => list.push(folk(COMES[k], ...CROWD[i + 2], {}, k))); if (ids.includes('goose')) { list.push(folk('dunnock', -3.45, 1.85), folk('goose', 0.95, 1.6)); } if (ids.includes('twins')) list.push(folk('twins', -0.8, 1.75), folk('twin2', 1.55, 1.85));
  if (ids.includes('glass')) { const m = folk('pane', 2.35, -1.45, {}, 'glass'); m.glow('#fff0c0', 0.5); list.push(m); } if (ids.includes('bones')) { const w = stage.put('barrow', 0.55, -0.85, { s: 0.7 }); w.enter(200); w.hop = () => w.swing(0.05, 500, 1); cast.bones = w; }
  if (!up(tier, 'his')) { const m = folk('aldousClean', -2.2, -1.55, {}, 'aldous'); m.home.y -= m.h * 0.36; list.push(m); } stage.lid = tier ? place(tier) : null; await arrive(list, 55); stage.light(tier === 'thousand' ? 14 : tier === 'half' ? 22 : 44);
}
// Where the face was. Sir Aldous only goes back up if there's enough light to lift him by, and the same goes for a mason.
const up = (tier, id) => run().stand === id && tier === 'thousand';
const HOLE = 4.53, set = (t, h) => { t.home.set(0, 0.42 + HOLE - h / 2, -4.25); t.g.position.copy(t.home); return t; };
function place(tier) {
  const r = run(), h = r.hero; if (r.stand === 'open') { const t = stage.put('bigLamp', 0, -2, { s: 1.05 }); set(t, t.h); t.bright(tier === 'few' ? 0.7 : 1.3); t.enter(0); return t; }
  if (up(tier, 'his')) { const t = stage.put('bigFace:open', 0, -2, { s: 0.74 }); set(t, t.h); t.bright(0.5); t.enter(0); return t; }
  if (r.stand === 'mine') { const some = tier === 'thousand', m = stage.add(figure(h), 0, -2, { size: (some ? 0.98 : 0.55) * PEOPLES[h.people].size, carved: some, pale: !some }); m.base.visible = false; if (some) set(m, m.h); else { m.home.y += tier === 'few' ? 0.35 : 0.8; m.home.z = -2.95; } m.idle = () => { m.g.position.copy(m.home); }; m.enter(0); return m; } return { gone: true };
}
export async function vigil(next) {
  const gone = stale(), r = run(); if (r.big) { await open('vigil', TALL, r.big.tier === 'few' ? 'tavern' : 'ending', r.big.tier); if (gone()) return; await steps(r.big.tier); if (!gone()) verdict(next); return; }
  const P = await open('vigil', TALL, ''); if (gone()) return; await steps(''); if (gone()) return; stage.prepare('thousand'); const roll = () => count(() => shine(next)); if (r.stand) { roll(); return; }
  const promise = () => { const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })); cast.jory.hop(0.2); cast.hero.walk(-0.1, 0.2); sheet(`${story(words(r, STANDS.text))}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); audio.good(); stage.burst(cast.hero.chest(), 'spark', 12, { up: 4, out: 1.4 }); if (id === 'his') cast.aldous?.hop(0.2); else if (id === 'mine') (cast.mason || cast.plinth).hop(0.5); else cast.bram.hop(0.5); if (!await play(ev, {})) return; await wait(600); if (!gone()) roll(); } }, { near: UP }); };
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { for (const k in cast) if (k !== 'aldous') cast[k].hop?.(0.12); promise(); } }, { near: TALL });
}
// Hand to hand. It starts with you, and goes to whoever's next.
async function shine(next) {
  const gone = stale(), r = run(), t = r.big.tier, me = cast.hero, all = Object.values(cast).filter((m) => m !== me && m.chest); closeSheet(); stage.clearDice(); snd('breath'); stage.burst(me.chest(), 'ember', 16, { up: 3, out: 1.4 }); audio.music(''); await wait(420); if (gone()) return;
  let from = me; const some = t === 'few' ? all.slice(0, 3) : all; for (const [i, m] of some.entries()) { if (gone()) return; const go = stage.fly('holy', from.chest(), m.chest(), { arc: 0.5, size: 0.45, ms: 230 }); audio.note([0, 3, 7, 10, 12, 15, 19, 22, 24, 27][i % 10], { vol: 0.07, len: 0.6 }); await go; stage.burst(m.chest(), 'spark', 5, { up: 1.6, out: 0.8 }); m.hop?.(0.16); from = m; }
  if (t === 'few') { audio.music('tavern'); for (let i = 0; i < 2; i++) { stage.light(8); snd('whoosh'); await wait(420); if (gone()) return; stage.light(44); snd('breath'); await wait(520); if (gone()) return; } await stage.repaint('few', me.chest(), 'spark'); if (gone()) return; stage.light(44); }
  else { audio.music('ending'); if (t === 'thousand') audio.grand(); else audio.good(); await stage.repaint(t, me.chest(), 'spark'); if (gone()) return; stage.light(t === 'half' ? 22 : 14); all.forEach((m, i) => wait(i * 50).then(() => m.hop?.(t === 'thousand' ? 0.6 : 0.35))); }
  if (up(t, 'his') && cast.aldous) { const a = cast.aldous; a.leave().then(() => a.hide?.()); delete cast.aldous; } stage.lid = place(t); snd('land'); await wait(1200); if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text)}${button('Go on')}`, { on: () => { sheet(`${story(words(r, TOLD[r.stand || 'open'][t.id]))}${button('Go on')}`, { on: () => view(next) }, { near: UP, cls: 'end' }); } }, { near: TALL, cls: 'end' }); }
function view(next) { const r = run(); snd('slide'); sheet(`<h2>${HOOK.title}</h2>${story(words(r, HOOK.text))}${button(`${ic('compass')} ${left(run()).length ? HOOK.go : 'Go on'}`)}`, { on: next }, { near: WIDE, cls: 'end' }); }
export async function endSteps() {
  const gone = stale(), t = run().big?.tier || 'half'; if (stage.id !== t || !stage.lid || stage.shut > 0.5 || !cast.plinth || !stage.cast.includes(cast.plinth)) { closeSheet(); clear(); audio.music(t === 'few' ? 'tavern' : 'ending'); await turnTo(t, WIDE); if (gone()) return; await steps(t); if (gone()) return; } else audio.music(t === 'few' ? 'tavern' : 'ending');
  finale();
}
