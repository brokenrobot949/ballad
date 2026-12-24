// The closed book on the table, with a gap where the name should be.
import { $, closeSheet, ic, aim, modal, redrawModal, closeModal, globals, esc } from './dom.js';
import { stage } from '../stage/stage.js';
import { audio } from '../audio.js';
import { data, save, shelf as books, putAway, finished } from '../save.js';
import { credits } from './credits.js';
import { make } from './make.js';
import { openBook, place } from './book.js';
import { DIFF } from '../../data/foes.js';
import { shelf, noRoom } from './shelf.js';
import { SHELF } from '../../data/shelf.js';
export function title() {
  document.body.classList.add('titled'); audio.music('title'); closeSheet(); if (finished(data.run) && !books().some((b) => b.done && b.id === data.hero.book)) putAway(); const r = data.run, up = books().length, going = r && data.hero, half = data.draft && data.step > 0; stage.name(data.hero ? data.hero.name : '');
  $('#title').innerHTML = `<nav>${half ? `<button class="btn big" data-act="half">${ic('conversation')} <span>Back to the bard<small>He’s kept your place</small></span></button>` : ''}${data.hero ? `<button class="btn big ${half ? 'quiet' : ''}" data-act="on">${ic('open-book')} <span>Open the book<small>${esc(data.hero.name)}, ${going ? place(r) : 'from the beginning'}</small></span></button>` : ''}
    <button class="btn ${half || data.hero ? 'quiet' : 'big'}" data-act="new">${ic('quill')} ${data.hero || half ? 'Begin another ballad' : 'Begin the ballad'}</button>${up ? `<button class="btn quiet" data-act="shelf">${ic('book-pile')} <span>${SHELF.name}<small>${SHELF.button(up)}</small></span></button>` : ''}<div class="lks"><button class="lk" data-act="settings">${ic('sound-on')} Settings</button><button class="lk" data-act="credits">${ic('scroll-unfurled')} Credits</button></div></nav>`;
  $('#title').hidden = false; aim('shut', 0);
  const go = async (f) => { $('#title').hidden = true; document.body.classList.remove('titled'); await f(); };
  Object.assign(globals, { settings, credits, shelf: () => go(() => shelf()), new: () => { const begin = () => go(() => { data.draft = null; data.step = 0; data.battle = null; save(); return make(); }); if (putAway()) begin(); else noRoom(begin); }, half: () => go(() => make()), on: () => go(() => openBook()) });
}
export function settings() {
  const s = data.settings, bar = (k, n) => `<div class="set"><b>${n}</b><span class="seg">${[['Off', 0], ['Low', 0.25], ['Medium', 0.5], ['High', 0.8]].map(([t, v]) => `<button data-act="vol" data-k="${k}" data-v="${v}" class="${s[k] === v ? 'sel' : ''}">${t}</button>`).join('')}</span></div>`;
  const draw = () => `<h2>Settings</h2><div class="set"><b>Fights</b><span class="seg">${Object.entries(DIFF).map(([k, d]) => `<button data-act="diff" data-k="${k}" class="${s.diff === k ? 'sel' : ''}">${d.name}</button>`).join('')}</span><p class="hint">${(DIFF[s.diff] || DIFF.hero).text} Changes start with the next fight.</p></div>${bar('music', 'Music')}${bar('sfx', 'Dice and pages')}<div class="set"><b>Shaking and flicker</b><span class="seg"><button data-act="still" data-v="" class="${s.still ? '' : 'sel'}">On</button><button data-act="still" data-v="1" class="${s.still ? 'sel' : ''}">Off</button></span></div><button class="btn wide" data-act="ok">Done</button>`;
  modal(draw(), { vol: ({ k, v }) => { s[k] = +v; audio.set(k, +v); save(); redrawModal(draw()); }, diff: ({ k }) => { s.diff = k; save(); redrawModal(draw()); }, still: ({ v }) => { s.still = stage.still = !!v; save(); redrawModal(draw()); }, ok: closeModal });
}
