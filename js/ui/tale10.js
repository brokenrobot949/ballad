// Chapter Ten, the pages that aren't fights: a duck, sitting in the dark, five stars, a midnight feast, a page with one word on it, four ways to finish it, how they all got on, and bedtime.
// It borrows people, talking and dice from tale.js, and the rest from tale2.js. The words are in data/chapter10.js and data/endings.js, and the rules in engine/story.js.
import { sheet, closeSheet, ic, img, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save, data } from '../save.js';
import { words, stand, helpers, spots, sitting, takeBoon, join, rubOut, drawn } from '../engine/story.js';
import { keepsVow } from '../engine/battle.js';
import { MOVES } from '../../data/moves.js';
import { CAST, DRAWN } from '../../data/peoples.js';
import { bigOf } from '../../data/chapters.js';
import { PAGES, SIT, GIFTS, DOTS, REST, STANDS, WEIGH } from '../../data/chapter10.js';
import { TOLD, AFTER, GOODNIGHT } from '../../data/endings.js';
import { fillMove, useName } from './card.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { looking, goesUp, cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';
import { COMES, CROWD } from './tale9.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets'), friend = () => run().pal || 'your friend', all = () => Object.values(cast).filter((m) => m.hop);
const things = (list) => list.map(([id, x, z, o], i) => { const t = stage.put(id, x, z, o); t.enter(50 + i * 60); return t; });
const everyone = (n = 0.35) => { for (const m of all()) wait(Math.random() * 300).then(() => m.hop(n)); };
const knock = async (gone) => { for (const [ms, len] of [[0, 0.5], [620, 0.5], [620, 0.16]]) { await wait(ms); if (gone()) return; audio.note(-12, { vol: 0.16, len }); snd('block'); } await wait(400); };
// One piece of paper after another: what it says, and what's on the button. do: something to do before it goes on
const say = (list, near, done, cls = '') => { const at = (i) => { const [t, b, f] = list[i]; sheet(`${typeof t === 'string' && t[0] === '<' ? t : story([].concat(t))}${button(b)}`, { on: async () => { if (f) { closeSheet(); if (await f() === false) return; } if (i < list.length - 1) at(i + 1); else done(); } }, { near, cls }); }; at(0); };

// ---------------------------------------------------------------- would you mind?
export async function duck10(next) {
  const gone = stale(), r = run(), P = await open('duck10', WIDE, '', 'top9'); if (gone()) return; const T = words(r, P.text), A = words(r, P.after), near = { x: 0, half: 2.7, top: 3.3, front: 3, back: -2 };
  await arrive([heroAt(0, 0.45), folk('keeperIn', -0.95, 0.75), folk('gloam', -1.95, 0.45), folk('bram', 1.15, 0.65), folk('dorrie', 2.05, 0.95), ...(pal() ? [folk('pockets', -2.75, 1.25)] : [])], 80); if (gone()) return; const duck = stage.put('duck10', 0.1, 0.2, { s: 0.5, y: 2.5 }); duck.enter(0); duck.bright(0.05); stage.light(34); stage.prepare('black10');
  say([[head(P) + story(T.slice(0, 2)), P.mid], [T.slice(2), P.go, async () => {
    await cast.bram.walk(0.75, 0.55); if (gone()) return false; cast.bram.shake(0.06, 700); await wait(700); if (gone()) return false; snd('breath'); stage.burst(duck.home.clone().setY(3), 'smoke', 14, { up: 1.4, out: 0.8 }); duck.hide(); stage.light(4); audio.note(-22, { vol: 0.12, len: 3 }); await stage.repaint('black10', cast.hero.chest().setY(4), 'smoke'); stage.mood('black10', 500); await wait(900); if (gone()) return false; snd('creak'); }],
  [A[0], P.how, () => { everyone(0.1); }], [A[1], P.hit], [A[2], 'Say something'], [A[3], P.on, async () => { snd('creak'); audio.note(-27, { vol: 0.16, len: 1.6 }); await wait(500); }]], near, () => { if (!gone()) next(); });
}

