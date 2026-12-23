// Any fight, on screen: walking up, the fight, and how it ends. The rules are in engine/battle.js; this acts them out.
import { $, sheet, redraw, closeSheet, ic, img, esc, em, plus, snd, toast } from './dom.js';
import { now, read, live, wipe, tell, play, second } from './rolls.js';
import { stage } from '../stage/stage.js';
import { wait, clock } from '../stage/anim.js';
import { audio } from '../audio.js';
import { data, save, seed } from '../save.js';
import { newBattle, approach, start, act, moves, step, walk, mates, mate, endTurn, defend, choose, hold, edge, guard, intent, swinging, diceOf, keepsVow, anythingLeft, modOf, standing, ranged, foeOf, fight as rules } from '../engine/battle.js';
import { figure, skillOf, bestOf, sheetOf } from '../engine/hero.js';
import { words } from '../engine/story.js';
import { MOVES, CONDITIONS } from '../../data/moves.js';
import { LINES } from '../../data/fights.js';
import { PEOPLES, LEGEND, CAST } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { PAGES } from '../../data/chapter1.js';
import { fillMove } from './card.js';
import { turnTo, hud, dress } from './book.js';

const LOW = { x: 0, half: 3.7, top: 3.3, front: 3.2, back: -2.2 };
const ROOMS = { mountain: { x: 0, half: 3.9, top: 5.4, front: 3.2, back: -2.2 }, tomb: LOW, lamps: { ...LOW, top: 3.8 }, hill: { ...LOW, top: 4 } };
const SPOT = { mountain: { you: [-1.7, 0.9], foe: [1.35, -1.1] }, tomb: { you: [-1.75, 0.9], foe: [1.75, 0.7] }, near: { you: [-1.2, 0.95], foe: [1.35, 0.45] }, far: { you: [-2.25, 0.95], foe: [2, 0.3] } };
let b = null, me = null, foe = null, pals = {}, shown = null, told = null, after = null;
const one = (l) => l[Math.floor(Math.random() * l.length)];
const F = () => foeOf(b), it = () => (F().many ? ['They', 'they', 'them', 'their', '’re'] : ['It', 'it', 'it', 'its', '’s']);
function say(k, sub) { const own = rules(b).lines[k], l = own ? (sub ? own[sub] : own) : LINES[k]; if (l && l.length) tell(em(one(l))); }
const who = (e) => (e.to === 'foe' ? foe : me);
const room = () => ROOMS[b.id];
const spot = (w) => (ranged(b) ? SPOT[shown.far ? 'far' : 'near'] : SPOT[b.id])[w];
const beside = (i) => { const [x, z] = spot('you'); return b.id === 'mountain' ? [x - 1.15, z - 0.75] : [[x - 0.95, z - 1], [x + 0.45, z - 1.55]][i]; };
const lamp = () => stage.light(shown.you <= 0 ? 6 : shown.cond.you.has('caught') ? 9 : shown.hidden ? 12 : 20 + 20 * shown.you / b.you.max);          // the hero is the lamp, so the light says how they're doing

