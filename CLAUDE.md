# מפלצות בראש (Brain Monsters)

Hebrew mobile-first brain-training arcade: 7 short games starring cartoon monsters, an opening check,
a personal training plan, progress tracking, help that grows when a round is hard, a daily
"missed instructions" diary and a monster collection.

**Audience:** careerists, students and entrepreneurs who want to sharpen focus, memory and other
cognitive skills. Copy must speak to working adults, NOT seniors.

## How it is built
- **One file: `index.html`** (HTML + CSS + JS, no build step, no framework, no server, no API key).
- **Single-player per device.** Every player runs their own copy in their own browser. Progress is
  saved only in that browser's `localStorage` under key `mon1`. There is no backend and no shared data.
  So many players at once is a hosting question, not an app question: GitHub Pages serves the same
  static file to everyone.
- Hosting: GitHub Pages from `main`. Repo `brain-monsters/brain-monsters.github.io` (organization "brain-monsters", owner = the user). Live: https://brain-monsters.github.io/

## Design ("Graphite & Sky", chosen by the user 2026-12-26)
- Dark by design (also so phone dark modes never repaint it). All colors come from the tokens in `:root`:
  `--bg` page, `--s1`/`--s2` surfaces, `--on` text, `--mu` muted text, `--ac` sky accent (buttons, progress),
  `--ink` dark text on accent/light, `--line` = the thin white outline the user asked for on every button/card.
- New UI uses these tokens, never new hard-coded colors. Each game keeps its own color only as the tile stripe (`--gc`)
  and a faint tint of its game screen (`body[data-g]`).
- Exception on purpose: the shadows game's answer cards stay light, because the shadow shapes are drawn dark.
- Samsung Internet dark mode repaints every site and cannot be switched off by the site (it ignores color-scheme). It squeezes small drawn shapes to mid-grey, so pupils, spots and the open mouth vanished. On Samsung (flag `HD` in `mon()`, test with `?hd`) those details are painted as HTML backgrounds inside the SVG: one big `foreignObject` with radial gradients for pupils + spots, one for the mouth. Large HTML backgrounds stay dark there; small ones do not. Other browsers draw pure SVG as before. Any new monster detail that must stay visible: add it to `dots` in `mon()`. Evidence: phone screenshots of colortest pages 2-6 (2026-12-26).

## Map of the code (inside `index.html`)
- `mon(m)` is the **only** function that draws a monster (SVG). Add looks there, never a second drawer.
- `GM[]` = the 7 games (name, skill, how-to, per-level texts). `SET[]` = their builder functions, same order.
- `P` = all saved progress. `P0()` = defaults. `fill()` upgrades progress saved by older versions.
  **Any new field in `P` must get a default in `P0()` and survive `fill()`**, or old players lose data.
- `save()` is the only write to storage. Keep it that way.
- `show()` renders the current screen from `stack`. `go()` / `launch()` / `begin()` move between screens.
- Shared arcade engine: `at()` (timers on the game clock, which pauses with menus), `hit()` / `miss()` / `over()` / `finish()`.
- Adaptive difficulty: `trial()` (opening check), `P.lvl` / `P.help` / `P.fail` (training).

## Rules for this project
- Keep it one static file unless the user approves a split. No new libraries without approval.
- All user-facing text in Hebrew, page `dir="rtl"`. Every error says what to do next.
- Honest claims only: no promises that the games improve real-life performance (the app already says
  the effect outside the games is small; keep that honesty).
- Third-party material must be licensed for commercial use and listed in `LICENSES.md`.
- Before saying done: run `tests/smoke.js` (Playwright) and look at phone (390px) + desktop screenshots.
- Branches: `main` = live site, `dev` = work. Feature branch from `dev`, merge to `main` only when the user says so.

## Run locally
`py -m http.server 8765 --bind 127.0.0.1` in this folder, then open http://127.0.0.1:8765/
(opening the file directly works too, but Playwright blocks `file://`).
