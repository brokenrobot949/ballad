// Opens the game: fonts, pictures, the save, then the book on the table.
import { loadSheet } from './stage/tex.js';
import { stage } from './stage/stage.js';
import { load, save, data } from './save.js';
import { audio } from './audio.js';
import { $, closeModal, modalOpen, aim, wide, low } from './ui/dom.js';
import { title } from './ui/title.js';
import { tapStage } from './ui/fight.js';
const shape = () => { document.body.classList.toggle('wide', wide()); document.body.classList.toggle('low', low()); };
async function open() {
  load(); shape(); audio.vol = { music: data.settings.music, sfx: data.settings.sfx };
  await Promise.all([loadSheet(), ...['500 20px "Alegreya Sans"', '700 20px "Alegreya Sans"', '800 20px "Alegreya Sans"', '700 20px "Alegreya"', 'italic 500 20px "Alegreya"', '700 20px "Grenze Gotisch"'].map((f) => document.fonts.load(f, 'AaIi').catch(() => {}))]);
  stage.still = data.settings.still || matchMedia('(prefers-reduced-motion: reduce)').matches; stage.init($('#stage')); title(); const l = $('#loading'); l.classList.add('bye'); setTimeout(() => l.remove(), 600);
}
open().catch((e) => { console.error(e); $('#loading').innerHTML = '<p><b>The book won’t open.</b><br>It needs WebGL, which this browser has switched off or doesn’t have. A recent version of Chrome, Edge, Firefox or Safari should do it.</p>'; });
let timer = 0;
addEventListener('resize', () => { shape(); clearTimeout(timer); timer = setTimeout(() => { if (stage.r) aim(undefined, 200); }, 120); });
addEventListener('pointerdown', () => audio.start(), { once: true });
addEventListener('keydown', (e) => { audio.start(); if (e.key === 'Escape' && modalOpen()) closeModal(); });
document.addEventListener('visibilitychange', () => { audio.hush(document.hidden); if (document.hidden) save(); });
$('#stage').addEventListener('pointerup', tapStage);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});          // so it opens without a connection
document.addEventListener('contextmenu', (e) => { if (e.target.closest('#over,#stage')) e.preventDefault(); });
