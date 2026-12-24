// The chapters side by side. Pages and scenes have names of their own, so they can be looked up in one place. Who helps, the Big Roll, the market and the song belong to a chapter.
import * as ONE from './chapter1.js';
import * as TWO from './chapter2.js';
import * as THREE from './chapter3.js';
import * as ACT2 from './act2.js';
import * as EIGHT from './chapter8.js';
import * as NINE from './chapter9.js';
export const CHAPTERS = { 1: ONE, 2: TWO, 3: THREE, 8: EIGHT, 9: NINE };
// Chapters Four to Seven are the four realms, in whatever order you like, so what's in a chapter depends on run.realm. Until you've picked one, there's only the map.
export const REALM = ACT2.REALM, CORNERS = ACT2.CORNERS;
export const FIRST = { 1: 'mountain', 2: 'door', 3: 'coach', 8: 'lastday', 9: 'harness' };          // the page each chapter opens on. For Four to Seven it's the map, 'choose'
export const book = (run) => REALM[run?.realm] || CHAPTERS[run?.chapter || 1] || ACT2;
export const PAGES = Object.assign({}, ONE.PAGES, TWO.PAGES, THREE.PAGES, ACT2.PAGES, EIGHT.PAGES, NINE.PAGES, ...Object.values(REALM).map((r) => r.PAGES));
export const SCENES = Object.assign({}, ONE.SCENES, TWO.SCENES, THREE.SCENES, EIGHT.SCENES, NINE.SCENES, ...Object.values(REALM).map((r) => r.SCENES));
export const NUMBER = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
