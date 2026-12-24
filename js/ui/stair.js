// The Dragon's Stair, the pages that aren't fights: a notice, a town with its windows open, a cave full of lost property, a very large eye, and somebody who can't get to sleep.
// It borrows people, talking and dice from tale.js, and the night's rest from tale2.js. The words are in data/stair.js and the rules in engine/story.js.
import { sheet, closeSheet, ic, em, snd, aim } from './dom.js';
import { wipe, play } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait } from '../stage/anim.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, stand, helpers, gifts, carry, setOff, treasure, left } from '../engine/story.js';
import { sheetOf } from '../engine/hero.js';
import { keepsVow } from '../engine/battle.js';
import { PAGES, SPOTS, ITEMS, TOWN, TREASURE, GIFT, REST, YEARS, TRUTH, STANDS, BIG, TOLD, HOOK } from '../../data/stair.js';
import { ways } from './fight.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, talk, count, finale, WIDE, ROOM } from './tale.js';
import { pause, kept } from './tale2.js';

const open = async (id, near, tune, page = id) => { const P = PAGES[id]; audio.music(tune); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo(page, near); return P; };
const pal = () => run().friends.includes('pockets'), TOP = { ...WIDE, top: 5 };          // TOP: far enough back for the whole of her
const things = (list) => list.map(([id, x, z, o], i) => { const t = stage.put(id, x, z, o); t.enter(50 + i * 60); return t; });

// ---------------------------------------------------------------- a gate, a notice, and a small person in a large hat
export async function notice(next) {
  const gone = stale(), r = run(), P = await open('notice', WIDE, 'road'); if (gone()) return; things([['bignotice', 0.25, -1.45, { s: 0.86 }], ['gate', -2.85, -1.2, { s: 0.88 }]]);
  await arrive([heroAt(-0.75, 0.75), folk('bram', -1.95, 0.95), folk('dorrie', -1.35, 1.75), ...(pal() ? [folk('pockets', -0.15, 1.75)] : []), folk('cob', 1.3, 0.05)], 100); if (gone()) return; stage.light(28); stage.prepare('underfoot');
  const roar = async () => { closeSheet(); audio.music(''); const s = folk('suit', 2.75, -0.75); s.hide(); snd('thunder'); stage.shake(0.35); stage.burst(s.chest(), 'smoke', 22, { up: 3, out: 3, g: -0.6 }); await s.rise(900); if (gone()) return; cast.cob.walk(1.05, 0.75); cast.bram.hop(0.4); sheet(`${story(P.after)}${button(P.on)}`, { on: next }, { near: WIDE }); };
  const near = { x: 0.3, half: 2.7, top: 3.3, front: 3.2, back: -2 };
  if (r.done.includes('cob')) { roar(); return; }
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: async () => { closeSheet(); await cast.hero.walk(0.1, 0.55); if (!gone()) talk('cob', near, () => { if (!gone()) roar(); }); } }, { near: WIDE });
}

