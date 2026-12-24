// Chapter Two's pages that aren't fights: the two doors, the road, the night market, the cellar, the ward, backstage, and the end of the play.
// It borrows people, talking and dice from tale.js. The words are in data/chapter2.js and the rules in engine/story.js.
import { $, sheet, closeSheet, ic, img, em, snd, aim, toast, globals } from './dom.js';
import { now, wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, spots, lift, lessons, takePath, stand, helpers, crowded, swapReady, cloaked, WHISTLES } from '../engine/story.js';
import { figure, known, roomy, readied, READY, callName } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { PAGES, SCENES, SPOTS, STANDS, BIG, TOLD, HOOK, TRUNK } from '../../data/chapter2.js';
import { CAST, CLOAKS } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { MOVES } from '../../data/moves.js';
import { pathsFor, PATHS } from '../../data/paths.js';
import { book } from '../../data/chapters.js';
import { fillMove, useName } from './card.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, said, folk, heroAt, arrive, stale, talk, remember, christen, count, finale, WIDE, ROOM } from './tale.js';

const open = async (id, near, tune) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(id === 'bow' ? 'stage' : id, near); return P; };
export const kept = (icon, html) => `<p class="kept">${ic(icon)}<span>${html}</span></p>`;

// ---------------------------------------------------------------- two doors, and the specialty behind each
export async function door(next) {
  const gone = stale(), r = run(), h = r.hero, P = await open('door', ROOM, 'title'); if (gone()) return; const list = pathsFor(h.cls), leaf = {}, X = [-1.8, 1.8], Z = -0.8;
  list.forEach((p, i) => { stage.put('frame', X[i], Z, { s: 1 }).enter(80 + i * 160); (leaf[p.id] = stage.put('leaf:' + p.icon, X[i] - 0.845, Z + 0.06, { s: 1, hinge: 'left' })).enter(80 + i * 160); }); await arrive([heroAt(0, 1.1)]); if (gone()) return; stage.prepare('road');
  const out = () => { const p = PATHS[h.path]; sheet(`${story(P.out)}${kept(p.icon, `<b>You’re a ${p.name}.</b> ${fillMove(h, p.does)}${p.move ? ` And you can do this again: <b>${MOVES[p.move].name}</b>.` : ''}`)}${button('Set off')}`, { on: next }, { near: ROOM }); };
  if (h.path) { out(); return; }
  const choose = (sel = '') => { const o = (p) => { const m = p.move && MOVES[p.move]; return `<button class="way tall ${sel === p.id ? 'sel' : ''}" data-act="peek" data-id="${p.id}">${ic(p.icon)}<span><b>${p.name}</b><em class="i">${p.door}</em>${sel === p.id ? `<em>${fillMove(h, p.does)}</em>${m ? `<em><b>${m.name}.</b> ${fillMove(h, m.text, p.move)} <small>${useName[m.use]}${m.cost ? ` · ${m.cost} Ember${m.cost > 1 ? 's' : ''}` : ''}</small></em>` : ''}` : `<small>${em(p.pitch)}</small>`}</span></button>`; };
    sheet(`<p class="story">${P.pick}</p><div class="ways">${list.map(o).join('')}</div><div class="row"><button class="btn go" data-act="in" ${sel ? '' : 'disabled'}>${sel ? 'Go through' : 'Try a door'}</button></div>`, { peek: ({ id }) => { if (id === sel) return; snd('creak'); list.forEach((p, i) => { leaf[p.id].open(p.id === id ? 0.42 : 0, 600); if (p.id === id) cast.hero.walk(X[i] * 0.55, 0.45); }); choose(id); }, in: () => through(sel) }, { near: ROOM, sound: sel ? '' : 'slide' }); };
  const through = async (id) => { if (!takePath(r, id)) return; save(); closeSheet(); const i = list.findIndex((p) => p.id === id), m = cast.hero; snd('creak'); await leaf[id].open(1, 600); await m.walk(X[i], Z + 0.35); if (gone()) return; stage.burst(m.chest(), 'holy', 40, { up: 4, out: 4, g: 1, life: 1300 }); audio.grand(); await wait(260); m.hide(); await leaf[id].open(0, 500); snd('stamp'); await wait(500); if (gone()) return;
    m.dress(figure(h)); m.place(0, 1.1); m.at = [0, 1.1]; await Promise.all([m.enter(0), folk('bram', 1.25, 0.7).enter(200)]); snd('land'); if (!gone()) { m.hop(0.5); out(); } };
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => choose() }, { near: ROOM });
}

