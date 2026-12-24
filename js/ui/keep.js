// The ballad so far, written out on one big sheet of paper with your figure at the top, for keeping.
import { modal, ic, esc, toast } from './dom.js';
import { canvas, figure as paper, seeded, grain } from '../stage/tex.js';
import { ballad } from '../engine/verse.js';
import { figure, titleOf } from '../engine/hero.js';
import { NUMBER } from '../../data/chapters.js';

const W = 640, LINE = 29, GAP = 19, TOP = 440, EDGE = 74;          // one chapter to a column
export async function picture(run) {
  const parts = ballad(run), h = run.hero, deep = Math.max(...parts.map((p) => p.reduce((n, v) => n + v.length * LINE + GAP, 0))), cols = parts.length > 5 ? Math.ceil(parts.length / 2) : parts.length, tier = (i) => Math.floor(i / cols), wide = EDGE * 2 + W * cols - (cols > 1 ? 40 : 0), tall = TOP + (deep + 60) * (tier(parts.length - 1) + 1) + 90, c = canvas(wide, tall), g = c.getContext('2d'), mid = wide / 2, rnd = seeded(7);
  await Promise.all(['500 24px Alegreya', 'italic 500 24px Alegreya', '600 60px "Grenze Gotisch"', '800 17px "Alegreya Sans"'].map((f) => document.fonts.load(f)));
  const paint = g.createRadialGradient(mid, tall * 0.4, 100, mid, tall * 0.5, Math.max(wide, tall) * 0.75); paint.addColorStop(0, '#fbf1d6'); paint.addColorStop(0.7, '#f1dfb4'); paint.addColorStop(1, '#d5b57a'); g.fillStyle = paint; g.fillRect(0, 0, wide, tall); grain(g, wide, tall, 0.35);
  g.strokeStyle = '#8f2a20'; g.lineWidth = 5; g.strokeRect(26, 26, wide - 52, tall - 52); g.strokeStyle = '#b98a3a'; g.lineWidth = 2; g.strokeRect(37, 37, wide - 74, tall - 74); for (const [x, y] of [[32, 32], [wide - 32, 32], [32, tall - 32], [wide - 32, tall - 32]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#8f2a20'; g.fillRect(-13, -13, 26, 26); g.fillStyle = '#e2b65a'; g.fillRect(-6, -6, 12, 12); g.restore(); }
  g.textAlign = 'center'; const put = (t, y, font, color, max = wide - 130) => { g.font = font; g.fillStyle = color; g.fillText(t, mid, y, max); };
  const glow = g.createRadialGradient(mid, 175, 10, mid, 175, 150); glow.addColorStop(0, '#fff3c0'); glow.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = glow; g.fillRect(mid - 160, 20, 320, 320);
  const f = paper(figure(h)), [x0, y0, w0, h0] = f.box, k = Math.min(210 / h0, 240 / w0); g.drawImage(f.c, x0, y0, w0, h0, mid - w0 * k / 2, 270 - h0 * k, w0 * k, h0 * k);
  put('The Ballad of', 312, 'italic 500 30px Alegreya', '#7a5a30'); put(h.name, 366, '600 62px "Grenze Gotisch"', '#8f2a20'); const t = h.title && titleOf(h); if (t && t !== h.name) put(t, 398, 'italic 500 23px Alegreya', '#7a5a30');
  parts.forEach((part, i) => { const c = i % cols, over = TOP + tier(i) * (deep + 60), x = EDGE + W * c + (cols === 1 ? (wide - EDGE * 2) / 2 : W / 2 - 20); let y = over; g.font = '800 17px "Alegreya Sans"'; g.fillStyle = '#a5772a'; g.fillText(`CHAPTER ${NUMBER[i + 1].toUpperCase()}`, x, y); y += 40; for (const v of part) { v.forEach((l) => { g.font = '500 24px Alegreya'; g.fillStyle = '#3d2614'; g.fillText(l, x, y + (rnd() - 0.5), W - 50); y += LINE; }); y += GAP; } if (c) { g.strokeStyle = 'rgba(160,110,50,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(EDGE + W * c - 20, over); g.lineTo(EDGE + W * c - 20, over + deep); g.stroke(); } });
  put(run.chapter > 9 && run.big ? 'THE END. (Or is it?)' : '…and it isn’t finished yet.', tall - 72, 'italic 500 22px Alegreya', '#7a5a30'); return c;
}
export async function keepsake(run) {
  const c = await picture(run), name = `The Ballad of ${run.hero.name}.png`.replace(/[\\/:*?"<>|]/g, ''), blob = await new Promise((ok) => c.toBlob(ok, 'image/png')), file = new File([blob], name, { type: 'image/png' }), hand = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] });
  const down = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); toast(`${ic('check-mark')} Saved with your downloads.`); };
  modal(`<h2>Yours to keep</h2><img class="keepsake" src="${c.toDataURL('image/jpeg', 0.9)}" alt="The Ballad of ${esc(run.hero.name)}, written out on one big sheet of paper"><div class="row"><button class="btn" data-act="save">${ic('scroll-unfurled')} ${hand ? 'Save or send it' : 'Save the picture'}</button></div>`, { save: async () => { if (!hand) { down(); return; } try { await navigator.share({ files: [file], title: name.slice(0, -4) }); } catch (e) { if (e.name !== 'AbortError') down(); } } });
}
