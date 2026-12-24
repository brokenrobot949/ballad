// Turns what happened into the ballad so far.
import { VERSES } from '../../data/chapter1.js';
import { VERSES as SECOND } from '../../data/chapter2.js';
import { PRONOUNS } from '../../data/past.js';
const big = (s) => s[0].toUpperCase() + s.slice(1);
const first = (h) => h.name.trim().split(/\s+/)[0];
const singer = (run) => { const p = PRONOUNS[run.hero.pro]; return (s) => s.replaceAll('{name}', first(run.hero)).replaceAll('{They}', big(p.they)).replaceAll('{they}', p.they).replaceAll('{them}', p.them).replaceAll('{their}', p.their); };
export const verses = (run) => (run.chapter === 2 ? second : opening)(run).map((s) => s.map(singer(run)));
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
