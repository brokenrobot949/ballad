// Character creation: Old Marlo sings the ballad and gets it wrong, and you put him right, one word at a time.
import { $, sheet, redraw, closeSheet, ic, img, esc, em, snd, aim, toast } from './dom.js';
import { stage } from '../stage/stage.js';
import { wait } from '../stage/anim.js';
import { audio } from '../audio.js';
import { data, save, seed, putAway } from '../save.js';
import { blank, figure, randomLook, randomHero, rollName, ready } from '../engine/hero.js';
import { PEOPLES, PLAIN, HAIR, HAIR_COLORS, BEARDS, CLOAKS, CLOAK_COLORS, LEGEND, CAST } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { BACKGROUNDS, VOWS, PRONOUNS } from '../../data/past.js';
import { heroCard } from './card.js';
import { openBook } from './book.js';

const COLOR_NAMES = Object.fromEntries(HAIR_COLORS.map((c, i) => [c, ['Black', 'Dark brown', 'Chestnut', 'Copper', 'Red', 'Gold', 'White', 'Gray', 'Blue', 'Green', 'Purple'][i]]));
let h = null, tab = 'body';
const HERO = { x: 0, half: 2.5, top: 2.9, front: 2.2, back: -0.6 }, ROOM = { x: 0, half: 4.1, top: 3.5, front: 2.4, back: -2.4 };
const marlo = (t) => `<div class="say">${img(CAST.marlo)}<p>${em(t)}</p></div>`;
const wrong = (was, now, after = '') => (now ? `<s>${was}</s> <ins>${esc(now)}</ins>${after}` : `<mark>${was}</mark>${after}`);
const verse = (html) => `<p class="sung">${html}</p>`;
const foot = (next, ok, back = true) => `<div class="row foot">${back ? `<button class="btn quiet" data-act="back" aria-label="Back">${ic('return-arrow')}</button>` : ''}<button class="btn go" data-act="next" ${ok ? '' : 'disabled'}>${next}</button></div>`;
const keep = () => { data.draft = h; save(); };
const show = () => { if (!stage.hero || stage.hero.gone) return; const p = PEOPLES[h.people]; if (p) stage.hero.resize(p.size * 1.12); if (h.cls) stage.hero.paint(CLASSES[h.cls].color); snd('place'); stage.redress(stage.hero, figure(h)); };
const grid = (list, sel, act, draw, cls = '') => `<div class="picks ${cls}">${Object.keys(list).map((k) => `<button class="pick ${sel === k ? 'sel' : ''}" data-act="${act}" data-k="${k}" aria-pressed="${sel === k}">${draw(k, list[k])}</button>`).join('')}</div>`;

