// What lasts between visits. One key, since all of Rob's games share an address.
const KEY = 'ballad:save';
const fresh = () => ({ v: 1, draft: null, step: 0, hero: null, run: null, battle: null, played: 0, ends: [], settings: { music: 0.5, sfx: 0.8, still: false, diff: 'hero' } });
export let data = fresh();
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) data = { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings } }; if (data.battle && data.battle.v !== 2) data.battle = null; } catch { /* a save that can't be read is no save */ } return data; }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private window: play on without saving */ } }
export const seed = () => (crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0;
