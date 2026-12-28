# Brain Monsters - launch plan (2026-12-26)

## Setup (done)
- [x] Project folder, index.html copied from D:\download\מפלצות בראש.html
- [x] CLAUDE.md, README.md, LICENSES.md, .gitignore
- [x] tests/smoke.js (13 checks: loads, 7 games run, save/reload, corrupt save, no JS errors) - ALL PASS
- [x] git: main + dev

## Stage 1 - before going public (DONE 2026-12-26, branch fix/pre-launch)
- [x] "All levels open" switch only with ?dev in the address; an old save with it on is ignored for players
- [x] "How to train": no seniors reference; "?" row -> "💡 מהמשחק לחיים: כאן נכנסים הטיפים"
- [x] Safety net: Hebrew "משהו השתבש" window on any unexpected error, last error kept in localStorage mon1_err; taps after a round ends are ignored (press() guard + club/air/band/recipe buttons)
- [x] favicon.svg (monster from mon()), description + Open Graph tags, og.png 1200x630
- [x] Removed window.claude.hot leftover
- [x] smoke.js 23 checks ALL PASS; phone + desktop screenshots checked

## Stage 2 - publish (DONE 2026-12-26)
- [x] Public GitHub repo brain-monsters/brain-monsters.github.io + GitHub Pages from main
- [x] Live check: index/favicon/og identical to local (sha256, CR ignored); live browser: opening check plays, Rubik loads, no errors

## Stage 3 - the 14-game version (user's file of 2026-12-27, branch feature/14-games)
The file was rebuilt elsewhere from the first import, with its own game registry, so the
refactor/game-registry branch is kept only as a backup and is not merged.
- [x] 1. bring the file in as-is, split into css/ + js/ + js/games/ (reassembled = identical; photos identical)
- [x] 2. later fixes back: Samsung drawing, share tags/favicon, ?dev switch, wording, safety net
- [x] 3. Graphite & Sky on every screen and all 14 games; og.png via tools/make-og.js (user OK on photos 2026-12-28)
- [x] 4. review: tests/save.js (7-game save keeps everything; found + fixed: odd values crashed home),
      tests/monkey.js (56 random rounds x 3 runs), texts vs project rules
- [x] 5. tests/smoke.js rewritten for the registry; CLAUDE.md map + "how to add a game"; README
- [ ] merge to main and publish: only with the user's OK, then compare live files

## Stage 4 - tighter fence + 4 new games (branch feature/more-games, from feature/14-games, 2026-12-28)
Brief: tasks/prompt-new-games.md. Nothing is merged or published without the user's OK.
After every step that works: a small commit. After each game: tests + photos -> user OK -> next game.

### Task 1 - "שביל בטוח" (fence.js): the fence length is the challenge
- [x] 1a. Measure first: a test tool (tests/fence-robot.js) builds 30 random fields per level, has a robot
      draw `M.sol` with a small hand wobble, and reports: did it win, how much fence it used vs `b.len`,
      and how much longer `b.len` is than the truly shortest line.
- [x] 1b. If `b.len` is loose (grid detour), tighten it: straighten the found route (cut corners where the
      way is clear) so the limit is measured from a real short route.
- [x] 1c. New margins: about 25% -> 20% -> 15% -> 11% -> 8% -> 6% (levels 1-6), help still adds some.
      Re-run the robot: every level must be winnable in all 30 fields. Adjust the numbers if not.
- [x] 1d. Fence bar: orange at 25% left, red at 10% left.
- [x] 1e. Fence runs out: the line stops with a clear "נגמרה הגדר" message + a short sound (once per stroke,
      not on every finger move). "צעד אחורה" already exists and gives fence back: check it, keep it.
- [x] 1f. Update `tw` / `how` / tips texts and the tutorial picture if they still talk about loose fence.
- [x] 1g. Tests + phone/desktop photos -> show the user.
  Result: grid route was +5% (worst +9%) over a straight one; now ~0%. Robot (30 fields x 6 levels, 3px
  wobble) wins 180/180 with the real limit; at 8px wobble the most fence used is +5.3% (< 6%), losses there
  come from brushing a forbidden monster, not from fence. smoke/save/monkey x3 pass; shots: only fence's
  tutorial differs (new 4th picture); 22-46 px in other tutorials is run-to-run noise (same in after vs again).

### Task 2 - four new games (one at a time)
Each: js/games/<id>.js by the registry contract (demo 3-5 pictures, both, tips, aid, goals, tw x6, endless),
script line in index.html, id appended to IDS in tests/smoke.js, game count in <head> + make-og.js,
all 4 tests (monkey x3), photos (levels screen, tutorial, round start, round end; 390px + desktop).

Proposed names (original, can change):
- [x] G1 `trail` "עקבות בחול" (memory; sand, not snow, so it doesn't look like the ice game `slide`):
      a monster walks across a beach grid, a wave washes its footprints away, you
      retrace the route by tapping or dragging. Harder: longer, more turns, shorter display; level 5 the
      route crosses itself, level 6 two monsters' routes. End: the real route drawn over yours.
- [x] G2 `quilt` "שמיכת טלאים" (plan): fill a monster's quilt outline with patch pieces, no gaps, rotate by
      tapping. Abstract area, not rooms. Every level is cut from a known solution, then the pieces are
      scattered. Harder: more pieces, odd outlines, at the top levels a limited number of rotations.
      Drag/rotate: reuse rooms.js only if it can be shared without copying; otherwise a small own handler.
- [x] G3 `burrow` "יציאה מהמחילה" (plan): sleeping logs and stones fill an underground burrow; each slides
      only along its own line. Clear the way so the monster gets out. Levels made by a full search (BFS) that
      also gives the best move count; screen shows "מהלכים: 9 / הכי טוב: 7". Look: earth, roots, logs,
      not cars in a parking lot.
- [x] G4 `sleep` "סהרורים" (multi): sleepwalking monsters (eyes closed) walk straight through a hedge maze
      at night; tap a monster to turn it left/right before a wall. Wall = lose a heart (or stunned at low
      levels). Get as many home as possible before time runs out. Speed and timer use slow() and the
      engine's clock, so they pause with the menu.

User 2026-12-28: build all four in a row (each its own file and commit), show them together at the end.
Checks done per game: generator stress test in node (trail routes 2000/level; quilt 200/level with the solution
re-checked as an exact fill; burrow 30/level with an independent BFS re-counting the best moves), a robot playing
real rounds by taps/drags on phone + desktop (trail: taps, drag, a wrong step; quilt: rotate + drag a full solve +
hint; burrow: best-move solve, undo, start over; sleep: autopilot wins level 3 and 6 by taps only).

### Question for the user (decide before each game is finished)
- Opening check (`test`): today memory, plan and multi are represented by existing games. Recommendation:
  the new games do NOT replace them, so earlier check results stay comparable. Change only if you want.

## Review (stage 4, 2026-12-29)
Commits on feature/more-games: cd91a9c fence, fd9d181 trail, 0cf975f quilt, 57e1b98 burrow (+ tests/generators.js),
b1400ff sleep. All tests pass with 18 games: smoke, save, monkey x3 (72 rounds each), generators, fence-robot.
Found and fixed along the way: fence best route was ~5% loose (grid); quilt maker too slow at 6-7 patches (new
peel-from-a-corner split); burrow tutorial showed an impossible board; home tile list overflowed with 6 games.
Known trade-off: a hard burrow board takes up to ~0.4 s to make, in the pause between boards.
Not merged, not published: waiting for the user's OK.
