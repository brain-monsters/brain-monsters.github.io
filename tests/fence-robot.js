// Fence robot: can every "שביל בטוח" field be won with the fence the level gives?
// For each level it deals N random fields. A robot "finger" draws the route the code solved (M.sol) with a
// small hand wobble, through the game's real drawing code (pointer events), then presses "יאללה" and lets the
// game's own walk decide: friends visited (in order), nobody forbidden touched, home reached.
// Run 1 (measure): the fence is unlimited, so we learn how much fence a wobbly hand really needs.
// It reports, per level: wins, fence used / limit, and how loose the code's "best route" is
// (b.len compared with the same route with its corners cut where the way is clear).
// Default: the real limit; every field must be won. "free" = unlimited fence, to measure what a hand needs.
//   node tests/fence-robot.js [fields per level, default 30] [wobble px, default 3] [free]
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const path = require("path");
const EXE = "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe";
const url = "file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?dev";
const N = +process.argv[2] || 30, WOB = process.argv[3] != null ? +process.argv[3] : 3, FREE = process.argv[4] == "free";

(async () => {
  const b = await chromium.launch({ executablePath: EXE });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(url);
  const ids = await p.evaluate(() => MB.reg.games.map((g) => g.id));
  await p.evaluate((ids) => localStorage.setItem("mon2", JSON.stringify({ v: 2, tested: 2, open: true, snd: false, g: Object.fromEntries(ids.map((id) => [id, { tut: 1, seen: 1 }])) })), ids);
  await p.reload();
  await p.click("#burger"); await p.click('#nav [data-m="home"]');
  await p.click('.tile[data-c="plan"]');
  await p.click('.gc[data-id="fence"]');
  await p.click('#lg [data-l="0"]');
  await p.click("#ban");
  await p.waitForTimeout(500);

  const rows = [];
  for (let k = 0; k < 6; k++) {
    const r = await p.evaluate(({ k, N, WOB, FREE }) => {
      const G = MB.engine.round, root = document.getElementById("game").shadowRoot, $ = (id) => root.getElementById(id);
      G.lv = k; G.goal = Infinity; G.help = 0;
      const hy = Math.hypot, out = [];
      const seg = (x, y, h) => { const dx = h.x2 - h.x1, dy = h.y2 - h.y1, t = Math.max(0, Math.min(1, ((x - h.x1) * dx + (y - h.y1) * dy) / (dx * dx + dy * dy))); return hy(x - h.x1 - t * dx, y - h.y1 - t * dy); };
      // the game's own rule for where the line may go (wall margin 5), plus: no forbidden monster
      const free = (M, x, y) => !(x < 5 || y < 5 || x > M.W - 5 || y > M.H - 5 || M.hd.some((h) => seg(x, y, h) < 13) || M.pd.some((q) => ((x - q.x) / (q.a + 5)) ** 2 + ((y - q.y) / (q.b + 5)) ** 2 < 1) || M.e.some((e) => hy(e.x - x, e.y - y) < M.R + 1));
      const clear = (M, a, c) => { const d = hy(c[0] - a[0], c[1] - a[1]); for (let s = 0; s <= d; s += 2) { const t = d ? s / d : 0; if (!free(M, a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t)) return false; } return true; };
      const plen = (q) => { let l = 0; for (let i = 1; i < q.length; i++) l += hy(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return l; };
      for (let n = 0; n < N; n++) {
        G.hp = 99; G.over = false;
        G.start();
        const D = G.d, M = D.M;
        const lim = D.max;
        if (FREE) D.max = 1e9;
        // the solved route with corners cut where the way is clear, but keeping every friend stop on it
        const sol = M.sol, keep = new Set([0, sol.length - 1]);
        M.f.forEach((f) => { let bi = 0, bd = 1e9; sol.forEach((q, i) => { const d = hy(q[0] - f.x, q[1] - f.y); if (d < bd) { bd = d; bi = i; } }); keep.add(bi); });
        const pulled = [sol[0]];
        let i = 0;
        while (i < sol.length - 1) { let j = i + 1; while (j + 1 < sol.length && clear(M, sol[i], sol[j + 1]) && ![...keep].some((q) => q > i && q <= j)) j++; pulled.push(sol[j]); i = j; }
        // the hand: points along the route every ~9 px, pushed sideways by a smooth wobble
        const dense = [];
        for (let s = 1; s < sol.length; s++) { const a = sol[s - 1], c = sol[s], d = hy(c[0] - a[0], c[1] - a[1]); for (let t = 0; t < d; t += 3) dense.push([a[0] + (c[0] - a[0]) * t / d, a[1] + (c[1] - a[1]) * t / d]); }
        dense.push(sol[sol.length - 1]);
        const ph1 = Math.random() * 6, ph2 = Math.random() * 6, f = [];
        let arc = 0;
        for (let q = 0; q < dense.length; q += 3) {
          const a = dense[Math.max(0, q - 3)], c = dense[Math.min(dense.length - 1, q + 3)], dx = c[0] - a[0], dy = c[1] - a[1], L = hy(dx, dy) || 1;
          arc += q ? 9 : 0;
          const w = q == 0 || q >= dense.length - 3 ? 0 : WOB * (0.6 * Math.sin(arc / 23 + ph1) + 0.4 * Math.sin(arc / 9 + ph2));
          f.push([dense[q][0] - (dy / L) * w, dense[q][1] + (dx / L) * w]);
        }
        f.push(sol[sol.length - 1]);
        const wr = $("wr"), box = wr.getBoundingClientRect(), ev = (type, q) => wr.dispatchEvent(new PointerEvent(type, { clientX: box.left + D.ox + q[0] * D.sc, clientY: box.top + q[1] * D.sc, pointerId: 7, bubbles: true }));
        ev("pointerdown", f[0]);
        for (const q of f) ev("pointermove", q);
        ev("pointerup", f[f.length - 1]);
        const used = plen(D.path), homeOk = !$("run").disabled;
        let won = false, why = homeOk ? "" : "did not reach home";
        if (homeOk) {
          const sc = G.score; $("run").click(); G.up(1e7);
          won = D.st == "done" && G.score > sc && !D.run;
          if (!won) why = "the walk failed";
        }
        out.push({ won, why, used, best: M.len, pulled: plen(pulled), lim });
      }
      return out;
    }, { k, N, WOB, FREE });
    rows.push(r);
  }
  const pc = (x) => (x * 100).toFixed(1) + "%";
  const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
  console.log(`fields per level: ${N}, hand wobble: ${WOB}px\n`);
  console.log(`level | won${FREE ? " (unlimited fence)" : " with the real limit"} | fence used / best route (median, worst) | limit / best route | best route / corners cut (median, worst)`);
  rows.forEach((r, k) => {
    const w = r.filter((x) => x.won), need = w.map((x) => x.used / x.best - 1), loose = r.map((x) => x.best / x.pulled - 1);
    console.log(`  ${k + 1}   | ${w.length}/${r.length}${r.some((x) => !x.won) ? " (" + [...new Set(r.filter((x) => !x.won).map((x) => x.why))].join(", ") + ")" : ""} | +${pc(q(need, 0.5))}, +${pc(Math.max(...need))} | +${pc(r[0].lim / r[0].best - 1)} | +${pc(q(loose, 0.5))}, +${pc(Math.max(...loose))}`);
  });
  const lost = rows.flat().filter((x) => !x.won).length;
  if (errs.length) console.log("\nPAGE ERRORS:", errs.join(" | "));
  console.log(lost || errs.length ? `\nFAIL: ${lost} fields not won` : `\nPASS: every field won`);
  process.exitCode = lost || errs.length ? 1 : 0;
  require("fs").writeFileSync(path.join(__dirname, "fence-robot.tmp.json"), JSON.stringify(rows));
  await b.close();
})();
