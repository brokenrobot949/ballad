// The pages that aren't fights: talking to people, the inn, the camp, the Big Roll and the song. The rules are in engine/story.js.
import { $, sheet, closeSheet, ic, img, esc, em, plus, snd, aim, toast } from './dom.js';
import { now, read, wipe, play, second } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, tween, ease } from '../stage/anim.js';
import { audio } from '../audio.js';
import { data, save, seed, putAway, onTable, shelf as onShelf } from '../save.js';
import { words, spots, choices, pick, choose, learn, lessons, callIt, helpers, bigRoll, tier, tiers, levelUp, turnChapter, onward, replay, unsay, LAMPS as THREE } from '../engine/story.js';
import { figure } from '../engine/hero.js';
import { verses } from '../engine/verse.js';
import { PAGES, SCENES, CHAPTERS, NUMBER, book, bigOf } from '../../data/chapters.js';
import { PEOPLES, CAST, DRAWN } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { MOVES } from '../../data/moves.js';
import { ARMS } from '../../data/past.js';
import { fillMove, useName } from './card.js';
import { ways } from './fight.js';
import { turnTo, hud, dress, leave, openBook, go, LAMPS } from './book.js';
import { title } from './title.js';
import { keepsake } from './keep.js';
import { make } from './make.js';
import { shelf, noRoom } from './shelf.js';

