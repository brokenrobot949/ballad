// Looks for mistakes without opening a browser: missing files, icons and paper layers, words that mustn't be in the game, and verses that don't fill in.
// node tools/check.mjs          (node tools/check.mjs fix  also rewrites the list of files sw.js keeps for playing offline)
import { writeFileSync, readFileSync as rd, existsSync as has, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { ICONS } from '../data/icons.js';
import { LAYERS } from '../data/layers.js';
import { PEOPLES, HAIR, BEARDS, CLOAKS, HAIR_COLORS, LEGEND, CAST } from '../data/peoples.js';
import { CLASSES, SKILLS } from '../data/classes.js';
import { BACKGROUNDS, VOWS, PRONOUNS } from '../data/past.js';
import { FIGHTS, LINES } from '../data/fights.js';
import { FOES } from '../data/foes.js';
import { PAGES, SPOTS, SCENES, HELP, BIG, HOOK, VERSES } from '../data/chapter1.js';
import { MOVES, CARDS, FRIENDS } from '../data/moves.js';
import { newRun, words, choices, helpers } from '../js/engine/story.js';
import { figure, blank, sheetOf } from '../js/engine/hero.js';
import { verses } from '../js/engine/verse.js';
let bad = 0; const no = (t) => { bad++; console.log('  ✗ ' + t); }, root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1').replaceAll('%20', ' ');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; }), code = [...walk(join(root, 'js')), ...walk(join(root, 'data'))].filter((f) => f.endsWith('.js'));
for (const f of [...code, join(root, 'index.html'), join(root, 'css/game.css')]) {
  const s = rd(f, 'utf8'), n = relative(root, f);
  for (const m of s.matchAll(/(?:from|import\()\s*'(\.[^']+)'/g)) if (!has(join(dirname(f), m[1]))) no(`${n} asks for ${m[1]}, which isn't there`);
  if (/D&D|Dungeons|Beholder|Mind Flayer|Faer/i.test(s)) no(`${n} uses a name the game mustn't`);
  if (/(?:src|href)="https?:|fetch\(['"`]https?:|url\(https?:|from 'https?:/.test(s) && !/credits/i.test(s)) no(`${n} reaches out to another site`);
  for (const m of s.matchAll(/localStorage\.\w+\('([^']+)/g)) if (!m[1].startsWith('ballad:')) no(`${n} saves under ${m[1]}`);
  for (const pat of [/\bic\('([a-z0-9-]+)'/g, /icon: '([a-z0-9-]+)'/g, /drawIcon\([^,]+, '([a-z0-9-]+)'/g]) for (const m of s.matchAll(pat)) if (!ICONS[m[1]]) no(`${n}: no icon called ${m[1]}`);
}
for (const m of rd(join(root, 'index.html'), 'utf8').matchAll(/(?:src|href)="([^":]+)"/g)) if (!has(join(root, m[1]))) no(`index.html asks for ${m[1]}`);
for (const m of rd(join(root, 'css/game.css'), 'utf8').matchAll(/url\(\.\.\/([^)]+)\)/g)) if (!has(join(root, m[1]))) no(`the styles ask for ${m[1]}`);
const known = (ls, w) => { for (const l of ls) { const k = Array.isArray(l) ? l[0] : l; if (LAYERS[k] === undefined) no(`${w}: no paper layer called ${k}`); } };
known(LEGEND, 'statue'); for (const k in CAST) known(CAST[k], k);
let looks = 0; for (const people in PEOPLES) for (const cls of ['', ...Object.keys(CLASSES)]) for (let i = 0; i < 6; i++) for (const build of [0, 1]) { const h = blank(1); Object.assign(h, { people, cls }); const keys = [Object.keys(HAIR), Object.keys(BEARDS), Object.keys(CLOAKS)]; Object.assign(h.look, { build, outfit: cls ? i % CLASSES[cls].outfits.length : 0, hat: cls ? i % CLASSES[cls].hats.length : -1, hair: keys[0][i % keys[0].length], beard: keys[1][i % keys[1].length], cloak: keys[2][i % keys[2].length], hairColor: i % HAIR_COLORS.length }); known(figure(h), `${people} ${cls || 'with no class yet'}`); looks++; }
// every song that could come out of the chapter
let songs = 0; const mend = (id) => [...Object.keys(FIGHTS[id].endings), ...(id === 'tomb' ? ['rose'] : [])], hero = (o = {}) => ({ ...blank(1), people: 'human', cls: 'fighter', past: 'baker', vow: 'small', name: 'Ash Reed', ...o });
const sing = (o, w) => { const v = verses(o); if (v.some((x, i) => i !== 1 && x.length !== 4)) no(`${w}: a verse isn't four lines`); if (/[{}]|undefined/.test(v.flat().join())) no(`${w}: a verse has a gap in it`); songs++; };
for (const pro in PRONOUNS) for (const id of ['tomb', 'lamps', 'hill']) for (const way in FIGHTS[id].approach) for (const end of mend(id)) for (const tier of BIG.tiers) for (const met of ['none', 'posy', 'keep', 'bram', 'mayor', 'pockets']) { const r = newRun(hero({ pro }), 1); r.done = ['inn']; r.help = met === 'none' ? [] : [met, 'marlo']; r.tale = { [id]: { approach: way, end: end === 'rose' ? 'beat' : end, rose: end === 'rose', props: id === 'lamps' && tier.id === 'day' ? ['lamp'] : [] } }; r.big = { tier: tier.id, dice: tier.id === 'day' ? 7 : tier.id === 'lamp' ? 4 : 1 }; sing(r, `${id} ${way} ${end}`); }
// every page and every conversation, for everybody it could happen to
let said = 0; const fine = (v, w) => { said++; if (!v.length || v.some((t) => typeof t !== 'string' || !t || /undefined|\[object|NaN/.test(t))) no(`${w}: something's missing from the words`); };
for (const people in PEOPLES) for (const past in BACKGROUNDS) for (const vow in VOWS) for (const flags of [{}, { robbed: true }, { beaten: true }, { beaten: true, flat: true }]) { const r = newRun(hero({ people, past, vow }), 1); r.flags = flags; if (!Object.keys(flags).length) r.friends = ['pockets'];
  for (const k in PAGES) if (PAGES[k].text) fine(words(r, PAGES[k].text), 'page ' + k); fine(words(r, HOOK.text), 'the hook');
  for (const k in SCENES) { fine(words(r, SCENES[k].text), k); fine(words(r, SCENES[k].say), k); for (const c of choices(r, k)) { if (!c.name || !ICONS[c.icon]) no(`${k} ${c.id} has no name or icon`); for (const y of c.skill ? ['yes', 'no'] : ['yes']) { const o = c[y]; if (!o) { no(`${k} ${c.id} has nothing for ${y}`); continue; } fine([...words(r, o.text), ...words(r, o.say)], `${k} ${c.id} ${y}`); if (o.help && !HELP[o.help]) no(`${k} ${c.id}: nobody called ${o.help}`); } if (c.skill && !SKILLS[c.skill]) no(`${k} ${c.id}: no skill called ${c.skill}`); for (const t of c.tags || []) if (!Object.values(VOWS).some((v) => v.tags.includes(t)) && !['bold', 'joke', 'kind', 'honest', 'proud', 'patient', 'spare', 'finish', 'pay'].includes(t)) no(`${k} ${c.id}: odd tag ${t}`); } }
  r.help = Object.keys(HELP); r.vows = 1; for (const h of helpers(r)) fine([h.name, h.line], 'helper ' + h.id); }
for (const id in SPOTS) if (!CAST[SPOTS[id].who]) no(`nobody dressed as ${SPOTS[id].who}`);
for (const id in FIGHTS) { const f = FIGHTS[id]; if (!FOES[f.foe]) no(`${id}: no foe called ${f.foe}`); if (!has(join(root, `assets/audio/music/${f.music}.mp3`))) no(`${id}: no music called ${f.music}`); for (const w in f.approach || {}) { const a = f.approach[w]; if (!SKILLS[a.skill] || !a.yes || !a.no) no(`${id} ${w} isn't finished`); } for (const k in f.lines) if (k !== 'first' && !(Array.isArray(f.lines[k]) && f.lines[k].length)) no(`${id}: no words for ${k}`); }
for (const k of ['hit', 'miss', 'crit', 'one', 'duck', 'hurt', 'heavy', 'windup', 'trip', 'prone', 'closeIn', 'fallBack', 'foeIn', 'push', 'free', 'wasted', 'eat', 'cover', 'guard', 'stepIn', 'uncanny', 'graze', 'spirit', 'aim', 'misty', 'down', 'up', 'holdYes', 'holdNo']) if (!LINES[k]) no(`nothing to say for ${k}`);
for (const f in FRIENDS) for (const c of FRIENDS[f].cards) if (!CARDS[c]) no(`${f} has no card called ${c}`);
for (const c in CLASSES) for (const m of [...CLASSES[c].moves, ...CLASSES[c].learn, ...CLASSES[c].epic, CLASSES[c].main]) if (!MOVES[m]) no(`${c} has no move called ${m}`); for (const b in BACKGROUNDS) for (const s of BACKGROUNDS[b].skills) if (!SKILLS[s]) no(`${b}: no skill called ${s}`); for (const p in PEOPLES) for (const cls in CLASSES) for (const past in BACKGROUNDS) { const s = sheetOf({ people: p, cls, past }); if (!(s.hp > 8 && s.hp < 30 && s.ac >= 11 && s.ac <= 18 && s.skills.length === 4)) no(`odd numbers for a ${p} ${cls} ${past}: ${s.hp} Hit Points, Armor ${s.ac}, ${s.skills.length} skills`); }
for (const v in VOWS) if (!VOWS[v].tags?.length) no(`vow ${v} can't be kept`); void VERSES;
// the files that are kept for playing offline
const all = (d) => readdirSync(join(root, d)).flatMap((f) => (statSync(join(root, d, f)).isDirectory() ? all(`${d}/${f}`) : [`${d}/${f}`])).filter((f) => !/LICENSE|share\.jpg|icon-(180|512|mask)/.test(f)), files = ['index.html', 'manifest.webmanifest', ...['assets', 'css', 'data', 'js', 'vendor'].flatMap(all)].sort(), tune = (f) => f.startsWith('assets/audio/music/'), sw = join(root, 'sw.js');
const was = rd(sw, 'utf8'), want = was.replace(/const BOOK = \[[^\]]*\];/, () => `const BOOK = ${JSON.stringify(files.filter((f) => !tune(f)).map((f) => './' + f))};`).replace(/const MUSIC = \[[^\]]*\];/, () => `const MUSIC = ${JSON.stringify(files.filter(tune).map((f) => './' + f))};`);
if (was !== want) { if (process.argv[2] === 'fix') writeFileSync(sw, want); else no('sw.js has an old list of files: run  node tools/check.mjs fix'); }
console.log(bad ? `${bad} problem${bad > 1 ? 's' : ''}` : `All good: ${code.length} files, ${Object.keys(ICONS).length} icons, ${looks} outfits, ${songs} songs, ${said} pieces of story.`); process.exit(bad ? 1 : 0);
