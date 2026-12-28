/* The screens. Everything is drawn from the lists in MB.reg, so new games and categories appear by themselves. */
(() => {
  const { pick, mon, STAR, ALB } = MB.art,
    R = MB.reg,
    S = MB.store,
    E = MB.engine,
    $ = (i) => document.getElementById(i),
    P = () => S.P;
  let stack = ["home"],
    game = R.games[0],
    lv = 0,
    run = null,
    check = null,
    editing = false,
    tab = 0,
    page5 = 0,
    cat = "",
    slide = 0,
    replay = false,
    day = 0,
    onYes = null;
  const CHEER = ["אתם בדרך הנכונה", "יופי של ניסיון", "כל סיבוב מלמד משהו", "ממשיכים, צעד אחר צעד"];
  const TT = {
    home: "מפלצות בראש",
    album: "האוסף שלי",
    how: "איך משחקים",
    settings: "הגדרות",
    plan: "התוכנית שלי",
    guide: "איך להתאמן",
    diary: "היומן שלי",
    prog2: "ההתקדמות שלי",
    hi: "מפלצות בראש",
    goals: "המטרות שלי",
    feed: "כל הכבוד!",
  };
  const GD = [
    [
      ["3", "<b>ימים בשבוע, לא רצופים</b>יותר מזה לא הוסיף במחקרים"],
      ["15", "<b>דקות בכל פעם</b>שניים עד ארבעה אימונים ברצף, כל עוד מרוכזים"],
      ["4", "<b>שבועות, ואז מבדק חוזר</b>בערך באותה שעה, כשאתם ערניים"],
      ["1", "<b>הרגל אחד מהחיים בכל שבוע</b>כאן נמצא רוב הסיכוי לשינוי ביומיום"],
    ],
    [
      ["1", "<b>שבוע ראשון: קפיצה מהירה</b>בעיקר כי מכירים את המשחק"],
      ['<bdi dir="ltr">2–4</bdi>', "<b>שבועות: שיפור איטי ויציב</b>פחות טעויות ופחות צורך בעזרה"],
      ["💡", "<b>מהמשחק לחיים: כאן נכנסים הטיפים</b>המשחקים מחזקים את המיומנות. הטיפים ליום הם הגשר לעבודה וללימודים"],
      ["✓", "<b>איך תדעו שזה עוזר?</b>בחרו דבר אחד למדוד, כמו כמה פעמים ביום איבדתם ריכוז"],
    ],
  ];
  /* the way back from a game: its levels, then the category's page of games */
  const way = () => ["games", "levels"];
  const cur = () => stack[stack.length - 1],
    lname = (i) => (i == 6 ? "ללא סוף" : "רמה " + (i + 1)),
    got = () => Math.min(ALB.length, Math.floor(S.total() / 5)),
    tint = (g) => R.cat(g.cat).bg;
  const checks = () => R.cats.map((c) => R.of(c.id).find((g) => g.test)).filter(Boolean);

  /* lays out any number of items: as many as fit the screen, the rest on further pages */
  /* fixed: a set number of rows per page, all the same size, even when a page has fewer items */
  function pager(host, items, { cols = 1, min = 50, max = 150, gap = 10, cls = "", fixed = 0 }) {
    const H = host.clientHeight,
      fit = (h) => Math.max(1, Math.floor((h - 5 + gap) / (min + gap)));
    let rows = fixed || fit(H);
    const need = Math.ceil(items.length / cols),
      many = need > rows;
    if (many && !fixed) rows = fit(H - 50);
    const per = rows * cols,
      n = Math.ceil(items.length / per);
    host.innerHTML = `<div class="pager"><div class="pgs">${Array.from({ length: n }, (_, i) => {
      const a = items.slice(i * per, i * per + per);
      const tr = fixed ? `repeat(${rows},minmax(0,1fr));align-content:stretch` : `repeat(${Math.ceil(a.length / cols)},minmax(${min}px,${max}px))`;
      return `<div class="pg ${cls}" style="grid-template-columns:repeat(${cols},minmax(0,1fr));grid-template-rows:${tr};gap:${gap}px">${a.join("")}</div>`;
    }).join(
      "",
    )}</div>${many ? `<div class="pgn"><button data-p="-1" aria-label="הקודם"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button><span></span><button data-p="1" aria-label="הבא"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button></div>` : ""}</div>`;
    if (!many) return;
    const box = host.querySelector(".pgs"),
      [a, b] = host.querySelectorAll(".pgn button"),
      at = () => Math.round(Math.abs(box.scrollLeft) / (box.clientWidth + 16)),
      up = () => {
        host.querySelector(".pgn span").textContent = `${at() + 1} מתוך ${n}`;
        a.disabled = at() < 1;
        b.disabled = at() > n - 2;
      };
    for (const x of [a, b])
      x.onclick = (e) => {
        e.stopPropagation();
        box.children[at() + +x.dataset.p]?.scrollIntoView({ inline: "start", block: "nearest", behavior: "smooth" });
      };
    box.onscroll = up;
    up();
  }

  const demo = () => {
    let d = null;
    try {
      d = game.demo?.();
    } catch (e) {
      console.error(e);
    }
    return d?.length ? d : [[mon(game.m), game.how]];
  };
  /* a card picture fills its frame */
  const cover = (g) => {
    let c = "";
    try {
      c = g.cover ? g.cover() : g.demo()[0][0];
    } catch (e) {
      c = mon(g.m);
    }
    return c.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
  };
  const row = (m, mid, end = "<span></span>") => `<div class="row">${mon(m)}${mid}${end}</div>`;
  const DRAW = {
    home() {
      const n = got(),
        t = S.total(),
        all = n >= ALB.length;
      $("pT").textContent = all ? "כל המפלצות נאספו" : `עוד ${(n + 1) * 5 - t} כוכבים למפלצת חדשה`;
      $("pB").style.width = (all ? 100 : (t % 5) * 20) + "%";
      $("pM").innerHTML = mon(ALB[Math.min(n, ALB.length - 1)][1]);
      $("pM").className = all ? "" : "lock";
      pager(
        $("tiles"),
        R.cats.map((c) => {
          const g = R.of(c.id);
          return `<button class="tile" data-c="${c.id}" style="--gc:${c.color}"><strong>${c.n}</strong><small>${g.length == 1 ? "משחק אחד" : g.length + " משחקים"}</small><em>${g.reduce((a, x) => a + S.stars(x.id), 0)}/${g.length * 18} ${STAR(1)}</em><span>${mon(c.mon)}</span></button>`;
        }),
        { cols: 2, min: 76, max: 150 },
      );
      $("start").textContent = P().tested == 1 ? "לאימון של היום" : "למבדק הפתיחה";
    },
    levels() {
      const s = S.g(game.id);
      $("ttl").textContent = R.cat(game.cat).n;
      $("lC").innerHTML = cover(game);
      $("lN").textContent = game.n;
      $("lI").textContent = game.sh;
      $("lg").innerHTML = [0, 1, 2, 3, 4, 5]
        .map((i) => {
          const f = S.free(game.id, i);
          return `<button class="lv ${f && i == s.lvl ? "next" : ""}" data-l="${i}" aria-disabled="${!f}" aria-label="רמה ${i + 1}, ${f ? s.st[i] + " מתוך 3 כוכבים" : "נעולה"}"><b>${i + 1}</b>${f ? `<span class="stars">${[0, 1, 2].map((k) => STAR(k < s.st[i])).join("")}</span>` : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</button>`;
        })
        .join("");
      const f = S.free(game.id, 6);
      $("endless").setAttribute("aria-disabled", !f);
      $("endless").textContent = f ? "ללא סוף" + (s.hi[6] ? `, שיא ${s.hi[6]}` : "") : "ללא סוף, נפתח אחרי רמה 3";
    },
    /* the tutorial: a few pictures, one sentence each. a game without one shows its instructions */
    brief() {
      const d = demo(),
        x = d[slide],
        last = slide >= d.length - 1;
      $("ttl").textContent = "איך משחקים";
      $("bN").textContent = game.n;
      $("bM").innerHTML = x[0];
      $("bM").className = game.demo ? "" : "solo";
      $("bT").textContent = x[1];
      $("bO").innerHTML = d.length > 1 ? d.map((_, i) => `<i class="${i == slide ? "on" : ""}"></i>`).join("") : "";
      $("go").textContent = !last ? "הבא" : replay ? "הבנתי" : "יאללה, לשחק";
      $("skip").style.visibility = last ? "hidden" : "";
      $("skip").textContent = replay ? "סגירה" : "לדלג על ההדגמה";
      $("bS").textContent = check
        ? `מבדק, משחקון ${check.i + 1} מתוך ${check.list.length}`
        : "מאמן: " + R.cat(game.cat).n;
    },
    play() {
      $("ttl").textContent = check ? "מבדק: " + game.n : game.n.replace("?", "") + ", " + lname(lv);
    },
    result() {
      $("ttl").textContent = game.n.replace("?", "") + ", " + lname(lv);
    },
    hi() {
      const n = checks().length;
      $("trio").innerHTML = R.cats
        .slice(0, 3)
        .map((c) => mon(c.mon))
        .join("");
      $("hiN").textContent = n;
      $("hiT").textContent = `בערך ${n} דקות`;
    },
    goals() {
      gNote();
      pager(
        $("go6"),
        R.cats.map(
          (c) =>
            `<button data-c="${c.id}" aria-pressed="${P().goals.includes(c.id)}">${mon(c.mon)}<span>${c.n}</span></button>`,
        ),
        { cols: 2, min: 74, max: 120, gap: 8 },
      );
      $("gGo").textContent = editing ? "לשמור" : "למבדק";
    },
    /* the games of a category: always 6 to a page (2 by 3), every card the same size in every category */
    games() {
      const all = R.of(cat);
      $("ttl").textContent = R.cat(cat).n;
      pager(
        $("gl"),
        all.map(
          (g) =>
            `<button class="gc" data-id="${g.id}"><div class="cv">${cover(g)}</div><span><strong>${g.n}</strong><small>${g.sh}</small><em>${S.stars(g.id)}/18 ${STAR(1)}</em></span>${S.g(g.id).seen ? "" : '<i class="new">חדש</i>'}</button>`,
        ),
        { cols: 2, gap: 14, cls: "two", fixed: 3 },
      );
    },
    plan() {
      const p = P(),
        n = p.ses % 10,
        due = p.ses > 0 && n == 0,
        w = S.week();
      $("plB").innerHTML =
        `<div class="hd"><h2>${due ? "השלמתם 10 אימונים!" : "אימון " + (n + 1) + " מתוך 10"}</h2><span>${w < 3 ? `השבוע: ${w} מתוך 3 ימים` : "השלמתם את השבוע"}</span></div><div class="pb"><i style="width:${due ? 100 : n * 10}%"></i></div>` +
        S.plan()
          .map((x, i) => {
            const g = R.game(x.id);
            return row(
              g.m,
              `<span><b>${g.n}</b><small>${R.cat(x.cat).n}, ${p.goals.includes(x.cat) ? "מטרה שלכם" : i % 2 ? "לאיזון" : "לחיזוק"}</small></span>`,
              `<em>רמה ${S.g(x.id).lvl + 1}</em>`,
            );
          })
          .join("");
      $("plGo").textContent = due ? "למבדק חוזר" : "להתחיל, בערך 5 דקות";
      $("plGo").onclick = due ? startCheck : train;
      $("plAlt").textContent = due ? "להמשיך באימונים" : "לשנות מטרות";
      $("plAlt").onclick = due
        ? train
        : () => {
            editing = true;
            go("goals");
          };
    },
    prog2() {
      const p = P();
      pager(
        $("pgB"),
        R.cats.map((c) => {
          const { v, b } = S.cat(c.id),
            l = p.log.map((x) => x[c.id]).filter((x) => x != null),
            d = b == null ? 0 : v - b;
          return row(
            c.mon,
            `<span><b>${c.n}</b><small>רמה ${v + 1}${d > 0 ? ` <bdi dir="ltr" style="color:var(--ok);font-weight:900">+${d}</bdi>` : ""}</small><div class="seg">${[0, 1, 2, 3, 4, 5].map((k) => `<i class="${k <= v ? "on" : ""} ${b == k ? "b" : ""}"></i>`).join("")}</div></span>`,
            l.length > 1
              ? `<svg class="sp" viewBox="-3 -3 58 34" aria-hidden="true"><polyline points="${l.map((y, x) => ((x / (l.length - 1)) * 52).toFixed(1) + "," + (28 - (y / 5) * 28).toFixed(1)).join(" ")}" fill="none" stroke="#3DBE7C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`
              : undefined,
          );
        }),
        { min: 46, max: 62, gap: 6 },
      );
      $("pgN").textContent = `המסגרת: נקודת הפתיחה. אימונים: ${p.ses}`;
      $("pgGo").textContent = p.tested == 1 ? "לתוכנית שלי" : "למבדק הפתיחה";
      $("pgGo").onclick = () => go(p.tested == 1 ? "plan" : "hi");
    },
    guide() {
      for (const b of $("guT").children) b.setAttribute("aria-pressed", +b.dataset.t == tab);
      const cs = [...R.cats].sort((a, b) => P().goals.includes(b.id) - P().goals.includes(a.id)),
        tips = [0, 1, 2].flatMap((j) => cs.filter((c) => c.life[j]).map((c) => [c, c.life[j]])),
        pages = Math.ceil(tips.length / 5);
      page5 %= pages;
      $("guB").innerHTML =
        tab < 2
          ? GD[tab]
              .map(
                ([n, t]) =>
                  `<div class="row" style="grid-template-columns:52px 1fr"><div class="big">${n}</div><span>${t}</span></div>`,
              )
              .join("")
          : [0, 1, 2, 3, 4]
              .map((i) => tips[(page5 * 5 + i) % tips.length])
              .map(
                ([c, t]) =>
                  `<div class="row" style="grid-template-columns:44px 1fr">${mon(c.mon)}<span><b>${c.n}</b>${t}</span></div>`,
              )
              .join("");
      $("guGo").textContent = tab < 2 ? "הבנתי, לתוכנית שלי" : "עוד טיפים";
    },
    diary() {
      const p = P(),
        e = p.di[S.today(day)] || [0, 0];
      for (const b of $("dT").children) b.setAttribute("aria-pressed", +b.dataset.t == day);
      $("d0").textContent = e[0];
      $("d1").textContent = e[1];
      for (const b of document.querySelectorAll(".stp button")) {
        const [i, v] = b.dataset.d.split(",").map(Number);
        b.disabled = v < 0 ? e[i] <= (i ? 0 : e[1]) : !!i && e[1] >= e[0];
      }
      $("dB").innerHTML = [6, 5, 4, 3, 2, 1, 0]
        .map((b) => {
          const x = p.di[S.today(b)],
            q = x && x[0] ? Math.round((x[1] / x[0]) * 100) : null,
            d = new Date();
          d.setDate(d.getDate() - b);
          return `<span><div><i style="height:${q || 0}%"></i></div>${q == null ? "–" : q + "%"}<br>${"אבגדהוש"[d.getDay()]}׳</span>`;
        })
        .join("");
      const ks = Object.keys(p.di)
          .filter((k) => p.di[k][0])
          .map((k) => {
            const [y, m, d] = k.split("-");
            return [+new Date(y, m - 1, d), p.di[k]];
          })
          .sort((a, b) => a[0] - b[0]),
        t0 = ks.length ? ks[0][0] : Date.now(),
        wk = Math.floor((Date.now() - t0) / 6048e5),
        pc = (a) => {
          const n = a.reduce((x, y) => x + y[1][0], 0);
          return n ? Math.round((a.reduce((x, y) => x + y[1][1], 0) / n) * 100) : null;
        };
      const a = pc(ks.filter((k) => k[0] < t0 + 6.9 * 864e5)),
        c = pc(ks.filter((k) => k[0] > Date.now() - 7 * 864e5));
      $("dN").textContent =
        wk < 1
          ? "שבוע ראשון: רק סופרים, בלי לשנות כלום"
          : "ההרגל: לכתוב, לחזור במילים שלי, לאשר." + (a != null && c != null ? ` שבוע ראשון ${a}%, עכשיו ${c}%` : "");
    },
    album() {
      pager(
        $("al"),
        ALB.map(
          ([n, m], i) =>
            `<div class="${i < got() ? "" : "no"}">${mon(m)}<span>${i < got() ? n : (i + 1) * 5 + " כוכבים"}</span></div>`,
        ),
        { cols: 3, min: 84, max: 150, gap: 8 },
      );
    },
    how() {
      pager(
        $("hw"),
        R.games.map((g) => `<div class="hw">${mon(g.m)}<p><b>${g.n}</b>${g.sh}</p></div>`),
        { min: 66, max: 80, gap: 7 },
      );
    },
    feed() {},
    settings() {
      for (const k of ["snd", "calm", "open"]) $(k).checked = P()[k];
      $("devOpen").hidden = !/[?&]dev\b/.test(location.search);
    },
  };

  function show(focus = true) {
    const s = cur(),
      inGame = ["games", "levels", "brief", "play", "result"].includes(s);
    for (const e of document.querySelectorAll("main>section")) e.hidden = e.id != s;
    if (!["brief", "play", "result"].includes(s)) {
      run = null;
      check = null;
    }
    document.body.classList.toggle("game", inGame);
    /* in a game: graphite with a hint of its category's color; elsewhere the page color from css */
    if (inGame && tint(game)) document.body.style.setProperty("--bg", tint(game));
    else document.body.style.removeProperty("--bg");
    cat = game.cat;
    $("back").hidden = s == "home";
    $("ttl").textContent = TT[s] || "";
    DRAW[s]();
    if (focus) $("ttl").focus({ preventScroll: true });
  }
  const go = (s) => {
    stack = s == "home" ? ["home"] : ["home", s];
    show();
  };
  const at = (...a) => {
    stack = ["home", ...a];
    show();
  };
  let rz = 0;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (["home", "games", "goals", "prog2", "album", "how"].includes(cur())) show(false);
    }, 150);
  });

  /* playing */
  const launch = (id, l) => {
    game = R.game(id);
    lv = l;
    slide = 0;
    replay = false;
    if (S.g(id).tut) return begin();
    at(...(check ? ["brief"] : [...way(), "brief"]));
  };
  function begin() {
    const s = S.g(game.id);
    s.seen = s.tut = 1;
    S.save();
    const test = !!check;
    if (test) lv = 0;
    const help = test || lv == 6 ? 0 : s.help;
    at(...(test ? ["brief", "play"] : [...way(), "play"]));
    E.play(game, {
      lv,
      test,
      help,
      title: test ? "מוכנים?" : lname(lv),
      ms: help ? 3600 : 1900,
      text: test
        ? "פשוט משחקים. הקושי יתאים את עצמו אליכם."
        : lv == 6
          ? "ממשיכים עד שנגמרים הלבבות"
          : game.tw[lv] + (help ? `<p style="margin-top:8px;font-weight:500">הפעם עם עזרה: ${game.aid}</p>` : ""),
      done: (r) => (r.test ? checked(r) : finish(r)),
      crash: crashed,
    });
  }
  const train = () => {
    const list = S.plan();
    at("plan");
    run = { list, i: 0, res: [], from: Object.fromEntries(R.cats.map((c) => [c.id, S.cat(c.id).v])) };
    launch(list[0].id, S.g(list[0].id).lvl);
  };
  const startCheck = () => {
    const list = checks();
    at("hi");
    check = { list, i: 0, res: {} };
    launch(list[0].id, 0);
  };
  function checked(r) {
    check.res[game.id] = r.level;
    const c = check;
    if (++c.i < c.list.length) return launch(c.list[c.i].id, 0);
    const p = P(),
      first = !p.log.length;
    for (const id in c.res) {
      const v = c.res[id],
        s = S.g(id);
      s.lvl = v;
      s.help = s.fail = 0;
      if (s.base == null) s.base = v;
      for (const g of R.of(R.game(id).cat)) {
        const o = S.g(g.id);
        if (!o.n && o.base == null) o.lvl = v;
      }
    }
    if (p.tested == 1 && p.ses && p.ses % 10 == 0) p.ses++;
    p.tested = 1;
    S.note();
    S.save();
    go("prog2");
    if (first) $("ttl").textContent = "נקודת הפתיחה שלי";
  }
  const sessionEnd = () => {
    const p = P();
    p.ses++;
    if (!p.days.includes(S.today())) p.days = [...p.days, S.today()].slice(-60);
    S.note();
    S.save();
    const r = run;
    go("feed");
    feedback(r);
  };
  /* next game of today's training, or its end */
  const step = () => {
    const last = run.i >= run.list.length - 1,
      nx = last ? null : R.game(run.list[run.i + 1].id);
    return {
      t: last ? "סיימתי את האימון" : "הבא: " + nx.n,
      f: () => {
        if (last) return sessionEnd();
        run.i++;
        launch(nx.id, S.g(nx.id).lvl);
      },
    };
  };
  const btn = (id, t, f) => {
    $(id).textContent = t;
    $(id).onclick = f;
  };
  function finish(r) {
    const s = S.g(game.id),
      e = lv == 6,
      win = r.win,
      stars = r.stars,
      b = got(),
      old = s.hi[lv];
    P().n++;
    s.n++;
    if (!e) s.st[lv] = Math.max(s.st[lv], stars);
    s.hi[lv] = Math.max(old, r.score);
    let down = false;
    if (!e) {
      if (win) {
        s.fail = 0;
        s.lvl = Math.min(5, Math.max(s.lvl, lv + (stars > 1 ? 1 : 0)));
        if (stars == 1) s.help = Math.max(1, s.help);
        if (stars == 3) s.help = Math.max(0, s.help - 1);
      } else {
        s.help = Math.min(3, s.help + 1);
        if (++s.fail > 1) {
          s.fail = 0;
          if (lv > 0) {
            down = true;
            s.lvl = lv - 1;
          }
        }
      }
      if (P().tested == 1 && s.base == null) s.base = s.lvl;
    }
    S.save();
    const hard = !win && !e,
      rec = r.score > old && old > 0,
      a = got();
    run?.res.push({ id: game.id, lv, hard, rec, ...r });
    $("rM").innerHTML = mon({ ...game.m, m: win || e ? 1 : 0 });
    $("rM").className = win || e ? "win" : "";
    $("rM").hidden = a > b;
    $("rH").textContent = e
      ? rec
        ? "שיא חדש!"
        : "איזה סיבוב"
      : win
        ? pick(
            [
              ["כל הכבוד, עברתם!", "יש! עברתם את הרמה"],
              ["יפה מאוד!", "איזו עבודה יפה!"],
              ["מושלם!", "וואו, כל הלבבות נשמרו!", "מדהים!"],
            ][stars - 1],
          )
        : r.prog / r.goal > 0.7
          ? "כמעט שם!"
          : pick(CHEER);
    $("rS").hidden = e || hard;
    $("rK").hidden = $("rP").hidden = hard;
    $("rS").innerHTML = [0, 1, 2].map((i) => STAR(i < stars, i * 160)).join("");
    $("rP").textContent = r.score;
    $("rK").textContent = r.stat;
    /* short on purpose: the button already offers help, so only one short tip */
    const tp = run ? null : bothTip(game, s.n);
    $("rT").textContent = tp ? `טיפ: ${tp[0]}` : "";
    $("rD").textContent = hard ? r.hard || (r.prog ? `הצלחתם ${r.prog} מתוך ${r.goal}` : "") : rec ? "שיא חדש!" : "";
    $("rD").hidden = !$("rD").textContent;
    $("rU").hidden = a <= b;
    if (a > b) $("rU").innerHTML = mon(ALB[a - 1][1]) + `<span>מפלצת חדשה באוסף: ${ALB[a - 1][0]}</span>`;
    const play = (l) => () => {
        lv = l;
        begin();
      },
      levels = () => at(...way()),
      nx = win && lv < 5,
      jump = nx && stars == 3 && !r.help && lv < 4;
    if (hard) {
      btn("next", down ? "לרמה " + lv + ", עם עזרה" : "שוב, עם עזרה", play(down ? lv - 1 : lv));
      btn("alt", "כל הרמות", levels);
    } else {
      btn(
        "next",
        jump ? "לקפוץ לרמה " + (lv + 3) : nx ? "לרמה " + (lv + 2) : e || !win ? "עוד פעם" : "למצב ללא סוף",
        play(jump ? lv + 2 : nx ? lv + 1 : win ? 6 : lv),
      );
      if (win && !e && stars < 3) btn("alt", "שוב, בשביל 3 כוכבים", play(lv));
      else if (jump) btn("alt", "לרמה " + (lv + 2), play(lv + 1));
      else btn("alt", "כל הרמות", levels);
    }
    if (run) {
      const x = step();
      if (hard) btn("alt", x.t, x.f);
      else {
        btn("next", x.t, x.f);
        btn("alt", "שוב את המשחק הזה", play(lv));
      }
    }
    at(...way(), "result");
    fit("result");
  }
  /* keeps a full summary on one screen: drops the picture first, then shrinks a little */
  function fit(id) {
    const m = document.querySelector(`#${id} .mid`),
      need = () => {
        const r = [...m.children].map((e) => e.getBoundingClientRect()).filter((x) => x.height);
        return Math.max(...r.map((x) => x.bottom)) - Math.min(...r.map((x) => x.top));
      };
    m.style.zoom = "";
    const H = m.clientHeight,
      pic = m.firstElementChild;
    if (need() > H) pic.hidden = true;
    const n = need();
    if (n > H) m.style.zoom = Math.max(0.72, H / n - 0.02).toFixed(3);
  }
  /* one tip that holds in the game and in life. it changes from round to round */
  const bothTip = (g, n) => (g.both.length ? g.both[n % g.both.length] : null);
  /* end of a session: first what really went well, then one practical tip */
  function feedback(r) {
    const res = r.res,
      name = (x) => R.game(x.id).n,
      up = R.cats
        .map((c) => [c, S.cat(c.id).v - r.from[c.id]])
        .filter((x) => x[1] > 0)
        .sort((a, b) => b[1] - a[1])[0],
      won = res.filter((x) => x.win),
      perfect = won.filter((x) => x.stars == 3),
      rec = res.find((x) => x.rec),
      top = [...res].sort((a, b) => b.top - a.top)[0],
      best = perfect[perfect.length - 1] || won[won.length - 1];
    const facts = [];
    let h;
    if (perfect.length > 2) {
      h = "וואו, איזה אימון!";
      facts.push(`${perfect.length} סיבובים מושלמים`);
    }
    if (up) {
      h = h || `עליתם רמה: ${up[0].n}!`;
      facts.push(`עכשיו ברמה ${S.cat(up[0].id).v + 1}`);
    }
    if (rec) {
      h = h || "שברתם שיא!";
      facts.push(`שיא חדש ב״${name(rec)}״, ${rec.score} נקודות`);
    }
    if (best && facts.length < 2) {
      h = h || (best.stars == 3 ? "איזה ביצוע יפה!" : "כל הכבוד לכם!");
      if (best.stat) facts.push(`״${name(best)}״: ${best.stat}`);
    }
    if (!won.length) {
      h = "איזו התמדה!";
      facts.unshift("היה מאתגר, וסיימתם הכול");
    }
    if (facts.length < 2 && top && top.top > 4) facts.push(`רצף של ${top.top} הצלחות ב״${name(top)}״`);
    $("fM").hidden = false;
    $("fH").textContent = h || "סיימתם אימון שלם!";
    $("fP").textContent = facts[0] || "";
    $("fM").innerHTML = res
      .map((x) => x.id)
      .filter((x, i, a) => a.indexOf(x) == i)
      .slice(0, 4)
      .map((id) => mon({ ...R.game(id).m, m: 1 }))
      .join("");
    /* the tip comes from the game where it can help most */
    const need = [...res]
        .sort((a, b) => (a.win ? a.stars : 0) - (b.win ? b.stars : 0))
        .find((x) => R.game(x.id).both.length),
      g = need && R.game(need.id),
      t = g && bothTip(g, P().ses);
    $("fT").hidden = !t;
    if (t)
      $("fT").innerHTML =
        `<small>טיפ להיום</small><h3>${t[0]}</h3><p><b>במשחק:</b> ${t[1]}</p><p><b>בחיים:</b> ${t[2]}</p>`;
    fit("feed");
  }
  /* one game broke: say so, count nothing, carry on */
  function crashed(g) {
    $("rM").innerHTML = mon({ ...g.m, m: 2 });
    $("rM").className = "";
    $("rM").hidden = false;
    $("rH").textContent = "משהו השתבש במשחק הזה";
    $("rS").hidden = $("rP").hidden = $("rK").hidden = $("rU").hidden = true;
    $("rD").textContent = "הסיבוב לא נספר, וההתקדמות שלכם שמורה. שאר המשחקים עובדים כרגיל.";
    $("rT").textContent = "";
    if (check) {
      const c = check;
      btn("next", "להמשיך במבדק", () => {
        c.res[g.id] = S.g(g.id).lvl;
        c.list.splice(c.i, 1);
        delete c.res[g.id];
        if (c.i < c.list.length) launch(c.list[c.i].id, 0);
        else go("home");
      });
    } else if (run) {
      const x = step();
      btn("next", x.t, x.f);
    } else btn("next", "לבית", () => go("home"));
    btn("alt", "לנסות שוב", begin);
    at("result");
  }

  /* buttons */
  function ask(h, p, no, yes, f) {
    $("aH").textContent = h;
    $("aP").textContent = p;
    $("aNo").textContent = no;
    $("aYes").textContent = yes;
    onYes = f;
    $("ask").showModal();
  }
  $("aNo").onclick = () => $("ask").close();
  $("aYes").onclick = () => {
    $("ask").close();
    onYes && onYes();
  };
  const leave = (f) =>
    E.on
      ? ask("לעצור באמצע?", "הניקוד בסיבוב הזה לא יישמר.", "להמשיך לשחק", "לצאת", () => {
          E.stop();
          f();
        })
      : f();
  $("back").onclick = () => {
    if (cur() == "brief" && slide) {
      slide--;
      return show(false);
    }
    leave(() => {
      stack.pop();
      show();
    });
  };
  $("burger").onclick = () => {
    $("nav").innerHTML = ["home", "plan", "prog2", "guide", "diary", "album", "how", "settings"]
      .map(
        (k) =>
          `<button data-m="${k}" ${cur() == k ? 'aria-current="page"' : ""}>${k == "home" ? "בית" : TT[k]}</button>`,
      )
      .join("");
    $("menu").showModal();
  };
  $("mx").onclick = () => $("menu").close();
  $("menu").onclick = (e) => {
    if (e.target == $("menu")) {
      if (e.clientX > $("menu").getBoundingClientRect().right) $("menu").close();
      return;
    }
    const b = e.target.closest("[data-m]");
    if (b) {
      $("menu").close();
      leave(() => go(b.dataset.m));
    }
  };
  $("prize").onclick = () => go("album");
  $("tiles").onclick = (e) => {
    const b = e.target.closest(".tile");
    if (b) {
      cat = b.dataset.c;
      const a = R.of(cat);
      game = a[0];
      go("games");
    }
  };
  $("gl").onclick = (e) => {
    const b = e.target.closest(".gc");
    if (b) {
      game = R.game(b.dataset.id);
      at(...way());
    }
  };
  $("dem").onclick = () => {
    replay = true;
    slide = 0;
    at(...way(), "brief");
  };
  $("lg").onclick = (e) => {
    const b = e.target.closest(".lv");
    if (b && S.free(game.id, +b.dataset.l)) launch(game.id, +b.dataset.l);
  };
  $("endless").onclick = () => S.free(game.id, 6) && launch(game.id, 6);
  const shut = () => {
    replay = false;
    S.g(game.id).tut = 1;
    S.save();
    stack = ["home", ...way()];
    show();
  };
  $("go").onclick = () => {
    if (slide < demo().length - 1) {
      slide++;
      show(false);
    } else replay ? shut() : begin();
  };
  $("skip").onclick = () => (replay ? shut() : begin());
  $("fGo").onclick = () => go("prog2");
  $("fHome").onclick = () => go("home");
  $("start").onclick = () => go(P().tested == 1 ? "plan" : "hi");
  for (const b of document.querySelectorAll("[data-n]")) b.onclick = train;
  $("hiGo").onclick = () => {
    editing = false;
    go("goals");
  };
  $("hiNo").onclick = () => {
    P().tested = P().tested || 2;
    S.save();
    go("home");
  };
  const gNote = () => {
    const n = P().goals.length;
    $("gN").textContent = n
      ? `נבחרו ${n} מתוך 4. פחות מטרות = יותר תרגול לכל אחת`
      : "עד 4 מטרות. פחות מטרות = יותר תרגול לכל אחת";
  };
  $("go6").onclick = (e) => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    const c = b.dataset.c,
      a = P().goals;
    if (a.includes(c)) a.splice(a.indexOf(c), 1);
    else if (a.length > 3) {
      $("gN").textContent = "כבר נבחרו 4. כדי להחליף, בטלו אחת";
      return;
    } else a.push(c);
    S.save();
    gNote();
    for (const x of $("go6").querySelectorAll("[data-c]")) x.setAttribute("aria-pressed", a.includes(x.dataset.c));
  };
  $("gGo").onclick = () => {
    if (editing) {
      editing = false;
      S.save();
      go("plan");
    } else startCheck();
  };
  $("plG").onclick = () => go("guide");
  $("plD").onclick = () => go("diary");
  $("guT").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      tab = +b.dataset.t;
      show(false);
    }
  };
  $("guGo").onclick = () => {
    if (tab < 2) return go(P().tested == 1 ? "plan" : "hi");
    page5++;
    show(false);
  };
  $("dT").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      day = +b.dataset.t;
      show(false);
    }
  };
  $("dGo").onclick = () => go("home");
  for (const b of document.querySelectorAll(".stp button"))
    b.onclick = () => {
      const [i, v] = b.dataset.d.split(",").map(Number),
        k = S.today(day),
        e = [...(P().di[k] || [0, 0])];
      e[i] = Math.max(0, e[i] + v);
      e[1] = Math.min(e[1], e[0]);
      P().di[k] = e;
      S.save();
      show(false);
    };
  for (const k of ["snd", "calm", "open"])
    $(k).onchange = (e) => {
      P()[k] = e.target.checked;
      S.save();
    };
  $("done").onclick = () => go("home");
  $("reset").onclick = () =>
    ask("לאפס הכול?", "הכוכבים והמפלצות יימחקו ואי אפשר לשחזר אותם.", "להשאיר", "לאפס", () => {
      S.reset();
      go("hi");
    });
  addEventListener("keydown", (e) => {
    if ($("menu").open || $("ask").open || e.repeat) return;
    if (e.key == "Escape" && cur() != "home") $("back").click();
  });

  const first = () => {
    stack = P().tested ? ["home"] : ["home", "hi"];
    show(false);
  };
  first();
})();