const STEPS = [
  {   // 0: the song begins
    near: ROOM, html: () => `${marlo('“Settle, settle. Tonight it’s *The Ballad of the Dawnbringer*, who died putting the sun back in the sky. A hundred years ago this very night.”')}${verse(`“Up the mountain, tall and grand,<br>there strode a ${wrong('human knight', '')}…”`)}<div class="stack"><button class="btn" data-act="next">${ic('shouting')} “That’s not how it went.”</button><button class="btn quiet" data-act="quick">${ic('fast-forward-button')} Tell it quickly: roll me a hero</button></div>`,
  },
  {   // 1: people
    ok: () => h.people, next: 'That’s who it was',
    html: () => `${verse(`“…there strode a mighty ${wrong('human', PEOPLES[h.people]?.name.toLowerCase())} knight…”`)}${marlo(h.people ? PEOPLES[h.people].bard : '“No? Seven feet tall, golden hair? …Not even *human*?”')}${grid(PEOPLES, h.people, 'people', (k, p) => `${img([[p.base[k === h.people ? h.look.build : 0], p.tones[k === h.people ? h.look.tone % p.tones.length : Math.min(1, p.tones.length - 1)]], ...PLAIN, ...(p.beard ? [[p.beard, '#c96a2a']] : []), ...(p.hair ? [[HAIR.shaggy, '#5b3a22']] : []), ...(p.over || []).map((o) => [o, p.tones[k === h.people ? h.look.tone % p.tones.length : 1]]), ...(p.plain || [])])}<b>${p.name}</b>`, 'three')}<p class="gift">${h.people ? `<b>${PEOPLES[h.people].gift[0]}.</b> ${PEOPLES[h.people].gift[1]}` : 'Each people has a gift of its own.'}</p>`,
    on: { people: ({ k }) => { if (h.people !== k) { h.people = k; h.look.tone = Math.min(1, PEOPLES[k].tones.length - 1); h.look.beard = k === 'dwarf' ? 'long' : 'none'; } show(); } },
  },
  {   // 2: class
    ok: () => h.cls, next: 'That’s more like it',
    html: () => `${verse(`“…a mighty ${esc(PEOPLES[h.people].name.toLowerCase())} ${wrong('knight', CLASSES[h.cls]?.name.toLowerCase())}, sword held high…”`)}${marlo(h.cls ? CLASSES[h.cls].bard : '“Go on, then. If it wasn’t a knight, who was it that went up there?”')}${grid(CLASSES, h.cls, 'cls', (k, c) => `<span class="dot" style="--c:${c.color}">${ic(c.icon)}</span><span><b>${c.name}</b><small>${c.pitch}</small></span>`, 'list')}`,
    on: { cls: ({ k }) => { if (h.cls !== k) { h.cls = k; h.look.outfit = 0; h.look.hat = -1; h.order = null; } show(); } },
  },
  {   // 3: background
    ok: () => h.past, next: 'Put that in',
    html: () => `${verse(`“…born in ${wrong('a palace', BACKGROUNDS[h.past]?.place)}, so they say…”`)}${marlo(h.past ? BACKGROUNDS[h.past].bard : '“Not a palace either. Naturally. Where *do* they come from, these people?”')}${grid(BACKGROUNDS, h.past, 'past', (k, b) => `${ic(b.icon)}<span><b>${b.name}</b><small>${b.skills.map((s) => s[0].toUpperCase() + s.slice(1)).join(', ')}</small></span>`, 'two')}`,
    on: { past: ({ k }) => { h.past = k; stage.hero?.hop(0.3); snd('pen'); } },
  },
  {   // 4: look
    ok: () => true, next: 'That’s the one',
    html: () => `${verse(`“…with a jaw like an anvil, and ${wrong('hair of gold', looks())}…”`)}<div class="tabs">${[['body', 'Body'], ['hair', PEOPLES[h.people].hair ? 'Hair' : ''], ['clothes', 'Clothes']].filter((t) => t[1]).map(([k, n]) => `<button data-act="tab" data-k="${k}" class="${tab === k ? 'sel' : ''}">${n}</button>`).join('')}<button data-act="any" class="any" aria-label="Surprise me">${ic('rolling-dices')}</button></div><div class="wardrobe">${wardrobe()}</div>`,
    on: { tab: ({ k }) => { tab = k; }, any: () => { const o = { rng: seed() }; randomLook(h, o); show(); }, look: ({ k, v }) => { h.look[k] = ['build', 'tone', 'hairColor', 'outfit', 'hat'].includes(k) ? +v : v; show(); } },
  },
  {   // 5: vow
    ok: () => h.vow, next: 'Those were the words',
    html: () => `${verse(`“…who swore an oath to ${wrong('obey the king', VOWS[h.vow]?.swore)}…”`)}${marlo(h.vow ? VOWS[h.vow].bard : '“Now that’s in every version. …Isn’t it? What did they promise, that last night?”')}${grid(VOWS, h.vow, 'vow', (k, v) => `${ic(v.icon)}<span><b>${v.name}</b></span>`, 'two')}<p class="gift">Keep your vow and you earn <b>Inspiration</b>: roll any d20 again.</p>`,
    on: { vow: ({ k }) => { h.vow = k; stage.hero?.hop(0.3); snd('pen'); } },
  },
  {   // 6: name
    ok: () => h.name.trim(), next: 'That was the name', near: HERO,
    html: () => `${verse(`“…and the name, as every child can tell, was ${h.name.trim() ? `<s>Sir Aldous Goodhelm</s> <ins>${esc(h.name.trim())}</ins>` : '<mark>Sir Aldous Goodhelm</mark>'}.”`)}<label class="namer"><span class="sr">Name</span><input id="name" maxlength="28" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="No, it was…" value="${esc(h.name)}"><button class="btn quiet" data-act="roll" aria-label="Roll a name">${ic('rolling-dices')}</button></label><div class="seg wideseg">${Object.entries(PRONOUNS).map(([k, p]) => `<button data-act="pro" data-k="${k}" class="${h.pro === k ? 'sel' : ''}">${p.label}</button>`).join('')}</div><button class="lk dark" data-act="card">${ic('scroll-unfurled')} See the character sheet</button>`,
    on: { roll: () => { const o = { rng: seed() }; h.name = rollName(o); snd('die'); }, pro: ({ k }) => { h.pro = k; }, card: () => heroCard(h, { swap: keep }) },
  },
];
function looks() { const p = PEOPLES[h.people]; if (!p.hair) return 'scales'; if (h.look.hair === 'none') return 'no hair at all'; return ['hair like soot', 'dark brown hair', 'chestnut hair', 'hair like copper', 'hair like fire', '', 'hair like snow', 'hair like iron', 'blue hair', 'green hair', 'purple hair'][h.look.hairColor]; }
function wardrobe() {
  const L = h.look, p = PEOPLES[h.people], c = CLASSES[h.cls], w = (k, v, inner, cls = '', color = '') => `<button class="${cls} ${String(L[k]) === String(v) ? 'sel' : ''}" ${color ? `style="--c:${color}" aria-label="${COLOR_NAMES[color] || 'Color'}"` : ''} data-act="look" data-k="${k}" data-v="${v}">${inner}</button>`, dress = (o) => img(figure({ ...h, look: { ...L, ...o } })), head = (o) => `<span class="crop">${dress({ hat: -1, ...o })}</span>`;
  const row = (n, inner) => `<h4>${n}</h4><div class="strip">${inner}</div>`, sw = (k, list) => list.map(([v, color]) => w(k, v, '', 'sw', color)).join('');
  if (tab === 'hair' && p.hair) return row('Style', Object.keys(HAIR).map((k) => w('hair', k, head({ hair: k }), 'th')).join('')) + row('Color', sw('hairColor', HAIR_COLORS.map((x, i) => [i, x]))) + row('Beard', Object.keys(BEARDS).map((k) => w('beard', k, head({ beard: k }), 'th')).join(''));
  if (tab === 'clothes') return row('Outfit', c.outfits.map((_, i) => w('outfit', i, dress({ outfit: i, cloak: 'none' }), 'th')).join('')) + (p.hair ? row('On your head', w('hat', -1, ic('cancel'), 'th no') + c.hats.map((_, i) => w('hat', i, `<span class="crop">${dress({ hat: i })}</span>`, 'th')).join('')) : '') + row('Cloak', w('cloak', 'none', ic('cancel'), 'sw no') + sw('cloak', Object.keys(CLOAKS).slice(1).map((k) => [k, CLOAK_COLORS[k]])));
  return row('Build', [0, 1].map((i) => w('build', i, dress({ build: i, cloak: 'none' }), 'th')).join('')) + row(p.hair ? 'Skin' : 'Scales', sw('tone', p.tones.map((x, i) => [i, x])));
}