// ---------------------------------------------------------------- Underfoot: six people, who've all got something that they swear by. You can ask everybody, but you can't carry everything
const SET = {          // who they are and where, what's round them, and where you stand to talk
  quilt: { who: ['purl', -2.3, -0.75], with: [['blanket', -3.15, -1.35, { s: 0.62 }]], by: [-1.25, 0] },
  gravel: { who: ['mould', -0.35, -0.95], up: 0.42, with: [['lecture', -0.35, -0.92, { s: 0.6 }], ['audience', 0.85, -1.5, { s: 0.52 }]], by: [0.45, 0.1] },
  flock: { who: ['wat', 3.35, -0.35], with: [['wallsheep', 2.85, -1.4, { s: 0.62 }]], by: [2.2, 0.3] },
  churn: { who: ['nan', -2.45, 0.75], with: [['yak', -3.35, 0.35]], by: [-1.35, 1.05] },
  lullaby: { who: ['tumble', 1.75, -0.35], with: [['pump', 2.35, -0.75, { s: 0.55 }]], by: [0.85, 0.35] },
  flat: { who: ['dot', 2.85, 0.95], with: [], by: [1.8, 1.15] },
};
export async function town(next) {
  const gone = stale(), r = run(), P = await open('town', WIDE, 'market', 'underfoot'); if (gone()) return; const list = [heroAt(0.1, 1.15), folk('snib', 0.85, 1.75)];
  for (const id in SET) { const s = SET[id]; for (const w of s.with) { if (w[0] === 'yak') list.push(folk(...w)); else things([w]); } const m = folk(...s.who); if (s.up) m.home.y += s.up; list.push(m); if (r.said?.[id]?.cid === 'light') m.glow('#ffd98a', 0.5); }
  list.push(folk('bram', -1.25, 2.25), folk('dorrie', -2.45, 2.35), ...(pal() ? [folk('pockets', 2.15, 2.35)] : [])); await arrive(list, 60); if (gone()) return; stage.light(22); stage.prepare('pass');
  const track = () => { const left = r.embers ?? sheetOf(r.hero).embers, load = r.load || []; return `<div class="lampline climb load"><span class="grp" aria-label="Carrying ${load.length} of ${TOWN.most}">${Array.from({ length: TOWN.most }, (_, i) => (load[i] ? `<i class="on" title="${ITEMS[load[i]].name}">${ic(ITEMS[load[i]].icon)}</i>` : '<i class="gap"></i>')).join('')}</span><span class="grp ember" aria-label="${left} Embers">${left > 5 ? `<i class="on">${ic('small-fire')}</i><b>${left}</b>` : Array.from({ length: Math.max(left, 3) }, (_, i) => `<i class="${i < left ? 'on' : ''}">${ic('small-fire')}</i>`).join('')}</span></div>`; };
  const square = () => {
    if (gone()) return; cast.hero.walk(0.1, 1.15); wipe(); stage.clearDice(); const all = Object.keys(SPOTS).every((id) => r.done.includes(id)), some = r.done.some((id) => SPOTS[id]);
    sheet(`${track()}${some ? '' : `<p class="hint">${TOWN.hint}</p>`}<div class="ways pair six">${Object.entries(SPOTS).map(([id, s]) => { const been = r.done.includes(id), got = gifts(r).includes(id); return `<button class="way" data-act="spot" data-id="${id}" ${been ? 'disabled' : ''}>${ic(got ? ITEMS[id].icon : been ? 'check-mark' : s.icon)}<span><b>${got ? ITEMS[id].name : s.name}</b>${been ? `<small>${(r.load || []).includes(id) ? 'You’ve got it' : TOWN.been}</small>` : ''}</span></button>`; }).join('')}</div><div class="row">${gifts(r).length > TOWN.most ? `<button class="btn quiet" data-act="swap">${TOWN.swap}</button>` : ''}<button class="btn ${all ? 'go' : 'quiet'}" data-act="on">${TOWN.go}</button></div>`, { spot: ({ id }) => visit(id), swap, on: off }, { near: WIDE });
  };
  const visit = async (id) => { const s = SET[id], who = SPOTS[id].who, x = s.who[1], near = { x: Math.max(-1.7, Math.min(1.7, x * 0.78)), half: 2.5, top: 3.1, front: 3.2, back: -1.9 }; closeSheet(); aim(near, 700); await cast.hero.walk(...s.by); if (gone()) return; cast[who]?.hop(0.25);
    talk(id, near, (e) => { if (gone()) return; if (e?.ok) { if (r.said[id]?.cid === 'light') { cast[who]?.glow('#ffd98a', 0.5); snd('breath'); } if (id === 'churn') cast.yak?.hop(0.2); if (gifts(r).length > TOWN.most) { swap(true); return; } } square(); }); };
  const swap = (fresh) => { const L = r.load || [], full = L.length >= TOWN.most; sheet(`<h2>${TOWN.title}</h2>${fresh === true ? story(TOWN.ask) : ''}<div class="ways boxes">${gifts(r).map((id) => { const on = L.includes(id); return `<button class="way tall ${on ? 'sel' : ''}" data-act="pack" data-id="${id}" aria-pressed="${on}" ${full && !on ? 'disabled' : ''}>${ic(ITEMS[id].icon)}<span><b>${ITEMS[id].name}</b><small>${ITEMS[id].does}</small></span></button>`; }).join('')}</div><p class="hint">${full ? 'That’s three. Tap one to put it down.' : `You’ve room for ${TOWN.most - L.length === 1 ? 'one more' : `${TOWN.most - L.length} more`}.`}</p><div class="row"><button class="btn go" data-act="on" ${L.length ? '' : 'disabled'}>${TOWN.done}</button></div>`, { pack: ({ id }) => { if (carry(r, id)) { save(); snd('place'); } swap(fresh); }, on: square }, { near: WIDE, sound: '' }); };
  const off = () => { const had = (r.load || []).length, say = words(r, TOWN.got); if (!r.flags.off) { setOff(r); save(); } cast.snib.hop(0.3); sheet(`${story(say)}${had ? '' : kept(ITEMS.pillow.icon, `<b>${ITEMS.pillow.name}.</b> ${ITEMS.pillow.does}`)}${button(`${ic('stairs')} Up we go`)}`, { on: async () => { closeSheet(); await Promise.all([cast.hero.walk(0.5, 3), cast.snib.walk(1.4, 3)]); if (!gone()) next(); } }, { near: WIDE }); };
  if (r.flags.off) off(); else if (r.done.some((id) => SPOTS[id])) square(); else sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { audio.note(-24, { vol: 0.16, len: 2.4 }); stage.shake(0.12); square(); } }, { near: WIDE });
}

