// Chapter Nine, the pages that aren't fights: a sleigh, the black, a hut halfway up, some old conversation, a warm place, and a lot of lamps.
// It borrows people, talking and dice from tale.js, and the night's rest from tale2.js. The words are in data/chapter9.js and the rules in engine/story.js.
import { sheet, closeSheet, ic, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, stand, helpers, spots, wicks, echo } from '../engine/story.js';
import { keepsVow } from '../engine/battle.js';
import { PAGES, BLACK, ECHO, REST, STANDS, BIG, TOLD, HOOK } from '../../data/chapter9.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets');
const things = (list) => list.map(([id, x, z, o], i) => { const t = stage.put(id, x, z, o); t.enter(50 + i * 60); return t; });
const everyone = (n = 0.35) => { for (const k in cast) wait(Math.random() * 300).then(() => cast[k]?.hop?.(n)); };
const friend = () => run().pal || 'your friend', lean = (t) => t.replace(/\*([^*]+)\*/g, '<i>$1</i>');          // leaning letters, for the name of something to tap

// ---------------------------------------------------------------- everybody, with their coats on
export async function harness(next) {
  const gone = stale(), r = run(), P = await open('harness', WIDE, 'road', 'yard9'); if (gone()) return; const T = words(r, P.text), A = words(r, P.after);
  const [sleigh] = things([['coalsleigh', 1.35, -0.55, { s: 0.86 }]]), d = folk('dorrie', 1.3, -0.62); d.home.y += 0.72; d.base.visible = false;
  await arrive([heroAt(-0.75, 1.05), folk('keeperIn', 0.3, 0.75), folk('gloam', -1.75, 0.25), folk('bram', -2.7, 0.95), folk('inky', -0.1, 1.85), d, ...(pal() ? [folk('pockets', 2.35, 1.15)] : [])], 90); if (gone()) return; stage.light(30); stage.prepare('feet');
  const off = async () => { closeSheet(); snd('slide'); everyone(0.35); cast.mare.hop(0.4); for (let i = 0; i < 4; i++) { audio.note(24 + (i % 2) * 3, { vol: 0.06, len: 0.3 }); await wait(150); } if (!gone()) next(); };
  const stay = () => { cast.inky.hop(0.25); sheet(`${story(A.slice(2, 3))}${button(P.on)}`, { on: off }, { near: WIDE }); };
  const parcel = () => { const t = stage.put('duck9', 0.75, 1.6, { s: 0.62, y: 0.05 }); t.enter(0); stage.put('tag9', 1.5, 1.75, { s: 0.55 }).enter(140); snd('pop'); audio.note(17, { vol: 0.12, len: 0.4 }); stage.light(38); sheet(`${story(A.slice(1, 2))}${button(P.mid2)}`, { on: () => { t.hide(); snd('place'); stay(); } }, { near: { x: 0.4, half: 2.3, top: 3, front: 3.2, back: -1.6 } }); };
  sheet(`${head(P)}${story(T.slice(0, 1))}${button('Say something')}`, { on: () => { cast.keeperIn.hop(0.3); sheet(`${story(T.slice(1))}${button(P.go)}`, { on: async () => { closeSheet(); d.hop(0.3); const m = folk('mare', 3.3, -0.5); snd('breath'); await m.enter(0); if (gone()) return; stage.burst(m.chest(), 'smoke', 10, { up: 1, out: 1.4 }); sleigh.swing(0.03, 400, 1); await wait(500); if (!gone()) sheet(`${story(A.slice(0, 1))}${button(P.mid)}`, { on: () => { m.hop(0.25); parcel(); } }, { near: WIDE }); } }, { near: WIDE }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- the black. You can only see whoever's next to the lamp
export async function black9(next) {
  const gone = stale(), r = run(), P = await open('black9', WIDE, r.done.some((id) => /9$/.test(id)) ? 'night' : ''); if (gone()) return; const T = words(r, P.text), A = P.after, been = () => spots(r).filter((s) => s.been).length, near = { x: 0, half: 1.95, top: 3.1, front: 2.7, back: -1.6 };
  const all = [folk('mare', 2.55, 0.35), folk('gloam', -1.6, 0.3), folk('bram', 1.45, 0.75), folk('dorrie', -2.5, 0.8), folk('keeperIn', 0.65, 0.35), ...(pal() ? [folk('pockets', -1.15, 1.6)] : [])];
  await arrive([heroAt(-0.35, 0.75), ...all], 70); if (gone()) return; stage.light(been() ? 4 : 26); stage.prepare('hut9'); let lamp = null;
  const dim = () => { all.forEach((m) => m.hide()); if (lamp) lamp.hide(); lamp = stage.put('onelamp', 0.15, 1.15, { s: 0.85 }); lamp.g.visible = true; stage.light(3); };
  const dish = () => { if (gone()) return; wipe(); stage.clearDice(); dim(); const n = BLACK.lamps - been(), done = n <= 0; cast.hero.walk(-0.35, 0.75);
    sheet(`<div class="lampline">${Array.from({ length: BLACK.lamps }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ic('old-lantern')}</i>`).join('')}<span><b>${BLACK.left[Math.max(0, n)]}</b></span></div>${been() ? '' : `<p class="hint">${BLACK.hint}</p>`}<div class="ways pair">${spots(r).map((s) => `<button class="way" data-act="spot" data-id="${s.id}" ${s.been || done ? 'disabled' : ''}>${ic(s.been ? 'check-mark' : s.icon)}<span><b>${s.name}</b></span></button>`).join('')}</div>${done ? button(BLACK.on) : ''}`, { spot: ({ id }) => visit(id), on: tally }, { near }); };
  const visit = async (id) => { const s = spots(r).find((x) => x.id === id), m = cast[s.who], x = s.who === 'mare' ? 1.7 : 0.95; closeSheet(); lamp.hide(); lamp = stage.put('onelamp:lit', 0.15, 1.15, { s: 0.85 }); lamp.g.visible = true; snd('place'); stage.burst(lamp.home.clone().setY(0.8), 'spark', 8, { up: 2, out: 1 }); stage.light(30); m.home.x = x; m.home.z = 0.55; m.enter(0); snd('land'); await wait(700); if (gone()) return; if (s.who !== 'mare') m.shake(0.03, 500); talk(id, near, async () => { if (gone()) return; closeSheet(); snd('breath'); stage.burst(lamp.home.clone().setY(0.8), 'smoke', 6, { up: 1.4, out: 0.4 }); dim(); await wait(500); if (!gone()) dish(); }); };
  const tally = () => { const n = wicks(r); cast.hero.hop(0.1); audio.music(''); stage.light(9); sheet(`${story(words(r, BLACK.all))}${kept('old-lantern', `<b>${n === 1 ? 'One lamp' : `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][n]} lamps`} to take on up with you.</b> You’ll want ${n === 1 ? 'it' : 'them'}.`)}${button(BLACK.go)}`, { on: next }, { near }); };
  if (been()) { dish(); return; }
  sheet(`${head(P)}${story(T.slice(0, 1))}${button(P.mid)}`, { on: async () => { closeSheet(); await cast.hero.walk(-0.2, -0.75); if (gone()) return; stage.light(8); snd('breath'); sheet(`${story(T.slice(1))}${button('Take a step')}`, { on: async () => { closeSheet(); await cast.bram.walk(1.1, -0.55); if (gone()) return; audio.note(26, { vol: 0.2, len: 0.7 }); snd('place'); lamp = stage.put('onelamp', 0.55, -0.35, { s: 0.85 }); lamp.enter(0); cast.bram.shake(0.08, 400); await wait(400); if (gone()) return;
    sheet(`${story(A.slice(0, 1))}${button('Have a look at it')}`, { on: () => sheet(`${story(A.slice(1))}${button(P.on)}`, { on: () => { audio.music('night'); dish(); } }, { near: WIDE }) }, { near: WIDE }); } }, { near: WIDE }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- halfway, with curtains
const inHut = (open) => things([['stove9' + (open ? ':open' : ''), -2.45, -1.35, { s: 0.9 }], ['hutdoor', 2.95, -1.55, { s: 0.88 }]]);
export async function hut(next) {
  const gone = stale(), r = run(), P = PAGES.hut, A = words(r, P.after);
  const inside = async () => {
    audio.music('town'); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo('hutroom', ROOM); if (gone()) return; inHut(); things([['breakfast9', 0.7, 0.75, { s: 0.78 }], ['guestbook', 1.95, -1.05, { s: 0.5, y: 0.75 }]]);
    await arrive([folk('thaw', -1, -0.75), heroAt(0.7, 0), folk('keeperIn', 1.75, 0.05), folk('gloam', -2.5, 0.3), folk('bram', 2.8, 0.75), folk('dorrie', -1.7, 1.25), ...(pal() ? [folk('pockets', -0.7, 1.6)] : [])], 80); if (gone()) return; stage.light(20);
    const near = { x: -0.1, half: 2.3, top: 3.4, front: 2.5, back: -1.8 }, book = () => { closeSheet(); cast.hero.walk(1.05, -0.55); cast.keeperIn.walk(2.85, -0.5); sheet(`${story(A.slice(0, 1))}${button(P.mid)}`, { on: () => { cast.keeperIn.hop(0.15); sheet(`${story(A.slice(1, 3))}${button('Look out of it, too')}`, { on: async () => { closeSheet(); audio.music(''); for (let i = 0; i < 3; i++) { snd('place'); await wait(330); if (gone()) return; } everyone(0.2); sheet(`${story(A.slice(3))}${button(P.on)}`, { on: next }, { near: ROOM }); } }, { near: ROOM }); } }, { near: ROOM }); };
    if (r.done.includes('thaw9')) { book(); return; } await wait(300); if (!gone()) talk('thaw9', near, () => { if (!gone()) book(); });
  };
  if (r.flags.hut) { inside(); return; }
  await open('hut', WIDE, 'night', 'hut9'); if (gone()) return; const door = { x: 0.7, half: 2.7, top: 3.6, front: 2.8, back: -2 };
  await arrive([heroAt(-0.45, 0.95), folk('keeperIn', -1.35, 1.15), folk('bram', -2.3, 0.7), folk('gloam', -3, 1.35), folk('dorrie', -1.9, 1.85), folk('mare', -3.6, -0.75), ...(pal() ? [folk('pockets', -0.85, 1.95)] : [])], 80); if (gone()) return; stage.light(34); stage.prepare('hutroom');
  sheet(`${head(P)}${story(P.text.slice(0, 1))}${button('Knock')}`, { on: async () => { closeSheet(); await cast.hero.walk(0, 0.55); if (gone()) return; snd('creak'); const m = folk('thaw', 1.35, -0.35); stage.shake(0.2); await m.enter(0); if (gone()) return; snd('stamp'); everyone(0.2); await wait(350); if (!gone()) sheet(`${story(P.text.slice(1))}${button(P.go)}`, { on: () => { r.flags.hut = true; save(); inside(); } }, { near: door }); } }, { near: WIDE });
}
export async function stove(next) {
  const gone = stale(), r = run(), P = await open('stove', ROOM, 'night', 'hutroom'); if (gone()) return; r.team ||= 'bram'; inHut(true); things([['bootrow', -0.75, -0.6, { s: 0.8 }]]);
  await arrive([heroAt(0.15, 0.55), folk('keeperIn', 1.15, 0.35), folk('thaw', 2.05, -0.75), folk('gloam', 2.9, 0.55), folk('bram', -2.75, 0.75), folk('dorrie', -1.75, 0.95), ...(pal() ? [folk('pockets', -0.8, 1.25)] : [])], 80); if (gone()) return; stage.light(24); stage.prepare('ledge9');
  const rest = () => pause(next, { hint: REST.hint, again: rest, go: REST.go, team: `On the rope with you and ${friend()}`, chats: [['talkPal9', 'open-book', `Talk to ${friend()}`], ['talkThaw9', 'teapot', 'Talk to Mrs. Thaw'], ['talkGloam9', 'throne-king', 'Talk to Lady Gloam'], ['talkBram9', 'old-lantern', 'Talk to Bram'], ['talkDorrie9', 'theater-curtains', 'Talk to Dorrie'], ...(pal() ? [['talkPockets9', 'swap-bag', 'Talk to Pockets']] : [])] });
  if (r.flags.stove) { rest(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => { r.flags.stove = true; save(); audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); rest(); } }, { near: ROOM });
}

// ---------------------------------------------------------------- what the pair of you said, still going round
export async function echoes(next) {
  const gone = stale(), r = run(), f = r.flags, P = await open('echoes', WIDE, f.echoes ? 'night' : '', 'ledge9'); if (gone()) return; const near = { x: 0, half: 2.5, top: 3.4, front: 2.7, back: -2 };
  await arrive([heroAt(-0.55, 0.65), folk('keeperIn', 0.55, 0.65), folk('bram', -1.95, 0.95), folk('gloam', 1.95, 0.75), folk('dorrie', 2.75, 1.45), ...(pal() ? [folk('pockets', -1.25, 1.75)] : [])], 80); if (gone()) return; stage.light(24); stage.prepare('ridge9');
  const pair = (id) => ECHO.pairs.find((p) => p.id === id), heard = () => f.heard || [], ring = (n, to = -1) => { audio.note(n, { vol: 0.11, len: 0.9 }); wait(260).then(() => audio.note(n, { vol: 0.05, len: 0.9 })); stage.burst(cast[to < 0 ? 'hero' : 'keeperIn'].chest().setY(2.4), 'smoke', 4, { up: 0.6, out: 2.4, g: -0.2, life: 1300 }); };
  const mine = (note = '', snap = false) => sheet(`${note ? story([note]) : `<h2>${ECHO.title}</h2>`}<p class="hint">${ECHO.hint}</p><div class="ways talk echo">${ECHO.order.filter((id) => !heard().includes(id)).map((id) => `<button class="way" data-act="you" data-id="${id}">${ic('sonic-shout')}<span><b>${lean(pair(id).you)}</b></span></button>`).join('')}</div>`, { you: ({ id }) => { ring(12); theirs(id); } }, { near, sound: snap ? '' : 'slide' });
  const theirs = (a) => sheet(`<p class="said">${em(pair(a).you)}</p><div class="ways talk echo">${ECHO.mix.filter((id) => !heard().includes(id)).map((id) => `<button class="way" data-act="them" data-id="${id}">${ic('conversation')}<span><b>${lean(pair(id).them)}</b></span></button>`).join('')}</div>${button('Not that one', 'back', 'quiet')}`, { back: () => mine('', true), them: ({ id }) => {
    const how = echo(r, a, id); save(); ring(how === 'no' ? 5 : 19, 1); if (how === 'yes') { audio.good(); cast.hero.hop(0.2); cast.keeperIn.hop(0.2); mine(ECHO.yes[a]); } else if (how === 'no') { snd('no'); cast.keeperIn.shake(0.06, 400); mine(ECHO.no[((f.misheard || 1) - 1) % ECHO.no.length]); } else { audio.grand(); everyone(0.3); mended(how); } } }, { near, sound: 'flip' });
  const mended = (how) => { audio.music('night'); sheet(`${how === 'open' ? story([ECHO.yes.eggs, ...ECHO.solved].slice(-1)) : story(words(r, ECHO.late))}${how === 'open' ? kept('round-star', ECHO.open) : ''}${button(ECHO.last.mid)}`, { on: last }, { near }); };
  const last = () => { ring(7); sheet(`${story(words(r, ECHO.last.text))}${button(ECHO.over.mid)}`, { on: over }, { near }); };
  const over = () => { audio.music(''); audio.note(-17, { vol: 0.16, len: 2.6 }); stage.light(10); everyone(0.08); sheet(`${story(words(r, ECHO.over.text))}${button(ECHO.over.go)}`, { on: next }, { near }); };
  if (f.echoes) { mended(f.echoes); return; } if (heard().length || f.misheard) { mine('', true); return; }
  const T = words(r, P.text); sheet(`${head(P)}${story(T.slice(0, 2))}${button(P.mid)}`, { on: () => { ring(12); ring(19, 1); sheet(`${story(T.slice(2))}${button(P.go)}`, { on: () => mine() }, { near }); } }, { near });
}

// ---------------------------------------------------------------- a hearthrug's worth of spring
export async function warm9(next) {
  const gone = stale(), r = run(); if (r.stand) { next(); return; } const P = await open('warm9', WIDE, 'camp', 'bare9'); if (gone()) return; const near = { x: 0, half: 2.3, top: 3.2, front: 2.8, back: -1.9 }; things([['daisy9', 1.25, 0.05, { s: 0.5 }]]);
  await arrive([heroAt(-1.35, 1.35), folk('keeperIn', -2.35, 1.15), folk('bram', 2.3, 1.05), folk('gloam', 3.05, 0.45), folk('dorrie', 2.05, 1.95), ...(pal() ? [folk('pockets', 1.05, 2.2)] : [])], 90); if (gone()) return; stage.light(26); stage.prepare('relay9'); const T = words(r, P.text), A = words(r, P.after);
  const ask = () => { audio.music('ending'); sheet(`${story(STANDS.text.slice(0, 1))}${button(P.go)}`, { on: () => { cast.hero.glow('#ffd98a', 0.4); snd('breath'); sheet(`${story(STANDS.text.slice(1))}${ways(STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })))}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); cast.hero.glow('#ffd98a', 0.7); stage.light(44); audio.heal(); stage.burst(cast.hero.chest(), 'heart', 9, { up: 2, out: 1.2, g: 0.7, life: 1500 }); if (!await play(ev, {})) return; await wait(700); if (gone()) return; await cast.keeperIn.walk(0.85, 0.35); if (gone()) return; cast.keeperIn.hop(0.15); await wait(600); if (!gone()) next(); } }, { near }); } }, { near }); };
  sheet(`${head(P)}${story(T.slice(0, 1))}${button(P.mid)}`, { on: async () => { closeSheet(); await cast.hero.walk(0, 0.1); if (gone()) return; stage.light(34); cast.keeperIn.walk(-1.25, 0.75); sheet(`${story(T.slice(1))}${button('Stay there a minute')}`, { on: () => { audio.note(-5, { vol: 0.14, len: 2 }); sheet(`${story(A.slice(0, 2))}${button('Go on')}`, { on: () => { cast.keeperIn.hop(0.1); sheet(`${story(A.slice(2))}${button('Go on')}`, { on: ask }, { near }); } }, { near }); } }, { near }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- one to a step
export const COMES = { farmer: 'farmer', thaw: 'thaw', mare: 'mare', harriet: 'harriet', ada: 'ada', jory: 'jory', snib: 'snib', tib: 'tib', maud: 'maud', moths8: 'woolmoth', court: 'mayor', highmarch: 'penny', restwell: 'ferry' };          // who comes, by what they're called in the list of dice
export const CROWD = [[-3.35, 0.75], [3.45, 0.55], [-2.55, -0.3], [2.65, -0.42], [-3.6, -0.75], [3.65, -0.85], [-1.5, -0.62], [1.55, -0.55], [-3.4, 1.95], [3.45, 1.85], [-2.35, -1.25], [2.45, -1.25], [-0.7, -0.95]];
async function mountain(crowd) {
  const r = run(), ids = helpers(r).map((x) => x.id), list = [heroAt(0, 1.35), folk('keeperIn', -0.95, 1.1), folk('gloam', -1.8, 1.4), folk('bram', 0.95, 0.95), folk('dorrie', 1.9, 1.4)]; if (pal()) list.push(folk('pockets', -2.65, 1.65));
  if (crowd) { list.push(folk('inky', 0.75, 1.9)); Object.keys(COMES).filter((k) => ids.includes(k)).forEach((k, i) => { const [x, z] = CROWD[i]; list.push(folk(COMES[k], x, z, k === 'moths8' ? { fly: 1.6 } : k === 'mare' ? { size: 1.5 } : k === 'maud' ? { size: 1.5 } : k === 'thaw' ? { size: 1.5 } : {}, k)); }); } await arrive(list, 50);
}
const GLOW = { all9: 44, gaps9: 34, few9: 26 }, seen = () => run().big.tier + '9';
export async function relay(next) {
  const gone = stale(), r = run(); if (r.big) { await open('relay', WIDE, 'ending', seen()); if (gone()) return; await mountain(true); if (gone()) return; stage.light(GLOW[seen()]); verdict(next); return; }
  const P = await open('relay', WIDE, r.flags.relay ? 'title' : '', 'relay9'); if (gone()) return; const T = words(r, P.text); await mountain(r.flags.relay); if (gone()) return; stage.light(22); stage.prepare('all9'); const roll = () => count(() => light(next));
  if (r.flags.relay) { roll(); return; }
  const clang = async () => { for (let i = 0; i < 3; i++) { audio.note(3, { vol: 0.09 + i * 0.03, len: 1.1 }); snd('stamp'); stage.shake(0.05); await wait(620); if (gone()) return; } };
  sheet(`${head(P)}${story(T.slice(0, 1))}${button('Listen')}`, { on: async () => { closeSheet(); await clang(); if (gone()) return; everyone(0.15); sheet(`${story(T.slice(1, 2))}${button(P.mid)}`, { on: () => { cast.gloam.hop(0.3); sheet(`${story(T.slice(2))}${button(P.go)}`, { on: async () => { closeSheet(); audio.music('title'); r.flags.relay = true; save(); clear(); await mountain(true); if (gone()) return; audio.note(7, { vol: 0.24, len: 1.2 }); cast.inky.hop(0.7); stage.light(28); await wait(500); if (!gone()) roll(); } }, { near: WIDE }); } }, { near: WIDE }); } }, { near: WIDE });
}
// Off the end of your own lamp, and on to the next, and the next
async function light(next) {
  const gone = stale(), r = run(), t = r.big.tier, all = Object.values(cast).filter((m) => m.hop); closeSheet(); stage.clearDice(); audio.music(''); aim(WIDE, 500); await wait(500); if (gone()) return;
  const line = ['hero', 'bram', 'keeperIn', 'gloam', 'dorrie', 'pockets', 'inky', ...Object.keys(COMES)].filter((k) => cast[k]); for (const [i, k] of line.entries()) { const m = cast[k]; audio.note(2 + i * 2, { vol: 0.12, len: 0.7 }); snd('place'); m.glow?.('#ffd98a', 0.5); stage.burst(m.chest(), 'spark', 7, { up: 2.4, out: 1.2 }); m.hop(0.15, 260); stage.light(24 + i * 1.6); await wait(Math.max(110, 240 - i * 14)); if (gone()) return; if (t === 'few' && i > 6) break; }
  if (t !== 'all') { audio.music(''); snd('breath'); all.forEach((m) => m.shake(0.03, 300)); await wait(800); if (gone()) return; }
  await stage.repaint(seen(), cast.hero.chest().setY(3.4), 'spark'); if (gone()) return; audio.music('ending'); if (t === 'all') { audio.grand(); for (let i = 0; i < 8; i++) wait(i * 150).then(() => { if (!gone()) stage.burst(cast.hero.home.clone().setX((i - 3.5) * 1.1).setY(3.6 - (i % 3) * 0.7), 'spark', 11, { up: 1, out: 3, g: 0.9, life: 1700 }); }); } else audio.good();
  all.forEach((m, i) => wait(i * 50).then(() => m.hop(t === 'all' ? 0.55 : 0.25))); stage.light(GLOW[seen()]); await wait(1200); if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text.slice(0, 1))}${button('Go on')}`, { on: () => sheet(`${story(t.text.slice(1))}${button('Go on')}`, { on: () => { cast.hero.glow('#ffd98a', 0.6); for (const [i, n] of [[0, 0], [620, 0], [1240, 1]]) wait(i).then(() => audio.note(-12, { vol: 0.16, len: n ? 0.16 : 0.5 })); cast.keeperIn.walk(-0.65, 1.35); sheet(`${story(words(r, TOLD[r.stand || 'stay'][t.id]))}${button('Go on')}`, { on: () => top(next) }, { near: WIDE, cls: 'end' }); } }, { near: WIDE, cls: 'end' }) }, { near: WIDE, cls: 'end' }); }
// As big as a kitchen, with nobody there.
async function top(next) {
  const gone = stale(), r = run(), T = words(r, HOOK.text), near = { x: 0, half: 2.7, top: 3.3, front: 3, back: -2 }; audio.music(''); closeSheet(); clear(); await turnTo('top9', WIDE); if (gone()) return; const h = heroAt(0, 0.45); await arrive([h, folk('keeperIn', -0.95, 0.75), folk('gloam', -1.95, 0.45), folk('bram', 1.15, 0.65), folk('dorrie', 2.05, 0.95), ...(pal() ? [folk('pockets', -2.75, 1.25)] : [])], 80); if (gone()) return;
  const duck = stage.put('duck9', 0.1, 0.35, { s: 0.62, y: 2.5 }); duck.enter(0); duck.bright(0.04); audio.note(17, { vol: 0.1, len: 0.5 }); stage.light(36);
  const voice = () => { audio.note(-22, { vol: 0.14, len: 3 }); stage.light(24); sheet(`${story(T.slice(3))}${button(HOOK.go)}`, { on: () => { duck.swing(0.06, 400, 2); snd('breath'); next(); } }, { near, cls: 'end' }); };
  const sorry = async () => { closeSheet(); await wait(900); if (gone()) return; audio.note(-17, { vol: 0.14, len: 1.6 }); everyone(0.3); sheet(`${story(T.slice(2, 3))}${button(HOOK.who)}`, { on: voice }, { near, cls: 'end' }); };
  sheet(`<h2>${HOOK.title}</h2>${story(T.slice(0, 1))}${button(HOOK.mid)}`, { on: () => { cast.gloam.hop(0.15); sheet(`${story(T.slice(1, 2))}${button('Hold it up higher')}`, { on: async () => { closeSheet(); await duck.raise(0.4, 900); if (!gone()) sorry(); } }, { near, cls: 'end' }); } }, { near, cls: 'end' });
}
export async function end9() {
  const gone = stale(), t = seen(); audio.music('ending'); if (stage.id !== t || stage.shut > 0.5 || !cast.keeperIn || !stage.cast.includes(cast.keeperIn)) { closeSheet(); clear(); await turnTo(t, WIDE); if (gone()) return; await mountain(true); if (gone()) return; stage.light(GLOW[t]); } finale();
}
