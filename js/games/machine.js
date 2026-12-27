/* mystery machine: work out what each button does, then use it */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;
  const SY = [
      '<path d="M12 3l9.5 17h-19z"/>',
      '<circle cx="12" cy="12" r="9"/>',
      '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/>',
      '<path d="M12 2l3 7 7.5.6-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5L9 9z"/>',
      '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    ],
    KC = ["#ffc928", "#ff8ad0", "#7fe39a", "#8fc7ff", "#ffab6b"];
  MB.game({
    id: "machine",
    cat: "learn",
    n: "המכונה המסתורית",
    sh: "מגלים לבד מה כל כפתור עושה.",
    how: "אף אחד לא יודע מה הכפתורים עושים. לוחצים, מגלים, והופכים את המפלצת למה שהזמינו.",
    m: { c: 5, s: 2, e: 1, m: 1, h: 1 },
    tw: [
      "שני כפתורים. מה הם עושים?",
      "שלושה כפתורים",
      "המכונה מתבלבלת ומחליפה תפקידים",
      "ארבעה כפתורים",
      "יש כפתור שעושה שני דברים",
      "חמישה כפתורים ושני כפולים",
    ],
    tips: ["לחצו על כל כפתור פעם אחת", "אמרו בקול מה השתנה", "מצאו קודם מה שונה בין שתי המפלצות"],
    aid: "יותר לחיצות, והכפתורים יזכרו מה הם עושים",
    both: [
      ["משנים דבר אחד בכל פעם", "כפתור אחד, ומסתכלים", "תקלה? שנו רק הגדרה אחת"],
      ["אומרים בקול מה למדנו", "״עיגול עושה קרניים״", "הסבירו דבר חדש במשפט אחד"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#17213f",
        S.who({ c: 5, s: 2, e: 1, m: 1, h: 1, o: 1 }, 8, 20, 132),
        ...[
          ["#ffc928", 0],
          ["#ff8ad0", 1],
          ["#7fe39a", 2],
          ["#8fc7ff", 3],
        ].map(
          ([f, i]) =>
            S.box(160 + (i % 2) * 66, 30 + (i >> 1) * 68, 58, 58, "#0b1230") +
            S.box(160 + (i % 2) * 66, 24 + (i >> 1) * 68, 58, 58, f) +
            S.sym(i, 174 + (i % 2) * 66, 38 + (i >> 1) * 68, 30, "#1d1238"),
        ),
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#17213f",
            S.box(20, 16, 120, 120, "#2b3a67"),
            S.say("עכשיו", 80, 36, 15, "#fff"),
            S.who({ c: 1, s: 2, e: 3, m: 0 }, 46, 42, 70),
            S.box(160, 16, 120, 120, "#fff"),
            S.say("ההזמנה", 220, 36, 15),
            S.who({ c: 1, s: 2, e: 3, m: 0, h: 1, t: 1 }, 186, 42, 70),
            S.say("מה שונה?", 150, 168, 20, "#ffc928"),
          ),
          "משווים: מה שונה בין המפלצת שלכם להזמנה?",
        ],
        [
          S.stage(
            "#17213f",
            S.who({ c: 1, s: 2, e: 3, m: 0, h: 1 }, 36, 34, 96),
            S.box(176, 54, 80, 80, "#ff8ad0"),
            S.sym(1, 196, 74, 40, "#1d1238"),
            S.hand(216, 108),
            S.say("קרניים!", 84, 172, 19, "#ffc928"),
          ),
          "לוחצים על כפתור ורואים מה הוא עושה. לחיצה נוספת מבטלת",
        ],
        [
          S.stage(
            "#17213f",
            S.box(24, 52, 76, 76, "#ffc928"),
            S.sym(0, 42, 70, 40, "#1d1238"),
            S.say("כובע", 62, 154, 18, "#fff"),
            S.box(112, 52, 76, 76, "#ff8ad0"),
            S.sym(1, 130, 70, 40, "#1d1238"),
            S.say("קרניים", 150, 154, 18, "#fff"),
            S.box(200, 52, 76, 76, "#7fe39a"),
            S.sym(2, 218, 70, 40, "#1d1238"),
            S.say("?", 238, 156, 22, "#ffc928"),
          ),
          "זוכרים מה כל כפתור עושה. הלחיצות מוגבלות",
        ],
      ];
    },
    goals: [5, 6, 7, 8, 8, 9],
    test: 6,
    css: `
.mac{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:10px;text-align:center}.mac h2{font-size:20px;font-weight:900;min-height:28px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pair div{border-radius:24px;background:var(--s1);border:1px solid var(--line);display:grid;grid-template-rows:auto minmax(0,1fr);padding:8px;font-weight:700}.pair div+div{background:var(--s2)}.pair svg{width:100%;height:100%}.pair .zap svg{animation:sing .25s}
#prs{display:flex;justify-content:center;gap:5px;align-items:center;min-height:24px;font-weight:700}#prs i{width:13px;height:13px;border-radius:50%;background:var(--ac)}#prs i.off{background:#ffffff2e}
.kn{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:9px}.kn button{height:78px;border-radius:20px;border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 6px 0 #0006}.kn button:active{transform:translateY(5px);box-shadow:none}.kn svg{width:34px;height:34px}.kn span{font-size:14px;font-weight:900;color:#1d1238;line-height:1.05}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { a: [], b: [] }),
        bits = 6;
      $("game").innerHTML =
        '<div class="mac"><h2 id="mH"></h2><div class="pair"><div id="now"></div><div id="wish"></div></div><div id="prs"></div><div class="kn" id="kn"></div></div>';
      const BN = ["צבע", "קרניים", "כובע", "כתמים", "עיניים", "פה"],
        lab = () => {
          if (hlp())
            [...$("kn").children].forEach((b, i) => {
              if (D.kn.has(i) && !b.querySelector("span")) {
                const e = document.createElement("span");
                e.textContent = BN.filter((_, j) => (D.f[i] >> j) & 1).join(" + ");
                b.append(e);
              }
            });
        };
      const look = (v) => {
        const b = D.base;
        return mon({
          ...b,
          c: v & 1 ? b.c2 : b.c,
          h: (v >> 1) & 1,
          t: (v >> 2) & 1,
          p: (v >> 3) & 1,
          e: (v >> 4) & 1 ? 1 : 3,
          m: (v >> 5) & 1 ? 1 : 0,
        });
      };
      const draw = (z) => {
        $("now").innerHTML = "<span>עכשיו</span>" + look(D.v);
        if (z) {
          $("now").classList.remove("zap");
          void $("now").offsetWidth;
          $("now").classList.add("zap");
        }
        $("prs").innerHTML =
          "<span>לחיצות:</span>" +
          Array.from({ length: D.max }, (_, i) => `<i class="${i < D.left ? "" : "off"}"></i>`).join("");
      };
      const wire = () => {
        const k = K(),
          n = [2, 3, 3, 4, 4, 5][k],
          w = shuf([1, 2, 4, 8, 16, 32]).slice(0, n);
        D.f = w.slice();
        for (let i = 0; i < [0, 0, 0, 0, 1, 2][k]; i++) D.f[i] |= w[n - 1];
        shuf(D.f);
        D.r = 0;
        D.n = n;
        D.kn = new Set();
        $("kn").innerHTML = D.f
          .map(
            (_, i) =>
              `<button data-i="${i}" aria-label="כפתור ${i + 1}" style="background:${KC[i]}"><svg viewBox="0 0 24 24" fill="#1d1238">${SY[i]}</svg></button>`,
          )
          .join("");
      };
      const deal = () => {
        const k = K();
        if (!D.f || D.r >= [5, 4, 3, 3, 3, 3][k]) {
          const first = !D.f;
          wire();
          if (!first) {
            $("mH").textContent = "המכונה התבלבלה! הכול התחלף";
            const f = $("game");
            f.classList.remove("shake");
            void f.offsetWidth;
            f.classList.add("shake");
            tone(220, 0.3, "sawtooth", 0.07);
            tone(330, 0.3, "square", 0.05, 0.15);
            return at(1300, round);
          }
        }
        round();
      };
      const round = () => {
        D.base = { c: rnd(6), s: rnd(4), l: 0, o: 1 };
        D.base.c2 = (D.base.c + 2 + rnd(2)) % 6;
        D.v = rnd(64);
        const set = shuf(D.f.map((_, i) => i)).slice(0, Math.min(D.n, 1 + rnd(Math.min(3, 1 + D.r))));
        D.w = D.v;
        for (const i of set) D.w ^= D.f[i];
        D.opt = set.length;
        D.used = 0;
        D.max = D.left = D.opt + (D.r ? 3 : D.n + 2) + hlp();
        D.r++;
        $("mH").textContent = D.r == 1 ? "מכונה חדשה. נסו ותגלו" : "עכשיו כבר יודעים";
        $("wish").innerHTML = "<span>ההזמנה</span>" + look(D.w);
        draw();
        lab();
        D.on = true;
      };
      press($("kn"), (e) => {
        const b = e.target.closest("button");
        if (!b || !D.on || G.busy) return;
        D.v ^= D.f[b.dataset.i];
        D.left--;
        D.used++;
        D.kn.add(+b.dataset.i);
        lab();
        tone(300 + b.dataset.i * 90, 0.1, "square", 0.06);
        draw(true);
        if (D.v == D.w) {
          D.on = false;
          const x = D.used - D.opt;
          (D.r == 1 ? D.a : D.b).push(x);
          $("mH").textContent = x ? "יצא!" : "בול, בלי לחיצה מיותרת";
          hit(x ? 10 : 20, $("wish"));
          if (!G.over) at(850, deal);
        } else if (D.left <= 0) {
          D.on = false;
          (D.r == 1 ? D.a : D.b).push(D.used - D.opt);
          miss($("now"), "מנסים הזמנה חדשה");
          if (!G.over) at(1200, deal);
        }
      });
      G.start = deal;
      const m = (a) => (a.length ? (a.reduce((x, y) => x + y) / a.length).toFixed(1) : "–");
      G.stat = () => `לחיצות מיותרות: ${m(D.a)} בהתחלה, ${m(D.b)} אחרי שלמדתם`;
    },
  });
})();