// ---------------------------------------------------------------- what everybody's dropped, in a hundred years of running away
export async function hoard(next) {
  const gone = stale(), r = run(), P = await open('hoard', ROOM, 'tavern'); if (gone()) return; r.team ||= 'bram';
  const [, , shelf] = things([['helms', -2.85, -1.35, { s: 0.8 }], ['leftboots', 2.75, -1.35, { s: 0.72 }], ['mitten', 0.35, -1.25, { s: 1.02 }]]); await arrive([heroAt(-0.75, 0.6), folk('snib', 1.55, 0.35), folk('harriet', -1.95, 0.45), folk('dorrie', 2.05, 1.45), folk('bram', 2.75, 0.35), ...(pal() ? [folk('pockets', -1.35, 1.2)] : [])], 110); if (gone()) return; stage.light(20); stage.prepare('top');
  const step = () => { if (gone()) return; if (r.hero.hoard) rest(); else gift(); };
  const gift = (sel) => { shelf.bright(0.4); if (sel === undefined) { cast.hero.walk(-0.8, 0.05); sheet(`<h2>${GIFT.title}</h2>${story(GIFT.text)}${button(GIFT.go)}`, { on: () => gift('') }, { near: ROOM, sound: 'slide' }); return; }
    sheet(`${sel ? '' : story([GIFT.ask])}<div class="ways boxes">${Object.entries(TREASURE).map(([id, k]) => `<button class="way tall ${sel === id ? 'sel' : ''}" data-act="try" data-id="${id}" aria-pressed="${sel === id}">${ic(k.icon)}<span><b>${k.name}</b><small>${k.does}</small>${sel === id ? `<em>${em(k.text)}</em>` : ''}</span></button>`).join('')}</div><div class="row"><button class="btn go" data-act="on" ${sel ? '' : 'disabled'}>${sel ? 'I’ll have this one' : 'Read the labels'}</button></div>`,
      { try: ({ id }) => { snd('coins'); stage.burst(shelf.chest(), 'spark', 5, { up: 2, out: 1 }); gift(id); }, on: () => { if (!treasure(r, sel)) return; save(); audio.good(); stage.fly('star', shelf.chest(), cast.hero.chest(), { arc: 1, size: 0.7, ms: 600 }).then(() => { stage.burst(cast.hero.chest(), 'spark', 14, { up: 3, out: 2 }); cast.hero.hop(0.4); }); sheet(`${kept(TREASURE[sel].icon, `<b>${TREASURE[sel].name}.</b> ${TREASURE[sel].does}`)}${story([GIFT.again])}${button('Have a sleep')}`, { on: () => { audio.heal(); stage.burst(cast.hero.chest(), 'heart', 8, { up: 2.4, out: 1.4, g: 1 }); step(); } }, { near: ROOM }); } }, { near: ROOM, sound: '' }); };
  const rest = () => pause(rattle, { hint: REST.hint, again: rest, go: REST.go, team: 'Up there with you and Snib', chats: [['talkSnib', 'dragon-head', 'Talk to Snib'], ['talkHarriet', 'visored-helm', 'Talk to Dame Harriet'], ['talkDorrie6', 'theater-curtains', 'Talk to Dorrie'], ['talkBram6', 'conversation', 'Talk to Bram'], ...(pal() ? [['talkPockets6', 'swap-bag', 'Talk to Pockets']] : [])] });
  const rattle = () => { audio.music(''); snd('stamp'); stage.shake(0.5); audio.note(-28, { vol: 0.22, len: 3 }); audio.note(-21, { vol: 0.12, len: 3, at: 0.4 }); for (let i = 0; i < 4; i++) wait(i * 170).then(() => { if (!gone()) { snd('coins'); stage.burst(cast.hero.home.clone().setX((i - 1.5) * 1.6).setY(3.2), 'spark', 8, { up: 0.4, out: 1, g: 5, size: 0.24, life: 1200 }); } }); Object.entries(cast).forEach(([k, m]) => { if (k !== 'hero') { m.shake(0.05, 500); m.hop(0.15); } }); sheet(`${story(REST.rattle)}${button('“Me?”')}`, { on: next }, { near: ROOM }); };
  if (r.hero.hoard) rest(); else sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => { closeSheet(); step(); } }, { near: ROOM });
}

