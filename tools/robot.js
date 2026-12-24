// A robot player for testing the real game in a browser. The game never loads this. In the browser's console:
//   T = await import('/tools/robot.js')
//   T.at('square', { cls: 'wizard' })          open the book at any page, with any hero
//   T.at('market', { cls: 'rogue' }, (run) => { run.friends.push('pockets'); })          a page from Chapter Two starts with a hero who has finished Chapter One
//   T.at('court', { cls: 'bard' }, null)       and one from Chapter Three with a hero who has finished Chapter Two
//   T.at('quay', { cls: 'monk' }, null)        and the Last Shore with one who has finished Chapter Three
//   T.at('foot', { cls: 'monk', after: 'shore' }, null)     A Thousand Steps, for somebody who's been to the Last Shore first (leave out after to go there first)
//   T.at('notice', { cls: 'monk', after: 'shore' }, null)     the Dragon's Stair, the same way (after can be 'both', for somebody who's been to the other two)
//   T.at('citygate', { cls: 'monk', after: 'three' }, null)     Aldermark, last of all (or after: any one of them, or 'both')
//   T.at('lastday', { cls: 'monk' }, null)     Chapter Eight, for somebody who's been to all four
//   T.at('harness', { cls: 'monk' }, null)     Chapter Nine, for somebody who's finished Eight
//   T.at('duck10', { cls: 'monk' }, null)      and Chapter Ten, for somebody who's finished Nine (end: 'dawn', 'sun', 'share' or 'night' picks the ending)
//   T.fast(6); T.play('end')                   click through by itself until that page, choosing at random
//   T.report()                                 which pages it saw, anything that went wrong, and any button too small to tap
// Page names are the ones in js/ui/book.js. It writes over the save on this computer, so don't use it where you're playing for real.
import { data, save } from '../js/save.js';
import { blank } from '../js/engine/hero.js';
import { newRun, turnChapter, embark, callThem, keepIt, climbOn, answer, carry, setOff, treasure, pocket, robe, plead, borrow, forge, takeBoon } from '../js/engine/story.js';
import { pathsFor } from '../data/paths.js';
import { CLASSES } from '../data/classes.js';
import { VERSES as SUNG } from '../data/chapter2.js';
import { SPOTS as PACKS } from '../data/stair.js';
import { SPOTS as SWAPS } from '../data/crown.js';
import { TABLE } from '../data/chapter8.js';
import { SCENES } from '../data/chapter10.js';
import { FIGHTS } from '../data/fights.js';
import { openBook } from '../js/ui/book.js';
import { stage } from '../js/stage/stage.js';
import { clock } from '../js/stage/anim.js';
import { now } from '../js/ui/rolls.js';
export { data, stage, now, clock };
export const seen = [], wrong = [], small = new Set(), wide = new Set();
addEventListener('error', (e) => wrong.push(`${e.message} ${(e.error?.stack || '').slice(0, 300)}`)); addEventListener('unhandledrejection', (e) => wrong.push(String(e.reason?.stack || e.reason).slice(0, 400)));
const BED = Object.fromEntries(Object.entries(SUNG.ward).filter(([k]) => k !== 'end'));
const ready = async () => { while (!stage.cam || document.querySelector('#loading')) await new Promise((r) => setTimeout(r, 100)); };
const TWO = ['door', 'road', 'bridge', 'market', 'cell', 'ward', 'hounds', 'wings', 'stage', 'bow'], THREE = ['coach', 'wood', 'court', 'dinner', 'study', 'butler', 'under', 'window', 'tower', 'map'], SEA = ['quay', 'crab', 'flats', 'knock', 'keeper', 'hearth', 'maud', 'lamp'], HILL = ['foot', 'bones', 'climb', 'glass', 'crypt', 'face', 'vigil'], PEAK = ['notice', 'suit', 'town', 'slayer', 'hoard', 'ingle', 'eye', 'bed'], CITY = ['citygate', 'arm', 'street', 'trial', 'justice', 'landing', 'interest', 'longglass', 'windows'], NIGHT = ['lastday', 'coat', 'doorstep', 'places', 'business', 'wool', 'spare', 'mare', 'idea', 'hoist'], LAMPS = ['harness', 'feet', 'black9', 'hut', 'doubts', 'stove', 'echoes', 'wind', 'warm9', 'relay'], THEN = ['duck10', 'corner', 'sit10', 'dots10', 'box', 'feast10', 'theend', 'then10', 'go10', 'after10', 'bed10'], ACT2 = ['choose', ...SEA, ...HILL, ...PEAK, ...CITY, ...NIGHT, ...LAMPS, ...THEN];
export async function at(page, o = {}, more = () => {}) {
  const then = o.then || (() => {}); o = { ...o }; delete o.then; more ||= () => {}; await ready(); stop(); const hero = { ...blank(7), people: 'elf', cls: 'fighter', past: 'baker', vow: 'small', name: 'Wren Ashdown', pro: 'they', ...o }, one = newRun(hero, 42 + Math.floor(Math.random() * 1e6)), four = ACT2.includes(page), three = four || THREE.includes(page), two = three || TWO.includes(page); let run = one;
  if (two) { Object.assign(one, { at: 'end', friends: ['bram'], help: ['posy', 'bram'], big: { tier: 'day', total: 31 }, done: ['inn'], tale: { tomb: { approach: 'claim', end: 'beat', props: [] }, lamps: { approach: 'shine', end: 'beat', props: ['lamp'] }, hill: { approach: 'ask', end: 'mercy', props: [] } } }); one.big.dice = 4; one.hero.level = 2; one.hero.learned = [CLASSES[hero.cls].learn[0]]; more(one); run = turnChapter(one); if (page !== 'door') run.hero.path = o.path || pathsFor(hero.cls)[0].id; if (three) { const c = CLASSES[hero.cls]; Object.assign(run, { at: 'end', friends: [...new Set([...run.friends, 'dorrie'])], help: [...run.help, 'ward', 'nib', 'nine'], big: { tier: 'glow', total: 40 }, stand: o.stand || ['true', 'both', 'hers'][Math.floor(Math.random() * 3)], tale: { bridge: { approach: 'pay', end: 'paid' }, hounds: { approach: 'beds', end: 'mercy' }, stage: { approach: 'ask', end: 'beat' } }, done: ['nine', 'escape', 'tam'], said: { nine: { cid: 'yes', ok: true }, nib: { cid: 'x', ok: true }, escape: { cid: 'nib', ok: true }, tam: { cid: Object.keys(BED)[0], ok: true } } }); run.hero.level = 3; run.hero.learned = [c.learn[0], c.later[0]]; run = turnChapter(run); if (four) { ashore(run, page, c, o); } else if (page !== 'coach') { run.hero.wear = 'dusk'; run.flags.dressed = true; } if (!four && !['coach', 'wood', 'court'].includes(page)) { run.hero.title = 'late'; run.flags.in = true; } if (['butler', 'under', 'window', 'tower', 'map'].includes(page)) run.flags.letters = true; if (four) run = shipped; } } run.at = page; if (!two) more(run); else then(run);
  Object.assign(data, { hero, run, battle: null, draft: null, step: 0 }); data.settings = { music: 0, sfx: 0, still: false, diff: 'hero' }; save(); document.querySelector('#title').hidden = true; openBook(); return page;
}
// Finish Chapter Three, and set off for a realm, as far as the page that's wanted.
let shipped = null;
function ashore(run, page, c, o) {
  Object.assign(run, { at: 'end', friends: [...new Set([...run.friends, 'dorrie'])], help: [...run.help, 'gloam', 'inky', 'cook'], big: { tier: o.tier3 || 'two', total: 40 }, stand: 'tell', tale: { wood: { approach: 'up', end: 'beat' }, butler: { approach: 'order', end: 'mercy' }, window: { approach: 'chair', end: 'beat' } }, said: { soup: { cid: 'late', ok: true } } }); run.flags.letters = true; run.hero.level = 4; run.hero.learned = [c.learn[0], c.later[0], c.third[0]]; run.hero.title = 'late';
  const old = [c.learn[0], c.later[0], c.third[0], c.fourth[0], c.fifth[0], c.sixth[0], c.seventh[0]]; let r = turnChapter(run); for (const [n, was] of (NIGHT.includes(page) || LAMPS.includes(page) || THEN.includes(page) ? ['shore', 'steps', 'stair', 'crown'] : o.after === 'three' ? ['shore', 'steps', 'stair'] : o.after === 'both' ? ['shore', 'steps'] : o.after ? [o.after] : []).entries()) { ({ shore: atSea, steps: upHill, stair: upStair, crown: inCity })[was](r, 'end', o); Object.assign(r, { at: 'end', stand: { shore: 'share', steps: 'open', stair: 'turns', crown: 'pay' }[was], big: { tier: { shore: 'most', steps: 'half', stair: 'winks', crown: 'nextdoor' }[was], total: 44, dice: 5 } }); r.hero.level = 5 + n; r.hero.learned = old.slice(0, 4 + n); r = turnChapter(r); }
  shipped = r; if (page === 'choose') return; if (NIGHT.includes(page)) { atNight(r, page, o); return; } if (LAMPS.includes(page) || THEN.includes(page)) { atNight(r, 'end', o); Object.assign(r, { at: 'end', big: { tier: ['snug', 'holes', 'budge'][Math.floor(Math.random() * 3)], total: 66, dice: 14 } }); r.hero.level = 8; r.hero.learned = [...old, c.eighth[0]]; r = shipped = turnChapter(r); atLamps(r, THEN.includes(page) ? 'end' : page); if (THEN.includes(page)) { Object.assign(r, { at: 'end', big: { tier: ['all', 'gaps', 'few'][Math.floor(Math.random() * 3)], total: 70, dice: 14 } }); r.hero.level = 9; r.hero.learned = [...old, c.eighth[0], c.ninth[0]]; r = shipped = turnChapter(r); r.hero.level = 10; atTop(r, page, o); } return; } if (SEA.includes(page)) atSea(r, page, o); else if (PEAK.includes(page)) upStair(r, page, o); else if (CITY.includes(page)) inCity(r, page, o); else upHill(r, page, o);
}
function atNight(r, page, o) {
  const i = page === 'end' ? 99 : NIGHT.indexOf(page), did = (id, cid, who) => { r.done.push(id); r.said = { ...r.said, [id]: { cid, ok: true } }; if (who) r.help.push(who); }, fought = (id, approach, end) => { r.tale[id] = { approach, end, props: [] }; }; r.at = page; r.team = 'bram';
  if (i > 1) { fought('coat', 'fold', 'mercy'); r.help.push('farmer', 'coat'); } if (i > 2) { did('mat', 'take', 'both'); did('door8', 'out'); } if (i > 3) { r.flags.table = 'open'; r.row = [...TABLE.right]; for (const id of ['mayor8', 'grizel8', 'oakum8', 'mould8']) did(id, 'x', id); } if (i > 4) did('business', 'you', 'inky');
  if (i > 5) { fought('wool', 'lamp', 'mercy'); r.help.push('moths8'); } if (i > 6) { r.flags.shelf = true; did('talkPal8', 'stay'); r.hero.shape = o.shape; forge(r); } if (i > 7) { fought('mare', 'sugar', 'mercy'); r.help.push('mare'); } if (i > 8) { r.flags.ridge = true; r.stand = ['morning', 'stay', 'you'][Math.floor(Math.random() * 3)]; }
}
function atTop(r, page, o) {
  const i = THEN.indexOf(page), did = (id, cid) => { r.done.push(id); r.said = { ...r.said, [id]: { cid, ok: true } }; r.help.push(id); }, fought = (id, end, who) => { r.tale[id] = { approach: Object.keys(FIGHTS[id].approach)[0], end: o.fought || end, props: [] }; r.help.push(who); }; r.at = page; r.team = 'bram';
  if (i > 1) fought('corner', 'mercy', 'chair10'); if (i > 2) { for (const id of ['sorry10', 'lamps10', 'night10', 'bram10']) did(id, SCENES[id].choices[0].id); takeBoon(r, o.boon || ['boonNight', 'boonFate', 'boonAim', 'boonRecall'][Math.floor(Math.random() * 4)]); } if (i > 3) r.flags.dots = 'open'; if (i > 4) fought('box', 'mercy', 'box10'); if (i > 5) r.flags.feast = true; if (i > 6) fought('theend', 'mercy', 'end10');
  if (i > 7) r.stand = o.end || ['dawn', 'sun', 'share', 'night'][Math.floor(Math.random() * 4)]; if (i > 8) r.big = { tier: o.tier || ['bright', 'fair', 'small'][Math.floor(Math.random() * 3)], total: 75, dice: 18 };
}
function atLamps(r, page) {
  const i = page === 'end' ? 99 : LAMPS.indexOf(page), did = (id, cid, who) => { r.done.push(id); r.said = { ...r.said, [id]: { cid, ok: true } }; if (who) r.help.push(who); }, fought = (id, approach, end, who) => { r.tale[id] = { approach, end, props: [] }; r.help.push(who); }; r.at = page; r.team = 'bram';
  if (i > 1) fought('feet', 'boots', 'mercy', 'foothill'); if (i > 2) for (const id of ['bram9', 'pal9', 'gloam9', 'mare9']) did(id, 'x', id); if (i > 3) { r.flags.hut = true; did('thaw9', 'eat', 'thaw'); } if (i > 4) fought('doubts', 'order', 'mercy', 'doubts9'); if (i > 5) { r.flags.stove = true; did('talkPal9', 'x'); } if (i > 6) r.flags.echoes = 'open'; if (i > 7) fought('wind', 'old', 'mercy', 'wind9'); if (i > 8) r.stand = ['stay', 'better', 'come'][Math.floor(Math.random() * 3)];
}
function inCity(r, page, o) {
  embark(r, 'crown'); const i = page === 'end' ? 9 : CITY.indexOf(page), swaps = o.swaps ?? Math.floor(Math.random() * 7), order = ['lou', 'batch', 'chip', 'lark', 'pip', 'perch']; if (i > 0) { r.done.push('peebles'); r.said = { peebles: { cid: 'me', ok: true } }; r.help.push('peebles'); } if (i > 1) { r.tale.arm = { approach: 'shake', end: 'mercy', props: [] }; r.help.push('ada', 'arm'); }
  if (i > 2) { pocket(r); for (const id of order.slice(0, swaps)) { r.done.push(id); r.said[id] = { cid: 'swap', ok: true }; r.help.push(id); r.load = [SWAPS[id].gives]; } robe(r); } if (i > 3) plead(r, 'morning'); if (i > 4) { r.tale.justice = { approach: 'oath', end: 'beat', props: [] }; r.help.push('penny'); } if (i > 5) { borrow(r, o.lent || ['specs', 'watch', 'penny'][Math.floor(Math.random() * 3)]); r.done.push('talkAda'); r.team = 'bram'; }
  if (i > 6) { r.tale.interest = { approach: 'sum', end: 'mercy', props: [] }; r.help.push('interest'); } if (i > 7) { r.done.push('late'); r.said.late = { cid: 'slept', ok: true }; r.help.push('tib'); r.flags.duck = true; }
}
function upStair(r, page, o) {
  embark(r, 'stair'); const i = page === 'end' ? 9 : PEAK.indexOf(page), load = o.load || Object.keys(PACKS).sort(() => Math.random() - 0.5).slice(0, 3); if (i > 0) { r.done.push('cob'); r.said = { cob: { cid: 'print', ok: true } }; r.help.push('cob'); } if (i > 1) { r.tale.suit = { approach: 'clap', end: 'mercy', props: [] }; r.help.push('snib', 'suit'); }
  if (i > 2) { for (const id of load) { r.done.push(id); r.said[id] = { cid: 'x', ok: true }; r.help.push(PACKS[id].who); if (!r.load?.includes(id)) carry(r, id); } setOff(r); } if (i > 3) { r.tale.slayer = { approach: 'chair', end: 'beat', props: [] }; r.help.push('harriet'); } if (i > 4) { treasure(r, o.hoard || ['tooth', 'scale', 'jar'][Math.floor(Math.random() * 3)]); r.done.push('talkSnib'); r.team = 'bram'; }
  if (i > 5) { r.tale.ingle = { approach: 'me', end: 'mercy', props: [] }; r.help.push('ingle'); } if (i > 6) r.flags.truth = true;
}
function upHill(r, page, o) {
  embark(r, 'steps'); const i = page === 'end' ? 9 : HILL.indexOf(page); if (i > 0) { r.done.push('jory'); r.said = { jory: { cid: 'x', ok: true } }; r.help.push('jory'); } if (i > 1) { r.tale.bones = { approach: 'kind', end: 'mercy', props: [] }; r.help.push('marrow', 'bones'); }
  if (i > 2) { const ids = ['goose', 'mason', 'down', 'twins']; r.done.push(...ids); for (const id of ids) r.said[id] = { cid: id === 'mason' ? 'x' : 'light', ok: true }; r.help.push('goose', 'mason', 'orrin', 'twins'); for (let n = 0; n < 3; n++) climbOn(r); } if (i > 3) r.tale.glass = { approach: 'shine', end: 'mercy', props: [] };
  if (i > 4) { r.help.push('glass', 'plinth'); r.done.push('plinth', 'talkJory'); r.said.plinth = { cid: 'x', ok: true }; r.flags.strips = 'open'; r.flags.truth = true; answer(r, o.prayer || ['strong', 'brave', 'safe'][Math.floor(Math.random() * 3)]); r.team = 'bram'; } if (i > 5) r.tale.face = { approach: 'eyes', end: 'beat', props: [] };
}
function atSea(r, page, o) {
  embark(r, 'shore'); const i = page === 'end' ? 9 : ACT2.indexOf(page); if (i > 5) r.flags.knock = 'open'; if (i > 4) { r.done = ['ferry', 'margaret', 'post', 'whale']; r.said = Object.fromEntries(r.done.map((id) => [id, { cid: 'x', ok: true }])); r.help.push('ferry', 'margaret', 'post', 'whale', 'whelk'); r.flags.letter = true; r.tale.crab = { approach: 'knock', end: 'mercy', props: [] }; } if (i > 6) { r.tale.keeper = { approach: 'wipe', end: 'beat', props: [] }; callThem(r, 'Juniper'); r.done.push('why'); r.said.why = { cid: 'old', ok: true }; r.help.push('keeper'); r.flags.truth = r.flags.gave = true; keepIt(r, o.kept || ['flask', 'gloves', 'scarf'][Math.floor(Math.random() * 3)]); r.team = 'bram'; } if (i > 7) r.tale.maud = { approach: 'left', end: 'beat', props: [] };
}
export const tap = (q) => { const e = document.querySelector('#sheet ' + q); if (!e) return 'nothing there: ' + q; e.click(); return e.innerText.slice(0, 60); };
export const fast = (n) => Object.defineProperty(clock, 'speed', { configurable: true, get: () => n, set() {} }), slow = () => Object.defineProperty(clock, 'speed', { configurable: true, writable: true, value: 1 });
let timer = 0; export const stop = () => clearInterval(timer);
function look() { for (const e of document.querySelectorAll('button:not(:disabled)')) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) small.add(`${e.dataset.act}: ${e.innerText.slice(0, 24)} ${Math.round(r.width)}x${Math.round(r.height)}`); } const star = document.body.innerText.match(/.{0,30}\*[^\s*].{0,20}/); if (star && !wrong.includes('A stray star: ' + star[0])) wrong.push('A stray star: ' + star[0]); const p = document.querySelector('#sheet .page'); if (p && p.scrollWidth > p.clientWidth + 1) wide.add(data.run.at + ' ' + (data.battle?.phase || '')); }
export function play(until = 'end', { walk = 0.25, avoid = [] } = {}) {
  stop(); let quiet = 0; const skip = ['skip', 'no', 'back', 'inn', 'name', 'team', 'again', 'home', 'new', 'song', 'keep', 'pencil', ...(Math.random() < 0.5 ? [] : ['trunk', 'six']), ...avoid], rnd = (l) => l[Math.floor(Math.random() * l.length)];
  timer = setInterval(() => {
    const r = data.run; if (seen.at(-1) !== r.at) seen.push(r.at); if (r.at === until && !now.busy) { stop(); seen.push('there'); return; } if (now.busy) return; const s = document.querySelector('#sheet'); if (s.hidden) { if (++quiet === 140) seen.push('stuck at ' + r.at); return; } quiet = 0; look();
    const flap = [...document.querySelectorAll('#over .lift')]; if (flap.length && s.querySelector('[data-act=spot]') && Math.random() < 0.3) { rnd(flap).click(); return; }
    const all = [...s.querySelectorAll('[data-act]:not(:disabled)')].filter((e) => !skip.includes(e.dataset.act) && !(e.dataset.act === 'in' && r.at === 'court')), by = (a) => all.filter((e) => e.dataset.act === a);
    const e = rnd(by('def')) || rnd(by('read')) || rnd(by('lay').filter((x) => x.ariaPressed !== 'true')) || (Math.random() < 0.8 && rnd(by('deep'))) || rnd(by('hold')) || rnd(by('pick')) || (Math.random() < 0.5 && rnd(by('mate'))) || (Math.random() < walk && rnd(by('walk'))) || rnd(by('do').filter((x) => x.dataset.id !== 'dodge')) || rnd(by('endt')) || rnd(all); if (e) e.click();
  }, 70); return 'off it goes';
}
// Plays the whole book over and over with different heroes and says how it went.
export async function tour(heroes, from = 'mountain', secs = 150) {          // from: a page, or one for each hero
  const out = []; fast(12); for (const [n, o] of heroes.entries()) { seen.length = 0; const w = wrong.length; await at(Array.isArray(from) ? from[n] : from, o); await new Promise((r) => setTimeout(r, 1500)); play('end'); const t = Date.now(); while (seen.at(-1) !== 'there' && Date.now() - t < secs * 1000) await new Promise((r) => setTimeout(r, 200)); stop(); const r = data.run; out.push(`${o.people} ${o.cls}: ${seen.join(' ')} | ${Math.round((Date.now() - t) / 1000)}s, rolled ${r.big?.total} ${r.big?.tier}, helped by ${r.help.join(' ')}${wrong.length > w ? ' | WRONG ' + wrong.slice(w).join(' // ') : ''}`); }
  slow(); return out;
}
export const report = () => ({ seen, wrong, small: [...small], wide: [...wide], at: data.run?.at, sheet: document.querySelector('#sheet').innerText.slice(0, 160) });
