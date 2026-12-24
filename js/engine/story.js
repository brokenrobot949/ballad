// One hero's way through a chapter: where they are, who they've helped, what they've got left. The rules only, like battle.js.
// A run is a plain object that can be saved at any time.
import { SCENES, FIRST, REALM, CORNERS, CHAPTERS, book, bigOf } from '../../data/chapters.js';
import { PATHS } from '../../data/paths.js';
import { CLASSES, ABILITIES } from '../../data/classes.js';
import { BACKGROUNDS, PRONOUNS, VOWS } from '../../data/past.js';
import { sheetOf, bestOf, known, roomy, readied, titleOf, READY } from './hero.js';
import { test, again, settle, die, throwDice, sum } from './d20.js';
import { keepsVow, ended } from './battle.js';

export const LAMPS = 3, WHISTLES = 3, MINUTES = 5, TRUTHS = 3;          // how long you've got in each town, one way or another. A truth always works, and somebody writes it down
export function newRun(hero, seed, diff = 'hero') {
  return { v: 1, chapter: 1, hero: { ...structuredClone(hero), level: 1, learned: [], weapon: '' }, diff, rng: seed >>> 0, at: 'mountain', hp: null, embers: null, insp: hero.people === 'human', friends: [], help: [], flags: {}, done: [], lamps: LAMPS, seen: [], vows: 0, tale: {}, wait: null, last: null, big: null };
}
// On to the next chapter. What happened in this one is put away under run.past, and the run is kept as it stood, so the chapter can be played again.
export function turnChapter(run) {
  const n = run.chapter, was = { help: run.help, tale: run.tale, big: run.big, vows: run.vows, flags: run.flags, done: run.done, said: run.said || {}, stand: run.stand || '', told: run.told || [], load: run.load || [], realm: run.realm || '' }, h = was.help, start = structuredClone({ ...run, start: null }); start.past = { ...(run.past || {}), [n]: was };
  Object.assign(start, { chapter: n + 1, realm: '', at: FIRST[n + 1] || 'choose', hp: null, embers: null, insp: run.insp || run.hero.people === 'human', help: [], flags: was.flags.keep ? { keep: true } : {}, done: [], seen: [], vows: 0, tale: {}, said: {}, wait: null, last: null, big: null, sung: false, lamps: 0, whistles: 0, lifts: [], items: { ...run.items }, less: 0, team: '', stand: '', minutes: MINUTES, told: [], load: [] });
  if (was.flags.keep) helps(start, 'keep'); if (start.friends.includes('pockets')) helps(start, 'pockets');
  if (n === 1) { if (h.includes('posy')) helps(start, 'posy'); if (h.includes('mayor') || h.includes('town') || was.big?.tier === 'day') helps(start, 'restwell'); }
  if (n === 2) { for (const id of ['restwell', 'troll', 'ward', 'nine']) if (h.includes(id)) helps(start, id); if (was.big?.tier === 'blaze') helps(start, 'highmarch'); }
  if (n >= 3) { for (const id of [...LONG, ...Object.values(REALM).flatMap((R) => R.CARRY || [])]) if (h.includes(id)) helps(start, id); if (h.includes('gloam')) helps(start, 'court'); }
  if (n === 8) for (const id of ['mare', 'inky', 'both', 'farmer', 'moths8']) if (h.includes(id)) helps(start, id);
  if (n === 9) for (const id of ['mare', 'inky', 'both', 'thaw', 'foothill', 'doubts9', 'wind9']) if (h.includes(id)) helps(start, id);
  start.start = structuredClone(start); return start;
}
const LATE = { feet: 'foothill', doubts: 'doubts9', wind: 'wind9', corner: 'chair10', box: 'box10', theend: 'end10' };          // who you can make friends with, going up, and at the top
const LONG = ['restwell', 'highmarch', 'court'];          // whole towns, which stay on your side for good
// Which realms you've been to, which are left, and which of those are written.
export const been = (run) => [...Object.values(run.past || {}).map((p) => p.realm), run.realm].filter(Boolean);
export const left = (run) => CORNERS.filter((id) => !been(run).includes(id));
export const onward = (run) => !!CHAPTERS[run.chapter + 1] || left(run).some((id) => REALM[id]);          // is there another chapter to go on to?
export function embark(run, id) { if (run.chapter < 4 || run.chapter > 7 || run.realm || !REALM[id] || !left(run).includes(id)) return false; run.realm = id; run.at = REALM[id].START; return true; }
export const replay = (run) => ({ ...structuredClone(run.start), start: run.start, diff: run.diff });
export const firstName = (h) => h.name.trim().split(/\s+/)[0];
// What you decided in a realm, and how its Big Roll went, whichever chapter that was.
const realm = (run, id) => { const p = Object.values(run.past || {}).find((x) => x.realm === id); return { stand: p?.stand || '', tier: p?.big?.tier || '' }; };
// What you told somebody, back in a chapter (a number) or a realm (its name).
export const stood = (run, n) => (typeof n === 'number' ? run.past?.[n]?.stand : realm(run, n).stand) || '';
// What the words need to know. end and tier: how it's going to finish, once you've picked.
export const ask = (run) => ({ was: (id) => ended(run, id), r: (id) => realm(run, id), stood: (n) => stood(run, n), end: run.stand || '', tier: run.big?.tier || '', h: run.hero, name: firstName(run.hero), people: run.hero.people, cls: run.hero.cls, keep: BACKGROUNDS[run.hero.past].keep, P: PRONOUNS[run.hero.pro], place: BACKGROUNDS[run.hero.past].place, pal: run.pal || 'your friend', named: !!run.pal, left: left(run), went: (id) => been(run).includes(id), given: given(run), load: run.load || [], knows: (id) => run.help.includes(id) || Object.values(run.past || {}).some((p) => p.help.includes(id)), then3: { tier: run.past?.[3]?.big?.tier || '', stand: run.past?.[3]?.stand || 'tell', window: run.past?.[3]?.tale.window?.end || '', wood: run.past?.[3]?.tale.wood?.end || '' }, title: titleOf(run.hero), stand: run.past?.[2]?.stand || 'true', truths: run.told?.length || 0, then2: { tier: run.past?.[2]?.big?.tier || '', bridge: run.past?.[2]?.tale.bridge?.end || '', hounds: run.past?.[2]?.tale.hounds?.end || '', stage: run.past?.[2]?.tale.stage?.end || '', caught: !!run.past?.[2]?.flags.caught }, has: (f) => !!run.flags[f], friend: (id) => run.friends.includes(id), helped: (id) => run.help.includes(id), met: (id) => !!run.past?.[run.chapter - 1]?.help.includes(id), then: { tier: run.past?.[1]?.big?.tier || '', hill: run.past?.[1]?.tale.hill?.end || '', tomb: run.past?.[1]?.tale.tomb?.end || '' } });
export const words = (run, v) => { const t = typeof v === 'function' ? v(ask(run)) : v; return t === undefined || t === null ? [] : Array.isArray(t) ? t : [t]; };