// ---------------------------------------------------------------- you can't see anybody. It's easier, somehow
export async function sit10(next) {
  const gone = stale(), r = run(), P = await open('sit10', ROOM, 'night', 'black10'); if (gone()) return; const near = { x: 0, half: 2.1, top: 3.2, front: 2.7, back: -1.6 }, A = words(r, P.after); things([['chair10', 0.42, 0.32, { s: 1.05 }]])[0].bright(0.8);
  const h = heroAt(0, 0.55); await arrive([h]); if (gone()) return; h.home.y += 0.32; h.hop(0.1); stage.light(9); stage.prepare('stars10'); const seat = () => { stage.clearDice(); wipe(); for (const k in cast) if (k !== 'hero') { cast[k].hide(); delete cast[k]; } };
  const ask = () => { if (gone()) return; seat(); const n = sitting(r), list = spots(r); if (!n) { sheet(`<div class="lampline"><span><b>${SIT.left[0]}</b></span></div>${button(SIT.on)}`, { on: theirs }, { near }); return; }
    sheet(`<div class="lampline">${Array.from({ length: SIT.turns }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ic('old-lantern')}</i>`).join('')}<span><b>${SIT.left[n]}</b></span></div>${n === SIT.turns ? `<p class="hint">${SIT.hint}</p>` : ''}<div class="ways pair">${list.map((s) => `<button class="way" data-act="spot" data-id="${s.id}" ${s.been ? 'disabled' : ''}>${ic(s.been ? 'check-mark' : s.icon)}<span><b>${s.name}</b></span></button>`).join('')}</div>`, { spot: async ({ id }) => { const s = list.find((x) => x.id === id); closeSheet(); if (s.who !== 'hero') { const m = folk(s.who, 1.35, 0.75); await m.enter(0); snd('land'); if (gone()) return; } talk(id, near, () => { save(); ask(); }); } }, { near }); };
  const theirs = () => { say([[A[0], P.small, () => { h.glow('#ffd98a', 0.5); }], [A[1], P.why], [A[2], P.song], [A[3], 'Go on']], near, gifts); };
  const gifts = () => { if (gone()) return; if (r.hero.boon) { got(); return; } feel(true); };
  const row = () => `<div class="ways pair">${Object.entries(GIFTS.boons).map(([id, g]) => `<button class="way" data-act="feel" data-id="${id}">${ic('hand')}<span><b>${g.feel}</b></span></button>`).join('')}</div>`;
  const feel = (first) => { sheet(`${first ? `<h2>${GIFTS.title}</h2>${story(GIFTS.text)}<p class="hint">${GIFTS.hint}</p>` : `<p class="story">${em(GIFTS.again)}</p>`}${row()}`, { feel: ({ id }) => { const g = GIFTS.boons[id], m = MOVES[id]; h.hop(0.12); audio.note({ boonNight: -8, boonFate: 16, boonAim: 24, boonRecall: 5 }[id], { vol: 0.12, len: 0.6 }); sheet(`<h2>${g.feel}</h2><p class="story">${em(g.text)}</p>${kept(m.icon, `<b>${m.name}.</b> ${fillMove(r.hero, m.text, id)}${m.use === 'auto' ? '' : ` <small>${useName[m.use]}</small>`}`)}<div class="stack"><button class="btn go" data-act="take">${ic('hand')} ${GIFTS.on}</button><button class="btn quiet" data-act="back">Feel for another one</button></div>`, { take: () => { if (!takeBoon(r, id)) return; save(); audio.grand(); stage.burst(h.chest(), 'arcane', 26, { up: 3, out: 3, g: 0.4, life: 1400 }); h.hop(0.5); got(); }, back: () => feel(false) }, { near, sound: 'flip' }); } }, { near }); };
  const got = () => { const m = MOVES[r.hero.boon]; sheet(`${story([GIFTS.got])}${kept(m.icon, `<b>${m.name}.</b> ${fillMove(r.hero, m.text, r.hero.boon)}`)}${button(P.on)}`, { on: next }, { near }); };
  if (r.hero.boon) { got(); return; } if (r.done.some((id) => id in { sorry10: 1, lamps10: 1, night10: 1, bram10: 1, gloam10: 1, things10: 1, pockets10: 1 })) { ask(); return; }
  say([[head(P) + story(words(r, P.text).slice(0, 1)), 'Sit back'], [words(r, P.text).slice(1), P.go]], near, ask);
}

// ---------------------------------------------------------------- five stars, all in one go
export async function dots10(next) {
  const gone = stale(), r = run(), f = r.flags, P = await open('dots10', WIDE, f.dots ? 'night' : '', 'stars10'); if (gone()) return; const T = words(r, P.text), D = words(r, DOTS.after.text), near = { x: 0, half: 2.7, top: 4, front: 2.8, back: -1.8 };
  things([['chair10', 0.15, 0.2, { s: 0.78 }]]); await arrive([heroAt(-0.65, 0.75), folk('keeperIn', 0.95, 0.6), folk('bram', -1.75, 0.55), folk('gloam', 2, 0.85), folk('dorrie', -2.7, 1.05), ...(pal() ? [folk('pockets', 1.55, 1.65)] : [])], 80); if (gone()) return; stage.light(16); audio.music('night'); stage.prepare('steps10');
  const board = () => { const path = f.path || [], used = f.dots ? DOTS.lines.map((_, i) => i) : drawn(r), at = f.dots ? -1 : path.at(-1); return `<div class="dots ${f.dots ? 'whole' : ''}"><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${DOTS.lines.map(([a, b], i) => { const [p, q] = [DOTS.stars[a], DOTS.stars[b]]; return `<line class="${used.includes(i) ? 'on' : ''}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join('')}</svg>${DOTS.stars.map(([x, y], i) => `<button class="star ${i === at ? 'at' : ''}" style="left:${x}%;top:${y}%" data-act="star" data-id="${i}" aria-label="${['Bottom left', 'Bottom right', 'Top right', 'Top left', 'The very top'][i]} star" ${f.dots ? 'disabled' : ''}>${ic('round-star')}</button>`).join('')}</div></div>`; };
  const draw = (note = '', snap = false) => sheet(`${note ? story([note]) : `<h2>${DOTS.title}</h2>`}${board()}<p class="hint center">${(f.path || []).length ? DOTS.at : DOTS.hint}</p>${(f.path || []).length ? button(DOTS.again, 'rub', 'quiet') : ''}`, { star: ({ id }) => tap(+id), rub: () => { const how = rubOut(r); save(); snd('back'); if (how === 'late') solved(); else draw(how === 'no' ? DOTS.no[((f.stuck || 1) - 1) % 2] : '', true); } }, { near, sound: snap ? '' : 'slide' });
  const tap = (i) => { const how = join(r, i); save(); if (how === 'bad') { snd('no'); return; } audio.note([0, 4, 7, 12, 16][i], { vol: 0.12, len: 0.9 }); stage.burst(cast.hero.home.clone().setX((DOTS.stars[i][0] - 50) / 16).setY(4.6 - DOTS.stars[i][1] / 34), 'spark', 5, { up: 0.6, out: 1, g: 0 }); if (how === 'open' || how === 'late') solved(); else if (how === 'no') { snd('no'); cast.hero.shake(0.05, 400); draw(DOTS.no[((f.stuck || 1) - 1) % 2], true); } else draw('', true); };
  const solved = () => { audio.grand(); everyone(0.35); for (const [i, [x, y]] of DOTS.stars.entries()) wait(i * 120).then(() => stage.burst(cast.hero.home.clone().setX((x - 50) / 16).setY(4.6 - y / 34), 'spark', 12, { up: 1, out: 2, g: 0.3, life: 1500 })); sheet(`${board()}${story(f.dots === 'late' ? words(r, DOTS.late) : DOTS.open)}${f.dots === 'open' ? kept('round-star', DOTS.kept) : ''}${button(DOTS.after.mid)}`, { on: after }, { near }); };
  const after = () => say([[D[0], DOTS.after.listen, async () => { audio.music(''); await knock(gone); if (gone()) return false; everyone(0.12); }], [D[1], DOTS.after.go]], near, () => { if (!gone()) next(); });
  if (f.dots) { solved(); return; } if ((f.path || []).length || f.stuck) { draw('', true); return; }
  say([[head(P) + story(T.slice(0, 1)), 'Look up', () => { everyone(0.12); audio.note(19, { vol: 0.1, len: 1.6 }); }], [T.slice(1, 2), P.mid], [T.slice(2), P.go]], near, () => draw());
}

// ---------------------------------------------------------------- everybody brought something
const AROUND = [[-3.5, 1.05], [3.55, 0.85], [-2.7, -0.75], [2.75, -0.85], [-3.65, -0.35], [3.7, -0.45], [-1.55, -1.15], [1.6, -1.2], [-3.3, 2.1], [3.35, 2.05]];
const DUCK = [-0.5, 1.35, { s: 0.5 }];
async function picnic(full, late) {
  const [box] = things([[full ? 'box10' : 'box10:shut', -1.95, 0.2, { s: 0.8 }], ['cake10', 0.95, 1.7, { s: 0.5 }]]); const duck = stage.put('duck10' + (full ? '' : ':out'), ...DUCK); duck.enter(80); if (full) duck.bright(0.05); const list = [heroAt(0.15, 0.7), folk('keeperIn', 1.1, 0.6), folk('gloam', 1.95, 0.3), folk('bram', -0.7, 0), folk('dorrie', 2.6, 0.95), ...(pal() ? [folk('pockets', 1.95, 1.65)] : [])];
  if (full) { list.push(folk('inky', -1.45, 1.2)); ['thaw', 'mare', 'harriet', 'ada', 'jory', 'snib', 'tib', 'farmer', 'penny', 'nessa'].slice(0, late ? 6 : 10).forEach((id, i) => { const [x, z] = AROUND[i]; list.push(folk(id, x, z, id === 'mare' || id === 'thaw' ? { size: 1.5 } : {})); }); } await arrive(list, 45); duck.box = box; return duck;
}
export async function feast10(next) {
  const gone = stale(), r = run(), P = await open('feast10', WIDE, r.flags.feast ? 'camp' : '', r.flags.feast ? 'feast10' : 'stars10'); if (gone()) return; r.team ||= 'bram'; const T = words(r, P.text), A = words(r, P.after); let duck = await picnic(r.flags.feast); if (gone()) return; stage.light(r.flags.feast ? 22 : 9); stage.prepare(r.flags.feast ? 'last10' : 'feast10');
  const talks = [['talkDark10', 'coffin', 'Talk to the Dark'], ['talkInky10', 'baby-face', 'Talk to Inky'], ['talkPal10', 'open-book', `Talk to ${friend()}`], ['talkBram10', 'old-lantern', 'Talk to Bram'], ['talkGloam10', 'throne-king', 'Talk to Lady Gloam'], ['talkDorrie10', 'theater-curtains', 'Talk to Dorrie'], ...(pal() ? [['talkPockets10', 'swap-bag', 'Talk to Pockets']] : [])];
  const rest = () => { if (!gone()) pause(quiet, { hint: REST.hint, again: rest, go: REST.go, team: `Sitting next to you, and ${friend()}`, chats: talks }); };
  const quiet = async () => { closeSheet(); audio.music(''); snd('breath'); await stage.repaint('last10', cast.hero.chest().setY(4), 'white'); stage.mood('last10', 600); duck.hide(); stage.light(30); all().forEach((m) => m.shake(0.03, 500)); await wait(900); if (gone()) return; say([[words(r, P.late).slice(0, 1), 'Has everybody felt that?', () => { cast.dorrie.hop(0.2); }], [words(r, P.late).slice(1), P.who, () => { snd('stamp'); stage.shake(0.3); }]], WIDE, () => { if (!gone()) next(); }); };
  if (r.flags.feast) { rest(); return; }
  say([[head(P) + story(T.slice(0, 1)), P.mid], [T.slice(1, 2), P.mid2, async () => { snd('breath'); for (let i = 0; i < 6; i++) { stage.fly('dark', cast.hero.home.clone().add({ x: 3.4 - i * 1.2, y: 4 - (i % 2), z: 0 }), cast.hero.home.clone().setX(-1.95).setY(0.8), { arc: 0.6, size: 1.2, ms: 700, delay: i * 90 }); } await wait(1100); if (gone()) return false; snd('creak'); duck.box.hide(); stage.put('box10', -1.95, 0.2, { s: 0.8 }).g.visible = true; }],
    [T.slice(2), P.go, async () => { cast.bram.walk(-0.55, 0.75); await wait(500); if (gone()) return false; audio.note(17, { vol: 0.16, len: 1.4 }); duck.hide(); duck = stage.put('duck10', ...DUCK); duck.enter(0); duck.bright(0.05); stage.burst(duck.home.clone().setY(0.9), 'spark', 16, { up: 2.4, out: 2 }); await stage.repaint('feast10', duck.home.clone().setY(3), 'spark'); stage.mood('feast10', 700); stage.light(26); await wait(700); }],
    [A[0], P.duck], [A[1], P.faces, async () => { audio.note(7, { vol: 0.24, len: 1.2 }); snd('strike'); cast.bram.walk(-0.7, 0); const list = [folk('inky', -1.45, 1.2), ...['thaw', 'mare', 'harriet', 'ada', 'jory', 'snib', 'tib', 'farmer', 'penny', 'nessa'].map((id, i) => folk(id, ...AROUND[i], id === 'mare' || id === 'thaw' ? { size: 1.5 } : {}))]; audio.music('camp'); await arrive(list, 60); if (gone()) return false; everyone(0.4); }],
    [A[2], P.on, () => { r.flags.feast = true; save(); audio.heal(); }]], WIDE, rest);
}

// ---------------------------------------------------------------- THEN
const TALL = { ...WIDE, half: 4, top: 5 };          // room for four letters
const blank = async (crowd) => {
  const r = run(), ids = crowd ? helpers(r).map((x) => x.id) : []; things([['chair10', 0.36, -0.02, { s: 1 }], ['box10', -2.35, -1.1, { s: 0.62 }]]); const h = heroAt(0, 0.25), list = [h, folk('keeperIn', -1.15, 0.75), folk('gloam', -2.05, 1.05), folk('bram', 1.15, 0.85), folk('dorrie', 2.05, 1.25), folk('inky', 0.75, 1.55), ...(pal() ? [folk('pockets', -0.55, 1.75)] : [])], t = crowd ? null : folk('then', 2.15, -1.05, { size: 2.2 }); if (t) list.push(t);
  if (crowd) Object.keys(COMES).filter((k) => ids.includes(k)).slice(0, 13).forEach((k, i) => { const [x, z] = CROWD[i]; list.push(folk(COMES[k], x, z, k === 'mare' || k === 'maud' || k === 'thaw' ? { size: 1.5 } : k === 'moths8' ? { fly: 1.6 } : {}, k)); }); await arrive(list, 45); h.home.y += 0.42; h.hop(0.12); h.glow('#ffd98a', 0.6); return h;
};
export async function then10(next) {
  const gone = stale(), r = run(); if (r.stand) { next(); return; } const P = await open('then10', TALL, 'camp', 'blank10'); if (gone()) return; const T = words(r, P.text); await blank(false); if (gone()) return; stage.light(16);
  const pick = (first) => sheet(`${first ? story(STANDS.text) : ''}${ways(STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })))}`, { way: ({ id }) => weigh(id) }, { near: TALL });
  const weigh = (id) => { cast.keeperIn.hop(0.12); audio.note({ dawn: 12, sun: 16, share: 9, night: 4 }[id], { vol: 0.12, len: 1.4 }); sheet(`<h2>${STANDS.choices.find((c) => c.id === id).name}</h2>${story(words(r, WEIGH[id]))}<div class="stack"><button class="btn go" data-act="yes">${WEIGH.yes}</button><button class="btn quiet" data-act="back">${WEIGH.back}</button></div>`, { yes: async () => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); for (let i = 0; i < 5; i++) { snd('pen'); await wait(170); } cast.hero.glow('#ffd98a', 0.9); stage.light(40); audio.heal(); stage.burst(cast.hero.chest(), 'heart', 9, { up: 2, out: 1.4, g: 0.7, life: 1500 }); if (!await play(ev, {})) return; await wait(600); if (!gone()) next(); }, back: () => pick(false) }, { near: TALL }); };
  if (r.flags.pencil) { audio.music('ending'); pick(true); return; }
  say([[head(P) + story(T.slice(0, 1)), P.mid, () => { const p = stage.put('pencil10', 0.9, 0.9, { s: 0.6 }); p.enter(0); snd('place'); }], [T.slice(1, 2), P.mid2], [T.slice(2), P.go, () => { r.flags.pencil = true; save(); audio.music('ending'); }]], TALL, () => pick(true));
}

