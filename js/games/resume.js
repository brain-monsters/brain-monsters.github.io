/* where were we: work through an order, get cut off by a phone call, come back to the exact step */
(() => {
  const { rnd, pick, shuf, mon, SYM } = MB.art,
    CO = ["#ffc928", "#ff8ad0", "#7fe39a", "#8fc7ff", "#ffab6b"],
    NM = ["משולש", "עיגול", "ריבוע", "כוכב", "פלוס"];
  MB.game({
    id: "resume",
    cat: "multi",
    n: "איפה היינו?",
    sh: "חוזרים לנקודה המדויקת אחרי הפרעה.",
    how: "מאכילים את המפלצת לפי הסדר. הטלפון יצלצל באמצע! אחרי השיחה, ממשיכים בדיוק מהמקום שבו עצרתם.",
    m: { c: 1, s: 1, e: 2, m: 2, t: 1 },
    tw: [
      "הזמנה קצרה ושיחה אחת",
      "הזמנה ארוכה יותר",
      "שתי שיחות בכל הזמנה",
      "הזמנה ארוכה, וסימנייה אחת בלבד",
      "שתי הזמנות במקביל",
      "שתי הזמנות ארוכות ושיחות ארוכות",
    ],
    tips: ["לפני שעונים, אמרו בקול מה הצעד הבא", "זכרו מספר: ״סיימתי ארבעה״", "שמרו את הסימנייה לשיחה הארוכה"],
    aid: "סימניות בלי הגבלה, והזמנות קצרות יותר",
    both: [
      ["משאירים סימנייה", "לפני שעונים לשיחה", "מילה אחת: מה הצעד הבא"],
      ["זוכרים מספר, לא הכול", "״סיימתי ארבעה״", "סמנו ✓ ליד כל שלב"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#0b4a88",
        S.box(14, 14, 272, 54, "#1169bd"),
        ...[0, 1, 2, 3].map((s, i) => S.sym(s, 234 - i * 64, 23, 36, i == 2 ? "#fff" : CO[s])),
        '<rect x="98" y="16" width="52" height="50" rx="14" fill="none" stroke="#ffc928" stroke-width="6"/>',
        S.who({ c: 4, s: 3, e: 3, m: 2 }, 6, 76, 100),
        `<g class="blink"><path d="M170 76l-14-10M160 104h-18M170 160l-12 12M282 76l12-10M286 104h12" stroke="#ffc928" stroke-width="6" stroke-linecap="round"/></g>`,
        '<rect x="182" y="74" width="88" height="122" rx="15" fill="#1d1238" stroke="#fff" stroke-width="5"/><circle cx="226" cy="122" r="27" fill="#6fe08a"/><path d="M214 112c0 12 10 22 22 22l3-8-8-4-4 3c-3-2-5-4-6-6l3-4-4-8z" fill="#1d1238"/>',
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#0b4a88",
            S.box(24, 20, 252, 44, "#1169bd"),
            ...[0, 1, 2, 0, 3].map((s, i) => S.sym(s, 236 - i * 46, 28, 28, CO[s])),
            S.who({ c: 4, s: 3, e: 3, m: 2 }, 40, 76, 84),
            S.box(176, 96, 70, 66, "#ffc928"),
            S.sym(0, 193, 111, 36, "#1d1238"),
            S.hand(214, 140),
          ),
          "מאכילים לפי הסדר, מימין לשמאל",
        ],
        [
          S.stage(
            "#1d1238",
            `<g class="blink">${S.say("הטלפון מצלצל!", 150, 48, 25, "#ffc928")}</g>`,
            S.box(24, 78, 120, 62, "#6fe08a"),
            S.say("לענות", 84, 116, 20),
            S.box(156, 78, 120, 62, "#fff"),
            S.say("סימנייה", 216, 116, 20),
            S.hand(228, 124),
          ),
          "באמצע תגיע שיחה. זכרו איפה עצרתם, או הניחו סימנייה",
        ],
        [
          S.stage(
            "#0b4a88",
            S.say("איפה היינו?", 150, 42, 25, "#fff"),
            S.box(24, 66, 252, 50, "#1169bd"),
            S.box(136, 70, 42, 42, "#fff", 'stroke="#ffc928" stroke-width="4"'),
            ...[0, 1, 2, 0, 3].map((s, i) => S.sym(s, 236 - i * 46, 77, 28, CO[s])),
            S.say("ממשיכים בדיוק מכאן", 150, 152, 19, "#ffc928"),
          ),
          "אחרי השיחה ממשיכים בדיוק מהצעד הבא",
        ],
      ];
    },
    goals: [3, 3, 3, 3, 4, 4],
    css: `
.rsm{height:100%;display:grid;grid-template-rows:auto auto minmax(60px,1fr) auto;gap:9px;text-align:center}.rsm h2{font-size:19px;font-weight:900;min-height:30px;line-height:1.2}
.ord{display:grid;gap:7px}.ord>div{background:var(--s1);border-radius:16px;padding:8px;display:flex;flex-wrap:wrap;gap:5px;justify-content:center;border:3px solid transparent}.ord .act{border-color:var(--ac)}.ord .off{opacity:.4}
.ord i{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:#ffffff1f}.ord i svg{width:21px;height:21px}.ord .here{background:#fff;outline:3px solid var(--ac)}
.eat{display:grid;place-items:center;min-height:0}.eat svg{height:100%;max-height:200px}.eat.am svg{animation:sing .22s}
.kn{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}.kn button{height:70px;border-radius:18px;border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 5px 0 #0005}.kn button:active{transform:translateY(4px);box-shadow:none}.kn svg{width:34px;height:34px}
.rg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rg button{min-height:70px;border-radius:18px;font-weight:900;font-size:18px;line-height:1.15;background:var(--s1);color:var(--on);border:1px solid var(--line);box-shadow:0 5px 0 #0005}.rg .an{background:#7CCF98;color:var(--ink)}.rg button:disabled{opacity:.45}
.call{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:10px;text-align:center;background:var(--s1);border:1px solid var(--line);border-radius:26px;padding:16px}.call h2{font-size:21px;font-weight:900;line-height:1.2}.call small{display:block;font-size:15px;font-weight:500}
.cg{display:grid;gap:9px;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,130px);align-content:center}.cg button{background:#E8EBF3;border:1px solid var(--line);border-radius:18px;display:grid;place-items:center;overflow:hidden;font-size:28px;font-weight:900;color:var(--ink);padding:3px}.cg button svg,.cg div svg{width:100%;height:100%}.cg .yes{background:#a5ebbd}.cg .nah{animation:sh .25s;background:#ffab9c}.cg .pic{grid-column:1/-1;display:flex;justify-content:center;gap:6px;min-height:0}`,
    start(G) {
      const { $, at, rest, press, again, hit, miss, K, hlp, paused, tone } = G.kit,
        D = (G.d = { rs: 0, rt: 0, back: false });
      const ic = (s, c) => `<svg viewBox="0 0 24 24" fill="${c || CO[s]}">${SYM[s]}</svg>`;
      const make = () => {
        const k = K(),
          n = Math.max(4, [5, 7, 8, 10, 8, 10][k] - (hlp() ? 2 : 0)),
          s = [3, 4, 4, 5, 5, 5][k];
        let q, ok;
        do {
          q = [];
          while (q.length < n) {
            const x = rnd(s);
            if (q.length > 1 && x == q[q.length - 1] && x == q[q.length - 2]) continue;
            q.push(x);
          }
          /* a call only comes where the next step differs from its neighbours, so a lucky guess is not enough */
          ok = [];
          for (let i = 2; i < n; i++) if (q[i] != q[i - 1] && (i + 1 >= n || q[i] != q[i + 1])) ok.push(i);
        } while (ok.length < 2);
        const c = [1, 1, 2, 2, 1, 2][k],
          first = pick(ok.slice(0, Math.ceil(ok.length / 2))),
          cuts = [first];
        if (c > 1) {
          const z = ok.filter((i) => i > first + 1);
          if (z.length) cuts.push(pick(z));
        }
        return { q, cuts, p: 0, bm: -1, mark: -1 };
      };
      const deal = () => {
        const k = K();
        D.o = k > 3 ? [make(), make()] : [make()];
        D.a = 0;
        D.sy = [3, 4, 4, 5, 5, 5][k];
        D.bm = [2, 2, 2, 1, 2, 2][k];
        D.face = pick([
          { c: 1, s: 1, e: 2 },
          { c: 3, s: 0, e: 1 },
          { c: 4, s: 3, e: 3 },
          { c: 2, s: 2, e: 2 },
        ]);
        D.back = false;
        work("לפי הסדר, מימין לשמאל");
      };
      const strip = () =>
        D.o
          .map(
            (o, i) =>
              `<div class="${D.o.length > 1 ? (i == D.a ? "act" : "off") : ""}">${o.q.map((s, j) => `<i class="${i == D.a && o.mark == j ? "here" : ""}">${ic(s)}</i>`).join("")}</div>`,
          )
          .join("");
      const work = (t) => {
        D.st = "work";
        $("game").innerHTML =
          `<div class="rsm"><h2 id="h">${t}</h2><div class="ord" id="ord"></div><div class="eat" id="eat">${mon({ ...D.face, m: 2 })}</div><div class="kn" id="kn">${Array.from({ length: D.sy }, (_, s) => `<button data-s="${s}" aria-label="${NM[s]}" style="background:${CO[s]}">${ic(s, "#1d1238")}</button>`).join("")}</div></div>`;
        $("ord").innerHTML = strip();
        $("live").textContent = t;
        press($("kn"), feed);
      };
      const feed = (e) => {
        const b = e.target.closest("button");
        if (!b || D.st != "work" || G.busy || paused()) return;
        const o = D.o[D.a],
          s = +b.dataset.s;
        if (s != o.q[o.p]) {
          D.back = false;
          o.mark = o.p;
          $("ord").innerHTML = strip();
          $("h").textContent = "אנחנו כאן, במסגרת";
          miss($("eat"), "הצעד הבא מסומן");
          return;
        }
        if (D.back) {
          D.back = false;
          D.rs++;
          $("h").textContent = "בדיוק במקום!";
          hit(15, $("eat"), 0);
        } else {
          tone(500 + s * 70, 0.09, "sine", 0.13);
          if ($("h").textContent != "לפי הסדר, מימין לשמאל") $("h").textContent = "ממשיכים";
        }
        o.p++;
        if (o.mark >= 0) {
          o.mark = -1;
          $("ord").innerHTML = strip();
        }
        again($("eat"), "am");
        if (o.p >= o.q.length) {
          D.st = "wait";
          hit(20, $("eat"));
          if (G.over) return;
          const n = D.o.findIndex((x) => x.p < x.q.length);
          $("h").textContent = "טעים! ההזמנה הושלמה";
          return at(900, () => {
            if (n < 0) deal();
            else swap(n, "עכשיו ההזמנה השנייה");
          });
        }
        if (o.cuts[0] == o.p) {
          o.cuts.shift();
          D.st = "wait";
          at(260, ring);
        }
      };
      const swap = (n, t) => {
        D.a = n;
        const o = D.o[n];
        D.back = o.p > 0;
        if (D.back) {
          D.rt++;
          if (o.bm == o.p) o.mark = o.p;
        }
        o.bm = -1;
        work(D.back ? (o.mark >= 0 ? "הסימנייה מראה איפה היינו" : t) : t);
      };
      const ring = () => {
        D.st = "ring";
        const o = D.o[D.a],
          k = $("kn");
        $("h").textContent = $("live").textContent = "הטלפון מצלצל! זכרו איפה עצרתם";
        tone(988, 0.12, "square", 0.06);
        tone(784, 0.12, "square", 0.06, 0.14);
        tone(988, 0.12, "square", 0.06, 0.28);
        const free = hlp() > 0;
        k.className = "rg";
        k.onpointerdown = k.onclick = null;
        k.innerHTML = `<button id="bk" ${D.bm > 0 || free ? "" : "disabled"}>להניח סימנייה${free ? "" : `<br><small>נשארו ${D.bm}</small>`}</button><button class="an" id="an">לענות</button>`;
        $("bk").onclick = () => {
          if (paused() || o.bm == o.p) return;
          if (!free) D.bm--;
          o.bm = o.p;
          o.mark = o.p;
          $("ord").innerHTML = strip();
          $("bk").disabled = true;
          $("bk").textContent = "הסימנייה הונחה";
          tone(700, 0.1, "sine", 0.12);
        };
        $("an").onclick = () => {
          if (paused() || D.st != "ring") return;
          o.mark = -1;
          D.left = [1, 1, 2, 2, 2, 3][K()];
          call();
        };
      };
      const call = () => {
        D.st = "call";
        const t = rnd(3);
        let h, body, need;
        const rand = () => ({ c: rnd(6), s: rnd(4), e: 1 + rnd(3), m: rnd(3), h: rnd(2), o: 1 });
        if (t == 0) {
          const a = shuf([0, 1, 2, 3, 4, 5]).map((_, i) => ({ ...rand(), t: i ? 0 : 1 }));
          shuf(a);
          h = "מי חוגגת? הקישו על זו עם הכובע";
          need = a.map((m, i) => (m.t ? i : -1)).filter((i) => i >= 0);
          body = a.map((m, i) => `<button data-i="${i}">${mon(m)}</button>`).join("");
        } else if (t == 1) {
          const c = rnd(4),
            n = 2 + rnd(2),
            a = shuf(Array.from({ length: 6 }, (_, i) => ({ ...rand(), c: i < n ? c : (c + 1 + rnd(3)) % 4 })));
          h = "הקישו על כל ה" + ["אדומות", "כחולות", "צהובות", "ירוקות"][c];
          need = a.map((m, i) => (m.c == c ? i : -1)).filter((i) => i >= 0);
          body = a.map((m, i) => `<button data-i="${i}">${mon(m)}</button>`).join("");
        } else {
          const a = [rand(), rand(), rand()],
            n = a.reduce((x, m) => x + m.e, 0),
            op = shuf([n, n + 1, n - 1]);
          h = "כמה עיניים יש כאן ביחד?";
          need = [op.indexOf(n)];
          body =
            `<div class="pic">${a.map((m) => mon(m)).join("")}</div>` +
            op.map((v, i) => `<button data-i="${i}">${v}</button>`).join("");
        }
        D.need = new Set(need);
        $("game").innerHTML =
          `<div class="call"><h2><small>שיחה מהמטבח</small>${h}</h2><div class="cg" id="cg">${body}</div></div>`;
        $("live").textContent = h;
        press($("cg"), (e) => {
          const b = e.target.closest("button");
          if (!b || D.st != "call" || G.busy || paused()) return;
          const i = +b.dataset.i;
          if (!D.need.has(i)) {
            if (!b.classList.contains("yes")) again(b, "nah");
            return;
          }
          b.className = "yes";
          tone(660, 0.09, "sine", 0.12);
          D.need.delete(i);
          if (!D.need.size) {
            D.st = "wait";
            at(300, () => {
              if (--D.left > 0) return call();
              const n = D.o.length > 1 && D.o[1 - D.a].p < D.o[1 - D.a].q.length ? 1 - D.a : D.a;
              swap(n, D.o[n].p ? "איפה היינו?" : "עכשיו ההזמנה השנייה");
            });
          }
        });
      };
      G.start = deal;
      G.stat = () => `חזרתם לנקודה הנכונה: ${D.rs} מתוך ${D.rt}`;
    },
  });
})();