const add = (list, x) => { if (!list.includes(x)) list.push(x); };
export const helps = (run, id) => add(run.help, id);
function vow(run, tags, ev) { if (!tags || !keepsVow(run.hero, tags)) return; run.vows++; if (!run.insp) { run.insp = true; ev.push({ t: 'insp', on: true, vow: VOWS[run.hero.vow].name }); } }

// ---------------------------------------------------------------- resting, and coming out of a fight
export function rest(run, long = false) {
  if (long) run.less = 0; const s = sheetOf(run.hero), hp = run.hp ?? s.hp, em = run.embers ?? s.embers, was = { hp, em }, top = s.embers - (run.less || 0);          // less: an Ember you gave away, until you sleep
  run.hp = long ? s.hp : Math.min(s.hp, hp + Math.ceil(s.hp / 2)); run.embers = long ? s.embers : Math.max(em, Math.min(top, em + Math.ceil(s.embers / 2)));
  return { hp: run.hp - was.hp, embers: run.embers - was.em, now: run.hp, max: s.hp };
}
export function absorb(run, b) {
  if (b.id === 'mountain') return; const s = sheetOf(run.hero), t = b.tale; run.tale[b.id] = t; run.hp = b.end === 'lost' ? Math.ceil(s.hp / 2) : Math.max(1, b.you.hp); run.embers = b.you.embers; run.insp = b.you.insp; run.vows += t.vows; t.help.forEach((h) => helps(run, h));
  if (b.id === 'tomb') { if (b.end === 'mercy') { add(run.friends, 'pockets'); helps(run, 'pockets'); } else if (b.end === 'lost') run.flags.robbed = true; else run.flags.beaten = true; if (b.end === 'statue') run.flags.flat = true; }
  if (run.items) run.items.potion = b.you.potion;
  if (b.id === 'bridge') { if (b.end === 'paid' || b.end === 'mercy') helps(run, 'troll'); if (b.end === 'paid' || b.end === 'lost') { run.less = 1; run.embers = Math.min(run.embers, s.embers - 1); } }
  if (b.id === 'hounds') { if (b.end === 'mercy') helps(run, 'hounds'); if (b.end !== 'lost' || (t.approach === 'beds' && t.approachOk)) helps(run, 'ward'); }
  if (b.id === 'wood' && b.end === 'mercy') helps(run, 'order'); if (b.id === 'butler' && b.end === 'mercy') helps(run, 'latch');
  if (b.id === 'window') { if (b.end === 'lost') { run.less = 1; run.embers = Math.min(run.embers, s.embers - 1); } else helps(run, 'gloam'); }
  if (b.id === 'crab' && b.end !== 'lost') { helps(run, 'whelk'); if (b.end === 'mercy') helps(run, 'crab'); }
  if (b.id === 'maud') { if (b.end === 'lost') { run.less = 1; run.embers = Math.min(run.embers, s.embers - 1); } else if (b.end === 'mercy') helps(run, 'maud'); }
  if (b.id === 'bones' && b.end !== 'lost') { helps(run, 'marrow'); if (b.end === 'mercy') helps(run, 'bones'); }
  if (b.id === 'glass' && b.end === 'mercy') helps(run, 'glass'); if (b.id === 'face' && b.end === 'mercy') helps(run, 'aldous');
  if (b.id === 'suit' && b.end !== 'lost') { helps(run, 'snib'); if (b.end === 'mercy') helps(run, 'suit'); }
  if (b.id === 'slayer' && b.end !== 'lost') { helps(run, 'harriet'); if (b.end === 'mercy') helps(run, 'gerald'); } if (b.id === 'ingle' && b.end === 'mercy') helps(run, 'ingle');
  if (b.id === 'arm' && b.end !== 'lost') { helps(run, 'ada'); if (b.end === 'mercy') helps(run, 'arm'); } if (b.id === 'justice' && b.end !== 'lost') { helps(run, 'penny'); if (b.end === 'mercy') helps(run, 'justice'); } if (b.id === 'interest' && b.end === 'mercy') helps(run, 'interest');
  if (b.id === 'coat' && b.end !== 'lost') { helps(run, 'farmer'); if (b.end === 'mercy') helps(run, 'coat'); } if (b.id === 'wool' && b.end === 'mercy') helps(run, 'moths8'); if (b.id === 'mare' && b.end === 'mercy') helps(run, 'mare');
  if (b.end === 'mercy' && LATE[b.id]) helps(run, LATE[b.id]);
  if (b.id === 'hill') { if (b.end !== 'lost') helps(run, 'hill'); if (t.props.includes('bell')) helps(run, 'bell'); }
}

