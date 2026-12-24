// Plays the book many times over with a sensible player, to see how hard it is.
// node tools/sim.mjs [how many] [class|people|diff|big]          Chapter One
// node tools/sim.mjs [how many] [path|people2|diff2|big2]        Chapter Two (after a quick Chapter One)      run tables side by side to save time
import { randomHero, sheetOf } from '../js/engine/hero.js';
import { newBattle, approach, start, act, moves, mates, mate, step, walk, endTurn, defend, choose, hold, edge, intent, diceOf, foeOf } from '../js/engine/battle.js';
import { newRun, spots, choices, pick, choose as rethink, rest, absorb, learn, lessons, bigRoll, helpers, turnChapter, takePath, stand, lift, levelUp } from '../js/engine/story.js';
import { verses } from '../js/engine/verse.js';
import { CLASSES } from '../data/classes.js';
import { PATHS, pathsFor } from '../data/paths.js';
import { PEOPLES } from '../data/peoples.js';
import { FIGHTS } from '../data/fights.js';
import { DIFF } from '../data/foes.js';
const avg = (d) => { const [n, s] = d.split('d').map(Number); return n * (s + 1) / 2; };
export function fightOut(b, seed, { peace = false, way = '', trace = null } = {}) {
  const seen = new Set(), go = (ev) => { if (trace) trace(ev, b); ev.forEach((e) => seen.add(e.t)); let g = 0; while (b.phase === 'choose' && g++ < 5) { const w = b.wait.ways, how = w.includes('shield') ? 'shield' : w.includes('uncanny') ? 'uncanny' : w.includes('insp') && b.wait.roll.target - b.wait.roll.total < 9 ? 'insp' : 'keep', e2 = choose(b, how); if (trace) trace(e2, b); e2.forEach((e) => seen.add(e.t)); } };
  if (b.phase === 'scene') { const all = Object.keys(FIGHTS[b.id].approach); go(approach(b, way || all[seed % all.length])); } go(start(b)); let turns = 0;
  while (b.phase !== 'over') {
    if (++turns > 500) throw new Error('stuck in ' + b.phase); if (b.phase === 'defend') { go(defend(b)); continue; } if (b.phase === 'death') { go(hold(b)); continue; } if (b.phase !== 'you') throw new Error('odd phase ' + b.phase);
    const y = b.you, s = sheetOf(b.hero), F = foeOf(b), hurt = y.hp / y.max, heavy = intent(b).heavy, melee = s.moves.some((id) => id !== 'breath' && moves(b).find((m) => m.id === id)?.near);
    for (const f of mates(b)) { const c = f.cards.filter((x) => x.ok).sort((a, d) => (d.cover && hurt < 0.6 ? 9 : d.prone ? 4 : d.dmg ? 3 : d.guard ? 2 : 1) - (a.cover && hurt < 0.6 ? 9 : a.prone ? 4 : a.dmg ? 3 : a.guard ? 2 : 1))[0]; if (c && b.phase === 'you') go(mate(b, c.id)); } if (b.phase !== 'you') continue;
    const st = step(b); if (st?.ok && st.id === 'closeIn' && melee && y.action) { go(walk(b)); continue; } if (st?.ok && st.id === 'fallBack' && !y.action && heavy && (!st.swing || hurt < 0.8)) { go(walk(b)); continue; }
    const can = moves(b).filter((m) => m.ok), worth = (m) => {
      if (m.mercy) return peace ? 99 : 0; if (m.free) return 40; if (m.warm) return y.action ? 23 : 1.5; if (m.healTo) return hurt < 0.35 ? 31 : 0; if (m.heal) return hurt <= 0.55 ? 30 : 0; if (m.ward) return b.round <= 2 ? 24 : 0; if (m.line) return y.embers > 1 ? 5 : 2; if (m.double) return heavy || y.embers > 2 ? 6 : 0; if (m.steal) return heavy ? 26 : 4; if (m.shrink) return y.action ? 23.5 : 5; if (m.coat) return y.action && !b.far ? 21 : 0; if (m.dark) return y.action && y.embers > 1 && !y.hidden ? 20.5 : 0; if (m.noShadow) return 21; if (m.extra) return 14; if (m.bless) return b.round <= 2 ? 25 : 0; if (m.spirit) return 24; if (m.aim) return y.action ? 21 : 3; if (m.misty) return heavy && !y.action ? 9 : 0; if (m.prop) return 22; if (m.stun) return hurt < 0.6 && !b.foe.stunned ? 9 : 0; if (m.dodge) return heavy && hurt < 0.4 ? 8 : 0.1; if (m.hide) return y.action ? 20 : 3;
      if (!m.vs) return avg(m.dmg) + m.flat; const e = edge(b, m), need = F[m.vs] - s.prof - s.mod[m.by || CLASSES[b.hero.cls].attack]; let p = Math.max(0.05, Math.min(0.95, (21 - need) / 20)); if (e.adv.length && !e.dis.length) p = 1 - (1 - p) ** 2; if (e.dis.length && !e.adv.length) p *= p; const full = avg(m.dmg) + (m.add ? 3 : m.plus || 0) + (m.sneak && e.adv.length ? 3.5 : 0); return p * full + (m.half ? (1 - p) * full / 2 : 0) + (m.graze ? (1 - p) * 3 : 0) + (m.prone || m.push ? 0.5 : 0);
    };
    const best = can.map((m) => [worth(m), m]).filter((x) => x[0] > 0).sort((a, c) => c[0] - a[0])[0]; if (best && (y.action || best[0] > 1)) go(act(b, best[1].id)); else go(endTurn(b));
  }
  void diceOf; return seen;
}
// The whole chapter, start to finish, picking people and answers at random.
export function chapter(hero, seed, { diff = 'hero', visits = 3, o = { rng: seed }, peace = null, trace = null } = {}) {
  const run = newRun(hero, seed, diff), rnd = (n) => { o.rng = (Math.imul(o.rng, 1103515245) + 12345) >>> 0; return (o.rng >>> 8) % n; }, log = {};
  const bout = (id) => { const b = newBattle(run, id, seed ^ (id.length * 7919)), full = b.you.hp / b.you.max, seen = fightOut(b, rnd(97), { peace: peace ?? rnd(4) === 0, trace }); absorb(run, b); log[id] = { end: b.end, rounds: b.round, hp: b.you.hp / b.you.max, down: seen.has('down'), full }; return b; };
  const talk = (id) => { const c = choices(run, id), ev = pick(run, id, c[rnd(c.length)].id); if (!ev.length) throw new Error('nothing happened at ' + id); let g = 0; while (run.wait && g++ < 4) rethink(run, rnd(2) ? 'insp' : 'keep'); };
  bout('mountain'); bout('tomb'); rest(run); let left = visits; while (run.lamps > 0 && left-- > 0) { const s = spots(run).filter((x) => !x.been); if (!s.length) break; talk(s[rnd(s.length)].id); } talk('inn'); if (!run.friends.includes('bram')) run.friends.unshift('bram');
  bout('lamps'); rest(run, true); talk('talkBram'); if (run.friends.includes('pockets')) talk('talkPockets'); learn(run, CLASSES[run.hero.cls].learn[rnd(2)]); bout('hill'); log.dice = helpers(run).length; bigRoll(run); let g = 0; while (run.wait && g++ < 4) rethink(run, 'insp'); return { run, log, song: verses(run) };
}
// Chapter Two, carrying on from wherever Chapter One got to.
export function chapterTwo(was, seed, { diff = 'hero', path = '', o = { rng: seed }, peace = null, trace = null, pay = false } = {}) {
  levelUp(was); const run = turnChapter(was), rnd = (n) => { o.rng = (Math.imul(o.rng, 1103515245) + 12345) >>> 0; return (o.rng >>> 8) % n; }, log = {}; run.diff = diff; const ways = pathsFor(run.hero.cls); takePath(run, path || ways[rnd(2)].id);
  const bout = (id) => { const b = newBattle(run, id, seed ^ (id.length * 7919)), all = Object.keys(FIGHTS[id].approach).filter((w) => pay || w !== 'pay'), seen = fightOut(b, rnd(97), { peace: peace ?? rnd(4) === 0, way: all[rnd(all.length)], trace }); absorb(run, b); log[id] = { end: b.end, rounds: b.round, hp: b.you.hp / b.you.max, down: seen.has('down') }; return b; };
  const talk = (id) => { const c = choices(run, id).filter((x) => !x.poor), ev = pick(run, id, c[rnd(c.length)].id); if (!ev.length) throw new Error('nothing happened at ' + id); let g = 0; while (run.wait && g++ < 4) rethink(run, rnd(2) ? 'insp' : 'keep'); };
  talk('peddler'); bout('bridge'); rest(run); const visits = 3 + rnd(5); for (let i = 0; i < visits && run.whistles < 3; i++) { const s = spots(run).filter((x) => !x.been); if (!s.length) break; talk(s[rnd(s.length)].id); } for (const f of ['notice', 'shutter', 'barrel']) if (rnd(3)) lift(run, f); log.whistles = run.whistles;
  talk('nine'); talk('escape'); talk('tam'); talk('dorrie'); bout('hounds'); rest(run, true); talk('talkDorrie'); if (run.past[1].tale.hill?.end === 'mercy') talk('talkSnuffer'); learn(run, lessons(run)[rnd(lessons(run).length)]); run.team = run.friends.includes('pockets') && rnd(2) ? 'pockets' : 'bram'; bout('stage');
  stand(run, ['true', 'both', 'hers'][rnd(3)]); log.dice = helpers(run).length; bigRoll(run); let g = 0; while (run.wait && g++ < 4) rethink(run, 'insp'); return { run, log, song: verses(run) };
}
if (process.argv[1]?.endsWith('sim.mjs')) {
  const N = +(process.argv[2] || 600), ONLY = process.argv[3] || 'class', o = { rng: 77 }, pc = (n, d) => (n / d * 100).toFixed(0).padStart(3) + '%';
  const keys = { class: Object.keys(CLASSES), people: Object.keys(PEOPLES), diff: Object.keys(DIFF), big: ['any'], path: Object.keys(PATHS), people2: Object.keys(PEOPLES), diff2: Object.keys(DIFF), big2: ['any'] }[ONLY], two = /2|path/.test(ONLY), F = two ? ['bridge', 'hounds', 'stage'] : ['mountain', 'tomb', 'lamps', 'hill'];
  console.log(''.padEnd(12) + F.map((f) => f.padEnd(26)).join('')); console.log(''.padEnd(12) + F.map(() => 'won  rounds HPleft down   ').join('')); const tiers = {}, dice = {};
  for (const k of keys) { const a = Object.fromEntries(F.map((f) => [f, { w: 0, r: 0, h: 0, d: 0 }])); for (let i = 0; i < N; i++) { const h = randomHero(o); if (ONLY === 'class') { h.cls = k; h.look.outfit = 0; } if (ONLY === 'people' || ONLY === 'people2') h.people = k; if (ONLY === 'path') { h.cls = PATHS[k].cls; h.look.outfit = 0; } let { run, log } = chapter(h, (o.rng ^ i) >>> 0, { diff: ONLY === 'diff' ? k : 'hero', peace: ONLY === 'big2' ? null : false }); if (two) ({ run, log } = chapterTwo(run, (o.rng ^ (i * 31)) >>> 0, { diff: ONLY === 'diff2' ? k : 'hero', path: ONLY === 'path' ? k : '', peace: ONLY === 'big2' ? null : false, pay: ONLY === 'big2' })); for (const f of F) { const x = log[f], y = a[f]; if (x.end !== 'lost') { y.w++; y.h += x.hp; } y.r += x.rounds; if (x.down) y.d++; } tiers[run.big.tier] = (tiers[run.big.tier] || 0) + 1; dice[log.dice] = (dice[log.dice] || 0) + 1; }
    console.log(k.padEnd(12) + F.map((f) => `${pc(a[f].w, N)}  ${(a[f].r / N).toFixed(1).padStart(4)}   ${pc(a[f].h, a[f].w || 1)}  ${pc(a[f].d, N)}    `).join('')); }
  const all = N * keys.length; console.log('\nBig Roll:', Object.entries(tiers).map(([t, n]) => `${t} ${pc(n, all)}`).join('  '), ' dice from friends:', Object.entries(dice).map(([d, n]) => `${d}: ${pc(n, all)}`).join('  '));
}
