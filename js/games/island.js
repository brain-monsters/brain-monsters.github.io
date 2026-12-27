/* sinking island: the tile you leave sinks. whoever cannot move loses. from level 3 each side also sinks one tile of choice */
(() => {
  const { rnd, pick, mon } = MB.art;
  const SIZE = [
      [4, 4],
      [4, 5],
      [4, 5],
      [5, 5],
      [5, 6],
      [5, 6],
    ],
    DIR = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ];
  const ME = { c: 5, s: 0, e: 2, m: 0, h: 1 },
    FOE = { c: 0, s: 2, e: 3, m: 1, o: 1, h: 1 };
  MB.game({
    id: "island",
    cat: "plan",
    n: "האי השוקע",
    sh: "משאירים ליריב בלי לאן לזוז.",
    how: "זזים אריח אחד לכל כיוון, והאריח שעזבתם שוקע בים. מי שנשאר בלי לאן לזוז מפסיד. חשבו צעד קדימה.",
    m: { c: 3, s: 0, e: 2, m: 0, h: 1, p: 1 },
    tw: [
      "אי קטן ויריב מפוזר",
      "אי גדול יותר, והיריב מתחיל לחשוב",
      "אחרי כל צעד גם מטביעים אריח שבוחרים",
      "יריב שחושב קדימה",
      "אי גדול ויריב חכם",
      "היריב הכי ערמומי",
    ],
    tips: [
      "לפני שזזים, ספרו כמה יציאות יש מהאריח הבא",
      "הישארו קרוב למרכז. בפינה קל להיתקע",
      "שאלו לאן היריב רוצה להגיע, וחסמו אותו",
      "בדקו איזה אזור גדול יותר, ולכו אליו",
    ],
    aid: "על כל אריח יופיע כמה יציאות יש ממנו, והיריב יטעה יותר",
    both: [
      ["חושבים צעד אחד קדימה", "כמה יציאות יש משם?", "ומה יקרה אחר כך?"],
      ["משאירים אפשרויות פתוחות", "הישארו איפה שיש הרבה אריחים", "תמיד שתהיה תוכנית ב׳"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#1b87c9",
        ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) =>
          i == 4 || i == 5 || i == 9
            ? `<path d="M${22 + (i % 5) * 56} ${120 + (i > 4 ? 56 : 0) - (i > 4 ? 0 : 0)}q10-8 20 0t20 0" fill="none" stroke="#fff8" stroke-width="4" stroke-linecap="round" transform="translate(-6 ${i > 4 ? -26 : -34})"/>`
            : S.box(12 + (i % 5) * 56, 60 + ((i / 5) | 0) * 62, 52, 54, "#c9923a") +
              S.box(12 + (i % 5) * 56, 54 + ((i / 5) | 0) * 62, 52, 54, "#ffe2a0"),
        ),
        S.who(ME, 66, 62, 86),
        S.who(FOE, 152, 0, 84),
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return (() => {
        const t = (x, y, f = "#ffe2a0") =>
            S.box(x, y, 54, 46, f, f == "#ffe2a0" ? 'stroke="#c9923a" stroke-width="3"' : ""),
          g = (gone, can) =>
            [0, 1, 2, 3, 4, 5, 6, 7]
              .map((i) => {
                const x = 38 + (i % 4) * 58,
                  y = 30 + ((i / 4) | 0) * 60;
                return t(x, y, gone.includes(i) ? "#3f9ed6" : can.includes(i) ? "#ffc928" : "#ffe2a0");
              })
              .join("");
        return [
          [
            S.stage("#1b87c9", g([], [0, 1, 2, 4, 6]), S.who(ME, 102, 86, 38), S.who(FOE, 219, 24, 38), S.hand(66, 56)),
            "אתם הכתומה. זזים אריח אחד, לכל כיוון",
          ],
          [
            S.stage(
              "#1b87c9",
              g([5], []),
              S.who(ME, 44, 24, 38),
              S.who(FOE, 219, 24, 38),
              S.line("M108 134q13-10 26 0t26 0", "#fff", 4),
              S.say("שקע!", 123, 118, 16, "#fff"),
            ),
            "האריח שעזבתם שוקע, ואי אפשר לחזור אליו",
          ],
          [
            S.stage(
              "#1b87c9",
              g([1, 2, 5, 6, 7], []),
              S.who(ME, 44, 84, 38),
              S.who(FOE, 219, 24, 38),
              S.say("נתקעה!", 238, 164, 20, "#fff"),
            ),
            "מי שאין לו לאן לזוז מפסיד. נסו לכלוא את היריב",
          ],
        ];
      })();
    },
    goals: [2, 2, 2, 2, 3, 3],
    test: 3,
    up: 1,
    css: `
.isl{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;text-align:center}.isl h2{font-size:19px;font-weight:900;min-height:30px;line-height:1.2}
.sea{background:#1b6fa6;border:1px solid var(--line);border-radius:26px;display:grid;place-content:center;gap:6px;min-height:0;overflow:hidden}
.sea button{border-radius:14px;background:#ffe2a0;box-shadow:0 5px 0 #c9923a;position:relative;display:grid;place-items:center;font-weight:900;font-size:19px;color:#6b4708}
.sea button:disabled{cursor:default}.sea .gone{background:#ffffff1c;box-shadow:none}.sea .now{animation:sink .45s ease-in}@keyframes sink{from{background:#ffe2a0;transform:none}to{background:#ffffff1c;transform:scale(.35) rotate(14deg)}}
.sea .can{background:#ffc928;outline:4px solid #1d1238;outline-offset:-4px}.sea .cut{outline:3px dashed #a8321a;outline-offset:-5px}.sea svg{width:88%;height:88%;pointer-events:none}.sea .step svg{animation:pop .22s}
.vs{display:flex;justify-content:space-between;font-weight:700;font-size:15px}`,
    start(G) {
      const { $, at, rest, press, hit, miss, K, hlp, paused, tone } = G.kit,
        D = (G.d = { good: 0, all: 0, won: 0, n: 0 });
      $("game").innerHTML =
        '<div class="isl"><h2 id="h"></h2><div class="sea" id="sea"></div><div class="vs"><span>אתם: הכתומה</span><span>היריב: האדומה</span></div></div>';
      const say = (t) => {
        $("h").textContent = t;
      };
      let W, H, C, me, foe, cut;
      const nb = (c, p, o) => {
        const r = [],
          x = p % W,
          y = (p / W) | 0;
        for (const [a, b] of DIR) {
          const u = x + a,
            v = y + b,
            q = v * W + u;
          if (u >= 0 && v >= 0 && u < W && v < H && c[q] && q != o) r.push(q);
        }
        return r;
      };
      const area = (c, p, o) => {
        const s = new Set([p]),
          q = [p];
        while (q.length)
          for (const z of nb(c, q.pop(), o))
            if (!s.has(z)) {
              s.add(z);
              q.push(z);
            }
        return s.size - 1;
      };
      const val = (c, a, b) => nb(c, a, b).length - nb(c, b, a).length + 0.35 * (area(c, a, b) - area(c, b, a));
      /* all full turns of the side standing on a: [cells after, new place, tile sunk by choice] */
      const turns = (c, a, b) => {
        const out = [];
        for (const t of nb(c, a, b)) {
          const d = c.slice();
          d[a] = 0;
          if (!cut) {
            out.push([d, t, -1]);
            continue;
          }
          let z = nb(d, b, t);
          if (!z.length)
            z = d
              .map((v, i) => (v && i != t && i != b ? i : -1))
              .filter((i) => i >= 0)
              .slice(0, 1);
          if (!z.length) out.push([d, t, -1]);
          for (const s of z) {
            const e = d.slice();
            e[s] = 0;
            out.push([e, t, s]);
          }
        }
        return out;
      };
      let stop = 0;
      const search = (c, a, b, n, lo, hi) => {
        if (performance.now() > stop) return val(c, a, b);
        const m = turns(c, a, b);
        if (!m.length) return -100 - n;
        if (!n) return val(c, a, b);
        let best = -1e9;
        for (const [d, t] of m) {
          const v = -search(d, b, t, n - 1, -hi, -lo);
          if (v > best) best = v;
          if (v > lo) lo = v;
          if (lo >= hi) break;
        }
        return best;
      };
      const rank = (a, b, n, ms) => {
        stop = performance.now() + ms;
        return turns(C, a, b)
          .map((m) => [-search(m[0], b, m[1], n - 1, -1e9, 1e9), m])
          .sort((x, y) => y[0] - x[0]);
      };
      const draw = (mode, o = {}) => {
        const ex = nb(C, me, foe),
          z = Math.floor(
            Math.min(($("sea").clientWidth - 20 - (W - 1) * 6) / W, ($("sea").clientHeight - 20 - (H - 1) * 6) / H, 78),
          );
        $("sea").style.gridTemplateColumns = `repeat(${W},${z}px)`;
        $("sea").style.gridAutoRows = z + "px";
        $("sea").innerHTML = C.map((v, i) => {
          const can = mode == "go" && ex.includes(i),
            ct = mode == "cut" && v && i != me && i != foe;
          return `<button data-i="${i}" class="${v ? "" : "gone"} ${o.sunk?.includes(i) ? "now" : ""} ${can ? "can" : ct ? "cut" : ""} ${o.step == i ? "step" : ""}" ${can || ct ? "" : "disabled"} aria-label="${i == me ? "אתם" : i == foe ? "היריב" : v ? "אריח" : "ים"}">${
            i == me
              ? mon(ME)
              : i == foe
                ? mon(FOE)
                : can && hlp()
                  ? nb(
                      C.map((q, j) => (j == me ? 0 : q)),
                      i,
                      foe,
                    ).length
                  : ""
          }</button>`;
        }).join("");
      };
      const deal = () => {
        const k = K();
        [W, H] = SIZE[k];
        cut = k > 1;
        C = Array(W * H).fill(1);
        me = (H - 1) * W + (W >> 1);
        foe = (W - 1) >> 1;
        D.n++;
        D.st = "wait";
        draw();
        if (D.n % 2) turn();
        else {
          say("היריב מתחיל");
          at(700, rival);
        }
      };
      const turn = () => {
        if (!nb(C, me, foe).length) return end(false);
        D.st = "go";
        say("תורכם. לאן זזים?");
        draw("go");
      };
      const end = (win) => {
        D.st = "done";
        draw();
        if (win) {
          D.won++;
          say("ליריב אין לאן לזוז!");
          hit(30, $("sea"));
        } else {
          say("הפעם נגמר לכם המקום");
          miss($("sea"), "סיבוב חדש!");
        }
        if (!G.over) rest(1700, deal);
      };
      const judge = () => {
        D.all++;
        const b = D.best;
        if (b.length < 2) return;
        const v = b.find((x) => x[1][1] == me && (!cut || x[1][2] == D.cutAt))?.[0];
        if (v != null && v >= b[0][0] - 1.2) {
          D.good++;
          hit(3, $("sea").children[me], 0);
        }
      };
      const rival = () => {
        const k = K();
        if (!nb(C, foe, me).length) return end(true);
        D.st = "foe";
        const slip = [0.55, 0.25, 0.35, 0.15, 0.08, 0][k] + (hlp() ? 0.12 * hlp() : 0),
          r = rank(foe, me, Math.random() < slip ? 1 : [1, 2, 1, 2, 2, 3][k], 140),
          m = Math.random() < slip ? pick(r)[1] : r[0][1],
          was = foe;
        foe = m[1];
        C[was] = 0;
        tone(300, 0.12, "sine", 0.12);
        say(m[2] >= 0 ? "היריב זז, ועכשיו מטביע" : "היריב זז");
        draw("", { sunk: [was], step: foe });
        if (m[2] >= 0)
          at(650, () => {
            C[m[2]] = 0;
            tone(180, 0.2, "sine", 0.14);
            draw("", { sunk: [m[2]] });
            at(500, turn);
          });
        else at(550, turn);
      };
      press($("sea"), (e) => {
        if (G.busy || paused()) return;
        if (D.st == "done") return G.adv?.();
        const b = e.target.closest("button");
        if (!b || b.disabled) return;
        const i = +b.dataset.i;
        if (D.st == "go") {
          D.best = rank(me, foe, cut ? 2 : 4, 120);
          const was = me;
          me = i;
          C[was] = 0;
          tone(520, 0.1, "sine", 0.12);
          if (cut && C.some((v, j) => v && j != me && j != foe)) {
            D.st = "cut";
            say("עכשיו הטביעו אריח אחד");
            draw("cut", { sunk: [was], step: me });
          } else {
            D.st = "foe";
            D.cutAt = -1;
            draw("", { sunk: [was], step: me });
            judge();
            at(650, rival);
          }
        } else if (D.st == "cut") {
          D.st = "foe";
          D.cutAt = i;
          C[i] = 0;
          tone(180, 0.2, "sine", 0.14);
          draw("", { sunk: [i] });
          judge();
          at(650, rival);
        }
      });
      G.start = deal;
      D.api = {
        moves: () => (D.st == "go" ? rank(me, foe, cut ? 2 : 4, 120)[0][1][1] : null),
        cutTo: () => {
          const w = D.best.find((x) => x[1][1] == me);
          if (w && w[1][2] >= 0) return w[1][2];
          const z = nb(C, foe, me);
          return z[0] ?? C.findIndex((v, j) => v && j != me && j != foe);
        },
      };
      G.stat = () => `צעדים חזקים: ${D.good} מתוך ${D.all}`;
    },
  });
})();
