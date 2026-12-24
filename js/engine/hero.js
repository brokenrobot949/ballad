// A hero is a short list of choices. Every number on the sheet is worked out from them, here.
import { PEOPLES, PLAIN, HAIR, HAIR_COLORS, BEARDS, CLOAKS } from '../../data/peoples.js';
import { CLASSES, ABILITIES, SKILLS } from '../../data/classes.js';
import { BACKGROUNDS, VOWS, NAMES, PRONOUNS } from '../../data/past.js';
import { MOVES } from '../../data/moves.js';
import { PATHS } from '../../data/paths.js';
import { BOXES, TITLES } from '../../data/chapter3.js';
import { KEPT } from '../../data/shore.js';
import { SHAPES } from '../../data/chapter8.js';
import { int, pick } from './rng.js';

export const titleOf = (h) => (TITLES.find((t) => t.id === h.title)?.how || '{n}').replace('{n}', h.name.trim());          // what the butler called you
export const SPREAD = [3, 2, 1, 1, 0, -1];
// A level here is worth two in the full rules, so level 10 is as high as anyone goes.
const upTo = (h) => { const l = h.level || 1; return { l, full: l * 2, prof: 2 + Math.floor((l * 2 - 1) / 4), best: Math.min(2, Math.floor(l / 2)), next: Math.max(0, Math.min(3, Math.floor(l / 2) - 2)) }; };          // so there's always something: your best ability at 2 and 4, your next best at 6, 8 and 10, and your training in between
// From level 3, the attacks that cost nothing roll one more die.
export const practiced = (h, m) => { const l = h.level || 1; return l >= 3 && !h.old && m.use === 'action' && !!m.dmg && !m.cost && !m.once && !m.prop; };
export const diceFor = (h, m) => (practiced(h, m) ? m.dmg.replace(/^\d+/, (n) => +n + 1) : m.dmg);
export const sides = (d) => +d.split('d')[1], count = (d) => +d.split('d')[0];

export function blank(rng) { return { people: '', cls: '', past: '', vow: '', name: '', pro: 'they', level: 1, order: null, look: { build: 0, tone: 1, hair: 'shaggy', hairColor: 1, beard: 'none', outfit: 0, hat: -1, cloak: 'none' }, rng: rng >>> 0 }; }

// The specialty, and what it does. A hundred years ago (old) it was all just you, so it doesn't count there, and nor does anything else that you've picked up since.
export const pathOf = (h) => (!h.old && PATHS[h.path]) || {};
// Everything you know that takes up room. You can have six of them ready; anything that waits its turn, or came with you, is always there.
export const READY = 6;
export const known = (h) => { const c = CLASSES[h.cls], p = pathOf(h); return [...c.moves, ...(h.learned || []), ...(p.move ? [p.move] : [])]; };
export const beastly = (h) => 8 + 4 * (h.level || 1) + (pathOf(h).wild ? 8 : 0);          // how many Hit Points a bear has
export const layOf = (h) => 5 * (h.level || 1);          // Lay on Hands
export const smiteOf = (h) => `${2 + Math.floor((h.level || 1) / 4)}d8`;          // Divine Smite: one more die at 4 and 8
export const markOf = (h) => (known(h).includes('foeSlayer') ? 3 : 1);          // Hunter's Mark, in d6s
export const roomy = (id) => MOVES[id].use === 'auto';
export function readied(h) {
  const all = known(h), take = all.filter((id) => !roomy(id)); if (take.length <= READY) return all; const own = (h.ready || []).filter((id) => take.includes(id));
  const list = own.length ? own.slice(0, READY) : take.filter((id) => !CLASSES[h.cls].spareMoves.includes(id)).slice(0, READY); return all.filter((id) => roomy(id) || list.includes(id));
}