// ---------------------------------------------------------------- talking to people
export const spots = (run) => { const x = ask(run); return Object.entries(book(run).SPOTS).filter(([, s]) => !s.if || s.if(x)).map(([id, s]) => ({ id, ...s, been: run.done.includes(id) })); };
export function choices(run, id) {
  const x = ask(run); return SCENES[id].choices.filter((c) => !c.if || c.if(x)).map((c) => ({ ...c, target: typeof c.target === 'function' ? c.target(x) : c.target, vow: keepsVow(run.hero, c.tags || []), k: c.skill ? bestOf(run.hero, c.skill) : null, poor: !!c.cost && glow(run) < c.cost, spent: !!c.truth && (run.told?.length || 0) >= TRUTHS }));
}
const glow = (run) => run.embers ?? sheetOf(run.hero).embers;
export function pick(run, id, cid) {
  const c = choices(run, id).find((x) => x.id === cid), ev = []; if (!c || c.poor || c.spent || run.done.includes(id) || run.wait) return ev;
  vow(run, c.tags, ev); if (c.cost) { run.embers = glow(run) - c.cost; ev.push({ t: 'ember', n: run.embers }); } if (!c.skill) return settled(run, id, c, true, ev);
  const r = test(run, ev, { label: c.k.name, parts: c.k.parts, target: c.target, adv: c.k.adv }); r.what = 'check'; return offer(run, r, { k: 'scene', id, cid }, ev);
}
function offer(run, r, ctx, ev) { ev.push({ t: 'roll', roll: r }); if (run.insp && (ctx.k === 'big' ? tier(run, r.total).id !== bigOf(run).tiers[0].id : !r.ok)) { run.wait = { roll: r, ctx }; return ev; } return finish(run, r, ctx, ev); }
export function choose(run, how) {
  if (!run.wait) return []; const { roll: r, ctx } = run.wait, ev = []; run.wait = null;
  if (how === 'insp' && run.insp) { run.insp = false; ev.push({ t: 'insp', on: false }); again(run, r, ev); return offer(run, r, ctx, ev); }
  return finish(run, r, ctx, ev);
}
function finish(run, r, ctx, ev) { if (ctx.k === 'big') { run.big = { total: r.total, nat: r.nat, tier: tier(run, r.total).id, dice: r.extra.length }; ev.push({ t: 'big', tier: run.big.tier }); return ev; } return settled(run, ctx.id, choices(run, ctx.id).find((c) => c.id === ctx.cid), r.ok, ev); }
function settled(run, id, c, ok, ev) {
  const o = ok ? c.yes : c.no; run.done.push(id); run.last = { id, cid: c.id, ok }; run.said = { ...run.said, [id]: { cid: c.id, ok } }; if (o.help) helps(run, o.help); if (o.flag) run.flags[o.flag] = true; if (o.join) add(run.friends, o.join); const spot = book(run).SPOTS[id]; let whistle = false;
  if (spot && run.chapter === 1) { if (!o.relight) run.lamps--; else run.flags.relit = true; } else if (run.chapter === 3) { if (spot) run.minutes--; if (c.truth) run.told.push(id); } else if (run.chapter === 2 && spot && !ok) { run.whistles++; whistle = true; if (run.whistles >= WHISTLES) run.flags.caught = true; }
  if (spot && ok && book(run).ITEMS?.[id] && (run.load || []).length < book(run).TOWN.most) run.load = [...(run.load || []), id];
  if (spot?.gives) run.load = [...(run.load || []).filter((x) => x !== c.takes), spot.gives];          // whatever they had, they'll swap it, or give it to you to go away
  if (o.hurt) { const dice = throwDice(run, o.hurt), hp = run.hp ?? sheetOf(run.hero).hp; run.hp = Math.max(1, hp - sum(dice)); ev.push({ t: 'dice', dice, plus: 0, label: 'Hit Points gone', foe: true }); }
  if (id === 'dorrie') { add(run.friends, 'dorrie'); if (run.flags.warm) helps(run, 'dorrie'); } if (/^talkDorrie/.test(id)) helps(run, 'dorrie'); if (id === 'why') helps(run, 'keeper'); if (/^talkInky/.test(id)) helps(run, 'inky');
  ev.push({ t: 'told', ok, text: words(run, o.text)[0] || '', say: words(run, o.say)[0] || '', sayFirst: Object.keys(o).indexOf('say') < Object.keys(o).indexOf('text'), help: o.help || '', join: o.join || '', relight: !!o.relight, whistle, truth: !!c.truth, got: spot?.gives || '' }); return ev;
}
export function lift(run, id) {                                          // a flap in the market
  const L = book(run).LIFTS?.[id]; if (!L || run.lifts.includes(id)) return null; run.lifts.push(id); if (L.item) run.items[L.item] = (run.items[L.item] || 0) + 1; if (L.ember) run.embers = Math.min(sheetOf(run.hero).embers - (run.less || 0), glow(run) + 1); return L;
}

