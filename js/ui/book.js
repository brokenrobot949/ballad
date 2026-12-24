// Where you are in the book, and turning from one page to the next. fight.js and tale.js do what happens on each page.
import { $, closeSheet, ic, snd, aim, globals, modalOpen } from './dom.js';
import { now } from './rolls.js';
import { stage } from '../stage/stage.js';
import { data, save, seed } from '../save.js';
import { newRun, absorb, rest } from '../engine/story.js';
import { LEGEND } from '../../data/peoples.js';
import { heroCard } from './card.js';
import { title, settings } from './title.js';
import { fight, pull, untag } from './fight.js';
import { run, torn, leaving, square, inn, camp, lampside, end, breather } from './tale.js';
import { door, road, market, cell, ward, wings, bow, end2 } from './tale2.js';
import { coach, court, dinner, study, under, tower, map, end3 } from './tale3.js';
import { choose } from './act2.js';
import { quay, flats, knock, hearth, lamp, endShore } from './shore.js';
import { foot, climb, crypt, vigil, endSteps } from './steps.js';
import { notice, town, hoard, eye, bed, endStair } from './stair.js';
import { citygate, street, trial, landing, longglass, windows, endCrown } from './crown.js';
import { lastday, doorstep, places, business, spare, idea, hoist, end8 } from './tale8.js';
import { harness, black9, hut, stove, echoes, warm9, relay, end9 } from './tale9.js';
import { duck10, sit10, dots10, feast10, then10, go10, after10, bed10, end10 } from './tale10.js';
import { NUMBER } from '../../data/chapters.js';

