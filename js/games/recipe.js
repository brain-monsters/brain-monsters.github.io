/* recipe: read an order, hold it in mind, build it */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;
  const PT = {
    c: { o: [0, 1, 2, 3], b: ["אדום", "כחול", "צהוב", "ירוק"], t: ["אדומה", "כחולה", "צהובה", "ירוקה"] },
    e: { o: [1, 2, 3], b: ["עין אחת", "שתיים", "שלוש"], t: ["עם עין אחת", "עם שתי עיניים", "עם שלוש עיניים"] },
    h: { o: [1, 0], b: ["עם קרניים", "בלי קרניים"] },
    t: { o: [1, 0], b: ["עם כובע", "בלי כובע"] },
    m: { o: [0, 1], b: ["פה סגור", "פה פתוח"], t: ["עם פה סגור", "עם פה פתוח"] },
    p: { o: [1, 0], b: ["עם כתמים", "בלי כתמים"] },
  };
  MB.game({
    id: "recipe",
    cat: "orders",
    n: "המתכון של המפלצת",
    sh: "זוכרים הוראה ובונים לפיה.",
    how: "קוראים את ההזמנה, היא נעלמת, ואז בונים את המפלצת. לא בטוחים? אפשר לוודא שוב.",
    m: { c: 2, s: 2, e: 2, m: 1, t: 1 },
    tw: [
      "הזמנה עם שני פרטים",
      "שלושה פרטים",
      "שימו לב למילה ״לא״",
      "ארבעה פרטים במשפט אחד",
      "ההזמנה משתנה באמצע",
      "חמישה פרטים, וגם שינוי",
    ],
    tips: ["חזרו על ההזמנה במילים שלכם", "ספרו כמה פרטים יש לפני שממשיכים", "דמיינו את המפלצת כשהיא מוכנה"],
    aid: "ההזמנה מחולקת לשורות, ואפשר לוודא שוב בלי הגבלה",
    both: [
      ["מוודאים לפני שמגישים", "יש ספק? ״לוודא שוב״", "״אז הבנתי נכון?״"],
      ["סופרים את הפרטים", "כמה פרטים בהזמנה?", "״יש פה שלושה דברים״"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#5f2e00",
        S.box(128, 18, 160, 96, "#fff"),
        '<path d="M150 108l-26 28 50-24z" fill="#fff"/>',
        S.who({ c: 1, s: 0, e: 3, m: 0 }, 140, 28, 44),
        S.who({ c: 2, s: 2, e: 2, m: 1, t: 1 }, 8, 40, 124),
        S.line("M196 48h72M196 66h52M196 84h64", "#c9a98a", 8),
        S.box(176, 134, 100, 40, "#ffc928"),
        S.line("M206 154l12 12 26-26", undefined, 7),
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#5f2e00",
            S.box(30, 24, 240, 112, "#fff"),
            S.say("כחולה, עם כובע", 150, 66, 21),
            S.say("והכי חשוב: בלי קרניים", 150, 104, 19, "#b42c12"),
            S.say("ההזמנה תיעלם!", 150, 168, 18, "#ffc928"),
          ),
          "קוראים את ההזמנה בנחת, וזוכרים. אין שעון",
        ],
        [
          S.stage(
            "#5f2e00",
            S.who({ c: 1, s: 2, e: 2, m: 0, t: 1 }, 24, 34, 100),
            S.box(156, 34, 58, 40, "#ffe9cf"),
            S.say("אדום", 185, 60, 16),
            S.box(222, 34, 58, 40, "#ffc928"),
            S.say("כחול", 251, 60, 16),
            S.box(156, 86, 124, 40, "#ffc928"),
            S.say("עם כובע", 218, 112, 16),
            S.hand(226, 112),
          ),
          "בונים את המפלצת מהזיכרון",
        ],
        [
          S.stage(
            "#5f2e00",
            S.box(60, 62, 180, 58, "#1d1238"),
            S.say("לוודא שוב", 150, 99, 24, "#fff"),
            S.hand(196, 100),
          ),
          "לא בטוחים? ״לוודא שוב״ מציג את ההזמנה, בלי לאבד לב",
        ],
      ];
    },
    goals: [4, 5, 5, 5, 6, 6],
    test: 5,
    css: `
.rec{height:100%;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:10px}.rec .cta{min-height:52px}
.say{background:var(--s1);color:var(--on);border:1px solid var(--line);border-radius:26px;padding:18px 20px;align-self:center;font-size:21px;font-weight:700;line-height:1.4;position:relative;text-wrap:balance}.say small{display:block;font-size:15px;font-weight:500;color:var(--mu);margin-bottom:4px}.say b{color:#FF9E8A;font-weight:900}.say p{padding:3px 0}
.rb{display:grid;grid-template-rows:auto minmax(60px,1fr) auto;gap:8px}.rb h2{font-size:17px;font-weight:900;text-align:center;min-height:42px;line-height:1.25;display:grid;place-items:center;border-radius:14px;padding:3px 10px}.rb h2.chg{background:var(--ac);color:var(--ink);animation:pop .25s}
#pre{display:grid;place-items:center;min-height:0}#pre svg{height:100%;max-height:190px}
.pr{display:grid;gap:6px}.pr>div{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}.pr button{min-height:44px;border-radius:13px;background:var(--s1);color:var(--on);font-weight:700;font-size:15px;border:1px solid var(--line);line-height:1.1}.pr [aria-pressed=true]{background:var(--ac);color:var(--ink);border-color:#fff}.pr .good{background:#a5ebbd;color:var(--ink);border-color:#0c8a4d}.pr .bad{background:#ffab9c;color:var(--ink);border-color:#fff}
.rf{display:grid;grid-template-columns:auto 1fr;gap:10px}.rf .ver{border-radius:18px;background:var(--s1);border:1px solid var(--line);font-weight:700;padding:0 16px}.rec button:disabled{opacity:.45;cursor:default}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { ok: 0, all: 0 });
      const g = $("game");
      const cond = (k, no) => {
        const p = PT[k],
          t = p.t || p.b;
        if (no && p.o.length > 2) {
          const x = shuf([...p.o]).slice(0, p.o.length - 2);
          return { k, f: (v) => v != null && !x.includes(v), t: x.map((v) => "לא " + t[p.o.indexOf(v)]).join(" ו") };
        }
        const v = pick(p.o);
        return { k, v, f: (z) => z === v, t: t[p.o.indexOf(v)] };
      };
      const deal = () => {
        const k = K(),
          n = Math.max(2, [2, 3, 3, 4, 4, 5][k] - (hlp() > 1 ? 1 : 0)),
          ks = shuf(Object.keys(PT)).slice(0, n);
        if ((k == 2 || k == 5) && !ks.includes("c") && !ks.includes("e")) ks[0] = pick(["c", "e"]);
        let neg = k == 2 || k == 5;
        D.c = ks.map((x) => {
          const no = neg && PT[x].o.length > 2;
          if (no) neg = false;
          return cond(x, no);
        });
        D.rows = Object.keys(PT).filter((x) => ks.includes(x));
        D.v = {};
        D.s = rnd(4);
        D.look = 0;
        D.on = false;
        D.chg = k > 3;
        read(true);
      };
      const say = () => {
        const c = D.c,
          l = c.length - 1;
        return K() < 3 || hlp()
          ? c.map((x, i) => `<p>${i == l && l ? "<b>והכי חשוב: " + x.t + "</b>" : x.t}</p>`).join("")
          : `<p>אני רוצה מפלצת ${c
              .slice(0, l)
              .map((x) => x.t)
              .join(", ")}. <b>והכי חשוב: ${c[l].t}</b>.</p>`;
      };
      const read = (first) => {
        D.st = "read";
        g.innerHTML = `<div class="rec"><div class="say"><small>${first ? "ההזמנה" : "עוד פעם, ברוגע"}</small>${say()}</div><button class="cta" id="got">${first ? "זכרתי, לבנות" : "לחזור לבנייה"}</button></div>`;
        $("live").textContent = $("game").querySelector(".say").innerText;
        $("got").onclick = () => {
          if (!G.busy && !paused()) build();
        };
      };
      const build = () => {
        D.st = "build";
        g.innerHTML = `<div class="rec"><div class="rb"><h2 id="rh">בונים מהזיכרון</h2><div id="pre"></div><div class="pr" id="pr">${D.rows.map((k) => `<div>${PT[k].o.map((v, i) => `<button data-k="${k}" data-v="${v}" aria-pressed="false">${PT[k].b[i]}</button>`).join("")}</div>`).join("")}</div></div><div class="rf"><button class="ver" id="ver">לוודא שוב</button><button class="cta" id="snd2">להגיש</button></div></div>`;
        D.on = !D.chg;
        paint();
        $("ver").onclick = () => {
          if (D.on && !G.busy && !paused() && (!D.look || hlp())) {
            D.look++;
            read(false);
          }
        };
        $("snd2").onclick = send;
        $("pr").onclick = (e) => {
          const b = e.target.closest("button");
          if (!b || D.st != "build" || paused()) return;
          D.v[b.dataset.k] = +b.dataset.v;
          tone(520, 0.07, "sine", 0.1);
          paint();
        };
        if (D.chg) {
          D.chg = false;
          at(900, () => {
            const i = rnd(D.c.length),
              o = D.c[i];
            let z;
            do z = cond(o.k);
            while (o.v != null ? z.v === o.v : o.f(z.v));
            D.c[i] = z;
            const h = $("rh");
            h.className = "chg";
            h.textContent = $("live").textContent = "רגע, שינוי! עכשיו רוצים: " + z.t;
            tone(880, 0.12, "square", 0.06);
            tone(660, 0.16, "square", 0.06, 0.12);
            at(hlp() ? 6000 : 4000, () => {
              if ($("rh") == h && D.st == "build") {
                h.className = "";
                h.textContent = "בונים, עם השינוי";
              }
            });
            D.on = true;
            paint();
          });
        }
      };
      const paint = () => {
        const v = D.v;
        $("pre").innerHTML = mon({
          s: D.s,
          c: v.c ?? 6,
          e: v.e ?? 2,
          h: v.h || 0,
          t: v.t || 0,
          p: v.p || 0,
          m: v.m || 0,
          o: 1,
        });
        for (const b of $("pr").querySelectorAll("button"))
          b.setAttribute("aria-pressed", v[b.dataset.k] === +b.dataset.v);
        $("snd2").disabled = !D.on || D.rows.some((k) => v[k] == null);
        $("ver").disabled = !D.on || (D.look > 0 && !hlp());
      };
      const send = () => {
        if (D.st != "build" || G.busy || paused()) return;
        D.st = "done";
        const n = D.c.length,
          ok = D.c.filter((c) => c.f(D.v[c.k])).length;
        D.ok += ok;
        D.all += n;
        D.on = false;
        $("snd2").disabled = $("ver").disabled = true;
        for (const c of D.c)
          for (const b of $("pr").querySelectorAll(`[data-k=${c.k}]`)) {
            const v = +b.dataset.v,
              on = D.v[c.k] === v;
            if (c.f(v) && (on || !c.f(D.v[c.k]))) b.classList.add("good");
            else if (on) b.classList.add("bad");
          }
        const h = $("rh");
        h.className = "";
        if (ok == n) {
          h.textContent = "בדיוק מה שהזמינו!";
          hit(10 * n, $("pre"));
        } else {
          h.textContent = `${ok} מתוך ${n} פרטים נכונים. הירוק הוא מה שביקשו`;
          miss($("pre"), "כמעט!");
        }
        if (!G.over) rest(ok == n ? 1000 : 3200, deal);
      };
      press(g, () => {
        if (D.st == "done") G.adv?.();
      });
      G.start = deal;
      G.stat = () => `פרטים נכונים: ${D.ok} מתוך ${D.all}`;
    },
  });
})();