// ---------------------------------------------------------------- the last Big Roll, and what comes of it
const TUNE = { bright: 'ending', fair: 'ending', small: 'ending' }, LIGHT = { dawn: [0, 6, 12], sun: [0, 6, 14], share: [22, 24, 30], night: [32, 34, 40] }, here = () => { const r = run(); return (r.stand || 'dawn') + (r.big?.tier || 'fair'); }, bright = () => LIGHT[run().stand || 'dawn'][{ bright: 0, fair: 1, small: 2 }[run().big?.tier || 'fair']];
// Everybody, on whichever page it turned out to be. If you've gone up with it, you're not standing about underneath.
async function together() { const r = run(), up = r.stand === 'sun', ids = helpers(r).map((x) => x.id); const list = [...(up ? [] : [heroAt(0, 0.95)]), folk('keeperIn', -0.9, 0.85), folk('gloam', -1.75, 1.35), folk('bram', 0.95, 0.75), folk('dorrie', 1.9, 1.25), folk('inky', 0.6, 1.75), ...(pal() ? [folk('pockets', -0.55, 1.85)] : [])]; things([['chair10', up ? 0 : -2.65, up ? 0.35 : 0.35, { s: 0.75 }], ...(r.stand === 'sun' ? [] : [['box10', -2.4, -1.15, { s: 0.55 }]])]); Object.keys(COMES).filter((k) => ids.includes(k)).slice(0, 8).forEach((k, i) => { const [x, z] = CROWD[i]; list.push(folk(COMES[k], x, z, k === 'mare' || k === 'maud' || k === 'thaw' ? { size: 1.5 } : k === 'moths8' ? { fly: 1.6 } : {}, k)); }); await arrive(list, 40); }
export async function go10(next) {
  const gone = stale(), r = run(); if (r.big) { await open('go10', WIDE, TUNE[r.big.tier], here()); if (gone()) return; await together(); if (gone()) return; stage.light(bright()); verdict(next); return; }
  await open('go10', WIDE, 'title', 'blank10'); if (gone()) return; await blank(true); if (gone()) return; stage.light(16); stage.prepare(r.stand + 'bright'); count(() => finish[r.stand](next, gone));
}
const turned = async (gone, bits) => { await stage.repaint(here(), cast.hero.chest().setY(3.4), bits); if (gone()) return false; stage.mood(here(), 900); audio.music('ending'); if (run().big.tier === 'bright') audio.grand(); else audio.good(); stage.light(bright()); return true; };
const finish = {
  async dawn(next, gone) {
    const h = cast.hero, folks = all().filter((m) => m !== h); closeSheet(); stage.clearDice(); audio.music(''); aim(WIDE, 500); await wait(500); if (gone()) return; h.hop(0.2); audio.note(12, { vol: 0.12, len: 1.4 }); stage.burst(h.top(1), 'spark', 12, { up: 1, out: 1, g: 0 }); await wait(900); if (gone()) return;
    folks.forEach((m, i) => wait(i * 25).then(() => m.fall())); snd('whoosh'); h.glow(''); await stage.fly('holy', h.top(1), h.top(1).add({ x: 0, y: 7, z: -1 }), { arc: 0, size: 1.6, ms: 1100 }); if (gone()) return; await wait(900); if (gone() || !await turned(gone, 'spark')) return; await wait(700); folks.forEach((m, i) => wait(i * 70).then(() => m.stand()).then(() => m.hop(0.3))); await wait(1500); if (!gone()) verdict(next);
  },
  async sun(next, gone) {
    const h = cast.hero; closeSheet(); stage.clearDice(); audio.music(''); aim(WIDE, 500); await cast.keeperIn.walk(-0.75, 0.55); if (gone()) return; cast.keeperIn.hop(0.12); await wait(1100); if (gone()) return; await cast.keeperIn.walk(-1.45, 0.85); if (gone()) return; h.glow('#ffe07a', 1.4); audio.note(7, { vol: 0.12, len: 2 }); stage.light(50);
    const p = h.g.position, y = p.y; for (let i = 0; i < 40; i++) { p.y = y + (i / 40) ** 1.7 * 7.5; if (i % 5 === 0) { stage.burst(h.chest(), 'spark', 8, { up: 0.6, out: 1.4, g: 0.6 }); audio.note(i / 2.5, { vol: 0.07, len: 0.8 }); } await wait(45); if (gone()) return; } h.hide(); if (!await turned(gone, 'spark')) return; everyone(run().big.tier === 'bright' ? 0.5 : 0.2); await wait(1500); if (!gone()) verdict(next);
  },
  async share(next, gone) {
    const h = cast.hero, order = ['inky', 'bram', 'dorrie', 'keeperIn', 'gloam', 'pockets', ...Object.keys(COMES)].filter((k) => cast[k]); closeSheet(); stage.clearDice(); audio.music(''); aim(WIDE, 500); await wait(400); if (gone()) return; snd('pop'); stage.burst(h.chest(), 'spark', 16, { up: 2, out: 2 }); await wait(500); let from = h;
    for (const [i, k] of order.entries()) { if (gone()) return; const m = cast[k]; await stage.fly('holy', from.chest(), m.chest(), { arc: 0.7, size: 0.8, ms: Math.max(130, 340 - i * 24) }); m.glow('#ffd98a', 0.55); m.hop(0.18); audio.note(2 + i * 2, { vol: 0.1, len: 0.8 }); stage.light(18 + i * 1.6); from = m; } if (gone() || !await turned(gone, 'spark')) return; all().forEach((m) => m.glow('#ffd98a', 0.45)); everyone(0.25); await wait(1500); if (!gone()) verdict(next);
  },
  async night(next, gone) {
    const h = cast.hero; closeSheet(); stage.clearDice(); audio.music(''); aim(WIDE, 500); snd('place'); h.glow('#ffd98a', 0.35); await wait(600); if (gone()) return; h.home.y -= 0.42; const go = [h, cast.keeperIn, cast.bram, cast.inky]; await h.walk(0.4, 0.95); if (gone()) return; everyone(0.12); await wait(400); if (gone() || !await turned(gone, 'petal')) return; for (let i = 0; i < 6; i++) wait(i * 170).then(() => { if (!gone()) stage.burst(h.home.clone().add({ x: (i - 2.5) * 0.8, y: 0.3, z: 0 }), 'petal', 8, { up: 1.6, out: 1, g: 1.6, life: 1500 }); }); go.forEach((m, i) => wait(i * 120).then(() => m?.hop(0.3))); await wait(1500); if (!gone()) verdict(next);
  },
};
function verdict(next) {
  const r = run(), t = bigOf(r).tiers.find((x) => x.id === r.big.tier), T = words(r, t.text).flatMap((x) => words(r, x)), told = words(r, [TOLD[r.stand][r.past?.[8]?.stand || 'morning']]);
  say([[`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(T.slice(0, 1))}`, 'Go on'], [T.slice(1, 2), 'Go on'], [T.slice(2), 'Go on'], [told, 'And after that?']], WIDE, next, 'end');
}