// The chapter, in order. Each page says where to go when it's done.
const STOPS = {
  mountain: () => fight('mountain', () => go('torn')), torn: () => torn(() => go('tomb')),
  tomb: () => fight('tomb', (b) => { finish(b); breather(rest(data.run)); go('leaving'); }), leaving: () => leaving(() => go('square')),
  square: () => square(() => go('inn')), inn: () => inn(() => go('lamps')),
  lamps: () => { if (!data.run.friends.includes('bram')) data.run.friends.unshift('bram'); return fight('lamps', (b) => { finish(b); rest(data.run, true); go('camp'); }); }, camp: () => camp(() => go('hill')),
  hill: () => fight('hill', (b) => { finish(b); go('lampside'); }), lampside: () => lampside(() => go('end')), end: () => lastPage(),
  // Chapter Two
  door: () => door(() => go('road')), road: () => road(() => go('bridge')), bridge: () => fight('bridge', (b) => { finish(b); breather(rest(data.run)); go('market'); }),
  market: () => market(() => go('cell')), cell: () => cell(() => go('ward')), ward: () => ward(() => go('hounds')), hounds: () => fight('hounds', (b) => { finish(b); rest(data.run, true); go('wings'); }),
  wings: () => wings(() => go('stage')), stage: () => fight('stage', (b) => { finish(b); go('bow'); }), bow: () => bow(() => go('end')),
  // Chapter Three
  coach: () => coach(() => go('wood')), wood: () => fight('wood', (b) => { finish(b); breather(rest(data.run)); go('court'); }), court: () => court(() => go('dinner')), dinner: () => dinner(() => go('study')),
  study: () => study(() => go('butler')), butler: () => fight('butler', (b) => { finish(b); rest(data.run, true); go('under'); }), under: () => under(() => go('window')),
  window: () => fight('window', (b) => { finish(b); go('tower'); }), tower: () => tower(() => go('map')), map: () => map(() => go('end')),
  // Act III
  lastday: () => lastday(() => go('coat')), coat: () => fight('coat', (b) => { finish(b); breather(rest(data.run)); go('doorstep'); }), doorstep: () => doorstep(() => go('places')), places: () => places(() => go('business')), business: () => business(() => go('wool')),
  wool: () => fight('wool', (b) => { finish(b); rest(data.run, true); go('spare'); }), spare: () => spare(() => go('mare')), mare: () => fight('mare', (b) => { finish(b); go('idea'); }), idea: () => idea(() => go('hoist')), hoist: () => hoist(() => go('end')),
  harness: () => harness(() => go('feet')), feet: () => fight('feet', (b) => { finish(b); breather(rest(data.run)); go('black9'); }), black9: () => black9(() => go('hut')), hut: () => hut(() => go('doubts')), doubts: () => fight('doubts', (b) => { finish(b); rest(data.run, true); go('stove'); }),
  stove: () => stove(() => go('echoes')), echoes: () => echoes(() => go('wind')), wind: () => fight('wind', (b) => { finish(b); go('warm9'); }), warm9: () => warm9(() => go('relay')), relay: () => relay(() => go('end')),
  duck10: () => duck10(() => go('corner')), corner: () => fight('corner', (b) => { finish(b); breather(rest(data.run)); go('sit10'); }), sit10: () => sit10(() => go('dots10')), dots10: () => dots10(() => go('box')), box: () => fight('box', (b) => { finish(b); rest(data.run, true); go('feast10'); }),
  feast10: () => feast10(() => go('theend')), theend: () => fight('theend', (b) => { finish(b); go('then10'); }), then10: () => then10(() => go('go10')), go10: () => go10(() => go('after10')), after10: () => after10(() => go('bed10')), bed10: () => bed10(() => go('end')),
  // Act II: the map, and then whichever realm you've chosen
  choose: () => choose(() => go(data.run.at)),
  quay: () => quay(() => go('crab')), crab: () => fight('crab', (b) => { finish(b); breather(rest(data.run)); go('flats'); }), flats: () => flats(() => go('knock')), knock: () => knock(() => go('keeper')),
  keeper: () => fight('keeper', (b) => { finish(b); rest(data.run, true); go('hearth'); }), hearth: () => hearth(() => go('maud')), maud: () => fight('maud', (b) => { finish(b); go('lamp'); }), lamp: () => lamp(() => go('end')),
  foot: () => foot(() => go('bones')), bones: () => fight('bones', (b) => { finish(b); breather(rest(data.run)); go('climb'); }), climb: () => climb(() => go('glass')),
  glass: () => fight('glass', (b) => { finish(b); rest(data.run, true); go('crypt'); }), crypt: () => crypt(() => go('face')), face: () => fight('face', (b) => { finish(b); go('vigil'); }), vigil: () => vigil(() => go('end')),
  notice: () => notice(() => go('suit')), suit: () => fight('suit', (b) => { finish(b); breather(rest(data.run)); go('town'); }), town: () => town(() => go('slayer')),
  slayer: () => fight('slayer', (b) => { finish(b); rest(data.run, true); go('hoard'); }), hoard: () => hoard(() => go('ingle')), ingle: () => fight('ingle', (b) => { finish(b); go('eye'); }), eye: () => eye(() => go('bed')), bed: () => bed(() => go('end')),
  citygate: () => citygate(() => go('arm')), arm: () => fight('arm', (b) => { finish(b); breather(rest(data.run)); go('street'); }), street: () => street(() => go('trial')), trial: () => trial(() => go('justice')),
  justice: () => fight('justice', (b) => { finish(b); rest(data.run, true); go('landing'); }), landing: () => landing(() => go('interest')), interest: () => fight('interest', (b) => { finish(b); go('longglass'); }), longglass: () => longglass(() => go('windows')), windows: () => windows(() => go('end')),
};
const HOME = () => (data.run.chapter > 9 ? 'duck10' : data.run.chapter > 8 ? 'harness' : data.run.chapter > 7 ? 'lastday' : data.run.chapter > 3 ? 'choose' : 'mountain');          // where to start if the page you were on has gone
export const PLACES = { mountain: 'on the mountain', torn: 'at the page after', tomb: 'in the tomb', leaving: 'on the way out', square: 'in Restwell', inn: 'at the inn', lamps: 'in the dark', camp: 'halfway up the hill', hill: 'on Bell Hill', lampside: 'at the great lamp',
  door: 'in front of two doors', road: 'on the South Road', bridge: 'on Highmarch Bridge', market: 'at the night market', cell: 'somewhere quiet', ward: 'at the House of the Dawn', hounds: 'at the far end of the ward', wings: 'backstage', stage: 'in the middle of the play', bow: 'at the end of the play',
  coach: 'at the stage door', wood: 'in the Long Wood', court: 'at the Evening Court', dinner: 'at the long table', study: 'at the end of a corridor', butler: 'with the butler', under: 'under the table', window: 'at pudding', tower: 'on the roof', map: 'in front of a map',
  choose: 'choosing a corner of the map', quay: 'at the end of the land', crab: 'at Mrs. Whelk’s', flats: 'on the bottom of the sea', knock: 'at the lighthouse door', keeper: 'with the Keeper', hearth: 'by the stove', maud: 'at the top of the lighthouse', lamp: 'on the harbor steps',
  foot: 'on the bottom step', bones: 'at Mr. Marrow’s stall', climb: 'on the stairs', glass: 'in the cathedral', crypt: 'under the altar', face: 'at the cathedral doors', vigil: 'at the top of the stairs',
  notice: 'at a gate that’s shut', suit: 'at the foot of the mountain', town: 'in Underfoot', slayer: 'where the snow starts', hoard: 'in the lost property', ingle: 'at the top of the mountain', eye: 'in the snow, with a friend', bed: 'sitting up late',
  citygate: 'at the gates of Aldermark', arm: 'being arrested', street: 'looking for a wig', trial: 'in the dock', justice: 'in court', landing: 'on the first landing', interest: 'in the tower', longglass: 'on the highest roof there is', windows: 'in a square full of shutters',
  lastday: 'on a hill, with sandwiches', coat: 'in a field of turnips', doorstep: 'on the doormat', places: 'at dinner', business: 'still at dinner', wool: 'on the lawn', spare: 'in the spare room', mare: 'fast asleep', idea: 'up very late', hoist: 'holding a rope',
  harness: 'on the front step', feet: 'in the foothills', black9: 'where the black starts', hut: 'at the Halfway Hut', doubts: 'having second thoughts', stove: 'with your feet up', echoes: 'listening', wind: 'on the ridge', warm9: 'where it won’t settle', relay: 'one step from the top',
  duck10: 'at the very top', corner: 'in the pitch dark', sit10: 'having a sit-down', dots10: 'looking up', box: 'being told to go to bed', feast10: 'at a midnight feast', theend: 'at the End', then10: 'on a clean page', go10: 'holding a pencil', after10: 'afterward', bed10: 'nearly asleep' };