export function sheetOf(h) {
  const c = CLASSES[h.cls], p = PEOPLES[h.people], b = BACKGROUNDS[h.past], order = h.order || c.order, mod = {}, { l, full, prof, best, next } = upTo(h);
  order.forEach((a, i) => { mod[a] = SPREAD[i] + (i === 0 ? best : i === 1 ? next : 0); });
  const skills = [];
  for (const s of [...c.skills, ...b.skills, ...c.spare]) if (!skills.includes(s) && skills.length < 4) skills.push(s);
  const hp = c.die + (full - 1) * (c.die / 2 + 1) + mod.con * full + (h.people === 'dwarf' ? 2 * l : 0) + (h.prayer === 'strong' ? l : 0) + (pathOf(h).scales || 0) * l;
  const ac = c.armor.base + Math.min(c.armor.dex, mod.dex) + c.armor.shield + (h.old ? 3 : h.charm ? 1 : 0) + (h.hoard === 'scale' && !h.old ? 1 : 0);          // charm: your old cloak, which was never quite an ordinary one
  const moves = h.old ? [...c.epic] : readied(h); if (h.people === 'dragonborn' && !h.old) moves.push('breath'); if (h.hoard === 'jar' && !h.old) moves.push('jar'); if (h.boon && !h.old) moves.push(h.boon); moves.push('dodge');          // boon: something the Dark's been keeping for you
  return { mod, skills, hp, ac, prof, embers: 2 + l + (h.kept === 'flask' ? 1 : 0), moves, attack: mod[c.attack] + prof, color: c.color, gift: p.gift, size: p.size };
}
export const callName = (h, id) => (h.weapon && id === CLASSES[h.cls].main ? h.weapon : MOVES[id].name);          // the weapon you named goes by its name
const WITS = ['lore', 'insight', 'persuasion', 'deception', 'intimidation'];
const NIMBLE = ['athletics', 'acrobatics'], TALK = ['persuasion', 'intimidation'];
export const bestOf = (h, id) => (id === 'nimble' || id === 'best' ? (id === 'best' ? TALK : NIMBLE).map((k) => skillOf(h, k)).sort((a, c) => c.bonus - a.bonus)[0] : skillOf(h, id));      // some things can be done two ways, and you use the one you're better at
export function skillOf(h, id, s = sheetOf(h)) {                  // the bonus for a skill, and where it comes from
  const [name, a] = SKILLS[id], parts = [[ABILITIES[a], s.mod[a]]]; if (s.skills.includes(id)) parts.push(['Training', s.prof]);
  return { id, name, parts, bonus: parts.reduce((n, x) => n + x[1], 0), adv: [...(h.people === 'gnome' && WITS.includes(id) ? ['Cunning'] : []), ...((pathOf(h).keen || []).includes(id) ? [pathOf(h).name] : []), ...(BOXES[h.wear]?.keen.includes(id) ? [BOXES[h.wear].name] : [])] };
}

// The layers of the paper figure, from the back to the front. A layer is a name, or [name, color] to paint it.
export function figure(h) {
  const L = h.look, out = [], path = pathOf(h);
  if (!h.people) return out;
  const p = PEOPLES[h.people], c = h.cls && CLASSES[h.cls], tone = p.tones[L.tone % p.tones.length], hair = HAIR_COLORS[L.hairColor];
  if (path.back) out.push(...path.back);
  if (CLOAKS[L.cloak]) out.push(CLOAKS[L.cloak]);
  out.push([p.base[L.build], tone]);
  if (c) out.push(...((!h.plain && BOXES[h.wear]?.wear) || c.outfits[L.outfit])); else out.push(...PLAIN);
  if (p.hair && BEARDS[L.beard]) out.push([BEARDS[L.beard], hair]);
  if (p.hair && HAIR[L.hair]) out.push([HAIR[L.hair], hair]);
  for (const o of p.over || []) out.push([o, tone]);
  if (c && p.hair && L.hat >= 0) out.push(c.hats[L.hat]);
  if (p.plain) out.push(...p.plain);
  if (c && KEPT[h.kept]?.wear) out.push(...KEPT[h.kept].wear);          // something a friend saved for you
  if (path.pet) out.push(path.pet);
  if (c) out.push(...(path.hold || c.hold).map((l) => (SHAPES[h.shape] ? [Array.isArray(l) ? l[0] : l, SHAPES[h.shape].tint] : l)));          // whatever you carry changes color, once it's made up its mind
  return out;
}

export function rollName(o) { return `${pick(o, NAMES.first)} ${pick(o, NAMES.last)}`; }
export function randomLook(h, o) {
  const p = PEOPLES[h.people], c = CLASSES[h.cls], styles = Object.keys(HAIR), beards = Object.keys(BEARDS), cloaks = Object.keys(CLOAKS), L = h.look;
  L.build = int(o, 2); L.tone = int(o, p.tones.length); L.hair = styles[1 + int(o, styles.length - 1)]; L.hairColor = int(o, HAIR_COLORS.length); L.beard = L.build === 1 && int(o, 3) === 0 ? beards[1 + int(o, 3)] : 'none';
  L.outfit = int(o, c.outfits.length); L.hat = int(o, 3) === 0 ? int(o, c.hats.length) : -1; L.cloak = int(o, 2) ? cloaks[1 + int(o, cloaks.length - 1)] : 'none';
}
export function randomHero(o) {
  const h = blank(o.rng), any = (x) => pick(o, Object.keys(x));
  h.people = any(PEOPLES); h.cls = any(CLASSES); h.past = any(BACKGROUNDS); h.vow = any(VOWS); h.pro = any(PRONOUNS); randomLook(h, o); h.name = rollName(o);
  return h;
}
export const ready = (h) => !!(h.people && h.cls && h.past && h.vow && h.name);
