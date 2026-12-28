/* Drawing and small helpers. No game logic and no saved state here. */
window.MB = window.MB || {};
(() => {
  const rnd = (n) => Math.floor(Math.random() * n),
    pick = (a) => a[rnd(a.length)];
  const shuf = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* one drawing function makes every monster */
  const COL = [
    ["#ff5a4a", "#c9301f"],
    ["#3d9bff", "#1b67c4"],
    ["#ffcb2e", "#d99a00"],
    ["#58cf66", "#2a9440"],
    ["#ff8ad0", "#cf4f9c"],
    ["#ff9a3d", "#cf6a12"],
    ["#d9d2e6", "#aaa0c2"],
  ];
  const BODY = [
    "M50 22C78 22 86 44 84 66C83 84 74 90 50 90S17 84 16 66C14 44 22 22 50 22Z",
    "M50 14C71 14 76 34 76 56V78C76 88 66 90 50 90S24 88 24 78V56C24 34 29 14 50 14Z",
    "M32 24H68Q84 24 84 40V76Q84 90 70 90H30Q16 90 16 76V40Q16 24 32 24Z",
    "M50 20C74 20 82 40 82 60V91L71 83 61 91 50 83 39 91 29 83 18 91V60C18 40 26 20 50 20Z",
  ];
  /* Samsung Internet's dark mode repaints every site and ignores color-scheme. It squeezes small drawn
     shapes to mid-grey (pupils, spots, mouth vanish) but keeps LARGE HTML backgrounds dark. So on Samsung
     (or with ?hd to test) those details are painted as HTML backgrounds inside the drawing. Measured on a
     real phone, colortest pages 2-6, 2026-12-26. Other browsers draw exactly as before. */
  const HD = /SamsungBrowser/.test(navigator.userAgent) || /[?&]hd\b/.test(location.search);
  const FO = (x, y, w, h, css) =>
    `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;${css}"></div></foreignObject>`;
  const DOTS = (d) =>
    d.length
      ? FO(
          4,
          -14,
          92,
          112,
          "background:" +
            d
              .map(
                ([x, y, rx, ry, c]) =>
                  `radial-gradient(${rx}px ${ry}px at ${(x - 4).toFixed(2)}px ${(y + 14).toFixed(2)}px,${c} 92%,transparent 100%)`,
              )
              .join(","),
        )
      : "";
  function mon(m, inner) {
    const [c, d] = COL[m.c],
      s = m.s || 0,
      t = [22, 14, 24, 20][s],
      w = [20, 13, 22, 18][s],
      K = "#1d1238",
      e = m.e || 2,
      dx = (m.l || 0) * 4;
    const horn = `<path d="M${42 - w} ${t + 16}Q${38 - w} ${t - 10} ${47 - w} ${t - 15}Q${48 - w} ${t - 3} ${61 - w} ${t + 4}Z" fill="#fff1cf" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
    const dots = [];
    const ey =
      e == 1
        ? [[50, 46, 14]]
        : e == 2
          ? [
              [37, 47, 10],
              [63, 47, 10],
            ]
          : [
              [31, 49, 8],
              [50, 43, 9],
              [69, 49, 8],
            ];
    const mo = [
      `<path d="M38 66Q50 78 62 66" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
      (HD
        ? FO(34, 64, 32, 18, `border-radius:0 0 16px 16px/0 0 18px 18px;background:${K}`)
        : `<path d="M34 64H66Q64 82 50 82T34 64Z" fill="${K}"/>`) +
        `<path d="M40 64h7v6h-7z${m.o ? "M53 64h7v6h-7z" : ""}" fill="#fff"/>`,
      HD ? "" : `<ellipse cx="50" cy="71" rx="6" ry="7" fill="${K}"/>`,
      `<path d="M39 73Q50 64 61 73" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
    ][m.m || 0];
    const g = `<ellipse cx="35" cy="91" rx="10" ry="5" fill="${d}"/><ellipse cx="65" cy="91" rx="10" ry="5" fill="${d}"/>${m.h ? horn + `<g transform="matrix(-1 0 0 1 100 0)">${horn}</g>` : ""}<path d="${BODY[s]}" fill="${d}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="${BODY[s]}" transform="translate(1.5 2.5) scale(.93)" fill="${c}"/>${m.p ? (HD ? (dots.push([28, 70, 5, 5, d], [73, 64, 4, 4, d], [70, 76, 5, 5, d]), "") : `<g fill="${d}"><circle cx="28" cy="70" r="5"/><circle cx="73" cy="64" r="4"/><circle cx="70" cy="76" r="5"/></g>`) : ""}${ey.map(([x, y, r]) => m.z ? `<path d="M${x - r} ${y}Q${x} ${y + r * 0.9} ${x + r} ${y}" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${K}" stroke-width="2.5"/>${HD ? (dots.push([x + (dx * r) / 10, y + 1, r * 0.48, r * 0.48, K]), "") : `<circle cx="${x + (dx * r) / 10}" cy="${y + 1}" r="${r * 0.48}" fill="${K}"/>`}`).join("")}${mo}${HD ? DOTS(m.m == 2 ? [...dots, [50, 71, 6, 7, K]] : dots) : ""}${m.t ? `<path d="M36 ${t + 5}L51 ${t - 22} 64 ${t + 5}Q50 ${t + 11} 36 ${t + 5}Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M42 ${t - 5}l16-2M39 ${t + 1}l23-1" stroke="#ff4fa8" stroke-width="4"/><circle cx="51" cy="${t - 21}" r="4.5" fill="#ff4fa8" stroke="${K}" stroke-width="2.5"/>` : ""}`;
    return inner ? g : `<svg viewBox="4 -14 92 112" aria-hidden="true">${g}</svg>`;
  }
  const some = () => ({
    c: rnd(6),
    s: rnd(4),
    e: 1 + rnd(3),
    m: rnd(4),
    h: rnd(2),
    p: rnd(2),
    l: rnd(3) - 1,
    t: 0,
    o: rnd(2),
  });
  const STAR = (on, d = 0) =>
    `<svg width="22" height="22" viewBox="0 0 24 24" class="star ${on ? "" : "off"}" style="animation-delay:${d}ms"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`;
  const ALB = [
    ["פלופ", { c: 3, s: 0, e: 1, m: 0 }],
    ["זוזו", { c: 4, s: 1, e: 2, m: 1, h: 1 }],
    ["גרגר", { c: 1, s: 2, e: 3, m: 1, o: 1 }],
    ["בלופי", { c: 2, s: 3, e: 2, m: 2, t: 1 }],
    ["קוצי", { c: 0, s: 0, e: 2, m: 3, h: 1, p: 1 }],
    ["ציפצי", { c: 5, s: 1, e: 1, m: 1, t: 1 }],
    ["מוקי", { c: 1, s: 3, e: 1, m: 2, h: 1 }],
    ["טוטי", { c: 4, s: 2, e: 3, m: 0, p: 1 }],
    ["שנצי", { c: 3, s: 1, e: 3, m: 1, h: 1, o: 1 }],
    ["דובלה", { c: 2, s: 0, e: 3, m: 0, h: 1, p: 1 }],
    ["פיצי", { c: 0, s: 3, e: 1, m: 1, t: 1, p: 1 }],
    ["המלך בומבה", { c: 5, s: 2, e: 3, m: 1, h: 1, t: 1, o: 1 }],
  ];
  /* plain symbols, drawn in a 24 by 24 box */
  const SYM = [
    '<path d="M12 3l9.5 17h-19z"/>',
    '<circle cx="12" cy="12" r="9"/>',
    '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/>',
    '<path d="M12 2l3 7 7.5.6-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5L9 9z"/>',
    '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  ];
  /* pieces for tutorial pictures, on a 300 by 190 stage */
  const INK = "#1d1238",
    put = (svg, x, y, w, h = w) => svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
  const A = {
    stage: (bg, ...a) =>
      `<svg viewBox="0 0 300 190" class="sc" aria-hidden="true"><rect width="300" height="190" rx="24" fill="${bg}"/>${a.join("")}</svg>`,
    who: (m, x, y, s) => put(mon(m), x, y, s, s * 1.2),
    put,
    box: (x, y, w, h, f, o = "") =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(14, h / 3)}" fill="${f}" ${o}/>`,
    say: (t, x, y, z = 17, f = INK) =>
      `<text x="${x}" y="${y}" font-size="${z}" font-weight="900" fill="${f}" text-anchor="middle" direction="rtl">${t}</text>`,
    line: (d, c = INK, w = 6, o = "") =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,
    /* a pointing hand. how: tap, right, left, up */
    hand: (x, y, how = "tap") =>
      `<g transform="translate(${x} ${y})"><g class="hd ${how}"><path d="M0 0c5-3 9 0 10 5l3 15 14 4c7 2 9 6 8 13l-3 17H9L-5 36c-4-6 2-11 7-7l2 2L-4 8C-5 4-4 1 0 0z" fill="#fff" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/></g></g>`.replace(
        "3.500",
        "3.5",
      ),
    sym: (i, x, y, s, f) =>
      `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${f}">${SYM[i]}</svg>`,
  };
  MB.art = { scene: A, rnd, pick, shuf, COL, mon, some, STAR, ALB, SYM };
})();
