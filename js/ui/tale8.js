// Chapter Eight, the pages that aren't fights: a hill, a doormat, a long dinner, a spare room, an idea, and a great deal of rope.
// It borrows people, talking and dice from tale.js, and the night's rest from tale2.js. The words are in data/chapter8.js and the rules in engine/story.js.
import { sheet, closeSheet, ic, img, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, tween, ease } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, stand, helpers, seat, courses, forge } from '../engine/story.js';
import { figure } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { CAST } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { PAGES, SPOTS, COURSES, TABLE, COURSE, SHAPES, SHAPE, REST, STANDS, BIG, TOLD, HOOK } from '../../data/chapter8.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';
import { unroll } from './tale3.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets');
const things = (list) => list.map(([id, x, z, o], i) => { const t = stage.put(id, x, z, o); t.enter(50 + i * 60); return t; });
// A page that's got too much to say to go on a phone in one go. n: how much of it comes first.
const opening = (P, T, n, on, near) => sheet(`${head(P)}${story(T.slice(0, n))}${button(P.mid)}`, { on: () => sheet(`${story(T.slice(n))}${button(P.go)}`, { on }, { near }) }, { near });
const everyone = (n = 0.35) => { for (const k in cast) wait(Math.random() * 300).then(() => cast[k]?.hop?.(n)); };

// ---------------------------------------------------------------- a hill, with a good view
export async function lastday(next) {
  const gone = stale(), r = run(), out = r.flags.out, P = await open('lastday', WIDE, out ? '' : 'road', out ? 'lastnight' : 'lasthill'); if (gone()) return;
  let sun = stage.put(out ? 'graysun:out' : 'graysun', out ? 0.02 : 2.1, -2.05, { s: 0.92, y: out ? 3.05 : 1.7 }); sun.enter(0); sun.bright(out ? 0.05 : 0.9);
  await arrive([heroAt(-0.25, 1), folk('dorrie', 0.95, 0.75), folk('bram', -1.4, 0.75), ...(pal() ? [folk('pockets', 0.4, 1.75)] : [])], 90); if (gone()) return; stage.light(out ? 30 : 20); stage.prepare('lastnight');
  const drop = async () => {          // something that's been up there for a hundred years
    closeSheet(); const c = folk('coat', 1.5, -1.8, { size: 1.55 }), y = c.home.y; c.base.visible = false; c.home.y = y + 7; audio.note(-26, { vol: 0.16, len: 2.4 }); await tween(2600, (k) => { c.home.y = y + 7 * (1 - k); c.body.rotation.z = Math.sin(k * 11) * 0.7 * (1 - k * 0.6); }, ease.lin); if (gone()) return; snd('fall'); stage.shake(0.6); stage.burst(c.home.clone().setY(0.6), 'dust', 30, { up: 4, out: 5, size: 0.4 }); c.fall(); everyone(0.4); await wait(420); if (gone()) return;
    sheet(`${story(P.after.slice(2))}${button(`${ic('sprint')} ${P.on}`)}`, { on: next }, { near: WIDE });
  };
  const dark = () => sheet(`${story(P.after.slice(0, 2))}${button(P.mid)}`, { on: drop }, { near: WIDE });
  if (out) { dark(); return; }
  sun.raise(1.35, 5200); tween(5200, (k) => { sun.g.position.x = sun.home.x - 2.08 * k; }, ease.io);
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => {
    closeSheet(); audio.music(''); aim({ x: 0, half: 2.6, top: 4.2, front: 2.4, back: -2.2 }, 900); await wait(700); if (gone()) return; for (let i = 0; i < 4; i++) { sun.swing(0.12, 420, 2); sun.bright(0.9 - i * 0.18); audio.note(12 - i * 2, { vol: 0.05, len: 0.5 }); await wait(520 - i * 40); if (gone()) return; } sun.bright(1.5); for (const k in cast) cast[k].hop?.(0.14); await wait(900); if (gone()) return;
    const [x, y] = [sun.g.position.x, sun.y + 1.35]; sun.hide(); snd('pop'); stage.light(6); sun = stage.put('graysun:out', x, -2.05, { s: 0.92, y }); sun.enter(0); r.flags.out = true; save(); await stage.repaint('lastnight', sun.chest(), 'smoke'); if (gone()) return; await wait(1300); if (gone()) return; stage.light(30); dark();
  } }, { near: WIDE });
}

