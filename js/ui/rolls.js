// Dice on the page and the sum written under them. The fights and the story share these.
import { $, ic, toast, snd } from './dom.js';
import { stage } from '../stage/stage.js';
import { wait, clock } from '../stage/anim.js';
import { audio } from '../audio.js';
import { MOVES } from '../../data/moves.js';
import { smiteOf } from '../engine/hero.js';

export const now = { busy: false, turn: 0, rolled: '', lines: [] };          // turn goes up whenever the page changes, so anything still waiting knows to stop
export const num = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
const WORDS = { attack: ['Hit', 'Miss'], defend: ['Dodged', 'You’re hit'], first: ['You’re first', 'You’re second'], death: ['Holding on', 'Fading'], check: ['Yes!', 'No'], big: ['', ''] };
export function reading(r) {
  const big = r.what === 'big', more = big && r.extra.length ? ` + ${r.extra.reduce((n, x) => n + x.n, 0)}<small>from ${r.extra.length} ${r.extra.length > 1 ? 'friends' : 'friend'}</small>` : r.extra.map((x) => ` + ${x.n}<small>${x.name}</small>`).join('');
  const parts = r.parts.filter((p) => p[1]).map(([n, v]) => ` ${num(v)}<small>${n}</small>`).join('') + more, word = r.what === 'attack' && r.nat === 20 ? 'Natural 20!' : (WORDS[r.what] || WORDS.check)[r.ok ? 0 : 1];
  const d = r.dmg && (r.what === 'defend' ? !r.ok : r.ok) ? `<span class="dm">${r.dmg.dice.map((x) => x.n).join(' + ')}${r.dmg.plus ? ' ' + num(r.dmg.plus) : ''} = <b>${r.dmg.dice.reduce((n, x) => n + x.n, 0) + r.dmg.plus}</b> damage</span>` : '';
  return `<div class="eq"><span class="sum"><b>${r.nat}</b>${parts}${parts ? ` = <b>${r.total}</b>` : ''}</span>${big ? '' : `<span class="vs">needs ${r.target}</span><span class="res ${r.ok ? 'ok' : 'no'}">${word}</span>`}</div>${r.mode || d ? `<div class="eq2">${r.mode ? `<span class="${r.mode}">${r.mode === 'adv' ? 'Advantage' : 'Disadvantage'}: ${r.why.join(', ')}</span>` : ''}${d}</div>` : ''}`;
}
export const read = () => `<div class="read" aria-live="polite">${now.rolled}${now.lines.length ? `<p>${now.lines.slice(-2).join(' ')}</p>` : ''}</div>`;
export function live() { const r = $('#sheet .read'); if (r) r.outerHTML = read(); }
export function wipe() { now.rolled = ''; now.lines = []; }
export function tell(html) { now.lines.push(html); live(); }

