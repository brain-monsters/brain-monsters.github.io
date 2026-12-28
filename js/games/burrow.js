/* burrow: logs and stones fill a burrow. each slides only along its own line. clear a way so the monster climbs out at the top.
   every board is checked by a full search of all its positions (BFS), which also gives the smallest number of moves */
(() => {
  const { rnd, pick, mon } = MB.art,
    K0 = "#1d1238",
    ME = { c: 2, s: 1, e: 2, m: 1 },
    EARTH = "#7a5334";
  /* a board: blocks [{x,y,n,v}] (v = upright). block 0 is the monster, upright, in the exit column.
     a position is one number per block: y for upright blocks, x for lying ones */
  const occ = (S, B, p) => {
    const g = new Int8Array(S * S).fill(-1);
    B.forEach((b, i) => {
      for (let j = 0; j < b.n; j++) g[b.v ? (p[i] + j) * S + b.x : b.y * S + p[i] + j] = i;
    });
    return g;
  };
  /* how far block i can slide each way */
  const room = (S, B, p, g, i) => {
    const b = B[i],
      at = (k) => (b.v ? g[k * S + b.x] : g[b.y * S + k]);
    let lo = p[i],
      hi = p[i];
    while (lo > 0 && at(lo - 1) < 0) lo--;
    while (hi + b.n < S && at(hi + b.n) < 0) hi++;
    return [lo, hi];
  };
  const code = (p) => p.reduce((a, x) => a * 6 + x, 0);
  const next = (S, B, p) => {
    const g = occ(S, B, p),
      out = [];
    for (let i = 0; i < B.length; i++) {
      const [lo, hi] = room(S, B, p, g, i);
      for (let x = lo; x <= hi; x++)
        if (x != p[i]) {
          const q = p.slice();
          q[i] = x;
          out.push([q, i]);
        }
    }
    return out;
  };
  /* every position reachable from p, then the distance of each to the nearest solved one (monster at the top) */
  const solve = (S, B, p0, cap = 30000) => {
    const all = new Map([[code(p0), p0]]),
      q = [p0];
    for (let h = 0; h < q.length; h++) {
      if (all.size > cap) return null;
      for (const [n] of next(S, B, q[h])) {
        const c = code(n);
        if (!all.has(c)) all.set(c, n), q.push(n);
      }
    }
    const dist = new Map(),
      f = [];
    for (const [c, p] of all) if (p[0] == 0) dist.set(c, 0), f.push(p);
    if (!f.length) return null;
    for (let h = 0; h < f.length; h++) {
      const d = dist.get(code(f[h]));
      for (const [n] of next(S, B, f[h])) {
        const c = code(n);
        if (!dist.has(c)) dist.set(c, d + 1), f.push(n);
      }
    }
    return { all, dist };
  };
  /* random boards; keep the one whose hardest start is closest to the level's range of moves */
  const make = (k, ms) => {
    const S = [5, 5, 6, 6, 6, 6][k],
      nb = [4, 5, 7, 9, 11, 12][k],
      [lo, hi] = [
        [2, 3],
        [3, 5],
        [5, 7],
        [7, 10],
        [9, 13],
        [12, 20],
      ][k],
      t0 = performance.now();
    let best = null;
    for (let t = 0; t < 3000 && (!best || performance.now() - t0 < ms); t++) {
      const ex = 1 + rnd(S - 2),
        B = [{ x: ex, y: 0, n: 2, v: 1 }],
        p = [S - 2],
        taken = new Set([(S - 2) * S + ex, (S - 1) * S + ex]);
      for (let i = 0, g = 0; i < nb && g < 200; g++) {
        const v = Math.random() < 0.45,
          n = Math.random() < 0.3 ? 3 : 2,
          x = rnd(v ? S : S - n + 1),
          y = rnd(v ? S - n + 1 : S);
        if (v && x == ex) continue;
        const cells = Array.from({ length: n }, (_, j) => (v ? (y + j) * S + x : y * S + x + j));
        if (cells.some((c) => taken.has(c))) continue;
        cells.forEach((c) => taken.add(c));
        B.push({ x, y, n, v });
        p.push(v ? y : x);
        i++;
      }
      const r = solve(S, B, p);
      if (!r) continue;
      /* the hardest start in range, else the closest to it */
      let pick0 = null,
        pd = -1;
      for (const [c, d] of r.dist) {
        const score = d >= lo && d <= hi ? 100 + d : d < lo ? d : -d;
        if (score > pd) (pd = score), (pick0 = c);
      }
      const d = r.dist.get(pick0);
      const fit = d >= lo && d <= hi ? 1000 + d : d < lo ? d : -d;
      if (!best || fit > best.fit) best = { fit, S, B, p: r.all.get(pick0), best: d, dist: r.dist };
      if (best.fit >= 1000 + hi) break;
    }
    return best;
  };
  /* drawing: a log or a stone of n squares of size u, lying or upright */
  const block = (b, u, i) => {
    const w = (b.v ? 1 : b.n) * u - 6,
      h = (b.v ? b.n : 1) * u - 6,
      log = b.n == 3 || i % 2;
    if (!log)
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${u * 0.3}" fill="#a3a9b6" stroke="${K0}" stroke-width="3"/><path d="M${w * 0.25} ${h * 0.3}q${w * 0.1} -${h * 0.08} ${w * 0.2} 0M${w * 0.6} ${h * 0.65}q${w * 0.1} -${h * 0.08} ${w * 0.18} 0" stroke="#7c8392" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
    const L = b.v ? h : w,
      T = b.v ? w : h,
      rot = b.v ? `transform="rotate(90 ${w / 2} ${w / 2})"` : "";
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g ${rot}><rect x="2" y="3" width="${L - 4}" height="${T - 6}" rx="${T * 0.3}" fill="#c8955a" stroke="${K0}" stroke-width="3"/><path d="M${T * 0.6} ${T * 0.35}H${L - T * 0.9}M${T * 0.9} ${T * 0.62}H${L - T * 0.6}" stroke="#9a6a35" stroke-width="3" stroke-linecap="round"/><ellipse cx="${L - T * 0.32}" cy="${T / 2}" rx="${T * 0.2}" ry="${T * 0.3}" fill="#f0cf96" stroke="${K0}" stroke-width="2.5"/><ellipse cx="${L - T * 0.32}" cy="${T / 2}" rx="${T * 0.07}" ry="${T * 0.11}" fill="#c8955a"/></g></svg>`;
  };
  /* tutorial pictures: a 5 by 5 burrow, 28px squares */
  const pic = (o) => {
    const S = MB.art.scene,
      u = 28,
      x0 = 96,
      y0 = 44,
      ex = 2,
      put = (b, i, dx = 0) =>
        `<g transform="translate(${x0 + b.x * u + 3 + dx} ${y0 + b.y * u + 3})">${block(b, u, i).replace("<svg ", "<svg x=\"0\" y=\"0\" ")}</g>`;
    return S.stage(
      "#4a3322",
      `<rect x="${x0 - 6}" y="${y0 - 6}" width="${5 * u + 12}" height="${5 * u + 12}" rx="14" fill="${EARTH}" stroke="#3a2516" stroke-width="5"/>`,
      `<rect x="${x0 + ex * u}" y="0" width="${u}" height="${y0}" fill="${EARTH}"/><path d="M0 14H${x0 + ex * u}M${x0 + ex * u + u} 14H300" stroke="#8fd06c" stroke-width="28"/>`,
      `<path d="M${x0 + ex * u + u / 2} ${y0 - 6}v-24m-8 8l8-8 8 8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      ...o.bs.map(([b, dx], i) => put(b, i + 1, dx || 0)),
      S.who(ME, x0 + ex * u + 2, y0 + o.my * u + 6, u - 4),
      o.hand ? S.hand(...o.hand) : "",
      o.arrow ? `<path d="${o.arrow}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : "",
    );
  };
  const B1 = { x: 1, y: 1, n: 2, v: 0 },
    B2 = { x: 2, y: 2, n: 2, v: 0 },
    B3 = { x: 4, y: 0, n: 2, v: 1 },
    B4 = { x: 0, y: 3, n: 2, v: 1 };
  MB.game({
    id: "burrow",
    cat: "plan",
    n: "יציאה מהמחילה",
    sh: "מפנים דרך כדי שהמפלצת תצא.",
    how: "המפלצת תקועה במחילה והיציאה למעלה. גוררים בולים ואבנים כדי לפנות לה דרך. כל אחד זז רק לאורכו, קדימה ואחורה. ספרו מהלכים: לכל מחילה יש מספר מהלכים הכי קטן.",
    m: ME,
    tw: [
      "מחילה קטנה, שניים-שלושה מהלכים",
      "עוד בולים בדרך",
      "מחילה גדולה, חמישה עד שבעה מהלכים",
      "עד עשרה מהלכים",
      "עד שלושה עשר מהלכים",
      "המחילות הכי עמוקות",
    ],
    tips: [
      "התחילו מהסוף: מה חוסם את המפלצת, ומה חוסם אותו?",
      "לפני שגוררים, שאלו לאן הבול צריך להגיע",
      "בול שזז הרבה קדימה ואחורה הוא סימן לתוכנית חסרה",
      "צעד אחורה מחזיר מהלך, ולא נספר",
    ],
    aid: "הבול הבא שכדאי להזיז מסומן, ויש יותר מהלכים",
    both: [
      ["עובדים מהמטרה אחורה", "מה חוסם את המפלצת, ומה חוסם אותו", "מה צריך לקרות רגע לפני שהפרויקט נגמר?"],
      ["סופרים מהלכים", "הכי מעט מהלכים, לא הכי מהר", "פחות צעדים, פחות מקום לטעויות"],
    ],
    demo: () => [
      [pic({ bs: [[B1], [B2], [B3], [B4]], my: 3 }), "המפלצת תקועה במחילה. היציאה למעלה, בחץ"],
      [
        pic({ bs: [[B1], [B2, 28], [B3], [B4]], my: 3, hand: [200, 112, "right"], arrow: "M160 96h30m-8-8l8 8-8 8" }),
        "גוררים בול לאורכו. כל בול זז רק קדימה ואחורה, לא לצדדים",
      ],
      [
        pic({ bs: [[{ ...B1, x: 0 }], [{ ...B2, x: 3 }], [B3], [B4]], my: 0 }),
        "פיניתם דרך? המפלצת יוצאת. לכל מחילה יש מספר מהלכים הכי קטן, נסו להגיע אליו",
      ],
    ],
    goals: [4, 4, 3, 3, 3, 3],
    /* for tests/generators.js only */
    _t: { make, next, code },
    css: `
.bw{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;text-align:center}.bw h2{font-size:17px;font-weight:900;min-height:28px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}.bw h2 b{color:var(--ac)}
.bf{position:relative;min-height:0;display:grid;place-items:center}.bd{position:relative;border-radius:18px;background:${EARTH};border:5px solid #3a2516;box-shadow:0 5px 0 #0004;touch-action:none;direction:ltr;background-image:radial-gradient(circle at 30% 40%,#0001 0 3px,transparent 4px);background-size:23px 19px}
.bd .ex{position:absolute;top:-34px;height:34px;background:${EARTH};border-radius:12px 12px 0 0;display:grid;place-items:end center;padding-bottom:3px}.bd .ex svg{position:relative}.bd .ex::before{content:"";position:absolute;inset:0 0 auto;height:12px;background:#8fd06c;border-radius:12px 12px 0 0}
.bd .b{position:absolute;left:0;top:0;display:grid;place-items:center;touch-action:none;cursor:grab}.bd .b svg{pointer-events:none;overflow:visible}.bd .b.me{border-radius:14px;background:#bfe6ff55}.bd .b.me svg{width:100%;height:100%}.bd .b.go{outline:3px solid var(--ac);outline-offset:-2px;border-radius:12px;animation:pulse 1s infinite}@keyframes pulse{50%{outline-color:transparent}}.bd .b.out{transition:transform .6s ease-in}
.bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bt button{min-height:50px;border-radius:16px;background:var(--s1);color:var(--on);border:1px solid var(--line);font-weight:900;font-size:16px;box-shadow:0 4px 0 #0005}.bt button:active{transform:translateY(3px);box-shadow:none}.bt button:disabled{opacity:.45}`,
    start(G) {
      const { $, rest, hit, miss, K, hlp, paused, tone } = G.kit,
        D = (G.d = { solved: 0, top: 0 });
      $("game").innerHTML =
        '<div class="bw"><h2 id="h" aria-live="polite"></h2><div class="bf" id="bf"><div class="bd" id="bd"></div></div><div class="bt"><button id="un">צעד אחורה</button><button id="rs">מההתחלה</button></div></div>';
      const bd = $("bd");
      const deal = () => {
        const k = K(),
          m = make(k, 220);
        Object.assign(D, m, { k, p0: m.p.slice(), hist: [], moves: 0, on: true });
        D.max = D.best * 2 + [6, 6, 6, 5, 5, 4][k] + hlp() * 4;
        layout();
        draw();
      };
      const layout = () => {
        const f = $("bf");
        D.u = Math.floor(Math.min((f.clientWidth - 14) / D.S, (f.clientHeight - 50) / D.S, 72));
        bd.style.width = bd.style.height = D.u * D.S + 10 + "px";
        bd.style.marginTop = "34px";
        bd.innerHTML =
          `<div class="ex" style="left:${D.B[0].x * D.u}px;width:${D.u}px" aria-hidden="true"><svg width="26" height="22" viewBox="0 0 26 22"><path d="M13 20V4M5 11l8-8 8 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>` +
          D.B.map(
            (b, i) =>
              `<div class="b${i ? "" : " me"}" data-i="${i}" style="width:${(b.v ? 1 : b.n) * D.u}px;height:${(b.v ? b.n : 1) * D.u}px" aria-label="${i ? (b.v ? "זז למעלה ולמטה" : "זז ימינה ושמאלה") : "המפלצת"}">${i ? block(b, D.u, i) : mon(ME)}</div>`,
          ).join("");
      };
      const at = (i, v) => {
        const b = D.B[i],
          x = b.v ? b.x : v,
          y = b.v ? v : b.y;
        return `translate(${x * D.u}px,${y * D.u}px)`;
      };
      const draw = () => {
        D.B.forEach((b, i) => {
          const el = bd.children[i + 1];
          el.style.transform = at(i, D.p[i]);
          el.classList.remove("go");
        });
        /* help: the block the shortest solution moves next */
        if (hlp() && D.on) {
          const d = D.dist.get(code(D.p)),
            n = next(D.S, D.B, D.p).find(([q]) => D.dist.get(code(q)) == d - 1);
          if (n) bd.children[n[1] + 1].classList.add("go");
        }
        $("h").innerHTML = `<span>מהלכים: <b>${D.moves}</b> מתוך ${D.max}</span><span>הכי מעט אפשרי: ${D.best}</span>`;
        $("un").disabled = !D.on || !D.hist.length;
        $("rs").disabled = !D.on || !D.hist.length;
      };
      /* drag a block along its own line, never through another */
      let a = null;
      bd.onpointerdown = (e) => {
        if (G.busy || paused()) return;
        if (!D.on) return G.adv?.();
        const t = e.target.closest(".b");
        if (!t) return;
        const i = +t.dataset.i,
          g = occ(D.S, D.B, D.p);
        a = { i, x0: e.clientX, y0: e.clientY, p0: D.p[i], r: room(D.S, D.B, D.p, g, i), el: t };
        try {
          bd.setPointerCapture(e.pointerId);
        } catch (x) {}
      };
      bd.onpointermove = (e) => {
        if (!a || !D.on) return;
        const b = D.B[a.i],
          d = (b.v ? e.clientY - a.y0 : e.clientX - a.x0) / D.u,
          v = Math.max(a.r[0], Math.min(a.r[1], a.p0 + d));
        a.el.style.transform = at(a.i, v);
        a.v = v;
      };
      bd.onpointerup = bd.onpointercancel = () => {
        if (!a) return;
        const { i, p0, v } = a,
          n = v == null ? p0 : Math.round(v);
        a = null;
        if (!D.on) return;
        if (n == p0) return draw();
        D.hist.push(D.p.slice());
        D.p[i] = n;
        D.moves++;
        tone(400 + D.moves * 15, 0.06, "sine", 0.1);
        if (D.p[0] == 0) return win();
        draw();
        if (D.moves >= D.max) {
          D.on = false;
          miss(bd, "נגמרו המהלכים");
          if (!G.over)
            rest(1300, () => {
              D.p = D.p0.slice();
              D.hist = [];
              D.moves = 0;
              D.on = true;
              draw();
            });
        }
      };
      const win = () => {
        D.on = false;
        D.solved++;
        if (D.moves <= D.best) D.top++;
        draw();
        const me = bd.children[1];
        me.classList.add("out");
        me.style.transform = at(0, -2.4);
        $("h").innerHTML =
          D.moves <= D.best ? "<span>בדיוק במספר הכי קטן!</span>" : `<span>יצאה! ב-${D.moves} מהלכים (אפשר ב-${D.best})</span>`;
        hit(D.moves <= D.best ? 25 : D.moves <= D.best + 3 ? 15 : 10, me);
        if (!G.over) rest(1300, deal);
      };
      $("un").onclick = () => {
        if (!D.on || G.busy || paused() || !D.hist.length) return;
        D.p = D.hist.pop();
        D.moves--;
        tone(300, 0.08, "sine", 0.1);
        draw();
      };
      $("rs").onclick = () => {
        if (!D.on || G.busy || paused() || !D.hist.length) return;
        D.p = D.p0.slice();
        D.hist = [];
        D.moves = 0;
        tone(250, 0.1, "sine", 0.1);
        draw();
      };
      /* the screen changed size: measure again */
      G.up = () => {
        const z = $("bf").clientWidth + "x" + $("bf").clientHeight;
        if (D.B && D.z && z != D.z && !a) {
          layout();
          draw();
        }
        D.z = z;
      };
      G.start = deal;
      G.stat = () => `מחילות: ${D.solved}, מהן ${D.top} במספר המהלכים הכי קטן`;
    },
  });
})();