// ---------------------------------------------------------------- what she's been looking at, for a hundred years
const LOOK = { x: 0, half: 2.35, top: 4.5, front: 0.9, back: -1.9 };
export async function eye(next) {
  const gone = stale(), r = run(), f = r.flags, P = await open('eye', TOP, ''); if (gone()) return; const L = YEARS.list; let her = stage.put('bigdragon:soft', 0.15, -1.75, { s: 1.06 }), pupil = null; her.enter(40);
  await arrive([heroAt(-0.4, 0.7), folk('snib', 0.6, 0.85), folk('harriet', -1.75, 0.55), folk('bram', 1.85, 0.7), folk('dorrie', -2.85, 0.9), ...(pal() ? [folk('pockets', 2.95, 0.95)] : [])], 90); if (gone()) return; stage.light(30); stage.prepare('sound');
  const years = words(r, L);
  const show = (i) => { const old = pupil; pupil = stage.put(`bigeye:${i}`, 0, -1.1, { s: 0.98 }); if (old) { old.hide(); pupil.swing(0.16, 520, 1); } else pupil.enter(0); };
  const closer = async () => { closeSheet(); audio.music(''); snd('slide'); Object.entries(cast).forEach(([k, m]) => { const [x] = m.at; m.walk(k === 'hero' ? -0.2 : Math.sign(x) * (2.6 + Math.abs(x) * 0.35), k === 'hero' ? 1.15 : 0.9); }); await her.leave(); her.hide(); if (gone()) return; show(f.turned || 0); wheel(f.turned || 0, true); };
  const wheel = (i, first) => { f.turned = i; const last = i === years.length - 1, y = years[i]; sheet(`<p class="chapter">${y.when}</p>${story([y.text])}${first && !i ? `<p class="hint">${YEARS.hint}</p>` : ''}<div class="row spin"><button class="btn quiet" data-act="fore" ${i ? '' : 'disabled'}>${YEARS.on}</button>${last ? `<button class="btn go" data-act="look">${YEARS.look}</button>` : `<button class="btn go" data-act="deep">${YEARS.back}</button>`}</div>`, { fore: () => turn(i - 1), deep: () => turn(i + 1), look: () => { save(); truth(0); } }, { near: LOOK, sound: '' }); };
  const turn = (i) => { snd('slide'); audio.note([12, 7, 3, 0, -5][i], { vol: 0.07, len: 0.9 }); show(i); wheel(i); save(); };
  const back = async () => { pupil?.hide(); pupil = null; her = stage.put('bigdragon:soft', 0.15, -1.75, { s: 1.06 }); her.enter(0); const egg = stage.put('egg', 2.05, -0.35, { s: 0.62 }); egg.enter(160); cast.bram.walk(3.2, 0.9); await wait(320); if (gone()) return; for (let k = 0; k < 3; k++) { audio.note(19, { vol: 0.12, len: 0.12 }); egg.swing(0.06, 260, 1); await wait(k ? 260 : 700); if (gone()) return; } };
  const truth = (i) => { const T = words(r, TRUTH.list); if (!i) { show(5); audio.note(-5, { vol: 0.08, len: 2 }); } if (i === 1) { cast.hero.glow('#ffd98a', 0.6); stage.light(46); for (let k = 0; k < 4; k++) wait(k * 520).then(() => { if (!gone()) { audio.note(k % 2 ? -22 : -26, { vol: 0.2, len: 0.35 }); pupil?.swing(0.012, 200, 1); } }); } if (i === 2) back(); if (i === 3) { cast.hero.glow(''); stage.light(30); audio.music('tavern'); }
    sheet(`${i ? '' : `<h2>${TRUTH.title}</h2>`}${story(T[i])}${button(TRUTH.go[i])}`, { on: () => { if (i < T.length - 1) truth(i + 1); else { f.truth = true; save(); next(); } } }, { near: i < 2 ? LOOK : TOP }); };
  if (f.turned) { closer(); return; }
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: () => { snd('thunder'); stage.shake(0.25); her.swing(0.02, 900, 4); for (const k in cast) cast[k].hop(0.14); sheet(`<h2>${YEARS.title}</h2>${story(YEARS.ask)}${button(YEARS.go)}`, { on: closer }, { near: TOP }); } }, { near: TOP });
}

