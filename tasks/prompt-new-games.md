The project "מפלצות בראש" is at D:\claude code\brain-monsters. Before anything else, read CLAUDE.md
(the code map, "how to add a game", design rules, tests), js/registry.js (the game contract) and
tasks/lessons.md. Explain every decision to me briefly and in plain words: I'm not a programmer.

## Starting point
- Work on a new branch `feature/more-games`, branched from `feature/14-games`.
  - `feature/14-games` is the 14-game version. It is not merged into main yet.
  - Do not merge into main and do not publish without my approval.
- One step at a time, with a small commit after each step that works.
- Before you start building, write the plan in tasks/todo.md and show it to me.

## Task 1 - "שביל בטוח" (the fence game, js/games/fence.js): make the fence length a real challenge
Today the fence already has a limit:
- `D.max = b.len * (1 + [0.5, 0.36, 0.28, 0.22, 0.17, 0.13][k] + help * 0.12)`, where `b.len` is the
  length of the best route the code found.
- That means 50% extra at level 1. In practice the limit is almost never felt.

What to do:
- **Tighter margins.** For example, about 25% at level 1 down to about 6% at level 6, so planning a
  short route is the challenge itself.
- **Check that it can still be solved.** A finger doesn't draw perfectly straight. Measure with a
  robot that draws the route the code solved (`M.sol`), adding a small hand-like wobble, and show
  that every level can be won with the new limit (say, 30 random fields per level).
  - If `b.len` isn't really the shortest, fix that first. Otherwise the tight limit becomes impossible.
- **Make the remaining fence visible and clear.**
  - The bar turns orange when 25% is left and red when 10% is left.
  - When the fence runs out, the drawing stops with a clear message ("נגמרה הגדר", the fence ran out)
    and a short sound, not silently.
  - A "צעד אחורה" (step back) button gives fence back.
- Update the level texts (`tw`) and the tutorial picture if the rule changes.

## Task 2 - four new games (one at a time; finish and show each before starting the next)
For each game:
- A new file in `js/games/<id>.js` following the contract in js/registry.js (all the fields, including
  `demo`, `both`, `tips`, `aid`, `goals`, `tw` for 6 levels, and endless mode). Add the script line in
  index.html.
- An original name and drawing, in the existing monster style (`MB.art.mon`, `MB.art.scene`).
  - **Do not copy an existing game:** no name, look or levels taken from one. The genre and the idea
    are fine.
- Design by the rules in CLAUDE.md:
  - the Graphite & Sky tokens
  - buttons as `var(--s1)` with a thin `var(--line)` outline
  - main action `var(--ac)`
  - right/wrong `#7CCF98` / `#F0A196`
  - no `var(--sun)`
- 6 levels that get harder, plus endless. The help that grows (`hlp()`) makes it easier in a way you
  can see.
- A tutorial of 3-5 pictures (`demo`), one sentence each, in simple Hebrew for working adults.
- The opening check: decide with me whether the game represents its category (`test`).
- Phone first (390px), and it works with both touch and a mouse.

The games:
1. **Memory, category `memory`: remember a route.**
   - A monster walks a route across a grid or a small map, and then it disappears.
   - The player redraws the route from memory: tap squares in order, or drag.
   - Harder: a longer route, more turns, a shorter display time. At high levels, maybe a route that
     crosses itself, or two routes.
   - Feedback: show the real route over the player's.
2. **Strategy, category `plan`: a shape puzzle.**
   - Fit given shapes (blocks of a few squares) exactly into a defined area, with no gaps.
   - Pieces can be rotated.
   - Harder: more pieces, odd-shaped areas, fewer rotation options or a move limit.
   - **Must differ clearly from "בית למפלצות" (rooms.js),** which already places furniture in rooms.
     Here it's an abstract puzzle that fills an area, not a floor plan. Reuse that game's code ideas
     (drag, rotate) where it fits, without duplicating code.
   - Only levels that have a solution: build the level from a known solution, then scatter the pieces.
3. **Strategy, category `plan`: blocks that block the way.**
   - A board with many blocks. Each moves only in its own direction, forwards and backwards.
   - The goal is to clear a path so one particular block (the monster) can get out.
   - Harder: more blocks, and a longer minimum number of moves.
   - Show the move count against the best possible.
   - Every level must be solvable, with a known number of moves: compute it with a search (BFS),
     not by guessing.
   - Original name and look. It's a familiar genre, but must not copy a specific game.
4. **Multitasking, category `multi`: blindfolded monsters in a maze.**
   - Blindfolded monsters walk through a maze and only go straight.
   - The player taps a monster, or the junction in front of it, to turn it left or right before it
     hits a wall.
   - Hitting a wall costs a heart, or stuns it for a moment.
   - The goal: get as many monsters as possible out within a time limit.
   - Harder: more monsters at once, faster, a more complex maze.
   - The timer and the speed respect "calm pace" (`slow()`) and pause with the menu (the engine's
     timers, not setTimeout).

## When each game is ready
- Add its id at the end of `IDS` in tests/smoke.js. **Never change or remove an existing id:** saved
  progress hangs on them.
- Update the game count in both descriptions in `<head>` and run `node tools/make-og.js`.
- Run every test, and they must all pass:
  - `node tests/smoke.js`
  - `node tests/save.js`
  - `node tests/monkey.js`, at least 3 times
  - `node tests/shots.js`
- Look at the photos yourself: phone and desktop, the levels screen, the tutorial, the start of a
  round, and the end of a round.
- Send me the photos and a short list of what's in the game. Continue to the next game only after my
  approval.

## At the end
- A short summary in Hebrew of what changed.
- One sentence in the form "when you do X you'll see Y instead of Z".
- How to check it in the browser (local server and address).
- Ask me whether to merge and publish.