const HOOK = CHAPTERS[1].HOOK;
export const WIDE = { x: 0, half: 4.15, top: 4.1, front: 3.2, back: -2.3 }, ROOM = { x: 0, half: 3.7, top: 3.4, front: 3.2, back: -2.2 };
const SIZE = { marlo: 1.12, posy: 0.74, kettle: 0.86, bram: 1.28, mayor: 1.02, pockets: 0.92, patron1: 0.95, folk1: 0.94, folk4: 0.82, tam: 0.7, nib: 0.78, dog: 0.62, nine2: 0.92, nine5: 0.95, tallow: 1.04, flitch: 0.98, dorrie: 1.1, aldous: 1.12, snuffer: 1.6, peddler: 0.98, captain: 1.08, coachman: 1.05, steed: 1.1, snail: 1.5, gardener: 0.9, inky: 0.72, cook: 1.06, cutter: 1.35, clock: 0.85, latch: 1.7, gloam: 1.15, guest3: 0.94, guest5: 0.96, ferry: 1.06, whelk: 0.8, crabBoat: 1.25, skipper: 0.92, nessa: 1.06, post: 0.98, wrecker: 1.06, old: 1.08, maud: 1.9, jory: 1.02, joryVest: 1.02, marrow: 1.06, dunnock: 1.2, goose: 1, ambrose: 0.95, twins: 0.72, twin2: 0.72, mason: 1.04, tally: 1.08, orrin: 1.06, plinth: 0.92, biscuit: 0.62, pane: 1.45, aldousClean: 2.1, snib: 0.82, cob: 0.94, nan: 0.98, purl: 0.88, mould: 0.95, tumble: 0.92, wat: 0.98, dot: 0.6, kob1: 0.82, kob2: 0.92, kob3: 0.88, yak: 1.35, harriet: 1.12, suit: 1.9, peebles: 1.04, boot: 0.96, ada: 1.06, lou: 1, batch: 1.08, chip: 0.92, lark: 1, finch: 1.04, pip: 0.66, pipHands: 0.66, perch: 0.88, hen: 0.5, penny: 1.1, tib: 0.76, tibDuck: 0.76, tibSmall: 0.66, enid: 0.6, justice: 2.1, interestSmall: 0.42, keeperHome: 1.1, keeperIn: 1.1, thaw: 1.7, then: 2.2, foothill: 1.9, ingle: 2, farmer: 1.04, mare: 2, coat: 2, woolmoth: 0.8, troll: 1.5 }, BASE = { thaw: '#c9d6ea', marlo: '#6b8a4a', posy: '#d9b65c', kettle: '#7d5bb0', bram: '#8a5a3a', mayor: '#6a4a86', pockets: '#5a7a4a', dorrie: '#a3312a', aldous: '#a3312a', captain: '#3f5a96', tallow: '#8a6a3a', flitch: '#6a4a5a', snuffer: '#22202c', nib: '#c9c6cf', peddler: '#c9c6cf', tam: '#c9c6cf', bed1: '#c9c6cf', bed2: '#c9c6cf', bed3: '#c9c6cf', coachman: '#3d3a5e', steed: '#8f86c0', snail: '#8f9ac0', gardener: '#5a7a5a', inky: '#6a5a9a', cook: '#c9b9a0', cutter: '#5a5a6a', clock: '#7a5a3a', latch: '#8a8a98', gloam: '#8f86a8', guest1: '#5a5688', guest2: '#6a4a78', guest3: '#4a6a8a', guest4: '#7a5a6a', guest5: '#5a5688', guest6: '#4a6a6a', ferry: '#3f7496', whelk: '#9a6a7a', crabBoat: '#7a4a34', skipper: '#b8902e', nessa: '#2f8a90', post: '#3a5490', wrecker: '#6a5a3a', old: '#6a8aa0', maud: '#4a3a5a', jory: '#c99a3a', joryVest: '#c99a3a', marrow: '#7a4a6a', dunnock: '#6a7a4a', goose: '#e8eef4', ambrose: '#7a5a92', twins: '#a83a34', twin2: '#3a5a98', mason: '#8a8078', tally: '#5a7a8a', orrin: '#c99a3a', plinth: '#8a6a4a', pane: '#3a4a7a', aldousClean: '#6d6a72', snib: '#6a9a5a', cob: '#3a3454', nan: '#a3423a', purl: '#6a9a5a', mould: '#3a4a9a', tumble: '#5a7ab0', wat: '#8a6a3a', dot: '#b89a8a', kob1: '#7a5a3a', kob2: '#8a4a3a', kob3: '#5a6a4a', yak: '#7a6a54', harriet: '#8a94a8', suit: '#3f7a45', peebles: '#4a5c96', boot: '#3f5088', ada: '#6a7a52', lou: '#2a2838', batch: '#c9b48a', chip: '#8a8078', lark: '#c87a9a', finch: '#4a7a6a', pip: '#c8503a', pipHands: '#c8503a', perch: '#8a9a5a', hen: '#c9a06a', penny: '#4a4658', tib: '#8a4a8a', tibDuck: '#8a4a8a', tibSmall: '#c9c6cf', enid: '#c9b48a', justice: '#b9b4ae', interestSmall: '#d8c9a0', keeperHome: '#b8902e', keeperIn: '#b8902e', farmer: '#b8574a', mare: '#2a2438', coat: '#8d8a94', woolmoth: '#a8a2b4', troll: '#5a7a5a' };
export let cast = {};                                        // who's on the page, by name
export const clear = () => { cast = {}; };
let back = null, then = null;                               // somebody's reading an old ballad: the run as it was then, and what to do once its last page is up
export const lookBack = (r, f = null) => { back = r; then = f; };
export const looking = () => !!back;
export const run = () => back || data.run;
export const story = (list) => list.map((t) => `<p class="story">${em(t)}</p>`).join('');
export const head = (P) => `${P.chapter ? `<p class="chapter">${P.chapter}</p>` : ''}${P.title ? `<h2>${P.title}</h2>` : ''}`;
const whole = (t) => (t.includes('<i>') ? t.replace(/^(<svg.*?<\/svg>)?(.*)$/s, (all, pic = '', words) => `${pic}<span>${words}</span>`) : t);          // so that a leaning word keeps its place in the line
export const button = (text, act = 'on', cls = 'go') => `<div class="row"><button class="btn ${cls}" data-act="${act}">${whole(text)}</button></div>`;
export const said = (who, t, how = DRAWN[who]) => (t ? `<div class="say">${img(CAST[who], '', how ? { [how]: true } : undefined)}<p>${em(t)}</p></div>` : '');
export const folk = (id, x, z, o = {}, as = id) => { const m = stage.add(CAST[id], x, z, { size: SIZE[id] || 1, color: BASE[id] || '#7a5a3a', [DRAWN[id] || 'plain']: true, ...o }); m.at = [x, z]; cast[as] = m; return m; };
export const heroAt = (x, z) => { const h = run().hero; return stage.hero = cast.hero = stage.add(figure(h), x, z, { size: 1.12 * PEOPLES[h.people].size, color: CLASSES[h.cls].color }); };
export const arrive = (list, gap = 90) => Promise.all(list.map((m, i) => m.enter(i * gap).then(() => snd('land'))));
export const stale = () => { const mine = now.turn; return () => mine !== now.turn; };
export function breather({ hp, embers } = {}) { const got = [hp ? `${hp} Hit Points` : '', embers ? `${embers} ${embers > 1 ? 'Embers' : 'Ember'}` : ''].filter(Boolean); if (got.length) toast(`${ic('hearts')} <b>You catch your breath.</b> You get back ${got.join(' and ')}.`, 3200); }