// ---------------------------------------------------------------- the road south
export async function road(next) {
  const gone = stale(), r = run(), P = await open('road', ROOM, 'road'); if (gone()) return;
  stage.put('milestone', 1.75, -0.35, { s: 0.95 }).enter(60); stage.put('cart', -2.9, -0.75, { s: 0.85 }).enter(140); stage.lamps([[-2, 1.1, -0.7]], 1); const list = [heroAt(-0.4, 0.9), folk('bram', -1.5, 0.5), folk('peddler', 2.55, 0.1)]; if (r.friends.includes('pockets')) list.push(folk('pockets', -2.35, 1.05)); await arrive(list, 110); if (gone()) return; stage.prepare('bridge');
  const meet = async () => { await cast.hero.walk(1.35, 0.6); if (!gone()) talk('peddler', ROOM, next); };
  if (r.done.includes('peddler')) { sheet(`${head(P)}${button('On to the bridge')}`, { on: next }, { near: ROOM }); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { closeSheet(); meet(); } }, { near: ROOM });
}

// ---------------------------------------------------------------- the night market: people to ask, flaps to lift, and three whistles
const STALL = { kettle2: ['kettle', -3.1, -0.3], captain: ['captain', -1.55, -1.2], contest: ['flitch', 0.05, -1.4], marlo2: ['marlo', 1.2, -0.95], queue: ['tallow', 3.15, -0.35], nib: ['nib', 2.35, 0.85], pockets2: ['pockets', -2.6, 1.05] };
const BY = { kettle2: [-2.05, 0.35], captain: [-0.75, -0.45], contest: [0.7, -0.6], marlo2: [0.45, -0.1], queue: [2.1, 0.15], nib: [1.35, 1.1], pockets2: [-1.55, 1.2] };
const FLAPS = { notice: ['notice', 'under', -2.5, -1.42, 1.62, 0.7], shutter: ['shutter', 'cat', 2.35, -1.42, 1.66, 0.85], barrel: ['cask', 'ember', 3.55, 1.25, 1.28, 0.83] };          // the flap, what's under it, where, how high it hangs, how big
export async function market(next) {
  const gone = stale(), r = run(), P = await open('market', WIDE, 'market'); if (gone()) return;
  stage.put('board', -2.5, -1.5, { s: 0.8 }).enter(40); stage.put('shopfront', 2.35, -1.5, { s: 0.85 }).enter(100); hang(FLAPS);
  const list = [heroAt(0.1, 1.15), folk('bram', -0.95, 0.85)]; for (const [id, [who, x, z]] of Object.entries(STALL)) if (who !== 'pockets') list.push(folk(who, x, z)); if (r.friends.includes('pockets')) list.push(folk('pockets', 1.05, 1.45)); else list.push(folk('pockets', ...STALL.pockets2.slice(1)));
  await arrive(list, 60); if (gone()) return; stage.light(30); stage.prepare('cell');
  if (r.flags.caught) { caught(next); return; } if (!r.done.some((id) => SPOTS[id]) && !r.lifts.length) sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => street(next) }, { near: WIDE }); else street(next);
}
function street(next) {
  const r = run(), list = spots(r), n = r.whistles; if (r.flags.caught) { caught(next); return; } wipe(); stage.clearDice(); cast.hero.walk(0.1, 1.15); hud(PAGES.market.chapter, PAGES.market.title);
  sheet(`<div class="lampline whistles">${Array.from({ length: WHISTLES }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ic('whistle')}</i>`).join('')}<span>${['Nobody’s noticed you yet. There are flaps to lift, too.', 'One whistle. Three, and they come for you.', 'Two whistles. The next one’s the last.'][n]}</span></div><div class="ways pair">${list.map((s) => `<button class="way" data-act="spot" data-id="${s.id}" ${s.been ? 'disabled' : ''}>${ic(s.been ? 'check-mark' : s.icon)}<span><b>${s.name}</b></span></button>`).join('')}</div><div class="row"><button class="btn go" data-act="up">${ic('round-star')} Go up to the hospital</button></div>`, { spot: ({ id }) => visit(id, next), up: () => asks(next) }, { near: WIDE }); lids(true, (id) => peel(id, () => street(next)));
}
// Flaps, with something behind each, and the little tabs that hang off them.
let flap = {};
export function hang(list) { flap = {}; for (const [id, [top, under, x, z, y, s]] of Object.entries(list)) { stage.put(under, x, z - 0.03, { y, s, hang: true }).enter(200); const f = flap[id] = stage.put(top, x, z + 0.02, { y, s, hinge: 'top' }); if (run().lifts.includes(id)) f.open(1, 0); else f.enter(220); } }
export function lids(on, lifted = () => {}) {
  const LIFTS = book(run()).LIFTS, o = $('#over'), left = Object.keys(LIFTS).filter((id) => !run().lifts.includes(id)); if (!on || !left.length) { o.hidden = true; o.innerHTML = ''; stage.onFrame = null; return; }
  Object.assign(globals, { lift: ({ id }) => lifted(id) }); o.hidden = false; o.innerHTML = left.map((id) => `<button class="lift" data-act="lift" data-id="${id}" aria-label="${LIFTS[id].title}"><b>LIFT</b></button>`).join('');
  stage.onFrame = () => { for (const e of o.querySelectorAll('.lift')) { const f = flap[e.dataset.id], v = f.home.clone(); v.y -= f.h * 0.86; const p = stage.toScreen(v), w = innerWidth - (stage.safe.right || 0); e.style.transform = `translate(${Math.round(Math.max(26, Math.min(w - 26, p.x)))}px,${Math.round(Math.max(80, p.y))}px) translate(-50%,-50%)`; } };
}
export async function peel(id, back) {
  if (now.busy) return; const r = run(), gone = stale(), L = lift(r, id); if (!L) return; save(); lids(false); closeSheet(); const f = flap[id], near = { x: Math.max(-1.6, Math.min(1.6, f.at[0] * 0.6)), half: 2.7, top: Math.max(3, f.home.y + 0.5), front: 3, back: -1.9 }; aim(near, 600); snd('flip'); await f.open(1, 620); if (gone()) return; stage.burst(f.home.clone(), 'paper', 6, { up: 1.6, out: 1.4, size: 0.14 }); if (L.item || L.ember) { audio.good(); stage.burst(f.home.clone(), 'spark', 12, { up: 2, out: 1.6 }); }
  sheet(`<h2>${L.title}</h2>${story(words(r, L.text))}${L.got ? kept(L.ember ? 'small-fire' : 'health-potion', `<b>${L.got}</b>`) : ''}${button('Leave it as you found it')}`, { on: back }, { near });
}
async function visit(id, next) {
  const gone = stale(), [who, x] = STALL[id], near = { x: Math.max(-1.5, Math.min(1.5, x * 0.55)), half: 2.75, top: 3.1, front: 3.2, back: -1.7 }; lids(false); closeSheet(); aim(near, 700); await cast.hero.walk(...BY[id]); if (gone()) return; cast[who]?.hop(0.25);
  talk(id, near, (e) => { if (e?.join === 'pockets') cast.pockets.walk(1.05, 1.45); setTimeout(() => { if (!gone()) street(next); }, 250); });
}
async function asks(next) { const gone = stale(); lids(false); closeSheet(); await cast.hero.walk(0.55, 0.1); if (gone()) return; sheet(`${story(PAGES.market.asks)}${button('Go quietly')}`, { on: () => quietly(next) }, { near: WIDE }); setTimeout(() => { if (!gone()) audio.whistle(); }, 900); }
function caught(next) { lids(false); audio.music(''); const g = [folk('captain', -4.6, 0.4, {}, 'guard1'), folk('captain', 4.7, 0.6, {}, 'guard2')]; audio.whistle(); g[0].walk(-0.75, 1); g[1].walk(1, 1.05); sheet(`${story(PAGES.market.caught)}${button('Go quietly')}`, { on: () => quietly(next) }, { near: WIDE }); }
async function quietly(next) { const gone = stale(); closeSheet(); snd('whoosh'); await cast.hero.walk(0, 2.4); if (!gone()) next(); }

// ---------------------------------------------------------------- a cellar with nine other heroes in it
export async function cell(next) {
  const gone = stale(), r = run(), P = await open('cell', ROOM, 'tavern'); if (gone()) return; const exit = stage.put('celldoor', -0.85, -1.25, { s: 0.85, hinge: 'left' }); exit.enter(40);
  const spot = { nine1: [-1.5, 0], nine2: [-2.35, 0.6], nine3: [-3.3, 0.05], nine7: [-2.45, -0.6], nine4: [1.1, -0.65], nine5: [1.85, -0.45], nine8: [2.75, -0.75], nine6: [3.2, 0.25], dog: [1.9, 0.9] }, list = [heroAt(0.1, 0.95), ...Object.entries(spot).map(([k, p]) => folk(k, ...p))]; await arrive(list, 90); if (gone()) return; stage.light(28); stage.prepare('ward');
  const off = async (e) => { if (r.said.escape?.cid === 'nib') { const n = folk('nib', 0.95, -0.6); n.enter(0); } snd('creak'); await exit.open(1, 700); if (gone()) return; if (e?.ok !== false) for (const k of [...Object.keys(spot), 'hero']) { cast[k].walk(0, -1); await wait(130); } else Object.keys(spot).forEach((k, i) => cast[k].walk(i % 2 ? 5 : -5, 1.6)); await wait(620); if (!gone()) next(); };
  if (r.done.includes('escape')) { next(); return; } talk('nine', ROOM, () => { if (!gone()) talk('escape', ROOM, off); }, head(P));
}

// ---------------------------------------------------------------- the ward
export async function ward(next) {
  const gone = stale(), r = run(), P = await open('ward', ROOM, 'title'), was = r.done.includes('tam'); if (gone()) return; const inBed = (id, x, z, warm) => { const b = stage.put('bed' + (warm ? ':warm' : ''), x + 0.35, z + 0.05, { s: 0.95 }); b.enter(80); const m = folk(id, x, z, warm ? { pale: false } : {}); m.base.visible = false; m.home.y += 0.5; return [b, m]; };
  stage.put('table', -3.35, 0.3, { s: 0.85 }).enter(60); let pot = stage.put('geranium' + (was ? ':warm' : ''), -3.35, 0.36, { s: 0.75, y: 0.88 }); pot.enter(140); const [bed, tam] = inBed('tam', -2, 0, was), list = [heroAt(0.35, 1), tam, inBed('bed1', 1.25, -0.95)[1], inBed('bed2', 2.7, -0.25)[1]]; await arrive(list, 100); if (gone()) return; stage.light(30);
  const meet = async () => { closeSheet(); await cast.hero.walk(-0.35, 0.5); if (!gone()) talk('tam', ROOM, bloom); };
  const bloom = async () => { stage.light(48); await wait(300); if (gone()) return; audio.heal(); for (const [c, n] of [['heart', 8], ['petal', 16], ['spark', 20]]) stage.burst(tam.chest(), c, n, { up: 3, out: 2.4, g: 2, life: 1300 }); tam.color(true); tam.puff(); await wait(500); if (gone()) return; bed.hide(); stage.put('bed:warm', ...bed.at, { s: 0.95 }); await wait(260); pot.hide(); pot = stage.put('geranium:warm', -3.35, 0.36, { s: 0.75, y: 0.88 }); stage.burst(pot.chest(), 'petal', 18, { up: 3, out: 2, g: 3, life: 1300 }); audio.grand(); tam.hop(0.5); await wait(500); if (gone()) return;
    const A = SCENES.tam.after; sheet(`${story(A.text)}${said('tam', A.say, '')}${button(A.go)}`, { on: look }, { near: ROOM }); };
  const look = async () => { closeSheet(); if (r.done.includes('dorrie')) { dark(); return; } audio.music(''); snd('shatter'); const m = folk('aldous', 4.6, 0.9); await m.walk(1.0, 0.75); if (gone()) return; cast.hero.shake(0.1);
    cast.dorrie = { hop: () => { m.dress(CAST.dorrie); snd('pop'); stage.burst(m.chest(), 'paper', 8, { up: 2, out: 1.6, size: 0.14 }); return m.hop(0.35); }, chest: () => m.chest() }; talk('dorrie', ROOM, () => dark()); };          // and off comes the chin
  const dark = async () => { const A = SCENES.dorrie.after; stage.mood('tomb', 1400); stage.light(34); for (let i = 0; i < 3; i++) setTimeout(() => { if (!gone()) { snd('whoosh'); stage.burst(cast[['bed2', 'bed1', 'tam'][i]].chest(), 'smoke', 6, { up: 1.8, out: 0.8, g: -1, life: 1100 }); } }, 300 + i * 420); await wait(1300); if (!gone()) sheet(`${story(A.text)}${button(A.go)}`, { on: next }, { near: ROOM }); };
  if (was) look(); else sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: meet }, { near: ROOM });
}

// ---------------------------------------------------------------- backstage: a rest, a few words, and something in the trunk
export async function wings(next) {
  const gone = stale(), r = run(), P = await open('wings', ROOM, 'feast'), old = words(r, (x) => x.then.hill)[0] === 'mercy'; if (gone()) return; r.team ||= 'bram';
  stage.put('mirror', -3.15, -0.85, { s: 0.85 }).enter(60); stage.put('trunk', 2.95, 0.55, { s: 0.8 }).enter(120); stage.put('rope', 0.35, -1.5, { s: 0.75 }).enter(160); stage.lamps([[-3.15, 1.8, -0.8]], 1); const list = [heroAt(0.1, 0.95), folk('dorrie', -2.2, -0.1), folk('bram', 1.5, -0.15)]; if (r.friends.includes('pockets')) list.push(folk('pockets', -0.95, -0.7)); if (old) list.push(folk('snuffer', 3.1, -1.05)); await arrive(list, 110); if (gone()) return; stage.light(26); stage.prepare('stage');
  const start = () => backstage(next, old); if (!r.done.some((id) => id.startsWith('talk')) && r.hero.learned.length < 2) sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); start(); } }, { near: ROOM }); else start();
}
function backstage(next, old) {
  const h = run().hero, again = () => backstage(next, old), pal = run().friends.includes('pockets');
  pause(next, { hint: 'You’ve had a proper sleep, on a painted cloud. Everything’s come back.', again, go: 'Go on stage', team: 'On stage with you and Dorrie', extra: [['trunk', 'knapsack', h.charm ? 'Your old cloak' : 'Look in the trunk', h.charm ? 'Change the color' : '']], acts: { trunk: () => trunk(again) },
    chats: [['talkDorrie', 'theater-curtains', 'Talk to Dorrie'], ['talkBram2', 'conversation', 'Talk to Bram'], ...(pal ? [['talkPockets2', 'swap-bag', 'Talk to Pockets']] : []), ...(old ? [['talkSnuffer', 'candle-holder', 'The coat on the end']] : [])] });
}
// A long rest: remember a move, talk to whoever's there, choose your six, and say who's coming with you.
export function pause(next, { hint, chats, again, go, team, extra = [], acts = {} }) {
  const r = run(), h = r.hero, done = (id) => r.done.includes(id), ready = h.learned.length >= r.chapter || !lessons(r).length, pal = r.friends.includes('pockets');
  const way = (act, icon, name, small = '', off = false, id = '') => `<button class="way" data-act="${act}" data-id="${id}" ${off ? 'disabled' : ''}>${ic(off ? 'check-mark' : icon)}<span><b>${name}</b>${small ? `<small>${small}</small>` : ''}</span></button>`, chat = (id, icon, name) => way('chat', icon, name, '', done(id), id);
  sheet(`<p class="hint top">${hint}</p><div class="ways pair">${way('learn', 'sparkles', ready ? `You remember ${MOVES[h.learned.at(-1)]?.name}` : 'Remember another old move', '', ready)}${extra.map((e) => way(...e)).join('')}${chats.map((c) => chat(...c)).join('')}${crowded(h) ? way('six', 'hand', 'Choose your six moves', 'You know more than you can use') : ''}${way('name', 'quill', h.weapon ? 'Rename your ' + CLASSES[h.cls].weapon : `Name your ${CLASSES[h.cls].weapon}`)}</div>${pal ? `<div class="set"><b>${team}</b><span class="seg">${['bram', 'pockets'].map((t) => `<button data-act="team" data-id="${t}" class="${r.team === t ? 'sel' : ''}">${t === 'bram' ? 'Bram' : 'Pockets'}</button>`).join('')}</span></div>` : ''}<div class="row"><button class="btn go" data-act="on" ${ready ? '' : 'disabled'}>${ready ? go : 'Remember something first'}</button></div>`,
    { learn: () => remember(next, again), ...acts, chat: ({ id }) => talk(id, ROOM, again), six: () => six(again), name: () => christen(next, again), team: ({ id }) => { r.team = id; save(); cast[id]?.hop(0.4); again(); }, on: next }, { near: ROOM, sound: '' });
}
function trunk(back) {
  const r = run(), h = r.hero, first = !h.charm; let pick = CLOAKS[h.look.cloak] ? h.look.cloak : 'red'; const put = () => cast.hero.dress(figure({ ...h, look: { ...h.look, cloak: pick } })), draw = (snap) => sheet(`<h2>${TRUNK.title}</h2>${story(first ? TRUNK.text : [TRUNK.again])}<div class="strip">${Object.keys(CLOAKS).filter((k) => CLOAKS[k]).map((k) => `<button class="th ${k === pick ? 'sel' : ''}" data-act="dye" data-id="${k}" aria-label="${k}">${img(figure({ ...h, look: { ...h.look, cloak: k } }))}</button>`).join('')}</div>${kept('shield', TRUNK.got)}${button('Put it on')}`, { dye: ({ id }) => { const x = $('#sheet .strip').scrollLeft; pick = id; put(); cast.hero.puff(); draw(true); $('#sheet .strip').scrollLeft = x; }, on: () => { cloaked(r, pick); save(); if (first) { audio.grand(); stage.burst(cast.hero.chest(), 'spark', 24, { up: 4, out: 3 }); } cast.hero.hop(0.5); back(); } }, { near: ROOM, sound: snap ? '' : 'flip' });
  put(); draw();
}
function six(back) {
  const r = run(), h = r.hero, draw = (snap) => { const on = readied(h).filter((id) => !roomy(id)); sheet(`<h2>Your six</h2><p class="story">There’s only room in your hands for ${READY} at a time. Tap to swap them about. <b>${on.length} of ${READY}</b> ready.</p><div class="ways pair">${known(h).filter((id) => !roomy(id)).map((id) => { const m = MOVES[id], is = on.includes(id); return `<button class="way ${is ? 'sel' : 'dim'}" data-act="flip" data-id="${id}" aria-pressed="${is}">${ic(is ? 'check-mark' : m.icon)}<span><b>${callName(h, id)}</b><small>${fillMove(h, m.short, id)}</small></span></button>`; }).join('')}</div>${button('That’ll do')}`, { flip: ({ id }) => { if (swapReady(h, id)) { save(); snd('place'); draw(true); } else { snd('no'); toast(on.includes(id) ? 'You’ll want at least one.' : 'You’re full. Put one down first.', 1800); } }, on: back }, { near: ROOM, sound: snap ? '' : 'slide' }); }; draw();
}

// ---------------------------------------------------------------- the end of the play: what you tell them, and everybody on the rope
const CROWD = [[-2.35, 0.35], [2.55, 0.4], [-1.45, 1.3], [-3.35, -0.35], [3.4, -0.4], [2.05, 1.45], [-2.65, 1.45], [3.25, 1.35], [-1.45, -0.85], [1.65, -0.9], [-2.6, -1.1], [2.75, -1.2]];
const HIGH = { '': 0.2, blaze: 2.5, glow: 1.3, one: 0.75 }, BRIGHT = { '': 0.12, blaze: 1.3, glow: 0.75, one: 0.35 };
const crown = (who) => { const add = (m, list) => m.dress([...list.filter((l) => !String(l).startsWith('head/')), 'head/crown_gold_1']); if (who !== 'hers') add(cast.hero, figure(run().hero)); if (who !== 'true') add(cast.dorrie, CAST.dorrie); };
async function company(tier) {
  const r = run(), ids = helpers(r).map((x) => x.id), has = (k) => ids.includes(k), who = ['bram', r.friends.includes('pockets') && 'pockets', has('ward') && 'tam', ...['peddler', 'kettle', 'captain', 'marlo', 'flitch', 'nib'].filter(has), has('nine') && 'nine1', has('nine') && 'dog', has('snuffer') && 'snuffer'].filter(Boolean).slice(0, CROWD.length);
  stage.rays = stage.put('bigSun', 0.1, -1.6, { s: 0.95, y: HIGH[tier] }); stage.rays.enter(0); stage.rays.bright(BRIGHT[tier]); const o = (k) => (k === 'tam' || tier === 'blaze' || tier === 'glow' ? { pale: false } : {}); await arrive([heroAt(-0.35, 0.95), folk('dorrie', 0.95, 0.9), ...who.map((k, i) => folk(k, ...CROWD[i], o(k)))], 60); if (r.stand) crown(r.stand); stage.light(tier === 'blaze' ? 0 : 36);
}
export async function bow(next) {
  const gone = stale(), r = run(); audio.music(''); if (r.big) { closeSheet(); clear(); hud(PAGES.bow.chapter, PAGES.bow.title); await turnTo(r.big.tier === 'blaze' ? 'sunrise' : 'stage', WIDE); if (gone()) return; await company(r.big.tier); if (!gone()) verdict(next); return; }
  const P = await open('bow', WIDE, ''); if (gone()) return; await company(''); if (gone()) return; stage.prepare('sunrise'); const roll = () => count(() => sunup(next)); if (r.stand) { roll(); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { cast.dorrie.hop(0.2); const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })); sheet(`${story(STANDS.text)}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); crown(id); snd('stamp'); (id === 'hers' ? cast.dorrie : cast.hero).hop(0.6); stage.burst((id === 'hers' ? cast.dorrie : cast.hero).chest(), 'spark', 22, { up: 4, out: 3 }); if (!await play(ev, {})) return; await wait(700); if (!gone()) roll(); } }, { near: WIDE }); } }, { near: WIDE });
}
async function sunup(next) {
  const gone = stale(), r = run(), t = r.big.tier, sun = stage.rays, all = Object.values(cast); closeSheet(); stage.clearDice(); snd('creak'); audio.tune([-9, -7, -5, -2, 0, 3], 0.16, { len: 0.5, vol: 0.1 }); await sun.raise(HIGH[t] - HIGH[''], t === 'one' ? 1500 : 1100); if (gone()) return; const at = sun.chest(); sun.bright(BRIGHT[t]);
  const color = () => ['peddler', 'nib'].forEach((k, i) => wait(300 + i * 260).then(() => { if (cast[k] && !gone()) { cast[k].color(true); stage.burst(cast[k].chest(), 'petal', 12, { up: 3, out: 2, g: 3, life: 1200 }); } }));
  if (t === 'blaze') { audio.music('ending'); audio.grand(); await stage.repaint('sunrise', at); sun.bright(1.3); color(); all.forEach((m, i) => wait(i * 60).then(() => m.hop(0.7, 340))); await wait(700); }
  else if (t === 'glow') { audio.music('ending'); audio.good(); stage.shake(0.2); stage.light(60); stage.burst(at, 'ember', 40, { up: 4, out: 5, life: 1400 }); color(); all.forEach((m, i) => wait(i * 60).then(() => m.hop(0.45))); await wait(1000); }
  else { audio.music('tavern'); snd('creak'); stage.burst(at, 'smoke', 14, { up: 2, out: 1.4, g: -1, life: 1300 }); await sun.swing(0.1, 900, 2); for (let i = 0; i < 5; i++) { if (gone()) return; snd('place'); cast.tam?.hop(0.3); await wait(300); } all.forEach((m, i) => wait(200 + i * 160).then(() => { if (!gone()) stage.burst(m.chest(), 'spark', 5, { up: 1.6, out: 0.8 }); })); await wait(600); }
  if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story([...t.text, ...words(r, TOLD[r.stand || 'true'][t.id])])}${button('Go on')}`, { on: () => rsvp(next) }, { near: WIDE, cls: 'end' }); }
async function rsvp(next) { const gone = stale(); closeSheet(); audio.music(''); const c = stage.put('invite', 0.25, 1.75, { s: 1.15 }), p = c.g.position, y = p.y; p.y = y + 7; await wait(500); if (gone()) return; snd('strike'); for (let i = 0; i < 8; i++) { p.y = y + 7 * (1 - (i + 1) / 8); await wait(16); } p.y = y; snd('stamp'); stage.shake(0.3); Object.values(cast).forEach((m, i) => wait(i * 40).then(() => m.hop?.(0.2))); await wait(500); if (gone()) return; sheet(`<h2>${HOOK.title}</h2>${story(words(run(), HOOK.text))}${button(`${ic('quill')} ${HOOK.go}`)}`, { on: next }, { near: WIDE, cls: 'end' }); }
export async function end2() {
  const gone = stale(), r = run(), t = r.big?.tier || 'glow'; if (!stage.rays || stage.rays.gone || stage.shut > 0.5 || !stage.cast.includes(stage.rays)) { closeSheet(); clear(); audio.music(t === 'one' ? 'tavern' : 'ending'); await turnTo(t === 'blaze' ? 'sunrise' : 'stage', WIDE); if (gone()) return; await company(t); if (gone()) return; } else audio.music(t === 'one' ? 'tavern' : 'ending');
  finale();
}
