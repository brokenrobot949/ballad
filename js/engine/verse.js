// Turns what happened into the ballad so far.
import { VERSES } from '../../data/chapter1.js';
import { VERSES as SECOND } from '../../data/chapter2.js';
import { VERSES as THIRD } from '../../data/chapter3.js';
import { PRONOUNS } from '../../data/past.js';
const big = (s) => s[0].toUpperCase() + s.slice(1);
const first = (h) => h.name.trim().split(/\s+/)[0];
const singer = (run) => { const p = PRONOUNS[run.hero.pro]; return (s) => s.replaceAll('{name}', first(run.hero)).replaceAll('{They}', big(p.they)).replaceAll('{they}', p.they).replaceAll('{them}', p.them).replaceAll('{their}', p.their).replaceAll('{themself}', p.them + 'self'); };
export const verses = (run) => ({ 2: second, 3: third }[run.chapter] || opening)(run).map((s) => s.map(singer(run)));
// All of it so far, a chapter at a time.
export const ballad = (run) => Array.from({ length: run.chapter }, (_, i) => i + 1).map((n) => verses(n === run.chapter ? run : { ...run, stand: '', said: {}, told: [], ...run.past[n], chapter: n }));
function opening(run) {
  const t = run.tale, V = VERSES, out = [V.mountain, V.gap, V.opening], had = (id) => run.help.includes(id);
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
