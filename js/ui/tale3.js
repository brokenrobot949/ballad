// Chapter Three's pages that aren't fights: the carriage, the Evening Court, dinner, the door with a wheel in it, under the table, the roof, and the map.
// It borrows people, talking and dice from tale.js, and the flaps and the night's rest from tale2.js. The words are in data/chapter3.js and the rules in engine/story.js.
import { sheet, closeSheet, ic, img, esc, em, snd, aim } from './dom.js';
import { now, wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, tween, ease } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, spots, stand, helpers, wear, titles, entitle, spin, been, MINUTES, TRUTHS } from '../engine/story.js';
import { figure } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { PAGES, BOXES, SCENES, STANDS, BIG, TOLD, HOOK, WHEEL, LETTERS, LAST, REALMS, MAP } from '../../data/chapter3.js';
import { SKILLS } from '../../data/classes.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { hang, lids, peel, pause, kept } from './tale2.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets');

// ---------------------------------------------------------------- the carriage: moths, four boxes, and a question on the way down
export async function coach(next) {
  const gone = stale(), r = run(), P = await open('coach', ROOM, 'road'); if (gone()) return; const cab = stage.put('coach', 1.05, -1.05, { s: 1 }); cab.enter(60); stage.lamps([[-0.4, 1.4, -0.9], [2.6, 1.4, -0.9]], 2);
  const list = [heroAt(-0.75, 1), folk('coachman', 0.75, 0.35), folk('steed', 2.4, 0.1, { fly: 0.7 }), folk('steed', 3.1, -0.55, { fly: 1 }, 'steed2'), folk('bram', -2.05, 0.35), folk('dorrie', -2.95, -0.35)]; if (pal()) list.push(folk('pockets', -2.75, 1.2)); await arrive(list, 90); if (gone()) return; stage.light(30); stage.prepare('wood');
  const moths = () => [cast.steed, cast.steed2].forEach((m, i) => { m.hop(0.4 + i * 0.1); stage.burst(m.chest(), 'dust', 6, { up: 1.6, out: 1.6, g: 0 }); });
  const box = () => { audio.good(); ['boxDusk', 'boxCloud', 'boxRed'].forEach((id, i) => stage.put(id, -1.9 + i * 0.8, 1.75, { s: 0.62 }).enter(i * 90)); dress(''); };
  const dress = (sel) => { const h = r.hero, look = (id) => figure({ ...h, wear: id, plain: false }); sheet(`${story(P.dress)}<div class="ways pair boxes">${Object.entries(BOXES).map(([id, b]) => `<button class="way ${sel === id ? 'sel' : ''}" data-act="try" data-id="${id}" aria-pressed="${sel === id}">${img(look(id))}<span><b>${b.name}</b><small>${b.keen.map((k) => SKILLS[k][0]).join(', ')}</small></span></button>`).join('')}</div>${sel ? `<p class="hint">${em(BOXES[sel].text)} Advantage on ${b2(sel)} from now on.</p>` : ''}<div class="row"><button class="btn go" data-act="on" ${sel ? '' : 'disabled'}>${sel ? 'That’ll do nicely' : 'Try something on'}</button></div>`,
    { try: ({ id }) => { stage.redress(cast.hero, look(id)); snd('place'); dress(id); }, on: () => { wear(r, sel); r.flags.dressed = true; save(); cast.hero.dress(figure(r.hero)); cast.hero.hop(0.5); audio.good(); sheet(`${story(words(r, P.packed))}${button('Get in')}`, { on: ride }, { near: ROOM }); } }, { near: ROOM, sound: sel ? '' : 'slide' }); };
  const b2 = (id) => BOXES[id].keen.map((k) => SKILLS[k][0]).join(' and ');
  const ride = async () => { if (r.done.includes('ride')) { next(); return; } closeSheet(); snd('creak'); const all = ['bram', 'dorrie', 'pockets', 'coachman', 'hero'].filter((k) => cast[k]); for (const [i, k] of all.entries()) { cast[k].walk(1.05, -0.75).then(() => cast[k].hide()); await wait(150 + i * 10); } await wait(700); if (gone()) return; stage.light(0); snd('whoosh'); moths(); cab.raise(1.5, 1600); for (const m of [cast.steed, cast.steed2]) tween(1600, (k) => { m.home.y += 0.02 * (1 - k); }, ease.io); await wait(1300); if (gone()) return; Object.assign(cast.dorrie, { hop: () => cab.swing(0.03, 500, 1), chest: () => cab.chest() }); cast.hero.shake = () => cab.swing(0.04, 500, 2); talk('ride', ROOM, next); };
  if (r.flags.dressed) ride(); else if (r.done.includes('coachman')) box(); else sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: async () => { closeSheet(); moths(); await cast.hero.walk(-0.35, 0.8); if (!gone()) talk('coachman', ROOM, (e) => { if (e?.ok) moths(); if (!gone()) box(); }); } }, { near: ROOM });
}