export const place = (r) => (r.at === 'end' ? `at the end of Chapter ${NUMBER[r.chapter]}` : PLACES[r.at] || PLACES[HOME()]);
export const lastPage = () => ({ 2: end2, 3: end3, 8: end8, 9: end9, 10: end10 }[run().chapter] || { shore: endShore, steps: endSteps, stair: endStair, crown: endCrown }[run().realm] || end)();          // the last page of a chapter, which might be one out of an old ballad
function finish(b) { absorb(data.run, b); data.battle = null; }
export async function go(at) { const r = data.run; r.at = at; if (at !== 'lamps' && data.battle && data.battle.id !== at) data.battle = null; now.turn++; now.busy = false; untag(); save(); await STOPS[at](); }
// Open the book where it was left, or at the beginning for a hero who hasn't been in it yet.
export function openBook({ fresh = false } = {}) {
  if (fresh || !data.run) { data.run = newRun(data.hero, seed()); data.battle = null; }
  document.body.classList.remove('titled'); return go(STOPS[data.run.at] ? data.run.at : HOME());
}
export async function leave() { now.turn++; now.busy = false; closeSheet(); untag(); $('#hud').hidden = true; stage.light(0); aim('shut', 1300); await stage.close({ sound: snd }); }
export async function turnTo(id, near) { aim(near, 900); if (stage.shut > 0.5) await stage.open(id, { sound: snd }); else await stage.page(id, { sound: snd }); }
export function hud(chapter, name) {
  $('#hud').hidden = false; $('#hud').innerHTML = `<div class="where"><small>${chapter || ''}</small><b>${name || ''}</b></div><button data-act="card" aria-label="Character sheet">${ic('scroll-unfurled')}</button><button data-act="settings" aria-label="Sound, motion and difficulty">${ic('sound-on')}</button><button data-act="home" aria-label="Close the book">${ic('book-cover')}</button>`;
  Object.assign(globals, { card: () => { if (!modalOpen()) heroCard(data.battle ? data.battle.hero : data.run.hero, { run: data.run }); }, settings, home: () => { if (!now.busy) leave().then(title); }, pull });
}

// ---------------------------------------------------------------- the square at Restwell, which turns up on several pages
export const LAMPS = [[-3.55, -1.25], [3.6, -1.2], [-2.35, -1.65]];
export function dress(how, lit = 0) {          // how: dark, or anything else for the way it looked this morning
  const quick = 60; LAMPS.forEach(([x, z], i) => stage.put('post', x, z, { s: 0.72 }).enter(quick * i)); stage.statue = stage.add(LEGEND, how === 'dark' ? -0.35 : 0.4, -1.45, { size: 1.55, stone: true, color: '#a9a294' }); stage.statue.enter(0).then(() => snd('land'));
  const s = stage.statue, top = 0.5 + s.h; stage.bowl = stage.put('bowl', s.at[0], s.at[1] + 0.02, { y: top - 0.16, s: 0.62 }); stage.bowl.enter(420); if (how !== 'dark') stage.lamps(LAMPS.map(([x, z]) => [x, 2.32, z]), lit);
}
