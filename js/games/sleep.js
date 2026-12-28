/* sleep: sleepwalking monsters walk straight through a night garden. drag a finger on one in the way it should go: it turns at the next opening there, before it walks into a hedge */
(() => {
  const { rnd, pick, mon, some } = MB.art,
    K0 = "#1d1238",
    NIGHT = "#22304d",
    DX = [1, 0, -1, 0],
    DY = [0, 1, 0, -1];
  const DOZE = { c: 3, s: 0, e: 2, m: 0, z: 1 };
  /* a garden: C x R squares, hedges on the lines between them. monsters come out of the bed at the bottom (entrance),
     home is the lit door at the top. every square can be reached and a turn is always needed */
  const garden = (k) => {
    const [C, R] = [
        [5, 6],
        [5, 7],
        [6, 7],
        [6, 8],
        [6, 8],
        [7, 9],
      ][k],
      nh = [3, 4, 5, 6, 7, 9][k];
    for (let t = 0; t < 300; t++) {
      const W = new Set(),
        xe = rnd(Math.ceil(C / 2)),
        xd = C - 1 - rnd(Math.ceil(C / 2) - 1);
      if (xe == xd) continue;
      for (let i = 0; i < nh; i++) {
        const v = rnd(2),
          L = 1 + rnd(3);
        if (v) {
          const x = rnd(C - 1),
            y = rnd(R - L + 1);
          for (let j = 0; j < L; j++) W.add(`${x},${y + j},0`);
        } else {
          const x = rnd(C - L + 1),
            y = rnd(R - 1);
          for (let j = 0; j < L; j++) W.add(`${x + j},${y},1`);
        }
      }
      const G = { C, R, W, xe, xd };
      if (shut(G, xe, R - 1, 3)) continue;
      /* every square reachable from the bed */
      const seen = new Set([xe + "," + (R - 1)]),
        q = [[xe, R - 1]];
      while (q.length) {
        const [x, y] = q.pop();
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d],
            ny = y + DY[d];
          if (!shut(G, x, y, d) && ny >= 0 && !seen.has(nx + "," + ny)) seen.add(nx + "," + ny), q.push([nx, ny]);
        }
      }
      if (seen.size == C * R) return G;
    }
    return { C, R, W: new Set(), xe: 0, xd: C - 1 };
  };
  /* is the way from square (x,y) in direction d closed? the top of the door square is open: that is the way home */
  const shut = (G, x, y, d) => {
    if (d == 0) return x + 1 >= G.C || G.W.has(`${x},${y},0`);
    if (d == 1) return y + 1 >= G.R || G.W.has(`${x},${y},1`);
    if (d == 2) return x == 0 || G.W.has(`${x - 1},${y},0`);
    return y == 0 ? x != G.xd : G.W.has(`${x},${y - 1},1`);
  };
  const hedges = (G, u, ox = 0, oy = 0) => {
    let d = "";
    for (const w of G.W) {
      const [x, y, o] = w.split(",").map(Number);
      d += o ? `M${ox + x * u} ${oy + (y + 1) * u}h${u}` : `M${ox + (x + 1) * u} ${oy + y * u}v${u}`;
    }
    const f = `M${ox + G.xd * u} ${oy}H${ox}V${oy + G.R * u}H${ox + G.C * u}V${oy}H${ox + (G.xd + 1) * u}`,
      w = Math.max(8, u / 5);
    return `<path d="${d}${f}" stroke="${K0}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}${f}" stroke="#2f7a4a" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}${f}" stroke="#4fae6a" stroke-width="${w / 2.4}" stroke-linecap="round" stroke-dasharray="1 ${u / 4}" fill="none"/>`;
  };
  /* the door home (top) and the bed they come from (bottom), u = square size */
  const DOOR = (x, y, u) =>
    `<g transform="translate(${x} ${y})"><circle cx="${u / 2}" cy="${-u * 0.05}" r="${u * 0.62}" fill="#ffd36b33"/><path d="M${u * 0.22} 0V${-u * 0.38}a${u * 0.28} ${u * 0.28} 0 0 1 ${u * 0.56} 0V0z" fill="#ffd36b" stroke="${K0}" stroke-width="3"/></g>`;
  const BED = (x, y, u) =>
    `<g transform="translate(${x} ${y})"><rect x="${u * 0.12}" y="${u * 0.62}" width="${u * 0.76}" height="${u * 0.3}" rx="${u * 0.1}" fill="#8a6bc9" stroke="${K0}" stroke-width="3"/><rect x="${u * 0.18}" y="${u * 0.58}" width="${u * 0.24}" height="${u * 0.16}" rx="${u * 0.06}" fill="#fff" stroke="${K0}" stroke-width="2"/></g>`;
  /* tutorial pictures: a 6 x 3 garden of 34px squares */
  const pic = (o) => {
    const S = MB.art.scene,
      u = 34,
      ox = 48,
      oy = 32,
      G = { C: 6, R: 3, W: new Set(["1,0,1", "2,0,1", "3,1,0", "3,2,0"]), xe: 0, xd: 5 },
      at = ([x, y]) => [ox + x * u, oy + y * u];
    return S.stage(
      NIGHT,
      `<circle cx="270" cy="24" r="12" fill="#fff3c4"/><circle cx="276" cy="20" r="11" fill="${NIGHT}"/>`,
      hedges(G, u, ox, oy),
      DOOR(ox + G.xd * u, oy, u),
      BED(ox, oy + 2 * u, u),
      ...(o.who || []).map(([p, extra]) => {
        const [x, y] = at(p);
        return S.who(DOZE, x + 4, y + 2, u - 8) + (extra || "");
      }),
      o.swipe ? `<path d="${o.swipe}" stroke="#6cc7ff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>` : "",
      o.bump ? `<path d="M${o.bump[0]} ${o.bump[1]}l6 -8 4 6 6 -9" stroke="#F0A196" stroke-width="4" fill="none" stroke-linecap="round"/>` : "",
      o.hand ? S.hand(...o.hand) : "",
    );
  };
  MB.game({
    id: "sleep",
    cat: "multi",
    n: "סהרורים",
    sh: "מכוונים מפלצות שהולכות מתוך שינה.",
    how: "מפלצות הולכות מתוך שינה, רק ישר. גוררים אצבע על מפלצת לכיוון שאליו היא צריכה לפנות, והיא תפנה בפנייה הבאה שאפשר. גרירה אחורה מסובבת אותה מיד. שיח מעיר אותה ועולה לב. מביאים כמה שיותר הביתה, לדלת המוארת, לפני שהזמן נגמר.",
    m: DOZE,
    tw: [
      "מפלצת אחת בכל פעם. שיח רק מעיר אותה",
      "שתי מפלצות בגינה",
      "גינה גדולה יותר, ושיח עולה לב",
      "שלוש מפלצות יחד",
      "יותר שיחים, ומהר יותר",
      "ארבע מפלצות בגינה הכי גדולה",
    ],
    tips: [
      "גררו מוקדם, עוד לפני שהמפלצת קרובה לשיח",
      "עברו בין המפלצות לפי מי הכי קרובה לשיח",
      "מפלצת זוהרת כבר יודעת לאן לפנות",
      "כל מפלצת פונה בפנייה הראשונה שאפשר לכיוון שגררתם",
    ],
    aid: "המפלצות הולכות לאט יותר, ומי שקרובה לשיח מהבהבת",
    both: [
      ["מי הכי דחוף עכשיו?", "המפלצת הכי קרובה לשיח", "המשימה עם הדדליין הכי קרוב"],
      ["מחליטים מוקדם", "מכוונים לפני הצומת", "מתכננים את הצעד הבא לפני שצריך אותו"],
    ],
    demo: () => [
      [pic({ who: [[[2, 2]]] }), "מפלצות יוצאות מהמיטה והולכות מתוך שינה, רק ישר"],
      [
        pic({ who: [[[4, 2]]], swipe: "M201 108V46", hand: [204, 36, "up"] }),
        "גוררים אצבע על המפלצת לכיוון שאליו היא צריכה לפנות. היא תפנה בפנייה הבאה",
      ],
      [pic({ who: [[[2, 1]]], bump: [146, 66] }), "שיח בדרך? היא נתקעת, מתעוררת לרגע ומסתובבת. זה עולה לב"],
      [pic({ who: [[[5, 0]], [[4, 1]]] }), "מביאים כמה שיותר הביתה, לדלת המוארת, לפני שהזמן נגמר"],
    ],
    goals: [4, 5, 6, 7, 8, 9],
    hard: (G) => `הגיעו הביתה ${G.prog} מתוך ${G.goal}`,
    css: `
.sw{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);gap:8px;text-align:center}.sw h2{font-size:18px;font-weight:900;min-height:28px}
.gf{position:relative;min-height:0;display:grid;place-items:center}.gd{position:relative;border-radius:20px;background:${NIGHT};border:1px solid var(--line);box-shadow:0 5px 0 #0004;touch-action:none;direction:ltr;overflow:visible}
.gd>svg{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.gd .tm{top:auto;bottom:-18px;left:6px;right:6px}
.gd .mo{position:absolute;left:0;top:0;pointer-events:none;z-index:2}.gd .mo svg{width:100%;height:100%}.gd .mo.st{animation:sh .3s 2}.gd .mo.hot{filter:drop-shadow(0 0 6px #F0A196)}.gd .mo.home{transition:opacity .5s,transform .5s;opacity:0}.gd .mo.set svg{filter:drop-shadow(0 0 5px var(--ac)) drop-shadow(0 0 2px var(--ac))}
.gd .sw{position:absolute;height:6px;border-radius:3px;background:var(--ac);transform-origin:0 50%;pointer-events:none;z-index:3;animation:fade .5s forwards}@keyframes fade{to{opacity:0}}
.gd .zz{position:absolute;left:-4px;top:-14px;font:900 13px sans-serif;color:#cfe4ff;animation:zz 1.6s infinite}@keyframes zz{50%{transform:translate(-3px,-5px);opacity:.5}}`,
    start(G) {
      const { $, at, hit, miss, over, K, hlp, slow, paused, tone, again, bar } = G.kit,
        D = (G.d = { home: 0, bumps: 0, mo: [] });
      $("game").innerHTML = '<div class="sw"><h2 id="h" aria-live="polite"></h2><div class="gf" id="gf"><div class="gd" id="gd"></div></div></div>';
      const gd = $("gd"),
        endless = G.lv == 6;
      const head = () => {
        $("h").textContent = endless ? `הגיעו הביתה: ${G.prog}` : `הגיעו הביתה: ${G.prog} מתוך ${G.goal}`;
      };
      const setup = () => {
        const k = (D.k = K());
        D.g = garden(k);
        D.conc = [1, 2, 2, 3, 3, 4][k];
        D.gap = [3.2, 3, 2.8, 2.6, 2.4, 2.2][k] * 1000;
        D.sp = [0.75, 0.85, 0.95, 1, 1.12, 1.2][k];
        D.next = 600;
        for (const m of D.mo) m.el.remove();
        D.mo = [];
        layout();
      };
      const layout = () => {
        const f = $("gf"),
          g = D.g,
          u = (D.u = Math.floor(Math.min((f.clientWidth - 12) / g.C, (f.clientHeight - 40) / g.R, 84)));
        gd.style.width = g.C * u + "px";
        gd.style.height = g.R * u + "px";
        gd.style.margin = "22px 0 18px";
        let dots = "";
        for (let y = 0; y < g.R; y++) for (let x = 0; x < g.C; x++) dots += `<circle cx="${(x + 0.5) * u}" cy="${(y + 0.5) * u}" r="2" fill="#ffffff22"/>`;
        const old = [...gd.querySelectorAll(".mo")];
        gd.innerHTML =
          `<svg width="${g.C * u}" height="${g.R * u}">${dots}${BED(g.xe * u, (g.R - 1) * u, u)}${hedges(g, u)}${DOOR(g.xd * u, 0, u)}</svg>` +
          (endless ? "" : '<div class="tm"><i id="ti"></i></div>');
        for (const e of old) gd.append(e);
        for (const m of D.mo) put(m);
      };
      const put = (m) => {
        const u = D.u,
          z = u * 0.86,
          x = (m.x + DX[m.d] * m.f + 0.5) * u,
          y = (m.y + DY[m.d] * m.f + 0.5) * u;
        m.el.style.width = z + "px";
        m.el.style.height = z * 1.2 + "px";
        m.el.style.transform = `translate(${x - z / 2}px,${y - z * 0.66}px)`;
      };
      /* a monster that knows where to turn glows */
      const mark = (m) => m.el.classList.toggle("set", m.want != null);
      const spawn = () => {
        const g = D.g,
          el = document.createElement("div");
        el.className = "mo";
        el.innerHTML = mon({ ...some(), z: 1, l: 0 }) + '<span class="zz">z</span>';
        const m = { x: g.xe, y: g.R - 1, d: 3, f: 0, want: null, stun: 0, el };
        gd.append(el);
        D.mo.push(m);
        decide(m);
        put(m);
      };
      /* at the middle of a square: turn if a turn is marked and the side is open; walk out of the door; or bump */
      const decide = (m) => {
        const g = D.g;
        if (m.want != null) {
          const nd = m.want;
          if (!shut(g, m.x, m.y, nd)) {
            m.d = nd;
            m.want = null;
            tone(560, 0.05, "sine", 0.07);
          }
        }
        if (shut(g, m.x, m.y, m.d)) {
          m.stun = 1100 * slow();
          /* awake for a moment: back the way it came, or to a side if that is closed too */
          m.d = [2, 1, 3].map((t) => (m.d + t) % 4).find((nd) => !shut(g, m.x, m.y, nd)) ?? (m.d + 2) % 4;
          m.want = null;
          D.bumps++;
          again(m.el, "st");
          if (D.k < 2) {
            tone(200, 0.15, "triangle", 0.08);
            $("h").textContent = "בום! היא מסתובבת. גררו אותה לכיוון הנכון לפני השיח";
          } else miss(m.el, "שיח!");
        }
        mark(m);
      };
      const tick = (dt) => {
        if (!endless) {
          D.left -= dt;
          $("ti").style.transform = `scaleX(${Math.max(0, D.left / D.time)})`;
          if (D.left <= 0) return over(false);
        }
        D.next -= dt;
        if (D.next <= 0 && D.mo.length < D.conc && !D.mo.some((m) => m.x == D.g.xe && m.y == D.g.R - 1)) {
          spawn();
          D.next = D.gap * slow();
        }
        const v = (D.sp / slow()) * (dt / 1000);
        for (const m of [...D.mo]) {
          if (m.stun > 0) {
            m.stun -= dt;
            continue;
          }
          m.f += v;
          if (m.f >= 1) {
            m.x += DX[m.d];
            m.y += DY[m.d];
            m.f -= 1;
            if (m.y < 0) {
              /* through the door: home */
              D.mo.splice(D.mo.indexOf(m), 1);
              m.el.classList.add("home");
              hit(10, m.el);
              at(600, () => m.el.remove());
              head();
              if (G.over) return;
              if (D.k != K()) setup();
              continue;
            }
            decide(m);
            if (G.over) return;
          }
          put(m);
          /* help: who is about to bump blinks */
          m.el.classList.toggle(
            "hot",
            !!hlp() && m.f > 0.3 && m.want == null && m.y + DY[m.d] >= 0 && shut(D.g, m.x + DX[m.d], m.y + DY[m.d], m.d),
          );
        }
      };
      /* a drag that starts on (or near) a monster sets the way it should go: it turns there at the next opening.
         dragging back turns it around at once; dragging the way it already walks clears it */
      let sw = null;
      const xy = (e) => {
        const r = gd.getBoundingClientRect();
        return [(e.clientX - r.left) / D.u, (e.clientY - r.top) / D.u];
      };
      gd.onpointerdown = (e) => {
        if (G.busy || paused() || !D.mo.length) return;
        const [px, py] = xy(e);
        let b = null,
          bd = 0.95;
        for (const m of D.mo) {
          const d = Math.hypot(m.x + DX[m.d] * m.f + 0.5 - px, m.y + DY[m.d] * m.f + 0.35 - py);
          if (d < bd) (bd = d), (b = m);
        }
        if (!b) return;
        sw = { m: b, x: px, y: py };
        try {
          gd.setPointerCapture(e.pointerId);
        } catch (x) {}
      };
      gd.onpointermove = (e) => {
        if (!sw || paused()) return;
        const [px, py] = xy(e),
          dx = px - sw.x,
          dy = py - sw.y;
        if (Math.hypot(dx, dy) < 0.35) return;
        const want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3,
          m = sw.m;
        /* the finger's trail, fading */
        const t = document.createElement("i");
        t.className = "sw";
        t.style.cssText = `left:${sw.x * D.u}px;top:${sw.y * D.u - 3}px;width:${Math.hypot(dx, dy) * D.u}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
        gd.append(t);
        at(500, () => t.remove());
        sw = null;
        if (!D.mo.includes(m) || m.stun > 0) return;
        if (want == m.d) m.want = null;
        else if (want == (m.d + 2) % 4) {
          /* back: turn around now, from where it is */
          m.x += DX[m.d];
          m.y += DY[m.d];
          m.d = want;
          m.f = 1 - m.f;
          m.want = null;
          if (m.f >= 1) m.f = 0.999;
        } else m.want = want;
        tone(m.want == null ? 420 : 700, 0.06, "sine", 0.1);
        mark(m);
        put(m);
      };
      gd.onpointerup = gd.onpointercancel = () => {
        sw = null;
      };
      G.start = () => {
        D.time = D.left = [70, 70, 75, 80, 85, 90][Math.min(5, G.lv)] * 1000 * slow();
        setup();
        head();
      };
      G.up = (dt) => {
        if (!D.g) return;
        const z = $("gf").clientWidth + "x" + $("gf").clientHeight;
        if (D.z && z != D.z) layout();
        D.z = z;
        tick(dt);
        bar();
      };
      G.stat = () => `${G.prog} מפלצות הגיעו הביתה, ${D.bumps} נתקעו בשיח`;
    },
  });
})();