let step = 0;
function draw(first) {
  const s = STEPS[step], html = s.html() + (s.next ? foot(s.next, s.ok()) : ''), on = { next, back, quick };
  for (const k in s.on || {}) on[k] = (d) => { s.on[k](d); keep(); draw(false); };
  if (first) sheet(html, on, { cls: 'make s' + step, near: s.near || HERO }); else redraw(html, on);
  const n = $('#name'); if (n) { n.oninput = () => { h.name = n.value.replace(/\s+/g, ' ').trimStart(); keep(); const p = $('.sung'); p.innerHTML = STEPS[6].html().match(/<p class="sung">(.*?)<\/p>/s)[1]; $('.go').disabled = !h.name.trim(); }; n.onkeydown = (e) => { if (e.key === 'Enter' && h.name.trim()) next(); }; }
}
function to(n) { step = n; data.step = n; keep(); draw(true); }
function back() { if (step === 1) { stage.hero.resize(1.12); stage.redress(stage.hero, LEGEND); } if (step === 4) tab = 'body'; to(step - 1); }
async function next() { if (step === 6) { finish(); return; } if (step === 3) tab = 'body'; to(step + 1); if (step === 1) toast('Each correction is a choice. You can go back.', 2400); }
function quick() { const o = { rng: seed() }, name = h.name; h = randomHero(o); if (name) h.name = name; keep(); show(); to(6); }

