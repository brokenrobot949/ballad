// Aldermark, the pages that aren't fights: a gate, a street where they'll only swap, a courtroom, a landing, the highest roof there is, and a square with all its shutters shut.
// It borrows people, talking and dice from tale.js, and the night's rest from tale2.js. The words are in data/crown.js and the rules in engine/story.js.
import { sheet, closeSheet, ic, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, tween } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, stand, helpers, pocket, robe, plead, borrow, panes, nextTo, rapAt, shutAll, shoutOut, left } from '../engine/story.js';
import { sheetOf } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { CAST } from '../../data/peoples.js';
import { PAGES, SPOTS, ITEMS, TOWN, CASE, LOANS, GIFT, REST, VIEWS, DUCK, PANES, STANDS, BIG, TOLD, HOOK } from '../../data/crown.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets');
const things = (list) => list.map(([id, x, z, o], i) => { const t = stage.put(id, x, z, o); t.enter(50 + i * 60); return t; });
const swapped = (old, id, o = {}) => { const [x, z] = old.at, t = stage.put(id, x, z, o); old.hide(); t.enter(0); return t; };          // one thing where another one was
// A page that's got too much to say to go on a phone in one go. n: how much of it comes first.
const opening = (P, T, n, on, near) => sheet(`${head(P)}${story(T.slice(0, n))}${button(P.mid)}`, { on: () => sheet(`${story(T.slice(n))}${button(P.go)}`, { on }, { near }) }, { near });
const bram = (x, z) => folk({ wig: 'bramWig', mop: 'bramMop' }[run().flags.robe] || 'bram', x, z, { size: 1.28, color: '#8a5a3a' }, 'bram');          // in whatever he's got on his head