// ---------------------------------------------------------------- the top of the mountain, with everybody on it, trying to be quiet
const CROWD = [[-2.35, 0.7], [-3.3, 1.15], [2.75, 2.2], [-3.5, 0.1], [3.6, 0.95], [-0.95, 2.15], [0.1, 2.35], [-2.75, -0.4]], COMES = { nan: 'nan', purl: 'purl', mould: 'mould', tumble: 'tumble', wat: 'wat', dot: 'dot', cob: 'cob', jory: 'joryVest' };          // who comes up to help, by what they're called in the list of dice
const LIDS = { sound: 'shut', winks: 'shut', oneeye: 'half' };
async function nest(tier) {
  const r = run(), ids = helpers(r).map((x) => x.id), list = [heroAt(-0.35, 0.6), folk('snib', 0.5, 1.15), folk('bram', -1.4, 1.2), folk('dorrie', 1.15, 2.25)]; stage.her = stage.put(`bigdragon:${LIDS[tier] || 'soft'}`, -0.35, -1.75, { s: 1.06 }); stage.her.enter(30); cast.ingle = { hop: () => stage.her.swing(0.012, 500, 1) }; if (pal()) list.push(folk('pockets', -2.3, 1.85));
  stage.egg = stage.put(tier && r.stand === 'mine' ? 'egg:lamp' : 'egg', 1.7, 0.6, { s: 0.8 }); stage.egg.enter(120); if (tier && r.stand === 'mine') stage.egg.bright(0.5); list.push(folk('harriet', 2.75, -0.3)); Object.keys(COMES).filter((k) => ids.includes(k)).forEach((k, i) => { const [x, z] = CROWD[i]; list.push(folk(COMES[k], x, z, {}, k)); });
  if (ids.includes('gerald')) { const g = stage.put('gerald', -3.1, -1.15, { s: 0.42 }); g.enter(180); cast.gerald = { hop: () => g.swing(0.05, 900, 2) }; } await arrive(list, 55); stage.light(tier === 'sound' ? 16 : tier ? 24 : 34);
}
export async function bed(next) {
  const gone = stale(), r = run(); if (r.big) { await open('bed', TOP, 'ending', r.big.tier); if (gone()) return; await nest(r.big.tier); if (!gone()) verdict(next); return; }
  const P = await open('bed', TOP, 'night'); if (gone()) return; await nest(''); if (gone()) return; stage.prepare('sound'); const roll = () => count(() => lull(next)); if (r.stand) { roll(); return; }
  const promise = () => { const list = STANDS.choices.map((c) => ({ ...c, vow: keepsVow(r.hero, c.tags) })), near = { x: 0.9, half: 2.8, top: 3.7, front: 3.2, back: -2 }; cast.snib.hop(0.2); stage.egg.swing(0.05, 300, 1); sheet(`${story(words(r, STANDS.text))}${ways(list)}`, { way: async ({ id }) => { const ev = stand(r, id); if (!ev.length) return; save(); closeSheet(); audio.good(); await cast.hero.walk(0.55, 0.35); if (gone()) return; if (id === 'mine') { stage.fly('holy', cast.hero.chest(), stage.egg.chest(), { arc: 0.8, size: 0.8, ms: 520 }).then(() => { if (gone()) return; const e = stage.egg; stage.egg = stage.put('egg:lamp', ...e.at, { s: 0.8 }); e.hide(); stage.egg.bright(0.5); stage.burst(stage.egg.chest(), 'spark', 16, { up: 2, out: 2, g: 0.4, life: 1400 }); }); } else if (id === 'slayer') { cast.harriet.hop(0.5); snd('strike'); } else for (const k in cast) cast[k].hop?.(0.35); if (!await play(ev, {})) return; await wait(800); if (!gone()) roll(); } }, { near }); };
  sheet(`${head(P)}${story(P.text)}${button(P.go)}`, { on: () => { for (const k in cast) if (k !== 'ingle') cast[k].hop?.(0.1); promise(); } }, { near: TOP });
}
// Everybody at once, as quietly as they can.
async function lull(next) {
  const gone = stale(), r = run(), t = r.big.tier, all = Object.entries(cast).filter(([k, m]) => k !== 'hero' && m.chest).map(([, m]) => m); closeSheet(); stage.clearDice(); audio.music(''); audio.tune([7, 5, 3, 0, 3, 5, 3, 0], 0.32, { len: 0.8, vol: 0.07 }); for (const [i, m] of all.entries()) wait(i * 110).then(() => { if (!gone()) { stage.burst(m.chest(), i % 2 ? 'note' : 'zzz', 2, { up: 1.6, out: 0.5, g: 0, life: 1500, size: 0.36 }); m.hop?.(0.08); } }); stage.light(18); await wait(2100); if (gone()) return;
  const lids = (how) => { const o = stage.her; stage.her = stage.put(`bigdragon:${how}`, ...o.at, { s: 1.06 }); o.hide(); }; lids('half'); audio.note(-12, { vol: 0.08, len: 1.2 }); await wait(800); if (gone()) return;
  if (t !== 'oneeye') { lids('shut'); audio.note(-17, { vol: 0.08, len: 1.6 }); await wait(1100); if (gone()) return; }
  if (t === 'sound') { for (let i = 0; i < 2; i++) { audio.note(-29, { vol: 0.24, len: 1.5, type: 'sawtooth' }); snd('thunder'); stage.shake(0.6); stage.her.swing(0.018, 900, 2); for (const x of [-2.5, 0, 2.5]) stage.burst(stage.her.home.clone().setX(x).setY(1), 'white', 16, { up: 3, out: 6, size: 0.3, life: 1300 }); if (!i) { stage.repaint(t, stage.her.chest(), 'spark'); all.forEach((m) => m.shake?.(0.05, 500)); } await wait(1000); if (gone()) return; } audio.music('ending'); audio.grand(); all.forEach((m, i) => wait(i * 50).then(() => m.hop?.(0.35))); }
  else { await stage.repaint(t, stage.her.chest(), 'spark'); if (gone()) return; if (t === 'winks') { await wait(500); lids('soft'); snd('pop'); audio.note(12, { vol: 0.08 }); await wait(1000); if (gone()) return; lids('shut'); audio.good(); } audio.music('ending'); all.forEach((m, i) => wait(i * 50).then(() => m.hop?.(0.2))); }
  stage.light(t === 'sound' ? 16 : 24); await wait(900); if (!gone()) verdict(next);
}
function verdict(next) { const r = run(), t = BIG.tiers.find((x) => x.id === r.big.tier); sheet(`<p class="chapter">You rolled ${r.big.total}</p><h2>${t.name}</h2>${story(t.text)}${button('Go on')}`, { on: () => { cast.hero.walk(0.5, 0.35); sheet(`${story(words(r, TOLD[r.stand || 'turns'][t.id]))}${button('Go on')}`, { on: () => view(next) }, { near: { x: 1.2, half: 2.7, top: 3.6, front: 3.2, back: -2 }, cls: 'end' }); } }, { near: TOP, cls: 'end' }); }
function view(next) { const r = run(); snd('slide'); sheet(`<h2>${HOOK.title}</h2>${story(words(r, HOOK.text))}${button(`${ic('compass')} ${left(run()).length ? HOOK.go : 'Go on'}`)}`, { on: next }, { near: WIDE, cls: 'end' }); }
export async function endStair() {
  const gone = stale(), t = run().big?.tier || 'winks'; audio.music('ending'); if (stage.id !== t || stage.shut > 0.5 || !cast.harriet || !stage.cast.includes(cast.harriet)) { closeSheet(); clear(); await turnTo(t, TOP); if (gone()) return; await nest(t); if (gone()) return; } finale();
}