// ---------------------------------------------------------------- setting the page
export async function fight(id, done) {
  const run = data.run, old = data.battle, F0 = PAGES[id] || {}; b = old && old.v === 2 && old.id === id ? old : newBattle({ ...run, diff: data.settings.diff }, id, seed()); data.battle = b; save(); after = done; const mine = ++now.turn, y = b.you, f = b.foe; wipe(); told = null; now.busy = false;
  shown = { you: y.hp, foe: f.hp, embers: y.embers, insp: y.insp, hidden: y.hidden, far: b.far, cond: { you: new Set(['prone', 'caught'].filter((c) => y[c])), foe: new Set(['prone', 'frightened', 'stunned', 'burning'].filter((c) => f[c])) } };
  const R = rules(b), early = b.phase === 'scene' || b.phase === 'told'; audio.music(early ? 'road' : R.music); closeSheet(); hud(R.chapter || F0.chapter, R.title || F0.title); await turnTo(R.page, room()); if (mine !== now.turn) return;
  await props(); await cast(); if (mine !== now.turn) return;
  if (b.phase === 'over') { over(); return; }
  if (early && !b.round && (b.phase === 'scene' || id === 'mountain')) { intro(F0, R); return; }
  await enter(mine); if (mine === now.turn) panel(true);
}
async function props() {
  if (b.id === 'tomb') { stage.statue = stage.add(LEGEND, 1.95, -1.3, { size: 1.3, stone: true }); if (b.you.used.statue) stage.rubble(); else stage.statue.enter(0).then(() => snd('land')); }
  if (b.id === 'lamps') { dress('dark'); if (!b.you.used.lamp) { stage.put('crook', 1.1, -0.95, { s: 0.86 }).enter(80); stage.hung = stage.put('bigLamp', 1.72, -0.85, { y: 3.26, s: 0.86, hang: true }); stage.hung.enter(200); stage.hung.bright(0.8); stage.lamps([[1.72, 2.4, -0.85]], 1); } else stage.lamps([], 0); }
  if (b.id === 'hill') { stage.put('belfry', -0.35, -1.55, { s: 0.92 }).enter(60); stage.bell = stage.put('bell', -0.35, -1.45, { y: 2.8, s: 0.9, hang: true }); stage.bell.enter(200); }
}
async function cast() {
  const h = b.hero; me = stage.hero = stage.add(figure(h), ...spot('you'), { size: 1.12 * PEOPLES[h.people].size, color: CLASSES[h.cls].color }); pals = {};
  b.friends.forEach((id, i) => { pals[id] = stage.add(CAST[id], ...beside(i), { size: { bram: 1.28, pockets: 0.92, friend: 1.15 }[id], color: { bram: '#8a5a3a', pockets: '#5a7a4a', friend: '#2a1a10' }[id], burned: id === 'friend' }); });
  const o = { size: F().size, color: F().color, fly: F().fly || 0, night: b.id === 'mountain' }, l = CAST[F().spr]; foe = stage.foe = F().each ? stage.crowd(Array.from({ length: F().count }, () => stage.add(l, 0, 0, o)), ...spot('foe')) : stage.add(l, ...spot('foe'), o); foe.hide(); lamp();
  if (F().each) { const left = standing(b); foe.up.splice(left).forEach((m) => m.hide()); }
  Object.values(pals).forEach((m, i) => m.enter(260 + i * 110)); await me.enter(140); snd('land');
}
function intro(P, R) {
  const text = R.intro || words(data.run, P.text); if (b.id === 'hill' || b.id === 'mountain') enter(now.turn);
  sheet(`<p class="chapter">${R.chapter || P.chapter}</p><h2>${R.title || P.title}</h2>${text.map((t) => `<p class="story">${em(t)}</p>`).join('')}<div class="stack"><button class="btn go" data-act="up">${P.go || (b.id === 'lamps' ? 'Stand with him' : 'Get closer')}</button>${P.skip ? `<button class="btn quiet" data-act="skip">${ic('fast-forward-button')} ${P.skip}</button>` : ''}</div>`,
    { up: async () => { const mine = now.turn; closeSheet(); if (b.id !== 'hill' && b.id !== 'mountain') await enter(mine); if (mine !== now.turn) return; if (b.phase === 'scene') scene(); else go(() => start(b)); }, skip: () => { data.battle = null; untag(); after(null); } }, { near: room() });
}
async function enter(mine) {
  if (b.id === 'mountain') { snd('thunder'); stage.shake(0.4); await foe.rise(1000); } else { if (b.id === 'lamps') snd('whoosh'); await foe.enter(0); snd('land'); } if (mine !== now.turn) return;
  if (shown.cond.foe.has('prone') || shown.cond.foe.has('stunned')) foe.fall(); if (shown.cond.you.has('prone') || shown.you <= 0) me.fall(); if (shown.cond.foe.has('burning')) foe.glow('#ff8a3a', 1.1); tags();
}
const arrange = (first) => { const list = [[me, spot('you')], [foe, spot('foe')], ...Object.values(pals).map((m, i) => [m, beside(i)])]; if (first === 'foe') list.unshift(list.splice(1, 1)[0]); return Promise.all(list.map(([m, p], i) => wait(i * 60).then(() => m.walk(...p)))); };

