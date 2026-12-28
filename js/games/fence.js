/* fence: draw a free fenced trail home through open country. visit some kinds, keep off others, go around hedges and ponds, on a limited amount of fence */
(() => {
  const { rnd, pick, shuf, mon } = MB.art,
    K0 = "#1d1238",
    ME = { c: 4, s: 0, e: 2, m: 0 };
  const HOME = `<svg viewBox="0 0 40 40"><path d="M8 19h24v16H8z" fill="#ffc928" stroke="${K0}" stroke-width="2.5"/><path d="M4 21L20 6l16 15z" fill="#e8452c" stroke="${K0}" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 35v-9a4 4 0 0 1 8 0v9z" fill="${K0}"/></svg>`;
  const sig = (m) => [m.c, m.s % 3, m.e, m.h, m.t].join();
  const make = () => ({
    c: pick([0, 1, 2, 3, 5]),
    s: rnd(3),
    e: 1 + rnd(3),
    h: rnd(2),
    t: Math.random() < 0.3 ? 1 : 0,
    m: 0,
  });
  const twin = (m) => {
    const a = { ...m },
      w = pick(["e", "h", "t"]);
    if (w == "e") a.e = (m.e % 3) + 1;
    else a[w] = m[w] ? 0 : 1;
    return a;
  };
  MB.game({
    id: "fence",
    cat: "plan",
    n: "שביל בטוח",
    sh: "בונים שביל מגודר בשטח פתוח.",
    how: "מציירים שביל חופשי עד הבית. עוברים אצל כל מי שחובה, מתרחקים ממי שאסור, ועוקפים שיחים ובריכות. הגדר מספיקה רק לדרך קצרה, אז מתכננים לפני שמציירים.",
    m: { c: 4, s: 0, e: 2, m: 0, t: 1 },
    tw: [
      "שני חברים ומכשול ראשון, ויש גדר רזרבית",
      "יותר סוגים, גם כאלה שלא משנים",
      "יש דומים, והגדר קצרה יותר",
      "עכשיו גם לפי הסדר",
      "שלושה סוגים לפי הסדר, כמעט בלי רזרבה",
      "המון שיחים, והגדר רק לדרך הקצרה",
    ],
    tips: [
      "החליטו על סדר הביקורים לפני הקו הראשון",
      "הסתכלו קודם איפה השיחים חוסמים",
      "נגמרה הגדר? ״צעד אחורה״ מחזיר אותה. חפשו סיבוב מיותר",
      "מי שלא מופיע למעלה לא משנה, אפשר לעבור דרכו",
    ],
    aid: "יותר גדר, והאסורות מסומנות בעיגול",
    both: [
      ["רואים את כל המפה קודם", "מבט על כל השטח, ואז קו", "לפני סידורים, תכננו את הסדר"],
      ["מוותרים על סיבובים מיותרים", "הדרך הקצרה בין החברים", "מה אפשר לאחד לנסיעה אחת?"],
    ],
    cover: () => {
      const S = MB.art.scene;
      return S.stage(
        "#8fd06c",
        S.line("M152 -6v88", "#23663a", 20) + S.line("M152 -6v88", "#3f9a55", 11, 'stroke-dasharray="1 13"'),
        '<ellipse cx="100" cy="164" rx="42" ry="20" fill="#1b87c9" stroke="#ffe2a0" stroke-width="6"/>',
        ...[
          ["#fff", 38, 'stroke-dasharray="4 5" stroke-linecap="butt"'],
          ["#9a6a35", 34, ""],
          ["#f3dca0", 27, ""],
        ].map(([c, w, o]) => S.line("M106 62C80 128 150 88 194 146", c, w, o)),
        S.put(HOME, 158, 112, 74),
        S.who({ c: 1, s: 2, e: 2, m: 0 }, 8, 56, 78),
        S.who({ c: 0, s: 0, e: 2, m: 3, h: 1 }, 160, 6, 70),
        S.who({ c: 3, s: 1, e: 1, m: 0, t: 1 }, 238, 60, 58),
        S.who(ME, 70, 4, 76),
      );
    },
    demo: () => {
      const S = MB.art.scene,
        F = { c: 1, s: 2, e: 2, m: 0 },
        N = { c: 0, s: 0, e: 2, m: 3, h: 1 },
        w = (m, x, y) => S.who(m, x, y, 38),
        h = S.put(HOME, 238, 128, 46),
        hd = S.line("M120 14v62", "#2c6b3c", 17) + S.line("M196 186v-58", "#2c6b3c", 17),
        p = (d) =>
          S.line(d, "#fff", 27, 'stroke-dasharray="3 4" stroke-linecap="butt"') +
          S.line(d, "#9a6a35", 24) +
          S.line(d, "#f3dca0", 19),
        d1 = "M44 52C50 130 110 120 150 104S220 70 224 100 250 130 260 150";
      return [
        [
          S.stage(
            "#8fd06c",
            hd,
            w(ME, 24, 26),
            h,
            w(F, 136, 78),
            w(N, 54, 118),
            w(N, 226, 24),
            `<g class="blink"><circle cx="155" cy="103" r="29" fill="none" stroke="#ffc928" stroke-width="5"/></g>`,
          ),
          "בדרך הביתה חייבים לבקר את מי שמסומן בירוק",
        ],
        [
          S.stage(
            "#8fd06c",
            hd,
            p("M44 52C60 104 104 116 150 104"),
            w(ME, 24, 26),
            h,
            w(F, 136, 78),
            w(N, 54, 140),
            w(N, 226, 24),
            S.hand(156, 104, "right"),
          ),
          "גוררים אצבע ומציירים שביל. לא עוברים דרך שיחים",
        ],
        [
          S.stage(
            "#8fd06c",
            hd,
            p("M44 52C60 104 104 116 150 104S214 84 224 108 244 136 256 148"),
            h,
            w(F, 136, 78),
            w(N, 54, 140),
            w(N, 226, 24),
            w(ME, 24, 26),
          ),
          "לא נוגעים במי שאסור. הגענו הביתה? יאללה!",
        ],
        [
          S.stage(
            "#8fd06c",
            hd,
            p("M44 52C40 150 120 176 176 128"),
            h,
            w(F, 136, 78),
            w(ME, 24, 26),
            S.box(150, 8, 142, 40, "#252935", 'stroke="#fff" stroke-width="1.5"'),
            S.say("נגמרה הגדר", 221, 27, 15, "#f0786a"),
            S.box(162, 34, 118, 7, "#0006"),
            S.box(268, 34, 12, 7, "#f0786a"),
          ),
          "הגדר מוגבלת. נגמרה? ״צעד אחורה״ מחזיר גדר, ומחפשים דרך קצרה יותר",
        ],
      ];
    },
    goals: [3, 3, 4, 4, 4, 5],
    css: `
.fn{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;text-align:center}.rl{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rl>div{min-height:61px;border-radius:15px;padding:3px 6px;color:var(--ink);background:#7CCF98}.rl>div+div{background:#F0A196}.rl small{display:block;font-size:14px;font-weight:900;line-height:1.15}.rl span{display:flex;justify-content:center;gap:3px;align-items:center}.rl svg{width:32px;height:38px}.rl b{font-size:16px;font-weight:900}
.wr{position:relative;min-height:0;touch-action:none;border-radius:22px;background:#8fd06c;border:1px solid var(--line);overflow:hidden;box-shadow:0 5px 0 #0004}.fd{position:absolute;left:0;top:0;direction:ltr;transform-origin:0 0}.fd>div{position:absolute;left:0;top:0;pointer-events:none}.fd svg{width:100%;height:100%}.fd>svg{position:absolute;left:0;top:0;pointer-events:none}.fd .bad svg{animation:sh .3s 3}.fd .me{z-index:5}.fd .got svg{animation:sing .3s}
.bt{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:8px}.bt button{min-height:54px;border-radius:18px;background:var(--s1);color:var(--on);border:1px solid var(--line);font-weight:900;font-size:16px;line-height:1.1;box-shadow:0 5px 0 #0005}.bt .go{background:var(--ac);color:var(--ink);font-size:20px}.bt button:active{transform:translateY(4px);box-shadow:none}.bt button:disabled{opacity:.45;cursor:default}.bt p{border-radius:18px;background:rgba(255,255,255,.08);padding:6px 8px;font-weight:900;font-size:14px;line-height:1.2;display:grid;align-content:center;gap:4px}.bt i{display:block;height:11px;border-radius:6px;background:#0005;overflow:hidden}.bt i u{display:block;height:100%;background:var(--ac);transition:background .2s}.bt .out{color:var(--red)}`,
    start(G) {
      const { $, at, rest, press, again, hit, miss, K, hlp, paused, tone } = G.kit,
        D = (G.d = { first: 0, all: 0 });
      $("game").innerHTML =
        '<div class="fn"><div class="rl" id="rl"><div></div><div></div></div><div class="wr" id="wr"><div class="fd" id="fd"></div></div><div class="bt"><p id="fb"><span id="fl">גדר</span><i><u id="lf"></u></i></p><button id="del">צעד אחורה</button><button class="go" id="run">יאללה</button></div></div>';
      const hy = Math.hypot,
        seg = (x, y, h) => {
          const dx = h.x2 - h.x1,
            dy = h.y2 - h.y1,
            t = Math.max(0, Math.min(1, ((x - h.x1) * dx + (y - h.y1) * dy) / (dx * dx + dy * dy)));
          return hy(x - h.x1 - t * dx, y - h.y1 - t * dy);
        };
      const wall = (M, x, y, m) =>
        x < m ||
        y < m ||
        x > M.W - m ||
        y > M.H - m ||
        M.hd.some((h) => seg(x, y, h) < 8 + m) ||
        M.pd.some((p) => ((x - p.x) / (p.a + m)) ** 2 + ((y - p.y) / (p.b + m)) ** 2 < 1);
      const Q = 10;
      /* shortest ways from one point to everywhere, on a fine net */
      const flow = (M, ok, a) => {
        const w = M.w,
          h = M.h,
          ds = new Int32Array(w * h).fill(1e9),
          pr = new Int32Array(w * h).fill(-1),
          B = [[a]];
        ds[a] = 0;
        for (let c = 0; c < B.length; c++)
          for (const p of B[c] || []) {
            if (ds[p] < c) continue;
            const x = p % w,
              y = (p / w) | 0;
            for (let i = -1; i < 2; i++)
              for (let j = -1; j < 2; j++) {
                const u = x + i,
                  v = y + j,
                  q = v * w + u;
                if ((!i && !j) || u < 0 || v < 0 || u >= w || v >= h || !ok[q]) continue;
                const n = c + (i && j ? 14 : 10);
                if (n < ds[q]) {
                  ds[q] = n;
                  pr[q] = p;
                  (B[n] = B[n] || []).push(q);
                }
              }
          }
        return { ds, pr };
      };
      const build = (k, W, H) => {
        const s = [50, 47, 45, 42, 40, 38][k],
          M = { W, H, s, R: s * 0.55, hd: [], pd: [], w: Math.floor(W / Q) + 1, h: Math.floor(H / Q) + 1 };
        const nf = [2, 3, 4, 4, 5, 5][k],
          ft = [1, 2, 2, 2, 3, 3][k],
          ne = [4, 5, 6, 7, 8, 9][k],
          et = [1, 2, 2, 3, 3, 3][k],
          nn = [1, 2, 2, 3, 3, 3][k];
        const used = new Set(),
          fresh = (f) => {
            let m,
              i = 0;
            do m = i++ > 60 ? make() : f();
            while (used.has(sig(m)));
            used.add(sig(m));
            return m;
          };
        M.ft = Array.from({ length: ft }, () => fresh(make));
        M.et = Array.from({ length: et }, (_, i) => ({
          ...fresh(() => (k > 1 && i < 2 ? twin(pick(M.ft)) : make())),
          m: k > 1 ? 0 : 3,
        }));
        M.nt = Array.from({ length: 2 }, () => fresh(make));
        for (let i = 0; i < [1, 1, 2, 3, 3, 4][k]; i++) {
          const v = rnd(2),
            L = (v ? H : W) * (0.26 + Math.random() * 0.2),
            e = rnd(3);
          let x = 20 + Math.random() * (W - 40),
            y = 20 + Math.random() * (H - 40);
          if (e == 1) v ? (y = 0) : (x = 0);
          if (e == 2) v ? (y = H - L) : (x = W - L);
          M.hd.push({
            x1: x,
            y1: y,
            x2: v ? x + (Math.random() - 0.5) * 50 : Math.min(W, x + L),
            y2: v ? Math.min(H, y + L) : y + (Math.random() - 0.5) * 50,
          });
        }
        for (let i = 0; i < [1, 1, 1, 1, 2, 2][k]; i++)
          M.pd.push({
            x: 50 + Math.random() * (W - 100),
            y: 45 + Math.random() * (H - 90),
            a: 24 + Math.random() * 16,
            b: 16 + Math.random() * 10,
          });
        const all = [],
          put = (o) => {
            for (let q = 0; q < 120; q++) {
              const x = s * 0.62 + Math.random() * (W - s * 1.24),
                y = s * 0.7 + Math.random() * (H - s * 1.4);
              if (wall(M, x, y, s * 0.42) || all.some((p) => hy(p.x - x, p.y - y) < s * (p.end || o.end ? 1.5 : 1.22)))
                continue;
              Object.assign(o, { x, y });
              all.push(o);
              return true;
            }
            return false;
          };
        M.a = { end: 1 };
        M.z = { end: 1 };
        if (!put(M.a) || !put(M.z) || hy(M.a.x - M.z.x, M.a.y - M.z.y) < W * 0.4) return null;
        M.f = Array.from({ length: nf }, (_, i) => ({ t: i % ft }));
        M.e = Array.from({ length: ne }, (_, i) => ({ t: i % et }));
        M.n = Array.from({ length: nn }, (_, i) => ({ t: i % 2 }));
        for (const o of [...M.f, ...M.e, ...M.n]) if (!put(o)) return null;
        M.ord = k > 2;
        const ok = new Uint8Array(M.w * M.h);
        for (let y = 0; y < M.h; y++)
          for (let x = 0; x < M.w; x++)
            ok[y * M.w + x] =
              !wall(M, x * Q, y * Q, 10) && !M.e.some((e) => hy(e.x - x * Q, e.y - y * Q) < M.R + 5) ? 1 : 0;
        const nd = (o) => {
          let b = -1,
            m = 1e9;
          for (let i = 0; i < ok.length; i++)
            if (ok[i]) {
              const d = hy((i % M.w) * Q - o.x, ((i / M.w) | 0) * Q - o.y);
              if (d < m) {
                m = d;
                b = i;
              }
            }
          return m < 12 ? b : -1;
        };
        const P = [M.a, ...M.f, M.z],
          N = P.map(nd);
        if (N.includes(-1)) return null;
        const F = N.slice(0, -1).map((n) => flow(M, ok, n)),
          last = P.length - 1,
          d = (i, j) => F[i].ds[N[j]];
        let best = 1e9,
          bo = null;
        const go = (i, l, o) => {
          if (l >= best) return;
          if (o.length == nf) {
            const t = l + d(i, last);
            if (t < best) {
              best = t;
              bo = [...o, last];
            }
            return;
          }
          for (let j = 1; j < last; j++) {
            if (o.includes(j) || (M.ord && M.f.some((f, q) => f.t < M.f[j - 1].t && !o.includes(q + 1)))) continue;
            go(j, l + d(i, j), [...o, j]);
          }
        };
        go(0, 0, []);
        if (best > 1e8) return null;
        /* how much worse is always walking to the nearest: the higher, the more planning pays */
        let i = 0,
          g = 0;
        const left = new Set(M.f.map((_, q) => q + 1));
        while (left.size) {
          const c = [...left]
            .filter((j) => !M.ord || ![...left].some((q) => M.f[q - 1].t < M.f[j - 1].t))
            .sort((a, b) => d(i, a) - d(i, b))[0];
          g += d(i, c);
          left.delete(c);
          i = c;
        }
        g += d(i, last);
        M.gain = g / best;
        M.len = best;
        M.sol = [[M.a.x, M.a.y]];
        let c = 0;
        /* keep: where the route reaches each friend, in visiting order */
        const keep = new Set();
        for (const j of bo) {
          const w = [];
          for (let q = N[j]; q != N[c] && q >= 0; q = F[c].pr[q]) w.unshift([(q % M.w) * Q, ((q / M.w) | 0) * Q]);
          M.sol.push(...w);
          keep.add(M.sol.length - 1);
          c = j;
        }
        M.sol.push([M.z.x, M.z.y]);
        keep.add(M.sol.length - 1);
        /* the net only goes in 8 directions, so its route zigzags and is ~5% longer than a hand needs.
           Cut its corners where the way stays as clear as the net demands, but keep each friend stop on it.
           The fence limit is measured from this straighter route. */
        const S = M.sol,
          free = (x, y) => !wall(M, x, y, 10) && !M.e.some((e) => hy(e.x - x, e.y - y) < M.R + 5),
          clear = (a, b) => {
            const d = hy(b[0] - a[0], b[1] - a[1]);
            for (let s = 2; s < d; s += 2) if (!free(a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d)) return false;
            return true;
          };
        const T = [S[0]];
        for (let i = 0; i < S.length - 1; ) {
          let j = i + 1;
          while (!keep.has(j) && j + 1 < S.length && clear(S[i], S[j + 1])) j++;
          T.push(S[j]);
          i = j;
        }
        M.sol = T;
        M.len = len(T);
        return M;
      };
      const len = (p) => {
        let l = 0;
        for (let i = 1; i < p.length; i++) l += hy(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        return l;
      };
      const deal = () => {
        const k = K(),
          W = $("wr").clientWidth,
          H = $("wr").clientHeight,
          t0 = performance.now();
        let b = null,
          n = 0;
        for (let i = 0; i < 4000; i++) {
          const m = build(k, W, H);
          if (m) {
            n++;
            if (!b || m.gain > b.gain) b = m;
          }
          if (b && (n > 25 || performance.now() - t0 > 160)) break;
        }
        D.M = b;
        D.all++;
        D.try = 0;
        D.max = b.len * (1 + [0.25, 0.2, 0.15, 0.11, 0.08, 0.06][k] + hlp() * 0.12);
        D.path = [[b.a.x, b.a.y]];
        D.cuts = [];
        D.st = "plan";
        D.run = null;
        const ico = (a, o) => a.map((m, i) => (o && i ? "<b>←</b>" : "") + mon(m)).join("");
        $("rl").innerHTML =
          `<div><small>${b.ord && b.ft.length > 1 ? "חובה, לפי הסדר" : "חובה לבקר"}</small><span>${ico(b.ft, b.ord)}</span></div><div><small>אסור לגעת</small><span>${ico(b.et)}</span></div>`;
        const it = (o, h, c = "", id = "") =>
          `<div class="${c}" ${id ? `id="${id}"` : ""} style="width:${b.s}px;height:${b.s * 1.2}px;transform:translate(${o.x - b.s / 2}px,${o.y - b.s * 0.62}px)">${h}</div>`;
        $("fd").style.width = W + "px";
        $("fd").style.height = H + "px";
        $("fd").innerHTML =
          `<svg viewBox="0 0 ${W} ${H}">${b.pd.map((p) => `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.a}" ry="${p.b}" fill="#1b87c9" stroke="#ffe2a0" stroke-width="5"/><path d="M${p.x - p.a * 0.45} ${p.y}q6-5 12 0t12 0" fill="none" stroke="#fff9" stroke-width="3" stroke-linecap="round"/>`).join("")}</svg><svg id="rd" viewBox="0 0 ${W} ${H}"></svg><svg viewBox="0 0 ${W} ${H}">${b.hd
            .map((h) => {
              const l = `M${h.x1} ${h.y1}L${h.x2} ${h.y2}`;
              return `<path d="${l}" stroke="${K0}" stroke-width="20" stroke-linecap="round"/><path d="${l}" stroke="#23663a" stroke-width="15" stroke-linecap="round"/><path d="${l}" stroke="#3f9a55" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 11"/>`;
            })
            .join("")}</svg>` +
          it(b.z, HOME, "", "hm") +
          b.n.map((o) => it(o, mon(b.nt[o.t]))).join("") +
          b.f.map((o, i) => it(o, mon(b.ft[o.t]), "", "f" + i)).join("") +
          b.e.map((o, i) => it(o, mon(b.et[o.t]), "", "e" + i)).join("") +
          it(b.a, mon(ME), "me", "me");
        draw();
      };
      const fit = () => {
        const w = $("wr");
        D.sc = Math.min(1, w.clientHeight / D.M.H);
        D.ox = (w.clientWidth - D.M.W * D.sc) / 2;
        $("fd").style.transform = `translate(${D.ox}px,0) scale(${D.sc})`;
      };
      const home = () => {
        const p = D.path[D.path.length - 1],
          z = D.M.z;
        return hy(p[0] - z.x, p[1] - z.y) < D.M.s * 0.6;
      };
      const draw = (o) => {
        fit();
        const M = D.M,
          l = D.path.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "),
          s = (c, w, x = "") =>
            `<polyline points="${l}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`,
          ring = hlp() || o?.ring;
        $("rd").innerHTML =
          (ring ? M.e.map((e) => `<circle cx="${e.x}" cy="${e.y}" r="${M.R}" fill="#d92f1c55"/>`).join("") : "") +
          (D.path.length < 2
            ? `<circle cx="${M.a.x}" cy="${M.a.y}" r="${M.s * 0.72}" fill="#fff" stroke="${K0}" stroke-width="3" stroke-dasharray="7 6"/>`
            : "") +
          (D.path.length > 1
            ? s("#fff", 25, 'stroke-dasharray="3 4"') +
              s("#9a6a35", 22, 'stroke-linecap="round"') +
              s("#f3dca0", 17, 'stroke-linecap="round"')
            : "") +
          (D.hint
            ? `<polyline points="${M.sol
                .slice(0, Math.ceil(M.sol.length * 0.4))
                .map((p) => p.join())
                .join(
                  " ",
                )}" fill="none" stroke="${K0}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/>`
            : "");
        /* the fence left: sky, orange at a quarter, red at a tenth, and a clear word when it is gone */
        const u = len(D.path),
          f = Math.max(0, 1 - u / D.max);
        if (u + 6 <= D.max) D.out = 0;
        $("lf").style.width = f * 100 + "%";
        $("lf").style.background = f <= 0.1 ? "var(--red)" : f <= 0.25 ? "var(--warn)" : "";
        $("fl").textContent = D.out ? "נגמרה הגדר" : "גדר";
        $("fb").classList.toggle("out", !!D.out);
        $("del").disabled = D.st != "plan" || D.path.length < 2;
        $("run").disabled = D.st != "plan" || !home();
      };
      const ok = () => D.st == "plan" && !G.busy && !paused(),
        pos = (e) => {
          const r = $("wr").getBoundingClientRect();
          return [(e.clientX - r.left - D.ox) / D.sc, (e.clientY - r.top) / D.sc];
        };
      /* the trail follows the finger in small steps and stops at a hedge, at a pond or when the fence runs out */
      const to = ([x, y]) => {
        const M = D.M;
        let p = D.path[D.path.length - 1],
          u = len(D.path);
        for (let g = 0; g < 90; g++) {
          const d = hy(x - p[0], y - p[1]);
          if (d < 5) break;
          const n = [p[0] + ((x - p[0]) / d) * Math.min(6, d), p[1] + ((y - p[1]) / d) * Math.min(6, d)];
          if (u + 6 > D.max) {
            /* once, not on every move of the finger: it comes back after a step back */
            if (!D.out) {
              D.out = 1;
              tone(180, 0.22, "square", 0.08);
              again($("fb"), "shake");
              $("live").textContent = "נגמרה הגדר. צעד אחורה מחזיר גדר";
            }
            break;
          }
          if (wall(M, n[0], n[1], 5) || (hlp() && M.e.some((e) => hy(e.x - n[0], e.y - n[1]) < M.R))) break;
          D.path.push(n);
          p = n;
          u += 6;
        }
        draw();
      };
      let down = false;
      const wr = $("wr");
      wr.onpointerdown = (e) => {
        if (D.st == "done") return G.adv?.();
        if (!ok()) return;
        const q = pos(e),
          L = D.path[D.path.length - 1];
        let b = D.path.length - 1;
        if (hy(q[0] - L[0], q[1] - L[1]) > 34) {
          let m = 22;
          b = -1;
          D.path.forEach((p, i) => {
            const d = hy(p[0] - q[0], p[1] - q[1]);
            if (d < m) {
              m = d;
              b = i;
            }
          });
        }
        if (b < 0) return;
        D.path.length = b + 1;
        D.cuts = D.cuts.filter((c) => c <= b);
        D.cuts.push(b + 1);
        down = true;
        try {
          wr.setPointerCapture(e.pointerId);
        } catch (x) {}
        to(q);
      };
      wr.onpointermove = (e) => {
        if (down && ok()) to(pos(e));
      };
      wr.onpointerup = wr.onpointercancel = () => {
        down = false;
      };
      press($("del"), () => {
        if (ok() && D.path.length > 1) {
          let c = D.cuts.pop() ?? 1;
          while (c >= D.path.length && D.cuts.length) c = D.cuts.pop();
          D.path.length = Math.max(1, Math.min(c, D.path.length - 1));
          tone(300, 0.08, "sine", 0.1);
          draw();
        }
      });
      const stop = (id, t) => {
        D.run = null;
        D.st = "done";
        draw({ ring: 1 });
        again($(id), "bad");
        miss($(id), t);
        if (G.over) return;
        rest(1400, () => {
          D.st = "plan";
          D.hint = D.try > 1;
          place(D.path[0]);
          draw();
        });
      };
      const place = (p) => {
        $("me").style.transform = `translate(${p[0] - D.M.s / 2}px,${p[1] - D.M.s * 0.62}px)`;
      };
      press($("run"), () => {
        if (!ok() || !home()) return;
        D.st = "run";
        D.try++;
        D.hint = false;
        D.run = { i: 0, got: new Set() };
        draw();
      });
      G.up = (d) => {
        if (D.M && D.sc && $("wr").clientHeight != D.wh) {
          D.wh = $("wr").clientHeight;
          fit();
        }
        const r = D.run,
          M = D.M;
        if (!r) return;
        let go = d * 0.24;
        while (go > 0 && D.run) {
          go -= 6;
          if (++r.i >= D.path.length) {
            const m = M.f.findIndex((_, i) => !r.got.has(i));
            D.run = null;
            if (m >= 0) return stop("f" + m, r.late ? "לא לפי הסדר" : "שכחתם אותי!");
            D.st = "done";
            if (D.try == 1) D.first++;
            place([M.z.x, M.z.y]);
            hit(D.try == 1 ? 20 : 10, $("me"));
            if (!G.over) rest(1000, deal);
            return;
          }
          const p = D.path[r.i];
          place(p);
          const b = M.e.findIndex((e) => hy(e.x - p[0], e.y - p[1]) < M.R);
          if (b >= 0) return stop("e" + b, "פה אסור לעבור");
          M.f.forEach((f, i) => {
            if (!r.got.has(i) && hy(f.x - p[0], f.y - p[1]) < M.s * 0.62) {
              if (M.ord && M.f.some((q, j) => q.t < f.t && !r.got.has(j))) {
                r.late = 1;
                return;
              }
              r.got.add(i);
              again($("f" + i), "got");
              tone(700 + r.got.size * 90, 0.12, "triangle", 0.12);
            }
          });
        }
      };
      G.start = deal;
      D.auto = () => {
        const s = D.M.sol,
          o = [s[0]];
        for (const p of s.slice(1)) {
          let q = o[o.length - 1],
            d;
          while ((d = hy(p[0] - q[0], p[1] - q[1])) > 0.1) {
            const t = Math.min(1, 6 / d);
            q = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t];
            o.push(q);
          }
        }
        D.path = o;
        draw();
      };
      G.stat = () => `שבילים שהצליחו מיד: ${D.first} מתוך ${D.all}`;
    },
  });
})();
