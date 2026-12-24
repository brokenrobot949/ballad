// A robot player for testing the real game in a browser. The game never loads this. In the browser's console:
//   T = await import('/tools/robot.js')
//   T.at('square', { cls: 'wizard' })          open the book at any page, with any hero
//   T.at('market', { cls: 'rogue' }, (run) => { run.friends.push('pockets'); })          a page from Chapter Two starts with a hero who has finished Chapter One
//   T.fast(6); T.play('end')                   click through by itself until that page, choosing at random
//   T.report()                                 which pages it saw, anything that went wrong, and any button too small to tap
// Page names are the ones in js/ui/book.js. It writes over the save on this computer, so don't use it where you're playing for real.
import { data, save } from '../js/save.js';
import { blank } from '../js/engine/hero.js';
import { newRun, turnChapter } from '../js/engine/story.js';
import { pathsFor } from '../data/paths.js';
import { CLASSES } from '../data/classes.js';
import { openBook } from '../js/ui/book.js';
import { stage } from '../js/stage/stage.js';
import { clock } from '../js/stage/anim.js';
import { now } from '../js/ui/rolls.js';
export { data, stage, now, clock };
export const seen = [], wrong = [], small = new Set(), wide = new Set();
addEventListener('error', (e) => wrong.push(`${e.message} ${(e.error?.stack || '').slice(0, 300)}`)); addEventListener('unhandledrejection', (e) => wrong.push(String(e.reason?.stack || e.reason).slice(0, 400)));
const ready = async () => { while (!stage.cam || document.querySelector('#loading')) await new Promise((r) => setTimeout(r, 100)); };
const TWO = ['door', 'road', 'bridge', 'market', 'cell', 'ward', 'hounds', 'wings', 'stage', 'bow'];
export async function at(page, o = {}, more = () => {}) {
  const then = o.then || (() => {}); o = { ...o }; delete o.then; more ||= () => {}; await ready(); stop(); const hero = { ...blank(7), people: 'elf', cls: 'fighter', past: 'baker', vow: 'small', name: 'Wren Ashdown', pro: 'they', ...o }, one = newRun(hero, 42 + Math.floor(Math.random() * 1e6)), two = TWO.includes(page); let run = one;
  if (two) { Object.assign(one, { at: 'end', friends: ['bram'], help: ['posy', 'bram'], big: { tier: 'day', total: 31 }, tale: { hill: { end: 'mercy' }, tomb: { end: 'beat' } } }); one.hero.level = 2; one.hero.learned = [CLASSES[hero.cls].learn[0]]; more(one); run = turnChapter(one); if (page !== 'door') run.hero.path = o.path || pathsFor(hero.cls)[0].id; } run.at = page; if (!two) more(run); else then(run);
  Object.assign(data, { hero, run, battle: null, draft: null, step: 0 }); data.settings = { music: 0, sfx: 0, still: false, diff: 'hero' }; save(); document.querySelector('#title').hidden = true; openBook(); return page;
}
export const tap = (q) => { const e = document.querySelector('#sheet ' + q); if (!e) return 'nothing there: ' + q; e.click(); return e.innerText.slice(0, 60); };
export const fast = (n) => Object.defineProperty(clock, 'speed', { configurable: true, get: () => n, set() {} }), slow = () => Object.defineProperty(clock, 'speed', { configurable: true, writable: true, value: 1 });
let timer = 0; export const stop = () => clearInterval(timer);
function look() { for (const e of document.querySelectorAll('button:not(:disabled)')) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) small.add(`${e.dataset.act}: ${e.innerText.slice(0, 24)} ${Math.round(r.width)}x${Math.round(r.height)}`); } const p = document.querySelector('#sheet .page'); if (p && p.scrollWidth > p.clientWidth + 1) wide.add(data.run.at + ' ' + (data.battle?.phase || '')); }
export function play(until = 'end', { walk = 0.25, avoid = [] } = {}) {
  stop(); let quiet = 0; const skip = ['skip', 'no', 'back', 'inn', 'name', 'team', 'again', 'home', 'new', 'song', ...(Math.random() < 0.5 ? [] : ['trunk', 'six']), ...avoid], rnd = (l) => l[Math.floor(Math.random() * l.length)];
  timer = setInterval(() => {
    const r = data.run; if (seen.at(-1) !== r.at) seen.push(r.at); if (r.at === until && !now.busy) { stop(); seen.push('there'); return; } if (now.busy) return; const s = document.querySelector('#sheet'); if (s.hidden) { if (++quiet === 140) seen.push('stuck at ' + r.at); return; } quiet = 0; look();
    const flap = [...document.querySelectorAll('#over .lift')]; if (flap.length && s.querySelector('[data-act=spot]') && Math.random() < 0.3) { rnd(flap).click(); return; }
    const all = [...s.querySelectorAll('[data-act]:not(:disabled)')].filter((e) => !skip.includes(e.dataset.act)), by = (a) => all.filter((e) => e.dataset.act === a);
    const e = rnd(by('def')) || rnd(by('hold')) || rnd(by('pick')) || (Math.random() < 0.5 && rnd(by('mate'))) || (Math.random() < walk && rnd(by('walk'))) || rnd(by('do').filter((x) => x.dataset.id !== 'dodge')) || rnd(by('endt')) || rnd(all); if (e) e.click();
  }, 70); return 'off it goes';
}
// Plays the whole book over and over with different heroes and says how it went.
export async function tour(heroes, from = 'mountain', secs = 150) {
  const out = []; fast(12); for (const o of heroes) { seen.length = 0; const w = wrong.length; await at(from, o); await new Promise((r) => setTimeout(r, 1500)); play('end'); const t = Date.now(); while (seen.at(-1) !== 'there' && Date.now() - t < secs * 1000) await new Promise((r) => setTimeout(r, 200)); stop(); const r = data.run; out.push(`${o.people} ${o.cls}: ${seen.join(' ')} | ${Math.round((Date.now() - t) / 1000)}s, rolled ${r.big?.total} ${r.big?.tier}, helped by ${r.help.join(' ')}${wrong.length > w ? ' | WRONG ' + wrong.slice(w).join(' // ') : ''}`); }
  slow(); return out;
}
export const report = () => ({ seen, wrong, small: [...small], wide: [...wide], at: data.run?.at, sheet: document.querySelector('#sheet').innerText.slice(0, 160) });
