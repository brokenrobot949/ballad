// The chapters side by side. Pages and scenes have names of their own, so they can be looked up in one place. Who helps, the Big Roll, the market and the song belong to a chapter.
import * as ONE from './chapter1.js';
import * as TWO from './chapter2.js';
export const CHAPTERS = { 1: ONE, 2: TWO };
export const book = (run) => CHAPTERS[run?.chapter || 1];
export const PAGES = { ...ONE.PAGES, ...TWO.PAGES };
export const SCENES = { ...ONE.SCENES, ...TWO.SCENES };
export const NUMBER = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
