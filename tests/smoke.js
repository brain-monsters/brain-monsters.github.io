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
  const sk = await p.$$eval(".tile", ts => ts.map(t => [(t.querySelector("i") || {}).textContent, (t.querySelector("small") || {}).textContent]));
  ok("every tile shows its skill and what it improves", sk.every(([k, b]) => k && b && b !== "undefined"), sk);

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

  // --- pre-launch fixes (2026-12-26) ---
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.click("#hiNo");
  // prototype switch hidden for players, and ignored even if an old save turned it on
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("mon1")); s.open = true; localStorage.setItem("mon1", JSON.stringify(s)); });
  await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("burger").click(); });
  await p.click('[data-m="settings"]');
  ok("'all levels open' switch hidden for players", !(await p.isVisible("#devOpen")), null);
  await p.click("#done"); await p.click('.tile[data-g="0"]');
  ok("old 'open' save does not unlock level 6", await p.getAttribute('.lv[data-l="5"]', "aria-disabled") === "true", await p.getAttribute('.lv[data-l="5"]', "aria-disabled"));
  await p.goto(url + "?dev"); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("burger").click(); });
  await p.click('[data-m="settings"]');
  ok("switch shows with ?dev in the address", await p.isVisible("#devOpen"), null);
  // new wording in "how to train" > "what to expect"
  await p.goto(url); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("burger").click(); });
  await p.click('[data-m="guide"]'); await p.click('#guT [data-t="1"]');
  const gtxt = await p.textContent("#guB");
  ok("'from the game to life' row shown", gtxt.includes("מהמשחק לחיים") && !gtxt.includes("לא מובטח"), gtxt.slice(0, 60));
  await p.click('#guT [data-t="0"]');
  ok("no seniors reference in 'how much and when'", !(await p.textContent("#guB")).includes("גיל הזהב"), null);
  // Samsung Internet dark-mode drawing (?hd forces it): pupils/spots/mouth become HTML backgrounds
  ok("normal browsers draw monsters as before (no HTML inside)", (await p.$$("svg foreignObject")).length === 0, (await p.$$("svg foreignObject")).length);
  await p.goto(url + "?hd"); await p.waitForTimeout(300);
  const hd = await p.evaluate(() => [...document.querySelectorAll(".tile>span>svg")].map(s => s.querySelectorAll("foreignObject").length));
  ok("Samsung mode paints every tile monster's details as backgrounds", hd.length === 7 && hd.every(n => n >= 1), hd);
  await p.goto(url); await p.waitForTimeout(300);
  // favicon + share tags
  const head = await p.evaluate(() => ({ icon: document.querySelector('link[rel=icon]')?.getAttribute("href"), og: document.querySelector('meta[property="og:image"]')?.content, d: document.querySelector('meta[name=description]')?.content }));
  ok("favicon, share image and description present", head.icon === "favicon.svg" && /og\.png$/.test(head.og || "") && (head.d || "").length > 40, head);
  // safety net: an unexpected error shows the Hebrew message and is logged
  ok("error message hidden normally", !(await p.isVisible("#oops")), null);
  await p.evaluate(() => setTimeout(() => { throw new Error("test boom"); }));
  await p.waitForTimeout(200);
  ok("unexpected error shows the Hebrew message", await p.isVisible("#oops") && (await p.textContent("#oops")).includes("משהו השתבש"), null);
  ok("error details saved for diagnosis", ((await p.evaluate(() => localStorage.getItem("mon1_err"))) || "").includes("test boom"), null);
  // dark-mode phones must not repaint the game (2026-12-26: Samsung turned yellow to brown, white to grey). The design is dark itself.
  const cs = await p.evaluate(() => ({ meta: document.querySelector('meta[name="color-scheme"]')?.content, css: getComputedStyle(document.documentElement).colorScheme }));
  ok("browsers told not to repaint in dark mode", cs.meta === "dark" && cs.css === "dark", cs);
  ok("no leftover claude.ai hook", !(await p.content()).includes("claude?.hot"), null);
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASS");
  process.exit(fails ? 1 : 0);
})();