// ---------------------------------------------------------------- a doormat, and two people on it
export async function doorstep(next) {
  const gone = stale(), r = run(), been = r.done.includes('mat'), P = await open('doorstep', WIDE, 'court'); if (gone()) return; const [, leaf] = things([['frontway', 0, -1.95, { s: 0.68 }], ['frontdoor', -1.03, -1.85, { s: 0.75, hinge: 'left' }], ['umbrellas', 1.65, -1.05, { s: 0.7 }], ['coatcart', -2.75, -0.55, { s: 0.72 }]]);
  await arrive([folk('keeperHome', 0.45, -0.45), heroAt(-0.95, 0.95), folk('bram', -2.2, 1.15), folk('dorrie', 1.75, 1.15), ...(pal() ? [folk('pockets', -3.1, 1.6)] : [])], 90); if (gone()) return; stage.light(24); stage.prepare('dinner');
  const near = { x: 0, half: 2.35, top: 3.3, front: 2.6, back: -2 }, mat = () => cast.hero.walk(-0.45, -0.3);
  const inside = async () => { closeSheet(); audio.heal(); cast.keeperHome.hop(0.2); const a = cast.keeperHome, g = cast.gloam; g.walk(-0.2, -1.7).then(() => g.hide()); await wait(260); await a.walk(0.15, -1.7); if (gone()) return; a.hide(); await cast.hero.walk(0, -1.6); if (!gone()) next(); };
  const opened = async (quick) => { const g = folk('gloam', 0.05, -1.35); g.hide(); if (quick) leaf.open(0.72, 0); else { closeSheet(); audio.music(''); for (let i = 0; i < 3; i++) { snd('place'); await wait(170); } if (gone()) return; await wait(500); if (gone()) return; snd('creak'); await leaf.open(0.72, 1500); if (gone()) return; stage.light(34); await wait(300); if (gone()) return; } await g.enter(0); if (gone()) return; snd('land'); if (!quick) { await wait(900); if (gone()) return; audio.music('ending'); } talk('door8', near, () => { if (!gone()) inside(); }); };
  const knock = () => talk('mat', near, () => { if (!gone()) opened(); });
  if (been) { await mat(); if (!gone()) opened(true); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: async () => { closeSheet(); await mat(); if (gone()) return; knock(); } }, { near: WIDE });
}

