/* quilt: fill a monster's quilt with patches, no gaps. every quilt is cut from a known solution, then the patches are scattered and turned */
(() => {
  const { rnd, pick, shuf, mon } = MB.art,
    K0 = "#1d1238",
    SLEEPY = { c: 1, s: 0, e: 2, m: 0, z: 1 },
    CLOTH = "#f6ecd6",
    PATCH = ["#ff9a8a", "#7cc7ff", "#ffd36b", "#8fd98f", "#f5a6d6", "#ffb36b", "#b9a6f0"];
  const norm = (c) => {
    const mx = Math.min(...c.map((p) => p[0])),
      my = Math.min(...c.map((p) => p[1]));
    return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  };
  const turn = (c) => norm(c.map(([x, y]) => [-y, x])),
    key = (c) =>
      norm(c)
        .map((p) => p.join())
        .join(";"),
    N4 = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
  /* one patch, cells of size u at (x,y): fill, a pattern so patches differ without colour, and the outline */
  const patch = (c, u, x, y, i, o = "") => {
    const has = new Set(c.map((p) => p.join())),
      f = PATCH[i % PATCH.length],
      kind = i % 3;
    let s = "",
      e = "";
    for (const [a, b] of c) {
      const X = x + a * u,
        Y = y + b * u;
      s += `<rect x="${X}" y="${Y}" width="${u + 0.5}" height="${u + 0.5}" fill="${f}"/>`;
      if (kind == 0) s += `<circle cx="${X + u / 2}" cy="${Y + u / 2}" r="${u / 9}" fill="#fff8"/>`;
      if (kind == 1) s += `<path d="M${X + u * 0.2} ${Y + u * 0.8}L${X + u * 0.8} ${Y + u * 0.2}" stroke="#fff8" stroke-width="${u / 10}"/>`;
      if (!has.has(a + "," + (b - 1))) e += `M${X} ${Y}h${u}`;
      if (!has.has(a + "," + (b + 1))) e += `M${X} ${Y + u}h${u}`;
      if (!has.has(a - 1 + "," + b)) e += `M${X} ${Y}v${u}`;
      if (!has.has(a + 1 + "," + b)) e += `M${X + u} ${Y}v${u}`;
    }
    return `<g ${o}>${s}<path d="${e}" stroke="${K0}" stroke-width="${Math.max(2, u / 16)}" stroke-linecap="round" fill="none"/><path d="${e}" stroke="#fff" stroke-width="${Math.max(1, u / 30)}" stroke-dasharray="${u / 8} ${u / 8}" fill="none" transform="translate(0 0)" opacity=".7"/></g>`;
  };
  /* a quilt: an area cut down from a rectangle from the outside (so it has no holes), then split into patches of 3-5 */
  const build = (k) => {
    const [W, H] = [
        [4, 3],
        [5, 3],
        [5, 4],
        [5, 5],
        [6, 5],
        [6, 6],
      ][k],
      N = [12, 15, 17, 20, 24, 28][k],
      n = [3, 4, 4, 5, 6, 7][k];
    for (let t = 0; t < 400; t++) {
      const A = new Set();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) A.add(x + "," + y);
      const P = (s) => s.split(",").map(Number),
        edge = (s) => {
          const [x, y] = P(s);
          return N4.some(([dx, dy]) => !A.has(x + dx + "," + (y + dy)));
        },
        joined = (Z) => {
          if (!Z.size) return true;
          const a = [...Z],
            seen = new Set([a[0]]),
            q = [a[0]];
          while (q.length) {
            const [x, y] = P(q.pop());
            for (const [dx, dy] of N4) {
              const s = x + dx + "," + (y + dy);
              if (Z.has(s) && !seen.has(s)) seen.add(s), q.push(s);
            }
          }
          return seen.size == Z.size;
        };
      for (let g = 0; A.size > N && g < 400; g++) {
        const s = pick([...A]);
        if (!edge(s)) continue;
        A.delete(s);
        if (!joined(A)) A.add(s);
      }
      if (A.size != N) continue;
      const size = shuf(Array(n).fill(3));
      for (let r = N - 3 * n; r > 0; ) {
        const i = rnd(n);
        if (size[i] < 5) size[i]++, r--;
      }
      /* peel the patches one by one from a corner of what is left, never cutting the rest in two */
      const left = new Set(A),
        free = (s) => N4.filter(([dx, dy]) => left.has(P(s)[0] + dx + "," + (P(s)[1] + dy))).length,
        cells = [];
      let bad = false;
      for (const z of size) {
        const st = shuf([...left]).sort((a, b) => free(a) - free(b))[0],
          pc = [st];
        left.delete(st);
        while (pc.length < z && !bad) {
          const fr = new Set();
          for (const s of pc) {
            const [x, y] = P(s);
            for (const [dx, dy] of N4) if (left.has(x + dx + "," + (y + dy))) fr.add(x + dx + "," + (y + dy));
          }
          const c = shuf([...fr]).find((q) => {
            left.delete(q);
            const ok = joined(left);
            left.add(q);
            return ok;
          });
          if (!c) bad = true;
          else pc.push(c), left.delete(c);
        }
        if (bad || !joined(left)) {
          bad = true;
          break;
        }
        cells.push(pc);
      }
      if (bad || left.size) continue;
      /* (almost) every patch a different shape, so the puzzle is about shapes, not about luck.
         with 6-7 patches there are too few small shapes, so one shape may repeat there */
      const ks = cells.map((c) => {
        let s = norm(c.map(P)),
          m = key(s);
        for (let r = 0; r < 3; r++) (s = turn(s)), (m = key(s) < m ? key(s) : m);
        return m;
      });
      if (new Set(ks).size < n - (n > 5 ? 1 : 0)) continue;
      const bx = Math.min(...[...A].map((s) => P(s)[0])),
        by = Math.min(...[...A].map((s) => P(s)[1]));
      return {
        A: new Set([...A].map((s) => ((p) => p[0] - bx + "," + (p[1] - by))(P(s)))),
        w: Math.max(...[...A].map((s) => P(s)[0])) - bx + 1,
        h: Math.max(...[...A].map((s) => P(s)[1])) - by + 1,
        P: cells.map((c, i) => {
          const pts = c.map(P),
            sx = Math.min(...pts.map((p) => p[0])),
            sy = Math.min(...pts.map((p) => p[1])),
            sol = norm(pts);
          let tray = sol;
          const r = rnd(4);
          for (let j = 0; j < r; j++) tray = turn(tray);
          let need = 0;
          for (let s = tray; key(s) != key(sol); s = turn(s)) need++;
          return { i, sol, sx: sx - bx, sy: sy - by, c: tray, at: null, need };
        }),
      };
    }
    return null;
  };
  /* tutorial pictures */
  const SHOW = (() => {
    const L = [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      I = [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
      T = [
        [0, 0],
        [1, 0],
        [2, 0],
        [1, 1],
      ],
      Z = [
        [1, 0],
        [0, 1],
        [1, 1],
      ];
    return { L, I, T, Z };
  })();
  const scene = (o) => {
    const S = MB.art.scene,
      u = 30,
      x0 = 112,
      y0 = 40,
      area = [];
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!(x == 3 && y == 3)) area.push([x, y]);
    const cloth = area.map(([x, y]) => `<rect x="${x0 + x * u}" y="${y0 + y * u}" width="${u + 0.5}" height="${u + 0.5}" fill="${CLOTH}"/>`).join("");
    return S.stage(
      "#2c3550",
      `<g opacity=".35">${area.map(([x, y]) => `<rect x="${x0 + x * u - 6}" y="${y0 + y * u - 6}" width="${u + 12}" height="${u + 12}" rx="9"/>`).join("")}</g>`,
      cloth,
      ...(o.placed || []).map(([c, x, y, i]) => patch(c, u, x0 + x * u, y0 + y * u, i)),
      ...(o.loose || []).map(([c, x, y, i]) => patch(c, 18, x, y, i)),
      S.who(o.happy ? { ...SLEEPY, z: 0, m: 1 } : SLEEPY, 18, 18, 70),
      o.more || "",
      o.hand ? S.hand(...o.hand) : "",
      o.arrow
        ? `<path d="${o.arrow}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0 0l-9 -4 2 9z" fill="#fff" transform="${o.tip}"/>`
        : "",
    );
  };
  MB.game({
    id: "quilt",
    cat: "plan",
    n: "שמיכת טלאים",
    sh: "ממלאים שמיכה בטלאים, בלי חורים.",
    how: "המפלצת קרה. גוררים טלאים לתוך השמיכה עד שהיא מלאה, בלי חורים ובלי חפיפות. נגיעה בטלאי מסובבת אותו. גוררים טלאי החוצה כדי להחזיר אותו.",
    m: SLEEPY,
    tw: [
      "שמיכה מלבנית ושלושה טלאים",
      "ארבעה טלאים",
      "שמיכה בצורה לא רגילה",
      "חמישה טלאים",
      "שישה טלאים, ומספר סיבובים מוגבל",
      "שבעה טלאים וכמעט בלי סיבובים מיותרים",
    ],
    tips: [
      "התחילו מהפינות ומהמקומות הצרים",
      "הטלאי הכי מוזר נכנס ראשון",
      "ספרו משבצות: כמה נשאר, ואיזה טלאי בגודל הזה",
      "לפני שמסובבים, דמיינו את הטלאי בראש",
    ],
    aid: "טלאי אחד כבר תפור במקום, ויש עוד סיבובים",
    both: [
      ["קודם המקום הצר", "פינה שרק טלאי אחד מתאים לה", "קודם המשימה שיש לה רק זמן אחד אפשרי"],
      ["מדמיינים לפני שמזיזים", "מסובבים בראש, ואז נוגעים", "מתכננים בראש לפני שמזיזים רהיטים"],
    ],
    /* the card picture: the monster tucked in, the quilt almost full, in the middle where the card shows it */
    cover: () => {
      const S = MB.art.scene,
        { L, I, T } = SHOW,
        u = 34,
        x0 = 82,
        y0 = 58,
        area = [];
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!(x == 3 && y == 3)) area.push([x, y]);
      return S.stage(
        "#2c3550",
        S.who(SLEEPY, 112, 0, 76),
        `<g opacity=".35">${area.map(([x, y]) => `<rect x="${x0 + x * u - 6}" y="${y0 + y * u - 6}" width="${u + 12}" height="${u + 12}" rx="9"/>`).join("")}</g>`,
        area.map(([x, y]) => `<rect x="${x0 + x * u}" y="${y0 + y * u}" width="${u + 0.5}" height="${u + 0.5}" fill="${CLOTH}"/>`).join(""),
        patch(T, u, x0, y0, 0),
        patch([[1, 0], [1, 1], [0, 1]], u, x0 + 2 * u, y0, 1),
        patch([[0, 0], [0, 1], [0, 2], [1, 2]], u, x0, y0 + u, 2),
        patch(turn(L), 26, 228, 132, 4),
      );
    },
    demo: () => {
      const { L, I, T, Z } = SHOW;
      return [
        [
          scene({ loose: [[T, 244, 24, 0], [I, 244, 82, 1], [L, 250, 120, 2], [Z, 26, 130, 3]] }),
          "המפלצת קרה. ממלאים את השמיכה בטלאים, בלי חורים",
        ],
        [
          scene({ placed: [[T, 0, 0, 0]], loose: [[I, 244, 82, 1], [L, 250, 120, 2], [Z, 26, 130, 3]], hand: [150, 62, "right"] }),
          "גוררים טלאי לתוך השמיכה, והוא נצמד למשבצות",
        ],
        [
          scene({
            placed: [[T, 0, 0, 0]],
            loose: [[I, 236, 40, 1], [Z, 26, 130, 3]],
            hand: [262, 126],
            arrow: "M246 104a20 20 0 1 1 30 8",
            tip: "translate(276 112) rotate(150)",
            more: patch(turn(L), 18, 252, 100, 2),
          }),
          "נגיעה בטלאי מסובבת אותו. גוררים החוצה כדי להחזיר",
        ],
        [
          scene({
            /* a real solution of the 15-square quilt, checked square by square */
            placed: [
              [T, 0, 0, 0],
              [[[1, 0], [1, 1], [0, 1]], 2, 0, 1],
              [[[0, 0], [0, 1], [0, 2], [1, 2]], 0, 1, 2],
              [T, 1, 2, 3],
            ],
            happy: 1,
          }),
          "השמיכה מלאה? המפלצת חמה, ועוברים לשמיכה הבאה",
        ],
      ];
    },
    goals: [3, 3, 4, 4, 4, 5],
    /* for tests/generators.js only */
    _t: { build, key, turn },
    css: `
.qz{height:100%;position:relative;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:8px;text-align:center;touch-action:none}.qz h2{font-size:18px;font-weight:900;min-height:28px;display:flex;align-items:center;justify-content:center;gap:6px}.qz h2 svg{width:30px;height:36px}
.bf{min-height:0;display:grid;place-items:center}.bf svg{display:block;overflow:visible}
.ty{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;min-height:56px}.ty button{padding:6px;border-radius:14px;background:var(--s1);border:1px solid var(--line);box-shadow:0 4px 0 #0004;touch-action:none}.ty button svg{pointer-events:none}.ty .up{opacity:.25}
.bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bt button{min-height:50px;border-radius:16px;background:var(--s1);color:var(--on);border:1px solid var(--line);font-weight:900;font-size:16px;box-shadow:0 4px 0 #0005}.bt button:active{transform:translateY(3px);box-shadow:none}.bt button:disabled{opacity:.45}
.gh{position:absolute;left:0;top:0;pointer-events:none;z-index:5;opacity:.9;filter:drop-shadow(0 6px 4px #0006)}.qz .bad{animation:sh .3s}`,
    start(G) {
      const { $, rest, hit, miss, K, hlp, paused, tone, again } = G.kit,
        D = (G.d = { done: 0, hints: 0 });
      $("game").innerHTML =
        '<div class="qz" id="qz"><h2 id="h" aria-live="polite"></h2><div class="bf" id="bf"></div><div class="ty" id="ty"></div><div class="bt"><button id="rs">הכול החוצה</button><button id="hn">רמז (עולה לב)</button></div><div class="gh" id="gh" hidden></div></div>';
      const qz = $("qz");
      const deal = () => {
        const k = K();
        let q = null;
        for (let i = 0; i < 20 && !q; i++) q = build(k);
        Object.assign(D, q, { on: true, k });
        if (hlp()) {
          const p = D.P.reduce((a, b) => (b.sol.length > a.sol.length ? b : a));
          Object.assign(p, { c: p.sol, at: { x: p.sx, y: p.sy } });
        }
        D.rl = k > 3 ? D.P.reduce((a, p) => a + (p.at ? 0 : p.need), 0) + [0, 0, 0, 0, 3, 1][k] + hlp() * 3 : Infinity;
        size();
        draw();
      };
      /* sizes: tray patches first, then the quilt gets the room that is left */
      const size = () => {
        const W = qz.clientWidth;
        D.tu = Math.max(14, Math.min(24, Math.floor((W - 40) / (D.P.length * 3.3))));
        draw();
        const f = $("bf");
        D.u = Math.floor(Math.min((f.clientWidth - 8) / D.w, (f.clientHeight - 8) / D.h, 60));
      };
      const used = (skip) => {
        const m = new Map();
        for (const p of D.P) if (p.at && p != skip) for (const [x, y] of p.c) m.set(p.at.x + x + "," + (p.at.y + y), p.i);
        return m;
      };
      const fits = (p, c, x, y) => {
        const m = used(p);
        return c.every(([a, b]) => D.A.has(x + a + "," + (y + b)) && !m.has(x + a + "," + (y + b)));
      };
      const head = () => {
        const n = D.P.filter((p) => p.at).length;
        $("h").innerHTML =
          mon(SLEEPY) + `<span>טלאים: ${n} מתוך ${D.P.length}${D.rl < Infinity ? ` · סיבובים: ${D.rl}` : ""}</span>`;
      };
      const draw = (pv) => {
        const u = D.u || 40,
          m = used();
        let s = "";
        for (const c of D.A) {
          const [x, y] = c.split(",").map(Number);
          s += `<rect x="${x * u}" y="${y * u}" width="${u + 0.5}" height="${u + 0.5}" fill="${CLOTH}"/><path d="M${x * u + u / 2 - 3} ${y * u + u / 2}h6M${x * u + u / 2} ${y * u + u / 2 - 3}v6" stroke="#d9c7a0" stroke-width="2"/>`;
        }
        for (const p of D.P) if (p.at) s += patch(p.c, u, p.at.x * u, p.at.y * u, p.i, `data-i="${p.i}"`);
        if (pv)
          s += pv.c
            .map(
              ([a, b]) =>
                `<rect x="${(pv.x + a) * u + 3}" y="${(pv.y + b) * u + 3}" width="${u - 6}" height="${u - 6}" rx="6" fill="none" stroke="#7CCF98" stroke-width="4"/>`,
            )
            .join("");
        $("bf").innerHTML =
          `<svg id="bd" width="${D.w * u}" height="${D.h * u}" viewBox="0 0 ${D.w * u} ${D.h * u}"><g opacity=".35">${[...D.A]
            .map((c) => {
              const [x, y] = c.split(",").map(Number);
              return `<rect x="${x * u - 7}" y="${y * u - 7}" width="${u + 14}" height="${u + 14}" rx="10"/>`;
            })
            .join("")}</g>${s}</svg>`;
        $("ty").innerHTML = D.P.filter((p) => !p.at)
          .map((p) => {
            const w = Math.max(...p.c.map((c) => c[0])) + 1,
              h = Math.max(...p.c.map((c) => c[1])) + 1,
              t = D.tu;
            return `<button data-i="${p.i}" class="${D.a?.i == p.i && D.a.moved ? "up" : ""}" aria-label="טלאי של ${p.c.length} משבצות. נגיעה מסובבת"><svg width="${w * t}" height="${h * t}" viewBox="0 0 ${w * t} ${h * t}">${patch(p.c, t, 0, 0, p.i)}</svg></button>`;
          })
          .join("");
        $("hn").disabled = !D.on;
        $("rs").disabled = !D.on || !D.P.some((p) => p.at);
        head();
      };
      const cellAt = (e) => {
        const r = $("bd").getBoundingClientRect();
        return [Math.floor((e.clientX - r.left) / D.u), Math.floor((e.clientY - r.top) / D.u)];
      };
      const near = (c, g) => c.reduce((a, b) => (Math.hypot(b[0] - g[0], b[1] - g[1]) < Math.hypot(a[0] - g[0], a[1] - g[1]) ? b : a));
      /* a turn: around the cell you hold, so the patch stays under the finger */
      const spin = (p, g) => {
        if (D.rl <= 0) {
          $("h").textContent = "נגמרו הסיבובים. אפשר לבקש רמז";
          return tone(200, 0.15, "square", 0.06);
        }
        const c = turn(p.c);
        if (p.at) {
          const ng = [-g[1], g[0]],
            mx = Math.min(...p.c.map(([x, y]) => -y)),
            my = Math.min(...p.c.map(([x]) => x)),
            h = [ng[0] - mx, ng[1] - my];
          /* the held cell stays put; if that does not fit, one square to a side */
          const base = [p.at.x + g[0] - h[0], p.at.y + g[1] - h[1]],
            spot = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [base[0] + dx, base[1] + dy]).find(([x, y]) => fits(p, c, x, y));
          if (!spot) {
            const el = $("bd").querySelector(`[data-i="${p.i}"]`);
            if (el) again(el, "bad");
            $("h").textContent = "אין פה מקום לסובב. גררו אותו החוצה";
            return tone(200, 0.15, "square", 0.06);
          }
          p.at = { x: spot[0], y: spot[1] };
        }
        p.c = c;
        if (D.rl < Infinity) D.rl--;
        tone(620, 0.07, "sine", 0.1);
        draw();
        check();
      };
      const check = () => {
        if (used().size < D.A.size) return;
        D.on = false;
        D.done++;
        draw();
        $("h").innerHTML = mon({ ...SLEEPY, z: 0, m: 1 }) + "<span>השמיכה מלאה, חם ונעים!</span>";
        hit(10 + D.P.length * 2, $("bd"));
        if (!G.over) rest(1100, deal);
      };
      /* drag: from the tray or from the quilt. a press that does not move is a turn */
      qz.onpointerdown = (e) => {
        if (G.busy || paused()) return;
        if (!D.on) return G.adv?.();
        const t = e.target.closest("[data-i]");
        if (!t || !qz.contains(t)) return;
        const p = D.P[+t.dataset.i];
        let g;
        if (p.at) {
          const [x, y] = cellAt(e);
          g = [x - p.at.x, y - p.at.y];
        } else {
          const r = t.querySelector("svg").getBoundingClientRect();
          g = [Math.floor((e.clientX - r.left) / D.tu), Math.floor((e.clientY - r.top) / D.tu)];
        }
        D.a = { i: p.i, g: near(p.c, g), x0: e.clientX, y0: e.clientY, moved: false };
        try {
          qz.setPointerCapture(e.pointerId);
        } catch (x) {}
      };
      const spot = (e, a) => {
        const [x, y] = cellAt(e);
        return { x: x - a.g[0], y: y - a.g[1] };
      };
      qz.onpointermove = (e) => {
        const a = D.a;
        if (!a || !D.on) return;
        if (!a.moved && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 8) return;
        const p = D.P[a.i];
        if (!a.moved) {
          a.moved = true;
          a.from = p.at;
          p.at = null;
          $("gh").innerHTML = (() => {
            const w = Math.max(...p.c.map((c) => c[0])) + 1,
              h = Math.max(...p.c.map((c) => c[1])) + 1;
            return `<svg width="${w * D.u}" height="${h * D.u}">${patch(p.c, D.u, 0, 0, p.i)}</svg>`;
          })();
          $("gh").hidden = false;
          tone(480, 0.04, "sine", 0.07);
        }
        const r = qz.getBoundingClientRect();
        $("gh").style.transform = `translate(${e.clientX - r.left - (a.g[0] + 0.5) * D.u}px,${e.clientY - r.top - (a.g[1] + 0.5) * D.u}px)`;
        const s = spot(e, a);
        draw(fits(p, p.c, s.x, s.y) ? { c: p.c, ...s } : null);
      };
      qz.onpointerup = qz.onpointercancel = (e) => {
        const a = D.a;
        D.a = null;
        $("gh").hidden = true;
        if (!a || !D.on) return;
        const p = D.P[a.i];
        if (!a.moved) return spin(p, a.g);
        const s = spot(e, a);
        if (e.type == "pointerup" && fits(p, p.c, s.x, s.y)) {
          p.at = s;
          tone(760, 0.09, "triangle", 0.13);
        } else if (a.from && e.type == "pointercancel") p.at = a.from;
        draw();
        check();
      };
      $("rs").onclick = () => {
        if (!D.on || G.busy || paused()) return;
        for (const p of D.P) p.at = null;
        tone(300, 0.08, "sine", 0.1);
        draw();
      };
      /* a hint sews one patch in its real place (patches in the way go back to the tray) and costs a heart */
      $("hn").onclick = () => {
        if (!D.on || G.busy || paused()) return;
        const p = D.P.find((q) => !(q.at && q.at.x == q.sx && q.at.y == q.sy && key(q.c) == key(q.sol)));
        if (!p) return;
        p.c = p.sol;
        p.at = { x: p.sx, y: p.sy };
        const mine = new Set(p.sol.map(([a, b]) => p.sx + a + "," + (p.sy + b)));
        for (const q of D.P) if (q != p && q.at && q.c.some(([a, b]) => mine.has(q.at.x + a + "," + (q.at.y + b)))) q.at = null;
        D.hints++;
        draw();
        miss($("hn"), "רמז עולה לב");
        if (!G.over) check();
      };
      G.start = deal;
      G.stat = () => `שמיכות מלאות: ${D.done}${D.hints ? `, עם ${D.hints} רמזים` : ", בלי רמזים"}`;
      /* the screen changed size (phone turned, window resized): measure again */
      G.up = () => {
        const z = qz.clientWidth + "x" + qz.clientHeight;
        if (D.P && D.z && z != D.z && !D.a) {
          size();
          draw();
        }
        D.z = z;
      };
    },
  });
})();
