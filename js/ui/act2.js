// The page every chapter of Act II begins on: the map, and which corner of it you'll go to. The words are in data/act2.js, and each realm has pages of its own (shore.js, steps.js).
import { sheet, closeSheet, ic, snd } from './dom.js';
import { stage } from '../stage/stage.js';
import { audio } from '../audio.js';
import { save } from '../save.js';
import { words, been, left, embark } from '../engine/story.js';
import { PAGES, MAP, GOING, REALM } from '../../data/act2.js';
import { REALMS } from '../../data/chapter3.js';
import { NUMBER } from '../../data/chapters.js';
import { turnTo, hud } from './book.js';
import { cast, clear, run, story, head, button, folk, heroAt, arrive, stale, WIDE } from './tale.js';
import { CORNER, burning, unroll } from './tale3.js';

export async function choose(next) {
  const gone = stale(), r = run(), P = { chapter: `Chapter ${NUMBER[r.chapter]}`, ...PAGES.choose }; audio.music('title'); closeSheet(); hud(P.chapter, P.title); clear(); await turnTo('map', WIDE); if (gone()) return; stage.corners = {}; await unroll(); if (gone()) return;
  await arrive([heroAt(0, 0.35), folk('bram', -0.95, 0.75), folk('dorrie', 0.95, 0.8), ...(r.friends.includes('pockets') ? [folk('pockets', 0.2, 1.4)] : [])], 90); if (gone()) return; const seen = new Set();
  const how = (id) => (been(r).includes(id) ? 'You’ve been here' : !REALM[id] ? 'Not finished yet' : burning(id) ? 'There’s a fire there' : 'It’s dark');
  const table = () => sheet(`${head(P)}<p class="hint top">${MAP.hint}</p><div class="ways pair">${Object.entries(REALMS).map(([id, R]) => `<button class="way ${seen.has(id) || been(r).includes(id) ? 'dim' : ''}" data-act="see" data-id="${id}">${ic(been(r).includes(id) ? 'check-mark' : R.icon)}<span><b>${R.name}</b><small>${how(id)}</small></span></button>`).join('')}</div>`, { see: ({ id }) => look(id) }, { near: WIDE });
  const look = (id) => { const [, x, z] = CORNER[id], R = REALMS[id], t = stage.corners[id], near = { x: x * 0.62, half: 2.5, top: 3.4, front: Math.min(3.1, z + 1.7), back: z - 1 }, was = been(r).includes(id), can = !!REALM[id] && left(r).includes(id); seen.add(id); t.swing(0.05, 700, 2); if (burning(id)) stage.burst(t.chest(), 'spark', 10, { up: 2.4, out: 1.4 }); snd('flip');
    sheet(`<h2>${R.name}</h2>${story(was ? [MAP.been] : can ? R.text : [...R.text, ...MAP.soon])}<div class="row"><button class="btn ${can ? 'quiet' : ''}" data-act="map">${can ? 'Not yet' : 'Back to the map'}</button>${can ? `<button class="btn go" data-act="go">${ic('compass')} ${MAP.go}</button>` : ''}</div>`, { map: table, go: () => off(id) }, { near }); };
  const off = (id) => { const t = stage.corners[id]; t.bright(1); stage.burst(t.chest(), 'spark', 18, { up: 3, out: 2 }); snd('stamp'); cast.hero.hop(0.45); sheet(`${story(words(r, GOING[id]))}${button('Set off')}`, { on: () => { if (!embark(r, id)) return; save(); next(); } }, { near: WIDE }); };
  sheet(`${head(P)}${story(words(r, P.text))}${button(P.go)}`, { on: table }, { near: WIDE });
}
