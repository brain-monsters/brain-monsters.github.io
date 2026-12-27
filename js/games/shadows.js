/* shadows: mental rotation of noodle-shaped monsters */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;
  const rot = (c) => c.map(([x, y]) => [-y, x]),
    norm = (c) => {
      const a = Math.min(...c.map((p) => p[0])),
        b = Math.min(...c.map((p) => p[1]));
      return c
        .map(([x, y]) => x - a + "," + (y - b))
        .sort()
        .join(" ");
    };
  const canon = (c) => {
      const o = [];
      for (let i = 0; i < 4; i++) {
        o.push(norm(c));
        c = rot(c);
      }
      return o.sort()[0];
    },
    flip = (c) => c.map(([x, y]) => [-x, y]);
  const nb = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) == 1;
  function poly(n) {
    for (;;) {
      const c = [[0, 0]];
      while (c.length < n) {
        const [x, y] = pick(c),
          [p, q] = pick([
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]),
          z = [x + p, y + q];
        if (!c.some((o) => o[0] == z[0] && o[1] == z[1]) && c.filter((o) => nb(o, z)).length == 1) c.push(z);
      }
      if (canon(c) != canon(flip(c))) return c;
    }
  }
  function shape(c, R, a, col, mk) {
    const mx = (Math.min(...c.map((p) => p[0])) + Math.max(...c.map((p) => p[0]))) / 2,
      my = (Math.min(...c.map((p) => p[1])) + Math.max(...c.map((p) => p[1]))) / 2,
      q = c.map(([x, y]) => [(x - mx) * 24, (y - my) * 24]);
    let d = "";
    c.forEach((a, i) =>
      c.forEach((b, j) => {
        if (i < j && nb(a, b)) d += `M${q[i]}L${q[j]}`;
      }),
    );
    const L = (w, f) =>
      `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const en = q.filter((_, i) => c.filter((o) => nb(o, c[i])).length == 1),
      h = en[0],
      z = en[en.length - 1],
      MK = mk
        ? `<circle cx="${h[0]}" cy="${h[1]}" r="8.5" fill="#ffc928"/><circle cx="${z[0]}" cy="${z[1]}" r="8.5" fill="#22d3ee"/>`
        : "";
    return `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" aria-hidden="true"><g style="transform:rotate(${a}deg)">${col == null ? L(24, "#1d1238") + MK : L(25, "#1d1238") + L(19, COL[col][0]) + MK + [-4.6, 4.6].map((x) => `<circle cx="${h[0] + x}" cy="${h[1] - 1}" r="4.4" fill="#fff" stroke="#1d1238" stroke-width="1.3"/><circle cx="${h[0] + x}" cy="${h[1]}" r="2" fill="#1d1238"/>`).join("") + `<path d="M${h[0] - 3} ${h[1] + 5.5}q3 3 6 0" fill="none" stroke="#1d1238" stroke-width="1.5" stroke-linecap="round"/>`}</g></svg>`;
  }
  MB.game({
    id: "shadows",
    cat: "space",
    n: "צללים",
    sh: "מוצאים את הצל שמתאים, גם כשהוא מסובב.",
    how: "איזה צל שייך למפלצת? הצל הנכון זהה בצורה, אבל מסובב. זהירות מצללים הפוכים כמו במראה.",
    m: { c: 1, s: 3, e: 2, m: 0 },
    tw: [
      "שני צללים, צורות פשוטות",
      "שלושה צללים מסובבים",
      "מפלצות ארוכות יותר",
      "זהירות: אחד מהם הפוך כמו במראה",
      "עכשיו גם סיבובים באלכסון",
      "צורות גדולות והבדלים קטנים",
    ],
    tips: ["בחרו בליטה אחת ועקבו רק אחריה", "ספרו מהעיניים עד הפנייה", "בדקו לאיזה צד פונים, ימינה או שמאלה"],
    aid: "יותר זמן, וקצוות צבועים שמראים את הכיוון",
    both: [
      ["בוחרים נקודת ציון אחת", "עקבו רק אחרי הבליטה", "במקום חדש, מצאו סימן בולט"],
      ["קודם מדמיינים, אחר כך פועלים", "סובבו את הצורה בראש", "דמיינו את הרהיט לפני שמזיזים"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return (() => {
        const c = [
          [0, 0],
          [1, 0],
          [2, 0],
          [2, 1],
          [0, -1],
        ];
        return S.stage(
          "#7d1650",
          '<path d="M150 0h126a24 24 0 0 1 24 24v142a24 24 0 0 1-24 24H150z" fill="#ffe3f2"/>',
          S.put(shape(c, 46, 0, 2), -2, 20, 150),
          S.put(shape(c, 46, 90), 150, 20, 150),
        );
      })();
    },
    demo: () => {
      const S = MB.art.scene;
      return (() => {
        const c = [
            [0, 0],
            [1, 0],
            [2, 0],
            [2, 1],
          ],
          f = c.map(([x, y]) => [-x, y]),
          p = (q, x, y, a, k) => S.put(shape(q, 44, a, k), x, y, 110);
        return [
          [
            S.stage("#7d1650", p(c, 20, 36, 0, 1), S.box(168, 30, 112, 126, "#ffe3f2"), p(c, 169, 38, 90)),
            "רואים מפלצת, ומחפשים את הצל שלה",
          ],
          [
            S.stage(
              "#7d1650",
              p(c, 20, 36, 0, 1),
              `<g transform="translate(224 93)"><g><animateTransform attributeName="transform" type="rotate" values="90;90;0;0" keyTimes="0;.25;.7;1" dur="2.6s" repeatCount="indefinite"/>${S.box(-56, -56, 112, 112, "#ffe3f2")}${S.put(shape(c, 44, 0), -55, -55, 110)}</g></g>`,
            ),
            "הצל מסובב. מסובבים אותו בראש ובודקים אם הוא מתאים",
          ],
          [
            S.stage(
              "#7d1650",
              p(c, 20, 36, 0, 1),
              S.box(168, 30, 112, 126, "#ffe3f2"),
              p(f, 169, 38, 0),
              S.line("M176 40l96 106M272 40l-96 106", "#d4301b", 10, 'opacity=".85"'),
            ),
            "זהירות: צל הפוך כמו במראה הוא לא הצל הנכון",
          ],
        ];
      })();
    },
    goals: [6, 7, 8, 8, 9, 10],
    test: 7,
    css: `
.shd{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) minmax(0,1.45fr);gap:10px}.shd .tm{position:static;height:12px}.shd svg{width:100%;height:100%}#who{background:var(--s1);border:1px solid var(--line);border-radius:24px;padding:4px}
.opt{display:grid;gap:10px}.opt button{background:#E8EBF3;border:1px solid var(--line);border-radius:20px;padding:3px;overflow:hidden;display:grid;place-items:center}.opt .yes{background:var(--ac)}.opt .no{background:#F0A196}.opt g{transition:transform .7s ease-in-out}
.opt button:active{transform:scale(.92)}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { ms: [], mir: 0 });
      $("game").innerHTML =
        '<div class="shd"><div class="tm"><i id="tm"></i></div><div id="who"></div><div class="opt" id="op"></div></div>';
      const deal = () => {
        const k = K(),
          n = [4, 4, 5, 5, 5, 6][k],
          m = Math.max(2, [2, 3, 3, 4, 4, 4][k] - (hlp() > 1 ? 1 : 0)),
          c = poly(n),
          used = new Set([canon(c)]),
          bad = [];
        used.add(canon(flip(c)));
        if (k > 2) bad.push(flip(c));
        for (let t = 0; bad.length < m - 1; t++) {
          let z;
          if (k > 3 && t < 60) {
            z = c.slice();
            const i = rnd(n),
              o = z.filter((_, j) => j != i),
              b = pick(o),
              v = pick([
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ]),
              w = [b[0] + v[0], b[1] + v[1]];
            if (o.some((p) => p[0] == w[0] && p[1] == w[1])) continue;
            z = [...o, w];
            const seen = [z[0]];
            for (const p of seen) for (const q of z) if (nb(p, q) && !seen.includes(q)) seen.push(q);
            if (seen.length < n) continue;
          } else z = poly(n);
          const h = canon(z);
          if (!used.has(h) || (n == 4 && t > 200)) {
            if (used.has(h) && h == canon(c)) continue;
            used.add(h);
            bad.push(z);
          }
        }
        const o = shuf([{ c, ok: 1 }, ...bad.map((c, i) => ({ c, mir: k > 2 && !i }))]),
          R =
            Math.max(
              ...o.map((x) => {
                const xs = x.c.map((p) => p[0]),
                  ys = x.c.map((p) => p[1]);
                return Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 12;
              }),
            ) + 15;
        D.o = o;
        D.at = o.findIndex((x) => x.ok);
        const A = [
          [0, 90, 270],
          [90, 180, 270],
          [90, 180, 270],
          [90, 180, 270],
          [45, 135, 225, 315, 90, 180],
          [45, 135, 225, 315, 90, 180, 270],
        ][k];
        $("who").innerHTML = shape(c, R, 0, hlp() ? pick([0, 3, 4]) : rnd(6), hlp());
        $("op").style.cssText =
          `grid-template-columns:repeat(${m == 3 ? 3 : 2},1fr);grid-template-rows:repeat(${m == 4 ? 2 : 1},minmax(0,1fr))`;
        $("op").innerHTML = o
          .map(
            (x, i) => `<button data-i="${i}" aria-label="צל ${i + 1}">${shape(x.c, R, pick(A), null, hlp())}</button>`,
          )
          .join("");
        D.full = D.left = [18000, 18000, 20000, 21000, 22000, 24000][k] * slow();
        D.on = true;
      };
      const next = (ok) => {
        D.on = false;
        const b = $("op").children[D.at];
        b.classList.add("yes");
        const g = b.querySelector("g");
        g.style.transform = "rotate(0deg)";
        if (!G.over) rest(ok ? 800 : 1700, deal);
      };
      press($("op"), (e) => {
        if (G.busy || paused()) return;
        if (!D.on) return G.adv?.();
        const b = e.target.closest("button");
        if (!b) return;
        const x = D.o[b.dataset.i];
        if (x.ok) {
          D.ms.push(D.full - D.left);
          hit(10 + Math.ceil((D.left / D.full) * 10), b);
          next(true);
        } else {
          if (x.mir) D.mir++;
          b.classList.add("no");
          miss(b, x.mir ? "זה הפוך, כמו במראה" : "צורה אחרת");
          next(false);
        }
      });
      G.start = deal;
      G.up = (d) => {
        if (!D.on) return;
        D.left -= d;
        $("tm").style.transform = `scaleX(${Math.max(0, D.left / D.full)})`;
        if (D.left <= 0) {
          miss($("op").children[D.at], "זה הצל הנכון");
          next(false);
        }
      };
      G.stat = () => (D.mir ? `בלבול עם צל הפוך: ${D.mir} פעמים` : `זמן ממוצע לזיהוי צל: ${avg(D.ms)} שניות`);
    },
  });
})();
