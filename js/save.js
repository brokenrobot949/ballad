// What lasts between visits. Two keys, since all of Rob's games share an address: the ballad on the table, and the shelf.
const KEY = 'ballad:save', SHELF = 'ballad:shelf';
const fresh = () => ({ v: 1, draft: null, step: 0, hero: null, run: null, battle: null, played: 0, ends: [], settings: { music: 0.5, sfx: 0.8, still: false, diff: 'hero' } });
export let data = fresh();
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) data = { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings } }; if (data.battle && data.battle.v !== 2) data.battle = null; } catch { /* a save that can't be read is no save */ } return data; }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private window: play on without saving */ } }
export const seed = () => (crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0;

// ---------------------------------------------------------------- the shelf: { id, hero, run, battle, done, ends, on }, one for each ballad
const all = () => { try { const s = JSON.parse(localStorage.getItem(SHELF) || 'null'); return s?.v === 1 && Array.isArray(s.books) ? s.books.filter((b) => b?.id && b.hero) : []; } catch { return []; } };
const keep = (books) => { try { localStorage.setItem(SHELF, JSON.stringify({ v: 1, books })); return true; } catch { return false; } };          // false: there's no room left
export const finished = (run) => !!run && run.chapter > 9 && run.at === 'end' && !!run.big;
// What you can see on it. A ballad that isn't finished isn't on the shelf while it's on the table.
export const shelf = () => all().filter((b) => b.done || b.id !== data.hero?.book);
export const onTable = (b) => !!b && b.id === data.hero?.book;
// Put a copy of whatever's on the table on the shelf. Once a ballad's finished it stays finished, even if somebody's gone back to the pencil since.
export function putAway(when = 0) {          // when: if it's been finished just now
  const h = data.hero; if (!h) return true; if (!h.book) { h.book = `b${seed().toString(36)}`; save(); }
  const books = all(), i = books.findIndex((b) => b.id === h.book), was = books[i], done = finished(data.run); if (was?.done && !done) return true;
  const b = { id: h.book, hero: h, run: data.run, battle: done ? null : data.battle, done, ends: done ? [...new Set([...(was?.ends || []), data.run.stand || 'dawn'])] : [], on: done ? was?.on || when : 0 };
  if (was) books[i] = b; else books.push(b); return keep(books);
}
// Take one down and put it on the table. Whatever was there goes up in its place.
export function takeDown(id) {
  const b = all().find((x) => x.id === id); if (!b || !putAway()) return false; data.hero = b.hero; data.run = b.run; data.battle = b.battle?.v === 2 ? b.battle : null; save(); return true;
}
export function throwOut(id) {
  const b = all().find((x) => x.id === id); if (!b || !keep(all().filter((x) => x.id !== id))) return false; if (onTable(b) && finished(data.run)) { data.hero = data.run = data.battle = null; save(); } return true;          // a finished one that's on the table as well goes from there too
}
