/* band */
(() => {
  const { rnd, pick, shuf, COL, mon, some } = MB.art;

  MB.game({
    id: "band",
    cat: "memory",
    n: "להקת המפלצות",
    sh: "חוזרים על המנגינה.",
    how: "המפלצות שרות לפי הסדר. חזרו אחריהן, והמנגינה מתארכת בכל פעם.",
    m: { c: 2, s: 3, e: 2, m: 2, h: 1 },
    tw: [
      "שלוש זמרות, מנגינה קצרה",
      "המנגינה מתארכת",
      "נוספה זמרת רביעית",
      "אותן זמרות, קצב מהיר יותר",
      "חמש זמרות",
      "לפעמים חוזרים מהסוף. נגיד מראש",
    ],
    tips: ["חלקו את המנגינה לשלישיות", "תנו לכל זמרת שם קצר", "לוו כל צליל עם האצבע"],
    aid: "קצב איטי יותר, והאזנה חוזרת בלי הגבלה",
    both: [
      ["זוכרים בשלישיות", "שלושה צלילים בכל פעם", "ככה גם מספר טלפון"],
      ["נותנים לכל דבר כינוי", "כינוי לכל זמרת", "שם חדש? חברו לו תמונה"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#8c1f0e",
        '<path d="M0 150h300v16a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#5f1206"/>',
        S.who({ c: 3, s: 1, e: 1, m: 2, h: 1 }, 8, 52, 96),
        S.who({ c: 1, s: 2, e: 3, m: 2 }, 196, 52, 96),
        S.who({ c: 2, s: 0, e: 2, m: 2 }, 90, 38, 118),
        S.line("M42 44V18l22-6v24", "#ffc928", 5),
        '<circle cx="36" cy="44" r="8" fill="#ffc928"/><circle cx="58" cy="37" r="8" fill="#ffc928"/>',
        S.line("M250 40V14", "#fff", 5),
        '<circle cx="243" cy="41" r="8" fill="#fff"/>',
      );
    },
    demo: () => {
      const S = MB.art.scene;
      return [
        [
          S.stage(
            "#8c1f0e",
            S.box(16, 38, 84, 112, "#fff3c4"),
            S.who({ c: 2, s: 0, e: 2, m: 2 }, 24, 44, 68),
            S.box(108, 38, 84, 112, "#5f1206"),
            S.who({ c: 3, s: 1, e: 1, m: 2, h: 1 }, 116, 44, 68),
            S.box(200, 38, 84, 112, "#5f1206"),
            S.who({ c: 1, s: 2, e: 3, m: 2 }, 208, 44, 68),
            `<g class="blink">${S.say("♪", 58, 30, 30, "#ffc928")}</g>`,
          ),
          "מקשיבים ומסתכלים: מי שרה, ובאיזה סדר?",
        ],
        [
          S.stage(
            "#8c1f0e",
            ...[0, 1, 2].map((i) => S.box(16 + i * 92, 38, 84, 112, "#5f1206")),
            S.who({ c: 2, s: 0, e: 2, m: 2 }, 24, 44, 68),
            S.who({ c: 3, s: 1, e: 1, m: 2, h: 1 }, 116, 44, 68),
            S.who({ c: 1, s: 2, e: 3, m: 2 }, 208, 44, 68),
            S.say("1", 58, 30, 24, "#ffc928"),
            S.say("2", 242, 30, 24, "#ffc928"),
            S.hand(62, 126),
          ),
          "עכשיו תורכם: לוחצים עליהן באותו הסדר",
        ],
        [
          S.stage(
            "#8c1f0e",
            ...[0, 1, 2, 3, 4, 5].map(
              (i) => `<circle cx="${58 + i * 32 + (i > 2 ? 24 : 0)}" cy="80" r="12" fill="#ffc928"/>`,
            ),
            S.line("M44 108h96M164 108h96", "#fff", 4),
            S.say("שלישייה", 92, 138, 18, "#fff"),
            S.say("שלישייה", 212, 138, 18, "#fff"),
          ),
          "המנגינה מתארכת. קל יותר לזכור בשלישיות",
        ],
      ];
    },
    goals: [3, 4, 4, 4, 4, 4],
    test: 6,
    testLevel: (G) => G.d.best - 4,
    css: `
.band{height:100%;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;gap:10px;text-align:center}.band h2{font-size:24px;font-weight:900;min-height:34px}#bD{display:flex;justify-content:center;gap:7px;height:14px}#bD i{width:14px;height:14px;border-radius:50%;background:rgba(255,255,255,.15)}#bD i.on{background:var(--ac)}#bD i:nth-child(3n+4){margin-inline-start:12px}#rep{min-height:46px;border-radius:16px;background:var(--s1);border:1px solid var(--line);font-weight:700}#rep:disabled{opacity:.45;cursor:default}
.pads{display:grid;gap:10px}
.pads button{border-radius:24px;background:var(--s1);border:1px solid var(--line);display:grid;place-items:center;overflow:hidden;box-shadow:0 5px 0 #0004}.pads button svg{width:88%;height:88%;pointer-events:none}.pads .on{background:var(--ac)}.pads .on svg{animation:sing .26s}@keyframes sing{50%{transform:translateY(-8%) scale(1.13)}}
.pads button:last-child:nth-child(3){grid-column:1/-1}
.pads .hint{outline:4px solid var(--ac)}`,
    start(G) {
      const { $, tone, at, rest, press, again, hit, miss, over, K, hlp, slow, paused, avg, bar } = G.kit,
        lv = G.lv;
      const D = (G.d = { best: 0 }),
        k0 = G.test ? 2 : lv < 6 ? lv : 4,
        n = [3, 3, 4, 4, 5, 5][k0];
      const ms = [
          { c: 2, s: 0, e: 2, m: 2 },
          { c: 3, s: 1, e: 1, m: 2, h: 1 },
          { c: 1, s: 2, e: 3, m: 2 },
          { c: 4, s: 3, e: 2, m: 2, h: 1 },
          { c: 0, s: 2, e: 2, m: 2, t: 1 },
        ],
        N = [392, 494, 587, 784, 988];
      $("game").innerHTML =
        `<div class="band"><h2 id="bH">מקשיבים</h2><div id="bD" aria-hidden="true"></div><div class="pads" id="pads" style="grid-template-columns:repeat(${n < 5 ? 2 : 3},1fr);grid-template-rows:repeat(2,minmax(0,1fr))">${ms
          .slice(0, n)
          .map((m, i) => `<button data-i="${i}" aria-label="זמרת ${i + 1}">${mon(m)}</button>`)
          .join("")}</div><button id="rep" disabled>לשמוע שוב</button></div>`;
      const pads = $("pads").children,
        sing = (i, d) => {
          const b = pads[i];
          b.classList.remove("on");
          void b.offsetWidth;
          b.classList.add("on");
          tone(N[i], 0.32, "triangle", 0.22);
          at(d, () => b.classList.remove("on"));
        };
      const dots = (k) => ($("bD").innerHTML = seq.map((_, i) => `<i class="${i < k ? "on" : ""}"></i>`).join(""));
      let seq = [];
      const grow = () => {
        let x;
        do x = rnd(n);
        while (x == seq[seq.length - 1]);
        seq.push(x);
        D.rep = 1;
        D.soft = 1;
        D.rev = !G.test && K() > 4 && rnd(2) == 1;
      };
      /* notes come in groups of three, with a breath between groups */
      const play = () => {
        D.on = false;
        $("rep").disabled = true;
        $("bH").textContent = D.rev ? "מקשיבים, ואז חוזרים מהסוף" : "מקשיבים";
        dots(0);
        const gap = [760, 720, 680, 600, 620, 600][K()] * D.soft * (G.calm ? 1.3 : 1) * (1 + 0.13 * hlp());
        for (const b of pads) b.classList.remove("hint");
        let t = D.rev ? 900 : 400;
        seq.forEach((x, i) => {
          if (i && i % 3 == 0) t += gap * 0.7;
          at(t, () => {
            sing(x, gap * 0.65);
            dots(i + 1);
          });
          t += gap;
        });
        at(t, () => {
          D.want = D.rev ? [...seq].reverse() : seq;
          D.p = 0;
          D.on = true;
          dots(0);
          $("rep").disabled = !D.rep && !hlp();
          if (hlp() > 1) pads[D.want[0]].classList.add("hint");
          $("bH").textContent = $("live").textContent = D.rev ? "תורכם, מהסוף להתחלה" : "תורכם";
        });
      };
      for (let i = 0; i < (G.test ? 1 : [1, 1, 2, 2, 2, 3][k0]); i++) grow();
      G.start = () => {
        grow();
        play();
      };
      $("rep").onclick = () => {
        if (D.on && (D.rep || hlp()) && !G.busy) {
          D.rep = 0;
          play();
        }
      };
      const tap = (b) => {
        if (!b || !D.on || G.busy) return;
        const i = +b.dataset.i;
        for (const x of pads) x.classList.remove("hint");
        sing(i, 200);
        if (i != D.want[D.p]) {
          D.on = false;
          $("rep").disabled = true;
          miss(b, "לא הצליל הזה");
          if (!G.over) {
            if (seq.length > 2) seq.pop();
            D.soft = 1.25;
            D.rep = 1;
            at(900, play);
          }
          return;
        }
        dots(++D.p);
        if (D.p == D.want.length) {
          D.on = false;
          $("rep").disabled = true;
          D.best = Math.max(D.best, seq.length);
          $("bH").textContent = "איזה ביצוע!";
          hit(10 * seq.length, b);
          if (!G.over)
            at(750, () => {
              grow();
              play();
            });
        }
      };
      press($("pads"), (e) => tap(e.target.closest("button")));
      G.stat = () => (D.best ? `המנגינה הארוכה ביותר שזכרתם: ${D.best}` : "הטיפ: לזכור שלישיות, לא צליל צליל");
    },
  });
})();