// ---------------------------------------------------------------- the moment before
const easy = (n) => (n <= 10 ? 'Easy' : n <= 15 ? 'Medium' : 'Hard');
export const ways = (list, act = 'way') => `<div class="ways">${list.map((a) => `<button class="way" data-act="${act}" data-id="${a.id}">${ic(a.icon)}<span><b>${a.name}</b>${a.k ? `<small>${a.k.name} ${plus(a.k.bonus)} · ${easy(a.target)}${a.k.adv.length ? ' · advantage' : ''}</small>` : ''}</span>${a.vow ? `<i class="vow">${ic('round-star')}<small>your vow</small></i>` : ''}</button>`).join('')}</div>`;
function scene() {
  const R = rules(b), list = Object.entries(R.approach).map(([id, a]) => ({ ...a, id, k: skillOf(b.hero, a.skill), vow: keepsVow(b.hero, a.tags) })), line = PAGES[b.id]?.scene || (F().many ? 'They haven’t seen you yet. What do you do?' : 'It hasn’t turned round yet. What do you do?');
  sheet(`<p class="story">${line}</p>${ways(list)}`, { way: ({ id }) => go(() => approach(b, id)) }, { near: room() });
}

// ---------------------------------------------------------------- the panel
const embers = () => (sheetOf(b.hero).embers > 5 ? `<i class="on">${ic('small-fire')}</i><b>${shown.embers}</b>` : Array.from({ length: Math.max(3, sheetOf(b.hero).embers) }, (_, i) => `<i class="${i < shown.embers ? 'on' : ''}">${ic('small-fire')}</i>`).join(''));
const pips = () => `<div class="status"><span class="pip ${b.phase === 'you' && b.you.action ? 'on' : ''}">${b.you.action > 1 ? `${b.you.action} actions` : 'Action'}</span><span class="pip ${b.phase === 'you' && b.you.bonus ? 'on' : ''}">Bonus</span>${ranged(b) ? `<span class="range ${shown.far ? 'far' : ''}">${shown.far ? 'Far' : 'Near'}</span>` : ''}<span class="embers" aria-label="${shown.embers} Embers">${embers()}</span><span class="insp ${shown.insp ? 'on' : ''}" title="Inspiration">${ic('round-star')}</span></div>`;
function next() {
  const t = intent(b), [They, , , , re] = it(); if (b.foe.stunned) return `<p class="next">${ic('night-sleep')} <span>${They}${re} out cold, and will lose ${it()[3]} next turn.</span></p>`;
  const plus2 = `${t.prone ? ', and knocks you down' : ''}${t.eats ? ', and puts out an Ember' : ''}${t.catches ? ', and traps you' : ''}`, tip = !ranged(b) || t.reach === 'far' ? '' : b.far ? (t.heavy ? ' <b class="adv">You’re Far, so it’ll miss.</b>' : ` ${They}’ll have to come to you.`) : t.heavy ? ' <b>Fall back, and it hits nobody.</b>' : '';
  return `<p class="next ${t.heavy ? 'heavy' : ''}">${ic(t.icon)} <span>Next: <b>${t.name[0].toLowerCase() + t.name.slice(1)}</b>. ${diceOf(b, t)} + ${t.plus}${plus2}.${tip}</span></p>`;
}
function card(m) {
  const h = b.hero, tellN = m.vs ? Math.max(2, F()[m.vs] - modOf(b, m) - sheetOf(h).prof) : m.skill && m.id !== 'mercy' ? Math.max(1, m.target - bestOf(h, m.skill).bonus) : 0, e = m.vs ? edge(b, m) : null, up = e && e.adv.length && !e.dis.length, dn = e && e.dis.length && !e.adv.length;
  return `<button class="mv ${m.use} ${m.id === 'mercy' ? 'kind' : ''} ${m.prop ? 'prop' : ''}" data-act="do" data-id="${m.id}" ${m.ok ? '' : 'disabled'}>${ic(m.icon)}<span><b>${esc(m.name)}</b><small>${m.why && !m.ok ? m.why : fillMove(h, m.short) + (tellN ? ` · ${tellN}+ to ${m.vs ? 'hit' : 'do it'}` : '')}</small></span><i>${m.cost ? (m.cost > 2 ? `${m.cost}${ic('small-fire')}` : ic('small-fire').repeat(m.cost)) : ''}${up ? '<u>▲▲</u>' : dn ? '<u class="dn">▼▼</u>' : ''}</i></button>`;
}
function chips() {
  const s = step(b), list = []; if (s && b.you.step) list.push(`<button class="chip walk" data-act="walk" ${s.ok ? '' : 'disabled'}>${ic(s.icon)}<span><b>${s.name}</b><small>${s.ok ? s.short : s.why}</small></span></button>`);
  for (const f of mates(b)) for (const c of f.cards) if (c.ok) list.push(`<button class="chip" data-act="mate" data-id="${c.id}" aria-label="${f.name}: ${c.name}, ${c.short}">${f.who === 'friend' ? ic(c.icon) : img(CAST[f.who])}<span><b>${c.name}</b><small>${c.short}</small></span></button>`);
  return list.length ? `<div class="chips ${list.length > 2 ? 'many' : ''}">${list.join('')}</div>` : '';
}
function body() {
  const p = b.phase, on = {}; let html = '';
  if (p === 'told') { html = `<div class="read">${now.rolled}</div>${told ? `<p class="story">${em(told.text)}</p>${told.line ? `<p class="story i">${em(told.line)}</p>` : ''}` : ''}<div class="row"><button class="btn go" data-act="start">${ic('crossed-swords')} ${b.next ? 'Fight!' : 'Roll to see who goes first'}</button></div>`; on.start = () => go(() => start(b)); }
  else if (p === 'choose') { html = second(b.wait.roll, b.wait.ways); on.pick = ({ k }) => go(() => choose(b, k)); }
  else if (p === 'defend') { const t = swinging(b), g = guard(b), bonus = g.parts.reduce((n, x) => n + x[1], 0), e = g.adv.length && !g.dis.length ? `<b class="adv">Advantage:</b> ${g.adv.join(', ')}.` : g.dis.length && !g.adv.length ? `<b class="dis">Disadvantage:</b> ${g.dis.join(', ')}.` : ''; html = `${read()}<p class="swing ${t.heavy ? 'heavy' : ''}">${ic(t.icon)} <span><b>${t.name}!</b> ${diceOf(b, t)} + ${t.plus} damage if it hits. Roll ${Math.max(2, g.target - bonus)} or more to dodge. ${e}${b.you.cover ? ' <b class="adv">If you miss, Bram takes it.</b>' : ''}</span></p><div class="row"><button class="btn go huge" data-act="def">${ic('shield')} Roll to defend</button></div>`; on.def = () => go(() => defend(b)); }
  else if (p === 'death') { const y = b.you, row = (n, c) => `<span class="saves ${c}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; html = `${read()}<div class="deaths"><span>Get up ${row(y.good, 'good')}</span><span>Go out ${row(y.bad, 'bad')}</span></div><p class="hint">Roll 10 or more, three times, before you miss three.</p><div class="row"><button class="btn go huge" data-act="hold">${ic('small-fire')} Hold on</button></div>`; on.hold = () => go(() => hold(b)); }
  else if (p === 'you') { const left = anythingLeft(b); html = `${read()}${pips()}${next()}${chips()}<div class="mvs">${moves(b).filter((m) => m.use !== 'auto' && !(m.once && m.why === 'Used')).map(card).join('')}</div><div class="row end"><button class="btn ${left ? 'quiet' : 'go'}" data-act="endt">End your turn</button></div>`; on.do = ({ id }) => go(() => act(b, id)); on.walk = () => go(() => walk(b)); on.mate = ({ id }) => go(() => mate(b, id)); on.endt = () => go(() => endTurn(b)); }
  return [html, on];
}
function panel(first) { const [html, on] = body(), el = $('#sheet'); if (first || el.hidden) sheet(html, on, { cls: 'fight', near: room() }); else { el.className = 'sheet fight in p-' + b.phase; redraw(html, on); } tags(); }

// ---------------------------------------------------------------- names and Hit Points over the figures, and the tab to pull
const PULLS = { tomb: ['statue', () => stage.statue, 1.5, 1.5], hill: ['bell', () => stage.bell, 0, -0.9], lamps: ['lamp', () => stage.hung, 1.5, -1.1] };
function tags() {
  const o = $('#over'), P = PULLS[b.id]; o.hidden = false; if (!$('.tag.y', o)) o.innerHTML = `<div class="tag y"></div><div class="tag f"></div>${P ? `<button class="pull" data-act="pull" aria-label="${MOVES[P[0]].name}"><b>PULL</b></button>` : ''}`; const on = b.phase !== 'scene' && b.phase !== 'told' && b.phase !== 'over';
  const bar = (n, max, name, cond, you) => `<b>${esc(name)}</b><span class="hp"><i style="width:${Math.max(0, n / max * 100)}%"></i><em>${n} / ${max}</em></span>${cond.size ? `<span class="cs">${[...cond].map((c) => `<span title="${CONDITIONS[c].name}: ${you ? CONDITIONS[c].you || CONDITIONS[c].text : CONDITIONS[c].text}">${ic(CONDITIONS[c].icon)} ${CONDITIONS[c].name}</span>`).join('')}</span>` : ''}`;
  const n = b.foe.each ? Math.ceil(shown.foe / b.foe.each) : 0; $('.tag.y', o).innerHTML = bar(shown.you, b.you.max, b.hero.name.split(' ')[0], shown.cond.you, true); $('.tag.f', o).innerHTML = bar(shown.foe, b.foe.max, n ? `${n} ${n > 1 ? F().name : F().name.replace(/s$/, '')}` : F().name, shown.cond.foe); o.classList.toggle('on', on);
  const pull = $('.pull', o); if (pull) { pull.hidden = !(b.phase === 'you' && !now.busy && moves(b).some((m) => m.id === P[0] && m.ok));
    if (!pull.wired) { pull.wired = true; let y0 = null; pull.onpointerdown = (e) => { y0 = e.clientY; pull.setPointerCapture(e.pointerId); }; pull.onpointermove = (e) => { if (y0 === null) return; const d = Math.max(0, Math.min(46, e.clientY - y0)); pull.style.setProperty('--pull', d + 'px'); }; pull.onpointerup = pull.onpointercancel = () => { y0 = null; pull.style.setProperty('--pull', '0px'); }; } }
  stage.onFrame = place;
}
export const pull = () => { const P = PULLS[b?.id]; if (P && !$('#over').hidden) go(() => act(b, P[0])); };
export function untag() { stage.onFrame = null; $('#over').hidden = true; $('#over').innerHTML = ''; }
function place() {
  if (!me || !foe) return; const at = (el, v, dy = 0) => { if (!el) return; const p = stage.toScreen(v), w = el.offsetWidth / 2 + 6, right = innerWidth - (stage.safe.right || 0); el.style.transform = `translate(${Math.round(Math.max(w, Math.min(right - w, p.x)))}px,${Math.round(Math.max(56 + el.offsetHeight, p.y + dy))}px) translate(-50%,-100%)`; };
  const head = (m) => { const v = m.home.clone(); v.y += m.h + 0.35; return v; }; at($('.tag.y'), head(me)); at($('.tag.f'), b.id === 'mountain' ? foe.home.clone().setY(1.3) : head(foe)); const P = PULLS[b.id], t = P && P[1](), el = $('.pull'); if (t && el && !el.hidden) { const v = t.home.clone(); v.x += P[2]; v.y += P[3]; at(el, v); }
}
function pop(m, text, cls) { const v = m.home.clone(); v.y += m.h * 0.75; const p = stage.toScreen(v), e = document.createElement('div'); e.className = 'pop ' + cls; e.textContent = text; e.style.left = p.x + 'px'; e.style.top = Math.max(90, p.y) + 'px'; $('#over').append(e); setTimeout(() => e.remove(), 1200); }
function banner(text) { const e = document.createElement('div'); e.className = 'banner'; e.textContent = text; $('#over').append(e); setTimeout(() => e.remove(), 1300); }

// ---------------------------------------------------------------- acting it out
async function go(f) {
  if (now.busy) return; const ev = f(); if (!ev || !ev.length) return; save(); wipe(); live(); if ($('.pull')) $('.pull').hidden = true;
  if (!await play(ev, ACT)) return; if (b.phase === 'over') ending(); else panel();
}
const FLY = { holy: 'holy', fire: 'ember', missile: 'arcane', sleep: 'zzz', breath: 'ember' };
const ACT = {
  async strike({ id, ok, crit }) {
    const m = MOVES[id], kind = FLY[m.look], lands2 = ok || m.half; if (crit) { stage.shake(0.35); say('crit'); }
    if (m.look === 'meteor') { me.cast(); snd('thunder'); await stage.meteors(foe.chest(), 10); if (!ok) say('miss'); }
    else if (m.look === 'thunder') { me.cast(); snd('thunder'); stage.shake(0.4); stage.burst(me.chest(), 'arcane', 24, { up: 1.2, out: 7, g: 0, size: 0.4 }); await wait(260); if (!ok) say('miss'); }
    else if (kind) { me.cast(); snd(m.look === 'breath' ? 'breath' : 'whoosh'); const n = m.look === 'missile' ? 3 : m.look === 'breath' ? 7 : 1, to = foe.chest(); if (!lands2) to.x += 1.6; await Promise.all(Array.from({ length: n }, (_, i) => stage.fly(kind, me.chest(), n > 1 ? foe.chest() : to, { arc: n > 1 ? 0.3 + (i % 3) * 0.6 : 0.8, delay: i * 70, size: n > 3 ? 0.7 : 0.6 }))); if (lands2) stage.burst(foe.chest(), kind, 16, { up: 2.6, out: 2.4 }); else foe.dodge(); if (!ok) say('miss'); }
    else { const { hit } = me.lunge(foe.home); await hit; if (lands2 && m.look === 'arcane') stage.burst(foe.chest(), 'arcane', 18, { up: 2, out: 2.6 }); if (ok) snd('strike'); else { snd('whoosh'); foe.dodge(); say('miss'); } await wait(120); }
    if (ok && !crit && !m.stun) say('hit');
  },
  async harm({ to, n, hp, look, fell, left }) {
    const m = who({ to }); shown[to] = hp; tags(); if (n) pop(m, `−${n}`, to === 'you' ? 'ouch' : 'dmg'); snd(to === 'you' ? 'hurt' : 'hit'); stage.shake(Math.min(0.6, to === 'you' ? 0.3 : 0.14 + n * 0.012)); const dust = to === 'foe' && b.id !== 'tomb'; stage.burst(m.chest(), look === 'fire' || look === 'breath' || look === 'meteor' ? 'ember' : dust ? (b.id === 'lamps' ? 'dust' : 'dark') : 'red', Math.min(16, 5 + n), { up: 2.8, out: 2.2, size: dust ? 0.3 : 0.17 }); m.tint(to === 'you' ? '#ff6a55' : '#ff9a80'); if (!m.flat) m.shake(); if (to === 'you') lamp(); if (fell && foe.cull) { say('fell'); foe.cull(left); stage.burst(foe.chest(), 'spark', 4 * fell, { up: 3, out: 2 }); } await wait(520);
  },
  async heal({ n, hp }) { shown.you = hp; tags(); pop(me, `+${n}`, 'heal'); audio.heal(); stage.burst(me.chest(), 'heart', 6, { up: 2.4, out: 1.2, g: 1 }); lamp(); await wait(480); },
  async cond({ to, id, on }) {
    shown.cond[to][on ? 'add' : 'delete'](id); tags(); const m = who({ to }); if (id === 'prone') { if (on) { if (to === 'foe') say('prone'); snd('fall'); await m.fall(); } else await m.stand(); }
    if (id === 'stunned') { say(on ? 'stunned' : 'wake'); if (on) { stage.burst(m.chest(), 'zzz', 5, { up: 1.6, out: 0.8, g: 0.2, life: 1500, size: 0.42 }); await m.fall(); } else await m.stand(); } if (id === 'burning') { m.glow(on ? '#ff8a3a' : '', 1.1); if (on) stage.burst(m.chest(), 'ember', 14, { up: 3 }); } if (id === 'frightened' && on) await m.shake(0.12, 420);
    if (id === 'caught') { say(on ? 'caught' : 'freed'); snd(on ? 'fall' : 'block'); stage.burst(me.chest(), on ? 'dark' : 'spark', 22, { up: 2, out: 2, size: 0.5 }); lamp(); await wait(420); }
  },
  ember({ n }) { shown.embers = n; const s = $('#sheet .status'); if (s) s.outerHTML = pips(); },
  async insp({ on, vow }) { shown.insp = on; if (on) { toast(`${ic('round-star')} <b>You kept your vow.</b> ${vow}. You have Inspiration: roll any d20 again.`, 3400); audio.good(); stage.burst(me.chest(), 'star', 8, { up: 3, out: 1.6, g: 3 }); await wait(500); } },
  async told(e) { told = e; if (b.tale.approachOk) me.hop(0.3); else foe.hop(0.5); await wait(200); },
  fight() { audio.music(rules(b).music); told = null; tags(); }, async first({ who: w }) { say('first', w); await wait(500); },
  async turn({ who: w }) { shown.hidden = b.you.hidden && w !== 'you' ? shown.hidden : b.you.hidden; if (w === 'you') { stage.clearDice(); banner('Your turn'); lamp(); if (intent(b).heavy && b.phase === 'you') say('windup'); await wait(360); } else { banner(`${F().kind}’${F().kind.endsWith('s') ? '' : 's'} turn`); await wait(420); } },
  async surge() { say('surge'); audio.good(); stage.burst(me.chest(), 'spark', 16); await me.hop(0.4); }, async dodge({ k }) { say(k || 'dodge'); snd('slide'); await me.puff(); }, async bless({ k }) { if (k) tell('A hammer made of light hangs in the air beside you.'); else say('bless'); audio.heal(); stage.burst(me.chest(), 'holy', 18, { up: 2.4, g: 0.5, life: 1100 }); await wait(420); }, async shield({ k }) { say(k || 'shield'); stage.burst(me.chest(), 'arcane', 18, { up: 1.6, out: 2.6, g: 0 }); await wait(260); },
  async talk({ ok }) { if (ok) { audio.good(); foe.hop(0.2); } else { say('mercyNo'); foe.hop(0.4); } await wait(500); },
  async hide({ ok }) { say(ok ? 'hideYes' : 'hideNo'); shown.hidden = ok; lamp(); snd('slide'); await wait(400); },
  async prop({ id, ok }) {
    say(id + (ok ? 'Yes' : 'No'));
    if (id === 'statue') { snd('creak'); if (ok) { const t = stage.topple(foe); await wait(640); snd('fall'); await t; } else await stage.wobble(); }
    if (id === 'lamp') { snd('creak'); if (ok) { await stage.dropLamp(foe); snd('shatter'); snd('breath'); stage.lamps([], 0); } else await stage.hung?.swing(0.3, 800, 2); }
    if (id === 'bell') { if (ok) { audio.bell(); await stage.ring(); } else { snd('creak'); await stage.bell?.swing(0.08, 600, 2); } }
  },
  async step({ who: w, far, quiet }) { shown.far = far; if (!quiet) say(w === 'you' ? (far ? 'fallBack' : 'closeIn') : far ? 'push' : 'foeIn'); snd('slide'); const s = $('#sheet .status'); if (s) s.outerHTML = pips(); await arrange(w); },
  async mate({ id, who: w }) { say(id === 'lampUp' ? 'guard' : id); const m = pals[w]; m?.hop(0.4); snd('slide'); if (id === 'lob' && m) { await stage.fly('star', m.chest(), foe.chest(), { arc: 1.4, size: 0.5 }); } else if (m) { stage.burst(m.chest(), id === 'stepIn' ? 'star' : 'spark', 8, { up: 2, out: 1.4 }); await wait(420); } },
  async cover() { say('cover'); snd('block'); const m = pals.bram; if (m) { m.tint('#ff6a55'); await m.shake(); } await wait(420); },
  async spirit() { await stage.fly('holy', me.chest().add({ x: 0, y: 1, z: 0 }), foe.chest(), { arc: 1.2, size: 1 }); snd('block'); stage.burst(foe.chest(), 'holy', 12); },
  async wasted() { say('wasted'); foe.hop(0.6, 380); snd('whoosh'); stage.shake(0.2); await wait(620); },
  async bloodied() { say('bloodied'); await wait(300); }, async burn() { say('burn'); stage.burst(foe.chest(), 'ember', 14, { up: 3 }); await wait(260); }, async skip() { say('skip'); await wait(700); },
  async say({ k }) { say(k); if (k === 'saved') { pals.friend?.hop(0.4); audio.good(); await wait(500); } if (k === 'eat') { stage.burst(me.chest(), 'smoke', 8, { up: 1.6, out: 0.8, g: -1 }); await wait(300); } },
  async windup({ heavy, free }) { if (free) say('free'); if (heavy) foe.hop(0.5, 380); else foe.hop(0.2); snd('whoosh'); await wait(220); },
  async swing({ ok, heavy, crit, cover }) { const { hit, all } = foe.lunge(me.home, heavy ? 440 : 320); await hit; if (ok) { snd(Math.random() < 0.5 ? 'block' : 'whoosh'); say('duck'); await me.dodge(); await all; } else if (!cover) { say(heavy ? 'heavy' : 'hurt'); if (crit || heavy) stage.shake(0.45); } },
  async down() { say('down'); audio.music(''); audio.bad(); snd('fall'); lamp(); await me.fall(); await wait(500); },
  async save({ ok }) { say(ok ? 'holdYes' : 'holdNo'); stage.light(ok ? 14 : 4); audio.note(ok ? 3 : -9, { vol: 0.1 }); await wait(450); },
  async up({ hp }) { shown.you = hp; shown.cond.you.clear(); tags(); say('up'); audio.music(rules(b).music); audio.grand(); stage.burst(me.chest(), 'spark', 30, { up: 5, out: 3 }); lamp(); await me.stand(); await wait(500); },
};

// ---------------------------------------------------------------- how it ends
async function ending() {
  const mine = now.turn, how = b.end; await wait(300); if (mine !== now.turn) return;
  if (how === 'beat') { snd('fall'); if (b.id === 'mountain') { stage.burst(foe.chest(), 'dark', 50, { up: 5, out: 5, size: 1.1, life: 1500 }); foe.leave().then(() => foe.hide()); } else if (!foe.cull) foe.fall(); } if (how === 'statue') { foe.hide(); const s = stage.add(LEGEND, 0.75, 0.75, { size: 1.3, stone: true }); s.base.visible = false; s.flat = true; s.tip(1); }          // the goblin is somewhere underneath
  if (how === 'mercy') { foe.stand(); shown.cond.foe.clear(); } if (how === 'lost') stage.light(5); else lamp(); if (b.id === 'hill' && how !== 'lost') for (let i = 0; i < 5; i++) setTimeout(() => stage.burst(foe.chest(), 'spark', 18, { up: 5, out: 3.6, g: 1, life: 1900, size: 0.34 }), i * 240);
  stage.clearDice(); untag(); audio.music(how === 'lost' ? 'defeat' : b.id === 'mountain' ? '' : 'victory', false); if (how !== 'lost' && b.id !== 'mountain') { audio.grand(); stage.burst(me.chest(), 'spark', 30, { up: 5, out: 3, life: 1200 }); me.hop(0.7); } await wait(700); if (mine === now.turn) over();
}
function over() {
  const e = rules(b).endings[b.end], cut = b.id === 'mountain', stays = b; if (b.id === 'tomb' && b.end !== 'mercy') foe.hide();
  sheet(`<h2>${e.title}</h2>${e.text.map((t) => `<p class="story">${em(t)}</p>`).join('')}<div class="row"><button class="btn go" data-act="on">${cut ? 'Turn the page' : 'Go on'}</button></div>`, { on: () => after(stays) }, { cls: 'end', near: room() });
}
// A tap on the page rolls when a roll is all that's wanted, and hurries things along when they're already moving.
export function tapStage() { if (now.busy) { clock.speed = 2.6; return; } if (!b || $('#over').hidden) return; if (b.phase === 'defend') go(() => defend(b)); else if (b.phase === 'death') go(() => hold(b)); }
