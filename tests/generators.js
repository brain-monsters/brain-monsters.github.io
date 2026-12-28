// The level makers of the new puzzle games, checked many times per level, without a browser:
//   trail  (עקבות בחול)     every route has the right length, steps to neighbours only, level 5 crosses itself
//   quilt  (שמיכת טלאים)    the known solution fills the quilt exactly; every tray patch is a turn of its solution
//   burrow (יציאה מהמחילה)  a separate plain search re-counts the smallest number of moves and must agree
// Also how long one level takes to make (a slow maker freezes the screen between boards).
//   node tests/generators.js [times per level, default 60]
const fs = require("fs"), path = require("path");
global.window = globalThis; global.navigator = { userAgent: "" }; global.location = { search: "" };
global.performance = require("perf_hooks").performance;
const js = (f) => eval(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"));
js("art.js"); js("registry.js"); js("categories.js");
for (const g of ["trail", "quilt", "burrow"]) js(`games/${g}.js`);
const N = +process.argv[2] || 60;
let fails = 0;
const ok = (n, c, got) => { if (!c) fails++; console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : "  got=" + JSON.stringify(got))); };
const time = (f) => { const t = performance.now(), r = f(); return [r, performance.now() - t]; };

{ // trail
  const { walk } = MB.reg.game("trail")._t, P = [[4, 5, 4, 1, 0], [5, 5, 5, 2, 0], [5, 6, 6, 2, 0], [5, 6, 7, 3, 0], [5, 7, 8, 3, 1], [5, 7, 6, 2, 0]];
  P.forEach(([C, R, L, tn, cross], k) => {
    let bad = null;
    for (let i = 0; i < N && !bad; i++) {
      const r = walk(C, R, L, tn, !!cross);
      if (!r) bad = "no route";
      else if (r.length != L + 1) bad = "length " + r.length;
      else if (r.some((c, j) => j && Math.abs(c[0] - r[j - 1][0]) + Math.abs(c[1] - r[j - 1][1]) != 1)) bad = "a step that is not to a neighbour";
      else if (r.some(([x, y]) => x < 0 || y < 0 || x >= C || y >= R)) bad = "off the sand";
      else if (cross && new Set(r.map((c) => c.join())).size == r.length) bad = "level 5 route does not cross itself";
    }
    ok(`trail level ${k + 1}: ${N} routes follow the rules`, !bad, bad);
  });
}
{ // quilt
  const { build, key, turn } = MB.reg.game("quilt")._t;
  for (let k = 0; k < 6; k++) {
    let bad = null, worst = 0;
    for (let i = 0; i < N && !bad; i++) {
      const [q, ms] = time(() => { let q = null; for (let j = 0; j < 20 && !q; j++) q = build(k); return q; });
      worst = Math.max(worst, ms);
      if (!q) { bad = "no quilt"; break; }
      const cov = new Set();
      for (const p of q.P) {
        let s = p.c, same = false;
        for (let r = 0; r < 4; r++, s = turn(s)) if (key(s) == key(p.sol)) same = true;
        if (!same) bad = "a tray patch is not a turn of its solution";
        for (const [x, y] of p.sol) { const c = p.sx + x + "," + (p.sy + y); if (!q.A.has(c)) bad = "solution outside the quilt"; if (cov.has(c)) bad = "solution overlaps"; cov.add(c); }
      }
      if (!bad && cov.size != q.A.size) bad = "solution leaves a gap";
    }
    ok(`quilt level ${k + 1}: ${N} quilts, the solution fills each exactly (slowest ${worst | 0} ms)`, !bad && worst < 400, bad || worst);
  }
}
{ // burrow
  const { make, next, code } = MB.reg.game("burrow")._t, n = Math.max(10, N >> 2);
  for (let k = 0; k < 6; k++) {
    let bad = null, worst = 0;
    for (let i = 0; i < n && !bad; i++) {
      const [m, ms] = time(() => make(k, 220));
      worst = Math.max(worst, ms);
      if (!m) { bad = "no board"; break; }
      // plain breadth-first search from the start, separate from the game's own
      const seen = new Set([code(m.p)]);
      let f = [m.p], d = 0, done = m.p[0] == 0;
      while (!done && f.length) { d++; const nf = []; for (const p of f) for (const [q] of next(m.S, m.B, p)) { const c = code(q); if (seen.has(c)) continue; seen.add(c); if (q[0] == 0) done = true; nf.push(q); } f = nf; }
      if (!done) bad = "cannot be solved";
      else if (d != m.best) bad = `game says ${m.best} moves, search finds ${d}`;
      else if (m.best < 1) bad = "already solved";
    }
    ok(`burrow level ${k + 1}: ${n} boards solvable in exactly the stated best moves (slowest ${worst | 0} ms)`, !bad && worst < 700, bad || worst);
  }
}
console.log(fails ? `\n${fails} FAILED` : "\nALL GENERATOR CHECKS PASS");
process.exitCode = fails ? 1 : 0;
