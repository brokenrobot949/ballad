// The shelf: a row of ballads, taking one down, and reading it from the beginning. What's on it is kept in save.js.
import { $, sheet, closeSheet, ic, img, esc, em, snd, globals, modal, closeModal, modalOpen, toast } from './dom.js';
import { now } from './rolls.js';
import { stage } from '../stage/stage.js';
import { audio } from '../audio.js';
import { data, shelf as books, onTable, takeDown, throwOut, finished } from '../save.js';
import { figure, titleOf } from '../engine/hero.js';
import { verses, chapterOf } from '../engine/verse.js';
import { SHELF as T } from '../../data/shelf.js';
import { PEOPLES } from '../../data/peoples.js';
import { CLASSES } from '../../data/classes.js';
import { PATHS } from '../../data/paths.js';
import { ENDINGS } from '../../data/endings.js';
import { NUMBER } from '../../data/chapters.js';
import { heroCard } from './card.js';
import { keepsake } from './keep.js';
import { openBook, leave, place, hud, lastPage } from './book.js';
import { lookBack } from './tale.js';
import { title } from './title.js';
import { wait } from '../stage/anim.js';

const who = (b) => b.run?.hero || b.hero, first = (h) => h.name.trim().split(/\s+/)[0], what = (h) => `${PEOPLES[h.people].name} ${CLASSES[h.cls].name}`;
const upTo = (b) => (!b.run ? 0 : b.done || (b.run.at === 'end' && b.run.big) ? b.run.chapter : b.run.chapter - 1);          // how many chapters there are to read
const shape = (id) => { let n = 7; for (const c of id) n = (n * 31 + c.charCodeAt(0)) >>> 0; return [136 + n % 25, 48 + (n >> 5) % 10]; };          // no two the same height, and always the same one
const spine = (b, i, landed) => { const h = who(b), [t, w] = shape(b.id), n = h.name.trim(), words = n.split(/\s+/), long = Math.max(...words.map((x) => x.length)), tall = long > 10 ? 158 : t, one = n.length * 11 < tall - 52, size = Math.floor(Math.max(11, one ? Math.min(25, (tall - 56) / n.length / 0.5) : Math.min(20, (tall - 56) / long / 0.5))), thick = one ? w : Math.max(w, size * Math.min(3, words.length) + 10); return `<span class="slot"><button class="spine ${b.done ? 'done' : ''} ${b.id === landed ? 'landed' : ''}" data-act="take" data-id="${b.id}" style="--c:${CLASSES[h.cls].color};--h:${tall}px;--w:${thick}px;--f:${size}px" aria-label="The Ballad of ${esc(n)}. ${what(h)}, ${b.done ? 'finished' : 'not finished yet'}">${ic(b.done ? ENDINGS[b.run.stand || 'dawn'].icon : CLASSES[h.cls].icon)}<b>${esc(n)}</b></button></span>`; };

