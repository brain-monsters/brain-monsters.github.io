// Smoke test: the app loads, every game starts and accepts taps, no JS errors, progress survives a reload.
// Run: node tests/smoke.js [path-to-index.html]
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const path = require("path");
let fails = 0;
const ok = (n, c, g) => { if (!c) fails++; console.log((c ? "PASS " : "FAIL ") + n.padEnd(52) + " got=" + JSON.stringify(g)); };
const url = "file:///" + path.resolve(process.argv[2] || path.join(__dirname, "..", "index.html")).replace(/\\/g, "/");

(async () => {
  const b = await chromium.launch({ executablePath: "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(400);

  ok("first visit opens the welcome screen", await p.isVisible("#hi"), await p.title());
  await p.click("#hiNo");
  ok("home shows 7 game tiles", (await p.$$(".tile")).length === 7, (await p.$$(".tile")).length);

  for (let g = 0; g < 7; g++) {
    await p.click(`.tile[data-g="${g}"]`);
    await p.click('.lv[data-l="0"]');
    if (await p.isVisible("#brief")) await p.click("#go");
    await p.click("#ban"); await p.waitForTimeout(400);
    // tap whatever the game shows, re-reading the buttons each time (the round may end)
    for (let i = 0; i < 5; i++) {
      if (!(await p.isVisible("#play"))) break;
      const bs = await p.$$("#game button:visible");
      if (bs.length) await bs[i % bs.length].click({ force: true }).catch(() => {});
      await p.waitForTimeout(300);
    }
    const scr = await p.evaluate(() => document.querySelector("main>section:not([hidden])").id);
    ok(`game ${g + 1} runs (play or result screen)`, scr === "play" || scr === "result", scr);
    await p.evaluate(() => { document.getElementById("back").click(); });
    if (await p.isVisible("#ask")) await p.click("#aYes");
    await p.evaluate(() => { if (!document.getElementById("home").hidden) return; document.getElementById("back").click(); });
    await p.waitForTimeout(150);
  }
  ok("back on the home screen", await p.isVisible("#home"), null);

  // saved progress survives a reload (games marked as seen)
  await p.reload(); await p.waitForTimeout(300);
  const seen = await p.evaluate(() => JSON.parse(localStorage.getItem("mon1") || "{}").seen);
  ok("progress saved and reloaded", Array.isArray(seen) && seen.every(x => x === 1), seen);

  // broken saved data must not blank the app
  await p.evaluate(() => localStorage.setItem("mon1", "{not json"));
  await p.reload(); await p.waitForTimeout(300);
  ok("corrupt saved data still opens the app", await p.isVisible("#hi") || await p.isVisible("#home"), null);

  ok("no JavaScript errors", errs.length === 0, errs);
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASS");
  process.exit(fails ? 1 : 0);
})();