// ---------------------------------------------------------------- how they all got on
export async function after10(next) {
  const gone = stale(), r = run(), way = r.stand || 'dawn', P = await open('after10', WIDE, 'town', here()); if (gone()) return; const up = way === 'sun', near = { x: 0, half: 3, top: 3.6, front: 2.8, back: -1.8 }; if (!up) await arrive([heroAt(-0.85, 0.75)]); if (gone()) return; things([['chair10', up ? 0 : -2.2, 0.15, { s: 0.75 }]]); stage.light(bright()); stage.prepare('bed' + way);
  const name = (f) => words(r, f.name)[0], who = AFTER.folk.filter((f) => !f.if || f.if(asking(r))), met = r.flags.met ||= []; let m = null;
  const list = (snap) => { if (gone()) return; const every = who.every((f) => met.includes(f.id)); sheet(`<p class="hint top">${every ? AFTER.all : AFTER.hint}</p><div class="ways pair boxes">${who.map((f) => `<button class="way ${met.includes(f.id) ? 'dim' : ''}" data-act="who" data-id="${f.id}">${img(CAST[f.who], '', DRAWN[f.who] ? { [DRAWN[f.who]]: true } : undefined)}<span><b>${name(f)}</b></span></button>`).join('')}</div>${button(AFTER.go)}`, { who: ({ id }) => tell(id), on: next }, { near, sound: snap ? '' : 'slide' }); };
  const tell = async (id) => { const f = who.find((x) => x.id === id); if (!met.includes(id)) met.push(id); save(); m?.hide(); m = folk(f.who, 0.85, 0.55, ['ingle', 'foothill', 'thaw', 'mare'].includes(f.who) ? { size: { ingle: 2, foothill: 1.9, thaw: 1.6, mare: 1.8 }[f.who] } : {}); m.enter(0).then(() => { snd('land'); m.hop(0.25); }); sheet(`<h2>${name(f)}</h2>${story(words(r, f[way] || f.any))}${button('Who else?')}`, { on: () => list(true) }, { near, sound: 'flip' }); };
  if (met.length) { list(true); return; } say([[head(P) + story(words(r, AFTER.you[way]).slice(0, 1)), 'Go on'], [words(r, AFTER.you[way]).slice(1), 'And everybody else?']], near, () => list());
}
const asking = (r) => ({ friend: (id) => r.friends.includes(id) });

