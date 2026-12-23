// Turns what happened into the ballad so far.
import { VERSES } from '../../data/chapter1.js';
import { PRONOUNS } from '../../data/past.js';
const big = (s) => s[0].toUpperCase() + s.slice(1);
const first = (h) => h.name.trim().split(/\s+/)[0];
export function verses(run) {
  const p = PRONOUNS[run.hero.pro], t = run.tale, V = VERSES, out = [V.mountain, V.gap, V.opening], had = (id) => run.help.includes(id);
  const fill = (s) => { const x = s.replaceAll('{name}', first(run.hero)).replaceAll('{They}', big(p.they)).replaceAll('{they}', p.they).replaceAll('{them}', p.them).replaceAll('{their}', p.their); return x; };
  if (t.tomb) out.push([...V.tomb[t.tomb.approach], ...V.tomb[t.tomb.end === 'beat' && t.tomb.rose ? 'rose' : t.tomb.end]]);
  const met = ['posy', 'keep', 'bram', 'mayor', 'pockets'].find((id) => had(id) && !(id === 'pockets' && t.tomb?.end === 'mercy')); if (run.done.includes('inn')) out.push([...V.town[met || 'none'], ...V.town[had('marlo') ? 'marlo' : 'laughed']]);
  if (t.lamps) out.push([...V.lamps[t.lamps.approach], ...V.lamps[t.lamps.end === 'lost' ? 'lost' : t.lamps.props.includes('lamp') ? 'lamp' : 'beat']]);
  if (t.hill) out.push([...V.hill[t.hill.approach], ...V.hill[t.hill.end]]);
  if (run.big) out.push([...V.big[run.big.dice >= 6 ? 'many' : run.big.dice >= 3 ? 'some' : 'few'], ...V.big[run.big.tier]]);
  return out.map((s) => s.map(fill));
}