export async function make() {
  h = data.draft || blank(seed()); step = data.draft ? Math.min(6, data.step) : 0; if (step > 1 && !h.people) step = 1; keep(); audio.music('tavern'); aim(ROOM, 1000); await stage.open('tavern', { sound: snd }); await cast(); draw(true);
}
async function cast() {
  const m = stage.add(CAST.marlo, -2.75, -0.35, { size: 1.12, color: '#6b8a4a' }), a = stage.add(CAST.patron1, 2.5, -0.9, { size: 0.95, color: '#7a5a3a' }), b = stage.add(CAST.patron2, 3.6, -0.3, { size: 1, color: '#7a5a3a' }); stage.marlo = m;
  stage.hero = stage.add(h.people ? figure(h) : LEGEND, 0, 0.9, { size: 1.12 * (PEOPLES[h.people]?.size || 1), color: CLASSES[h.cls]?.color || '#c9973a' }); [m, a, b, stage.hero].forEach((x, i) => x.enter(i * 90).then(() => snd('land'))); await wait(620);
}
// The last word, then the book closes and the name goes on the cover.
async function finish() {
  h.name = h.name.trim(); if (!ready(h)) return; keep(); $('#name')?.blur(); stage.marlo?.hop(0.3);
  sheet(`${verse(`“…was <ins>${esc(h.name)}</ins>.”`)}${marlo('The whole inn has gone quiet. “I’ve sung that song for thirty years,” says Old Marlo. “How would *you* know a thing like that?”')}<div class="row"><button class="btn go" data-act="shut">${ic('book-cover')} Finish your drink, and go</button></div>`, { shut: cover }, { cls: 'make', near: ROOM });
}
async function cover() {
  closeSheet(); audio.music(''); putAway(); data.hero = h; data.draft = null; data.step = 0; data.battle = null; data.run = null; save(); stage.name(''); aim('shut', 1500); await stage.close({ sound: snd }); await wait(350);
  for (let i = 1; i <= h.name.length; i++) { stage.name(h.name, i); if (h.name[i - 1] !== ' ') { snd('stamp'); audio.note([3, 7, 10, 15, 19][i % 5] - 12, { vol: 0.05, len: 0.5 }); } await wait(95); }
  audio.grand(); stage.burst({ x: 0, y: 1.4, z: 1.4 }, 'spark', 34, { up: 3, out: 5, size: 0.3, life: 1300, spread: 3 }); await wait(700);
  sheet(`<p class="center">That’s how they sing it. This is how it went.</p><div class="row"><button class="btn go" data-act="open">${ic('open-book')} Open the book</button></div>`, { open: () => { closeSheet(); openBook(); } }, { cls: 'thin', near: 'shut' });
}
