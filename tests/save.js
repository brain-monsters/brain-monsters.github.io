// Saved progress test: players of the 7-game version (localStorage "mon1", lists by position) must
// keep everything when they open the 14-game version (localStorage "mon2", by game id).
// Also: a broken save, blocked storage, and that "mon1" itself is never changed (the way back stays open).
//   node tests/save.js
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const path = require("path");
const EXE = "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe";
const url = "file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/");

// a save exactly as the 7-game version writes it (its P0 + play): game order club, odd, band, air,
// shadows, machine, recipe; goals and log by that position
const OLD = {
  st: [[3, 2, 1, 0, 0, 0, 0], [3, 0, 0, 0, 0, 0, 0], [3, 3, 3, 3, 2, 0, 0], [2, 1, 0, 0, 0, 0, 0], [3, 3, 1, 0, 0, 0, 0], [3, 3, 3, 3, 3, 1, 0], [0, 0, 0, 0, 0, 0, 0]],
  hi: [[120, 80, 40, 0, 0, 0, 0], [90, 0, 0, 0, 0, 0, 0], [60, 70, 80, 90, 50, 0, 0], [40, 20, 0, 0, 0, 0, 0], [100, 90, 30, 0, 0, 0, 0], [50, 60, 70, 80, 90, 20, 310], [0, 0, 0, 0, 0, 0, 0]],
  seen: [1, 1, 1, 1, 1, 1, 0], lvl: [2, 0, 4, 1, 3, 5, 0], help: [0, 1, 0, 2, 0, 0, 0], fail: [0, 1, 0, 0, 0, 0, 0],
  base: [1, 0, 3, 1, 2, 4, 0], days: ["2026-12-20", "2026-12-23", "2026-12-26"], di: { "2026-12-26": [6, 2], "2026-12-21": [5, 3] },
  goals: [2, 5], order: [3, 4, 5, 1, 0, 2, 6], ses: 7, log: [[1, 0, 3, 1, 2, 4, 0], [2, 0, 4, 1, 3, 5, 0]],
  tested: 1, n: 31, snd: false, calm: true, open: false,
};
const IDS = ["club", "odd", "band", "air", "shadows", "machine", "recipe"];
const CATS = ["flex", "detail", "memory", "multi", "space", "learn", "orders"];

let fails = 0;
const check = (name, ok, extra = "") => { console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  " + extra)); if (!ok) fails++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  const b = await chromium.launch({ executablePath: EXE });
  const open = async (setup, init, arg) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage(), errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(url);
    if (setup) { await p.evaluate(setup, arg); await p.reload(); }
    await p.waitForTimeout(300);
    return { p, errs, ctx };
  };

  // 1. an old player opens the new version
  const { p, errs } = await open((o) => { localStorage.clear(); localStorage.setItem("mon1", JSON.stringify(o)); }, null, OLD);
  const P = await p.evaluate(() => MB.store.P);
  IDS.forEach((id, i) => {
    const g = P.g[id] || {};
    check(`${id}: stars, records, level, help, starting point kept`,
      same(g.st, OLD.st[i]) && same(g.hi, OLD.hi[i]) && g.lvl === OLD.lvl[i] && g.help === OLD.help[i] && g.fail === OLD.fail[i] && g.base === OLD.base[i] && g.seen === OLD.seen[i], JSON.stringify(g));
  });
  check("goals: game positions became their skills", same(P.goals, ["memory", "learn"]), JSON.stringify(P.goals));
  check("progress history kept, by skill", same(P.log, OLD.log.map((a) => Object.fromEntries(a.map((v, i) => [CATS[i], v])))), JSON.stringify(P.log));
  check("days, diary, sessions, check done, rounds, sound, calm pace kept",
    same(P.days, OLD.days) && same(P.di, OLD.di) && P.ses === 7 && P.tested === 1 && P.n === 31 && P.snd === false && P.calm === true, JSON.stringify(P));
  const total = OLD.st.flat().reduce((a, x) => a + x, 0);
  check("total stars the same (so the same monsters stay collected)", (await p.evaluate(() => MB.store.total())) === total);
  check("the 7 new games start at zero", (await p.evaluate(() => MB.reg.games.filter((g) => g.id && !["club", "odd", "band", "air", "shadows", "machine", "recipe"].includes(g.id)).every((g) => MB.store.stars(g.id) === 0))));
  check("goes straight home (no new opening check)", await p.evaluate(() => !document.getElementById("home").hidden));
  await p.evaluate(() => MB.store.save());
  check("the old save (mon1) is left exactly as it was", same(JSON.parse(await p.evaluate(() => localStorage.getItem("mon1"))), OLD));
  check("the new save (mon2) is written", await p.evaluate(() => JSON.parse(localStorage.getItem("mon2")).v === 2));
  // play a little in the new version, reload: the new save wins, the old one is not read again
  await p.evaluate(() => { MB.store.g("island").st[0] = 2; MB.store.save(); });
  await p.reload(); await p.waitForTimeout(200);
  check("after reload the new save is used, not the old one again", (await p.evaluate(() => MB.store.g("island").st[0])) === 2);
  check("no errors for an old player", errs.length === 0, errs.join(" | "));

  // 2. a broken save: starts clean, no crash
  const r2 = await open((s) => { localStorage.clear(); localStorage.setItem("mon2", "{not json"); localStorage.setItem("mon1", "[1,2"); });
  check("broken save: starts at the welcome screen, no error", (await r2.p.evaluate(() => !document.getElementById("hi").hidden)) && r2.errs.length === 0, r2.errs.join(" | "));
  // a save of the right shape but strange values does not crash the home screen
  const r3 = await open(() => { localStorage.clear(); localStorage.setItem("mon2", JSON.stringify({ v: 2, g: { club: { st: null }, nope: {} }, goals: ["gone", 7], log: null, tested: 1 })); });
  check("odd values in a save: home screen still works", (await r3.p.evaluate(() => document.querySelectorAll(".tile").length)) === 8 && r3.errs.length === 0, r3.errs.join(" | "));

  // 3. storage blocked (some private modes): the game still runs, it just cannot remember
  const r4 = await open(null, () => { const no = () => { throw new Error("blocked"); }; Storage.prototype.getItem = no; Storage.prototype.setItem = no; });
  await r4.p.click("#hiNo");
  check("storage blocked: the game still opens and moves on", (await r4.p.evaluate(() => !document.getElementById("home").hidden)) && r4.errs.length === 0, r4.errs.join(" | "));

  await b.close();
  console.log(fails ? `\n${fails} CHECK(S) FAILED` : "\nALL SAVE CHECKS PASS");
  process.exitCode = fails ? 1 : 0;
})();
