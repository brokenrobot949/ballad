# The Ballad of ____: project notes for Claude Code

A single-player epic told as a pop-up book, on simplified 2024 D&D rules, in the art style of Once Upon a Die.
**Status: all five build steps are made:** make a hero from twelve classes, then three chapters (the whole of Act I), then four realms in any order (the whole of Act II: the Last Shore, A Thousand Steps, the Dragon's Stair and Aldermark). Step 5, Act III, has all three chapters (Eight, Nine and Ten) and the four endings, so the story is finished, all twelve classes are made, and so is the shelf. Rob chose the story "the hero who already died".
The design and build order are in `docs/DESIGN.md`; follow it, and update it when Rob changes a decision.

## How it's put together
- `data/` is all the words and numbers. `js/engine/` is the rules only (no page, no clock, no `Math.random`): each call changes a plain,
  saveable object and returns a list of events. `battle.js` is any fight, `story.js` the talks, camp, Big Roll and level-up, `verse.js` the song.
- `js/ui/book.js` is the order of the pages (`STOPS`) and turns them. `fight.js` acts out a fight, `tale.js` Chapter One's pages that aren't
  one (and the talks, Big Roll and song every chapter shares), `tale2.js` Chapter Two's (and the flaps
  and the long rest), `tale3.js` Chapter Three's, `act2.js` the map, `shore.js` the Last Shore's, `steps.js` A Thousand Steps', `stair.js` the Dragon's Stair's, `crown.js` Aldermark's, `tale8.js` Chapter Eight's, `tale9.js` Chapter Nine's, `tale10.js` Chapter Ten's and the endings, `rolls.js` what they share, `make.js` the bard, `keep.js` the ballad as a picture, `shelf.js` the shelf (its words are in `data/shelf.js`).
- `data/chapters.js` joins the chapters up. `chapter1.js` to `chapter3.js` have the words, `fights.js` to `fights3.js` the fights, `paths.js` the specialties,
  `moves.js` the moves. A new chapter needs those two files, a `paperN.js`, a `taleN.js`, and its pages in `book.js` (`STOPS`, `HOME`, `PLACES` and the `end` list), its verses in `verse.js`,
  its first page in `FIRST` in `chapters.js`, one more old move per class, a table in `sim.mjs`, and its pages in `check.mjs` and `robot.js`. Chapter Ten is the last, and has the endings in `data/endings.js`. Chapter Nine is the most ordinary to copy: `chapter9.js`, `fights9.js`, `paper9.js`, `tale9.js`. Who's still around in the next chapter is `CARRY`, and how a fight ended is turned into who that is by `LATE` in `story.js`.
