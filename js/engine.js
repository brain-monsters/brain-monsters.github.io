/* Runs one round of any game: hearts, score, combo, timing, sound. Knows nothing about which games exist. */
(() => {
  const { rnd, pick } = MB.art,
    $ = (i) => document.getElementById(i),
    still = matchMedia("(prefers-reduced-motion:reduce)").matches,
    S = MB.store;
  let G = null,
    raf = 0,
    AC = null;
  addEventListener(
    "pointerdown",
    () => {
      try {
        AC = AC || new (window.AudioContext || window.webkitAudioContext)();
        AC.resume()?.catch?.(() => {});
      } catch (e) {}
    },
    true,
  );
  function tone(f, d = 0.14, type = "triangle", v = 0.16, at = 0) {
    if (!S.P.snd || !AC) return;
    try {
      const o = AC.createOscillator(),
        g = AC.createGain(),
        t = AC.currentTime + at;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(AC.destination);
      o.start(t);
      o.stop(t + d);
    } catch (e) {}
  }
  const SC = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760],
    CC = ["#ffc928", "#ff5a4a", "#3d9bff", "#58cf66", "#ff8ad0", "#fff"],
    buzz = (n) => {
      try {
        navigator.vibrate?.(n);
      } catch (e) {}
    };
  const paused = () => $("menu").open || $("ask").open || document.hidden;
  const avg = (a) => (a.length ? (a.reduce((x, y) => x + y) / a.length / 1000).toFixed(1) : "–");
  const again = (b, c) => {
    b.classList.remove(c);
    void b.offsetWidth;
    b.classList.add(c);
  };
  /* one handler per press, also where only click arrives (keyboard, some in-app browsers) */
  const press = (el, f) => {
    let p = false;
    el.onpointerdown = (e) => {
      p = true;
      f(e);
    };
    el.onclick = (e) => {
      const was = p;
      p = false;
      if (!was || e.detail === 0) f(e);
    };
  };
  function fx(el, txt, cols) {
    const r = el.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      s = document.createElement("div");
    s.className = "fly";
    s.textContent = txt;
    s.dir = txt[0] == "+" ? "ltr" : "rtl";
    document.body.append(s);
    s.style.left = Math.max(6, Math.min(innerWidth - s.offsetWidth - 6, x - s.offsetWidth / 2)) + "px";
    s.style.top = y - 20 + "px";
    s.animate(
      [
        { transform: "translateY(0) scale(.6)" },
        { transform: "translateY(-22px) scale(1.15)", offset: 0.3 },
        { transform: `translateY(${still ? -22 : -70}px)`, opacity: 0 },
      ],
      { duration: 800 },
    ).onfinish = () => s.remove();
    if (cols && !still)
      for (let i = 0; i < 12; i++) {
        const p = document.createElement("i"),
          a = (i / 12) * 6.28,
          k = 50 + rnd(60);
        p.className = "dot";
        p.style.cssText = `left:${x}px;top:${y}px;background:${pick(cols)}`;
        document.body.append(p);
        p.animate(
          [
            { transform: "none" },
            { transform: `translate(${Math.cos(a) * k}px,${Math.sin(a) * k}px) rotate(200deg) scale(.2)` },
          ],
          { duration: 520, easing: "cubic-bezier(.1,.7,.4,1)" },
        ).onfinish = () => p.remove();
      }
  }
  /* every game lives in its own shadow root, so its styles and ids cannot reach the app or another game */
  const BASE = `*{box-sizing:border-box;min-width:0}h2,p{margin:0}button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid currentColor;outline-offset:3px}svg{display:block}[hidden]{display:none!important}
.cta{display:block;width:100%;min-height:60px;border-radius:20px;font-weight:900;font-size:20px;padding:8px 14px;background:var(--ac);color:var(--ink);border:1px solid var(--line);box-shadow:0 6px 0 #0005}.cta:active{transform:translateY(5px);box-shadow:0 1px 0 #0005}
.tm{position:absolute;z-index:3;left:14px;right:14px;top:10px;height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden}.tm i{display:block;height:100%;background:var(--ac);transform-origin:right}
.shake{animation:sh .3s}@keyframes sh{25%{transform:translateX(-9px)}60%{transform:translateX(8px)}}@keyframes pop{from{transform:scale(.6) rotate(-2deg)}}@keyframes sing{50%{transform:translateY(-8%) scale(1.13)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`;
  function mount(css) {
    const old = $("game"),
      el = old.cloneNode(false);
    old.replaceWith(el);
    const root = el.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${BASE}\n${css || ""}</style><div id="game" style="height:100%"></div>`;
    return root;
  }

  const mult = () => Math.min(5, 1 + ((G.combo / 4) | 0));
  function bar() {
    $("prog").style.width = G.goal == Infinity ? "100%" : Math.min(100, (G.prog / G.goal) * 100) + "%";
  }
  function hud() {
    $("hearts").innerHTML = [0, 1, 2]
      .map(
        (i) =>
          `<svg viewBox="0 0 24 24" class="${i < G.hp ? "" : "off"}"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/></svg>`,
      )
      .join("");
    $("hearts").setAttribute("aria-label", G.hp + " לבבות");
    $("score").textContent = G.score;
    bar();
    const m = mult();
    $("combo").hidden = m < 2;
    $("combo").textContent = "×" + m;
  }
  const tip = (t) => {
    $("tip").textContent = t ? "טיפ: " + t : "";
  };
  /* opening check: right answers go up, a mistake goes down */
  function trial(ok) {
    G.ks.push(G.k);
    if (ok) {
      if (++G.run >= (G.def.up || 2)) {
        G.run = 0;
        G.k = Math.min(5, G.k + 1);
      }
    } else {
      G.run = 0;
      G.k = Math.max(0, G.k - 1);
    }
  }
  function hit(n, el, step = 1) {
    const m0 = mult();
    G.combo++;
    G.top = Math.max(G.top, G.combo);
    const p = n * mult();
    G.score += p;
    G.prog += step;
    if (G.test && step) trial(true);
    fx(el, "+" + p, CC);
    tone(SC[Math.min(9, G.combo)], 0.16);
    if (mult() > m0) {
      tone(1568, 0.25, "square", 0.05, 0.08);
      buzz(25);
    }
    hud();
    if (G.prog >= G.goal) over(true);
  }
  function miss(el, txt) {
    if (G.over) return;
    G.combo = 0;
    fx(el, txt);
    tone(247, 0.2, "triangle", 0.14);
    tone(196, 0.25, "triangle", 0.12, 0.1);
    buzz(40);
    if (G.test) {
      trial(false);
      if (!G.def.clock) G.prog++;
    } else {
      G.hp--;
      if (G.hp == 1 && !G.help && G.lv < 6) {
        G.help = 1;
        tip(pick(G.def.tips));
      }
    }
    again(G.root.getElementById("game"), "shake");
    $("live").textContent = txt;
    hud();
    if (G.test ? G.prog >= G.goal : G.hp <= 0) over(G.test);
  }
  function over(win) {
    if (G.over) return;
    const g = G;
    g.over = true;
    g.busy = true;
    g.q = [];
    if (win) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, "triangle", 0.16, i * 0.1));
    else [392, 440, 523].forEach((f, i) => tone(f, 0.3, "triangle", 0.14, i * 0.14));
    g.q.push([
      750,
      () => {
        G = null;
        g.done({
          win,
          test: g.test,
          lv: g.lv,
          score: g.score,
          stars: win ? g.hp : 0,
          top: g.top,
          prog: g.prog,
          goal: g.goal,
          help: g.help,
          stat: safe(() => g.stat(), ""),
          hard: g.def.hard ? safe(() => g.def.hard(g), "") : "",
          level: g.test ? level(g) : null,
        });
      },
    ]);
  }
  const safe = (f, d) => {
    try {
      return f();
    } catch (e) {
      console.error(e);
      return d;
    }
  };
  function level(g) {
    if (g.def.testLevel)
      return Math.max(
        0,
        Math.min(
          5,
          safe(() => g.def.testLevel(g), 0),
        ),
      );
    const a = g.ks.slice(g.ks.length >> 1);
    return a.length ? Math.floor(a.reduce((x, y) => x + y) / a.length + 0.25) : 0;
  }
  function banner(a, b, ms, f) {
    $("ban").innerHTML = `<div><strong>${a}</strong>${b}</div>`;
    $("ban").hidden = false;
    $("live").textContent = a + ". " + $("ban").innerText;
    let d = 0;
    const g = G,
      end = () => {
        if (d || G != g) return;
        d = 1;
        $("ban").hidden = true;
        f();
      };
    G.q.push([ms, end]);
    $("ban").onclick = () => !paused() && end();
  }
  function tick(t) {
    raf = 0;
    const g = G;
    if (!g) return;
    raf = requestAnimationFrame(tick);
    const d = Math.max(0, Math.min(t - g.t, 60));
    g.t = t;
    if (!paused()) {
      const due = [];
      g.q = g.q.filter((x) => (x[0] -= d) > 0 || (due.push(x[1]), false));
      for (const f of due) if (G == g) f();
      if (G == g && !g.busy && g.up) g.up(d);
    }
  }
  /* tools given to a game. they stop working the moment its round is over, so nothing late can touch the next one */
  function kit(g) {
    const on =
      (f) =>
      (...a) => {
        if (G == g) return f(...a);
      };
    return {
      $: (i) => (i == "live" ? $("live") : g.root.getElementById(i)),
      ...MB.art,
      tone: on(tone),
      press: (el, f) => press(el, on(f)),
      again,
      avg,
      paused,
      bar: on(bar),
      hit: on(hit),
      miss: on(miss),
      over: on(over),
      at: on((ms, f) => {
        g.q.push([ms, f]);
      }),
      /* a pause that a tap can cut short */
      rest: on((ms, f) => {
        let d = 0;
        const t = performance.now(),
          run = () => {
            if (d || G != g) return;
            d = 1;
            g.adv = null;
            f();
          };
        g.adv = () => {
          if (performance.now() - t > 350) run();
        };
        g.q.push([ms, run]);
      }),
      K: () => (g.test ? g.k : g.lv < 6 ? g.lv : Math.min(5, 2 + ((g.prog / (g.def.endlessStep || 6)) | 0))),
      hlp: () => g.help,
      slow: () => (g.calm ? 1.6 : 1) * (1 + 0.22 * g.help),
    };
  }
  MB.engine = {
    get on() {
      return !!G;
    },
    get round() {
      return G;
    },
    stop() {
      G = null;
    },
    tone,
    play(def, { lv, test, help, title, text, ms, done, crash }) {
      const g = (G = {
        def,
        lv,
        test,
        help,
        calm: S.P.calm,
        k: 1,
        ks: [],
        run: 0,
        hp: 3,
        score: 0,
        combo: 0,
        top: 0,
        prog: 0,
        goal: test ? def.test : lv == 6 ? Infinity : def.goals[lv],
        q: [],
        up: null,
        busy: true,
        over: false,
        t: performance.now(),
        d: {},
        stat: () => "",
        done,
        crash,
      });
      $("ban").hidden = true;
      $("hearts").hidden = test;
      tip(help ? pick(def.tips) : "");
      g.root = mount(def.css);
      g.kit = kit(g);
      try {
        def.start(g);
      } catch (e) {
        return fail(e);
      }
      hud();
      banner(title, text, ms, () => {
        g.busy = false;
        g.start?.();
      });
      if (!raf) raf = requestAnimationFrame(tick);
    },
  };
  /* a game that throws ends its own round and nothing else */
  function fail(e) {
    const g = G;
    if (!g) return;
    console.error("game", g.def.id, e);
    G = null;
    g.crash(g.def);
  }
  addEventListener("error", (e) => {
    if (G && (e.error || /^Script error/.test(e.message))) fail(e.error || e.message);
  });
  addEventListener("keydown", (e) => {
    if (paused() || e.repeat || !G?.key) return;
    if (e.key == "ArrowRight") G.key(true);
    else if (e.key == "ArrowLeft") G.key(false);
  });
})();
