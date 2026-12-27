/* odd one out */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;

  MB.game({
    id: "odd",
    cat: "detail",
    n: "המתחזה",
    sh: "מוצאים את המפלצת השונה.",
    how: "כולם נראים אותו דבר, חוץ מאחד. מצאו אותו לפני שנגמר הזמן.",
    m: { c: 3, s: 2, e: 3, m: 1 },
    tw: [
      "אחד מהם לא כמו כולם",
      "יותר מפלצות, אותו מתחזה",
      "בודקים קרניים ופה",
      "גם כתמים ועיניים שמביטות הצידה",
      "ההבדלים קטנים מאוד",
      "25 מפלצות. עיני נץ בלבד",
    ],
    tips: ["סרקו שורה אחרי שורה, בלי לקפוץ", "בחרו פרט אחד ובדקו אותו אצל כולן", "קודם עיניים, אחר כך פה"],
    aid: "יותר זמן, וחלק מהמפלצות ייעלמו",
    both: [
      ["בודקים לפי הסדר", "שורה אחרי שורה", "קודם מספרים, אחר כך מילים"],
      ["פרט אחד בכל פעם", "קודם עיניים, אחר כך פה", "קודם שמות, אחר כך תאריכים"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#00594e",
        ...[0, 1, 2, 3, 4, 5, 6, 7].map(
          (i) =>
            S.box(5 + (i % 4) * 74, 5 + ((i / 4) | 0) * 93, 68, 87, i == 6 ? "#ffc928" : "#e9fff8") +
            S.who({ c: 3, s: 2, e: 3, m: i == 6 ? 3 : 1 }, 8 + (i % 4) * 74, 10 + ((i / 4) | 0) * 93, 62),
        ),
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#00594e",
            ...[0, 1, 2, 3, 4, 5].map(
              (i) =>
                S.box(48 + (i % 3) * 70, 14 + ((i / 3) | 0) * 84, 64, 78, "#e9fff8") +
                S.who({ c: 3, s: 2, e: 3, m: i == 4 ? 3 : 1 }, 53 + (i % 3) * 70, 18 + ((i / 3) | 0) * 84, 54),
            ),
          ),
          "כולן זהות, חוץ מאחת. מי המתחזה?",
        ],
        [
          S.stage(
            "#00594e",
            ...[0, 1, 2, 3, 4, 5].map(
              (i) =>
                S.box(48 + (i % 3) * 70, 14 + ((i / 3) | 0) * 84, 64, 78, i == 4 ? "#ffc928" : "#e9fff8") +
                S.who({ c: 3, s: 2, e: 3, m: i == 4 ? 3 : 1 }, 53 + (i % 3) * 70, 18 + ((i / 3) | 0) * 84, 54),
            ),
            S.hand(158, 140),
          ),
          "מצאתם את ההבדל? לוחצים עליה",
        ],
        [
          S.stage(
            "#00594e",
            S.box(30, 26, 240, 18, "#0006"),
            S.box(110, 26, 160, 18, "#ffd84d"),
            S.who({ c: 3, s: 2, e: 3, m: 1 }, 50, 66, 84),
            S.who({ c: 3, s: 2, e: 3, m: 3 }, 166, 66, 84),
          ),
          "הפס הצהוב הוא הזמן. עדיף לבדוק בסדר מאשר לנחש",
        ],
      ];
    },
    goals: [6, 7, 8, 8, 9, 10],
    test: 8,
    css: `
.odd{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:10px}.odd .tm{position:static;height:12px}
.grid{display:grid;gap:7px;align-content:center;justify-content:center}.grid button{background:var(--s2);border:1px solid var(--line);border-radius:16px;display:grid;place-items:center;overflow:hidden}.grid svg{width:92%;height:92%}.grid .yes{background:var(--ac);animation:pop .25s}.grid .no{background:#F0A196}
.grid .out{opacity:.18}.grid button:active{transform:scale(.92)}.grid .nah{animation:sh .25s}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { ms: [] });
      $("game").innerHTML =
        '<div class="odd"><div class="tm"><i id="tm"></i></div><div class="grid" id="gr"></div></div>';
      const deal = () => {
        const k = K(),
          n = [4, 9, 12, 16, 20, 25][k],
          w = [2, 3, 3, 4, 4, 5][k],
          kind = pick(
            [
              ["c", "e", "t"],
              ["c", "e", "h", "m"],
              ["h", "m", "m"],
              ["m", "p", "l"],
              ["p", "l", "o"],
              ["l", "o", "p"],
            ][k],
          );
        const a = { ...some(), t: 0 };
        if (kind == "o") a.m = 1;
        const b = { ...a };
        if (kind == "c") b.c = (a.c + 1 + rnd(5)) % 6;
        else if (kind == "e") b.e = (a.e % 3) + 1;
        else if (kind == "m") b.m = (a.m + 1 + rnd(3)) % 4;
        else if (kind == "l") {
          a.l = pick([-1, 1]);
          b.l = -a.l;
        } else b[kind] = a[kind] ? 0 : 1;
        D.at = rnd(n);
        const gr = $("gr"),
          r = gr.getBoundingClientRect(),
          rows = Math.ceil(n / w),
          z = Math.floor(Math.min((r.width - (w - 1) * 7) / w, (r.height - (rows - 1) * 7) / rows, 170));
        gr.style.gridTemplateColumns = `repeat(${w},${z}px)`;
        gr.style.gridAutoRows = z + "px";
        gr.innerHTML = Array.from(
          { length: n },
          (_, i) => `<button data-i="${i}" aria-label="מפלצת ${i + 1}">${mon(i == D.at ? b : a)}</button>`,
        ).join("");
        D.full = D.left = [9000, 9000, 9000, 10000, 12000, 12000][k] * slow();
        D.on = true;
        D.hint = 0;
      };
      const next = (ok) => {
        D.on = false;
        $("gr").children[D.at].classList.add("yes");
        if (!G.over) ok ? at(280, deal) : rest(1200, deal);
      };
      const near = (e) => {
        const b = e.target.closest("button");
        if (b) return b;
        let m = null,
          md = 26;
        for (const x of $("gr").children) {
          const q = x.getBoundingClientRect(),
            d = Math.hypot(
              Math.max(q.left - e.clientX, 0, e.clientX - q.right),
              Math.max(q.top - e.clientY, 0, e.clientY - q.bottom),
            );
          if (d < md) {
            md = d;
            m = x;
          }
        }
        return m;
      };
      press($("gr"), (e) => {
        if (G.busy || paused()) return;
        if (!D.on) return G.adv?.();
        const b = near(e);
        if (!b) return;
        if (+b.dataset.i == D.at) {
          D.ms.push(D.full - D.left);
          hit(10 + Math.ceil((D.left / D.full) * 10), b);
          next(true);
        } else if (!b.classList.contains("no")) {
          b.classList.add("no");
          miss(b, "זה לא המתחזה");
          if (G.over) next();
        } else again(b, "nah");
      });
      G.start = deal;
      G.up = (d) => {
        if (!D.on) return;
        D.left -= d;
        $("tm").style.transform = `scaleX(${Math.max(0, D.left / D.full)})`;
        if (hlp() && !D.hint && D.left / D.full < 0.45 + hlp() * 0.12) {
          D.hint = 1;
          const w = shuf([...$("gr").children].filter((_, i) => i != D.at));
          w.slice(0, Math.ceil(w.length / 2)).forEach((b) => b.classList.add("out"));
        }
        if (D.left <= 0) {
          miss($("gr").children[D.at], "הנה המתחזה");
          next(false);
        }
      };
      G.stat = () => `זמן ממוצע למציאת מתחזה: ${avg(D.ms)} שניות`;
    },
  });
})();