// ---------------------------------------------------------------- the camp
export const lessons = (run) => { const c = CLASSES[run.hero.cls]; return [...(run.chapter > 8 ? c.ninth : []), ...(run.chapter > 7 ? c.eighth : []), ...(run.chapter > 6 ? c.seventh : []), ...(run.chapter > 5 ? c.sixth : []), ...(run.chapter > 4 ? c.fifth : []), ...(run.chapter > 3 ? c.fourth : []), ...(run.chapter > 2 ? c.third : []), ...(run.chapter > 1 ? c.later : []), ...c.learn].filter((id) => !run.hero.learned.includes(id)); };          // what could come back to you tonight
export function learn(run, id) { if (run.hero.learned.length >= run.chapter || !lessons(run).includes(id)) return false; if (run.chapter > 3) makeRoom(run.hero, id); run.hero.learned = [...run.hero.learned, id]; return true; }
// Something you've only just remembered ought to be to hand, so an older one goes back in the bag. You can always swap them.
function makeRoom(h, id) { if (roomy(id)) return; const list = readied(h).filter((m) => !roomy(m)); if (list.length < READY) { if (h.ready?.length) h.ready = [...list, id]; return; } const out = [...CLASSES[h.cls].spareMoves, ...h.learned].find((m) => list.includes(m)) || list.at(-1); h.ready = [...list.filter((m) => m !== out), id]; }
export function takePath(run, id) { if (run.hero.path || PATHS[id]?.cls !== run.hero.cls) return false; run.hero.path = id; return true; }
// Which moves are ready, when you know more than there's room for.
export const crowded = (h) => known(h).filter((id) => !roomy(id)).length > READY;
export function swapReady(h, id) { const list = readied(h).filter((m) => !roomy(m)); if (list.includes(id)) { if (list.length > 1) h.ready = list.filter((m) => m !== id); } else if (known(h).includes(id) && list.length < READY) h.ready = [...list, id]; else return false; return true; }
export const cloaked = (run, id) => { run.hero.look = { ...run.hero.look, cloak: id }; run.hero.charm = 'cloak'; };          // your old cloak, out of the trunk: +1 Armor
export function stand(run, id) { const c = book(run).STANDS?.choices.find((x) => x.id === id), ev = []; if (!c || run.stand) return ev; run.stand = id; vow(run, c.tags, ev); ev.push({ t: 'stand', id }); return ev; }
// The door with a wheel in it. The right words open it. Three wrong ones do as well, but somebody hears.
export function spin(run, id) { const f = run.flags; if (f.wheel) return f.wheel; if (id === book(run).WHEEL.right) { run.insp = true; return f.wheel = 'open'; } f.tries = [...(f.tries || []), id]; return f.tries.length > 2 ? (f.wheel = 'late') : 'no'; }
// The lighthouse door. Two long and one short opens it, and after three wrong knocks somebody comes down to see who it is.
export function rap(run, how) { const f = run.flags, K = book(run).KNOCK; if (f.knock) return f.knock; if (how === K.right) { run.insp = true; f.knocked = true; return f.knock = 'open'; } f.raps = (f.raps || 0) + 1; return f.raps > 2 ? (f.knock = 'late') : 'no'; }
// Out on the sea bed there are three places with two boats each, and only time for one of them.
export const fork = (run) => { const F = book(run).FORKS, i = F.findIndex((f) => !f.ids.some((id) => run.done.includes(id))); return i < 0 ? F.length : i; };
export const callThem = (run, name) => { run.pal = name.replace(/\s+/g, ' ').trim().slice(0, 16); };          // your friend's name, which only you ever knew
export function keepIt(run, id) { if (run.hero.kept || !book(run).KEPT[id]) return false; run.hero.kept = id; if (id === 'flask' && run.embers !== null) run.embers++; return true; }          // one of the things they'd saved for you
// A thousand steps, and three places to stop. You can see everybody, but what you give away is gone until you've slept.
export const given = (run) => Object.values(run.said || {}).filter((s) => s.cid === 'light').length;
export const climbed = (run) => run.flags.landing || 0;
export function climbOn(run) { const n = book(run).LANDINGS.length; run.flags.landing = Math.min(n, climbed(run) + 1); if (climbed(run) === n && given(run) >= book(run).CLIMB.enough && !run.flags.lit) { run.flags.lit = true; run.insp = true; } return climbed(run); }
// Four strips of paper. The right order reads like a verse, and after three wrong ones somebody can't stand it.
export function lay(run, order) { const f = run.flags; if (f.strips) return f.strips; if (order.join() === '0,1,2,3') { run.insp = true; return f.strips = 'open'; } f.mislaid = (f.mislaid || 0) + 1; return f.mislaid > 2 ? (f.strips = 'late') : 'no'; }
export function answer(run, id) { if (run.hero.prayer || !book(run).PRAYERS[id]) return false; const was = sheetOf(run.hero).hp; run.hero.prayer = id; if (run.hp !== null) run.hp += sheetOf(run.hero).hp - was; return true; }          // one of the things that somebody once asked for you
// Things to take to a dragon. You can ask everybody in town, but you can only carry three of what they give you.
export const gifts = (run) => Object.keys(book(run).SPOTS).filter((id) => run.said?.[id]?.ok);
export function carry(run, id) { const L = run.load || []; if (L.includes(id)) run.load = L.filter((x) => x !== id); else if (gifts(run).includes(id) && L.length < book(run).TOWN.most) run.load = [...L, id]; else return false; return true; }
export function setOff(run) { if (!(run.load || []).length) run.load = ['pillow']; run.flags.off = true; }          // nobody ought to go up there with nothing
export function treasure(run, id) { if (run.hero.hoard || !book(run).TREASURE[id]) return false; run.hero.hoard = id; return true; }          // whatever you like, off the dragon's shelf
// Aldermark, where nobody lends anything, but they'll swap. You start with a sandwich, and there's a wig at the other end of it.
export function pocket(run) { if (!run.flags.pocket) { run.flags.pocket = true; run.load = [book(run).TOWN.first]; } }
export function robe(run) { const f = run.flags; if (f.robe) return f.robe; if ((run.load || []).includes(book(run).TOWN.last)) { run.insp = true; return f.robe = 'wig'; } return f.robe = 'mop'; }
// One line of an old bit of paper gets you off. After three wrong ones, somebody small asks a question.
export function plead(run, id) { const f = run.flags, C = book(run).CASE; if (f.plea) return f.plea; if (id === C.right) { run.insp = true; return f.plea = 'open'; } f.pleas = [...new Set([...(f.pleas || []), id])]; return f.pleas.length > 2 ? (f.plea = 'late') : 'no'; }
export function borrow(run, id) { if (run.hero.lent || !book(run).LOANS[id]) return false; run.hero.lent = id; return true; }          // the first thing that anybody's lent for a hundred years
// Nine shutters in three rows. Knock at one, and it opens or shuts, and so does everybody next door to it.
export const panes = (run) => run.flags.panes || 0;
export const nextTo = (i) => [i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((k) => k >= 0 && k < 9);
export function rapAt(run, i) { const f = run.flags; if (f.square || !(i >= 0 && i < 9)) return f.square || ''; f.panes = nextTo(i).reduce((n, k) => n ^ (1 << k), panes(run)); f.knocks = (f.knocks || 0) + 1; if (f.panes === 511) { run.insp = true; return f.square = 'open'; } return 'no'; }
export function shutAll(run) { if (!run.flags.square) run.flags.panes = 0; }
export function shoutOut(run) { const f = run.flags; if (!f.square) { f.square = 'shout'; f.panes = 511; } return f.square; }
// Dinner. Six people in a row, and each of them would rather. rule: whoever's cross about it. After three tries your friend comes round and does it.
export function seat(run, row) { const f = run.flags, T = book(run).TABLE; if (f.table) return { how: f.table }; const cross = T.rules.find((r) => r.bad(row)); run.row = [...row]; if (!cross) { run.insp = true; return { how: f.table = 'open' }; } f.seated = (f.seated || 0) + 1; if (f.seated > 2) return { how: f.table = 'late', rule: cross }; return { how: 'no', rule: cross }; }
// Going up in the pitch black, you're a lamp the better for everybody who tells you something.
export const wicks = (run) => { const B = book(run).BLACK; return B ? B.first + Object.keys(book(run).SPOTS).filter((id) => run.said?.[id]?.ok).length : 4; };
// What the pair of you said, a hundred years ago, and it's all come apart. Put each bit with its answer. After three wrong ones somebody does it from memory.
export function echo(run, a, b) { const f = run.flags, E = book(run).ECHO; if (f.echoes) return f.echoes; if ((f.heard || []).includes(a)) return 'no'; if (a === b) { f.heard = [...(f.heard || []), a]; if (f.heard.length < E.pairs.length) return 'yes'; run.insp = true; return f.echoes = 'open'; } f.misheard = (f.misheard || 0) + 1; return f.misheard > 2 ? (f.echoes = 'late') : 'no'; }
// Sitting in the dark, you can only ask so many things. And then it's got something for you. It's for keeps.
export const sitting = (run) => Math.max(0, book(run).SIT.turns - Object.keys(book(run).SPOTS).filter((id) => run.done.includes(id)).length);
export function takeBoon(run, id) { if (run.hero.boon || !book(run).GIFTS.boons[id]) return false; run.hero.boon = id; return true; }
// Five stars and eight lines, all in one go. i: the next star. If you get stuck three times, somebody takes hold of your finger.
const lineAt = (D, a, b) => D.lines.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));
export const drawn = (run) => { const D = book(run).DOTS, p = run.flags.path || []; return p.slice(1).map((b, i) => lineAt(D, p[i], b)); };
export function join(run, i) {
  const f = run.flags, D = book(run).DOTS; if (f.dots) return f.dots; const p = f.path || []; if (!p.length) { f.path = [i]; return 'yes'; }
  const used = drawn(run), l = lineAt(D, p.at(-1), i); if (l < 0 || used.includes(l)) return 'bad'; f.path = [...p, i]; used.push(l);
  if (used.length === D.lines.length) { run.insp = true; return f.dots = 'open'; }
  return D.lines.some((x, k) => x.includes(i) && !used.includes(k)) ? 'yes' : rubOut(run);
}
export function rubOut(run) { const f = run.flags, D = book(run).DOTS, much = (f.path || []).length > 3; f.path = []; if (much) f.stuck = (f.stuck || 0) + 1; return (f.stuck || 0) >= D.tries ? (f.dots = 'late') : much ? 'no' : 'yes'; }
// You can always go back to the pencil, and choose again.
export function unsay(run) { Object.assign(run, { stand: '', big: null, wait: null, sung: false, seen: [], at: 'then10' }); }
export const courses = (run) => Object.keys(book(run).SPOTS).filter((id) => run.done.includes(id)).length;          // one chat to a course
// Whatever you've carried all this way has been watching how things end. Mostly kindly, mostly not, or with you flat on your back.
export function forge(run) {
  if (run.hero.shape) return run.hero.shape; const all = [...Object.values(run.past || {}), run].flatMap((p) => Object.entries(p.tale || {})).filter(([id]) => id !== 'mountain').map(([, t]) => t), n = (f) => all.filter(f).length, down = n((t) => t.end === 'lost' || t.rose), nice = n((t) => t.end === 'mercy' || t.end === 'paid');
  return run.hero.shape = down >= 3 ? 'mended' : nice >= n((t) => t.end !== 'lost') / 2 ? 'kind' : 'keen';
}
// Evening clothes, and what the butler shouts.
export function wear(run, id) { run.hero.wear = id; run.hero.plain = false; }
export const titles = (run) => { const x = ask(run); return book(run).TITLES.filter((t) => t.if(x)).map((t) => ({ id: t.id, name: titleOf({ ...run.hero, title: t.id }) })); };
export const entitle = (run, id) => { run.hero.title = id; };
export const callIt = (run, name) => { run.hero.weapon = name.trim().slice(0, 22); };

