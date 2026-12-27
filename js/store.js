/* Saved progress. Everything hangs on game ids and category ids, never on a position in a list,
   so adding, removing or reordering games cannot mix up anyone's progress. */
(() => {
  const KEY = "mon2",
    OLD = "mon1",
    { games, of } = MB.reg;
  const G0 = () => ({
    st: [0, 0, 0, 0, 0, 0, 0],
    hi: [0, 0, 0, 0, 0, 0, 0],
    seen: 0,
    tut: 0,
    lvl: 0,
    help: 0,
    fail: 0,
    base: null,
    n: 0,
  });
  const P0 = () => ({
    v: 2,
    g: {},
    goals: [],
    days: [],
    di: {},
    ses: 0,
    log: [],
    tested: 0,
    n: 0,
    snd: true,
    calm: false,
    open: false,
  });
  /* the "all levels open" switch is a testing tool: it only counts with ?dev in the address */
  const DEV = /[?&]dev\b/.test(location.search);
  /* progress from before games had ids: lists in this fixed order */
  const IDS = ["club", "odd", "band", "air", "shadows", "machine", "recipe"],
    CATS = ["flex", "detail", "memory", "multi", "space", "learn", "orders"];
  function old(p) {
    const z = P0();
    for (const k of ["days", "di", "ses", "tested", "n", "snd", "calm", "open"]) if (p[k] != null) z[k] = p[k];
    z.goals = (p.goals || []).map((i) => CATS[i]).filter(Boolean);
    z.log = (p.log || []).map((a) =>
      Object.fromEntries(a.map((v, i) => [CATS[i], v]).filter((x) => x[0] && x[1] != null)),
    );
    IDS.forEach((id, i) => {
      const g = G0();
      for (const k of ["st", "hi", "seen", "lvl", "help", "fail"]) if (p[k] && p[k][i] != null) g[k] = p[k][i];
      if (!p.lvl) {
        let j = 5;
        while (j >= 0 && !g.st[j]) j--;
        g.lvl = Math.min(5, j + 1);
      }
      if (p.base && p.base[i] != null) g.base = p.base[i];
      g.n = g.hi.some(Boolean) || g.st.some(Boolean) ? 1 : 0;
      z.g[id] = g;
    });
    return z;
  }
  /* a saved value is kept only if it has the same kind as the default (a list of 7 numbers stays one),
     so a damaged or hand-edited save cannot break a screen: anything else falls back to the default */
  const kind = (v) => (v === null ? "null" : Array.isArray(v) ? "list" : typeof v);
  const fit = (def, x) => {
    const z = def;
    if (!x || kind(x) != "object") return z;
    for (const k in def) {
      const v = x[k],
        d = def[k];
      if (k == "base") z[k] = typeof v == "number" ? v : null;
      else if (kind(d) == "list" && d.length == 7)
        z[k] = kind(v) == "list" && v.length == 7 && v.every((n) => typeof n == "number") ? v : d;
      else if (kind(v) == kind(d)) z[k] = v;
    }
    return z;
  };
  function clean(p) {
    const z = fit(P0(), p);
    z.v = 2;
    z.goals = z.goals.filter((c) => typeof c == "string");
    z.log = z.log.filter((x) => kind(x) == "object");
    z.days = z.days.filter((d) => typeof d == "string");
    z.g = Object.fromEntries(
      Object.entries(z.g)
        .filter(([, g]) => kind(g) == "object")
        .map(([id, g]) => [id, fit(G0(), g)]),
    );
    return z;
  }
  const load = (p) => (!p || typeof p != "object" ? P0() : p.v == 2 ? clean(p) : p.st ? old(p) : P0());
  const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k) || "null");
    } catch (e) {
      return null;
    }
  };
  const S = (MB.store = {
    P: load(read(KEY) || read(OLD)),
    load,
    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(S.P));
      } catch (e) {}
    },
    replace(p) {
      S.P = load(p);
    },
    reset() {
      const { snd, calm, open } = S.P;
      S.P = { ...P0(), snd, calm, open };
      S.save();
    },
    g(id) {
      const a = S.P.g;
      return (a[id] = a[id] ? Object.assign(a[id], { ...G0(), ...a[id] }) : G0());
    },
    stars: (id) => S.g(id).st.reduce((a, b) => a + b, 0),
    total: () => Object.values(S.P.g).reduce((a, g) => a + (g.st || []).reduce((x, y) => x + y, 0), 0),
    free(id, i) {
      const g = S.g(id);
      return (
        (DEV && S.P.open) || i <= Math.max(2, g.lvl) || g.st[i - 1] > 0 || g.st[i - 2] == 3 || (i == 6 && g.st[2] > 0)
      );
    },
    /* a category's level is the average of its games that were really played or checked */
    cat(c) {
      const a = of(c)
          .map((g) => S.g(g.id))
          .filter((g) => g.base != null || g.n),
        m = (k) => Math.round(a.reduce((x, g) => x + (g[k] ?? g.lvl), 0) / a.length);
      return a.length ? { v: m("lvl"), b: a.some((g) => g.base != null) ? m("base") : null } : { v: 0, b: null };
    },
    note() {
      const r = {};
      for (const c of MB.reg.cats) {
        const x = S.cat(c.id);
        if (x.b != null) r[c.id] = x.v;
      }
      S.P.log.push(r);
      if (S.P.log.length > 60) S.P.log.splice(1, 1);
    },
    today(b = 0) {
      const d = new Date();
      d.setDate(d.getDate() - b);
      return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    },
    week() {
      const f = new Date();
      f.setHours(0, 0, 0, 0);
      f.setDate(f.getDate() - 6);
      return S.P.days.filter((x) => {
        const [y, m, d] = x.split("-");
        return new Date(y, m - 1, d) >= f;
      }).length;
    },
    /* four games a session. up to two goals: both every time, plus two that rotate. three or four goals: three in turn, plus one other.
    inside a category, the game played least comes first */
    plan() {
      const P = S.P,
        all = MB.reg.cats.map((c) => c.id),
        gl = P.goals.filter((c) => all.includes(c)),
        n = gl.length,
        i = P.ses * 2;
      let a;
      if (n > 2) {
        const g = [...gl],
          x = all.filter((c) => !g.includes(c));
        if (n > 3) g.splice(3 - (P.ses % 4), 1);
        a = [...g, ...(x.length ? [x[P.ses % x.length]] : [])];
      } else {
        const weak = all.filter((c) => !gl.includes(c)).sort((p, q) => S.cat(p).v - S.cat(q).v),
          top = [...gl, ...weak].slice(0, 2),
          x = all.filter((c) => !top.includes(c));
        a = [top[0], x[i % x.length], top[1], x[(i + 1) % x.length]];
      }
      return [...new Set(a.filter(Boolean))].map((c) => ({
        cat: c,
        id: [...of(c)].sort((p, q) => S.g(p.id).n - S.g(q.id).n)[0].id,
      }));
    },
  });
})();
