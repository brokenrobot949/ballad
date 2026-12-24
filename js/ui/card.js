// The character sheet.
import { modal, redrawModal, esc, ic, img, plus } from './dom.js';
import { sheetOf, skillOf, figure, callName, known, beastly, practiced, diceFor, titleOf, layOf, smiteOf, markOf } from '../engine/hero.js';
import { PATHS } from '../../data/paths.js';
import { KEPT } from '../../data/shore.js';
import { PRAYERS } from '../../data/steps.js';
import { TREASURE } from '../../data/stair.js';
import { LOANS } from '../../data/crown.js';
import { SHAPES } from '../../data/chapter8.js';
import { PEOPLES } from '../../data/peoples.js';
import { CLASSES, ABILITIES } from '../../data/classes.js';
import { BACKGROUNDS, VOWS } from '../../data/past.js';
import { MOVES, FRIENDS } from '../../data/moves.js';
// A move's words with this hero's numbers in. {m}: their best ability. {s}: Strength. {d}: Dexterity. {w}, {c}: Wisdom, Charisma. {b}: a bear's Hit Points. {L}: their level. {y}: Lay on Hands. {t}: Divine Smite. {k}: Hunter's Mark. {f}: what a dragon in the family's worth. {o}: and an oath.
export const fillMove = (h, text, id) => { const s = sheetOf(h), m = MOVES[id], t = m && practiced(h, m) ? text.replaceAll(m.dmg, diceFor(h, m)) : text; return t.replaceAll('{w}', s.mod.wis).replaceAll('{c}', s.mod.cha).replaceAll('{L}', h.level || 1).replaceAll('{y}', layOf(h)).replaceAll('{t}', smiteOf(h)).replaceAll('{k}', `${markOf(h)}d6`).replaceAll('{f}', 2 * (h.level || 1)).replaceAll('{o}', PATHS.devotion.halo).replaceAll('{m}', s.mod[CLASSES[h.cls].attack]).replaceAll('{s}', s.mod.str).replaceAll('{d}', s.mod.dex).replaceAll('{b}', beastly(h)).replaceAll('{h}', (PATHS[h.path]?.mend || 2) + h.level); };
export const useName = { action: 'Action', bonus: 'Bonus action', free: 'Free', auto: 'Reaction' };
export function heroCard(h, { swap = null, run = null } = {}) {
  let held = '';
  const draw = () => {
    const s = sheetOf(h), c = CLASSES[h.cls], p = PEOPLES[h.people], b = BACKGROUNDS[h.past], v = VOWS[h.vow], w = PATHS[h.path], rest = known(h).filter((id) => !s.moves.includes(id));
    return `<div class="who">${img(figure(h), 'big')}<div><h2>${esc(h.name || 'Nobody yet')}</h2>${h.title ? `<p class="sub titled">${esc(titleOf(h))}</p>` : ''}<p class="sub">${p.name} ${c.name}${w ? ` · ${w.name}` : ''} · level ${h.level || 1}</p><p class="vitals"><span>${ic('hearts')} ${s.hp}</span><span>${ic('shield')} ${s.ac}</span><span>${ic('small-fire')} ${s.embers}</span></p></div></div>
      <div class="abil">${Object.keys(ABILITIES).map((a) => `<${swap ? 'button data-act="ab" data-a="' + a + '"' : 'div'} class="ab ${held === a ? 'sel' : ''}"><b>${plus(s.mod[a])}</b><small>${ABILITIES[a]}</small></${swap ? 'button' : 'div'}>`).join('')}</div>
      ${swap ? `<p class="hint">${held ? `Now tap another to trade it with ${ABILITIES[held]}.` : 'These suit your class. Tap two to trade them.'}</p>` : ''}
      <h4>Good at</h4><p class="tags">${s.skills.map((k) => { const x = skillOf(h, k, s); return `<span>${x.name} <b>${plus(x.bonus)}</b></span>`; }).join('')}</p>
      ${w ? `<h4>Your calling</h4><p><b>${w.name}.</b> ${fillMove(h, w.does)}</p>` : ''}
      <h4>From your people</h4><p><b>${p.gift[0]}.</b> ${p.gift[1]}</p>
      ${v ? `<h4>Your vow</h4><p><b>${v.name}.</b> Keep it and you earn Inspiration, which lets you roll any d20 again.</p>` : ''}
      ${KEPT[h.kept] ? `<h4>From an old friend</h4><p><b>${KEPT[h.kept].name}.</b> ${KEPT[h.kept].does}</p>` : ''}
      ${PRAYERS[h.prayer] ? `<h4>Somebody asked</h4><p><b>${PRAYERS[h.prayer].name}</b> ${PRAYERS[h.prayer].does}</p>` : ''}
      ${TREASURE[h.hoard] ? `<h4>Off the dragon’s shelf</h4><p><b>${TREASURE[h.hoard].name}.</b> ${TREASURE[h.hoard].does}</p>` : ''}
      ${LOANS[h.lent] ? `<h4>It’s a lend</h4><p><b>${LOANS[h.lent].name}.</b> ${LOANS[h.lent].does}</p>` : ''}
      ${SHAPES[h.shape] ? `<h4>What you fight with</h4><p><b>${SHAPES[h.shape].name}.</b> ${SHAPES[h.shape].does}</p>` : ''}
      ${run && run.friends.length ? `<h4>With you</h4><p>${run.friends.map((f) => FRIENDS[f].name).join(' and ')}.</p>` : ''}
      ${b ? `<h4>${run && !run.flags.keep ? 'Lost, a hundred years ago' : 'In your pocket'}</h4><p>${b.keep[0].toUpperCase() + b.keep.slice(1)}. You grew up in ${b.place}.</p>` : ''}
      <h4>In a fight</h4><dl class="mlist">${s.moves.map((id) => { const m = MOVES[id]; return `<dt>${ic(m.icon)} ${esc(callName(h, id))} <small>${useName[m.use]}${m.cost ? ` · ${m.cost} Ember${m.cost > 1 ? 's' : ''}` : ''}</small></dt><dd>${fillMove(h, m.text, id)}</dd>`; }).join('')}</dl>${rest.length ? `<h4>Not ready just now</h4><p>${rest.map((id) => MOVES[id].name).join(', ')}. You can swap your six when you make camp.</p>` : ''}`;
  };
  modal(draw(), { ab: ({ a }) => { if (!held) held = a; else { if (held !== a) { const o = [...(h.order || CLASSES[h.cls].order)], i = o.indexOf(held), j = o.indexOf(a); [o[i], o[j]] = [o[j], o[i]]; h.order = o; swap(); } held = ''; } redrawModal(draw()); } });
}
