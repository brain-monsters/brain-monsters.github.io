/* pairs: find two of the same. turning a new card is free, forgetting one you already saw is not */
(() => {
  const { rnd, pick, shuf, mon } = MB.art;
  MB.game({
    id: "pairs",
    cat: "memory",
    n: "מי מתחבא?",
    sh: "מוצאים זוגות של מפלצות.",
    how: "הופכים שתי דלתות ומחפשים זוג. לנחש דלת חדשה זה בחינם. רק מי ששוכח מפלצת שכבר ראה מאבד לב.",
    m: { c: 4, s: 3, e: 2, m: 0 },
    tw: [
      "שלושה זוגות, עם הצצה בהתחלה",
      "ארבעה זוגות, עם הצצה בהתחלה",
      "שישה זוגות, בלי הצצה",
      "שמונה זוגות",
      "שמונה זוגות של מפלצות דומות",
      "עשרה זוגות דומים",
    ],
    tips: [
      "אמרו בלב שם ומקום: ״ירוקה, למעלה מימין״",
      "פתחו דלתות לפי סדר, לא באקראי",
      "קודם דלת חדשה, ורק אחר כך זו שזוכרים",
    ],
    aid: "הצצה בתחילת כל לוח, ויותר טעויות עד שיורד לב",
    both: [
      ["מחברים דבר למקום", "״ירוקה, למעלה מימין״", "למפתחות יש מקום קבוע"],
      ["נזכרים לפני שמציצים", "נסו להיזכר, ואז פתחו", "נסו להיזכר, ואז חפשו בטלפון"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return (() => {
        const d = (x) =>
            S.box(x, 18, 84, 156, "#8c1f0e") +
            `<path d="M${x + 12} 174V74a30 30 0 0 1 60 0v100z" fill="#5f1206"/><circle cx="${x + 32}" cy="86" r="10" fill="#fff"/><circle cx="${x + 54}" cy="86" r="10" fill="#fff"/><circle cx="${x + 34}" cy="87" r="4.500" fill="#1d1238"/><circle cx="${x + 56}" cy="87" r="4.500" fill="#1d1238"/>`.replace(
              /4\.500/g,
              "4.5",
            ),
          o = (x) => S.box(x, 18, 84, 156, "#fff3c4") + S.who({ c: 3, s: 0, e: 2, m: 0, h: 1 }, x + 1, 46, 82);
        return S.stage("#cf361f", o(12), d(108), o(204));
      })();
    },
    demo: () => {
      const S = MB.art.scene;
      return (() => {
        const d = (x, y) =>
            S.box(x, y, 64, 74, "#8c1f0e") +
            `<path d="M${x + 14} ${y + 74}V${y + 34}a18 18 0 0 1 36 0v40z" fill="#5f1206"/><circle cx="${x + 26}" cy="${y + 38}" r="5" fill="#fff"/><circle cx="${x + 38}" cy="${y + 38}" r="5" fill="#fff"/>`,
          o = (x, y, m, f = "#fff3c4") => S.box(x, y, 64, 74, f) + S.who(m, x + 6, y + 4, 52),
          a = { c: 3, s: 0, e: 2, m: 0 },
          b = { c: 1, s: 2, e: 3, m: 0 },
          X = [42, 118, 194];
        return [
          [
            S.stage("#cf361f", ...X.map((x) => d(x, 14)), ...X.map((x) => d(x, 100)), S.hand(146, 56)),
            "מאחורי הדלתות מתחבאים זוגות. פותחים שתיים בכל פעם",
          ],
          [
            S.stage(
              "#cf361f",
              d(X[0], 14),
              o(X[1], 14, a, "#bdf0cb"),
              d(X[2], 14),
              o(X[0], 100, a, "#bdf0cb"),
              d(X[1], 100),
              d(X[2], 100),
            ),
            "שתיים אותו דבר? מצאתם זוג!",
          ],
          [
            S.stage("#cf361f", d(X[0], 14), o(X[1], 14, a), d(X[2], 14), d(X[0], 100), d(X[1], 100), o(X[2], 100, b)),
            "לא זוג? הן נסגרות. זכרו מי איפה, כדי לא לאבד לב",
          ],
        ];
      })();
    },
    goals: [6, 8, 6, 8, 8, 10],
    css: `
.prs{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:8px;text-align:center}.prs h2{font-size:19px;font-weight:900;min-height:28px}
.drs{display:grid;gap:8px;place-content:center}.drs button{border-radius:18px;background:var(--s1);border:1px solid var(--line);box-shadow:0 5px 0 #0004;display:grid;place-items:center;overflow:hidden}
.drs svg{width:90%;height:90%;pointer-events:none}.drs .op{background:var(--ac);animation:fl .2s}@keyframes fl{from{transform:scaleX(.1)}}.drs .ok{background:#7CCF98;box-shadow:none;opacity:.55}`,
    start(G) {
      const { $, at, rest, press, hit, miss, K, hlp, slow, paused, tone } = G.kit,
        D = (G.d = { kc: 0, kh: 0, slip: 0 });
      $("game").innerHTML = '<div class="prs"><h2 id="h"></h2><div class="drs" id="drs"></div></div>';
      const DOOR =
        '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 100V42a28 28 0 0 1 56 0v58z" fill="#5f1206"/><circle cx="40" cy="48" r="8" fill="#fff"/><circle cx="60" cy="48" r="8" fill="#fff"/><circle cx="41" cy="49" r="3.5" fill="#1d1238"/><circle cx="61" cy="49" r="3.5" fill="#1d1238"/></svg>';
      const faces = (n, near) => {
        const cs = shuf([0, 1, 2, 3, 4, 5]),
          out = [],
          sig = new Set();
        for (let i = 0; out.length < n; i++) {
          const m = {
              c: near ? cs[i % 3] : cs[i % 6],
              s: rnd(4),
              e: 1 + rnd(3),
              m: rnd(3),
              h: rnd(2),
              t: 0,
              p: 0,
              o: 1,
            },
            k = near ? [m.c, m.e, m.h, m.s].join() : [m.c, m.s].join();
          if (!sig.has(k)) {
            sig.add(k);
            out.push(m);
          }
        }
        return out;
      };
      const show = (i, on) => {
        const b = $("drs").children[i];
        b.className = on ? "op" : "";
        b.innerHTML = on ? mon(D.f[D.c[i]]) : DOOR;
        b.setAttribute("aria-label", on ? "מפלצת" : "דלת " + (i + 1));
      };
      const head = () => {
        $("h").textContent = `זוגות: ${D.found} מתוך ${D.n}`;
      };
      const slack = () => [2, 2, 3, 3, 4, 4][K()] + hlp();
      const deal = () => {
        const k = K(),
          n = (D.n = [3, 4, 6, 8, 8, 10][k]),
          N = n * 2;
        D.f = faces(n, k > 3);
        D.c = shuf(Array.from({ length: N }, (_, i) => i >> 1));
        D.saw = new Set();
        D.done = new Set();
        D.found = 0;
        D.open = [];
        D.on = false;
        const r = $("drs").getBoundingClientRect();
        let best = [0, 2];
        for (let w = 2; w < 6; w++) {
          const h = Math.ceil(N / w),
            z = Math.min((r.width - (w - 1) * 8) / w, (r.height - 6 - (h - 1) * 8) / h, 110) - (N % w ? 6 : 0);
          if (z > best[0]) best = [z, w];
        }
        $("drs").style.gridTemplateColumns = `repeat(${best[1]},${Math.floor(best[0])}px)`;
        $("drs").style.gridAutoRows = Math.floor(best[0]) + "px";
        $("drs").innerHTML = D.c
          .map((_, i) => `<button data-i="${i}" aria-label="דלת ${i + 1}">${DOOR}</button>`)
          .join("");
        if (k < 2 || hlp()) {
          $("h").textContent = "הציצו וזכרו";
          D.c.forEach((_, i) => show(i, true));
          rest((1500 + N * 220) * slow(), () => {
            D.c.forEach((_, i) => {
              show(i, false);
              if (k < 2) D.saw.add(i);
            });
            head();
            D.on = true;
          });
        } else {
          head();
          D.on = true;
        }
      };
      press($("drs"), (e) => {
        if (G.busy || paused()) return;
        if (!D.on) return G.adv?.();
        const b = e.target.closest("button");
        if (!b) return;
        const i = +b.dataset.i;
        if (D.done.has(i) || D.open.includes(i)) return;
        show(i, true);
        tone(440 + D.open.length * 120, 0.08, "sine", 0.12);
        D.open.push(i);
        if (D.open.length < 2) return;
        const [a, z] = D.open,
          mate = D.c.findIndex((c, j) => c == D.c[a] && j != a),
          knew = D.saw.has(mate),
          same = D.c[a] == D.c[z];
        D.on = false;
        if (knew) {
          D.kc++;
          if (same) D.kh++;
        }
        if (same) {
          D.done.add(a).add(z);
          D.found++;
          D.open = [];
          for (const j of [a, z]) $("drs").children[j].className = "ok";
          head();
          hit(10, b);
          if (!G.over) {
            if (D.found == D.n) {
              $("h").textContent = "כל הזוגות נמצאו!";
              rest(1000, deal);
            } else D.on = true;
          }
          return;
        }
        const slip = knew || D.saw.has(z);
        D.saw.add(a).add(z);
        if (slip && ++D.slip >= slack()) {
          D.slip = 0;
          miss(b, "כבר פגשנו אותה");
        } else if (slip) $("h").textContent = "את אחת מהן כבר ראיתם";
        if (!G.over)
          rest(slip ? 1100 : 850, () => {
            show(a, false);
            show(z, false);
            D.open = [];
            head();
            D.on = true;
          });
      });
      G.start = deal;
      G.stat = () => (D.kc ? `זכרתם ${D.kh} מתוך ${D.kc} מקומות` : "כל הזוגות נמצאו בניחוש ראשון");
    },
  });
})();