// landed: the id of one that's only just gone up
export function shelf(landed = '') {
  const list = books(), b = list.find((x) => x.id === landed); audio.music('title'); stage.name(data.hero ? data.hero.name : '');
  sheet(`<h2>${T.name}</h2><div class="case">${list.map((x, i) => spine(x, i, landed)).join('')}<span class="slot odd">${ic('candle-holder')}</span></div><p class="hint">${b ? em(T.landed(esc(first(who(b))))) : list.length ? T.hint : T.bare}</p><div class="row"><button class="btn quiet go" data-act="off">${ic('book-cover')} ${T.off}</button></div>`,
    { take: ({ id }, el) => { el.classList.add('out'); snd('slide'); wait(200).then(() => { if (el.isConnected) down(id); }); }, off: () => { closeSheet(); title(); } }, { cls: 'shelf', near: 'shut' });
  if (b) wait(420).then(() => { snd('land'); audio.good(); stage.shake(0.12); }); $('#sheet .landed')?.scrollIntoView({ block: 'nearest' });
}
// One of them, in your hands. Its name's on the cover, on the table.
function down(id, sure = false) {
  const b = books().find((x) => x.id === id); if (!b) { shelf(); return; } const h = who(b), n = upTo(b), here = onTable(b), other = !here && data.hero && !finished(data.run), name = esc(first(h)), t = h.title && titleOf(h);
  if (stage.coverName !== h.name) { stage.name(h.name); snd('place'); stage.burst({ x: 0, y: 1.4, z: 1.4 }, 'spark', 12, { up: 2.4, out: 4, size: 0.24, life: 900, spread: 3 }); }
  const top = `<div class="who">${img(figure(h), 'big')}<div><h2>${esc(h.name)}</h2>${t && t !== h.name ? `<p class="sub titled">${esc(t)}</p>` : ''}<p class="sub">${what(h)}${PATHS[h.path] ? ` · ${PATHS[h.path].name}` : ''} · level ${h.level || 1}</p></div></div>`;
  if (sure) { sheet(`${top}<p class="story gap">${T.ask(name)}</p><div class="stack"><button class="btn quiet" data-act="no">${T.no}</button><button class="btn" data-act="yes">${ic('cancel')} ${T.yes}</button></div>`, { no: () => down(id), yes: () => { if (throwOut(id)) toast(T.gone); shelf(); } }, { cls: 'shelf', near: 'shut' }); return; }
  sheet(`${top}${b.done ? `<h4>${T.ended}</h4><div class="tags">${b.ends.filter((e) => ENDINGS[e]).map((e) => `<span>${ic(ENDINGS[e].icon)} ${ENDINGS[e].name}</span>`).join('')}</div><p class="hint">${b.on ? T.since(new Date(b.on).toLocaleDateString('en-US', { dateStyle: 'long' })) : ''}${here ? ` ${T.table}` : ''}</p>` : `<p class="hint">${T.ribbon(b.run ? place(b.run) : 'at the beginning')}</p>`}
    <div class="stack">${b.done ? '' : `<button class="btn" data-act="open">${ic('open-book')} ${T.on}</button>`}${n ? `<button class="btn ${b.done ? '' : 'quiet'}" data-act="read">${ic(b.done ? 'open-book' : 'musical-notes')} <span>${b.done ? T.read : T.some}<small>${b.done ? T.readSmall : T.someSmall(n)}</small></span></button>` : ''}${b.done ? `<button class="btn quiet" data-act="open">${ic('pencil')} <span>${T.last}<small>${T.lastSmall}</small></span></button>` : ''}
    <div class="row">${n ? `<button class="btn quiet" data-act="keep">${ic('scroll-unfurled')} ${T.picture}</button>` : ''}<button class="btn quiet" data-act="card">${ic(CLASSES[h.cls].icon)} ${T.sheet}</button></div>${other ? `<p class="hint">If you open it, ${T.swap(esc(first(data.hero)))}</p>` : ''}
    <div class="row"><button class="btn quiet" data-act="back">${ic('book-pile')} ${T.back}</button><button class="btn quiet" data-act="lose">${ic('cancel')} ${T.lose}</button></div></div>`,
  { back: () => shelf(), read: () => read(b, 1), keep: () => keepsake(b.run), card: () => heroCard(h, { run: b.run }), lose: () => down(id, true), open: () => { if (!takeDown(id)) { noRoom(); return; } stage.name(h.name); closeSheet(); openBook(); } }, { cls: 'shelf', near: 'shut' });
}
// It reads itself back on the last page of every chapter, with whoever was there at the time.
function read(b, n) {
  const stop = () => { lookBack(null); leave().then(() => down(b.id)); }, run = chapterOf(b.run, n), last = n >= upTo(b); if (n < 2) run.hero = { ...run.hero, path: '' }; now.turn++; now.busy = false; closeSheet();
  const page = () => {
    hud(`Chapter ${NUMBER[n]}`, esc(first(who(b)))); Object.assign(globals, { card: () => { if (!modalOpen()) heroCard(who(b), { run: b.run }); }, home: stop }); let i = 0; [0, 1].forEach((k) => setTimeout(() => snd('pen'), k * 380));
    sheet(`<p class="chapter">Chapter ${NUMBER[n]}</p><div class="ballad">${verses(run).map((s) => `<p>${s.map((l) => `<span style="animation-delay:${(0.1 + i++ * 0.09).toFixed(2)}s">${esc(l)}</span>`).join('')}</p>`).join('')}</div><div class="row">${last ? '' : `<button class="btn quiet" data-act="stop" aria-label="${T.shut}">${ic('book-cover')}</button>`}<button class="btn go" data-act="on">${last ? `${ic('book-cover')} ${T.shut}` : `${ic('open-book')} ${T.turn}`}</button></div>`, { stop, on: () => (last ? stop() : read(b, n + 1)) }, { cls: 'end song', sound: 'page', near: { x: 0, half: 4.15, top: 4.1, front: 3.2, back: -2.3 } });
  };
  lookBack(run, page); lastPage();
}
// This computer can't hold any more, so don't lose the one that's on the table.
export function noRoom(anyway) { const n = esc(first(data.hero)); modal(`<h2>${T.full}</h2><p class="story">${T.fullText(n)}</p><button class="btn wide" data-act="ok">${T.leave}</button>${anyway ? `<button class="btn quiet wide" data-act="any">${T.anyway(n)}</button>` : ''}`, { ok: closeModal, any: () => { closeModal(); anyway(); } }); }
