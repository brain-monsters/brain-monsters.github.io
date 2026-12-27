/* seek: find every monster of each kind in a crowded scene, then the ones that make no sense where they are */
(() => {
  const { rnd, pick, shuf, mon, COL } = MB.art,
    K0 = "#1d1238";
  const RING = `<path d="M14 72a36 13 0 0 0 72 0" fill="none" stroke="${K0}" stroke-width="19" stroke-linecap="round"/><path d="M14 72a36 13 0 0 0 72 0" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M14 72a36 13 0 0 0 72 0" fill="none" stroke="#ff4f8b" stroke-width="13" stroke-dasharray="13 14"/>`;
  const BAL = (c) =>
    `<path d="M50 22Q56-2 50-22" stroke="${K0}" stroke-width="3" fill="none"/><ellipse cx="50" cy="-44" rx="24" ry="27" fill="${COL[(c + 2) % 6][0]}" stroke="${K0}" stroke-width="3"/><path d="M38-54q4-9 12-9" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const BAG = `<path d="M74 62v-6a7 7 0 0 1 14 0v6" fill="none" stroke="${K0}" stroke-width="3"/><path d="M68 62h26l3 30H65z" fill="#fff" stroke="${K0}" stroke-width="3" stroke-linejoin="round"/><path d="M75 77l6-6 6 6-6 6z" fill="#ff4f8b"/>`;
  const UMB = `<path d="M84 80V6" stroke="${K0}" stroke-width="4" stroke-linecap="round"/><path d="M44 12Q50-22 84-24T124 12q-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0z" fill="#8b5cf6" stroke="${K0}" stroke-width="3" stroke-linejoin="round" transform="translate(-20 4) scale(.98)"/>`;
  const MASK = `<rect x="20" y="33" width="60" height="28" rx="12" fill="#7fe0ffb0" stroke="${K0}" stroke-width="5"/><path d="M80 47h10V8" fill="none" stroke="#ff9a3d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  const DOME = `<ellipse cx="50" cy="44" rx="47" ry="50" fill="#d9f3ff55" stroke="#fff" stroke-width="6"/><path d="M20 26q8-16 22-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M26 90h48" stroke="#ffc928" stroke-width="8" stroke-linecap="round"/>`;
  const PROP = { ring: RING, bag: BAG, umb: UMB, mask: MASK, dome: DOME };
  /* a monster with what it wears or holds. pr: name of a prop, or 'ball' */
  const pic = (m, pr) =>
    pr == "ball"
      ? `<svg viewBox="4 -72 92 172" aria-hidden="true">${BAL(m.c)}${mon(m, true)}</svg>`
      : `<svg viewBox="4 -14 92 114" overflow="visible" aria-hidden="true">${mon(m, true)}${PROP[pr] || ""}</svg>`;
  const bg = (h) => `<svg class="bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`;
  /* scenes. zones: [share of the crowd, top, bottom, what is normal there]. odd: [zone or -1 for any, prop, upside down, why, from level, keep in this strip] */
  const SCENE = {
    lake: {
      n: "באגם",
      bg: () =>
        bg(
          '<path d="M0 0h100v45H0z" fill="#a9ddff"/><path d="M0 38Q22 30 48 36T100 34V74H0z" fill="#8fd06c"/><path d="M0 72q12-2.5 25 0t25 0 25 0 25 0v28H0z" fill="#1b87c9"/><path d="M0 72q12-2.5 25 0t25 0 25 0 25 0" fill="none" stroke="#ffe2a0" stroke-width="1.6"/>',
        ),
      z: () => [
        [0.24, 0.03, 0.4, ["ball"]],
        [0.4, 0.37, 0.715, [""]],
        [0.36, 0.73, 1.01, ["ring"]],
      ],
      odd: [
        [0, "", 0, "עפה בלי בלון", 0, [0.04, 0.27]],
        [1, "ring", 0, "גלגל ים על הדשא", 0],
        [1, "", 1, "הפוכה", 0],
        [2, "", 0, "בים בלי גלגל", 2],
        [1, "dome", 0, "קסדת חלל באגם", 1],
        [2, "umb", 0, "מטרייה בתוך הים", 2],
      ],
    },
    mall: {
      n: "בקניון",
      crowd: 1.18,
      bg: (n) => {
        const h = 100 / n,
          C = ["#ff8ad0", "#7fe39a", "#8fc7ff", "#ffc98a", "#c9b2ff", "#ffe27a"];
        let o = '<path d="M0 0h100v100H0z" fill="#f6ecdc"/>';
        for (let i = 0; i < n; i++) {
          const y = i * h;
          for (let j = 0; j < 4; j++) {
            const x = j * 25 + 1.5,
              c = C[(i * 4 + j * 5 + i) % 6];
            o += `<path d="M${x} ${y + h * 0.2}h22v${h * 0.5}h-22z" fill="#fffaf2"/><path d="M${x} ${y + h * 0.1}h22v${h * 0.15}h-22z" fill="${c}"/><path d="M${x + 2} ${y + h * 0.34}h${j % 2 ? 7 : 18}v${h * 0.28}h-${j % 2 ? 7 : 18}z" fill="${c}" opacity=".35"/>`;
          }
          o += `<path d="M0 ${y + h * 0.64}h100v${h * 0.36}H0z" fill="#dcc9a8"/><path d="M0 ${y + h * 0.64}h100" stroke="#b99b6c" stroke-width=".5"/><path d="M0 ${y + h * 0.975}h100v${h * 0.025 + 0.2}H0z" fill="#7a5b3a"/>`;
        }
        return bg(o);
      },
      z: (n) => Array.from({ length: n }, (_, i) => [1 / n, (i + 0.3) / n, (i + 0.985) / n, ["", "bag", "bag"]]),
      odd: [
        [-1, "ring", 0, "גלגל ים בקניון", 0],
        [-1, "", 1, "הולכת על התקרה", 0, "top"],
        [-1, "mask", 0, "שנורקל בקניון", 0],
        [-1, "umb", 0, "מטרייה בתוך קניון", 0],
        [-1, "dome", 0, "קסדת חלל בקניון", 2],
      ],
    },
    space: {
      n: "בחלל",
      crowd: 1.05,
      bg: () =>
        bg(
          '<path d="M0 0h100v100H0z" fill="#17113f"/>' +
            Array.from(
              { length: 60 },
              (_, i) =>
                `<circle cx="${(i * 37.7) % 100}" cy="${(i * 23.3) % 78}" r="${0.25 + (i % 3) * 0.12}" fill="#fff"/>`,
            ).join("") +
            '<ellipse cx="80" cy="13" rx="11" ry="8" fill="#ff9a3d"/><path d="M64 15q16 7 32-4" fill="none" stroke="#ffe27a" stroke-width="1.4"/><path d="M0 80Q26 72 52 79T100 75V100H0z" fill="#b9b3cf"/><ellipse cx="22" cy="90" rx="9" ry="3" fill="#928bb0"/><ellipse cx="70" cy="92" rx="12" ry="3.4" fill="#928bb0"/>',
        ),
      z: () => [
        [0.72, 0.03, 0.8, ["dome"]],
        [0.28, 0.76, 1.01, ["dome"]],
      ],
      odd: [
        [-1, "", 0, "בחלל בלי קסדה", 0],
        [0, "ball", 0, "בלון בחלל", 0, [0.03, 0.6]],
        [-1, "ring", 0, "גלגל ים בחלל", 0],
        [-1, "umb", 0, "מטרייה בחלל", 1],
        [-1, "bag", 0, "קניות בחלל", 0],
      ],
      spin: 1,
    },
  };
  /* mouths are left out: a swim ring can hide them, so they never tell two monsters apart */
  const sig = (m) => [m.c, m.s % 3, m.e, m.h, m.t].join();
  MB.game({
    id: "seek",
    cat: "detail",
    n: "חיפוש בשטח",
    sh: "מוצאים מפלצות בהמון, ואז את יוצאי הדופן.",
    how: "למעלה רואים אילו מפלצות למצוא וכמה מכל סוג. אחר כך מחפשים את מי שלא הגיוני שהוא שם, כמו מפלצת שעפה בלי בלון.",
    m: { c: 3, s: 1, e: 3, m: 0, t: 1 },
    tw: [
      "שני סוגים, ליד האגם",
      "שלושה סוגים, ומגיעים לקניון",
      "עולים לחלל, והזמן מוגבל",
      "ארבעה סוגים, והם זזים",
      "המון צפוף ושלושה יוצאי דופן",
      "חמישה סוגים. עיני נץ בלבד",
    ],
    tips: ["סרקו לפי אזורים: אוויר, דשא, ים", "סיימו סוג אחד לפני שעוברים לבא", "השוו פרט אחד: עיניים, ואז קרניים"],
    aid: "יותר זמן, ואם נתקעים, מפלצת אחת תנופף",
    both: [
      ["סורקים אזור אחרי אזור", "אוויר, דשא, ואז ים", "איבדתם משהו? חדר אחרי חדר"],
      ["מחפשים דבר אחד בכל פעם", "קודם סוג אחד עד הסוף", "קודם מספרים, אחר כך שמות"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#a9ddff",
        '<path d="M0 84Q70 66 150 78T300 74V190H0z" fill="#8fd06c"/><path d="M0 146q38-7 75 0t75 0 75 0 75 0v20a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#1b87c9"/>',
        S.put(pic({ c: 4, s: 0, e: 2, m: 0 }, "ball"), 14, -4, 58, 108),
        S.put(pic({ c: 2, s: 2, e: 1, m: 0, h: 1 }, "ball"), 226, 0, 58, 108),
        S.put(pic({ c: 3, s: 1, e: 3, m: 0, t: 1 }, ""), 88, 58, 66),
        S.put(pic({ c: 0, s: 0, e: 2, m: 0, h: 1 }, ""), 160, 62, 66),
        S.put(pic({ c: 1, s: 0, e: 1, m: 0 }, "ring"), 40, 116, 66),
        S.put(pic({ c: 5, s: 2, e: 2, m: 0 }, "ring"), 202, 118, 64),
        S.put(pic({ c: 3, s: 2, e: 3, m: 1 }, ""), 126, 6, 46),
        '<circle cx="149" cy="33" r="31" fill="none" stroke="#ffc928" stroke-width="8"/><path d="M172 55l22 20" stroke="#1d1238" stroke-width="13" stroke-linecap="round"/><circle cx="149" cy="33" r="35" fill="none" stroke="#1d1238" stroke-width="4"/>',
      );
    },
    demo: () => {
      const S = MB.art.scene,
        A = { c: 1, s: 0, e: 2, m: 0, h: 1 },
        B = { c: 3, s: 2, e: 3, m: 1 },
        C = { c: 1, s: 0, e: 1, m: 0 },
        b =
          S.box(0, 0, 300, 80, "#a9ddff") +
          '<path d="M0 72h300v60H0z" fill="#8fd06c"/><path d="M0 128h300v38a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24z" fill="#1b87c9"/>',
        p = (m, x, y, q, r) => S.put(pic(m, q ? "ball" : r ? "ring" : ""), x, y, 40, q ? 75 : 50),
        all = p(B, 24, 76) + p(A, 92, 80) + p(C, 160, 74) + p(A, 232, 78) + p(B, 60, 136, 0, 1) + p(A, 190, 136, 0, 1);
      return [
        [
          S.stage(
            "#a9ddff",
            b,
            all,
            p(C, 120, 2, 1),
            S.box(196, 8, 94, 48, "#fff"),
            S.who(A, 244, 9, 38),
            S.say("3", 222, 41, 25),
          ),
          "למעלה רואים את מי למצוא, וכמה",
        ],
        [
          S.stage(
            "#a9ddff",
            b,
            `<circle cx="112" cy="106" r="29" fill="#ffc928" stroke="${K0}" stroke-width="3"/>`,
            all,
            p(C, 120, 2, 1),
            S.hand(120, 108),
          ),
          "לוחצים על כל אחת. זהירות, יש כפילים!",
        ],
        [
          S.stage(
            "#a9ddff",
            b,
            p(B, 24, 76),
            p(C, 160, 78),
            p(A, 190, 136, 0, 1),
            p(C, 34, 2, 1),
            p(B, 136, 12),
            `<g class="blink"><circle cx="156" cy="38" r="31" fill="none" stroke="#d4301b" stroke-width="5"/></g>`,
          ),
          "ואז: מי לא הגיוני? היא עפה בלי בלון!",
        ],
      ];
    },
    goals: [4, 4, 6, 6, 6, 6],
    css: `
.sk{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:7px;text-align:center}.top{min-height:56px;display:grid;align-content:center;gap:2px;position:relative}.top h2{font-size:19px;font-weight:900;line-height:1.2}.top p{font-size:15px;font-weight:700}
.ls{display:flex;justify-content:center;gap:5px}.ls span{display:flex;align-items:center;gap:3px;background:var(--s1);color:var(--on);border:1px solid var(--line);border-radius:13px;padding:2px 7px 2px 3px;font-size:20px;font-weight:900}.ls svg{width:34px;height:42px}.ls .z{opacity:.35}
.vw{position:relative;border-radius:24px;border:1px solid var(--line);overflow:hidden;touch-action:none}.vw .tm{top:8px;z-index:900}.bg{position:absolute;inset:0;width:100%;height:100%}.it{position:absolute;left:0;top:0;pointer-events:none}.it svg{width:100%;height:100%;position:relative}
.it.f::before{content:"";position:absolute;left:-7%;right:-7%;bottom:-4%;aspect-ratio:1/1.1;border-radius:50%;background:var(--ac);border:3px solid #1d1238}.it.d{opacity:.28}.it.w svg{animation:wg .45s 5}@keyframes wg{25%{transform:rotate(-15deg)}75%{transform:rotate(15deg)}}
.it.mv{animation:mv 3.4s ease-in-out infinite alternate}@keyframes mv{from{margin-left:-9px}to{margin-left:9px}}`,
    start(G) {
      const { $, at, rest, press, again, hit, miss, K, hlp, slow, paused, tone } = G.kit,
        D = (G.d = { ok: 0, tap: 0 });
      $("game").innerHTML = '<div class="sk"><div class="top" id="top"></div><div class="vw" id="vw"></div></div>';
      const head = () => {
        $("top").innerHTML = D.ph
          ? `<h2>${D.need > 1 ? `עוד ${D.need} יוצאי דופן` : "עוד יוצא דופן אחד"}</h2><p>מי לא הגיוני ${SCENE[D.sc].n}?</p>`
          : `<div class="ls">${D.want.map((w) => `<span class="${w.n ? "" : "z"}">${mon(w.m)}<bdi>${w.n || "✓"}</bdi></span>`).join("")}</div>`;
      };
      const make = () => ({
        c: rnd(6),
        s: rnd(3),
        e: 1 + rnd(3),
        h: rnd(2),
        m: 0,
        t: Math.random() < 0.25 ? 1 : 0,
        o: 1,
      });
      /* a double: the same monster with one detail changed */
      const twin = (m, k) => {
        const a = { ...m },
          w = pick(k < 3 ? ["c", "e", "h", "t"] : ["e", "h", "t", "s"]);
        if (w == "c") a.c = (m.c + 1 + rnd(5)) % 6;
        else if (w == "e") a.e = (m.e % 3) + 1;
        else if (w == "s") a.s = (m.s + 1 + rnd(2)) % 3;
        else a[w] = m[w] ? 0 : 1;
        return a;
      };
      const clock = (s) => {
        D.full = D.left = K() > 1 ? s * 1000 * slow() : 0;
        $("tm").parentNode.hidden = !D.full;
      };
      const spot = (o) => `translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`;
      const deal = () => {
        const k = K(),
          sc = (D.sc = pick(k ? Object.keys(SCENE).filter((x) => x != D.sc && (k > 1 || x != "space")) : ["lake"])),
          Y = SCENE[sc],
          fl = 3,
          Z = Y.z(fl),
          tot = Math.round([15, 20, 24, 28, 33, 38][k] * (Y.crowd || 1)),
          nt = [2, 3, 3, 4, 4, 5][k],
          no = [1, 1, 2, 2, 3, 3][k],
          used = new Set(),
          fresh = (f) => {
            let m,
              i = 0;
            do m = f(i++);
            while (used.has(sig(m)) && i < 200);
            used.add(sig(m));
            return m;
          };
        let it;
        const tg = [],
          col = new Set();
        while (tg.length < nt)
          tg.push(
            fresh((i) => {
              const m = make();
              if (k < 3 && i < 50 && col.has(m.c))
                (used.add("x"), (m.c = pick([0, 1, 2, 3, 4, 5].filter((c) => !col.has(c)))));
              return m;
            }),
          ) && col.add(tg[tg.length - 1].c);
        const fill = Array.from({ length: [3, 4, 5, 6, 7, 8][k] }, (_, i) =>
          fresh(() => (k && i < [0, 2, 4, 5, 7, 8][k] ? twin(pick(tg), k) : make())),
        );
        const want = tg.map((m) => ({ m, n: 2 + rnd(k > 2 ? 3 : 2) })),
          wrong = shuf(Y.odd.filter((o) => o[4] <= k)).slice(0, no),
          place = () => {
            let q = Math.random(),
              i = 0;
            while (i < Z.length - 1 && (q -= Z[i][0]) > 0) i++;
            return i;
          };
        const L = [];
        for (const w of want) for (let i = 0; i < w.n; i++) L.push({ m: w.m, w: 1, z: place() });
        for (const w of wrong)
          L.push({ m: pick(fill), z: w[0] < 0 ? rnd(Z.length) : w[0], pr: w[1], up: w[2], odd: w[3], at: w[5] });
        while (L.length < tot) L.push({ m: pick(fill), z: place() });
        for (const o of L) {
          if (!o.odd) {
            o.pr = pick(Z[o.z][3]);
            o.up = 0;
          }
          o.ball = o.pr == "ball";
          o.r = (o.up ? 180 : 0) + (Y.spin && !o.z ? rnd(71) - 35 : sc == "mall" ? 0 : rnd(9) - 4);
        }
        const r = $("vw").getBoundingClientRect();
        let s = Math.min(62, Math.sqrt((r.width * r.height) / tot) * 0.68);
        for (let go = 0; go < 160; go++) {
          it = [];
          let bad = false;
          for (const o of shuf([...L]).sort((a, b) => b.ball - a.ball)) {
            o.s = s * (0.9 + Math.random() * 0.2);
            o.h = o.s * (o.ball ? 1.87 : 1.24);
            const T0 = Z[o.z][1],
              T1 = Z[o.z][2],
              [a, b] = o.at == "top" ? [T0 - 0.2 / fl, T0 - 0.2 / fl + 0.01] : o.at || [T0, T1],
              lo = r.height * a,
              hi = Math.max(lo + 1, r.height * b - o.h);
            let q = 0;
            for (; q < 110; q++) {
              o.x = 4 + Math.random() * (r.width - o.s - 8);
              o.y = lo + (sc == "mall" && o.at != "top" ? Math.random() : Math.random()) * (hi - lo);
              const g = sc == "mall" ? 0.8 : k > 3 ? 0.8 : 0.92,
                gy = sc == "mall" ? 0.55 : g;
              if (
                it.every(
                  (p) =>
                    Math.abs(p.x + p.s / 2 - o.x - o.s / 2) > ((p.s + o.s) / 2) * g ||
                    Math.abs(p.y + p.h / 2 - o.y - o.h / 2) > ((p.h + o.h) / 2) * gy,
                )
              )
                break;
            }
            if (q == 110) {
              bad = true;
              break;
            }
            it.push(o);
          }
          if (!bad) break;
          s *= 0.985;
        }
        D.it = it.sort((a, b) => a.y + a.h - b.y - b.h);
        D.want = want;
        D.ph = 0;
        D.h = $("vw").clientHeight;
        $("vw").innerHTML =
          Y.bg(fl) +
          '<div class="tm"><i id="tm"></i></div>' +
          it
            .map(
              (o, i) =>
                `<div class="it ${k > 2 ? "mv" : ""}" id="i${i}" style="width:${o.s}px;height:${o.h}px;transform:${spot(o)};animation-delay:-${(Math.random() * 6).toFixed(1)}s">${pic(o.m, o.pr)}</div>`,
            )
            .join("");
        clock([0, 0, 45, 50, 50, 55][k]);
        D.idle = 0;
        D.on = true;
        head();
        $("live").textContent = `מצאו ${want.length} סוגים של מפלצות`;
      };
      /* a tip may appear mid-round and take some height: everyone moves with the landscape */
      const refit = () => {
        const h = $("vw").clientHeight;
        if (!D.h || h == D.h) return;
        D.it.forEach((o, i) => {
          o.y *= h / D.h;
          $("i" + i).style.transform = spot(o);
        });
        D.h = h;
      };
      const left = () => D.it.map((o, i) => [o, i]).filter(([o]) => !o.f && (D.ph ? o.odd : o.w));
      /* the middle of the body as it is on screen now, moving or not */
      const mid = (i) => {
        const o = D.it[i],
          b = $("i" + i).getBoundingClientRect();
        return [b.left + b.width / 2, b.top + (o.ball && !o.up ? b.height * 0.7 : b.height / 2)];
      };
      const wave = () => {
        const l = left();
        if (l.length) again($("i" + pick(l)[1]), "w");
      };
      press($("vw"), (e) => {
        if (G.busy || paused()) return;
        if (!D.on)
          return G.adv?.(); /* everyone under the finger counts, balloon included. if one of them is right, it is right */
        const X = e.clientX,
          Y = e.clientY,
          on = D.it
            .map((o, i) => {
              const [x, y] = mid(i),
                d = Math.min(
                  Math.hypot(x - X, (y - Y) * 0.86) - o.s * 0.5,
                  o.ball ? Math.hypot(x - X, y - o.s * 0.98 - Y) - o.s * 0.27 : 1e9,
                );
              return { o, i, d };
            })
            .filter((q) => q.d < 11)
            .sort((a, b) => a.d - b.d),
          good = on.find((q) => !q.o.f && (D.ph ? q.o.odd : q.o.w)),
          bad = on.find((q) => !q.o.f);
        if (!good && (!bad || bad.d > 0 || on.some((q) => q.o.f && q.d < bad.d))) return;
        const b = (good || bad).i;
        const o = D.it[b],
          el = $("i" + b);
        D.tap++;
        if (!D.ph) {
          const w = o.w && D.want.find((q) => q.m == o.m);
          if (!w) return miss(el, K() ? "לא היא, דומה לה" : "לא היא");
          o.f = 1;
          D.ok++;
          w.n--;
          D.idle = 0;
          el.classList.add("f");
          const end = D.want.every((q) => !q.n);
          head();
          hit(5, el, end ? 1 : 0);
          if (end && !G.over) {
            D.on = false;
            at(650, () => {
              D.it.forEach((q, j) => {
                if (q.f) $("i" + j).classList.replace("f", "d");
              });
              D.ph = 1;
              D.need = D.it.filter((q) => q.odd).length;
              D.idle = 0;
              clock([0, 0, 30, 30, 35, 35][K()]);
              D.on = true;
              head();
              $("live").textContent = "עכשיו מצאו מי לא הגיוני שהוא שם";
              tone(880, 0.14, "triangle", 0.12);
            });
          }
        } else {
          if (!o.odd) return miss(el, "היא דווקא בסדר");
          o.f = 1;
          D.ok++;
          D.need--;
          D.idle = 0;
          el.classList.add("f");
          hit(15, el, D.need ? 0 : 1);
          $("top").innerHTML = `<h2>${o.odd}!</h2>`;
          if (!D.need) {
            if (!G.over) {
              D.on = false;
              rest(1200, deal);
            }
          } else
            at(900, () => {
              if (D.ph && D.on) head();
            });
        }
      });
      G.start = deal;
      G.up = (d) => {
        refit();
        if (!D.on) return;
        D.idle += d;
        if (D.idle > (hlp() ? 14000 - hlp() * 2500 : 40000)) {
          D.idle = 0;
          wave();
        }
        if (D.full) {
          D.left -= d;
          $("tm").style.transform = `scaleX(${Math.max(0, D.left / D.full)})`;
          if (D.left <= 0) {
            D.left = D.full * 0.5;
            miss($("top"), "הנה רמז, ממשיכים");
            if (!G.over) wave();
          }
        }
      };
      D.next = () => {
        const l = left()[0];
        if (!l) return null;
        const [x, y] = mid(l[1]),
          r = $("vw").getBoundingClientRect();
        return { x: x - r.left, y: y - r.top };
      };
      G.stat = () => `הקשות מדויקות: ${D.ok} מתוך ${D.tap}`;
    },
  });
})();