// ---------------------------------------------------------------- the cut page, and the way out of the tomb
export async function torn(next) {
  const gone = stale(); audio.music(''); closeSheet(); cast = {}; hud('', ''); await turnTo('torn', ROOM); if (gone()) return; stage.light(0); await wait(500); if (gone()) return;
  sheet(`${story(PAGES.torn.text)}<p class="center gap">A hundred years go by.</p>${button(PAGES.torn.go)}`, { on: next }, { near: ROOM });
}
export async function leaving(next) {
  const gone = stale(), P = PAGES.leaving; audio.music('road'); closeSheet(); hud(P.chapter, P.title); cast = {}; await turnTo('tomb', ROOM); if (gone()) return; const list = [heroAt(-0.4, 0.6)]; if (run().friends.includes('pockets')) list.push(folk('pockets', 1.1, 0.3)); await arrive(list); if (gone()) return;
  sheet(`${head(P)}${story(words(run(), P.text))}${button(P.go)}`, { on: next }, { near: ROOM });
}

// ---------------------------------------------------------------- the square: three lamps, three people
const PLACE = { posy: [1.35, -0.75], stall: [-3.1, -0.35], bram: [-1.85, -1.3], mayor: [2.75, -0.85], stocks: [2.1, 0.55] }, STAND = { posy: [0.15, 0.15], stall: [-1.95, 0.4], bram: [-0.75, -0.2], mayor: [1.5, 0.05], stocks: [0.75, 0.85] };
export async function square(next) {
  const gone = stale(), r = run(), P = PAGES.square; if (r.wait) { choose(r, 'keep'); save(); } audio.music('road'); closeSheet(); hud(P.chapter, P.title); cast = {}; await turnTo('square', WIDE); if (gone()) return;
  dress('morning', r.lamps); const list = [heroAt(-0.2, 1.05), folk('posy', ...PLACE.posy), folk('kettle', ...PLACE.stall), folk('mayor', ...PLACE.mayor)]; const ladder = stage.put('ladder', -1.85, -1.42, { s: 1.08 }); ladder.enter(200);
  const bram = folk('bram', ...PLACE.bram); if (!r.done.includes('bram')) { bram.resize(1.12); bram.home.y += 1.25; } list.push(bram); if (r.flags.beaten) { stage.put('stocks', PLACE.stocks[0], PLACE.stocks[1] + 0.12, { s: 0.62 }).enter(300); if (!r.friends.includes('pockets')) list.push(folk('pockets', ...PLACE.stocks)); } if (r.friends.includes('pockets')) list.push(folk('pockets', -1.15, 0.75));
  await arrive(list, 80); if (gone()) return; stage.prepare('tavern');
  if (!r.done.length) sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => hub(next) }, { near: WIDE }); else hub(next);
}
function hub(next) {
  const r = run(), list = spots(r), left = list.filter((s) => !s.been), out = r.lamps <= 0 || !left.length; cast.hero.walk(-0.2, 1.05); wipe(); stage.clearDice(); hud('Page Two', 'Restwell');
  if (out) { sheet(`${story(['The last lamp in the square goes out. Nobody says anything. There’s one lit window left in the whole of Restwell, and somebody’s singing in it.', 'You know the tune.'])}${button(`${ic('musical-notes')} Follow the singing`)}`, { on: next }, { near: WIDE }); return; }
  sheet(`<div class="lampline">${Array.from({ length: THREE }, (_, i) => `<i class="${i < r.lamps ? 'on' : ''}">${ic('old-lantern')}</i>`).join('')}<span>${['', 'One lamp still lit. Time for one more.', 'Two lamps still lit.', 'Three lamps still lit. Each one’s about as long as a conversation.'][r.lamps]}</span></div><div class="ways">${list.map((s) => `<button class="way" data-act="spot" data-id="${s.id}" ${s.been ? 'disabled' : ''}>${ic(s.been ? 'check-mark' : s.icon)}<span><b>${s.name}</b></span></button>`).join('')}</div><div class="row"><button class="btn quiet" data-act="inn" style="flex:1">${ic('musical-notes')} There’s singing from the inn. Go in</button></div>`, { spot: ({ id }) => visit(id, next), inn: next }, { near: WIDE });
}
async function visit(id, next) {
  const gone = stale(), who = SCENES[id].who, [x] = PLACE[id], cx = Math.max(-1.5, Math.min(1.5, x * 0.55)), near = { x: cx, half: 2.75, top: 3.1, front: 3.2, back: -1.7 }; closeSheet(); aim(near, 700); await cast.hero.walk(...STAND[id]); if (gone()) return; cast[who]?.hop(0.25);
  talk(id, near, (e) => { if (e?.relight) stage.lampOut(2, true); if (id === 'bram' && !run().friends.includes('bram')) cast.bram.home.y = cast.hero.home.y; if (e && !e.relight) { stage.lampOut(run().lamps); snd('whoosh'); } if (e?.join === 'pockets') cast.pockets?.walk(-1.15, 0.75); setTimeout(() => { if (!gone()) hub(next); }, e && !e.relight ? 700 : 300); });
}
// Somebody to talk to: what they say, what you might say, the roll, and what comes of it.
export function talk(id, near, done, top = '') {
  const r = run(), S = SCENES[id]; if (r.wait) { choose(r, 'keep'); save(); } if (r.done.includes(id)) { done(null); return; }
  sheet(top + `${story(words(r, S.text))}${said(S.who, words(r, S.say)[0])}${ways(choices(r, id))}${S.later ? button(S.later, 'later', 'quiet') : ''}`, { way: ({ id: c }) => settle(() => pick(r, id, c), near, S.as || S.who, done, choices(r, id).find((x) => x.id === c)?.name), later: () => { closeSheet(); done(null); } }, { near });          // later: some people are worth coming back to, when you've got what they want
}
const whistled = (r) => `<p class="kept blown">${ic('whistle')}<span><b>${['', 'That’s one whistle.', 'That’s two whistles.', 'That’s three.'][r.whistles]}</b> ${r.whistles > 2 ? 'And here they come.' : 'Three, and they come for you.'}</span></p>`;
export async function settle(f, near, who, done, doing = '') {
  if (now.busy) return; const r = run(), ev = f(); if (!ev.length) return; save(); wipe(); const wasRoll = ev.some((e) => e.t === 'roll'); if (wasRoll) sheet(`${doing ? `<p class="doing">${doing}</p>` : ''}${read()}`, {}, { near, sound: '' }); let told = null;
  if (!await play(ev, { told: async (e) => { told = e; if (e.whistle) audio.whistle(); if (e.ok) { if (wasRoll) audio.good(); cast[who]?.hop(0.35); if (e.help) stage.burst(cast[who] ? cast[who].chest() : stage.hero.chest(), 'spark', 12, { up: 3, out: 2 }); } else cast.hero.shake(0.08); await wait(240); } })) return;
  if (r.wait) { sheet(second(r.wait.roll), { pick: ({ k }) => settle(() => choose(r, k), near, who, done) }, { near, sound: '' }); return; } if (!told) return; const thanks = book(r).THANKS || {}, got = told.got && book(r).ITEMS[told.got];
  const a = told.text ? `<p class="story">${em(told.text)}</p>` : '', b = said(who, told.say); sheet(`${now.rolled ? read() : ''}${told.sayFirst ? b + a : a + b}${told.help ? `<p class="kept"><i class="d4">d4</i><span><b>${thanks[told.help] || ''}</b> One more die in your hand, when it counts.</span></p>` : ''}${got ? `<p class="kept">${ic(got.icon)}<span>You’ve got <b>${got.name}</b>.</span></p>` : ''}${told.whistle ? whistled(r) : ''}${button('Go on')}`, { on: () => { closeSheet(); stage.clearDice(); done(told); } }, { near, sound: '' });
}

