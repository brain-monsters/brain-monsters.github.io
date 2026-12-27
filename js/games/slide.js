/* slide home: on ice you only stop when something stops you. plan every move first, then watch it run */
(() => {
  const { rnd, pick, mon } = MB.art,
    V = [
      [-1, 0],
      [0, -1],
      [0, 1],
      [1, 0],
    ],
    NM = ["שמאלה", "למעלה", "למטה", "ימינה"],
    ROT = [180, -90, 90, 0];
  const ME = { c: 1, s: 0, e: 2, m: 0, h: 1 },
    SIZE = [
      [5, 5],
      [5, 6],
      [6, 6],
      [6, 6],
      [6, 7],
      [7, 7],
    ],
    LEN = [
      [2, 2],
      [3, 3],
      [4, 4],
      [4, 5],
      [5, 6],
      [6, 8],
    ];
  const ARR = (d, s = 24) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#1d1238" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${ROT[d]}deg)"><path d="M4 12h15M12 5l7 7-7 7"/></svg>`;
  const ROCK =
    '<svg viewBox="0 0 40 40"><path d="M5 33L9 15 19 6l12 6 5 21z" fill="#3e5a86"/><path d="M9 15l10-9 12 6-9 8z" fill="#7f9cc9"/><path d="M22 20l9-8 5 21H25z" fill="#2c4268"/></svg>';
  const HOME =
    '<svg viewBox="0 0 40 40"><path d="M8 19h24v16H8z" fill="#ffc928" stroke="#1d1238" stroke-width="2.5"/><path d="M4 21L20 6l16 15z" fill="#e8452c" stroke="#1d1238" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 35v-9a4 4 0 0 1 8 0v9z" fill="#1d1238"/></svg>';
  const KEY =
    '<svg viewBox="0 0 40 40"><circle cx="13" cy="20" r="8" fill="#ffc928" stroke="#1d1238" stroke-width="3"/><path d="M21 20h14M30 20v7M35 20v5" stroke="#1d1238" stroke-width="7" stroke-linecap="round"/><path d="M21 20h14M30 20v7M35 20v5" stroke="#ffc928" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="20" r="2.5" fill="#1d1238"/></svg>';
  MB.game({
    id: "slide",
    cat: "plan",
    n: "מחליקים הביתה",
    sh: "מתכננים מסלול שלם על הקרח.",
    how: "על הקרח מחליקים עד שנתקעים בסלע או בקיר. דמיינו את כל הדרך, סדרו את החצים, ורק אז לחצו ״יאללה״.",
    m: ME,
    tw: [
      "שני צעדים עד הבית",
      "שלושה צעדים, ומגרש גדול יותר",
      "ארבעה צעדים",
      "קודם לוקחים את המפתח, ואז הביתה",
      "מגרש גדול, מפתח ודרך ארוכה",
      "המסלולים הכי ארוכים",
    ],
    tips: [
      "התחילו מהבית ולכו אחורה: מאיפה אפשר להגיע אליו?",
      "עקבו עם האצבע עד הסלע שעוצר אתכם",
      "חפשו קודם סלע שליד הבית או ליד המפתח",
      "נתקעתם? שנו רק את הצעד האחרון בתוכנית",
    ],
    aid: "רואים מראש לאן יובילו הצעדים הראשונים, ויש צעד נוסף",
    both: [
      ["מתחילים מהסוף", "איך מגיעים לבית? ומשם אחורה", "קבעו יעד, ותכננו אחורה"],
      ["מתקנים, לא מתחילים מאפס", "שנו רק את הצעד שנתקע", "מה בדיוק נתקע? תקנו רק את זה"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#e3f5ff",
        S.line("M60 0v190M120 0v190M180 0v190M240 0v190M0 63h300M0 126h300", "#b9e2f7", 4, 'stroke-linecap="butt"'),
        S.put(ROCK, 186, -4, 64),
        S.put(ROCK, 72, 128, 62),
        S.line("M120 78h92v64", "#1d1238", 7, 'stroke-dasharray="1 14"'),
        S.put(HOME, 158, 108, 78),
        S.who(ME, 62, 8, 96),
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return (() => {
        const g =
            S.box(30, 24, 240, 96, "#e3f5ff") +
            S.line("M78 24v96M126 24v96M174 24v96M222 24v96M30 72h240", "#a9daf5", 3, 'stroke-linecap="butt"'),
          rk = (x, y) => S.put(ROCK, x, y, 42);
        return [
          [
            S.stage(
              "#4f6410",
              g,
              rk(225, 27),
              `<g class="go1" style="--x:144px">${S.who(ME, 34, 24, 38)}</g>`,
              S.say("מחליקים עד שמשהו עוצר", 150, 158, 18, "#fff"),
            ),
            "על הקרח לא עוצרים באמצע, רק בסלע או בקיר",
          ],
          [
            S.stage(
              "#4f6410",
              g,
              rk(225, 27),
              S.put(HOME, 177, 75, 42),
              S.who(ME, 34, 24, 38),
              S.box(100, 134, 42, 42, "#fff"),
              S.line("M110 155h22M124 146l9 9-9 9", undefined, 5),
              S.box(150, 134, 42, 42, "#fff"),
              S.line("M171 144v22M162 158l9 9 9-9", undefined, 5),
              S.hand(184, 156),
            ),
            "מסדרים מראש את כל החצים, לפי הסדר",
          ],
          [
            S.stage(
              "#4f6410",
              g,
              rk(225, 27),
              S.put(HOME, 177, 75, 42),
              S.line("M54 48h144v40", undefined, 5, 'stroke-dasharray="1 11"'),
              S.who(ME, 34, 24, 38),
              S.box(90, 132, 120, 44, "#ffc928"),
              S.say("יאללה", 150, 161, 22),
              S.hand(188, 154),
            ),
            "לוחצים ״יאללה״ ורואים אם התוכנית עבדה",
          ],
        ];
      })();
    },
    goals: [4, 5, 5, 5, 5, 6],
    css: `
.sl{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:9px;text-align:center}.sl h2{font-size:18px;font-weight:900;min-height:26px;line-height:1.25}
.wr{display:grid;place-items:center;min-height:0;touch-action:none}.ice{position:relative;direction:ltr;background:#8ccdf2;border:1px solid var(--line);border-radius:18px;box-shadow:0 6px 0 #0004;overflow:hidden}
.ice>div{position:absolute;left:0;top:0}.ice .t{border-radius:9px;background:#e3f5ff}.ice .t.b{background:#d0ecfd}.ice svg{width:100%;height:100%}.ice .x{padding:3px}.ice .me{z-index:3;transition:transform .23s cubic-bezier(.35,0,.6,1);padding:1px}.ice .key.got{opacity:0;transition:opacity .2s}
.ice .ln{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:visible}
.pl{display:grid;grid-template-columns:1fr 52px;gap:8px}.sq{display:flex;gap:5px;justify-content:center;align-items:center;background:rgba(255,255,255,.08);border-radius:16px;padding:5px;min-height:50px}.sq i{flex:0 1 38px;height:38px;border-radius:11px;border:2px dashed #ffffff80;display:grid;place-items:center}.sq i svg{width:70%;height:70%}.sq .f{background:#E8EBF3;border:0}.sq .on{background:var(--ac)}
.pl button,.ar button{border-radius:16px;background:var(--s1);color:var(--on);border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 5px 0 #0005;font-weight:900}.pl button:active,.ar button:active{transform:translateY(4px);box-shadow:none}.sl button:disabled{opacity:.45;cursor:default}
.ar{display:grid;direction:ltr;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.6fr);gap:7px}.ar button{height:58px}.ar .go{background:var(--ac);color:var(--ink);font-size:19px}`,
    start(G) {
      const { $, at, rest, press, hit, miss, K, hlp, paused, tone } = G.kit,
        D = (G.d = { first: 0, all: 0 });
      $("game").innerHTML =
        `<div class="sl"><h2 id="h"></h2><div class="wr" id="wr"><div class="ice" id="ice"></div></div><div class="pl"><div class="sq" id="sq" aria-live="polite"></div><button id="del" aria-label="מחיקת הצעד האחרון"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l6 7-6 7H3V5zM7 9.5l5 5M12 9.5l-5 5"/></svg></button></div><div class="ar" id="ar">${[0, 1, 2, 3].map((d) => `<button data-d="${d}" aria-label="${NM[d]}">${ARR(d)}</button>`).join("")}<button class="go" id="run">יאללה</button></div></div>`;
      let W, H, Z;
      /* one slide: where it ends, and whether the key and the house were reached on the way */
      const slide = (p, k, d) => {
        let x = p % W,
          y = (p / W) | 0,
          home = false;
        for (;;) {
          const u = x + V[d][0],
            v = y + V[d][1];
          if (u < 0 || v < 0 || u >= W || v >= H || D.rock.has(v * W + u)) break;
          x = u;
          y = v;
          const q = y * W + x;
          if (q == D.key) k = 1;
          if (q == D.home && k) {
            home = true;
            break;
          }
        }
        return { p: y * W + x, k, home };
      };
      const solve = () => {
        const s = [{ p: D.at, k: D.key < 0 ? 1 : 0, w: [] }],
          seen = new Set([D.at * 2 + s[0].k]);
        for (const c of s)
          for (let d = 0; d < 4; d++) {
            const n = slide(c.p, c.k, d),
              w = [...c.w, d];
            if (n.home) return w;
            const id = n.p * 2 + n.k;
            if (!seen.has(id)) {
              seen.add(id);
              s.push({ p: n.p, k: n.k, w });
            }
          }
        return null;
      };
      const make = (k) => {
        [W, H] = SIZE[k];
        const [lo, hi] = LEN[k],
          N = W * H;
        let best = null;
        for (let t = 0; t < 900; t++) {
          D.rock = new Set();
          const n = Math.round(N * (0.12 + Math.random() * 0.12));
          while (D.rock.size < n) D.rock.add(rnd(N));
          const free = () => {
            let q;
            do q = rnd(N);
            while (D.rock.has(q));
            return q;
          };
          D.at = free();
          do D.home = free();
          while (D.home == D.at);
          D.key = -1;
          if (k > 2)
            do D.key = free();
            while (D.key == D.at || D.key == D.home);
          const w = solve();
          if (!w) continue;
          const off = w.length < lo ? lo - w.length : w.length > hi ? w.length - hi : 0;
          if (!best || off < best.off) best = { off, w, r: D.rock, a: D.at, h: D.home, k: D.key };
          if (!off) break;
        }
        D.rock = best.r;
        D.at = best.a;
        D.home = best.h;
        D.key = best.k;
        D.sol = best.w;
      };
      const pos = (p, z) =>
        `transform:translate(${(p % W) * Z}px,${((p / W) | 0) * Z}px);width:${z ?? Z}px;height:${z ?? Z}px`;
      const mid = (p) => `${((p % W) + 0.5) * Z},${(((p / W) | 0) + 0.5) * Z}`;
      const put = (p) => {
        $("me").style.transform = `translate(${(p % W) * Z}px,${((p / W) | 0) * Z}px)`;
      };
      const line = (pts, c) => {
        $("ln").innerHTML =
          pts.length > 1
            ? `<polyline points="${pts.map(mid).join(" ")}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 11"/>`
            : "";
      };
      const deal = () => {
        make(K());
        D.st = "plan";
        D.seq = [];
        D.try = 0;
        D.max = D.sol.length + (K() < 2 ? 1 : 0) + (hlp() ? 1 : 0);
        D.all++;
        const r = $("wr").getBoundingClientRect();
        Z = Math.floor(Math.min(r.width / W, (r.height - 7) / H, 66));
        const I = $("ice");
        I.style.width = W * Z + "px";
        I.style.height = H * Z + "px";
        I.innerHTML =
          Array.from(
            { length: W * H },
            (_, i) =>
              `<div class="t ${((i % W) + ((i / W) | 0)) % 2 ? "b" : ""}" style="transform:translate(${(i % W) * Z + 1}px,${((i / W) | 0) * Z + 1}px);width:${Z - 2}px;height:${Z - 2}px"></div>`,
          ).join("") +
          [...D.rock].map((i) => `<div class="x" style="${pos(i)}">${ROCK}</div>`).join("") +
          `<div class="x" style="${pos(D.home)}">${HOME}</div>` +
          (D.key < 0 ? "" : `<div class="x key" id="key" style="${pos(D.key)}">${KEY}</div>`) +
          `<svg class="ln" id="ln"></svg><div class="me" id="me" style="${pos(D.at)}">${mon(ME)}</div>`;
        $("h").textContent = D.key < 0 ? "תכננו את הדרך הביתה" : "קודם המפתח, ואז הביתה";
        draw();
      };
      /* a tip may appear mid-round and take some height */
      const fit = () => {
        const h = $("wr").clientHeight;
        $("ice").style.transform = `scale(${Math.min(1, (h - 6) / (H * Z))})`;
      };
      const draw = (now) => {
        fit();
        $("sq").innerHTML = Array.from(
          { length: D.max },
          (_, i) =>
            `<i class="${D.seq[i] != null ? "f" : ""} ${now == i ? "on" : ""}">${D.seq[i] != null ? ARR(D.seq[i]) : ""}</i>`,
        ).join("");
        const ed = D.st == "plan";
        $("del").disabled = !ed || !D.seq.length;
        $("run").disabled = !ed || !D.seq.length;
        for (const b of $("ar").querySelectorAll("[data-d]")) b.disabled = !ed || D.seq.length >= D.max;
        if (ed && hlp()) {
          const pts = [D.at];
          let s = { p: D.at, k: D.key < 0 ? 1 : 0 };
          for (const d of D.seq.slice(0, hlp() + 1)) {
            if (s.home) break;
            s = slide(s.p, s.k, d);
            pts.push(s.p);
          }
          line(pts, "#1169bd");
        }
      };
      const add = (d) => {
        if (D.st != "plan" || G.busy || paused() || D.seq.length >= D.max) return;
        D.seq.push(d);
        tone(480 + D.seq.length * 50, 0.08, "sine", 0.12);
        draw();
      };
      press($("ar"), (e) => {
        const b = e.target.closest("button");
        if (!b || b.disabled) return;
        b.id == "run" ? go() : add(+b.dataset.d);
      });
      press($("del"), () => {
        if (D.st == "plan" && !G.busy && !paused() && D.seq.length) {
          D.seq.pop();
          if (!hlp()) line([], "");
          draw();
        }
      });
      let s0 = null;
      const wr = $("wr");
      wr.onpointerdown = (e) => {
        s0 = [e.clientX, e.clientY];
        if (D.st == "done") G.adv?.();
      };
      wr.onpointerup = (e) => {
        if (!s0) return;
        const x = e.clientX - s0[0],
          y = e.clientY - s0[1];
        s0 = null;
        if (Math.max(Math.abs(x), Math.abs(y)) < 26) return;
        add(Math.abs(x) > Math.abs(y) ? (x < 0 ? 0 : 3) : y < 0 ? 1 : 2);
      };
      wr.onpointercancel = () => {
        s0 = null;
      };
      const go = () => {
        if (D.st != "plan" || G.busy || paused() || !D.seq.length) return;
        D.st = "run";
        D.try++;
        $("h").textContent = "מחליקים...";
        const pts = [D.at];
        let s = { p: D.at, k: D.key < 0 ? 1 : 0 },
          i = 0;
        line([], "");
        const one = () => {
          if (i >= D.seq.length) return fail();
          draw(i);
          const was = s.p,
            had = s.k;
          s = slide(s.p, s.k, D.seq[i++]);
          pts.push(s.p);
          line(pts, "#1d1238");
          put(s.p);
          tone(s.p == was ? 170 : 360 + i * 45, 0.14, "sine", 0.14);
          if (s.k && !had && $("key")) {
            $("key").classList.add("got");
            tone(988, 0.16, "triangle", 0.12, 0.1);
          }
          at(330, s.home ? win : one);
        };
        const win = () => {
          D.st = "done";
          if (D.try == 1) D.first++;
          $("h").textContent = D.try == 1 ? "בניסיון הראשון!" : "הגענו הביתה!";
          hit(D.try == 1 ? 20 : 10, $("me"));
          if (!G.over) rest(1300, deal);
        };
        const fail = () => {
          D.st = "done";
          const near = D.key >= 0 && !s.k;
          miss($("me"), near ? "עוד בלי המפתח" : "עוד לא בבית");
          if (G.over) return;
          $("h").textContent = D.try > 1 ? `רמז: הצעד הראשון הוא ${NM[D.sol[0]]}` : "כאן עצרנו. תקנו את התוכנית";
          fit();
          rest(1500, () => {
            D.st = "plan";
            put(D.at);
            $("key")?.classList.remove("got");
            draw();
          });
        };
        one();
      };
      G.start = deal;
      G.stat = () => `תוכניות שהצליחו מיד: ${D.first} מתוך ${D.all}`;
    },
  });
})();
