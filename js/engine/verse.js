// Turns what happened into the ballad so far.
import { VERSES } from '../../data/chapter1.js';
import { VERSES as SECOND } from '../../data/chapter2.js';
import { VERSES as THIRD } from '../../data/chapter3.js';
import { VERSES as SHORE } from '../../data/shore.js';
import { VERSES as STEPS } from '../../data/steps.js';
import { VERSES as STAIR } from '../../data/stair.js';
import { VERSES as CROWN } from '../../data/crown.js';
import { VERSES as EIGHTH } from '../../data/chapter8.js';
import { VERSES as NINTH } from '../../data/chapter9.js';
import { VERSES as TENTH } from '../../data/chapter10.js';
import { PRONOUNS } from '../../data/past.js';
const big = (s) => s[0].toUpperCase() + s.slice(1);
const first = (h) => h.name.trim().split(/\s+/)[0];
const singer = (run) => { const p = PRONOUNS[run.hero.pro]; return (s) => s.replaceAll('*', '').replaceAll('{name}', first(run.hero)).replaceAll('{They}', big(p.they)).replaceAll('{they}', p.they).replaceAll('{them}', p.them).replaceAll('{their}', p.their).replaceAll('{themself}', p.them + 'self').replaceAll('{pal}', run.pal || 'a friend'); };
const REALM = { shore, steps, stair, crown };          // chapters Four to Seven are wherever you went
export const verses = (run) => (run.chapter === 10 ? tenth : run.chapter === 9 ? ninth : run.chapter === 8 ? eighth : run.chapter > 3 ? REALM[run.realm] || (() => []) : { 2: second, 3: third }[run.chapter] || opening)(run).map((s) => s.map(singer(run)));
// All of it so far, a chapter at a time.
const found = (run) => [run, ...Object.values(run.past || {})].some((p) => p.flags?.strips);          // once you've read the missing verse, it goes in the gap
export const chapterOf = (run, n) => (n === run.chapter ? { ...run } : { ...run, found: found(run), stand: '', said: {}, told: [], realm: '', ...run.past[n], chapter: n });          // the way things stood at the end of an earlier chapter
export const ballad = (run) => Array.from({ length: run.chapter }, (_, i) => verses(chapterOf(run, i + 1)));
function opening(run) {
  const t = run.tale, V = VERSES, out = [V.mountain, run.found ? STEPS.found : V.gap, V.opening], had = (id) => run.help.includes(id);
  if (t.tomb) out.push([...V.tomb[t.tomb.approach], ...V.tomb[t.tomb.end === 'beat' && t.tomb.rose ? 'rose' : t.tomb.end]]);
  const met = ['posy', 'keep', 'bram', 'mayor', 'pockets'].find((id) => had(id) && !(id === 'pockets' && t.tomb?.end === 'mercy')); if (run.done.includes('inn')) out.push([...V.town[met || 'none'], ...V.town[had('marlo') ? 'marlo' : 'laughed']]);
  if (t.lamps) out.push([...V.lamps[t.lamps.approach], ...V.lamps[t.lamps.end === 'lost' ? 'lost' : t.lamps.props.includes('lamp') ? 'lamp' : 'beat']]);
  if (t.hill) out.push([...V.hill[t.hill.approach], ...V.hill[t.hill.end]]);
  if (run.big) out.push([...V.big[run.big.dice >= 6 ? 'many' : run.big.dice >= 3 ? 'some' : 'few'], ...V.big[run.big.tier]]);
  return out;
}
function second(run) {
  const V = SECOND, t = run.tale, said = run.said || {}, out = [V.road];
  if (t.bridge) out.push([...V.bridge[t.bridge.approach], ...V.bridge[t.bridge.end]]);
  const yes = (id) => said[id]?.ok, met = [['nib', 'nib'], ['kettle2', said.kettle2?.cid === 'mine' ? 'keep' : 'kettle'], ['marlo2', 'marlo'], ['queue', 'queue'], ['contest', 'flitch'], ['pockets2', 'pockets'], ['captain', 'captain']].find(([id]) => yes(id)); if (said.nine) out.push([...V.market[met ? met[1] : 'none'], ...V.market[run.flags.caught ? 'caught' : 'free']]);
  if (said.escape) out.push([...V.cell[said.escape.cid], ...V.cell[said.escape.ok ? 'yes' : 'no']]);
  if (said.tam) out.push([...V.ward[said.tam.cid], ...V.ward.end]);
  if (t.hounds) out.push([...V.hounds[t.hounds.approach], ...V.hounds[t.hounds.end]]);
  if (t.stage) out.push([...V.stage[t.stage.approach], ...V.stage[t.stage.end]]);
  if (run.big) out.push([...V.bow[run.stand || 'true'], ...V.bow[run.big.tier]]);
  return out;
}
function third(run) {
  const V = THIRD, t = run.tale, said = run.said || {}, out = [V.ride];
  if (t.wood) out.push([...V.wood[t.wood.approach], ...V.wood[t.wood.end]]);
  if (said.soup) { const met = ['gardener', 'inky', 'cook', 'gallery', 'clock', 'kettle3', 'pockets3', 'cloaks'].find((id) => said[id]?.ok); out.push([...V.court[met || 'none'], ...V.court[run.told.length ? 'told' : 'kept']]); }
  if (run.flags.letters) out.push(V.letters);
  if (t.butler) out.push([...V.butler[t.butler.approach], ...V.butler[t.butler.end]]);
  if (t.window) out.push([...V.window[t.window.approach], ...V.window[t.window.end]]);
  if (run.big) out.push([...V.fire[run.stand || 'tell'], ...V.fire[run.big.tier]]);
  return out;
}
function eighth(run) {
  const V = EIGHTH, t = run.tale, said = run.said || {}, f = run.flags, out = [V.last];
  if (t.coat) out.push([...V.coat[t.coat.approach], ...V.coat[t.coat.end]]);
  if (said.mat) out.push(V.mat[said.mat.ok ? 'ok' : 'no']);
  if (f.table) out.push(V.table[f.table]);
  if (said.business) out.push(V.asked[said.business.ok ? 'ok' : 'no']);
  if (t.wool) out.push([...V.wool[t.wool.approach], ...V.wool[t.wool.end]]);
  if (t.mare) out.push([...V.mare[t.mare.approach], ...V.mare[t.mare.end]]);
  if (run.big) out.push([...V.over[run.stand || 'stay'], ...V.over[run.big.tier]]);
  return out;
}
function ninth(run) {
  const V = NINTH, t = run.tale, said = run.said || {}, f = run.flags, out = [V.sleigh], here = ['bram9', 'dorrie9', 'gloam9', 'pal9', 'mare9', 'pockets9'].filter((id) => said[id]);
  if (t.feet) out.push([...V.feet[t.feet.approach], ...V.feet[t.feet.end]]);
  if (here.length) out.push(V.black[here.some((id) => said[id].ok) ? 'some' : 'none']);
  if (said.thaw9) out.push(V.hut[said.thaw9.ok ? 'ok' : 'no']);
  if (t.doubts) out.push([...V.doubts[t.doubts.approach], ...V.doubts[t.doubts.end]]);
  if (f.echoes) out.push(V.echoes[f.echoes]);
  if (t.wind) out.push([...V.wind[t.wind.approach], ...V.wind[t.wind.end]]);
  if (run.big) out.push([...V.top[run.stand || 'stay'], ...V.top[run.big.tier]]);
  return out;
}
function tenth(run) {
  const V = TENTH, t = run.tale, said = run.said || {}, f = run.flags, out = [V.duck], asked = ['sorry10', 'lamps10', 'night10', 'bram10', 'gloam10', 'things10', 'pockets10'].filter((id) => said[id]);
  if (t.corner) out.push([...V.corner[t.corner.approach], ...V.corner[t.corner.end]]);
  if (asked.length) out.push(V.sit[asked.some((id) => said[id].ok) ? 'some' : 'none']);
  if (f.dots) out.push(V.dots[f.dots]);
  if (t.box) out.push([...V.box[t.box.approach], ...V.box[t.box.end]]);
  if (f.feast) out.push(V.feast);
  if (t.theend) out.push([...V.theend[t.theend.approach], ...V.theend[t.theend.end]]);
  if (run.big) out.push([...V.last[run.stand || 'dawn'], ...V[run.stand || 'dawn'][run.big.tier]], V.good);
  return out;
}
function shore(run) {
  const V = SHORE, t = run.tale, said = run.said || {}, f = run.flags, out = [V.tide], stop = (l) => [l[0], l[1].replace(/;$/, '.')];
  if (t.crab) out.push([...V.crab[t.crab.approach], ...V.crab[t.crab.end]]);
  const met = ['margaret', 'nessa', 'post', 'wrecker', 'whale', 'kettle4'], here = met.filter((id) => said[id]), kind = here.filter((id) => said[id].ok); if (here.length) out.push([...V.flats[kind[0] || 'none'], ...(kind[1] ? stop(V.flats[kind.at(-1)]) : V.flats.end)]);
  if (f.knock) out.push(V.knock[f.knock]);
  if (t.keeper) out.push([...V.keeper[t.keeper.approach], ...V.keeper[t.keeper.end]]);
  if (said.why) out.push(V.name);
  if (t.maud) out.push([...V.maud[t.maud.approach], ...V.maud[t.maud.end]]);
  if (run.big) out.push([...V.boats[run.stand || 'keep'], ...V.boats[run.big.tier]]);
  return out;
}
function steps(run) {
  const V = STEPS, t = run.tale, said = run.said || {}, f = run.flags, out = [V.stairs], stop = (l) => [l[0], l[1].replace(/;$/, '.')];
  if (t.bones) out.push([...V.bones[t.bones.approach], ...V.bones[t.bones.end]]);
  const here = ['goose', 'knees', 'twins', 'mason', 'tally', 'down'].filter((id) => said[id]), kind = here.filter((id) => said[id].ok); if (here.length) out.push([...V.climb[kind[0] || 'none'], ...(kind[1] ? stop(V.climb[kind.at(-1)]) : V.climb.end)]);
  if (t.glass) out.push([...V.glass[t.glass.approach], ...V.glass[t.glass.end]]);
  if (f.strips) out.push(V.strips);
  if (t.face) out.push([...V.face[t.face.approach], ...V.face[t.face.end]]);
  if (run.big) out.push([...V.lights[run.stand || 'open'], ...V.lights[run.big.tier]]);
  return out;
}
function crown(run) {
  const V = CROWN, t = run.tale, f = run.flags, out = [V.city];
  if (t.arm) out.push([...V.arm[t.arm.approach], ...V.arm[t.arm.end]]);
  if (f.robe) out.push(V.swap[f.robe]);
  if (f.plea) out.push(V.paper);
  if (t.justice) out.push([...V.justice[t.justice.approach], ...V.justice[t.justice.end]]);
  if (t.interest) out.push([...V.interest[t.interest.approach], ...V.interest[t.interest.end]]);
  if (f.duck) out.push(V.duck);
  if (run.big) out.push([...V.windows[run.stand || 'pay'], ...V.windows[run.big.tier]]);
  return out;
}
function stair(run) {
  const V = STAIR, t = run.tale, f = run.flags, out = [V.dragon], stop = (l) => [l[0], l[1].replace(/;$/, '.')], L = f.off ? run.load || [] : [];
  if (t.suit) out.push([...V.suit[t.suit.approach], ...V.suit[t.suit.end]]);
  if (L.length > 2) out.push([...V.pack[L[1]], ...stop(V.pack[L[2]])]); if (L.length) out.push([...V.pack[L[0]], ...V.pack.end]);
  if (t.slayer) out.push([...V.slayer[t.slayer.approach], ...V.slayer[t.slayer.end]]);
  if (t.ingle) out.push([...V.top[t.ingle.approach], ...V.top[t.ingle.end]]);
  if (f.truth) out.push(V.eye);
  if (run.big) out.push([...V.bed[run.stand || 'turns'], ...V.bed[run.big.tier]]);
  return out;
}
