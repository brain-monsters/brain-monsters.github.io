# Lessons (this project)

## Samsung Internet dark mode (2026-12-26): 4 rounds before a real fix

**What happened.** On the user's Samsung phone the game looked wrong (brown/grey colours, then washed-out
monster eyes). Three fixes were shipped and each was "verified": `color-scheme: only light`, then
`light dark`, then a full dark redesign. None of them changed anything on her phone. The real fix came only
after measuring her actual browser with test pages (colour swatches + 6 drawing methods).

**Why it happened.**
1. The test tool did not match the real target. Our "forced dark" check used Chromium's flag, which obeys
   `color-scheme`. Samsung Internet ignores it by default (only a hidden Labs setting makes it obey). So the
   check reported "byte-identical, fixed" for a bug it could not reproduce.
2. Fixes were built from assumptions before measuring the device. Each round cost the user a test on her
   phone, and the screenshot she sent said the same thing every time.
3. Phone cache (10 min on GitHub Pages, longer in WhatsApp/Gmail in-app browsers) made "did it change?"
   unclear.

**Rules.**
- A colour or rendering bug seen on one device is fixed only when a screenshot from **that device** shows the
  fix. A local simulation is a hint, not proof. Say "not verified on your phone yet" until then.
- **Measure first, then fix.** For a device-specific bug, the first step is a tiny diagnostic page on the live
  site (numbered swatches + numbered variants) and one screenshot from the user. Do not ship a guess.
- When a local test claims "fixed" but the user still sees the bug, the test is wrong. Find out why the test
  missed it before trying another fix.
- Ask which browser (Samsung Internet / Chrome / Safari, in-app or not) at the first device report.
- Add `?v=N` to every link sent after a change, to bypass the phone's cache.

**What we now know about Samsung Internet dark mode** (measured on the user's phone):
- Page backgrounds are darkened (white becomes almost black).
- Small drawn shapes (SVG) are squeezed into mid-grey: white becomes #b3b3b3 and black #808080, so contrast
  between them disappears. Pictures (img, canvas, PNG, JPEG) are repainted too.
- Large HTML backgrounds stay dark, small ones do not. That is the basis of the fix in `mon()` (flag `HD`).
- Sites cannot switch it off. `<meta name="color-scheme">` is only obeyed if the user turns on
  Labs > "Use website dark theme".

## Splitting a file by pattern (2026-12-27)
- A pattern like `<style>...</style>` also matches inside JavaScript strings (the engine builds each game's
  `<style>` in a template). The first split cut that out and every game lost its look.
- Rule: split only outside `<script>` blocks, and prove the split by putting the pieces back together and
  comparing letter for letter with the original, before any screenshot.


## Home tiles overlapped on a short desktop window (2026-12-29)
- **What happened.** With 6 games in one skill, the tile's list of game names ran under the stars and the monster.
  A "3 lines" cap was checked only in a phone photo; on the user's wide, short (and zoomed) desktop window the tiles are
  low, so even 3 lines overlapped. The user saw it first.
- **Fix (user's choice):** the tile says how many games it has ("6 משחקים"), not their names.
- **Rule.** After any home/layout change, photograph at least: 390x844, 360x640, 1366x768 and a wide short window
  (1483x836, also at 125% zoom), and measure overlap in code (text box vs stars box), not only by eye.
  Text that grows with content (lists of names) never goes in a fixed-size tile.