// ---------------------------------------------------------------- it's learned to knock
export async function bed10(next) {
  const gone = stale(), r = run(), way = r.stand || 'dawn', near = { x: 0.1, half: 3.1, top: 4.1, front: 2.8, back: -2 }; await open('bed10', near, 'night', 'bed' + way); if (gone()) return; const inside = way === 'dawn' || way === 'share'; await bedtime(inside); if (gone()) return; stage.light(inside ? 14 : way === 'sun' ? 6 : 24); const [a, b] = words(r, GOODNIGHT.all);
  say([[head(PAGES.bed10) + story([GOODNIGHT[way]]), 'Good night'], [[a, b], GOODNIGHT.see, async () => { stage.light(2); audio.music(''); await wait(1200); if (gone()) return false; audio.note(-10, { vol: 0.1, len: 0.3 }); snd('breath'); await wait(500); if (gone()) return false; }], [`<h2>…</h2>${story(['*Ahem*.'])}`, GOODNIGHT.who, async () => { const t = folk('then', 2, -0.55, { size: 1.8 }); await t.enter(0); snd('land'); stage.light(inside ? 14 : 18); t.shake(0.04, 400); if (gone()) return false; }],
    [GOODNIGHT.knock, GOODNIGHT.go, async () => { const t = cast.then; await t.hop(0.3); for (const n of [4, -3]) { snd('pop'); audio.note(n, { vol: 0.14, len: 0.5 }); stage.burst(t.chest(), 'paper', 10, { up: 3, out: 2 }); await wait(380); if (gone()) return false; } t.dress(CAST.theend); t.hop(0.3); snd('stamp'); await wait(900); }]], near, () => { if (!gone()) next(); }, 'end');
}
async function bedtime(inside) { const way = run().stand || 'dawn'; if (inside) { things([['bed10', -1.35, -0.6, { s: 0.95 }], ['chair10', 1.15, -0.85, { s: 0.75 }], ...(way === 'dawn' ? [['box10', 2.3, 0.35, { s: 0.42 }]] : [])]); const h = heroAt(-0.6, 0.35); await arrive([h]); return; } if (way === 'night') { things([['blanket10', -0.55, 0.15, { s: 0.85 }], ['chair10', 2.05, -0.55, { s: 0.75 }]]); await arrive([heroAt(-0.45, 0.65), folk('keeperIn', -1.55, 0.95), folk('bram', 0.75, 1.1)]); return; } things([['chair10', 0, -0.1, { s: 0.8 }], ['box10', -2.1, -0.6, { s: 0.5 }]]); await arrive([folk('keeperIn', 0.05, 0.15), folk('inky', -0.95, 0.75), folk('bram', 1.15, 0.85)]); }
export async function end10() {
  const gone = stale(), r = run(), way = r.stand || 'dawn', page = 'bed' + way; audio.music('ending'); if (!looking()) { data.ends = [...new Set([...(data.ends || []), way])]; save(); goesUp(); } if (stage.id !== page || stage.shut > 0.5 || !cast.then || !stage.cast.includes(cast.then)) { closeSheet(); clear(); await turnTo(page, WIDE); if (gone()) return; await bedtime(way === 'dawn' || way === 'share'); if (gone()) return; const t = folk('then', 2, -0.55, { size: 1.8 }); t.dress(CAST.theend); await t.enter(0); if (gone()) return; stage.light(way === 'sun' ? 6 : 14); } finale();
}
