/* rooms: build a room, say whose it is, then fit its furniture by hand like a puzzle. leave a corridor, keep the neighbours' wishes */
(() => {
  const { rnd, pick, shuf, mon } = MB.art,
    K0 = "#1d1238",
    W2 = `stroke="${K0}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  /* furniture from above, 40 to a square. c: the squares it covers. everything can be turned */
  const F = {
    bed: {
      n: "מיטה",
      c: [
        [0, 0],
        [1, 0],
      ],
      s: `<rect x="3" y="4" width="74" height="32" rx="6" fill="#fff" ${W2}/><path d="M28 4h43a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H28z" fill="#6aa9ff" ${W2}/><rect x="8" y="10" width="14" height="20" rx="5" fill="#ffe9cf" ${W2}/>`,
    },
    closet: {
      n: "ארון",
      c: [[0, 0]],
      s: `<rect x="4" y="4" width="32" height="32" rx="4" fill="#b9793f" ${W2}/><path d="M20 4v32M15 18v5M25 18v5" ${W2}/>`,
    },
    desk: {
      n: "שולחן פינתי",
      c: [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      s: `<path d="M8 4h64a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H36v36a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9a5 5 0 0 1 4-5z" fill="#e2b36d" ${W2}/><rect x="40" y="10" width="28" height="16" rx="2" fill="#dff4ff" ${W2}/><path d="M12 48h16M12 56h16M12 64h10" ${W2}/>`,
    },
    toys: {
      n: "צעצועים",
      c: [[0, 0]],
      s: `<rect x="5" y="14" width="30" height="21" rx="4" fill="#ff8ad0" ${W2}/><circle cx="14" cy="13" r="7" fill="#ffc928" ${W2}/><path d="M21 16V6h10v10" fill="#58cf66" ${W2}/>`,
    },
    plant: {
      n: "עציץ",
      c: [[0, 0]],
      s: `<circle cx="20" cy="20" r="15" fill="#3f9a55" ${W2}/><path d="M20 20L10 12M20 20l11-7M20 20l-7 11M20 20l9 10" ${W2}/><circle cx="20" cy="20" r="4" fill="#c4472f" ${W2}/>`,
    },
    train: {
      n: "רכבת",
      c: [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
      s: `<path d="M4 31h112" ${W2}/><rect x="6" y="9" width="32" height="20" rx="4" fill="#e8452c" ${W2}/><rect x="44" y="12" width="32" height="17" rx="4" fill="#ffc928" ${W2}/><rect x="82" y="12" width="32" height="17" rx="4" fill="#58cf66" ${W2}/>${[14, 30, 52, 68, 90, 106].map((x) => `<circle cx="${x}" cy="31" r="4.5" fill="#fff" ${W2}/>`).join("")}`,
    },
    fridge: {
      n: "מקרר",
      c: [[0, 0]],
      s: `<rect x="5" y="3" width="30" height="34" rx="5" fill="#e9f1fb" ${W2}/><path d="M5 15h30M11 8v3M11 20v7" ${W2}/>`,
    },
    counter: {
      n: "משטח בישול",
      c: [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      s: `<path d="M8 4h64a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H36v36a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9a5 5 0 0 1 4-5z" fill="#aeb7d4" ${W2}/>${[
        [49, 13],
        [65, 13],
        [49, 27],
        [65, 27],
      ]
        .map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#ff7a4a" ${W2}/>`)
        .join("")}<rect x="10" y="46" width="20" height="24" rx="5" fill="#dff4ff" ${W2}/>`,
    },
    table: {
      n: "שולחן",
      c: [
        [0, 0],
        [1, 0],
      ],
      s: `<rect x="6" y="6" width="68" height="28" rx="13" fill="#e2b36d" ${W2}/><circle cx="26" cy="20" r="7" fill="#fff" ${W2}/><circle cx="54" cy="20" r="7" fill="#fff" ${W2}/>`,
    },
    sofa: {
      n: "ספה פינתית",
      c: [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      s: `<path d="M12 4h57a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H36v33a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8z" fill="#8b5cf6" ${W2}/><rect x="42" y="14" width="27" height="17" rx="5" fill="#b79bff" ${W2}/><rect x="14" y="42" width="17" height="27" rx="5" fill="#b79bff" ${W2}/><rect x="14" y="14" width="22" height="22" rx="5" fill="#b79bff" ${W2}/>`,
    },
    tv: {
      n: "טלוויזיה",
      c: [
        [0, 0],
        [1, 0],
      ],
      s: `<rect x="6" y="20" width="68" height="14" rx="4" fill="#b9793f" ${W2}/><rect x="16" y="6" width="48" height="17" rx="3" fill="#26304f" ${W2}/><path d="M22 11l10 7" stroke="#8fc7ff" stroke-width="3"/>`,
    },
  };
  for (const f of Object.values(F)) {
    f.w = 1 + Math.max(...f.c.map((p) => p[0]));
    f.h = 1 + Math.max(...f.c.map((p) => p[1]));
  }
  /* squares and size after r quarter turns */
  const turn = (f, r) => {
    let c = F[f].c,
      w = F[f].w,
      h = F[f].h;
    for (let i = 0; i < r; i++) {
      c = c.map(([x, y]) => [h - 1 - y, x]);
      [w, h] = [h, w];
    }
    return { c, w, h };
  };
  const art = (f, r) => {
    const w = F[f].w * 40,
      h = F[f].h * 40,
      t = ["", `translate(${h} 0) rotate(90)`, `translate(${w} ${h}) rotate(180)`, `translate(0 ${w}) rotate(270)`][r],
      [a, b] = r % 2 ? [h, w] : [w, h];
    return `<svg viewBox="0 0 ${a} ${b}" aria-hidden="true"><g transform="${t}">${F[f].s}</g></svg>`;
  };
  const KIND = {
    bed: { must: ["bed", "closet"], more: ["desk", "toys", "plant", "train", "toys", "plant"] },
    kitchen: { n: "מטבחון", must: ["counter", "fridge"], more: ["table", "plant", "table", "plant"] },
    living: { n: "סלון", must: ["sofa", "tv"], more: ["plant", "table", "toys"] },
  };
  const ME = [
      { c: 1, s: 0, e: 2, m: 0 },
      { c: 0, s: 2, e: 3, m: 0, h: 1 },
      { c: 3, s: 1, e: 1, m: 0 },
      { c: 2, s: 3, e: 2, m: 0, t: 1 },
      { c: 4, s: 0, e: 3, m: 0, h: 1 },
      { c: 5, s: 2, e: 1, m: 0 },
    ],
    PAL = ["#cfe4ff", "#ffd3cd", "#d2f3d6", "#fff0b8", "#ffdcf0", "#ffe0c2"];
  const SIZE = [
    [5, 5],
    [5, 6],
    [6, 6],
    [6, 6],
    [6, 7],
    [7, 7],
  ];
  const KIT =
    '<path d="M8 6v9a4 4 0 0 0 4 4v15M16 6v9a4 4 0 0 1-4 4M12 6v9M29 34V6c-6 3-7 10-6 16h6" fill="none" stroke="#1d1238" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
  const face = (t) =>
    t.k == "bed"
      ? mon(t.m)
      : `<svg viewBox="0 0 40 40" aria-hidden="true">${t.k == "kitchen" ? KIT : '<g transform="translate(1 1) scale(.475)">' + F.sofa.s + "</g>"}</svg>`;
  /* one way to fit the furniture into w by h (m: only these squares), or null */
  const pack = ({ w, h, m }, items) => {
    const g = Array.from({ length: w * h }, (_, i) => (m && !m.has((i % w) + "," + ((i / w) | 0)) ? 1 : 0)),
      L = items.map((f, j) => ({ f, j })).sort((a, b) => F[b.f].c.length - F[a.f].c.length),
      out = [];
    let n = 0;
    const go = (i) => {
      if (i == L.length) return true;
      const { f, j } = L[i],
        R = F[f].c.length == 1 ? [0] : F[f].h == 1 ? [0, 1] : [0, 1, 2, 3];
      for (const r of R) {
        const t = turn(f, r);
        for (let y = 0; y + t.h <= h; y++)
          for (let x = 0; x + t.w <= w; x++) {
            if (++n > 6000) return false;
            const q = t.c.map(([a, b]) => (y + b) * w + x + a);
            if (q.some((p) => g[p])) continue;
            q.forEach((p) => (g[p] = 1));
            out.push({ j, x, y, r });
            if (go(i + 1)) return true;
            out.pop();
            q.forEach((p) => (g[p] = 0));
          }
      }
      return false;
    };
    return go(0) ? out : null;
  };
  MB.game({
    id: "rooms",
    cat: "plan",
    n: "בית למפלצות",
    sh: "בונים חדרים ומסדרים בהם רהיטים.",
    how: "גוררים אצבע ובונים חדר, בוחרים של מי הוא, ואז גוררים פנימה את הרהיטים. אפשר גם לצייר חדר בצורה חופשית. נגיעה ברהיט מסובבת אותו. משאירים מסדרון מהכניסה.",
    m: { c: 5, s: 2, e: 1, m: 1 },
    tw: [
      "שני חדרים ומסדרון",
      "שלושה חדרים ורהיטים פינתיים",
      "צפוף יותר, ולשכנים יש בקשה",
      "נוסף מטבחון. כדאי לנסות ציור חופשי",
      "מטבחון, סלון ויותר בקשות",
      "שישה חללים. כל משבצת חשובה",
    ],
    tips: [
      "רהיט לא נכנס? סובבו אותו",
      "קודם הרהיט הגדול, ואז הקטנים",
      "ספרו משבצות לפני שבונים חדר",
      "מי שצריכים להיות צמודים, קודם הם",
    ],
    aid: "רואים מיד אילו בקשות מתקיימות, ומתאר של חדר אחד",
    both: [
      ["קודם הדברים הגדולים", "הרהיט הגדול נכנס ראשון", "קודם המשימה הגדולה, ואז הקטנות"],
      ["לא נכנס? משנים זווית", "סובבו לפני שמגדילים חדר", "תקועים? נסו סדר אחר"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return (() => {
        const r = (x, y, w, h, c) =>
            `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${c}" stroke="${K0}" stroke-width="6"/>`,
          f = (k, x, y, t = 0, u = 44) => {
            const q = turn(k, t);
            return S.put(art(k, t), x, y, q.w * u, q.h * u);
          };
        return S.stage(
          "#ffe08a",
          r(8, 8, 142, 174, PAL[0]),
          r(188, 8, 104, 84, PAL[1]),
          r(188, 104, 104, 78, PAL[2]),
          f("bed", 14, 14),
          f("closet", 102, 14),
          f("desk", 14, 90),
          f("sofa", 192, 10, 0, 38),
          f("counter", 192, 104, 0, 38),
          S.who(ME[0], 66, 62, 86),
          S.who(ME[1], 168, 86, 74),
        );
      })();
    },
    demo: () => {
      const S = MB.art.scene,
        g =
          '<path d="M60 14h180v150H60z" fill="#f4ead6"/>' +
          S.line(
            "M96 14v150M132 14v150M168 14v150M204 14v150M60 51h180M60 88h180M60 125h180",
            "#dfcfae",
            2,
            'stroke-linecap="butt"',
          ),
        r = (x, y, w, h, c, o = "") =>
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="${K0}" stroke-width="5" ${o}/>`,
        f = (k, x, y, t = 0) => {
          const q = turn(k, t);
          return S.put(art(k, t), x, y, q.w * 36, q.h * 36);
        },
        door = '<path d="M134 158h32v12h-32z" fill="#ffc928" stroke="#1d1238" stroke-width="3"/>';
      return [
        [S.stage("#4f6410", g, door, r(62, 16, 70, 108, "#fff"), S.hand(134, 122)), "גוררים אצבע ובונים חדר"],
        [
          S.stage(
            "#4f6410",
            g,
            door,
            `<path d="M66 28q0-10 12-10h72q14 0 14 14v8q0 12-12 12h-20v60q0 12-12 12H78q-12 0-12-12z" fill="#fff" stroke="${K0}" stroke-width="5"/>`,
            S.box(186, 128, 92, 40, "#ffe08a"),
            S.say("חופשי", 232, 155, 19),
            S.hand(166, 46),
          ),
          "רוצים צורה אחרת? לוחצים ״מלבן״ ועוברים לציור חופשי",
        ],
        [
          S.stage(
            "#4f6410",
            S.box(30, 30, 110, 120, PAL[0], `stroke="${K0}" stroke-width="5"`),
            S.say("של מי?", 85, 100, 24),
            S.box(166, 30, 104, 56, "#fff"),
            S.who(ME[0], 180, 33, 42),
            S.box(166, 96, 104, 56, "#fff"),
            S.who(ME[1], 180, 99, 42),
            S.hand(238, 66),
          ),
          "בוחרים של מי החדר",
        ],
        [
          S.stage(
            "#4f6410",
            r(40, 20, 78, 114, PAL[0]),
            S.put(art("desk", 0), 43, 23, 72, 72),
            S.put(art("closet", 0), 43, 95, 36, 36),
            `<g class="go1" style="--x:-100px;--y:30px">${S.put(art("bed", 1), 180, 24, 36, 72)}</g>`,
            S.hand(206, 78, "left"),
            S.say("נגיעה = סיבוב", 222, 168, 17, "#ffc928"),
          ),
          "גוררים רהיטים פנימה. נגיעה מסובבת אותם",
        ],
        [
          S.stage(
            "#4f6410",
            g,
            door,
            `<path d="M134 16h32v142h-32z" fill="#ffc92899"/>`,
            r(62, 16, 70, 108, PAL[0]),
            f("bed", 61, 16, 1),
            f("closet", 97, 16),
            r(168, 53, 70, 72, PAL[1]),
            f("desk", 167, 54),
          ),
          "משאירים מסדרון מהכניסה אל כל החדרים",
        ],
      ];
    },
    goals: [2, 2, 2, 2, 3, 3],
    css: `
.rm{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) 98px auto;gap:7px;text-align:center;position:relative;touch-action:none}
.wh{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;min-height:30px;align-items:center;font-weight:900;font-size:15px}.wh span{display:flex;align-items:center;gap:2px;border-radius:11px;background:var(--s1);color:var(--on);padding:1px 7px 1px 4px;border:2.5px solid transparent}.wh svg{width:25px;height:29px}.wh .y{background:#7CCF98;color:var(--ink)}.wh .n{border-color:var(--red);background:#F0A196;color:var(--ink)}
.wr{display:grid;place-items:center;min-height:0;touch-action:none}.pt{position:relative;direction:ltr;background:#f4ead6;border-radius:8px;box-shadow:0 0 0 5px #1d1238,0 9px 0 #0004}.pt>*{position:absolute;left:0;top:0;pointer-events:none}.pt svg{overflow:visible}
.ro>svg{position:absolute;left:0;top:0}.ro.bad{animation:sh .3s 3}.ro.bad .wl{stroke:#d92f1c}.ro .q{position:absolute;width:40px;height:40px;display:grid;place-items:center;font-weight:900;font-size:30px}.ro .bg{position:absolute;opacity:.45}.ro .fu{position:absolute}.ro .fu svg,.ro .bg svg{width:100%;height:100%}.ro .fu.no svg{animation:sh .25s 2}.ro .hd{position:absolute;width:13px;height:13px;border-radius:50%;background:var(--ac);border:3px solid #1d1238}.ro .dr{position:absolute;background:#ffc928}
.tr{background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:18px;padding:6px;overflow:hidden;display:grid;align-content:center;gap:4px}.tr h3{margin:0;font-size:15px;font-weight:900;line-height:1.1}
.ov{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.ov.two{grid-template-columns:1fr 1fr}.ov button,.ow button{min-height:41px;border-radius:13px;background:var(--s1);color:var(--on);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;gap:3px;padding:1px 3px}.ov .ok{background:#7CCF98;color:var(--ink)}.fc{width:24px;height:29px;flex:none}.fc svg{width:100%;height:100%}.ov em{display:flex;flex-wrap:wrap;gap:1px 3px;align-items:center;justify-content:center}.ov i{display:block;flex:none}.ov i svg{width:100%;height:100%;display:block}
.ow{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}.ow button{min-height:62px}.ow .fc{width:36px;height:43px}
.ow .me{background:var(--s2);outline:3px solid var(--ac);outline-offset:-3px}.ow .hs{background:rgba(108,199,255,.25)}.cc{display:grid;grid-template-columns:62px minmax(0,1fr);gap:7px;align-items:center}.sw{height:84px;border-radius:14px;background:var(--s1);color:var(--on);border:1px solid var(--line);font-weight:900;font-size:14px;display:grid;place-content:center;justify-items:center;gap:2px}.sw .fc{width:34px;height:41px}
.it{display:flex;gap:9px;justify-content:center;align-items:center;min-height:82px;flex-wrap:wrap}.it div{touch-action:none;cursor:grab;padding:4px;margin:-4px}.it svg{width:100%;height:100%;pointer-events:none;display:block}
#gh{position:absolute;left:0;top:0;z-index:9;pointer-events:none;filter:drop-shadow(0 8px 5px #0007)}#gh svg{width:100%;height:100%}
.bt{display:grid;grid-template-columns:1fr 1fr 1.25fr;gap:7px}#md{display:flex;align-items:center;justify-content:center;gap:6px}#md svg{width:25px;height:25px;flex:none}#md[aria-pressed=true]{background:var(--ac);color:var(--ink)}.bt button{min-height:52px;border-radius:18px;background:var(--s1);color:var(--on);border:1px solid var(--line);font-weight:900;font-size:17px;box-shadow:0 5px 0 #0005}.bt .go{background:var(--ac);color:var(--ink);font-size:19px}.bt button:active{transform:translateY(4px);box-shadow:none}.bt button:disabled{opacity:.45;cursor:default}`,
    start(G) {
      const { $, at, rest, press, again, hit, miss, K, hlp, paused, tone } = G.kit,
        D = (G.d = { first: 0, all: 0 });
      $("game").innerHTML =
        '<div class="rm" id="rm"><div class="wh" id="wh"></div><div class="wr" id="wr"><div class="pt" id="pt"></div></div><div class="tr" id="tr"></div><div class="bt"><button id="md" aria-pressed="false"></button><button id="del">למחוק</button><button class="go" id="run">לבדוק</button></div><div id="gh" hidden></div></div>';
      let W, H, Z; /* a room is a box, or a box with m: the set of its own squares when it has another shape */
      const cells = (r) => {
          const o = [];
          for (let y = 0; y < r.h; y++)
            for (let x = 0; x < r.w; x++) if (!r.m || r.m.has(x + "," + y)) o.push((y + r.y) * W + x + r.x);
          return o;
        },
        hits = (a, b) => {
          const s = new Set(cells(a));
          return cells(b).some((c) => s.has(c));
        };
      const mk = (c) => {
        const X = c.map((i) => i % W),
          Y = c.map((i) => (i / W) | 0),
          x = Math.min(...X),
          y = Math.min(...Y),
          w = Math.max(...X) - x + 1,
          h = Math.max(...Y) - y + 1;
        return {
          x,
          y,
          w,
          h,
          m: w * h == c.length ? null : new Set(c.map((i) => (i % W) - x + "," + (((i / W) | 0) - y))),
        };
      };
      /* the biggest connected part */
      const whole = (c) => {
        const s = new Set(c);
        let best = [];
        while (s.size) {
          const q = [s.values().next().value];
          s.delete(q[0]);
          for (const p of q)
            for (const n of near(p))
              if (s.has(n)) {
                s.delete(n);
                q.push(n);
              }
          if (q.length > best.length) best = q;
        }
        return best;
      };
      /* the outline as a path with round corners */
      const edge = (r, rad) => {
        const s = new Set(cells(r)),
          nx = new Map();
        const add = (a, b) => nx.set(a, [...(nx.get(a) || []), b]),
          k = (x, y) => x + "," + y;
        for (const c of s) {
          const x = c % W,
            y = (c / W) | 0;
          if (!y || !s.has(c - W)) add(k(x, y), k(x + 1, y));
          if (x == W - 1 || !s.has(c + 1)) add(k(x + 1, y), k(x + 1, y + 1));
          if (y == H - 1 || !s.has(c + W)) add(k(x + 1, y + 1), k(x, y + 1));
          if (!x || !s.has(c - 1)) add(k(x, y + 1), k(x, y));
        }
        let d = "";
        while (nx.size) {
          const a = nx.keys().next().value,
            L = [];
          let p = a;
          do {
            const o = nx.get(p),
              q = o.pop();
            if (!o.length) nx.delete(p);
            L.push(p.split(",").map(Number));
            p = q;
          } while (p != a && nx.has(p));
          const P = L.filter((q, i) => {
            const b = L[(i + L.length - 1) % L.length],
              n = L[(i + 1) % L.length];
            return (q[0] - b[0]) * (n[1] - q[1]) != (q[1] - b[1]) * (n[0] - q[0]);
          });
          P.forEach((q, i) => {
            const b = P[(i + P.length - 1) % P.length],
              n = P[(i + 1) % P.length],
              g = (u) => {
                const l = Math.hypot(u[0] - q[0], u[1] - q[1]);
                return [(q[0] + ((u[0] - q[0]) / l) * rad) * Z, (q[1] + ((u[1] - q[1]) / l) * rad) * Z];
              },
              A = g(b),
              B = g(n);
            d += `${i ? "L" : "M"}${A.map((v) => v.toFixed(1))}Q${q[0] * Z},${q[1] * Z} ${B.map((v) => v.toFixed(1))}`;
          });
          d += "Z";
        }
        return d;
      };
      const touch = (a, b) => {
        const s = new Set(cells(b));
        return cells(a).some((c) => near(c).some((n) => s.has(n)));
      };
      const near = (c) => {
        const x = c % W,
          y = (c / W) | 0,
          o = [];
        if (x) o.push(c - 1);
        if (x < W - 1) o.push(c + 1);
        if (y) o.push(c - W);
        if (y < H - 1) o.push(c + W);
        return o;
      };
      const hall = (rs) => {
        const no = new Set(rs.flatMap(cells)),
          s = new Set();
        if (no.has(D.in)) return s;
        const q = [D.in];
        s.add(D.in);
        while (q.length)
          for (const n of near(q.pop()))
            if (!no.has(n) && !s.has(n)) {
              s.add(n);
              q.push(n);
            }
        return s;
      };
      const RULE = {
        near: { t: "צמודים", f: (a, b) => touch(a, b) },
        far: { t: "לא צמודים", f: (a, b) => !touch(a, b) },
        top: { t: "למעלה", f: (a) => a.y == 0 },
        corner: {
          t: "בפינה",
          f: (a) => cells(a).some((c) => (c % W == 0 || c % W == W - 1) && (c < W || c >= W * (H - 1))),
        },
        gate: { t: "ליד הכניסה", f: (a) => near(D.in).some((c) => cells(a).includes(c)) },
        away: { t: "רחוק מהכניסה", f: (a) => a.y + a.h <= H - 3 },
      };
      /* builds a house that works first, and only then asks for it */
      const make = (k) => {
        [W, H] = SIZE[k];
        const n = [2, 3, 3, 4, 5, 6][k];
        for (;;) {
          const c = W == 5 ? 2 : 2 + rnd(W - 4),
            R = [];
          D.in = (H - 1) * W + c;
          let y0 = 0,
            m = n;
          if (k > 1 && k < 5 && rnd(2)) {
            R.push({ x: 0, y: 0, w: W - rnd(2), h: 2 });
            y0 = 2;
            m--;
          }
          const l = Math.max(1, Math.min(m - 1, Math.round(m / 2) - (m % 2 ? rnd(2) : 0))),
            strip = (x, w, q) => {
              let y = y0,
                left = H - y0;
              for (let i = 0; i < q; i++) {
                const mx = left - 2 * (q - 1 - i);
                if (mx < 2) return false;
                const h = i == q - 1 ? left : 2 + rnd(mx - 1);
                R.push({ x, y, w, h });
                y += h;
                left -= h;
              }
              return true;
            };
          if (!strip(0, c, l) || !strip(c + 1, W - c - 1, m - l)) continue;
          /* bent rooms: one room gives its neighbour some squares away from the corridor */
          if (k > 2)
            for (const A of [...R])
              for (const B of [...R]) {
                if (A.m || B.m || A.x != B.x || A.w != B.w || B.y != A.y + A.h || A.w < 2 || rnd(2)) continue;
                const t = 1 + rnd(A.w - 1),
                  lf = A.x < c,
                  gv = cells(B).filter((q) => ((q / W) | 0) == B.y && (lf ? q % W < A.x + t : q % W >= A.x + A.w - t)),
                  a = mk([...cells(A), ...gv]),
                  b = mk(cells(B).filter((q) => !gv.includes(q)));
                Object.assign(A, a);
                Object.assign(B, b);
              }
          shuf(R);
          const kinds = Array(n).fill("bed");
          if (k > 2) kinds[0] = "kitchen";
          if (k > 3) kinds[1] = "living";
          const ms = shuf([...ME]),
            fill = [0.55, 0.66, 0.76, 0.8, 0.86, 0.92][k],
            sz = (q) => q.reduce((a, f) => a + F[f].c.length, 0);
          const T = R.map((r, i) => {
            const t = { k: kinds[i], m: ms[i], it: [...KIND[kinds[i]].must] },
              A = cells(r).length;
            if (!pack(r, t.it)) return null;
            for (const f of shuf([...KIND[t.k].more])) {
              if (t.it.length >= [3, 3, 4, 4, 5, 5][k] || sz([...t.it, f]) > A * fill + 0.01) continue;
              if (pack(r, [...t.it, f])) t.it.push(f);
            }
            return t;
          });
          if (T.includes(null)) continue;
          const all = [];
          for (let a = 0; a < n; a++) {
            for (let b = a + 1; b < n; b++) all.push({ r: touch(R[a], R[b]) ? "near" : "far", a, b });
            for (const q of ["top", "corner", "gate", "away"]) if (RULE[q].f(R[a])) all.push({ r: q, a });
          }
          const want = [0, 0, 1, 2, 3, 4][k],
            ru = [],
            cnt = {};
          for (const q of shuf(all).sort((x, y) => (y.r == "near") - (x.r == "near"))) {
            if (ru.length >= want) break;
            if (
              (cnt[q.r] || 0) >= (q.r == "near" ? 1 : q.r == "far" ? 2 : 1) ||
              ru.some((o) => o.a == q.a && o.b == null && q.b == null)
            )
              continue;
            cnt[q.r] = (cnt[q.r] || 0) + 1;
            ru.push(q);
          }
          if (ru.length < want) continue;
          D.T = T;
          D.sol = R;
          D.ru = ru;
          return;
        }
      };
      /* D.R: rooms {x,y,w,h,o: whose, it: placed furniture {j,x,y,r}}, furniture measured from the room's own corner */
      const own = (i) => D.R.find((r) => r.o == i),
        f1 = (r, p) => D.T[r.o].it[p.j],
        sq = (r, p) => turn(f1(r, p), p.r).c.map(([a, b]) => [p.x + a, p.y + b]);
      const inr = (r, x, y) => x >= 0 && y >= 0 && x < r.w && y < r.h && (!r.m || r.m.has(x + "," + y));
      const free = (r, p) => {
        const used = new Set(r.it.filter((q) => q.j != p.j).flatMap((q) => sq(r, q).map(String)));
        return sq(r, p).every(([x, y]) => inr(r, x, y) && !used.has(x + "," + y));
      };
      const full = (r) => r && r.o >= 0 && r.it.length == D.T[r.o].it.length,
        left = (r) => D.T[r.o].it.map((_, j) => j).filter((j) => !r.it.some((p) => p.j == j)),
        done = () => D.T.every((_, i) => full(own(i)));
      const deal = () => {
        make(K());
        D.R = [];
        D.sel = D.swap = null;
        D.rot = D.T.map((t) => t.it.map(() => 0));
        D.all++;
        D.try = 0;
        D.ghost = hlp() > 1 ? 0 : -1;
        D.wrong = new Set();
        D.st = "plan";
        D.wh = 0;
        draw();
        size();
        draw();
      };
      const size = () => {
        const r = $("wr");
        D.wh = r.clientHeight;
        Z = Math.floor(Math.min((r.clientWidth - 12) / W, (r.clientHeight - 20) / H, 64));
        $("pt").style.width = W * Z + "px";
        $("pt").style.height = H * Z + "px";
      };
      const met = (q) => {
        const a = own(q.a),
          b = q.b == null ? 1 : own(q.b);
        return a && b ? RULE[q.r].f(a, b) : null;
      };
      /* the middle of a room: of its box, or of the square nearest to its centre */
      const heart = (r) => {
        if (!r.m) return [r.x + r.w / 2, r.y + r.h / 2];
        const c = cells(r).map((i) => [(i % W) + 0.5, ((i / W) | 0) + 0.5]),
          x = c.reduce((a, p) => a + p[0], 0) / c.length,
          y = c.reduce((a, p) => a + p[1], 0) / c.length;
        return c.sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y))[0];
      };
      const draw = () => {
        const hl = hall(D.R),
          plan = D.st == "plan";
        $("wh").innerHTML = D.ru.length
          ? D.ru
              .map((q, i) => {
                const v = met(q),
                  c = D.wrong.has(i) && v !== true ? "n" : (hlp() || D.wrong.size) && v ? "y" : "";
                return `<span class="${c}">${face(D.T[q.a])}${q.b != null ? face(D.T[q.b]) : ""}${RULE[q.r].t}</span>`;
              })
              .join("")
          : "משאירים מסדרון מהכניסה לכל חדר";
        if (Z) {
          let o = `<svg width="${W * Z}" height="${H * Z}">${Array.from({ length: W * H }, (_, i) => `<rect x="${(i % W) * Z + 1.5}" y="${((i / W) | 0) * Z + 1.5}" width="${Z - 3}" height="${Z - 3}" rx="6" fill="${D.R.length && hl.has(i) ? "#ffe08a" : "#e9dabb"}"/>`).join("")}<path d="M${(D.in % W) * Z + 7} ${H * Z - 3}h${Z - 14}v9h-${Z - 14}z" fill="#ffc928" stroke="${K0}" stroke-width="3"/><path d="M${((D.in % W) + 0.5) * Z} ${H * Z - 9}v-${Z * 0.42}m-8 9l8-9 8 9" fill="none" stroke="${K0}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
          if (D.ghost >= 0 && !own(D.ghost)) {
            const r = D.sol[D.ghost];
            const [gx, gy] = heart(r);
            o += `<svg width="${W * Z}" height="${H * Z}"><path d="${edge(r, 0.16)}" fill="none" stroke="${K0}" stroke-width="4" stroke-dasharray="9 8"/></svg><div style="left:${gx * Z - Z * 0.45}px;top:${gy * Z - Z * 0.5}px;width:${Z * 0.9}px;height:${Z}px">${face(D.T[D.ghost]).replace("<svg ", '<svg width="100%" height="100%" ')}</div>`;
          }
          D.R.forEach((r, i) => {
            const s = r == D.sel && plan,
              ed = edge(r, r.fr ? 0.48 : r.m ? 0.3 : 0.12);
            let d = "";
            for (const c of cells(r)) {
              const q = near(c).find((n) => hl.has(n));
              if (q != null) {
                const v = q - c,
                  x = (c % W) - r.x,
                  y = ((c / W) | 0) - r.y,
                  side = ((q / W) | 0) == ((c / W) | 0);
                d = side
                  ? `M${(x + (v > 0 ? 1 : 0)) * Z} ${(y + 0.27) * Z}v${Z * 0.46}`
                  : `M${(x + 0.27) * Z} ${(y + (v > 0 ? 1 : 0)) * Z}h${Z * 0.46}`;
                break;
              }
            }
            const [cx, cy] = heart(r),
              m = r.m ? Z * 1.15 : Math.min(r.w, r.h) * Z * 0.6;
            o += `<div class="ro" id="r${i}" style="left:${r.x * Z}px;top:${r.y * Z}px;width:${r.w * Z}px;height:${r.h * Z}px;z-index:${s ? 2 : 1}"><svg width="${r.w * Z}" height="${r.h * Z}"><g transform="translate(${-r.x * Z} ${-r.y * Z})">${s ? `<path d="${ed}" fill="none" stroke="#ffc928" stroke-width="13" stroke-linejoin="round"/>` : ""}<path class="wl" d="${ed}" fill="${r.o < 0 ? "#fff" : PAL[r.o]}" stroke="${K0}" stroke-width="5" stroke-linejoin="round"/></g>${d ? `<path d="${d}" stroke="#ffc928" stroke-width="7"/>` : ""}</svg>${r.o < 0 ? `<b class="q" style="left:${(cx - r.x) * Z - 20}px;top:${(cy - r.y) * Z - 20}px">?</b>` : `<div class="bg" style="left:${(cx - r.x) * Z - m * 0.425}px;top:${(cy - r.y) * Z - m / 2}px;width:${m * 0.85}px;height:${m}px">${face(D.T[r.o])}</div>`}${r.it
              .map((p) => {
                const t = turn(f1(r, p), p.r);
                return D.dg?.r == r && D.dg.j == p.j
                  ? ""
                  : `<div class="fu" id="u${i}_${p.j}" style="left:${p.x * Z + 3}px;top:${p.y * Z + 3}px;width:${t.w * Z - 6}px;height:${t.h * Z - 6}px">${art(f1(r, p), p.r)}</div>`;
              })
              .join("")}${
              s && !r.m
                ? [
                    [0, 0],
                    [1, 0],
                    [0, 1],
                    [1, 1],
                  ]
                    .map(
                      ([a, b]) => `<div class="hd" style="left:${a * r.w * Z - 9}px;top:${b * r.h * Z - 9}px"></div>`,
                    )
                    .join("")
                : ""
            }</div>`;
          });
          $("pt").innerHTML = o + '<svg id="mk"></svg>';
        }
        tray();
        $("del").disabled = !plan || !D.sel;
        $("run").disabled = !plan || !done();
      };
      /* the tray follows the work: everyone's list, then whose room it is, then the furniture still outside */
      const tray = () => {
        const s = D.st == "plan" ? D.sel : null,
          un = D.T.map((_, i) => i).filter((i) => !own(i)),
          key = !s ? "a" : s.o < 0 || D.swap == s ? "b" : "c",
          el = $("tr");
        if (key == "b") {
          el.innerHTML = `<h3>${s.o < 0 ? "של מי החדר?" : "למי להעביר את החדר?"}</h3><div class="ow">${(s.o < 0 ? un : D.T.map((_, i) => i)).map((i) => `<button data-o="${i}" class="${i == s.o ? "me" : own(i) ? "hs" : ""}" aria-label="${KIND[D.T[i].k].n || "מפלצת"}"><span class="fc">${face(D.T[i])}</span></button>`).join("")}</div>`;
          return;
        }
        if (key == "c") {
          const l = left(s),
            sw = `<button class="sw" id="sw" aria-label="להחליף דייר"><span class="fc">${face(D.T[s.o])}</span>להחליף</button>`;
          if (!l.length) {
            el.innerHTML = `<div class="cc">${sw}<h3>הכול בפנים!</h3></div>`;
            return;
          }
          {
            let u = 27;
            const wide = l.reduce((a, j) => a + turn(D.T[s.o].it[j], D.rot[s.o][j]).w * u + 9, 0);
            if (wide > 232) u *= 232 / wide;
            el.innerHTML = `<div class="cc">${sw}<div class="it">${l
              .map((j) => {
                const f = D.T[s.o].it[j],
                  r = D.rot[s.o][j],
                  t = turn(f, r);
                return `<div data-j="${j}" role="button" aria-label="${F[f].n}" style="width:${t.w * u + 8}px;height:${t.h * u + 8}px">${art(f, r)}</div>`;
              })
              .join("")}</div></div>`;
            return;
          }
        }
        el.innerHTML = `<div class="ov ${D.T.length == 2 || D.T.length == 4 ? "two" : ""}">${D.T.map((t, i) => `<button data-r="${i}" class="${full(own(i)) ? "ok" : ""}" aria-label="${KIND[t.k].n || "חדר"}: ${t.it.map((f) => F[f].n).join(", ")}"><span class="fc">${face(t)}</span><em>${t.it.map((f) => `<i style="width:${F[f].w * 11}px;height:${F[f].h * 11}px">${art(f, 0)}</i>`).join("")}</em></button>`).join("")}</div>`;
      };
      const ok = () => D.st == "plan" && !G.busy && !paused(),
        fits = (n, r) =>
          n.x >= 0 &&
          n.y >= 0 &&
          n.x + n.w <= W &&
          n.y + n.h <= H &&
          n.w > 0 &&
          n.h > 0 &&
          !cells(n).includes(D.in) &&
          D.R.every((q) => q == r || !hits(q, n));
      const pos = (e) => {
          const r = $("pt").getBoundingClientRect();
          return [(e.clientX - r.left) / Z, (e.clientY - r.top) / Z];
        },
        cl = (v, m) => Math.max(0, Math.min(m - 1, Math.floor(v)));
      /* room changed: furniture keeps its place on the plot, and what is now outside goes back to the tray */
      const shape = (r, n) => {
        const dx = n.x - r.x,
          dy = n.y - r.y,
          mv = n.move;
        delete n.move;
        if (!mv) r.it = r.it.map((p) => ({ ...p, x: p.x - dx, y: p.y - dy }));
        Object.assign(r, n);
        if (!mv) r.it = r.it.filter((p) => sq(r, p).every(([x, y]) => inr(r, x, y)));
      };
      /* squares caught by a free line: everything it goes around, or, if it is just a stroke, everything it passes over */
      const caught = (p) => {
        const o = [],
          bad = new Set([D.in, ...D.R.flatMap(cells)]),
          run = new Set();
        p.forEach(([x, y], i) => {
          const [u, v] = p[i - 1] || [x, y];
          for (let t = 0; t <= 1; t += 0.1) run.add(cl(v + (y - v) * t, H) * W + cl(u + (x - u) * t, W));
        });
        for (let c = 0; c < W * H; c++) {
          const X = (c % W) + 0.5,
            Y = ((c / W) | 0) + 0.5;
          let s = false;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++)
            if (p[i][1] > Y != p[j][1] > Y && X < ((p[j][0] - p[i][0]) * (Y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
              s = !s;
          if (s) o.push(c);
        }
        return whole((o.length > 2 ? o : [...run]).filter((c) => !bad.has(c)));
      };
      const LIFT = 30;
      let a = null;
      const ghost = (e) => {
        const g = $("gh"),
          t = turn(a.f, a.rot),
          b = $("rm").getBoundingClientRect(),
          p = $("pt").getBoundingClientRect(),
          x = e.clientX,
          y = e.clientY - (e.pointerType == "mouse" ? 0 : LIFT);
        g.hidden = false;
        g.style.width = t.w * Z - 4 + "px";
        g.style.height = t.h * Z - 4 + "px";
        g.style.transform = `translate(${x - b.left - (t.w * Z) / 2}px,${y - b.top - (t.h * Z) / 2}px)`;
        if (a.shown != a.rot) {
          g.innerHTML = art(a.f, a.rot);
          a.shown = a.rot;
        }
        /* nearest place in the room, up to one square away */
        const r = a.r,
          fx = (x - p.left) / Z - t.w / 2 - r.x,
          fy = (y - p.top) / Z - t.h / 2 - r.y;
        a.to = null;
        let m = 1.25;
        for (let i = 0; i <= r.w - t.w; i++)
          for (let j = 0; j <= r.h - t.h; j++) {
            const d = Math.hypot(i - fx, j - fy);
            if (d < m && free(r, { j: a.j, x: i, y: j, r: a.rot })) {
              m = d;
              a.to = [i, j];
            }
          }
        $("mk").innerHTML = a.to
          ? t.c
              .map(
                ([u, v]) =>
                  `<rect x="${(r.x + a.to[0] + u) * Z + 3}" y="${(r.y + a.to[1] + v) * Z + 3}" width="${Z - 6}" height="${Z - 6}" rx="7" fill="#0c8a4d77" stroke="#0c8a4d" stroke-width="3"/>`,
              )
              .join("")
          : "";
      };
      const spin = (r, p) => {
        for (let q = 1; q < 4; q++)
          for (const [x, y] of [
            [0, 0],
            [-1, 0],
            [0, -1],
            [-1, -1],
            [1, 0],
            [0, 1],
            [1, 1],
          ]) {
            const n = { ...p, x: p.x + x, y: p.y + y, r: (p.r + q) % 4 };
            if (F[f1(r, p)].c.length > 1 && free(r, n)) {
              Object.assign(p, n);
              D.rot[r.o][p.j] = n.r;
              tone(620, 0.07, "sine", 0.1);
              return draw();
            }
          }
        tone(200, 0.1, "sine", 0.1);
        const el = $("u" + D.R.indexOf(r) + "_" + p.j);
        if (el) again(el, "no");
      };
      const rm = $("rm");
      rm.onpointerdown = (e) => {
        if (D.st == "done") return G.adv?.();
        if (!ok() || a || e.target.closest(".bt")) return;
        if (e.target.closest("#wr")) D.swap = null;
        const it = e.target.closest("[data-j]");
        if (it) {
          const r = D.sel,
            j = +it.dataset.j;
          a = { m: "item", r, j, f: D.T[r.o].it[j], rot: D.rot[r.o][j], x0: e.clientX, y0: e.clientY, tray: 1 };
        } else if (e.target.closest("#wr")) {
          const [x, y] = pos(e);
          if (x < -0.5 || y < -0.5 || x > W + 0.5 || y > H + 0.5) return;
          const s = D.sel;
          let c = null;
          if (s && !s.m)
            for (const [u, v] of [
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
            ])
              if (Math.hypot(s.x + u * s.w - x, s.y + v * s.h - y) < 0.36)
                c = { ax: u ? s.x : s.x + s.w - 1, ay: v ? s.y : s.y + s.h - 1 };
          if (c) a = { m: "size", r: s, ...c };
          else {
            const r = D.R.find((q) => cells(q).includes(cl(y, H) * W + cl(x, W)));
            if (r) {
              const u = Math.floor(x) - r.x,
                v = Math.floor(y) - r.y,
                p = r.it.find((q) => sq(r, q).some(([i, j]) => i == u && j == v));
              const was = D.sel;
              D.sel = r;
              if (p) a = { m: "item", r, j: p.j, f: f1(r, p), rot: p.r, p, x0: e.clientX, y0: e.clientY };
              else a = { m: "move", r, dx: u, dy: v, c: cl(y, H) * W + cl(x, W), was };
            } else if (D.fr) a = { m: "line", p: [[x, y]], c: cl(y, H) * W + cl(x, W) };
            else {
              D.sel = null;
              const n = { x: cl(x, W), y: cl(y, H), w: 1, h: 1, o: -1, it: [] };
              if (D.R.length < D.T.length && fits(n)) {
                a = { m: "size", r: n, ax: n.x, ay: n.y, fresh: 1 };
                D.R.push(n);
                D.sel = n;
              }
            }
          }
          draw();
        }
        if (a)
          try {
            rm.setPointerCapture(e.pointerId);
          } catch (q) {}
      };
      rm.onpointermove = (e) => {
        if (!a) return;
        if (!ok()) {
          a = null;
          D.dg = null;
          $("gh").hidden = true;
          return;
        }
        if (a.m == "item") {
          if (!a.on) {
            if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 9) return;
            a.on = true;
            D.dg = a.p ? a : null;
            if (a.p) draw();
            else {
              const q = $("tr").querySelector(`[data-j="${a.j}"]`);
              if (q) q.style.opacity = 0.25;
            }
            tone(440, 0.05, "sine", 0.08);
          }
          return ghost(e);
        }
        if (a.m == "line") {
          const q = pos(e),
            l = a.p[a.p.length - 1];
          if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 0.08) return;
          a.p.push(q);
          if (D.R.length < D.T.length)
            $("mk").innerHTML =
              caught(a.p)
                .map(
                  (c) =>
                    `<rect x="${(c % W) * Z + 2}" y="${((c / W) | 0) * Z + 2}" width="${Z - 4}" height="${Z - 4}" rx="7" fill="#fffc"/>`,
                )
                .join("") +
              `<polyline points="${a.p.map((v) => v.map((t) => (t * Z).toFixed(1)).join()).join(" ")}" fill="none" stroke="${K0}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
          return;
        }
        const [x, y] = pos(e),
          r = a.r;
        let n;
        if (a.m == "move")
          n = {
            x: Math.max(0, Math.min(W - r.w, Math.floor(x) - a.dx)),
            y: Math.max(0, Math.min(H - r.h, Math.floor(y) - a.dy)),
            w: r.w,
            h: r.h,
            m: r.m,
            move: 1,
          };
        else {
          const u = cl(x, W),
            v = cl(y, H);
          n = {
            x: Math.min(u, a.ax),
            y: Math.min(v, a.ay),
            w: Math.abs(u - a.ax) + 1,
            h: Math.abs(v - a.ay) + 1,
            m: null,
          };
        }
        const same = (q) => q.x == r.x && q.y == r.y && q.w == r.w && q.h == r.h;
        if (same(n)) return;
        if (!fits(n, r)) {
          if (a.m != "size") return;
          const h = { ...n, h: r.h, y: r.y },
            v = { ...n, w: r.w, x: r.x };
          n = fits(h, r) ? h : fits(v, r) ? v : null;
          if (!n || same(n)) return;
        }
        shape(r, n);
        a.went = 1;
        tone(480 + n.w * n.h * 12, 0.04, "sine", 0.07);
        draw();
      };
      rm.onpointerup = rm.onpointercancel = (e) => {
        const b = a;
        a = null;
        D.dg = null;
        if (!b) return;
        $("gh").hidden = true;
        if (b.m == "item") {
          if (!b.on) {
            if (b.p) spin(b.r, b.p);
            else {
              D.rot[b.r.o][b.j] = (b.rot + 1) % 4;
              tone(620, 0.07, "sine", 0.1);
              draw();
            }
            return;
          }
          const r = b.r,
            i = r.it.findIndex((p) => p.j == b.j);
          if (b.to) {
            if (i >= 0) r.it.splice(i, 1);
            r.it.push({ j: b.j, x: b.to[0], y: b.to[1], r: b.rot });
            tone(760, 0.09, "triangle", 0.13);
            if (full(r)) {
              tone(988, 0.16, "triangle", 0.12, 0.09);
              D.sel = null;
            }
          } else if (i >= 0 && b.p) {
            const [x, y] = pos(e);
            if (!(x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)) {
              r.it.splice(i, 1);
              D.sel = r;
            } else tone(200, 0.1, "sine", 0.1);
          } else tone(200, 0.1, "sine", 0.1);
          return draw();
        }
        /* free mode: a line makes a room, a tap adds or takes away one square of the chosen room */
        if (b.m == "line") {
          const far =
            (b.p.length > 2 &&
              Math.hypot(b.p[b.p.length - 1][0] - b.p[0][0], b.p[b.p.length - 1][1] - b.p[0][1]) > 0.3) ||
            b.p.length > 8;
          if (far) {
            const c = D.R.length < D.T.length ? caught(b.p) : [];
            if (c.length > 1) {
              const n = { ...mk(c), fr: 1, o: -1, it: [] };
              D.R.push(n);
              D.sel = n;
              tone(700, 0.09, "triangle", 0.12);
            }
          } else if (D.sel && b.c != D.in && near(b.c).some((n) => cells(D.sel).includes(n))) {
            shape(D.sel, mk([...cells(D.sel), b.c]));
            D.sel.fr = 1;
            tone(560, 0.06, "sine", 0.1);
          } else D.sel = null;
          return draw();
        }
        if (b.m == "move" && D.fr && !b.went && b.was == b.r) {
          const c = cells(b.r).filter((q) => q != b.c);
          if (c.length > 1 && whole(c).length == c.length) {
            shape(b.r, mk(c));
            b.r.fr = 1;
            tone(420, 0.06, "sine", 0.1);
          }
          return draw();
        }
        if (b.fresh && b.r.w * b.r.h < 2) {
          D.R = D.R.filter((r) => r != b.r);
          D.sel = null;
        }
        draw();
      };
      press($("tr"), (e) => {
        if (!ok()) return;
        const o = e.target.closest("[data-o]"),
          q = e.target.closest("[data-r]");
        if (e.target.closest("#sw") && D.sel) {
          D.swap = D.sel;
          tone(520, 0.07, "sine", 0.1);
          return draw();
        }
        /* a new tenant brings their own furniture. if they already had a room, the two trade rooms */
        if (o && D.sel) {
          const n = +o.dataset.o,
            r = D.sel,
            was = r.o;
          D.swap = null;
          if (n != was) {
            const t = own(n);
            if (t) {
              t.o = was;
              t.it = [];
            }
            r.o = n;
            r.it = [];
          }
          tone(700, 0.09, "triangle", 0.12);
          draw();
        } else if (q) {
          const r = own(+q.dataset.r);
          if (r) {
            D.sel = r;
            draw();
          }
        }
      });
      press($("del"), () => {
        if (ok() && D.sel) {
          D.R = D.R.filter((r) => r != D.sel);
          D.sel = null;
          tone(300, 0.08, "sine", 0.1);
          draw();
        }
      });
      const bad = (r, t) => {
        D.st = "done";
        draw();
        const el = $("r" + D.R.indexOf(r));
        again(el, "bad");
        miss(el, t);
        if (G.over) return;
        rest(1300, () => {
          D.st = "plan";
          D.sel = null;
          draw();
        });
      };
      press($("run"), () => {
        if (!ok() || !done()) return;
        D.try++;
        D.wrong = new Set();
        const hl = hall(D.R),
          shut = D.R.find((r) => !cells(r).some((c) => near(c).some((n) => hl.has(n))));
        if (shut) return bad(shut, "איך נכנסים לפה?");
        D.ru.forEach((q, i) => {
          if (!met(q)) D.wrong.add(i);
        });
        if (D.wrong.size) {
          const q = D.ru[[...D.wrong][0]];
          if (D.try > 1) D.ghost = q.a;
          return bad(own(q.a), "ביקשו: " + RULE[q.r].t);
        }
        D.st = "done";
        D.sel = null;
        if (D.try == 1) D.first++;
        draw();
        hit(D.try == 1 ? 30 : 15, $("pt"));
        if (!G.over) rest(1500, deal);
      });
      const mode = () => {
        const b = $("md");
        b.setAttribute("aria-pressed", !!D.fr);
        b.setAttribute("aria-label", "צורת החדר: " + (D.fr ? "חופשית" : "מלבן"));
        b.innerHTML = D.fr
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8c1-6 9-6 9-2s6 2 6 8-5 7-8 5-3 1-6-1-2-6-1-10z"/></svg>חופשי'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"><path d="M4 5h16v14H4z"/></svg>מלבן';
      };
      mode();
      press($("md"), () => {
        if (ok()) {
          D.fr = !D.fr;
          tone(D.fr ? 660 : 520, 0.08, "sine", 0.1);
          mode();
          $("live").textContent = D.fr ? "ציור חופשי. נגיעה מוסיפה או מורידה משבצת" : "חדר מלבני";
        }
      });
      G.start = deal;
      G.up = () => {
        if (D.T && $("wr").clientHeight != D.wh && !a) {
          size();
          draw();
        }
      };
      D.auto = () => {
        D.R = D.sol.map((r, i) => ({ ...r, o: i, it: pack(r, D.T[i].it) }));
        D.sel = null;
        draw();
      };
      G.stat = () => `בתים שהצליחו מיד: ${D.first} מתוך ${D.all}`;
    },
  });
})();