// ---------------------------------------------------------------- the inn, where the book began
export async function inn(next) {
  const gone = stale(), r = run(), S = SCENES.inn, P = PAGES.inn; if (r.wait) { choose(r, 'keep'); save(); } audio.music('tavern'); closeSheet(); hud(P.chapter, P.title); cast = {}; const near = { x: 0, half: 3.7, top: 3.4, front: 3.2, back: -2.2 }; await turnTo('tavern', near); if (gone()) return;
  await arrive([folk('marlo', -1.9, 0.1), heroAt(0.2, 0.75), folk('patron1', 2.4, -0.7), folk('patron2', 3.2, 0)]); if (gone()) return; stage.light(26);
  const dark = async () => { const A = S.after; audio.music(''); snd('whoosh'); stage.mood('tomb', 700); stage.light(34); ['marlo', 'patron1', 'patron2'].forEach((k, i) => setTimeout(() => { if (!gone()) { stage.burst(cast[k].chest(), 'smoke', 6, { up: 1.8, out: 0.8, g: -1, life: 1100 }); cast[k].shake(0.1); } }, 200 + i * 160)); await wait(900); if (gone()) return; sheet(`${story(A.text)}<p class="story i">${A.say}</p>${button(`${ic('sprint')} ${A.go}`)}`, { on: next }, { near }); };
  if (r.done.includes('inn')) dark(); else talk('inn', near, dark);
}

