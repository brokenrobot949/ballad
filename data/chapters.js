// The chapters side by side. Pages and scenes have names of their own, so they can be looked up in one place. Who helps, the Big Roll, the market and the song belong to a chapter.
import * as ONE from './chapter1.js';
import * as TWO from './chapter2.js';
import * as THREE from './chapter3.js';
export const CHAPTERS = { 1: ONE, 2: TWO, 3: THREE };
export const LAST = 3;          // as far as the book goes so far
export const FIRST = { 1: 'mountain', 2: 'door', 3: 'coach' };          // the page each chapter opens on
export const book = (run) => CHAPTERS[run?.chapter || 1];
export const PAGES = { ...ONE.PAGES, ...TWO.PAGES, ...THREE.PAGES };
export const SCENES = { ...ONE.SCENES, ...TWO.SCENES, ...THREE.SCENES };
export const NUMBER = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
