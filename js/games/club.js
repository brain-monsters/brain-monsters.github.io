/* club: sort by a rule that keeps changing */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;
  const CN = ["אדומים", "כחולים", "צהובים", "ירוקים"];
  function mkRule(k, old) {
    const col = () => {
        const i = rnd(4);
        return { t: CN[i], f: (m) => m.c == i };
      },
      h = { t: "עם קרניים", f: (m) => m.h },
      t = { t: "עם כובע", f: (m) => m.t },
      e = { t: "עם עין אחת", f: (m) => m.e == 1 };
    const no = () => {
      const i = rnd(4);
      return pick([
        { t: "בלי קרניים", f: (m) => !m.h },
        { t: "בלי כובע", f: (m) => !m.t },
        { t: "לא " + CN[i], f: (m) => m.c != i },
      ]);
    };
    const two = () => {
      const a = col(),
        b = pick([h, t, { t: "בלי כובע", f: (m) => !m.t }, { t: "בלי קרניים", f: (m) => !m.h }]);
      return pick([
        { t: a.t + " " + b.t, f: (m) => a.f(m) && b.f(m) },
        { t: "עם קרניים ובלי כובע", f: (m) => m.h && !m.t },
        { t: "עם כובע ובלי קרניים", f: (m) => m.t && !m.h },
      ]);
    };
    let r;
    do
      r =
        k < 2
          ? pick([col, () => h, () => t, () => e])()
          : k < 4
            ? pick([no, no, col, () => h, () => e])()
            : k == 4
              ? pick([two, no])()
              : pick([two, two, no])();
    while (old && r.t == old.t);
    return r;
  }
  MB.game({
    id: "club",
    cat: "flex",
    n: "מועדון המפלצות",
    sh: "מכניסים רק את מי שמתאים לשלט.",
    how: "מחליקים ימינה מי שמתאים לשלט, ושמאלה מי שלא. שימו לב: השלט מתחלף.",
    m: { c: 4, s: 0, e: 2, m: 1, h: 1, t: 1, o: 1 },
    tw: [
      "נכנסים רק מי שמתאים לשלט",
      "השלט מתחלף מהר יותר",
      "זהירות, יש שלטים עם ״בלי״ ו״לא״",
      "יותר מהר, יותר החלפות",
      "שני תנאים בשלט אחד",
      "הכול ביחד, במלוא המהירות",
    ],
    tips: ["אמרו את השלט בלב לפני כל מפלצת", "כשהשלט מתחלף, עצרו לרגע", "חפשו רק את הפרט שבשלט"],
    aid: "קצב רגוע יותר, ודוגמה ליד השלט",
    both: [
      ["כלל חדש? עוצרים לרגע", "אמרו את השלט בלב", "משימה חדשה? מה המטרה עכשיו?"],
      ["מחפשים רק מה שחשוב", "רק הפרט שבשלט", "החליטו מה מחפשים, ואז פתחו מיילים"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#24106b",
        '<path d="M120 0h60l80 190H40z" fill="#4a2bb0"/><ellipse cx="150" cy="178" rx="112" ry="20" fill="#ffe9a3"/>',
        S.who({ c: 1, s: 2, e: 3, m: 0 }, -18, 84, 92),
        S.who({ c: 3, s: 1, e: 1, m: 2 }, 226, 76, 96),
        S.who({ c: 4, s: 0, e: 2, m: 1, h: 1, t: 1, o: 1 }, 92, 26, 122),
        '<path d="M12 14h64v26H12zM224 14h64v26h-64z" fill="none" stroke="#ff7ad1" stroke-width="5" stroke-linejoin="round"/>',
        S.line("M24 27h38M46 19l16 8-16 8", "#ffd84d", 5),
        S.line("M276 27h-38M254 19l-16 8 16 8", "#ff9c8f", 5),
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#24106b",
            S.box(75, 12, 150, 46, "#170a42", 'stroke="#ff7ad1" stroke-width="4"'),
            S.say("עם קרניים", 150, 43, 22, "#ffd84d"),
            S.who({ c: 1, s: 0, e: 2, m: 0, h: 1 }, 110, 66, 86),
          ),
          "קוראים את השלט: מי נכנס הערב?",
        ],
        [
          S.stage(
            "#24106b",
            `<g class="go1" style="--x:80px">${S.who({ c: 1, s: 0, e: 2, m: 0, h: 1 }, 78, 40, 92)}</g>`,
            S.box(208, 146, 80, 32, "#6fe08a"),
            S.say("להכניס", 248, 168),
            S.hand(140, 120, "right"),
          ),
          "מתאים לשלט? מחליקים ימינה, או לוחצים ״להכניס״",
        ],
        [
          S.stage(
            "#24106b",
            `<g class="go1" style="--x:-80px">${S.who({ c: 3, s: 2, e: 1, m: 1 }, 130, 40, 92)}</g>`,
            S.box(12, 146, 80, 32, "#ff9c8f"),
            S.say("לא היום", 52, 168),
            S.hand(150, 120, "left"),
          ),
          "לא מתאים? שמאלה. וכשהשלט מתחלף, עוברים מיד לכלל החדש",
        ],
      ];
    },
    goals: [12, 14, 16, 18, 18, 22],
    test: 14,
    css: `
.club{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px}
.sign{background:var(--s1);border:3px solid var(--ac);border-radius:20px;text-align:center;padding:7px 12px;line-height:1.15}.sign span{font-size:15px}.sign b{display:block;font-size:24px;font-weight:900;color:var(--ac)}.sign.sw{animation:sg .5s}@keyframes sg{40%{transform:scale(1.07);background:var(--s2)}}
.door{position:relative;border-radius:24px;background:var(--s1);border:1px solid var(--line);overflow:hidden}.door::before{content:"";position:absolute;inset:0;background:var(--s2);clip-path:polygon(42% 0,58% 0,92% 100%,8% 100%)}.door::after{content:"";position:absolute;left:8%;right:8%;bottom:-9%;height:28%;border-radius:50%;background:rgba(108,199,255,.2)}
#guest{position:absolute;inset:6% 0 7%;z-index:2;cursor:grab;touch-action:none}#guest svg{height:100%;width:100%}#guest.in{animation:gi .2s ease-out}@keyframes gi{from{transform:translateY(40%) scale(.5)}}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.two button{min-height:66px;border-radius:20px;border:1px solid var(--line);font-weight:900;font-size:20px;color:var(--ink);display:flex;gap:8px;align-items:center;justify-content:center;box-shadow:0 5px 0 #0005}.two button:active{transform:translateY(4px);box-shadow:none}
.sign{position:relative}#ex1{position:absolute;inset-inline-start:8px;top:50%;translate:0 -50%}#ex1 svg{width:44px;height:50px}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { i: 0, ms: [], sw: 0, swOk: 0 });
      $("game").innerHTML =
        `<div class="club"><div class="sign" id="sign"><span>היום נכנסים רק</span><b id="sT"></b><div id="ex1"></div></div><div class="door"><div class="tm"><i id="tm"></i></div><div id="guest"></div></div><div class="two"><button id="yes" style="background:#7CCF98">להכניס<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M13 5l7 7-7 7"/></svg></button><button id="no" style="background:#F0A196"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4M11 5l-7 7 7 7"/></svg>לא היום</button></div></div>`;
      const every = () => [7, 5, 5, 4, 4, 3][K()],
        el = $("guest");
      D.rule = mkRule(K());
      $("sT").textContent = D.rule.t;
      D.since = 0;
      const deal = () => {
        if (D.since >= every()) {
          D.old = D.rule;
          D.rule = mkRule(K(), D.old);
          D.since = 0;
          $("sT").textContent = D.rule.t;
          const s = $("sign");
          s.classList.remove("sw");
          void s.offsetWidth;
          s.classList.add("sw");
          tone(880, 0.1, "square", 0.06);
          tone(660, 0.16, "square", 0.06, 0.11);
          $("live").textContent = "השלט התחלף: " + D.rule.t;
          el.innerHTML = "";
          $("ex1").innerHTML = "";
          D.on = false;
          return at(hlp() * 400 + [1100, 1000, 900, 800, 900, 700][K()], put);
        }
        put();
      };
      const put = () => {
        const want = rnd(2) == 1;
        let m;
        for (let i = 0; i < 300; i++) {
          m = { ...some(), c: rnd(4), t: rnd(2) };
          if (!!D.rule.f(m) == want && (!D.old || D.since > 1 || !!D.old.f(m) != want)) break;
        }
        D.m = m;
        D.after = D.old && D.since < 2;
        if (hlp()) {
          let x;
          do x = { ...some(), c: rnd(4), t: rnd(2) };
          while (!D.rule.f(x));
          if (D.exr != D.rule) {
            D.exr = D.rule;
            $("ex1").innerHTML = mon(x);
          }
        }
        D.since++;
        el.style.transform = "";
        el.style.transition = "none";
        el.innerHTML = mon(m);
        el.classList.remove("in");
        void el.offsetWidth;
        el.classList.add("in");
        D.full = D.left = [5000, 4000, 3600, 3000, 3400, 2600][K()] * slow();
        D.on = true;
      };
      const ans = (v) => {
        if (!D.on || G.busy || paused()) return;
        D.on = false;
        const ok = v === !!D.rule.f(D.m);
        if (D.after) {
          D.sw++;
          if (ok) D.swOk++;
        }
        if (v !== null) {
          el.classList.remove("in");
          el.style.transition = "transform .2s ease-in";
          el.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 25 : -25}deg)`;
        }
        if (ok) {
          D.ms.push(D.full - D.left);
          hit(10, $("sign").nextElementSibling);
        } else miss($("sign").nextElementSibling, v === null ? "נגמר הזמן" : v ? "לא מתאים לשלט" : "דווקא מתאים");
        if (!G.over) at(ok ? 230 : 700, deal);
      };
      G.start = put;
      G.up = (d) => {
        if (!D.on) return;
        D.left -= d;
        $("tm").style.transform = `scaleX(${Math.max(0, D.left / D.full)})`;
        if (D.left <= 0) ans(null);
      };
      $("yes").onclick = () => ans(true);
      $("no").onclick = () => ans(false);
      G.key = ans;
      let x0 = null;
      el.onpointerdown = (e) => {
        x0 = e.clientX;
        el.setPointerCapture(e.pointerId);
        el.style.transition = "none";
        el.classList.remove("in");
      };
      el.onpointermove = (e) => {
        if (x0 !== null && D.on) {
          const x = e.clientX - x0;
          el.style.transform = `translateX(${x}px) rotate(${x / 12}deg)`;
        }
      };
      el.onpointerup = el.onpointercancel = (e) => {
        if (x0 === null) return;
        const x = e.clientX - x0;
        x0 = null;
        if (D.on) {
          if (Math.abs(x) > 55 && e.type == "pointerup") ans(x > 0);
          else {
            el.style.transition = "transform .15s";
            el.style.transform = "";
          }
        }
      };
      G.stat = () => (D.sw ? `אחרי החלפת שלט: ${D.swOk} מתוך ${D.sw} נכון` : `זמן תגובה: ${avg(D.ms)} שניות`);
    },
  });
})();