// ---------------------------------------------------------------- the camp
export async function camp(next) {
  const gone = stale(), r = run(), P = PAGES.camp; if (!r.friends.includes('bram')) r.friends.unshift('bram'); save(); audio.music('road'); closeSheet(); hud(P.chapter, P.title); cast = {}; await turnTo('camp', ROOM); if (gone()) return;
  stage.put('tent', 2.35, -1.25, { s: 0.82 }).enter(60); const fire = stage.put('fire', 0.15, 0.1, { s: 0.8 }); fire.enter(160); fire.bright(1); stage.lamps([[0.15, 0.9, 0.25]], 1); const list = [heroAt(-1.5, 0.45), folk('bram', 1.75, 0.35)]; if (r.friends.includes('pockets')) list.push(folk('pockets', -0.5, -0.85)); await arrive(list, 120); if (gone()) return; stage.light(22); stage.prepare('hill');
  if (!r.done.includes('talkBram') && !r.hero.learned.length) sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); fireside(next); } }, { near: ROOM }); else fireside(next);
}
function fireside(next) {
  const r = run(), h = r.hero, done = (id) => r.done.includes(id), learned = h.learned[0], weapon = CLASSES[h.cls].weapon, way = (act, icon, name, small, off, id = '') => `<button class="way" data-act="${act}" data-id="${id}" ${off ? 'disabled' : ''}>${ic(off ? 'check-mark' : icon)}<span><b>${name}</b>${small ? `<small>${small}</small>` : ''}</span></button>`;
  sheet(`<p class="hint top">Everything you’ve got has come back. There’s time for all of this.</p><div class="ways">${way('learn', 'sparkles', learned ? `You remember ${MOVES[learned].name}` : 'Something’s coming back to you', learned ? '' : 'Remember an old move', !!learned)}${way('chat', 'conversation', 'Talk to Bram', '', done('talkBram'), 'talkBram')}${r.friends.includes('pockets') ? way('chat', 'camp-cooking-pot', 'Talk to Pockets', '', done('talkPockets'), 'talkPockets') : ''}${way('name', 'quill', h.weapon ? `Your ${weapon} is called ${esc(h.weapon)}` : `Give your ${weapon} a name`, h.weapon ? 'Change it' : 'All the famous ones have one', false)}</div><div class="row"><button class="btn go" data-act="on" ${learned ? '' : 'disabled'}>${learned ? 'Go on up the hill' : 'Remember something first'}</button></div>`,
    { learn: () => remember(next), chat: ({ id }) => talk(id, ROOM, () => fireside(next)), name: () => christen(next), on: next }, { near: ROOM });
}
export function remember(next, back = fireside) {
  const r = run(), h = r.hero; sheet(`<h2>What was it you used to do?</h2><p class="story">It’s on the tip of your fingers. Choose one.</p><div class="ways">${lessons(r).map((id) => { const m = MOVES[id]; return `<button class="way tall" data-act="take" data-id="${id}">${ic(m.icon)}<span><b>${m.name}</b><small>${useName[m.use]}${m.cost ? ` · ${m.cost} Ember${m.cost > 1 ? 's' : ''}` : ''}</small><em>${fillMove(h, m.text, id)}</em></span></button>`; }).join('')}</div>${button('Not yet', 'no', 'quiet')}`,
    { take: ({ id }) => { if (learn(r, id)) { save(); audio.grand(); stage.burst(cast.hero.chest(), 'spark', 26, { up: 4, out: 3 }); cast.hero.hop(0.6); toast(`${ic(MOVES[id].icon)} <b>${MOVES[id].name}.</b> It was there all along.`, 2800); } back(next); }, no: () => back(next) }, { near: ROOM });
}
export function christen(next, back = fireside) {
  const r = run(), w = CLASSES[r.hero.cls].weapon, keep = () => { const n = $('#arm'), v = n.value.replace(/\s+/g, ' ').trim(); if (!v) return; callIt(r, v); save(); n.blur(); snd('stamp'); back(next); };
  sheet(`<h2>What’s it called?</h2><p class="story">Every ${w} in every song has a name. Yours has been waiting a hundred years for one.</p><label class="namer"><span class="sr">Name</span><input id="arm" maxlength="22" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="A good name for a ${w}" value="${esc(r.hero.weapon)}"><button class="btn quiet" data-act="roll" aria-label="Suggest a name">${ic('rolling-dices')}</button></label><div class="row"><button class="btn quiet" data-act="no" aria-label="Back">${ic('return-arrow')}</button><button class="btn go" data-act="ok">That’s its name</button></div>`,
    { roll: () => { const n = $('#arm'); let x = n.value; while (x === n.value) x = ARMS[seed() % ARMS.length]; n.value = x; snd('die'); }, ok: keep, no: () => back(next) }, { near: ROOM, cls: 'make' }); $('#arm').onkeydown = (e) => { if (e.key === 'Enter') keep(); };
}