const thrown = (r) => [...r.d.map((n) => ({ s: 20, n, look: 'hero' })), ...r.extra.map((x) => ({ ...x, look: 'gold' })), ...(r.dmg ? r.dmg.dice.map((d) => ({ ...d, look: r.dmg.foe ? 'foe' : d.sneak ? 'gold' : 'bone' })) : [])];
function rest(r) { const use = r.d.indexOf(r.nat), n = r.d.length + r.extra.length, hurt = r.dmg && (r.what === 'defend' ? !r.ok : r.ok); stage.dice.forEach((d, i) => { const off = i < r.d.length ? i !== use : i >= n && !hurt; if (off) stage.dim(i); else stage.undim(d); }); stage.cheer(use); }
// What every roll looks like, wherever it happens.
export const SHARED = {
  async roll({ roll: r, again }) {
    if (again) { now.rolled = reading(r); live(); snd('block'); await wait(420); return; }
    if (r.fresh !== undefined && stage.dice.length >= r.d.length) await stage.rethrow(r.fresh, r.d[r.fresh], snd); else await stage.throwDice(thrown(r), { sound: snd });
    rest(r); now.rolled = reading(r); live(); if (r.nat === 20) { audio.good(); const d = stage.dice[r.d.indexOf(20)]; if (d) stage.burst(d.m.position, 'spark', 16, { up: 3, out: 3, size: 0.26 }); } else if (r.nat === 1) snd('no'); await wait(r.what === 'attack' || r.what === 'defend' ? 420 : 640);
  },
  async dice(e) { await stage.throwDice(e.dice.map((d) => ({ ...d, look: e.foe ? 'foe' : 'gold' })), { sound: snd }); now.rolled = `<div class="eq"><span class="sum">${e.dice.length > 1 || e.plus ? e.dice.map((d) => d.n).join(' + ') + (e.plus ? ' ' + num(e.plus) : '') + ' = ' : ''}<b>${e.dice.reduce((n, d) => n + d.n, 0) + e.plus}</b></span><span class="vs">${e.label}</span></div>`; live(); await wait(420); },
  async insp({ on, vow }) { if (on) { toast(`${ic('round-star')} <b>You kept your vow.</b> ${vow}. You have Inspiration: roll any d20 again.`, 3400); audio.good(); if (stage.hero) stage.burst(stage.hero.chest(), 'star', 8, { up: 3, out: 1.6, g: 3 }); await wait(500); } },
  async gift({ name, text }) { toast(`<b>${name}.</b> ${text}`, 3000); audio.good(); if (stage.hero) stage.burst(stage.hero.chest(), 'spark', 10); await wait(420); },
};
// Act out a list of events, one after another, unless the page changes under them.
export async function play(ev, acts) {
  const mine = now.turn; now.busy = true; $('#sheet .page')?.classList.add('busy'); $('#over').classList.add('busy');
  for (const e of ev) { const f = acts[e.t] || SHARED[e.t]; if (f) await f(e); if (mine !== now.turn) return false; }
  clock.speed = 1; now.busy = false; $('#sheet .page')?.classList.remove('busy'); $('#over').classList.remove('busy'); return true;
}
// The question that comes up when a roll could still be better.
const EXTRA = { boonAim: () => 'Combat Prowess: no, it hits', boonFate: () => 'Boon of Fate: add 2d4', indomitable: () => 'Indomitable: roll again, and add your level', stroke: () => 'Stroke of Luck: no, it’s a 20', muse: (m) => `${m.name}: add 1d8`, shield: () => 'Cast Shield: +5 to defend', uncanny: () => 'Uncanny Dodge: half the damage', deflect: (m) => `${m.name}: 2d8 less, and more`, cutting: (m) => `${m.name}: 2d8 less, and more`, parry: (m) => `${m.name}: 2d8 less, and more`, smite: (m, h) => `${m.name}: ${smiteOf(h)} more`, clear: (m) => `${m.name}: half the damage, and you’re Far`, rebuke: (m, h) => `${m.name}: it takes 1d10 + ${h.level}`, counter: (m) => `${m.name}: no, it doesn’t`, seeking: (m) => `${m.name}: roll it again` };
export const second = (r, w = ['insp'], free = false, h = null) => `${read()}<div class="stack">${w.filter((k) => EXTRA[k]).map((k) => `<button class="btn blue" data-act="pick" data-k="${k}">${ic(MOVES[k].icon)} ${EXTRA[k](MOVES[k], h)} <span class="cost">${k.startsWith('boon') ? 'boon' : k === 'indomitable' || k === 'stroke' ? 'once' : k === 'muse' && free ? 'free' : ic('small-fire').repeat(MOVES[k].cost || 1)}</span></button>`).join('')}${w.includes('insp') ? `<button class="btn gold" data-act="pick" data-k="insp">${ic('round-star')} Use Inspiration: roll it again</button>` : ''}<button class="btn quiet" data-act="pick" data-k="keep">${w.includes('smite') ? 'No, just hit it' : `Leave it at ${r.what === 'death' ? r.nat : r.total}`}</button></div>`;