- **Act II:** Chapters Four to Seven are whichever realm was picked (`run.realm`), so nothing in a realm may assume its chapter number. A realm is: words `data/shore.js`,
  fights `data/shore-fights.js`, pages `js/ui/shore.js`, scenery `paper4.js` (A Thousand Steps is the same with `steps` and `paper5.js`, the Dragon's Stair with `stair` and `paper6.js`, Aldermark with `crown` and `paper7.js`), a line in `REALM` and `GOING` in `data/act2.js`, its pages and ending in `book.js`, its verses in `verse.js`,
  a table in `sim.mjs`, and its pages in `check.mjs` and `robot.js`. The map finds it by itself. Each chapter of the four brings back one more old move per class (`fourth` to `seventh` in `classes.js`, in the order that anybody goes). Friends who might turn up later (`CARRY`) need a line in every other realm's `HELP`.
- `js/stage/` is everything 3D: `stage.js` (book, camera, figures, effects), `paper.js` to `paper10.js` (scenery by chapter), `tex.js` (figures from layers, cover), `dice.js`.
- After changes run `node tools/check.mjs` (missing art, icons, words, verses). After rule or number changes run `node tools/sim.mjs 1000 class`,
  `800 people`, `800 diff` and `1000 big` side by side (for Chapter Two `path`, `people2`, `diff2`, `big2`; for Three `path3`, `people3`, `diff3`, `big3`, `told3`; for the Last Shore `path4`, `people4`, `diff4`, `big4`, `kept4`, and `at4` for the later chapters; for A Thousand Steps `pathS`, `peopleS`, `diffS`, `bigS`, `atS`, `prayS`, and `both` for one realm after the other; for the Dragon's Stair `pathD`, `peopleD`, `diffD`, `bigD`, `atD`, `hoardD`, `loadD`; for Aldermark `pathA`, `peopleA`, `diffA`, `bigA`, `atA`, `loanA`; and `all LSDA` for realms one after the other, in the order of their letters; for Chapter Eight `path8`, `people8`, `diff8`, `big8`, `shape8`, which are slow, so 60 at a time and shared out; for Chapter Nine `path9`, `people9`, `diff9`, `big9`, slower still, so 14 to 40 at a time; for Chapter Ten `path10`, `people10`, `diff10`, `big10`, `boon10`, `end10`, 30 to 60 at a time); on Hero, aim for about 90% wins in about four rounds (six for a boss).
- **Keep dodging worth it:** Armor hardly grows with level, so a foe's `atk` shouldn't either. Aim for a third to a half of blows dodged (`atk` 8 to 10 in Chapters Three to Seven, 11 or 12 in Act III), and make foes harder with damage and Hit Points instead. Rob had every fight changed to this on December 24, 2026.
- A fight saved half-way by an older version has to carry on in the new one, so anything new on a battle may be missing: write `b.thing?.length`, `y.thing || 0`. If a foe's aim and damage change together, `freshen` in `battle.js` is what gives an old save the new aim.
- **The endings:** `run.stand` in Chapter Ten is `dawn`, `sun`, `share` or `night`, and `run.big.tier` is `bright`, `fair` or `small`. Each `stand` has its own Big Roll there, so ask for `bigOf(run)` in `chapters.js`, not `book(run).BIG`. `unsay` in `story.js` goes back to the choice, and `data.ends` is which endings somebody's seen. An ending's words can be functions inside a list, so put each one through `words`.
- The prologue is fought at level 10 by the hero of a hundred years ago, who's marked `hero.old`: they have the old moves (`epic` in `classes.js`), and a level 10 hero in Chapter Ten has the ones they've remembered.
- After adding, removing or renaming a file run `node tools/check.mjs fix`: it rewrites the list of files `sw.js` keeps for playing offline.
- `tools/robot.js` plays the real game in a browser and reports errors, tiny buttons and overflowing panels; its first lines say how. It writes over
  the save at that address. The browser pane can't run `sw.js`; test offline play in a separate headless Chrome.
- **The shelf** is a saved key of its own, `ballad:shelf`, kept by `save.js`: `putAway` puts a copy of what's on the table on it, `takeDown` swaps. Call `putAway` before anything that writes over `data.hero`, and stop if it says false (no room). An old ballad is read back on the last page of each chapter: `lookBack` in `tale.js` makes `run()` that ballad for the time being, so a chapter's last page (`end8` and so on) must get everything from `run()`, never `data.run`, and save nothing.
- **Classes** are all data: a line in `classes.js`, two specialties in `paths.js`, moves in `moves.js` (what each flag does is at the top of it) and lines of the same name in `LINES` in `fights.js`. A new kind of flag needs `battle.js`, `fight.js` to act it out, and `sim.mjs` so that the pretend player uses it. Choices in the middle of a roll are `ways` in `battle.js` and `EXTRA` in `rolls.js`. A specialty's `pet` is drawn small on the hero, and full size in `CAST` for running out.
- New layers named in `data/peoples.js` or `data/classes.js` need `tools/bake.py`; new icons need `tools/icons.py`.
- **Online:** https://brokenrobot949.github.io/ballad/, from the `main` branch of https://github.com/brokenrobot949/ballad. Pushing to `main` updates the
  live game, so run the checks first. **Finished work always goes live** (Rob, December 24, 2026: "always push live"): once
  something is built and tested, push it without asking, then check the live game. Don't push anything half-done. This project commits with GitHub's no-reply address; keep it that way.
- To play locally: `node tools/serve.mjs 8123`, or Rob can double-click `play.cmd`.

## Who you're working with
Rob is the game designer and does not write code. Explain changes in plain language, and never ask Rob to edit files.
`docs/SPOILERS.md` gives away the story. Don't volunteer what's in it unless Rob asks. It's only on Rob's computer: git ignores it, the
project on GitHub is public, and it must never be added there.

## Hard rules
- Static site for GitHub Pages: no build step, no CDN, no requests to other sites. Plain ES modules, relative paths.
- Phones first (375 x 812), then a phone on its side, then a computer. Touch targets at least 44 px.
- Rules content comes only from SRD 5.2.1 (CC BY 4.0), with its attribution statement in the credits. Never use "Dungeons & Dragons",
  "D&D" or anything outside the SRD in the game itself.
- Everything drawn or heard needs a license that allows it, listed in `CREDITS.md` and in `js/ui/credits.js` (keep them in step).
- Rob's games share one github.io address, so prefix every saved key with `ballad:`.

## Where things come from
- Stage, book, paper figures, dice, lettering, sounds: https://github.com/brokenrobot949/once-upon-a-die (its `CLAUDE.md` has spoilers
  for that game too).
- Figures: Dungeon Crawl Stone Soup tiles (CC0), https://opengameart.org/content/dungeon-crawl-32x32-tiles. Layer order that works:
  halo, cloak, wings, base, legs, boots, body, hair or beard, head, left hand, right hand.
