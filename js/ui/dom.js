// Little helpers for the paper-and-ink part of the screen.
import { stage } from '../stage/stage.js';
import { audio } from '../audio.js';
import { iconSvg, figureUrl } from '../stage/tex.js';
export const $ = (q, root = document) => root.querySelector(q);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ic = iconSvg;
export const img = (layers, cls = '', o) => `<img class="mini ${cls}" src="${figureUrl(layers, o)}" alt="">`;
export const plus = (n) => (n < 0 ? `−${-n}` : `+${n}`);
export const em = (s) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
export const snd = (k) => audio.play(k);

export const low = () => innerHeight < 540 && innerWidth / innerHeight > 1.3;        // a phone on its side: everything you read goes on the right
export const wide = () => !low() && innerWidth >= 900 && innerWidth / innerHeight > 1.15;
let focus = null;                                                                    // which part of the page to look at
export function aim(near, ms) {
  if (near !== undefined) focus = near; const p = $('#sheet .page'), up = p && !$('#sheet').hidden, w = up ? p.offsetWidth : 0, h = up ? p.offsetHeight : 0, side = low() || wide(), put = (k, v) => document.body.style.setProperty(k, v + 'px'), n = focus && focus !== 'shut' ? focus : null, extra = { near: n && wide() ? { ...n, half: n.half * 1.28, top: n.top * 1.25 } : n, shut: focus === 'shut' };
  put('--sheet', side ? 0 : h); put('--side', side ? w : 0);
  const nav = !$('#title').hidden && $('#title nav'); if (nav) { stage.aim(low() ? { top: 16, bottom: 16, right: nav.offsetWidth + 30, ...extra } : { top: 30, bottom: nav.offsetHeight + (wide() ? 52 : 30), ...extra }, ms); return; }
  if (low()) stage.aim({ top: 10, bottom: 8, right: w, ...extra }, ms); else if (wide()) stage.aim({ top: 30, bottom: 30, right: w ? w + 40 : 0, ...extra }, ms); else stage.aim({ top: 50, bottom: up ? h + 6 : 150, ...extra }, ms);
}

let handlers = {};
export function sheet(html, on = {}, { cls = '', sound = 'slide', near, ms } = {}) {
  const el = $('#sheet'), was = !el.hidden && el.classList.contains('in'); handlers = on; el.className = 'sheet ' + cls + (was ? ' in' : ''); el.innerHTML = `<div class="page">${html}</div>`; el.hidden = false; void el.offsetWidth; el.classList.add('in'); if (sound) snd(sound); aim(near, ms); return el;
}
export function redraw(html, on) { const p = $('#sheet .page'), y = p.scrollTop, rows = [...p.querySelectorAll('.strip')].map((x) => x.scrollLeft); if (on) handlers = on; const h = p.offsetHeight; p.innerHTML = html; p.scrollTop = y; p.querySelectorAll('.strip').forEach((x, i) => { x.scrollLeft = rows[i] || 0; }); if (Math.abs(p.offsetHeight - h) > 3) aim(undefined, 300); }
export function closeSheet() { const el = $('#sheet'); el.classList.remove('in'); el.hidden = true; el.innerHTML = ''; handlers = {}; }
let modalOn = {};
export function modal(html, on = {}, { cls = '' } = {}) { const el = $('#modal'); modalOn = on; el.className = 'modal ' + cls; el.innerHTML = `<div class="scrim" data-act="close"></div><div class="card" role="dialog" aria-modal="true"><button class="x" data-act="close" aria-label="Close">${ic('cancel')}</button><div class="in-card">${html}</div></div>`; el.hidden = false; snd('slide'); $('.x', el).focus({ preventScroll: true }); }
export function redrawModal(html, on) { const c = $('#modal .in-card'); if (!c) return; const y = c.scrollTop; if (on) modalOn = on; c.innerHTML = html; c.scrollTop = y; }
export function closeModal() { const el = $('#modal'); el.hidden = true; el.innerHTML = ''; modalOn = {}; }
export const modalOpen = () => !$('#modal').hidden;
export const globals = {};
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]'); if (!t || t.disabled) return; const act = t.dataset.act; audio.start();
  if (t.closest('#modal')) { if (act === 'close') { snd('back'); closeModal(); return; } const f = modalOn[act]; if (f) { snd('tap'); f(t.dataset, t); } return; }
  const f = t.closest('#sheet') ? handlers[act] : globals[act]; if (f) { snd('tap'); f(t.dataset, t); }
});
export function toast(html, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; $('#toasts').append(t); while ($('#toasts').children.length > 2) $('#toasts').firstChild.remove(); setTimeout(() => t.classList.add('bye'), ms); setTimeout(() => t.remove(), ms + 400); }
