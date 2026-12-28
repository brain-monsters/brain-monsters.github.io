/* trail: a monster walks across the sand, a wave washes its footprints away, and you walk its route again from memory */
(() => {
  const { rnd, pick, mon } = MB.art,
    K0 = "#1d1238",
    DX = [1, 0, -1, 0],
    DY = [0, 1, 0, -1],
    SAND = "#e9cf8f",
    WALKER = [
      { c: 5, s: 1, e: 2, m: 0 },
      { c: 1, s: 0, e: 1, m: 0, h: 1 },
    ];
  /* a paw print pointing in direction d (0 right, 1 down, 2 left, 3 up) */
  const PAW = (f, o = "") =>
    `<g style="fill:${f}" ${o}><ellipse cx="0" cy="3" rx="7" ry="8"/><circle cx="-8" cy="-8" r="3.4"/><circle cx="-2.5" cy="-12" r="3.4"/><circle cx="3.5" cy="-12" r="3.4"/><circle cx="9" cy="-8" r="3.4"/></g>`;
  /* a route: L steps between neighbouring squares, never straight back, at least `turns` turns,
     at most three squares in a straight line, and (if cross) passing exactly once over a square it already used */
  const walk = (C, R, L, turns, cross) => {
    for (let t = 0; t < 600; t++) {
      let x = rnd(C),
        y = rnd(R),
        d = rnd(4),
        tn = 0,
        run = 0,
        crossed = 0,
        ok = true;
      const r = [[x, y]],
        seen = new Map([[x + "," + y, 0]]);
      for (let i = 0; i < L; i++) {
        const opts = [];
        for (const nd of i ? [d, (d + 1) % 4, (d + 3) % 4] : [0, 1, 2, 3]) {
          const nx = x + DX[nd],
            ny = y + DY[nd],
            k = nx + "," + ny;
          if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
          if (nd == d && i && run >= 2) continue;
          if (seen.has(k) && (!cross || crossed || seen.get(k) == 0 || i - seen.get(k) < 3 || i == L - 1)) continue;
          opts.push([nd, nx, ny]);
        }
        if (!opts.length) {
          ok = false;
          break;
        }
        /* a crossing is rare by chance: when it may happen, take it if it is on offer */
        const cr = cross && !crossed && opts.find((o) => seen.has(o[1] + "," + o[2]));
        const [nd, nx, ny] = cr || pick(opts);
        if (i && nd != d) {
          tn++;
          run = 0;
        } else run++;
        if (seen.has(nx + "," + ny)) crossed = 1;
        d = nd;
        x = nx;
        y = ny;
        r.push([x, y]);
        if (!seen.has(x + "," + y)) seen.set(x + "," + y, i + 1);
      }
      if (ok && tn >= turns && (!cross || crossed)) return r;
    }
    return null;
  };
  /* tutorial pictures: a 5 by 3 patch of sand */
  const pic = (o = {}) => {
    const S = MB.art.scene,
      u = 40,
      x0 = 50,
      y0 = 22,
      cx = (c) => x0 + c[0] * u + u / 2,
      cy = (c) => y0 + c[1] * u + u / 2,
      cells = [];
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 5; x++) {
        const k = x + "," + y,
          f = o.red == k ? "#F0A196" : "#f3dfa8";
        cells.push(`<rect x="${x0 + x * u + 2}" y="${y0 + y * u + 2}" width="${u - 4}" height="${u - 4}" rx="8" fill="${f}"/>`);
      }
    const paws = (r, f) =>
      r
        .slice(1)
        .map((c, i) => {
          const p = r[i],
            a = (Math.atan2(c[1] - p[1], c[0] - p[0]) * 180) / Math.PI + 90;
          return `<g transform="translate(${cx(c)} ${cy(c)}) rotate(${a}) scale(.9)">${PAW(f)}</g>`;
        })
        .join("");
    return S.stage(
      SAND,
      ...cells,
      o.r ? paws(o.r, "#8a5a2b") : "",
      o.me ? paws(o.me, "#3d9bff") : "",
      o.line
        ? `<polyline points="${o.line.map((c) => cx(c) + "," + cy(c)).join(" ")}" fill="none" stroke="${K0}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`
        : "",
      o.wave
        ? `<path d="M${o.wave} 0H300V190H${o.wave}q-14-24 0-48t0-48 0-48 0-46z" fill="#3d9bff"/><path d="M${o.wave} 0q-14 24 0 48t0 48 0 48 0 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`
        : "",
      o.who ? S.who(WALKER[0], cx(o.who) - 18, cy(o.who) - 26, 36) : "",
      o.hand ? S.hand(cx(o.hand) - 4, cy(o.hand) - 4) : "",
    );
  };
  const R0 = [
    [0, 2],
    [1, 2],
    [1, 1],
    [2, 1],
    [3, 1],
    [3, 0],
  ];
  MB.game({
    id: "trail",
    cat: "memory",
    n: "עקבות בחול",
    sh: "זוכרים את הדרך אחרי שהגל מחק אותה.",
    how: "מפלצת הולכת בחול ומשאירה עקבות. גל מוחק אותן, ואתם הולכים בדיוק באותה דרך: נוגעים במשבצות לפי הסדר, או גוררים אצבע. כל צעד הוא למשבצת שכנה.",
    m: WALKER[0],
    tw: [
      "מסלול של ארבעה צעדים",
      "חמישה צעדים ויותר פניות",
      "שישה צעדים, והגל מגיע מהר יותר",
      "שבעה צעדים בקצב מהיר",
      "שמונה צעדים, והמסלול חוצה את עצמו",
      "שתי מפלצות, שני מסלולים",
    ],
    tips: [
      "אמרו בלב את הפניות: ״ימינה, למטה, ימינה״",
      "זכרו צורה, לא משבצות בודדות",
      "שימו לב איפה המסלול מתחיל ואיפה נגמר",
      "במסלול חוצה, זכרו מאיזה כיוון הוא חוזר",
    ],
    aid: "המפלצת הולכת לאט יותר, והצעד הראשון מסומן",
    both: [
      ["מתרגמים דרך למילים", "״שתיים ימינה, אחת למטה״", "מסבירים לעצמכם דרך חדשה לפני שיוצאים"],
      ["זוכרים צורה, לא פרטים", "המסלול נראה כמו האות ח", "זוכרים את צורת המסלול בבניין חדש"],
    ],
    demo: () => [
      [pic({ r: R0, who: R0[5] }), "מפלצת הולכת בחול ומשאירה עקבות. צפו בדרך שלה"],
      [pic({ r: R0, wave: 150, who: R0[0] }), "גל מוחק את העקבות. עכשיו הכול בזיכרון"],
      [pic({ me: R0.slice(0, 4), who: R0[3], hand: R0[4] }), "נוגעים במשבצות לפי הסדר, צעד אחד בכל פעם. אפשר גם לגרור אצבע"],
      [
        pic({ me: R0.slice(0, 3), red: "0,1", line: R0, who: R0[2] }),
        "טעות? המסלול האמיתי מופיע מעל שלכם, ומתחילים מסלול חדש",
      ],
    ],
    goals: [4, 4, 4, 5, 5, 5],
    /* for tests/generators.js only */
    _t: { walk },
    css: `
.tr{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:8px;text-align:center}.tr h2{font-size:19px;font-weight:900;min-height:28px;display:flex;align-items:center;justify-content:center;gap:6px}.tr h2 svg{width:28px;height:34px}
.fl{position:relative;min-height:0;display:grid;place-items:center}.bd{position:relative;border-radius:22px;background:${SAND};border:1px solid var(--line);box-shadow:0 5px 0 #0004;overflow:hidden;touch-action:none;direction:ltr}
.bd .c{position:absolute;border-radius:12px;background:#f3dfa8;box-shadow:inset 0 -3px 0 #d9bb7488}.bd .c.no{background:#F0A196}.bd .c.go{background:#bfe6ff;box-shadow:inset 0 0 0 3px var(--ac)}
.bd svg{position:absolute;left:0;top:0;pointer-events:none}.bd .mo{position:absolute;left:0;top:0;pointer-events:none;transition:transform .32s ease-in-out,opacity .3s;z-index:3}.bd .mo svg{position:static;width:100%;height:100%}.bd .mo.off{opacity:0}
.bd .wv{position:absolute;inset:0;z-index:4;pointer-events:none;transform:translateX(105%);background:linear-gradient(90deg,#fff 0 7px,#3d9bffcc 7px)}.bd .wv.on{animation:wv .9s ease-in-out}@keyframes wv{0%{transform:translateX(105%)}45%,55%{transform:translateX(0)}100%{transform:translateX(105%)}}`,
    start(G) {
      const { $, at, rest, hit, miss, K, hlp, slow, paused, tone, again } = G.kit,
        D = (G.d = { good: 0, all: 0 });
      $("game").innerHTML =
        '<div class="tr"><h2 id="h" aria-live="polite"></h2><div class="fl" id="fl"><div class="bd" id="bd"><div id="cl"></div><svg id="pw"></svg><svg id="ln"></svg><div class="mo off" id="mo"></div><div class="wv" id="wv"></div></div></div></div>';
      const bd = $("bd"),
        say = (t, m) => {
          $("h").innerHTML = (m ? mon(m) : "") + `<span>${t}</span>`;
        };
      const at2 = (c) => [(c[0] + 0.5) * D.u, (c[1] + 0.5) * D.u],
        cell = (c) => $("cl").children[c[1] * D.C + c[0]];
      /* paws: [square, direction it came from, colour]. a second visit to a square sits a little aside */
      const paws = () => {
        const n = new Map();
        $("pw").innerHTML = D.paws
          .map(([c, p, f]) => {
            const k = c.join(),
              j = n.get(k) || 0,
              [x, y] = at2(c),
              a = (Math.atan2(c[1] - p[1], c[0] - p[0]) * 180) / Math.PI + 90,
              s = D.u / 52;
            n.set(k, j + 1);
            return `<g transform="translate(${x + j * D.u * 0.18} ${y - j * D.u * 0.18}) rotate(${a}) scale(${s})">${PAW(f)}</g>`;
          })
          .join("");
      };
      const place = (c, m) => {
        const z = D.u * 0.84,
          [x, y] = at2(c);
        if (m) $("mo").innerHTML = mon(m);
        $("mo").style.width = z + "px";
        $("mo").style.height = z * 1.2 + "px";
        $("mo").style.transform = `translate(${x - z / 2}px,${y - z * 0.68}px)`;
      };
      const line = (r) => {
        $("ln").innerHTML = r
          ? `<polyline points="${r.map((c) => at2(c).join()).join(" ")}" fill="none" stroke="${K0}" stroke-width="${Math.max(3, D.u / 14)}" stroke-dasharray="2 ${D.u / 6}" stroke-linecap="round" stroke-linejoin="round"/>`
          : "";
      };
      const deal = () => {
        const k = K(),
          [C, R] = [
            [4, 5],
            [5, 5],
            [5, 6],
            [5, 6],
            [5, 7],
            [5, 7],
          ][k],
          two = k == 5,
          L = [4, 5, 6, 7, 8, 6][k],
          tn = [1, 2, 2, 3, 3, 2][k];
        D.C = C;
        D.R = R;
        D.k = k;
        D.rs = [];
        for (let i = 0; i < (two ? 2 : 1); i++) D.rs.push(walk(C, R, L, tn, k == 4) || walk(C, R, L, 1, false));
        D.all++;
        D.on = false;
        D.paws = [];
        D.slip = 0;
        const f = $("fl"),
          u = (D.u = Math.floor(Math.min((f.clientWidth - 2) / C, (f.clientHeight - 2) / R, 92)));
        bd.style.width = u * C + "px";
        bd.style.height = u * R + "px";
        for (const s of ["pw", "ln"]) {
          $(s).setAttribute("width", u * C);
          $(s).setAttribute("height", u * R);
        }
        let h = "";
        for (let y = 0; y < R; y++)
          for (let x = 0; x < C; x++)
            h += `<div class="c" style="left:${x * u + 3}px;top:${y * u + 3}px;width:${u - 6}px;height:${u - 6}px"></div>`;
        $("cl").innerHTML = h;
        paws();
        line(null);
        show(0);
      };
      /* watch: each monster walks its route, then the wave comes */
      const show = (w) => {
        const r = D.rs[w],
          m = WALKER[w],
          ms = [700, 620, 560, 500, 470, 450][D.k] * slow();
        say(D.rs.length > 1 ? `צפו במסלול ${w + 1} מתוך 2` : "צפו במסלול", m);
        $("mo").classList.remove("off");
        place(r[0], m);
        let i = 0;
        const step = () => {
          i++;
          D.paws.push([r[i], r[i - 1], w ? "#1b67c4" : "#8a5a2b"]);
          paws();
          place(r[i]);
          tone(330 + i * 40, 0.05, "sine", 0.06);
          if (i < r.length - 1) at(ms, step);
          else at(ms, () => (w + 1 < D.rs.length ? show(w + 1) : wave()));
        };
        at(ms * 0.9, step);
      };
      const wave = () => {
        at([1300, 1100, 900, 800, 700, 900][D.k] * slow(), () => {
          say("הגל מגיע...");
          again($("wv"), "on");
          tone(200, 0.5, "sine", 0.05);
          at(420, () => {
            D.paws = [];
            paws();
            $("mo").classList.add("off");
          });
          at(950, () => recall(0));
        });
      };
      /* your turn: walk route w from its start */
      const recall = (w) => {
        D.w = w;
        D.i = 0;
        D.me = [D.rs[w][0]];
        $("mo").classList.remove("off");
        place(D.rs[w][0], WALKER[w]);
        if (hlp()) cell(D.rs[w][1]).classList.add("go");
        head();
        D.on = true;
      };
      const head = () =>
        say(
          `${D.rs.length > 1 ? `מסלול ${D.w + 1}: ` : ""}צעד ${D.i + 1} מתוך ${D.rs[D.w].length - 1}`,
          WALKER[D.w],
        );
      const tap = (c) => {
        const r = D.rs[D.w],
          p = r[D.i];
        if (c[0] == p[0] && c[1] == p[1]) return;
        if (Math.abs(c[0] - p[0]) + Math.abs(c[1] - p[1]) != 1) {
          say("צעד אחד בכל פעם, למשבצת שכנה");
          return;
        }
        for (const e of $("cl").querySelectorAll(".go")) e.classList.remove("go");
        const n = r[D.i + 1];
        if (c[0] == n[0] && c[1] == n[1]) {
          D.i++;
          D.paws.push([c, p, "var(--ac)"]);
          paws();
          place(c);
          tone(520 + D.i * 50, 0.08, "triangle", 0.1);
          if (D.i < r.length - 1) return head();
          if (D.w + 1 < D.rs.length) {
            D.on = false;
            say("יופי! ועכשיו המסלול השני");
            return at(700, () => {
              D.paws = [];
              paws();
              recall(D.w + 1);
            });
          }
          D.on = false;
          D.good++;
          line(r);
          say("בדיוק בדרך שלה!");
          hit(10 + (r.length - 1) * D.rs.length, $("mo"));
          if (!G.over) rest(1000, deal);
          return;
        }
        /* a wrong square: the real route over yours, and a new one */
        D.on = false;
        cell(c).classList.add("no");
        D.paws = D.paws.concat(r.slice(1).map((q, i) => [q, r[i], "#8a5a2b80"]));
        paws();
        line(r);
        say("המסלול האמיתי, מעל שלכם");
        miss(cell(c), "לא משם");
        if (!G.over) rest(1800, deal);
      };
      const sq = (e) => {
        const b = bd.getBoundingClientRect(),
          x = Math.floor((e.clientX - b.left) / D.u),
          y = Math.floor((e.clientY - b.top) / D.u);
        return x >= 0 && y >= 0 && x < D.C && y < D.R ? [x, y] : null;
      };
      let down = false;
      bd.onpointerdown = (e) => {
        if (G.busy || paused()) return;
        if (!D.on) return G.adv?.();
        const c = sq(e);
        if (!c) return;
        down = true;
        try {
          bd.setPointerCapture(e.pointerId);
        } catch (x) {}
        tap(c);
      };
      /* dragging: every new square the finger enters counts as a tap */
      bd.onpointermove = (e) => {
        if (!down || !D.on || paused()) return;
        const c = sq(e),
          p = D.rs[D.w][D.i];
        if (c && Math.abs(c[0] - p[0]) + Math.abs(c[1] - p[1]) == 1) tap(c);
      };
      bd.onpointerup = bd.onpointercancel = () => {
        down = false;
      };
      G.start = deal;
      G.stat = () => `מסלולים שנזכרתם במלואם: ${D.good} מתוך ${D.all}`;
    },
  });
})();
