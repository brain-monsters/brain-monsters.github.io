# מפלצות בראש (Brain Monsters)

Hebrew mobile-first brain-training arcade: 18 short games in 8 skill categories, starring cartoon monsters,
an opening check, a personal training plan, progress tracking, help that grows when a round is hard,
tutorials, an end-of-session summary, a daily "missed instructions" diary and a monster collection.

**Audience:** careerists, students and entrepreneurs who want to sharpen focus, memory and other
cognitive skills. Copy must speak to working adults, NOT seniors.

## How it is built
- **Static site, no build step:** `index.html` (markup) + `css/app.css` + plain `<script>` files in `js/`, loaded in order.
  No framework, no server, no API key. (Split from one file on 2026-12-27, approved by the user.)
- **Single-player per device.** Every player runs their own copy in their own browser. Progress is
  saved only in that browser's `localStorage` under key `mon2` (by game id). The 7-game version saved `mon1`
  (lists by position); `js/store.js` converts it on first load and never changes or deletes `mon1`.
  There is no backend and no shared data, so many players at once is a hosting question, not an app question.
- Hosting: GitHub Pages from `main`. Repo `brain-monsters/brain-monsters.github.io` (organization "brain-monsters", owner = the user). Live: https://brain-monsters.github.io/

## Design ("Graphite & Sky", chosen by the user 2026-12-26)
- Dark by design (also so phone dark modes never repaint it). All colors come from the tokens in `:root`:
  `--bg` page, `--s1`/`--s2` surfaces, `--on` text, `--mu` muted text, `--ac` sky accent (buttons, progress),
  `--ink` dark text on accent/light, `--warn` orange "running low" (fence bar), `--line` = the thin white outline the user asked for on every button/card.
- New UI uses these tokens, never new hard-coded colors. Each category keeps its own color only as the tile stripe
  (`--gc`, from `color`) and a faint tint of its game screens (`bg` in `js/categories.js`).
- Games live in their own shadow root, but CSS variables reach inside, so a game's `css` uses the same tokens:
  buttons/panels `var(--s1)` + `1px solid var(--line)` + `var(--on)`; main button and highlights `var(--ac)`;
  right/wrong `#7CCF98` / `#F0A196` with `var(--ink)` text. Never `var(--sun)` (the old yellow theme; smoke fails on it).
- Exception on purpose: play areas that are drawings (sea, ice, grass, floor plan, crowd scene, the shadows answer
  cards) stay light enough for the dark-outlined monsters. The island's "you can go here" squares stay yellow:
  sky blue disappears into the sea.
- Samsung Internet dark mode repaints every site and cannot be switched off by the site (it ignores color-scheme). It squeezes small drawn shapes to mid-grey, so pupils, spots and the open mouth vanished. On Samsung (flag `HD` in `mon()`, test with `?hd`) those details are painted as HTML backgrounds inside the SVG: one big `foreignObject` with radial gradients for pupils + spots, one for the mouth. Large HTML backgrounds stay dark there; small ones do not. Other browsers draw pure SVG as before. Any new monster detail that must stay visible: add it to `dots` in `mon()`. Evidence: phone screenshots of colortest pages 2-6 (2026-12-26).

## Map of the code
- `js/safety.js` the safety net: a Hebrew "something went wrong" window + last error in `localStorage` `mon1_err`
  (not for errors inside a round: the engine ends that round with its own message).
- `js/art.js` `MB.art`: `mon(m)` is the **only** function that draws a monster (SVG), plus `scene` (tutorial
  pictures), symbols, `ALB` (the collection). Add looks there, never a second drawer (e.g. `z: 1` = closed eyes, for the sleepwalkers). Samsung `HD` lives here.
- `js/registry.js` the contract between the app and the games (read its comment first): `MB.game({...})`,
  `MB.category({...})`, `MB.reg`. A game that breaks the contract is left out and the rest goes on.
- `js/categories.js` the 8 skills: name, `color` (stripe), `bg` (game-screen tint), monster, life tips.
- `js/games/<id>.js` one file per game, each calls `MB.game({...})` with its own `css` and `start(G)`.
- `js/store.js` `MB.store`: all saved progress. `P0()`/`G0()` = defaults, `clean()` keeps only values of the
  right kind, `old()` converts the 7-game save. **Any new field must get a default in `P0()`/`G0()`**, or
  `clean()` drops it on the next load. `save()` is the only write to storage. Keep it that way.
- `js/engine.js` `MB.engine`: runs one round of any game (hearts, score, combo, timers that pause with menus,
  the opening check's adaptive level). Knows nothing about which games exist.
- `js/app.js` the screens, drawn from `MB.reg`, so new games and categories appear by themselves.
- `tools/make-og.js` redraws `og.png` (the share picture) from the real monsters and the game count.

## How to add a game
1. A new file `js/games/<id>.js` that calls `MB.game({...})` with every field `js/registry.js` asks for.
   The `id` is permanent: saved progress hangs on it. Its `cat` is one of `js/categories.js`.
2. One `<script src="js/games/<id>.js">` line in `index.html`, after the other games.
3. Add the id at the end of `IDS` in `tests/smoke.js`, update the number in the two descriptions in `<head>`,
   run `node tools/make-og.js`, then all the tests below.

## Tests (run before saying done)
- `node tests/smoke.js` every game registers, starts and takes taps; ids never vanish; the fixes stay in.
- `node tests/save.js` an old 7-game save keeps everything; broken saves and blocked storage do not crash.
- `node tests/monkey.js` a robot taps and drags at random in every game at levels 1/3/5/endless.
- `node tests/generators.js` the level makers of trail / quilt / burrow, many times per level: routes follow the rules,
  each quilt's known solution fills it exactly, each burrow is solvable in exactly the best move count it shows
  (re-counted by a separate search), and making a level stays fast. Games expose these makers as `_t`, for tests only.
- `node tests/fence-robot.js` "שביל בטוח": a robot hand draws the solved route on 30 fields per level and must win
  every one with the real fence limit. Run it after any change to the fence rules or margins.
- `node tests/shots.js before` / `after` / `--compare before after` photos of every screen and game start
  (phone + desktop); 1-5 pixel noise at the corner of the top-left button also happens between two runs of the
  same code. Look at the phone (390px) and desktop photos yourself after any UI change.

## Rules for this project
- Keep it a static site with no build step. No new libraries without approval.
- All user-facing text in Hebrew, page `dir="rtl"`. Every error says what to do next.
- Honest claims only: no promises that the games improve real-life performance (the app already says
  the effect outside the games is small; keep that honesty).
- Third-party material must be licensed for commercial use and listed in `LICENSES.md`.
- Before saying done: run the tests above and look at phone (390px) + desktop screenshots.
- Branches: `main` = live site, `dev` = work. Feature branch from `dev`, merge to `main` only when the user says so.

## Run locally
`py -m http.server 8765 --bind 127.0.0.1` in this folder, then open http://127.0.0.1:8765/
(opening the file directly works too, but Playwright blocks `file://`).