// ---------------------------------------------------------------- a gate, and somebody behind it
export async function citygate(next) {
  const gone = stale(), r = run(), P = await open('citygate', WIDE, 'road'); if (gone()) return; const [, door] = things([['nolend', -2.75, -1.15, { s: 0.68 }], ['citydoor', 0.75, -1.5, { s: 0.8 }]]);
  await arrive([heroAt(-0.55, 0.7), folk('bram', -1.75, 0.9), folk('dorrie', -1.2, 1.75), ...(pal() ? [folk('pockets', 0.05, 1.8)] : [])], 100); if (gone()) return; stage.light(26); stage.prepare('lanes');
  const near = { x: 0.35, half: 2.7, top: 3.3, front: 3.2, back: -2 };
  const caught = async () => { closeSheet(); audio.music(''); stage.light(46); snd('breath'); stage.burst(cast.hero.chest(), 'spark', 24, { up: 3, out: 3 }); await wait(420); if (gone()) return; audio.whistle(); door.swing(0.01, 400, 2); const p = folk('peebles', 2.1, 0.05); await p.enter(0); if (gone()) return; p.hop(0.4); for (let i = 0; i < 3; i++) wait(500 + i * 380).then(() => { if (!gone()) { snd('stamp'); stage.shake(0.1 + i * 0.05); } }); for (const k of ['bram', 'dorrie', 'pockets']) cast[k]?.hop(0.2); sheet(`${story(P.after)}${button(P.on)}`, { on: next }, { near: WIDE }); };
  if (r.done.includes('peebles')) { caught(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); await cast.hero.walk(0.15, 0.1); if (gone()) return; for (let i = 0; i < 3; i++) { snd('block'); door.swing(0.006, 160, 1); await wait(220); if (gone()) return; } snd('slide'); talk('peebles', near, () => { if (!gone()) caught(); }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- the street. Everybody's got something, and everybody wants something else
const SET = {          // who they are and where, what's round them, and where you stand to talk
  batch: { who: ['batch', -2.05, -0.75], with: [['bakery', -3.05, -1.45, { s: 0.74 }]], by: [-1.1, 0] },
  perch: { who: ['perch', -0.1, -0.95], with: [['wigpost', -0.75, -1.3, { s: 0.6 }]], by: [0.45, 0.1] },
  lark: { who: ['lark', 0.8, -0.75], with: [['yarddoor', 1.35, -1.35, { s: 0.7 }]], by: [0.35, 0.2] },
  lou: { who: ['lou', 2.72, -0.95], up: 0.95, with: [['eaves', 3.3, -1.25, { s: 0.94 }]], by: [2, 0.2] },
  chip: { who: ['chip', -2.35, 0.7], with: [['stones', -3.25, 0.35, { s: 0.62 }]], by: [-1.3, 1] },
  pip: { who: ['pip', 2.75, 0.85], with: [], by: [1.75, 1.05] },
};
export async function street(next) {
  const gone = stale(), r = run(), P = await open('street', WIDE, 'market'); if (gone()) return; pocket(r); save(); const list = [heroAt(0.1, 1.15)], kit = {};
  // What it looks like once you've been: a hot oven, a lit lamp, a door that's stopped banging.
  const after = (id, quick) => { const s = r.said?.[id]; if (!s) return; const how = s.cid, w = SET[id].with[0], o = w && { ...w[3] }, m = cast[SET[id].who[0]];
    if (id === 'batch' && how === 'light') { kit.batch = swapped(kit.batch, 'bakery:lit', o); if (!quick) { snd('breath'); stage.burst(kit.batch.chest(), 'ember', 18, { up: 3, out: 2 }); } }
    if (id === 'perch') { kit.perch = swapped(kit.perch, how === 'light' ? 'oldpost:lit' : 'oldpost', { s: 0.6 }); if (how === 'light') { kit.perch.bright(0.5); if (!quick) audio.good(); } const h = folk('hen', 0.25, -0.35); h.enter(0); if (!quick) h.hop(0.5); }
    if (id === 'lark' && s.ok) { kit.lark = swapped(kit.lark, 'yarddoor:open', o); const f = folk('finch', 1.75, -0.75); f.enter(120); }
    if (id === 'lou' && !(how === 'swap')) { m.home.y -= SET.lou.up; if (!quick) { snd('land'); m.hop(0.2); } }
    if (id === 'pip') m.dress(how === 'swap' ? CAST.pipHands : CAST.pip.slice(0, -1)); };
  for (const id in SET) { const s = SET[id]; for (const w of s.with) [kit[id]] = things([w]); const m = folk(...s.who); if (s.up) m.home.y += s.up; list.push(m); }
  list.push(folk('ada', 1.05, 2.15), bram(-0.95, 2.2), folk('dorrie', -2.1, 2.35), ...(pal() ? [folk('pockets', 2.05, 2.4)] : [])); await arrive(list, 55); if (gone()) return; for (const id in SET) after(id, true); stage.light(24); stage.prepare('trial');
  const track = () => { const left = r.embers ?? sheetOf(r.hero).embers, load = r.load || []; return `<div class="lampline climb swap"><span class="grp"><b>${TOWN.got}</b>${load.map((id) => `<i class="on" title="${ITEMS[id].name}" aria-label="${ITEMS[id].name}">${ic(ITEMS[id].icon)}</i>`).join('')}</span><span class="grp ember" aria-label="${left} Embers">${left > 5 ? `<i class="on">${ic('small-fire')}</i><b>${left}</b>` : Array.from({ length: Math.max(left, 3) }, (_, i) => `<i class="${i < left ? 'on' : ''}">${ic('small-fire')}</i>`).join('')}</span></div>`; };
  const hub = () => { if (gone()) return; cast.hero.walk(0.1, 1.15); wipe(); stage.clearDice(); const some = r.done.some((id) => SPOTS[id]), ready = (r.load || []).includes(TOWN.last) || Object.keys(SPOTS).every((id) => r.done.includes(id));
    sheet(`${track()}${some ? '' : `<p class="hint">${em(TOWN.hint)}</p>`}<div class="ways pair six">${Object.entries(SPOTS).map(([id, s]) => { const been = r.done.includes(id); return `<button class="way" data-act="spot" data-id="${id}" ${been ? 'disabled' : ''}>${ic(been ? 'check-mark' : s.icon)}<span><b>${s.name}</b>${been ? `<small>${TOWN.been}</small>` : ''}</span></button>`; }).join('')}</div>${button(`${ic('gavel')} ${TOWN.go}`, 'on', ready ? 'go' : 'quiet')}`, { spot: ({ id }) => visit(id), on: off }, { near: WIDE }); };
  const visit = async (id) => { const s = SET[id], who = s.who[0], x = s.who[1], near = { x: Math.max(-1.7, Math.min(1.7, x * 0.72)), half: 2.5, top: 3.1, front: 3.2, back: -1.9 }; closeSheet(); aim(near, 700); await cast.hero.walk(...s.by); if (gone()) return; cast[who]?.hop(0.2); talk(id, near, (e) => { if (gone()) return; if (e) after(id); hub(); }); };
  const off = () => { const how = robe(r); save(); cast.bram.dress(CAST[how === 'wig' ? 'bramWig' : 'bramMop']); cast.bram.walk(-0.75, 1.6).then(() => { if (!gone()) { cast.bram.hop(0.4); stage.burst(cast.bram.chest(), how === 'wig' ? 'star' : 'dust', 10, { up: 3, out: 1.6 }); } }); if (how === 'wig') audio.good(); else snd('pop'); cast.ada.hop(0.2); sheet(`${story(TOWN[how])}${how === 'wig' ? kept('round-star', TOWN.proud) : ''}${button(`${ic('gavel')} ${TOWN.go}`)}`, { on: async () => { closeSheet(); await Promise.all([cast.hero.walk(0.5, 3), cast.bram.walk(-0.6, 3), cast.ada.walk(1.4, 3)]); if (!gone()) next(); } }, { near: { x: -0.2, half: 2.8, top: 3.3, front: 3.2, back: -2 } }); };
  if (r.flags.robe) off(); else if (r.done.some((id) => SPOTS[id])) hub(); else opening(P, words(r, P.text), 1, () => { cast.ada.hop(0.2); hub(); }, WIDE);
}

// ---------------------------------------------------------------- the City of Aldermark against you
const BLOCK = { s: 0.75 }, UP = 0.96;
export async function trial(next) {
  const gone = stale(), r = run(), f = r.flags, T = { ...WIDE, top: 5.3 }, P = await open('trial', T, 'court'); if (gone()) return; const [, box] = things([['block', 0, -1.6, BLOCK], ['dock', -1.95, 0.72, { s: 0.48 }]]);
  const her = folk('justice', 0, -1.5); her.home.y += UP; await arrive([her, heroAt(-1.15, 1.35), bram(-0.55, 0.45), folk('penny', 1.75, 0.35), folk('ada', -3.05, 0.75), folk('dorrie', 3.05, 0.95), ...(pal() ? [folk('pockets', 2.45, 1.55)] : [])], 90); if (gone()) return; stage.light(24);
  const side = { x: 0.2, half: 3.1, top: 4.9, front: 3.2, back: -2 };
  const stir = async () => { closeSheet(); audio.music(''); snd('creak'); audio.note(-26, { vol: 0.2, len: 2.2 }); await her.shake(0.03, 900); if (gone()) return; snd('stamp'); stage.shake(0.5); her.home.y -= UP; her.walk(0, -0.75); stage.burst(her.home.clone().setY(0.5), 'white', 26, { up: 2, out: 5, size: 0.3, life: 1200 }); for (const k in cast) if (k !== 'justice') cast[k].hop?.(0.3); await wait(500); if (!gone()) sheet(`${story(CASE.stir)}${button(CASE.on)}`, { on: next }, { near: T }); };
  const won = (how) => { audio[how === 'open' ? 'grand' : 'good'](); cast.bram.hop(0.7); stage.burst(cast.bram.chest(), 'star', 16, { up: 4, out: 3 }); for (const k in cast) if (k !== 'justice' && k !== 'penny') wait(200 + Math.random() * 400).then(() => { if (!gone()) cast[k]?.hop?.(0.35); }); sheet(`${story(CASE[how])}${how === 'open' ? kept('round-star', CASE.proud) : ''}${button('Go on')}`, { on: stir }, { near: T }); };
  const paper = (no) => { const tried = f.pleas || []; sheet(`${story(no ? [no] : CASE.ask)}<p class="hint">${CASE.hint}</p><div class="deed">${CASE.lines.map((l) => `<button data-act="line" data-id="${l.id}" ${tried.includes(l.id) ? 'disabled' : ''}>${l.text}</button>`).join('')}</div>`, { line: ({ id }) => { const how = plead(r, id); save(); if (how === 'no') { snd('no'); cast.penny.hop(0.15); cast.bram.shake(0.05); paper(CASE.lines.find((l) => l.id === id).no); } else { snd('page'); won(how); } } }, { near: side, sound: no ? '' : 'page' }); };
  const read = () => { snd('stamp'); cast.penny.hop(0.2); sheet(`${story(CASE.charge)}${button(CASE.go[0])}`, { on: () => { audio.music(''); cast.hero.shake(0.04); stage.light(16); sheet(`${story(CASE.sorry)}${button(CASE.go[1])}`, { on: () => { audio.music('court'); stage.light(24); things([['iou', 0.75, 0.75, { s: 0.42 }]]); cast.bram.walk(0.15, 0.55); paper(); } }, { near: side }); } }, { near: side }); };
  const stood = async () => { box.swing(0.02, 200, 1); await cast.hero.walk(-1.95, 0.4); cast.hero.home.y += 0.22; };
  if (f.plea) { await stood(); if (!gone()) won(f.plea); return; } if (f.pleas?.length) { await stood(); if (!gone()) paper(); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: async () => { closeSheet(); await stood(); if (!gone()) read(); } }, { near: T });
}

// ---------------------------------------------------------------- the first landing, and half the street on tiptoe
const CREEP = [['lark', 0.35, -0.6], ['finch', 1.15, -0.75], ['batch', 1.95, -0.35], ['pip', 0.75, 0.35], ['perch', 2.75, 0.15]];
export async function landing(next) {
  const gone = stale(), r = run(), P = await open('landing', ROOM, 'tavern'); if (gone()) return; r.team ||= 'bram'; const seats = [[-2.75, 0.1], [2.65, 1.25], [-1.85, 1.35]]; let tray = null;
  await arrive([heroAt(-0.85, 0.75), bram(...seats[0]), folk('penny', ...seats[1]), folk('ada', ...seats[2]), folk('dorrie', 1.55, 1.75), ...(pal() ? [folk('pockets', -0.45, 1.85)] : [])], 110); if (gone()) return; stage.light(20); stage.prepare('counting');
  const step = () => { if (gone()) return; if (r.hero.lent) rest(); else gift(); };
  const gift = async (sel) => {
    if (sel === undefined) { closeSheet(); const list = CREEP.map(([id, x, z]) => folk(id, x, z)), lou = folk('lou', -0.95, -1.35); lou.home.y += 1.7; for (const [i, m] of [...list, lou].entries()) { m.enter(i * 130).then(() => { if (!gone()) snd('place'); }); } await wait(1100); if (gone()) return; sheet(`<h2>${GIFT.title}</h2>${story(GIFT.text)}${button(GIFT.go)}`, { on: () => { tray = stage.put('lends', 0.35, 1.05, { s: 0.62 }); tray.enter(0); gift(''); } }, { near: ROOM }); return; }
    sheet(`${sel ? '' : story([GIFT.ask])}<div class="ways boxes">${Object.entries(LOANS).map(([id, k]) => `<button class="way tall ${sel === id ? 'sel' : ''}" data-act="try" data-id="${id}" aria-pressed="${sel === id}">${ic(k.icon)}<span><b>${k.name}</b><small>${k.does}</small>${sel === id ? `<em>${em(k.text)}</em>` : ''}</span></button>`).join('')}</div><div class="row"><button class="btn go" data-act="on" ${sel ? '' : 'disabled'}>${sel ? 'I’ll borrow this one' : 'Have a look at them'}</button></div>`,
      { try: ({ id }) => { snd('place'); cast[{ specs: 'perch', watch: 'finch', penny: 'pip' }[id]]?.hop(0.3); gift(id); }, on: () => { if (!borrow(r, sel)) return; save(); audio.good(); stage.fly('star', tray.chest(), cast.hero.chest(), { arc: 1, size: 0.7, ms: 600 }).then(() => { if (!gone()) { stage.burst(cast.hero.chest(), 'spark', 14, { up: 3, out: 2 }); cast.hero.hop(0.4); } }); sheet(`${kept(LOANS[sel].icon, `<b>${LOANS[sel].name}.</b> ${LOANS[sel].does}`)}${story([GIFT.again])}${button('Have a sleep')}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); tray.leave().then(() => tray.hide()); for (const id of [...CREEP.map((c) => c[0]), 'lou']) { const m = cast[id]; delete cast[id]; m?.walk(4.8, m.at[1]).then(() => m.hide()); } step(); } }, { near: ROOM }); } }, { near: ROOM, sound: '' }); };
  const rest = () => pause(bill, { hint: REST.hint, again: rest, go: REST.go, team: 'Up there with you and Ada', chats: [['talkAda', 'old-lantern', 'Talk to Ada'], ['talkPenny', 'abacus', 'Talk to Mr. Pennyweight'], ['talkDorrie7', 'theater-curtains', 'Talk to Dorrie'], ['talkBram7', 'conversation', 'Talk to Bram'], ...(pal() ? [['talkPockets7', 'swap-bag', 'Talk to Pockets']] : [])] });
  const bill = () => { audio.music(''); snd('page'); const b = stage.put('iou', 0.4, 0.95, { s: 0.36, y: 3.4 }); b.enter(0).then(() => { if (!gone()) { b.swing(0.4, 1500, 3); b.raise(-3.4, 1400).then(() => snd('place')); } }); for (let i = 0; i < 5; i++) wait(500 + i * 260).then(() => { if (!gone()) snd('pen'); }); sheet(`${story(REST.bill)}${button(REST.on)}`, { on: next }, { near: ROOM }); };
  if (r.hero.lent) rest(); else opening(P, P.text, 1, () => gift(), ROOM);
}

// ---------------------------------------------------------------- the highest roof there is
const PEEP = { x: 0, half: 2.35, top: 4.35, front: 0.9, back: -1.9 };
export async function longglass(next) {
  const gone = stale(), r = run(), f = r.flags, P = await open('longglass', WIDE, '', 'highroof'); if (gone()) return; const [glass, box] = things([['spyglass', 1.05, -1.15, { s: 0.92 }], ['tibbox', -1.3, -0.95, { s: 0.72 }]]); let scope = null, lamp = null;
  const tib = folk('tib', -1.3, -0.85); tib.home.y += 0.46; await arrive([tib, heroAt(0.15, 0.85), bram(1.55, 0.95), folk('ada', 2.5, 0.55), folk('dorrie', 3.2, 1.25), ...(pal() ? [folk('pockets', 0.95, 1.85)] : [])], 90); if (gone()) return; stage.light(24); stage.prepare('shutters');
  const her = { x: -0.45, half: 2.5, top: 3.1, front: 3.2, back: -1.9 }, list = () => words(r, VIEWS.list), off = [glass, box, tib];
  const down = () => { if (!tib.off0) { tib.off0 = true; tib.home.y -= 0.46; tib.walk(-1.95, 0.25); } };
  const show = async () => { down(); sheet(`<h2>${VIEWS.title}</h2>${story(VIEWS.ask)}${button(VIEWS.go)}`, { on: () => { cast.hero.walk(-1.2, -0.45); menu(); } }, { near: WIDE }); };
  const menu = () => { const seen = f.seen || [], left = list().filter((v) => !seen.includes(v.id)).length; sheet(`<p class="hint">${VIEWS.hint}</p><div class="ways pair">${list().map((v) => `<button class="way" data-act="look" data-id="${v.id}">${ic(seen.includes(v.id) ? 'check-mark' : v.icon)}<span><b>${v.name}</b></span></button>`).join('')}</div><div class="row"><button class="btn ${left ? 'quiet' : 'go'}" data-act="on" ${left ? 'disabled' : ''}>${left ? `There’s ${left} more to look at` : VIEWS.on}</button></div>`, { look: ({ id }) => peer(id), on: () => tin(0) }, { near: WIDE, sound: 'slide' }); };
  const peer = (id) => { const v = list().find((x) => x.id === id), was = scope; f.seen = [...new Set([...(f.seen || []), id])]; save(); snd('slide'); audio.note({ hill: 3, road: 7, peak: 12, gray: -5, up: 15 }[id], { vol: 0.07, len: 1.4 }); for (const o of off) o.g.visible = false; for (const k of ['bram', 'ada', 'dorrie', 'pockets', 'hero']) if (cast[k]) cast[k].g.visible = false; was?.hide(); scope = stage.put(`scope:${id}`, 0, -0.85, { s: 1 }); const lean = Math.asin(-stage.cam.getWorldDirection(scope.home.clone()).y), mine = scope; mine.enter(0).then(() => tween(200, (k) => { mine.body.rotation.x = -lean * 0.9 * k; })); scope.bright(0.75); stage.light(0);
    sheet(`${story([v.text])}${button(VIEWS.back, 'round')}`, { round: () => { scope.hide(); scope = null; for (const o of off) o.g.visible = true; for (const k of ['bram', 'ada', 'dorrie', 'pockets', 'hero']) if (cast[k]) cast[k].g.visible = true; stage.light(24); menu(); } }, { near: PEEP, sound: '' }); };
  const tin = async (i) => { const D = words(r, DUCK.list), h = cast.hero;
    if (!i) { closeSheet(); down(); audio.music(''); await h.walk(-0.7, 0.55); if (gone()) return; lamp = stage.put('duckie', -1.32, 1.05, { s: 0.55 }); lamp.enter(0); snd('place'); }
    if (i === 1) { stage.light(10); const s = folk('tibSmall', 0.2, 1.3, { pale: true }); s.enter(200); audio.tune([12, 7, 10, 3], 0.34, { len: 1.2, vol: 0.05 }); }
    if (i === 2) { const s = cast.tibSmall; delete cast.tibSmall; s?.leave().then(() => s.hide()); h.glow('#ffd98a', 0.5); stage.light(34); stage.fly('holy', h.chest(), lamp.chest(), { arc: 1, size: 0.6, ms: 700 }).then(async () => { if (gone()) return; const [x, z] = lamp.at; lamp.hide(); lamp = stage.put('duckie:lit', x, z, { s: 0.55 }); lamp.bright(0.7); audio.grand(); stage.burst(lamp.chest(), 'spark', 22, { up: 3, out: 2, g: 0.6, life: 1500 }); await wait(1500); if (gone()) return; lamp.hide(); tib.dress(CAST.tibDuck); tib.glow('#ffd98a', 0.35); await tib.walk(-1.28, 0.85); if (!gone()) { h.hop(0.12); stage.burst(tib.chest(), 'heart', 7, { up: 2.4, out: 1.2, g: 0.8 }); } }); audio.music('ending'); }
    if (i === 3) { h.glow(''); h.walk(-0.35, -0.75); tib.walk(-1.15, -0.8); }
    sheet(`${i ? '' : `<h2>${DUCK.title}</h2>`}${story(D[i])}${button(DUCK.go[i])}`, { on: () => { if (i < D.length - 1) tin(i + 1); else { f.duck = true; save(); next(); } } }, { near: i === 3 ? WIDE : { x: -0.6, half: 2.1, top: 2.8, front: 3.2, back: -1.8 } }); };
  if (f.seen?.length) { down(); cast.hero.walk(-1.2, -0.45); menu(); return; } if (r.done.includes('late')) { show(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); await cast.hero.walk(-0.25, 0.25); if (!gone()) talk('late', her, () => { if (!gone()) show(); }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- the square, and nine windows out of ten thousand
const CROWD = [[-2.6, 0.55], [2.55, 0.45], [-3.35, 1.2], [3.35, 1.2], [-3.55, 0.05], [3.6, 0.1], [-1.7, 2.35], [1.75, 2.35]], COMES = { peebles: 'peebles', perch: 'perch', chip: 'chip', lark: 'lark', pip: 'pipHands', batch: 'batch', lou: 'lou', penny: 'penny' };          // who comes, by what they're called in the list of dice
const WALL = { x: 0, z: -1.5, s: 0.76 }, at9 = (i) => [WALL.x + (82 + (i % 3) * 128 - 210) * WALL.s / 110, (430 - 174 - Math.floor(i / 3) * 116) * WALL.s / 110];
async function nest(tier) {
  const r = run(), ids = helpers(r).map((x) => x.id), list = [heroAt(0, 1.6), folk('tibDuck', 0.92, 1.75, { size: 0.74 }, 'tib'), bram(-0.95, 0.85), folk('ada', 0.75, 0.6), folk('dorrie', 1.75, 0.95)]; if (pal()) list.push(folk('pockets', -0.9, 2)); if (ids.includes('justice')) list.push(folk('justice', -2.1, -1.25));
  if (tier === 'single') { const e = folk('enid', 0.95, -1.2); e.home.y += 2.32; e.base.visible = false; stage.sill = stage.put('attic', 0.95, -1.32, { s: 0.85, y: 1.75 }); stage.sill.enter(0); stage.sill.bright(0.4); list.push(e); }
  Object.keys(COMES).filter((k) => ids.includes(k)).forEach((k, i) => { const [x, z] = CROWD[i]; list.push(folk(COMES[k], x, z, {}, k)); }); if (ids.includes('interest')) list.push(folk('interestSmall', 2.35, 1.75, {}, 'interest')); await arrive(list, 55); stage.light(tier === 'every' ? 40 : 28);
}
export async function windows(next) {
  const gone = stale(), r = run(), f = r.flags; if (r.big) { await open('windows', WIDE, 'ending', r.big.tier); if (gone()) return; await nest(r.big.tier); if (!gone()) verdict(next); return; }
  const P = await open('windows', WIDE, 'night', 'shutters'); if (gone()) return; const roll = () => count(() => ring(next)); stage.prepare('every');
  if (r.stand) { await nest(''); if (!gone()) roll(); return; }
  const [wall] = things([['nine', WALL.x, WALL.z, { s: WALL.s }]]), leaf = Array.from({ length: 9 }, () => null), set = (i, on, quick) => { const [x, y] = at9(i); leaf[i]?.hide(); const t = leaf[i] = stage.put(`casement:${on ? 'o' : 's'}${i}`, x, WALL.z + 0.05, { s: WALL.s, y }); t.bright(on ? 0.45 : 0.12); if (!quick) t.swing(0.05, 260, 1); };
  await arrive([heroAt(-0.35, 0.75), bram(-1.75, 0.95), folk('ada', 0.85, 0.75), folk('dorrie', 1.95, 1.05), ...(pal() ? [folk('pockets', -0.95, 1.85)] : [])], 90); if (gone()) return; stage.light(26); for (let i = 0; i < 9; i++) set(i, panes(r) & (1 << i), true);
  const GAZE = { x: 0, half: 2.3, top: 3.4, front: 1.2, back: -1.9 };
  const speak = async () => { closeSheet(); for (const [k, x, z] of [['hero', 0, 1.6], ['bram', -0.95, 0.85], ['ada', 0.75, 0.6], ['dorrie', 1.75, 0.95], ['pockets', -0.9, 2]]) cast[k]?.walk(x, z); if (!cast.tib) { const t = folk('tibDuck', 0.92, 1.75, { size: 0.74 }, 'tib'); await t.enter(0); snd('land'); if (gone()) return; } const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })); sheet(`${story(words(r, STANDS.text))}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); audio.good(); await cast.hero.walk(0, 1.75); if (gone()) return; if (id === 'dark') { stage.light(6); snd('breath'); } else { stage.light(id === 'pay' ? 44 : 34); stage.burst(cast.hero.chest(), 'holy', 18, { up: 3, out: 3, g: 0.4, life: 1300 }); } cast.tib.hop(0.3); if (!await play(ev, {})) return; await wait(700); if (gone()) return; for (const t of [wall, ...leaf]) t.leave().then(() => t.hide()); const ids = helpers(r).map((x) => x.id), list2 = Object.keys(COMES).filter((k) => ids.includes(k)).map((k, i) => folk(COMES[k], ...CROWD[i], {}, k)); if (ids.includes('justice')) list2.push(folk('justice', -2.1, -1.25)); if (ids.includes('interest')) list2.push(folk('interestSmall', 2.35, 1.75, {}, 'interest')); list2.forEach((m, i) => m.enter(i * 90).then(() => { if (!gone()) snd('land'); })); stage.light(28); await wait(700); if (!gone()) roll(); } }, { near: WIDE }); };
  const done = (how) => { if (how === 'open') { audio.grand(); leaf.forEach((t, i) => wait(i * 60).then(() => { if (!gone()) stage.burst(t.chest(), 'spark', 5, { up: 2, out: 1.6 }); })); } for (const k in cast) cast[k].hop?.(0.35); stage.light(38); sheet(`${story(how === 'open' ? PANES.solved : PANES.shouted)}${how === 'open' ? kept('round-star', PANES.proud) : ''}${button('Go on')}`, { on: speak }, { near: WIDE }); };
  const shout = async () => { closeSheet(); cast.bram.hop(0.5); shoutOut(r); save(); snd('stamp'); stage.shake(0.3); await wait(420); if (gone()) return; for (let i = 0; i < 9; i++) { set(i, true); snd('block'); await wait(60); if (gone()) return; } done('shout'); };
  const back = () => { for (const [k, x, z] of [['hero', -2.75, 0.45], ['bram', -3.35, 1.15], ['ada', 2.75, 0.45], ['dorrie', 3.35, 1.15], ['pockets', 2.85, 1.95]]) cast[k]?.walk(x, z); };
  const grid = () => { const n = panes(r), enough = (f.knocks || 0) >= PANES.enough; sheet(`<p class="hint">${PANES.hint}</p><div class="nine">${Array.from({ length: 9 }, (_, i) => { const on = !!(n & (1 << i)); return `<button class="${on ? 'on' : ''}" data-act="knock" data-i="${i}" aria-label="Window ${i + 1}, ${on ? PANES.open : PANES.shut}">${on ? ic('window') : ''}</button>`; }).join('')}</div><div class="row"><button class="btn quiet" data-act="again" ${n ? '' : 'disabled'}>${PANES.again}</button>${enough ? `<button class="btn quiet" data-act="shout">${ic('shouting')} ${PANES.shout}</button>` : ''}</div>`, { knock: ({ i }) => tap(+i), again: () => { shutAll(r); save(); snd('creak'); for (let i = 0; i < 9; i++) if (n & (1 << i)) set(i, false); grid(); }, shout }, { near: GAZE, sound: '' }); };
  const tap = async (i) => { const how = rapAt(r, i), n = panes(r); save(); snd('block'); for (const k of nextTo(i)) { const on = !!(n & (1 << k)); set(k, on); if (on) stage.burst(leaf[k].chest(), 'spark', 3, { up: 1.4, out: 0.8 }); } audio.note([0, 3, 5, 7, 10, 12, 15, 17, 19][i], { vol: 0.05, len: 0.4 }); if (how === 'open') { closeSheet(); await wait(500); if (!gone()) done('open'); } else grid(); };
  if (f.square) { done(f.square); return; } if (f.knocks) { back(); grid(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); await cast.hero.walk(-0.35, -0.55); if (gone()) return; snd('block'); await wait(300); if (!gone()) sheet(`<h2>${PANES.title}</h2>${story(PANES.ask)}${button(PANES.go)}`, { on: () => { back(); grid(); } }, { near: WIDE }); } }, { near: WIDE });
}
// Everybody, banging on something. And then you listen.
async function ring(next) {
  const gone = stale(), r = run(), t = r.big.tier, all = Object.entries(cast).filter(([k, m]) => k !== 'hero' && m.chest).map(([, m]) => m); closeSheet(); stage.clearDice(); audio.music('');
  for (const [i, m] of all.entries()) wait(i * 120).then(() => { if (!gone()) { snd(['block', 'stamp', 'place', 'strike'][i % 4]); m.hop?.(0.3); stage.burst(m.chest(), 'star', 3, { up: 2, out: 1 }); } }); await wait(500 + all.length * 120); if (gone()) return; stage.light(14); await wait(900); if (gone()) return;          // a nice long silence
  if (t === 'single') { await wait(700); if (gone()) return; snd('creak'); audio.note(24, { vol: 0.05, len: 0.5 }); await wait(500); if (gone()) return; } else for (let i = 0; i < (t === 'every' ? 12 : 6); i++) { snd('block'); stage.shake(0.06 + i * 0.02); await wait(Math.max(60, 240 - i * 22)); if (gone()) return; }
  await stage.repaint(t, cast.hero.chest().setY(3.2), 'spark'); if (gone()) return; if (t === 'single') { const e = folk('enid', 0.95, -1.2); e.home.y += 2.32; e.base.visible = false; stage.sill = stage.put('attic', 0.95, -1.32, { s: 0.85, y: 1.75 }); stage.sill.enter(0); stage.sill.bright(0.4); e.enter(120); }
  audio.music('ending'); if (t === 'every') { audio.grand(); for (let i = 0; i < 6; i++) wait(i * 160).then(() => { if (!gone()) stage.burst(cast.hero.home.clone().setX((i - 2.5) * 1.4).setY(2.6), 'spark', 12, { up: 2, out: 3, g: 0.8, life: 1500 }); }); } else audio.good(); all.forEach((m, i) => wait(i * 50).then(() => m.hop?.(t === 'every' ? 0.5 : 0.25))); stage.light(t === 'every' ? 40 : 28); await wait(1000); if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text)}${button('Go on')}`, { on: () => { if (r.stand === 'dark') { stage.light(5); snd('breath'); } else cast.hero.glow('#ffd98a', 0.4); sheet(`${story(words(r, TOLD[r.stand || 'pay'][t.id]))}${button('Go on')}`, { on: () => view(next) }, { near: WIDE, cls: 'end' }); } }, { near: WIDE, cls: 'end' }); }
// Back up on the roof afterwards, with nobody else about.
async function view(next) {
  const gone = stale(), r = run(); closeSheet(); clear(); await turnTo('highroof', WIDE); if (gone()) return; things([['spyglass', 1.25, -1.15, { s: 0.92 }], ['tibbox', -1.1, -0.95, { s: 0.72 }]]); const h = heroAt(-1.1, -0.85), t = folk('tib', -0.1, 0.05); h.home.y += 0.46; await arrive([h, t]); if (gone()) return; const d = stage.put('duckie:lit', -0.75, 0.35, { s: 0.5 }); d.enter(0); d.bright(0.7); stage.light(18);
  sheet(`<h2>${HOOK.title}</h2>${story(words(r, HOOK.text))}${button(`${ic('compass')} ${left(run()).length ? HOOK.go : 'Go on'}`)}`, { on: next }, { near: WIDE, cls: 'end' });
}
export async function endCrown() {
  const gone = stale(), t = run().big?.tier || 'nextdoor'; audio.music('ending'); if (stage.id !== t || stage.shut > 0.5 || !cast.ada || !stage.cast.includes(cast.ada)) { closeSheet(); clear(); await turnTo(t, WIDE); if (gone()) return; await nest(t); if (gone()) return; } finale();
}
