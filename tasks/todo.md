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

## Review