// ---------------------------------------------------------------- the great lamp, and everybody you helped
const CROWD = [[-2.4, 0.35], [2.3, 0.4], [-3.35, -0.35], [3.3, -0.4], [-1.45, 0.95], [1.5, 1], [-2.75, 1.15], [2.9, 1.2]];
async function gather(tierId) {          // the square, with everyone who came
  const r = run(), ids = helpers(r).map((h) => h.id), named = ['bram', 'posy', 'pockets', 'mayor'].filter((k) => k === 'bram' || ids.includes(k)); if (ids.includes('marlo')) named.push('marlo'); dress('night', tierId ? 3 : 0); const extra = ['folk2', 'folk3', 'folk1', 'folk5', 'folk4', 'folk6'].slice(0, ids.includes('town') ? 4 : 2), who = [...named, ...extra].slice(0, 8);
  const list = who.map((id, i) => folk(id, ...CROWD[i])); const hero = heroAt(0.15, 0.7), s = stage.statue; if (r.big && s) { hero.home.x = s.at[0] + 0.95; hero.home.z = s.at[1] + 0.55; hero.home.y += 2.1; } await arrive([hero, ...list], 70); if (r.big) stage.light(44);
}
const HELD = [[-2.05, 1.05, 1.3], [2.15, 1.05, 1.35]];          // candles in people's hands
const shine = (tierId, passed = 3) => { const b = stage.bowl; if (tierId === 'candle') { stage.lamps([[b.at[0], b.y + 0.9, b.at[1]], ...HELD], passed); return; } const f = stage.put('blaze', b.at[0], b.at[1] - 0.05, { y: b.y + 0.35, s: tierId === 'day' ? 1.15 : 0.8 }); f.bright(1); f.enter(0); };
export async function lampside(next) {
  const gone = stale(), r = run(), P = PAGES.lampside; if (r.wait) { choose(r, 'keep'); save(); } audio.music(''); closeSheet(); hud(P.chapter, P.title); cast = {}; await turnTo('square', WIDE); if (gone()) return; await gather(''); if (gone()) return; stage.prepare('dawn');
  if (r.big) { result(next, true); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: async () => { closeSheet(); await climb(); if (!gone()) count(() => result(next)); } }, { near: WIDE });
}
async function climb() { const m = cast.hero, s = stage.statue; await m.walk(s.at[0] + 0.95, s.at[1] + 0.55); snd('creak'); const y0 = m.home.y; await tween(700, (k) => { m.home.y = y0 + k * 2.1; }, ease.io); stage.light(44); }
// Everyone's dice, one at a time, and then all of them at once. Every chapter's Big Roll comes through here.
export function count(done) {
  const r = run(), list = helpers(r), B = bigOf(r), T = tiers(r); audio.music('title'); sheet(`<p class="chapter">The Big Roll</p><h2>${B.name}</h2><p class="story">${em(list.length ? B.intro : B.alone)}</p><p class="hint">One d20 for you${list.length ? `, and a d4 for each of ${list.length > 1 ? `the ${list.length}` : 'them'}` : ''}. <b>${T[0].from}</b> or more ${B.what}. <b>${T[1].from}</b> ${B.mid}. ${B.low}</p><ul class="hands">${list.map((x, i) => `<li style="--i:${i}"><i class="d4">d4</i><span>${em(x.line)}</span></li>`).join('')}</ul><div class="row"><button class="btn go huge" data-act="roll">${ic('sun')} ${list.length ? 'All together' : 'On your own, then'}</button></div>`, { roll: () => throwIt(() => bigRoll(r), done) }, { near: WIDE, cls: 'big' });
  list.forEach((x, i) => setTimeout(() => { if (now.busy || r.big) return; snd('place'); audio.note([3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29, 31, 34, 36][i % 15], { vol: 0.06, len: 0.6 }); cast[x.id]?.hop(0.3); }, 350 + i * 260));
}
async function throwIt(f, done) {
  if (now.busy) return; const r = run(), ev = f(); if (!ev.length) return; save(); wipe(); if (!$('#sheet .read')) sheet(read(), {}, { near: WIDE, sound: '' }); audio.music(''); if (!await play(ev, { big: () => {} })) return;
  if (r.wait) { const t = tier(r, r.wait.roll.total); sheet(`<p class="chapter">${t.name}</p>${second(r.wait.roll)}`, { pick: ({ k }) => throwIt(() => choose(r, k), done) }, { near: WIDE, sound: '' }); return; } await wait(300); done();
}
async function result(next, again) {
  const gone = stale(), r = run(), t = book(r).BIG.tiers.find((x) => x.id === r.big.tier), at = stage.bowl.chest(), all = Object.values(cast); closeSheet(); if (!again) { snd('breath'); stage.burst(at, 'ember', 20, { up: 5, out: 3 }); await wait(500); } if (gone()) return; stage.clearDice(); shine(t.id, again ? 3 : 1);
  if (t.id === 'day') { audio.music('ending'); if (!again) audio.grand(); stage.lamps(LAMPS.map(([x, z]) => [x, 2.32, z]), 3); await stage.repaint('dawn', at); all.forEach((m, i) => wait(i * 60).then(() => m.hop(0.7, 340))); }
  else if (t.id === 'lamp') { audio.music('ending'); if (!again) audio.good(); stage.lamps(LAMPS.map(([x, z]) => [x, 2.32, z]), 3); stage.shake(0.2); stage.burst(at, 'spark', 40, { up: 5, out: 6, life: 1400 }); all.forEach((m, i) => wait(i * 60).then(() => m.hop(0.45))); await wait(900); }
  else { audio.music('tavern'); stage.burst(at, 'spark', 8, { up: 2, out: 1 }); await wait(500); all.forEach((m, i) => wait(400 + i * 260).then(() => { if (!gone()) { stage.burst(m.chest(), 'spark', 6, { up: 1.6, out: 0.8 }); audio.note([3, 7, 10, 12, 15, 19, 22, 24, 27][i % 9] - 12, { vol: 0.05 }); if (i === 2 || i === all.length - 1) stage.lampOut(i === 2 ? 2 : 1, true); } })); await wait(900); } if (gone()) return;
  sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text)}${button('Go on')}`, { on: () => hook(next) }, { near: WIDE, cls: 'end' });
}
async function hook(next) {
  const gone = stale(); closeSheet(); const m = folk('rider', 5.2, 1.9, { color: '#a3312a' }); m.hop(0.4); snd('land'); await m.walk(0.05, 1.75); if (gone()) return; m.hop(0.6); Object.values(cast).forEach((x, i) => { if (x !== m && x !== cast.hero) wait(500 + i * 70).then(() => x.hop(0.18)); });
  sheet(`<h2>${HOOK.title}</h2>${story(words(run(), HOOK.text))}${button(`${ic('quill')} ${HOOK.go}`)}`, { on: next }, { near: WIDE, cls: 'end' });
}

// ---------------------------------------------------------------- the song so far, and who you are now
export async function end() {
  const gone = stale(), r = run(); if (!stage.bowl || stage.shut > 0.5 || !stage.cast.includes(stage.bowl)) { closeSheet(); cast = {}; const day = r.big?.tier === 'day'; audio.music(r.big?.tier === 'candle' ? 'tavern' : 'ending'); await turnTo(day ? 'dawn' : 'square', WIDE); if (gone()) return; await gather(r.big?.tier || 'lamp'); if (gone()) return; shine(r.big?.tier || 'lamp'); }
  finale();
}
export function finale() { if (back) { then(); return; } const r = run(); hud(`Chapter ${NUMBER[r.chapter]}`, onward(r) || r.chapter < 10 ? 'The end, for now' : 'The End'); if (!r.sung) { r.sung = true; data.played++; save(); } song(); }
function song() {
  const r = run(), v = verses(r), more = r.hero.level <= Math.min(9, r.chapter); let n = 0; [0, 1, 2, 3].forEach((i) => setTimeout(() => snd('pen'), i * 380));
  sheet(`<p class="chapter">The Ballad of ${esc(run().hero.name)}</p><div class="ballad">${v.map((s) => `<p>${s.map((l) => `<span style="animation-delay:${(0.1 + n++ * 0.24).toFixed(2)}s">${esc(l)}</span>`).join('')}</p>`).join('')}</div>${more ? button(`${ic('round-star')} And after that?`) : button('Go on')}`, { on: () => (more ? grow() : last()) }, { cls: 'end song', sound: 'page', near: WIDE });
}
function grow() {
  const u = levelUp(run()); save(); audio.grand(); if (stage.hero) { stage.burst(stage.hero.chest(), 'spark', 30, { up: 5, out: 3 }); stage.hero.hop(0.8); } const row = (n, a, b) => `<div><span>${n}</span><i>${a}</i><em aria-label="to">→</em><b>${b}</b></div>`;
  sheet(`<p class="chapter">Level ${run().hero.level}</p><h2>A bit more of you comes back</h2><div class="grow">${row('Hit Points', u.from.hp, u.to.hp)}${row(u.ability, plus(u.was), plus(u.now))}${row('Embers', u.from.embers, u.to.embers)}</div>${run().hero.level === 3 ? `<p class="kept">${ic('rolling-dices')}<span><b>Your everyday attacks hit harder.</b> They roll one more die from now on.</span></p>` : ''}<p class="story">${book(run()).GROW}</p>${button('Go on')}`, { on: last }, { near: WIDE, cls: 'end' });
}
// The very last page. There are four of them, so there's a way back to the pencil.
function curtain() {
  const r = run(), C = book(r).CURTAIN, E = book(r).ENDINGS, seen = Object.keys(E).filter((id) => (data.ends || []).includes(id));
  sheet(`<h2>The End</h2><p class="story">${em(seen.length > 3 ? C.all : C.found(seen.length))}</p><div class="four">${Object.entries(E).map(([id, e]) => `<span class="${seen.includes(id) ? 'on' : ''}">${ic(seen.includes(id) ? e.icon : 'open-book')}<b>${seen.includes(id) ? e.name : '?'}</b></span>`).join('')}</div><div class="stack"><button class="btn" data-act="keep">${ic('scroll-unfurled')} Keep your ballad as a picture</button><button class="btn quiet" data-act="pencil">${ic('pencil')} <span>${C.back}<small>${C.small}</small></span></button><button class="btn quiet" data-act="song">${ic('musical-notes')} Hear it again</button><div class="row"><button class="btn quiet" data-act="again">${ic('open-book')} Play Chapter Ten again</button><button class="btn quiet" data-act="new">${ic('quill')} ${C.fresh}</button></div><button class="btn quiet" data-act="home">${ic('book-cover')} Close the book</button></div>`,
    { song, keep: () => keepsake(r), pencil: () => { unsay(r); data.battle = null; save(); go('then10'); }, again: () => { data.run = replay(r); data.battle = null; go(data.run.at); }, new: another, home: () => leave().then(() => { if (!landed) { title(); return; } const id = landed; landed = ''; shelf(id); }) }, { near: WIDE, cls: 'end' });
}
let landed = '';          // it's only just gone up on the shelf, and nobody's seen it there yet
export const goesUp = () => { const had = onShelf().some((b) => b.done && onTable(b)); if (putAway(Date.now()) && !had) landed = data.hero.book; };
const another = async (sure) => { if (sure !== true && !putAway()) { noRoom(() => another(true)); return; } await leave(); data.draft = null; data.step = 0; data.battle = null; save(); make(); };
function last() {
  if (book(run()).CURTAIN) { curtain(); return; } const r = run(), n = r.chapter, on = onward(r), as = `is saved, just as ${{ she: 'she is', he: 'he is' }[r.hero.pro] || 'they are'}`, again = () => { if (n === 1) { openBook({ fresh: true }); return; } data.run = replay(r); data.battle = null; go(data.run.at); };
  sheet(`<h2>The end of Chapter ${NUMBER[n]}</h2><p class="story">${on ? `${esc(r.hero.name)} ${as}. There’s another page.` : `That’s as far as the book goes for now. ${esc(r.hero.name)} ${as}, for the next part.`}</p><div class="stack">${on ? `<button class="btn" data-act="next">${ic('open-book')} On to Chapter ${NUMBER[n + 1]}</button>` : ''}<button class="btn ${on ? 'quiet' : ''}" data-act="song">${ic('musical-notes')} Hear it again</button><button class="btn quiet" data-act="keep">${ic('scroll-unfurled')} Keep your ballad as a picture</button><div class="row"><button class="btn quiet" data-act="again">${ic('open-book')} Play Chapter ${NUMBER[n]} again</button><button class="btn quiet" data-act="new">${ic('quill')} Another hero</button></div><button class="btn quiet" data-act="home">${ic('book-cover')} Close the book</button></div>`,
    { song, again, keep: () => keepsake(r), next: () => { data.run = turnChapter(r); data.battle = null; go(data.run.at); }, new: another, home: () => leave().then(title) }, { near: WIDE, cls: 'end' });
}