// ---------------------------------------------------------------- six people for dinner, and nobody will start
const at6 = (i) => [-2.35 + i * 0.94, -1.02], who6 = (id) => SPOTS[id].who;
async function dining(r, inky) {          // the long table, with everybody who's come
  const row = r.row || TABLE.start; stage.put('seat:founder', -3.45, -1.2, { s: 0.8 }).enter(60); stage.put('seat:hero', 3.45, -1.2, { s: 0.8 }).enter(100); stage.put('longtable', 0, -0.4, { s: 1.02 }).enter(140); stage.lamps([[-3.6, 2.5, -1.7], [3.6, 2.5, -1.7]], 2);
  const list = row.map((id, i) => folk(who6(id), ...at6(i), id === 'grizel8' ? { size: 1.16 } : {})); list.push(folk('gloam', -3.42, -0.95), folk('keeperIn', -3.05, 0.75), heroAt(3.35, -0.35), folk('bram', -1.75, 1.95), folk('dorrie', 1.75, 1.95)); if (pal()) list.push(folk('pockets', 0.05, 2.2)); if (inky) { const m = folk('inky', 0.45, -0.3); m.home.y += 1.42; m.base.visible = false; if (inky === 'later') m.hide(); else list.push(m); } await arrive(list, 45);
}
export async function places(next) {
  const gone = stale(), r = run(), f = r.flags, P = await open('places', ROOM, 'feast', 'dinner'); if (gone()) return; await dining(r); if (gone()) return; stage.light(28); stage.prepare('lawn'); r.row ||= [...TABLE.start]; let held = -1;
  const LINE = { x: 0, half: 3.5, top: 3, front: 1.5, back: -1.6 }, name = (id) => SPOTS[id].short, stir = () => r.row.forEach((id, i) => cast[who6(id)].walk(...at6(i)));
  const plan = (cross, snap) => sheet(`${cross ? story([cross.no]) : ''}<p class="hint">${cross ? TABLE.again : TABLE.hint}</p><div class="seats">${r.row.map((id, i) => `<button data-act="sit" data-i="${i}" class="${i === held ? 'sel' : ''}" aria-pressed="${i === held}" aria-label="${SPOTS[id].name}, chair ${i + 1}">${img(CAST[who6(id)])}<b>${name(id)}</b></button>`).join('')}</div><ul class="wants">${TABLE.rules.map((x) => `<li class="${cross === x ? 'cross' : ''}">${ic(x.icon)}<span>${em(x.text)}</span></li>`).join('')}</ul>${button(`${ic('ringing-bell')} ${TABLE.go}`, 'ring')}`, { sit: ({ i }) => {
    i = +i; if (held < 0) { held = i; snd('place'); cast[who6(r.row[i])].hop(0.25); } else if (held === i) { held = -1; snd('place'); } else { [r.row[i], r.row[held]] = [r.row[held], r.row[i]]; held = -1; save(); snd('slide'); stir(); } plan(null, true); }, ring: () => { held = -1; const { how, rule } = seat(r, r.row); save(); audio.note(19, { vol: 0.12, len: 1.4 }); if (how === 'no') { snd('no'); const m = cast[who6(rule.who)]; m.shake(0.12, 500); stage.burst(m.chest(), 'dust', 8, { up: 2, out: 2 }); plan(rule, true); } else sat(how); } }, { near: LINE, sound: snap ? '' : 'slide' });
  const sat = async (how) => { closeSheet(); if (how === 'late') { r.row = [...TABLE.right]; save(); await cast.keeperIn.walk(0.6, 0.75); if (gone()) return; stir(); for (let i = 0; i < 4; i++) { snd('place'); await wait(170); } if (gone()) return; cast.keeperIn.walk(-3.05, 0.75); } else audio.good(); await wait(300); if (gone()) return; for (const id of r.row) cast[who6(id)].hop(0.2); snd('stamp'); seated(how); };
  const seated = (how) => sheet(`${story(how === 'open' ? TABLE.solved : words(r, TABLE.late))}${how === 'open' ? kept('round-star', TABLE.open) : ''}${button(`${ic('knife-fork')} ${COURSES[0]}`)}`, { on: dish }, { near: ROOM });
  const dish = () => { if (gone()) return; wipe(); stage.clearDice(); cast.hero.walk(3.35, -0.35); const c = courses(r), full = c >= COURSES.length; if (!full) { snd('place'); for (let i = 0; i < 6; i++) wait(i * 70).then(() => { if (!gone()) stage.burst(cast[who6(r.row[i])].home.clone().add({ x: 0, y: 1.6, z: 0.5 }), c === 2 ? 'petal' : 'smoke', 2, { up: 1.2, out: 0.3, g: -0.6, life: 1100 }); }); }
    sheet(`<div class="lampline dishes">${COURSES.map((_, i) => `<i class="${i < c ? '' : 'on'}">${ic(['camp-cooking-pot', 'camp-cooking-pot', 'meal', 'cake-slice'][i])}</i>`).join('')}<span><b>${full ? 'All gone' : COURSES[c]}</b></span></div>${c ? '' : `<p class="hint">${COURSE.hint}</p>`}<div class="ways pair six">${r.row.map((id) => { const been = r.done.includes(id); return `<button class="way" data-act="spot" data-id="${id}" ${been || full ? 'disabled' : ''}>${ic(been ? 'check-mark' : SPOTS[id].icon)}<span><b>${SPOTS[id].name}</b></span></button>`; }).join('')}</div>${full ? button(COURSE.on) : ''}`, { spot: ({ id }) => visit(id), on: next }, { near: ROOM }); };
  const visit = async (id) => { const x = at6(r.row.indexOf(id))[0], near = { x: Math.max(-1.5, Math.min(1.5, x * 0.68)), half: 2.4, top: 3, front: 2.6, back: -1.7 }; closeSheet(); aim(near, 700); await cast.hero.walk(x + (x > 0 ? -0.55 : 0.55), 0.5); if (gone()) return; cast[who6(id)].hop(0.2); talk(id, near, () => { if (!gone()) dish(); }); };
  if (f.table) { if (courses(r)) dish(); else seated(f.table); return; } if (f.seated) { plan(null); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { for (const id of r.row) cast[who6(id)].shake(0.04, 400); sheet(`<h2>${TABLE.title}</h2>${story(TABLE.ask)}${button(TABLE.mid)}`, { on: () => plan(null) }, { near: LINE }); } }, { near: ROOM });
}
export async function business(next) {
  const gone = stale(), r = run(), been = r.done.includes('business'), P = await open('business', ROOM, 'court', 'dinner'); if (gone()) return; await dining(r, been ? 'here' : 'later'); if (gone()) return; stage.light(28); stage.prepare('lawn'); const near = { x: 0.4, half: 2.2, top: 3.9, front: 2.2, back: -1.7 };
  const bump = async () => { closeSheet(); everyone(0.3); sheet(`${story(P.after.slice(0, 1))}${button('Go on')}`, { on: async () => { closeSheet(); audio.music(''); for (let i = 0; i < 2; i++) { snd('land'); stage.shake(0.25); audio.note(-24, { vol: 0.2, len: 0.5 }); await wait(620); if (gone()) return; } everyone(0.2); sheet(`${story(P.after.slice(1))}${button(P.on)}`, { on: next }, { near: ROOM }); } }, { near: ROOM }); };
  if (been) { bump(); return; }
  opening(P, P.text, 2, async () => { closeSheet(); audio.music(''); const m = cast.inky; snd('stamp'); await m.enter(0); if (gone()) return; audio.note(7, { vol: 0.24, len: 1.2 }); stage.shake(0.4); stage.burst(m.chest(), 'spark', 18, { up: 3, out: 4 }); await wait(500); if (!gone()) talk('business', near, () => { if (!gone()) bump(); }); }, ROOM);
  for (let i = 0; i < 6; i++) wait(500 + i * 300).then(() => { if (!gone()) cast[who6(r.row[i])]?.hop(0.25); });
}

