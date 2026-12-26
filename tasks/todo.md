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

## Stage 3 - game registry refactor (see plan file nifty-mapping-spark)
- [ ] tests/logic.js snapshot before touching code
- [ ] split into files + prettier
- [ ] one GAMES list, no hard-coded 7
- [ ] append-only rule test, CLAUDE.md "how to add a game"

## Review