// ---------------------------------------------------------------- the Big Roll: everyone you helped puts a d4 in your hand
// By the end, that's what you've said to people, too, if it goes with what you're doing now.
const leaning = (run) => Object.entries(book(run).LEANS || {}).filter(([, l]) => l.for === run.stand && stood(run, l.n) === l.stand).map(([id]) => id);
export function helpers(run) { const x = ask(run), ids = [...run.help, ...leaning(run)], HELP = book(run).HELP; if (run.vows) ids.push('vow'); return Object.keys(HELP).filter((id) => ids.includes(id)).map((id) => { const w = (v) => (typeof v === 'function' ? v(x) : v); return { id, name: w(HELP[id].name), icon: HELP[id].icon, line: w(HELP[id].line) }; }); }
// The later you get to a realm, the more people there are behind you, so the more it asks.
export const tiers = (run) => { const B = bigOf(run), more = (B.rise || 0) * Math.max(0, run.chapter - 4); return more ? B.tiers.map((t) => ({ ...t, from: t.from + more })) : B.tiers; };
export const tier = (run, n) => tiers(run).find((t) => n >= t.from);
export function bigRoll(run) {
  if (run.big || run.wait) return []; const BIG = bigOf(run), ev = [], s = sheetOf(run.hero), a = CLASSES[run.hero.cls].attack;
  const r = test(run, ev, { label: BIG.name, parts: [[ABILITIES[a], s.mod[a]], ['Training', s.prof]], target: tiers(run)[0].from, extra: helpers(run).map((h) => ({ s: 4, n: die(run, 4), name: h.name })) }); r.what = 'big'; settle(r); return offer(run, r, { k: 'big' }, ev);
}
export function levelUp(run) { const a = sheetOf(run.hero), order = run.hero.order || CLASSES[run.hero.cls].order; if (run.hero.level < run.chapter + 1) run.hero.level = Math.min(10, run.chapter + 1); const b = sheetOf(run.hero), k = order.find((x) => b.mod[x] > a.mod[x]); run.hp = b.hp; run.embers = b.embers; return { from: a, to: b, ability: k ? ABILITIES[k] : 'Training', was: k ? a.mod[k] : a.prof, now: k ? b.mod[k] : b.prof }; }          // every other level it's your training that gets better