// ---------------------------------------------------------------- the best bedroom, and nobody wanting to be the one to lie down
export async function spare(next) {
  const gone = stale(), r = run(), f = r.flags, h = r.hero, P = await open('spare', ROOM, 'night'); if (gone()) return; r.team ||= 'bram'; const [, shelf] = things([['bed8', -0.75, -1.35, { s: 0.95 }], ['shelf8', -0.75, -1.75, { s: 0.85, y: f.shelf ? 0 : 2.35 }]]); if (f.shelf) shelf.hide();
  await arrive([heroAt(...(f.shelf ? [-0.55, -0.45] : [0.7, 0.75])), folk('keeperIn', ...(f.shelf ? [0.75, 0.05] : [-1.05, -0.55])), folk('bram', 2.35, 0.55), folk('dorrie', 2.95, -0.65), folk('gloam', -2.95, 0.05), ...(pal() ? [folk('pockets', -1.95, 0.95)] : [])], 90); if (gone()) return; stage.light(22); stage.prepare('chalk'); const up = cast.keeperIn; if (!f.shelf) up.home.y += 0.55;
  const rest = () => pause(() => (h.shape ? cry() : look(cry)), { hint: REST.hint, again: rest, go: REST.go, team: 'In there with you and Inky', extra: [['look', CLASSES[h.cls].icon || 'broadsword', `${h.shape ? SHAPE.after : `${SHAPE.button} ${CLASSES[h.cls].weapon}`}`, h.shape ? SHAPES[h.shape].name : 'It’s gone a funny color']], acts: { look: () => look(rest) }, chats: [['talkPal8', 'night-sleep', `Talk to ${r.pal || 'your friend'}`], ['talkGloam8', 'throne-king', 'Talk to Lady Gloam'], ['talkDorrie8', 'theater-curtains', 'Talk to Dorrie'], ['talkBram8', 'old-lantern', 'Talk to Bram'], ...(pal() ? [['talkPockets8', 'swap-bag', 'Talk to Pockets']] : [])] });
  const look = (back) => { const first = !h.shape, s = SHAPES[forge(r)]; if (first) { save(); cast.hero.dress(figure(h)); audio.grand(); stage.burst(cast.hero.chest(), 'spark', 24, { up: 3, out: 3 }); cast.hero.hop(0.35); } sheet(`<h2>${s.name}</h2>${story(s.text)}${kept(s.icon, `<b>${h.weapon || `Your ${CLASSES[h.cls].weapon}`}.</b> ${s.does}`)}${button(SHAPE.go)}`, { on: back }, { near: { x: -0.4, half: 2.3, top: 2.9, front: 2.6, back: -1.8 } }); };
  const cry = async () => { const C = words(r, REST.cry); closeSheet(); audio.music(''); stage.light(5); for (const k of ['bram', 'dorrie', 'gloam', 'pockets']) cast[k]?.walk(cast[k].at[0] < 0 ? -4.9 : 4.9, 0.4).then(() => { if (!gone()) cast[k]?.hide(); }); await wait(1100); if (gone()) return; for (let i = 0; i < 4; i++) { snd('place'); audio.note(-19 - (i % 2) * 2, { vol: 0.09, len: 0.2 }); await wait(420); if (gone()) return; }
    sheet(`${story(C.slice(0, 1))}${button('Get up')}`, { on: async () => { closeSheet(); const m = folk('inky', 1.75, 0.85); await m.enter(0); if (gone()) return; stage.light(14); cast.hero.walk(0.75, 0.8); cast.keeperIn.walk(-0.75, 0.2); sheet(`${story(C.slice(1))}${button(REST.on)}`, { on: next }, { near: ROOM }); } }, { near: ROOM }); };
  if (f.shelf) { rest(); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: async () => { closeSheet(); snd('creak'); await shelf.swing(0.05, 500, 2); if (gone()) return; snd('pop'); shelf.raise(-2.35, 520).then(() => { if (!gone()) { snd('land'); shelf.leave().then(() => shelf.hide()); } }); await wait(300); if (gone()) return; up.home.y -= 0.55; await up.walk(0.75, 0.05); if (gone()) return; await cast.hero.walk(-0.55, -0.45); if (gone()) return; f.shelf = true; save(); audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); rest(); } }, { near: ROOM });
}

