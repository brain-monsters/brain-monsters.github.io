// Smoke test: the app loads, every game registers and starts and accepts taps, no JS errors, progress
// survives a reload, and the fixes that must never come back (design, Samsung drawing, test switch,
// wording, safety net, share tags) are still in place.
// Run: node tests/smoke.js [path-to-index.html]      (also: tests/save.js, tests/monkey.js, tests/shots.js)
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const path = require("path"), fs = require("fs");
let fails = 0;
const ok = (n, c, g) => { if (!c) fails++; console.log((c ? "PASS " : "FAIL ") + n.padEnd(60) + (c ? "" : " got=" + JSON.stringify(g))); };
const file = path.resolve(process.argv[2] || path.join(__dirname, "..", "index.html"));
const url = "file:///" + file.replace(/\\/g, "/");
// Saved progress hangs on these ids (localStorage mon2). They may never change or disappear: a new game
// only ever adds a new id. If this list has to change, existing players lose that game's progress.
const IDS = ["club", "odd", "band", "air", "shadows", "machine", "recipe", "island", "slide", "fence", "rooms", "seek", "pairs", "resume", "trail", "quilt", "burrow", "sleep"];
const CATS = ["flex", "detail", "memory", "multi", "space", "learn", "orders", "plan"];

(async () => {
  const b = await chromium.launch({ executablePath: "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(400);

  // --- the game list ---
  const reg = await p.evaluate(() => ({ ids: MB.reg.games.map(g => g.id), cats: MB.reg.cats.map(c => c.id), problems: MB.reg.problems, bg: MB.reg.cats.map(c => c.bg) }));
  ok("every game file passed the registry's checks", reg.problems.length === 0, reg.problems);
  ok("every known game id is still there (saved progress hangs on them)", IDS.every(id => reg.ids.includes(id)), reg.ids);
  ok("no game id is used twice", new Set(reg.ids).size === reg.ids.length, reg.ids);
  const extra = reg.ids.filter(id => !IDS.includes(id));
  ok("a new game's id is added to IDS in this test", extra.length === 0, extra);
  ok("every known category is still there", CATS.every(c => reg.cats.includes(c)), reg.cats);
  ok("every category has its game-screen tint (bg)", reg.bg.every(x => /^#[0-9a-f]{6}$/i.test(x || "")), reg.bg);
  const tags = (await p.$$eval("script[src]", s => s.map(x => x.getAttribute("src")))).filter(s => s.startsWith("js/games/"));
  const onDisk = fs.readdirSync(path.join(path.dirname(file), "js", "games")).map(f => "js/games/" + f);
  ok("every file in js/games/ has its <script> tag in index.html", onDisk.every(f => tags.includes(f)), onDisk.filter(f => !tags.includes(f)));

  // --- first visit, home, every game ---
  ok("first visit opens the welcome screen", await p.isVisible("#hi"), await p.title());
  const hiN = await p.textContent("#hiN");
  await p.click("#hiNo");
  ok("home shows one tile per category", (await p.$$(".tile")).length === reg.cats.length, (await p.$$(".tile")).length);
  const tiles = await p.$$eval(".tile", ts => ts.map(t => [t.querySelector("strong")?.textContent, t.querySelector("small")?.textContent, t.style.getPropertyValue("--gc")]));
  ok("every tile: skill name, its games, its color stripe", tiles.every(([n, g, c]) => n && g && /^#/.test(c)), tiles);
  ok("welcome screen counts the opening-check games", +hiN === reg.cats.length, hiN);

  for (const id of reg.ids) {
    const cat = await p.evaluate(id => MB.reg.game(id).cat, id);
    await p.evaluate(() => { document.getElementById("burger").click(); });
    await p.click('#nav [data-m="home"]');
    await p.click(`.tile[data-c="${cat}"]`);
    if (await p.isVisible("#games")) await p.click(`.gc[data-id="${id}"]`);
    await p.click('.lv[data-l="0"]');
    for (let i = 0; i < 8 && await p.isVisible("#brief"); i++) await p.click("#go");
    await p.click("#ban"); await p.waitForTimeout(300);
    // tap whatever the game shows, re-reading the buttons each time (the round may end)
    for (let i = 0; i < 5; i++) {
      if (!(await p.isVisible("#play"))) break;
      const bs = await p.$$("#game button:visible");
      if (bs.length) await bs[i % bs.length].click({ force: true }).catch(() => {});
      await p.waitForTimeout(250);
    }
    const scr = await p.evaluate(() => document.querySelector("main>section:not([hidden])").id);
    const broke = await p.evaluate(() => document.getElementById("rH").textContent.includes("השתבש"));
    ok(`game ${id} runs (play or result screen, not broken)`, (scr === "play" || scr === "result") && !broke, scr);
    if (await p.isVisible("#play")) { await p.click("#back"); await p.click("#aYes"); }
  }
  await p.evaluate(() => { document.getElementById("burger").click(); }); await p.click('#nav [data-m="home"]');
  ok("back on the home screen", await p.isVisible("#home"), null);

  // saved progress survives a reload (games marked as seen)
  await p.reload(); await p.waitForTimeout(300);
  const seen = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("mon2") || "{}"); return Object.values(s.g || {}).filter(g => g.seen).length; });
  ok("progress saved and reloaded (every game marked as seen)", seen === reg.ids.length, seen);

  // broken saved data must not blank the app
  await p.evaluate(() => localStorage.setItem("mon2", "{not json"));
  await p.reload(); await p.waitForTimeout(300);
  ok("corrupt saved data still opens the app", await p.isVisible("#hi") || await p.isVisible("#home"), null);
  ok("no JavaScript errors", errs.length === 0, errs);

  // --- pre-launch fixes (2026-12-26) ---
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  await p.click("#hiNo");
  // the test switch is hidden for players, and ignored even if a save turned it on
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("mon2")); s.open = true; localStorage.setItem("mon2", JSON.stringify(s)); });
  await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("burger").click(); });
  await p.click('[data-m="settings"]');
  ok("'all levels open' switch hidden for players", !(await p.isVisible("#devOpen")), null);
  await p.click("#done"); await p.click('.tile[data-c="flex"]');
  // every skill opens its page of games (one card size everywhere), even with one game
  ok("a skill with one game still opens its games page", await p.isVisible("#games"), null);
  await p.click(".gc");
  ok("a saved 'open' does not unlock level 6", await p.getAttribute('.lv[data-l="5"]', "aria-disabled") === "true", await p.getAttribute('.lv[data-l="5"]', "aria-disabled"));
  await p.goto(url + "?dev"); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("burger").click(); });
  await p.click('[data-m="settings"]');
  ok("switch shows with ?dev in the address", await p.isVisible("#devOpen"), null);
  // honest-positive wording in "how to train" > "what to expect"
  await p.goto(url); await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("burger").click(); });
  await p.click('[data-m="guide"]'); await p.click('#guT [data-t="1"]');
  const gtxt = await p.textContent("#guB");
  ok("'from the game to life' row shown", gtxt.includes("מהמשחק לחיים") && !gtxt.includes("לא מובטח"), gtxt.slice(0, 60));
  await p.click('#guT [data-t="0"]');
  ok("no seniors reference in 'how much and when'", !(await p.textContent("#guB")).includes("גיל הזהב"), null);

  // --- Samsung Internet dark-mode drawing (?hd forces it): pupils/spots/mouth become HTML backgrounds ---
  await p.click("#guGo").catch(() => {}); await p.goto(url); await p.waitForTimeout(300);
  ok("normal browsers draw monsters as before (no HTML inside)", (await p.$$("svg foreignObject")).length === 0, (await p.$$("svg foreignObject")).length);
  await p.goto(url + "?hd"); await p.waitForTimeout(300);
  const hd = await p.evaluate(() => [...document.querySelectorAll(".tile>span>svg")].map(s => s.querySelectorAll("foreignObject").length));
  ok("Samsung mode paints every tile monster's details as backgrounds", hd.length === reg.cats.length && hd.every(n => n >= 1), hd);
  await p.goto(url); await p.waitForTimeout(300);

  // --- share tags: they are read without running the code, so the game count is written by hand ---
  const head = await p.evaluate(() => ({ icon: document.querySelector("link[rel=icon]")?.getAttribute("href"), og: document.querySelector('meta[property="og:image"]')?.content, d: document.querySelector("meta[name=description]")?.content, od: document.querySelector('meta[property="og:description"]')?.content }));
  ok("favicon, share image and description present", head.icon === "favicon.svg" && /og\.png$/.test(head.og || "") && (head.d || "").length > 40, head);
  ok("description and share text say the real number of games", (head.d || "").startsWith(reg.ids.length + " ") && (head.od || "").startsWith(reg.ids.length + " "), [head.d, head.od]);
  ok("og.png is there", fs.existsSync(path.join(path.dirname(file), "og.png")), null);

  // --- safety net: an unexpected error shows the Hebrew message and is logged ---
  ok("error message hidden normally", !(await p.isVisible("#oops")), null);
  await p.evaluate(() => setTimeout(() => { throw new Error("test boom"); }));
  await p.waitForTimeout(200);
  ok("unexpected error shows the Hebrew message", await p.isVisible("#oops") && (await p.textContent("#oops")).includes("משהו השתבש"), null);
  ok("error details saved for diagnosis", ((await p.evaluate(() => localStorage.getItem("mon1_err"))) || "").includes("test boom"), null);

  // --- design: dark by itself, so dark-mode phones do not repaint it (Samsung turned yellow to brown) ---
  const cs = await p.evaluate(() => ({ meta: document.querySelector('meta[name="color-scheme"]')?.content, css: getComputedStyle(document.documentElement).colorScheme, bg: getComputedStyle(document.body).backgroundColor }));
  ok("browsers told not to repaint in dark mode", cs.meta === "dark" && cs.css === "dark", cs);
  ok("page is graphite (#1B1E26), not the old yellow", cs.bg === "rgb(27, 30, 38)", cs.bg);
  const src = [file, ...fs.readdirSync(path.join(path.dirname(file), "js")).filter(f => f.endsWith(".js")).map(f => path.join(path.dirname(file), "js", f)), ...onDisk.map(f => path.join(path.dirname(file), f)), path.join(path.dirname(file), "css", "app.css")].map(f => fs.readFileSync(f, "utf8")).join("\n");
  ok("no leftover of the old yellow theme (var(--sun))", !src.includes("var(--sun)"), null);
  ok("no leftover claude.ai hook", !src.includes("claude?.hot"), null);
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASS");
  process.exit(fails ? 1 : 0);
})();
