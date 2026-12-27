/* keep them in the air */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;

  MB.game({
    id: "air",
    cat: "multi",
    n: "אף אחד לא נופל",
    sh: "מקפיצים לפני שהן נופלות.",
    how: "לוחצים על מפלצת כדי להקפיץ אותה. ככל שמצילים נמוך יותר, מרוויחים יותר.",
    m: { c: 0, s: 0, e: 1, m: 2, h: 1 },
    tw: [
      "שלוש מפלצות באוויר",
      "מהר יותר, ולא לגעת בכדור הקוצני",
      "ארבע באוויר, והקוצני חוזר",
      "ארבע, קצת מהר יותר",
      "חמש. לנשום עמוק",
      "שש מפלצות",
    ],
    tips: ["חפשו תמיד מי הכי נמוכה", "הקפצה אחת מספיקה, ועוברים לבאה", "המבט במרכז, לא על מפלצת אחת"],
    aid: "מפלצת אחת פחות, וסימון למי שהכי נמוכה",
    both: [
      ["קודם מה שדחוף באמת", "מי הכי נמוכה?", "מה ייפול ראשון היום?"],
      ["פעולה אחת, והלאה", "הקפצה, ועוברים לבאה", "מסיימים צעד קטן, ואז עוברים"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#a9ddff",
        ...[
          [8, 34, 0, 0, 4],
          [108, 4, 1, 1, 2],
          [206, 44, 5, 2, 3],
        ].map(
          ([x, y, c, s, b]) =>
            `<path d="M${x + 42} ${y + 44}v24" stroke="#1d1238" stroke-width="3"/><ellipse cx="${x + 42}" cy="${y + 20}" rx="22" ry="25" fill="${MB.art.COL[b][0]}" stroke="#1d1238" stroke-width="3"/>` +
            S.who({ c, s, e: 2, m: 2, h: s == 0 }, x, y + 46, 84),
        ),
        `<path d="M0 190${Array.from({ length: 12 }, (_, i) => `L${i * 25 + 12.5} 160L${i * 25 + 25} 190`).join("")}Z" fill="#14213f"/>`,
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#a9ddff",
            ...[0, 1, 2].map(
              (i) =>
                `<g transform="translate(0 ${[0, 34, 14][i]})"><ellipse cx="${66 + i * 84}" cy="34" rx="16" ry="19" fill="${["#ff8ad0", "#ffc928", "#58cf66"][i]}" stroke="#1d1238" stroke-width="3"/><path d="M${66 + i * 84} 53v14" stroke="#1d1238" stroke-width="3"/>${S.who({ c: [0, 1, 5][i], s: i, e: 2, m: 2 }, 38 + i * 84, 58, 56)}</g>`,
            ),
            `<path d="M0 190${Array.from({ length: 15 }, (_, i) => `L${i * 20 + 10} 170L${i * 20 + 20} 190`).join("")}Z" fill="#14213f"/>`,
          ),
          "המפלצות יורדות לאט אל הקוצים",
        ],
        [
          S.stage(
            "#a9ddff",
            `<g class="lift">${S.who({ c: 1, s: 1, e: 2, m: 0 }, 110, 78, 72)}</g>`,
            S.line("M210 130V60M192 78l18-20 18 20", "#1169bd", 9),
            S.hand(158, 128),
            `<path d="M0 190${Array.from({ length: 15 }, (_, i) => `L${i * 20 + 10} 172L${i * 20 + 20} 190`).join("")}Z" fill="#14213f"/>`,
          ),
          "לחיצה מקפיצה אותה למעלה. נמוך יותר שווה יותר נקודות",
        ],
        [
          S.stage(
            "#a9ddff",
            `<path d="${Array.from({ length: 24 }, (_, i) => {
              const r = i % 2 ? 34 : 54,
                a = (i / 24) * 6.283;
              return (i ? "L" : "M") + (110 + Math.cos(a) * r).toFixed(1) + " " + (92 + Math.sin(a) * r).toFixed(1);
            }).join(
              "",
            )}Z" fill="#1d1238"/><circle cx="100" cy="90" r="5" fill="#fff"/><circle cx="120" cy="90" r="5" fill="#fff"/>`,
            S.line("M196 62l54 60M250 62l-54 60", "#d4301b", 13),
          ),
          "בכדור הקוצני לא נוגעים. נותנים לו ליפול",
        ],
      ];
    },
    goals: [20, 25, 30, 35, 40, 45],
    test: 32,
    clock: true,
    endlessStep: 12 /* progress is seconds in the air */,
    hard: (G) => `החזקתם אותן באוויר ${Math.round(G.prog)} שניות`,
    css: `
.air{height:100%;position:relative;border-radius:24px;background:linear-gradient(#24344d,#3b5878 82%);border:1px solid var(--line);overflow:hidden}.air::after{content:"";position:absolute;inset:auto 0 0;height:22px;background:conic-gradient(from 149deg at 50% 0,#14213f 62deg,#0000 0) 0 0/26px 22px repeat-x}
.air button{position:absolute;top:0;left:0;touch-action:none}.air button svg{width:100%;height:100%;pointer-events:none;overflow:visible}.air .nx::before{content:"";position:absolute;inset:38% -5px -5px;border:3px solid #fff;border-radius:22px;background:rgba(108,199,255,.45);z-index:-1}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { it: [], sp: 0, saves: 0, bt: 5000 });
      $("game").innerHTML = '<div class="air" id="air"></div>';
      const A = $("air"),
        cnt = () => Math.max(2, [3, 3, 4, 4, 5, 6][K()] - (hlp() ? 1 : 0));
      let W, H, Z;
      const size = () => {
        W = A.clientWidth;
        H = A.clientHeight;
        Z = Math.min(84, W / Math.max(4, cnt()) - 3);
      };
      size();
      const lay = () =>
        D.it.forEach((o, i) => {
          const n = D.it.length;
          o.x = ((i + 0.5) / n) * W - Z / 2;
        });
      const pal = [0, 3, 2, 4, 5, 1];
      const add = () => {
        const b = document.createElement("button"),
          i = D.it.length,
          m = { ...some(), c: pal[i], m: 2, t: 0 };
        b.setAttribute("aria-label", "מפלצת עם בלון");
        b.innerHTML = `<svg viewBox="4 -72 92 172"><path d="M50 22Q56-2 50-22" stroke="#1d1238" stroke-width="3" fill="none"/><ellipse cx="50" cy="-44" rx="24" ry="27" fill="${COL[(m.c + 2) % 6][0]}" stroke="#1d1238" stroke-width="3"/><path d="M38-54q4-9 12-9" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>${mon(m, true)}</svg>`;
        const o = { b, y: 0.05 + ((i * 0.13) % 0.4), v: 0 };
        press(b, (e) => {
          e.preventDefault();
          if (G.busy || paused()) return;
          const low = o.y;
          o.v = -0.62;
          tone(330 + low * 300, 0.09, "sine", 0.14);
          if (low > 0.5) {
            D.saves++;
            hit(low > 0.75 ? 20 : 10, b, 0);
          }
        });
        A.append(b);
        D.it.push(o);
      };
      const put = (o) => {
        o.b.style.width = Z + "px";
        o.b.style.height = Z * 1.87 + "px";
        o.b.style.transform = `translate(${o.x}px,${o.y * (H - Z * 1.87)}px)`;
      };
      for (let i = 0; i < cnt(); i++) add();
      size();
      lay();
      D.it.forEach(put);
      G.start = () => {};
      G.up = (d) => {
        const s = d / 1000,
          k = K(),
          q = 1 / slow(),
          vm = [0.21, 0.24, 0.22, 0.25, 0.24, 0.25][k] * q;
        G.prog += s;
        hudT(d);
        if (D.it.length < cnt()) {
          add();
          size();
          lay();
        } else if (D.it.length > cnt()) {
          D.it.pop().b.remove();
          lay();
        }
        if (G.test) {
          D.cl = (D.cl || 0) + s;
          D.se = (D.se || 0) + s;
          if (D.se > 1) {
            D.se = 0;
            G.ks.push(G.k);
          }
          if (D.cl > 5) {
            D.cl = 0;
            G.k = Math.min(5, G.k + 1);
          }
        }
        const lo = hlp() ? D.it.reduce((a, b) => (b.y > a.y ? b : a)) : null;
        for (const o of D.it) {
          o.v = Math.min(vm * (1 + Math.min(0.45, G.prog / 110)), o.v + 1.15 * q * s);
          o.y += o.v * s;
          if (o.y < 0) {
            o.y = 0;
            o.v = Math.max(0, o.v);
          }
          o.b.classList.toggle("nx", o == lo);
          if (o.y >= 1) {
            o.y = 0;
            o.v = 0;
            D.cl = 0;
            miss(o.b, "קורה, היא חוזרת");
            if (G.over) return;
          }
          put(o);
        }
        if (k > 0) {
          D.bt -= d;
          if (D.bt < 0 && !D.sb) {
            D.bt = [0, 5500, 5500, 5000, 5000, 4000][k];
            const b = document.createElement("button");
            b.setAttribute("aria-label", "כדור קוצני, לא לגעת");
            const z = Math.max(56, Z * 0.8);
            b.style.cssText = `width:${z}px;height:${z}px;z-index:3`;
            b.innerHTML = `<svg viewBox="0 0 100 100"><path d="${Array.from({ length: 24 }, (_, i) => {
              const r = i % 2 ? 31 : 48,
                a = (i / 24) * 6.283;
              return (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1);
            }).join(
              "",
            )}Z" fill="#1d1238"/><path d="M30 38l16 8M70 38l-16 8" stroke="#ff5a4a" stroke-width="6" stroke-linecap="round"/><circle cx="40" cy="52" r="5" fill="#fff"/><circle cx="60" cy="52" r="5" fill="#fff"/><path d="M38 68h24" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 6"/></svg>`;
            const sb = (D.sb = { b, x: rnd(W - z), y: -z });
            b.onpointerdown = () => {
              if (G.busy || paused()) return;
              miss(b, "לא לגעת בקוצני");
              b.remove();
              D.sb = null;
            };
            A.append(b);
          }
          if (D.sb) {
            D.sb.y += H * 0.24 * q * s;
            D.sb.b.style.transform = `translate(${D.sb.x}px,${D.sb.y}px)`;
            if (D.sb.y > H) {
              D.sb.b.remove();
              D.sb = null;
            }
          }
        }
        if (G.prog >= G.goal) over(true);
      };
      let hz = 0;
      const hudT = (d) => {
        hz += d;
        if (hz > 250) {
          hz = 0;
          bar();
        }
      };
      const st = G;
      G.stat = () => `${Math.round(st.prog)} שניות באוויר, ${D.saves} הצלות`;
    },
  });
})();