// ---------------------------------------------------------------- the Evening Court: a name to be shouted, five talks before the gong, and three true things to spend
const STALL = { gardener: ['gardener', -3.3, 0.55], inky: ['inky', -1.3, -1.35], cook: ['cook', 1.2, -1.3], gallery: ['cutter', 2.35, -1.3], clock: ['clock', -2.35, -0.75], kettle3: ['kettle', 3.35, -0.35], pockets3: ['pockets', 2.15, 0.45], cloaks: ['snuffer', 3.4, 1.15] };
const BY = { gardener: [-2.2, 0.95], inky: [-0.25, -0.6], cook: [0.6, -0.5], gallery: [1.55, -0.6], clock: [-1.45, -0.1], kettle3: [2.3, 0.05], pockets3: [1.2, 0.8], cloaks: [2.4, 1.4] };
const FLAPS = { portrait: ['veil', 'portrait', 0.02, -1.85, 2.35, 0.66], cloche: ['dishTop', 'dishUnder', -3.05, 1.72, 1.2, 0.72], jar: ['stalkShut', 'stalkOpen', -3.3, -1.42, 1.5, 0.74] };
export async function court(next) {
  const gone = stale(), r = run(); if (!r.hero.title || !r.flags.in) {
    const P = await open('court', ROOM, 'court'); if (gone()) return; stage.prepare('hall'); const list = [heroAt(0.15, 1.2), folk('bram', 1.45, 0.75), folk('dorrie', -1.05, 0.7), folk('snail', -2.95, 0.15), folk('coachman', 2.95, 0.35)]; if (pal()) list.push(folk('pockets', 0.75, 1.75)); await arrive(list, 110); if (gone()) return;
    sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => indoors(next, true) }, { near: ROOM }); return;
  } indoors(next, false);
}
async function indoors(next, first) {
  const gone = stale(), r = run(), P = PAGES.court; audio.music('court'); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo('hall', WIDE); if (gone()) return;
  if (first) { const b = folk('latch', 0.15, -1), who = [heroAt(0.1, 1.35), b, folk('dorrie', -1.15, 1.1), folk('bram', 1.4, 1.15), folk('guest1', -2.9, -0.55), folk('guest4', 2.9, -0.5), folk('guest2', -2.45, 0.5), folk('guest3', 2.6, 0.6)]; if (pal()) who.push(folk('pockets', -2, 1.6)); await arrive(who, 80); if (gone()) return; stage.light(30);
    const called = () => { const quiet = () => ['guest1', 'guest2', 'guest3', 'guest4'].forEach((k, i) => wait(i * 90).then(() => cast[k]?.hop(0.18))); quiet(); audio.music(''); sheet(`${story(words(r, P.called))}${button(P.in)}`, { on: () => { r.flags.in = true; save(); indoors(next, false); } }, { near: WIDE }); b.hop(0.25); audio.bell(); stage.shake(0.25); };
    sheet(`${story(P.door)}<div class="ways">${titles(r).map((t) => `<button class="way" data-act="call" data-id="${t.id}">${ic('trumpet')}<span><b>${esc(t.name)}</b></span></button>`).join('')}</div>`, { call: ({ id }) => { entitle(r, id); save(); called(); } }, { near: WIDE }); return; }
  stage.put('lilies', -3.55, 0.2, { s: 0.6 }).enter(40); stage.put('sideboard', -3.05, 1.35, { s: 0.62 }).enter(60); stage.put('tallclock', -2.95, -1.05, { s: 0.7 }).enter(80); stage.put('relics', 3.4, 0.02, { s: 0.62 }).enter(100); if (spots(r).some((s) => s.id === 'cloaks')) stage.put('counter', 3.45, 1.5, { s: 0.58 }).enter(120); hang(FLAPS);
  const list = [heroAt(0.1, 1.2), folk('bram', -1.8, 1.6), folk('dorrie', 1.85, 1.65)]; for (const s of spots(r)) { const [who, x, z] = STALL[s.id]; if (who !== 'pockets' || !pal()) list.push(folk(who, x, z)); } if (pal()) list.push(folk('pockets', 2.15, 0.45)); await arrive(list, 60); if (gone()) return; stage.light(30); stage.prepare('dinner'); mingle(next);
}
const row = (n, of, icon) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ic(icon)}</i>`).join('');
function mingle(next) {
  const r = run(), P = PAGES.court, list = spots(r), left = r.minutes, told = r.told.length; wipe(); stage.clearDice(); cast.hero.walk(0.1, 1.2); cast.bram.walk(-1.8, 1.6); cast.dorrie.walk(1.85, 1.65); hud(P.chapter, P.title);
  if (left <= 0 || list.every((s) => s.been)) { lids(false); audio.bell(); stage.shake(0.2); sheet(`${story(['*Bong.* Four hundred people stop talking, and put down whatever they’ve got, and go in.', 'You’re swept along in the middle of it, with somebody’s elbow in your ear.'])}${button(`${ic('gong')} Go in to dinner`)}`, { on: next }, { near: WIDE }); return; }
  sheet(`<div class="lampline court"><b class="grp">${row(left, MINUTES, 'candle-light')}</b><b class="grp ink">${row(told, TRUTHS, 'quill')}</b></div><p class="hint top">${left > 1 ? `Time for ${['', '', 'two', 'three', 'four', 'five'][left]} more talks before the gong.` : 'Time for one more, before the gong.'} ${told ? (told < TRUTHS ? 'Somebody’s writing down what you say.' : 'They’ve got a whole page on you now.') : 'You can spend three true things. They always work, and they’re remembered.'}</p><div class="ways pair">${list.map((s) => `<button class="way" data-act="spot" data-id="${s.id}" ${s.been ? 'disabled' : ''}>${ic(s.been ? 'check-mark' : s.icon)}<span><b>${s.name}</b></span></button>`).join('')}</div><div class="row"><button class="btn quiet" data-act="in" style="flex:1">${ic('gong')} Go in early</button></div>`,
    { spot: ({ id }) => visit(id, next), in: next }, { near: WIDE }); lids(true, (id) => peel(id, () => mingle(next)));
}
async function visit(id, next) {
  const gone = stale(), [who, x] = STALL[id], near = { x: Math.max(-1.5, Math.min(1.5, x * 0.55)), half: 2.75, top: 3.1, front: 3.2, back: -1.9 }; lids(false); closeSheet(); aim(near, 700); const k = x < 0 ? 1 : -1; cast.bram.walk(k * 1.45, 1.95); cast.dorrie.walk(k * 2.35, 1.6); await cast.hero.walk(...BY[id]); if (gone()) return; cast[who]?.hop(0.25);
  talk(id, near, () => { snd('whoosh'); setTimeout(() => { if (!gone()) mingle(next); }, 250); });
}

// ---------------------------------------------------------------- dinner
const laid = () => { stage.put('seat:founder', -0.75, -1.35, { s: 0.8 }).enter(60); stage.put('seat:hero', 0.75, -1.35, { s: 0.8 }).enter(100); stage.put('longtable', 0.1, -0.35, { s: 1.05 }).enter(140); stage.put('gong', 3.55, -1.15, { s: 0.72 }).enter(200); };
export async function dinner(next) {
  const gone = stale(), r = run(), P = await open('dinner', ROOM, 'feast'); if (gone()) return; laid(); stage.put('perch', -1.85, -1.12, { s: 0.7 }).enter(160); stage.lamps([[-3.6, 2.5, -1.7], [3.6, 2.5, -1.7]], 2); const g = folk('gloam', -1.85, -1.05); g.home.y += 0.35;
  await arrive([g, folk('guest5', 2.05, -1.15), folk('guest1', 2.85, -0.9), folk('guest4', -2.95, -0.95), heroAt(0.45, 0.75), folk('dorrie', 1.65, 0.75), folk('bram', -1, 0.8), ...(pal() ? [folk('pockets', 2.6, 1.05)] : [])], 80); if (gone()) return; stage.light(28); stage.prepare('corridor');
  const away = () => { const A = SCENES.offer.after; cast.dorrie.hop(0.4); snd('stamp'); sheet(`${story(words(r, A.text))}${button(A.go)}`, { on: next }, { near: ROOM }); }, offer = () => { if (!gone()) talk('offer', ROOM, () => { if (!gone()) away(); }); };
  if (r.done.includes('offer')) away(); else if (r.done.includes('soup')) offer(); else sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => talk('soup', ROOM, offer) }, { near: ROOM });
}

// ---------------------------------------------------------------- the door with a wheel in it, and what's behind it
export async function study(next) {
  const gone = stale(), r = run(), near = { x: 0, half: 3, top: 3.9, front: 3.1, back: -2 }; if (r.flags.wheel) { desk(next); return; }
  const P = await open('study', near, '', 'corridor'); if (gone()) return; stage.put('doorframe', 0, -1.05, { s: 1.02 }).enter(60); const leaf = stage.put('wheeldoor', -1.36, -1, { s: 1, hinge: 'left' }); leaf.enter(60); const wheel = stage.put('wheel', 0, -0.93, { s: 0.75, y: 0.95 }); wheel.enter(200);
  await arrive([heroAt(-0.2, 1), folk('dorrie', 1.5, 0.75), folk('bram', -1.75, 0.65), ...(pal() ? [folk('pockets', 0.85, 1.45)] : [])], 110); if (gone()) return; stage.light(34); stage.prepare('study'); let turned = 0;
  const turn = (n) => { const a = turned, z = a + n; turned = z; snd('creak'); return tween(700, (k) => { const m = wheel.body, c = wheel.h / 2, q = a + (z - a) * k; m.rotation.z = q; m.position.set(Math.sin(q) * c, c - Math.cos(q) * c, 0); }, ease.io); };
  const board = (line = '') => { const bad = r.flags.tries || []; sheet(`${line || `<p class="story">What did they say on the mountain?</p>`}<div class="ways pair">${WHEEL.words.map(([id, w]) => `<button class="way" data-act="say" data-id="${id}" ${bad.includes(id) ? 'disabled' : ''}>${ic(bad.includes(id) ? 'cancel' : 'sun')}<span><b>${w}</b></span></button>`).join('')}</div>`, { say: ({ id }) => tryIt(id) }, { near }); };
  const tryIt = async (id) => { closeSheet(); const t = spin(r, id); save(); await cast.hero.walk(-0.2, 0.2); if (gone()) return; await turn(t === 'no' ? 0.9 : 6.5); if (gone()) return;
    if (t === 'no') { snd('stamp'); const n = r.flags.tries.length; audio.note(-14, { vol: 0.12, len: 0.8 }); stage.shake(0.12); board(`<p class="story">${em(WHEEL.no[id])}</p><p class="story">${em(WHEEL.tick[n])}</p>`); return; }
    if (t === 'late') { snd('stamp'); cast.dorrie.hop(0.7); } else { audio.grand(); cast.hero.hop(0.5); } wheel.leave(); await wait(240); snd('creak'); wheel.hide(); await leaf.open(1, 1000); if (gone()) return; stage.burst(leaf.chest(), 'dust', 14, { up: 1.6, out: 2, g: 0 });
    sheet(`${story(t === 'late' ? WHEEL.late : WHEEL.open)}${t === 'open' ? kept('round-star', '<b>You have Inspiration.</b> Roll any d20 again.') : ''}${button('Go in')}`, { on: () => desk(next) }, { near }); };
  if (r.flags.tries?.length) board(); else sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => board() }, { near });
}
async function desk(next) {
  const gone = stale(), r = run(), P = PAGES.study; audio.music('night'); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo('study', ROOM); if (gone()) return;
  stage.put('desk', -0.1, -0.85, { s: 0.95 }).enter(60); stage.put('shelves', 2.95, -1.25, { s: 0.8 }).enter(120); stage.lamps([[0.8, 1.5, -0.8]], 1); await arrive([heroAt(-0.35, 0.35), folk('dorrie', 1.35, 0.55), folk('bram', -1.9, 0.6), ...(pal() ? [folk('pockets', 2.35, 1.1)] : [])], 110); if (gone()) return; stage.light(30);
  const L = LETTERS.list, page = (i) => { if (i >= L.length) { r.flags.letters = true; save(); cast.dorrie.hop(0.15); audio.music(''); sheet(`${story(LETTERS.after)}${button(LETTERS.go)}`, { on: next }, { near: ROOM }); return; } cast.hero.hop(0.08); sheet(letter(...L[i], i < L.length - 1 ? 'Another' : 'Put them down'), { on: () => page(i + 1) }, { near: ROOM, sound: 'page' }); };
  if (r.flags.letters) page(L.length); else sheet(`<h2>${LETTERS.title}</h2>${story([LETTERS.text])}${button('Read them')}`, { on: () => page(0) }, { near: ROOM });
}
// Somebody's handwriting.
const letter = (label, text, go) => `<div class="letter"><small>${label}</small>${[text].flat().map((t) => `<p>${plain(t)}</p>`).join('')}<i class="burn"></i></div>${button(go)}`;
const plain = (t) => t.replace(/^\*|\*$/g, '').replace(/\*([^*]+)\*/g, '<b>$1</b>');          // the whole letter's in italics already, so what was plain stands out instead

// ---------------------------------------------------------------- under the table: a rest, a few words, and half a lemon pudding
export async function under(next) {
  const gone = stale(), r = run(), P = await open('under', ROOM, 'feast'); if (gone()) return; r.team ||= 'bram';
  const list = [heroAt(-0.1, 0.95), folk('dorrie', -1.75, 0.35), folk('bram', 1.7, 0.3), ...(pal() ? [folk('pockets', -2.85, 0.95)] : [])]; if (r.done.some((id) => id.startsWith('talk'))) list.push(folk('inky', 2.85, 1.05)); await arrive(list, 110); if (gone()) return; stage.light(24); stage.prepare('window');
  const rest = () => { const h = r.hero, again = () => rest(); if (!cast.inky && r.done.some((id) => id.startsWith('talk'))) { folk('inky', 2.85, 1.05).enter(0); snd('land'); }
    pause(next, { hint: 'You’ve had forty winks, on a very good carpet. Everything’s come back.', chats: [['talkDorrie3', 'theater-curtains', 'Talk to Dorrie'], ['talkBram3', 'conversation', 'Talk to Bram'], ...(pal() ? [['talkPockets3', 'swap-bag', 'Talk to Pockets']] : []), ...(cast.inky ? [['talkInky', 'shield', 'Talk to Inky']] : [])], again, go: 'Come out for pudding', team: 'Beside you and Dorrie',
      extra: h.wear && h.wear !== 'own' ? [['clothes', 'lab-coat', h.plain ? 'Put the good clothes back on' : 'Get into your own clothes', 'It’s only for looks']] : [], acts: { clothes: () => { h.plain = !h.plain; save(); stage.redress(cast.hero, figure(h)); again(); } } }); };
  if (!r.done.some((id) => id.startsWith('talk')) && r.hero.learned.length < 3) sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); rest(); } }, { near: ROOM }); else rest();
}

// ---------------------------------------------------------------- three hundred stairs, a promise, and the Big Roll
const CROWD = [[1.65, 0.15], [-2.25, 0.35], [2.6, 0.75], [-3.1, -0.3], [3.4, -0.2], [-1.35, 1.35], [1.55, 1.4], [-2.75, 1.3], [3.3, 1.5], [-3.6, 0.75], [2.35, -0.95], [-2.2, -0.95]], BIGGER = { latch: [-2.45, -0.8], cutter: [3.25, -1], snuffer: [-3.55, 0.1] };          // the tall ones go at the back
const flame = (tier) => { const at = [0, -0.7]; if (tier === 'spark') { const f = stage.put('spark', at[0], at[1] - 0.02, { y: 1.5, s: 0.6 }); f.bright(1.2); f.enter(0); stage.lamps([[at[0], 2.3, at[1]]], 1); return; } const f = stage.put('blaze', at[0], at[1] - 0.05, { y: 1.2, s: tier === 'four' ? 1.25 : 0.85 }); f.bright(1); f.enter(0); stage.lamps([[at[0], 2.6, at[1]]], 1); };
async function rooftop(tier) {
  const r = run(), ids = helpers(r).map((x) => x.id), has = (k) => ids.includes(k), who = ['gloam', 'inky', 'dorrie', 'bram', pal() && 'pockets', has('latch') && 'latch', has('gardener') && 'gardener', has('cook') && 'cook', has('clock') && 'clock', has('cutter') && 'cutter', has('kettle') && 'kettle', has('snuffer') && 'snuffer', 'guest2', 'guest3'].filter(Boolean).slice(0, 11);
  const taken = who.map((k) => BIGGER[k]).filter(Boolean), free = CROWD.filter(([x, z]) => !taken.some(([a, b]) => Math.hypot(x - a, z - b) < 0.85)); stage.basket = stage.put('basket', 0, -0.7, { s: 0.88 }); stage.basket.enter(0); await arrive([heroAt(0, 0.75), ...who.filter((k) => BIGGER[k]).map((k) => folk(k, ...BIGGER[k], k === 'latch' ? { size: 1.45 } : {})), ...who.filter((k) => !BIGGER[k]).map((k, i) => folk(k, ...free[i]))], 60); if (tier) flame(tier); stage.light(tier && tier !== 'spark' ? 16 : 36);
}
const lit = (tier) => (tier === 'four' || tier === 'two' ? 'fires' : 'tower');
export async function tower(next) {
  const gone = stale(), r = run(); if (r.big) { await open('tower', WIDE, r.big.tier === 'spark' ? 'night' : 'ending', lit(r.big.tier)); if (gone()) return; await rooftop(r.big.tier); if (!gone()) verdict(next); return; }
  if (!r.flags.last) { const P = await open('tower', ROOM, 'night', 'stairs'); if (gone()) return; await arrive([heroAt(-0.3, 0.7), folk('dorrie', 1.2, 1.25), folk('bram', -1.75, 1.2)], 110); if (gone()) return; stage.light(40); stage.prepare('tower');
    sheet(`${story(P.climb)}${button('Unfold it')}`, { on: () => { const T = LAST.text; sheet(`<div class="letter"><small>${LAST.title}</small>${T.slice(0, -1).map((t) => `<p>${plain(t)}</p>`).join('')}<i class="burn"></i></div>${story(T.slice(-1))}${button(LAST.go)}`, { on: () => { r.flags.last = true; save(); tower(next); } }, { near: ROOM, sound: 'page' }); } }, { near: ROOM }); return; }
  const P = await open('tower', WIDE, ''); if (gone()) return; await rooftop(''); if (gone()) return; stage.prepare('fires'); const roll = () => count(() => alight(next)); if (r.stand) { roll(); return; }
  const promise = () => { const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })); cast.inky.hop(0.35); sheet(`${story(STANDS.text)}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); snd('stamp'); cast.hero.hop(0.5); stage.burst(cast.hero.chest(), 'spark', 22, { up: 4, out: 3 }); if (!await play(ev, {})) return; await wait(700); if (!gone()) roll(); } }, { near: WIDE }); };
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: promise }, { near: WIDE });
}
async function alight(next) {
  const gone = stale(), r = run(), t = r.big.tier, at = stage.basket.chest().setY(2.6), all = Object.values(cast); closeSheet(); stage.clearDice(); snd('breath'); stage.burst(at, 'ember', 20, { up: 5, out: 3 }); await wait(500); if (gone()) return;
  if (t === 'spark') { audio.music('night'); flame(t); stage.burst(at, 'smoke', 16, { up: 2.4, out: 1.4, g: -1, life: 1500 }); snd('creak'); await wait(1300); audio.note(15, { vol: 0.08, len: 1.4 }); audio.note(15, { at: 0.5, vol: 0.05, len: 1.4 }); await wait(700); }
  else { audio.music('ending'); if (t === 'four') audio.grand(); else audio.good(); flame(t); await stage.repaint('fires', at, 'ember'); all.forEach((m, i) => wait(i * 60).then(() => m.hop(t === 'four' ? 0.7 : 0.4))); await wait(700); }
  if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story([...t.text, ...words(r, TOLD[r.stand || 'tell'][t.id])])}${button('Go on')}`, { on: () => knock(next) }, { near: WIDE, cls: 'end' }); }
async function knock(next) { const gone = stale(); closeSheet(); audio.music(''); await wait(400); for (const [len, gap] of [[1.5, 900], [1.5, 900], [0.35, 500]]) { if (gone()) return; audio.note(-9, { vol: 0.16, len }); stage.shake(0.06); stage.light(len > 1 ? 52 : 40); await wait(gap); } if (gone()) return; stage.light(34); stage.prepare('map'); sheet(`<h2>${HOOK.title}</h2>${story(words(run(), HOOK.text))}${button(`${ic('compass')} ${HOOK.go}`)}`, { on: next }, { near: WIDE, cls: 'end' }); }

// ---------------------------------------------------------------- the map. It stands up, and act2.js uses it again
export const CORNER = { shore: ['lighthouse', -3.05, 1.25, 0.72], steps: ['cathedral', 2.95, 1.3, 0.72], stair: ['stair', -2.95, -1, 0.78], crown: ['aldermark', 2.95, -1.05, 0.78] };
const fires = () => ({ four: 4, two: 2, spark: 1 }[(run().past?.[3] || run()).big?.tier] || 2);
export const burning = (id) => REALMS[id].lit <= fires() || been(run()).includes(id);          // somebody there has lit something, or you have
export async function unroll() { const list = Object.entries(CORNER).map(([id, [what, x, z, s]], i) => { const t = stage.put(what + (burning(id) ? ':lit' : ''), x, z, { s }); stage.corners[id] = t; if (burning(id)) t.bright(0.75); return t.enter(200 + i * 260).then(() => snd('pop')); }); await Promise.all(list); }
export async function map(next) {
  const gone = stale(), P = await open('map', WIDE, 'title'); if (gone()) return; stage.corners = {}; await unroll(); if (gone()) return; await arrive([heroAt(0, 0.35), folk('bram', -0.95, 0.75), folk('dorrie', 0.95, 0.8), ...(pal() ? [folk('pockets', 0.2, 1.4)] : [])], 90); if (gone()) return; const seen = new Set();
  const table = () => sheet(`${head(P)}<p class="hint top">${MAP.hint}</p><div class="ways pair">${Object.entries(REALMS).map(([id, R]) => `<button class="way ${seen.has(id) ? 'dim' : ''}" data-act="see" data-id="${id}">${ic(R.icon)}<span><b>${R.name}</b><small>${burning(id) ? 'There’s a fire there' : 'It’s dark'}</small></span></button>`).join('')}</div>${button('Step back from it', 'on', seen.size ? 'go' : 'quiet')}`, { see: ({ id }) => look(id), on: () => { sheet(`${story(MAP.out)}${button(`${ic('quill')} ${MAP.go}`)}`, { on: next }, { near: WIDE }); } }, { near: WIDE });
  const look = (id) => { const [, x, z] = CORNER[id], R = REALMS[id], t = stage.corners[id], near = { x: x * 0.62, half: 2.5, top: 3.4, front: Math.min(3.1, z + 1.7), back: z - 1 }; seen.add(id); t.swing(0.05, 700, 2); if (burning(id)) stage.burst(t.chest(), 'spark', 10, { up: 2.4, out: 1.4 }); snd('flip'); sheet(`<h2>${R.name}</h2>${story(R.text)}${burning(id) ? '' : '<p class="story i">There isn’t a fire there tonight. They might not have seen yours. They might have.</p>'}${button('Back to the map')}`, { on: table }, { near }); };
  table();
}
export async function end3() {
  const gone = stale(); if (!stage.corners || stage.id !== 'map' || stage.shut > 0.5 || !Object.values(stage.corners).every((t) => stage.cast.includes(t))) { closeSheet(); clear(); audio.music('ending'); await turnTo('map', WIDE); if (gone()) return; stage.corners = {}; await unroll(); if (gone()) return; await arrive([heroAt(0, 0.35), folk('bram', -0.95, 0.75), folk('dorrie', 0.95, 0.8), ...(pal() ? [folk('pockets', 0.2, 1.4)] : [])], 60); if (gone()) return; } else audio.music('ending');
  finale();
}