// ---------------------------------------------------------------- four in the morning, and somebody's had an idea
export async function idea(next) {
  const gone = stale(), r = run(); if (r.stand) { next(); return; } if (r.flags.ridge) { ridge(next); return; }
  const P = await open('idea', ROOM, '', 'spare'); if (gone()) return; things([['bed8', -0.5, -1.4, { s: 0.95 }]]); const m = folk('inky', -0.35, -1.15); m.home.y += 1.02; m.base.visible = false;
  await arrive([m, heroAt(0.95, 0.15), folk('keeperIn', 1.75, -0.35), folk('gloam', -1.95, 0.1), folk('bram', -2.75, 0.65), folk('dorrie', 2.65, 0.4), folk('mould', -1.05, 0.95), folk('penny', 3.35, -0.75), folk('mayor', -3.4, -0.5), ...(pal() ? [folk('pockets', 0.2, 1.3)] : [])], 60); if (gone()) return; stage.light(26); stage.prepare('ridge'); m.hop(0.6); audio.note(12, { vol: 0.14, len: 0.4 }); snd('stamp'); await wait(300); if (gone()) return; audio.music('title');
  const T = P.text; sheet(`${head(P)}${story(T.slice(0, 2))}${button(P.mid)}`, { on: () => { m.hop(0.7); everyone(0.2); sheet(`${story(T.slice(2, 3))}${button('So?')}`, { on: () => { cast.gloam.hop(0.3); sheet(`${story(T.slice(3))}${button(P.go)}`, { on: () => { r.flags.ridge = true; save(); ridge(next); } }, { near: ROOM }); } }, { near: ROOM }); } }, { near: ROOM });
}
async function ridge(next) {
  const gone = stale(), r = run(), P = PAGES.idea, near = { x: 0, half: 2.5, top: 3.2, front: 3, back: -2 }; audio.music('night'); closeSheet(); hud(P.chapter, 'Halfway Up'); clear(); await turnTo('ridge', WIDE); if (gone()) return; stage.prepare('valley');
  const k = folk('keeperIn', 3.6, 0.9); await arrive([heroAt(-0.55, 0.35), k], 200); if (gone()) return; stage.light(24); await k.walk(0.8, 0.4); if (gone()) return;
  sheet(`<h2>Halfway Up</h2>${story(words(r, P.after))}${button(P.on)}`, { on: () => { audio.music('ending'); sheet(`${story(STANDS.text.slice(0, 1))}${button('Go on')}`, { on: () => { k.hop(0.1); const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })); sheet(`${story(STANDS.text.slice(1))}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); cast.hero.glow('#ffd98a', 0.45); stage.light(36); audio.heal(); stage.burst(cast.hero.chest(), 'heart', 7, { up: 2, out: 1.2, g: 0.7, life: 1400 }); if (!await play(ev, {})) return; await wait(600); if (gone()) return; await k.walk(0.2, 0.4); k.hop(0.15); await wait(700); if (gone()) return; snd('breath'); next(); } }, { near }); } }, { near }); } }, { near });
}

// ---------------------------------------------------------------- everybody, on a rope
const COMES = { mayor8: 'mayor', grizel8: 'troll', oakum8: 'ferry', plinth8: 'plinth', mould8: 'mould', penny8: 'penny', farmer: 'farmer', mare: 'mare', harriet: 'harriet', ada: 'ada', jory: 'jory', snib: 'snib', tib: 'tib', moths8: 'woolmoth' };          // who comes, by what they're called in the list of dice
const CROWD = [[-3.35, 0.75], [3.4, 0.6], [-2.6, -0.35], [2.7, -0.35], [-3.6, -0.75], [3.65, -0.85], [-1.55, -0.2], [1.6, -0.2], [-3.35, 1.95], [3.4, 1.85], [-2.35, -1.25], [2.5, -1.25], [-0.65, -0.6], [0.75, -0.6]];
async function hillside() {
  const r = run(), ids = helpers(r).map((x) => x.id), list = [heroAt(0, 1.45), folk('keeperIn', -0.9, 1.15), folk('inky', 0.85, 1.65), folk('gloam', -1.75, 1.35), folk('bram', 1.75, 0.95), folk('dorrie', 2.55, 1.45)]; if (pal()) list.push(folk('pockets', -2.55, 1.6));
  Object.keys(COMES).filter((k) => ids.includes(k)).forEach((k, i) => { const [x, z] = CROWD[i]; list.push(folk(COMES[k], x, z, k === 'moths8' ? { fly: 1.6 } : k === 'mare' ? { size: 1.5 } : k === 'grizel8' ? { size: 1.3 } : {}, k)); }); await arrive(list, 50); stage.light(run().big ? { snug: 44, holes: 30, budge: 28 }[run().big.tier] : 28);
}
export async function hoist(next) {
  const gone = stale(), r = run(); if (r.big) { await open('hoist', WIDE, 'ending', r.big.tier); if (gone()) return; await hillside(); if (!gone()) verdict(next); return; }
  await open('hoist', WIDE, 'title', 'valley'); if (gone()) return; const heap = stage.put('coatheap', 0, -1.3, { s: 0.92 }); heap.enter(60); await hillside(); if (gone()) return; stage.prepare('snug'); count(() => heave(next, heap));
}
async function heave(next, heap) {
  const gone = stale(), r = run(), t = r.big.tier, all = Object.values(cast).filter((m) => m.hop); closeSheet(); stage.clearDice(); audio.music(''); aim(WIDE, 500);
  for (let i = 0; i < 3; i++) { audio.note(7, { vol: 0.22, len: 0.9 }); snd('stamp'); all.forEach((m) => m.hop(0.22 + i * 0.1, 300)); stage.shake(0.2 + i * 0.12); heap.swing(0.012, 260, 1); await heap.raise(0.22 + i * 0.2, 420); if (gone()) return; await wait(260); if (gone()) return; }
  snd('whoosh'); audio.note(-24, { vol: 0.24, len: 2.4 }); if (t === 'budge') { await heap.raise(1.3, 900); if (gone()) return; for (let i = 0; i < 3; i++) { snd('creak'); all.forEach((m) => m.shake(0.05, 300)); await heap.swing(0.02, 420, 1); if (gone()) return; } } else await heap.raise(6, 1100); if (gone()) return; heap.hide(); snd('fall'); stage.shake(0.6);
  await stage.repaint(t, cast.hero.chest().setY(3.6), t === 'snug' ? 'spark' : 'dust'); if (gone()) return; audio.music('ending'); if (t === 'snug') { audio.grand(); for (let i = 0; i < 7; i++) wait(i * 150).then(() => { if (!gone()) stage.burst(cast.hero.home.clone().setX((i - 3) * 1.3).setY(3.4), 'spark', 12, { up: 1, out: 3, g: 0.9, life: 1700 }); }); } else audio.good();
  all.forEach((m, i) => wait(i * 50).then(() => m.hop(t === 'snug' ? 0.55 : 0.25))); stage.light({ snug: 44, holes: 30, budge: 28 }[t]); await wait(1100); if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text)}${button('Go on')}`, { on: () => { cast.hero.glow('#ffd98a', 0.4); cast.keeperIn.walk(-0.6, 1.4); sheet(`${story(words(r, [TOLD[r.stand || 'morning'][t.id]]))}${button('Go on')}`, { on: () => middle(next) }, { near: WIDE, cls: 'end' }); } }, { near: WIDE, cls: 'end' }); }
// The map again. There's only the one place on it that you haven't been.
async function middle(next) {
  const gone = stale(), r = run(), T = words(r, HOOK.text); audio.music('title'); closeSheet(); clear(); await turnTo('map', WIDE); if (gone()) return; stage.corners = {}; await unroll(); if (gone()) return; await arrive([heroAt(0, 1.95), folk('keeperIn', -0.9, 2.1), folk('bram', -1.85, 2.35), folk('dorrie', 0.95, 2.15), folk('gloam', 1.85, 2.4)], 70); if (gone()) return; stage.light(26);
  const rise = async () => { closeSheet(); audio.music(''); snd('creak'); stage.shake(0.3); const p = stage.put('midpeak', 0, -0.75, { s: 0.92, y: -3 }); p.g.visible = true; audio.note(-29, { vol: 0.24, len: 3 }); stage.light(18); await p.raise(3, 2400); if (gone()) return; snd('land'); stage.burst(p.home.clone().setY(0.5), 'dust', 20, { up: 2, out: 4 }); sheet(`${story(T.slice(1, 2))}${button('What’s that, on the top?')}`, { on: () => lying() }, { near: WIDE, cls: 'end' }); };
  const lying = async () => { closeSheet(); stage.light(9); let d = stage.put('thedark', 0.15, -1.45, { s: 0.98, y: 1.75 }); d.bright(0.5); await d.enter(200); if (gone()) return; sheet(`${story(T.slice(2))}${button(HOOK.go)}`, { on: next }, { near: { ...WIDE, top: 4.9 }, cls: 'end' }); await wait(2600); if (gone()) return; const y = 1.75; d.hide(); d = stage.put('thedark:up', 0.15, -1.45, { s: 0.98, y }); d.bright(0.5); snd('breath'); d.g.visible = true; await wait(900); if (gone()) return; const x0 = d.g.position.x; tween(1500, (k) => { d.g.position.x = x0 - 1.5 * k; }, ease.io); };
  sheet(`<h2>${HOOK.title}</h2>${story(T.slice(0, 1))}${button('Go on')}`, { on: rise }, { near: WIDE, cls: 'end' });
}
export async function end8() {
  const gone = stale(), t = run().big?.tier || 'holes'; audio.music('ending'); if (stage.id !== t || stage.shut > 0.5 || !cast.keeperIn || !stage.cast.includes(cast.keeperIn)) { closeSheet(); clear(); await turnTo(t, WIDE); if (gone()) return; await hillside(); if (gone()) return; } finale();
}
