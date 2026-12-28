// Screenshot check: photographs every screen and the start of every game, at phone (390) and desktop (1366)
// width, normally and in Samsung mode (?hd), with a fixed date, fixed "random" numbers and no animations.
// Use it to prove a code change did not move a single pixel:
//   node tests/shots.js before            take pictures into tests/shots/before/
//   (change the code)
//   node tests/shots.js after             take pictures into tests/shots/after/
//   node tests/shots.js --compare before after     0 different pixels = identical
// A pixel counts as different only if a colour channel moves by more than 2 (of 255): the browser paints
// soft gradients (Samsung mode) with 1-2 levels of random noise between two runs of the SAME code.
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const fs = require("fs"), path = require("path");
const EXE = "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe";
const DIR = path.join(__dirname, "shots");
const url = "file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/");

async function take(name) {
  const out = path.join(DIR, name); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  if (name.startsWith(".")) throw new Error("bad folder name");
  // plain grey text smoothing: Chrome's coloured (LCD) smoothing shifts at random between runs of the same code
  const b = await chromium.launch({ executablePath: EXE, args: ["--disable-lcd-text", "--disable-font-subpixel-positioning", "--disable-gpu", "--font-render-hinting=none"] });
  const errs = [];
  for (const [w, h] of [[390, 844], [1366, 900]]) for (const mode of [""]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    await ctx.addInitScript(() => {
      window.__seed = s => { Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
      window.__seed(1);
    });
    // the Google font is downloaded once and then served from tests/shots/.fonts: the files Google sends can differ
    // between requests, and that changes the text smoothing on a whole screen at random
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, async r => {
      const key = path.join(DIR, ".fonts", require("crypto").createHash("sha1").update(r.request().url()).digest("hex"));
      if (!fs.existsSync(key)) { const res = await r.fetch(); fs.mkdirSync(path.dirname(key), { recursive: true }); fs.writeFileSync(key, await res.body()); fs.writeFileSync(key + ".type", res.headers()["content-type"] || ""); }
      await r.fulfill({ body: fs.readFileSync(key), contentType: fs.readFileSync(key + ".type", "utf8"), headers: { "access-control-allow-origin": "*" } });
    });
    const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.on("pageerror", e => { if (!/photo test/.test(e.message)) errs.push(e.message); });
    await p.clock.install({ time: new Date("2026-12-26T12:00:00") }); await p.clock.pauseAt(new Date("2026-12-26T12:00:00"));
    await p.goto(url + mode);
    // wait for every Rubik weight: a picture taken while the font is still downloading differs at random
    await p.evaluate(() => Promise.all(["500", "700", "900"].map(w => document.fonts.load(w + " 20px Rubik", "אב12"))).then(() => document.fonts.ready));
    // no CSS animations in the photos (only here, never in the game): a star caught mid-"pop" lands half a pixel off at random
    await p.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
    const tag = `${w}${mode ? "-hd" : ""}`;
    const snap = async k => { await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(out, `${tag}-${k}.png`), animations: "disabled", caret: "hide" }); };
    const run = (fn, arg) => p.evaluate(fn, arg);
    // a played-for-a-while save, written before the page loads (the app reads it on start)
    const IDS = ["club","odd","band","air","shadows","machine","recipe","island","slide","fence","rooms","seek","pairs","resume"];
    const rich = (tut) => { const g = {}; IDS.forEach((id, i) => { const st = [3, 2, i % 3, i % 2, 0, 0, 0]; g[id] = { st, hi: st.map(x => x * 40), seen: i % 4 ? 1 : 0, tut, lvl: i % 4, help: 0, fail: 0, base: i % 3, n: 2 }; });
      return { v: 2, g, goals: ["memory", "plan"], days: ["2026-12-20", "2026-12-23", "2026-12-26"], di: { "2026-12-26": [6, 2], "2026-12-25": [4, 1], "2026-12-21": [5, 3] }, ses: 7, log: [{ flex: 1, detail: 0, memory: 2, multi: 1, space: 2, learn: 3, orders: 0, plan: 1 }, { flex: 2, detail: 1, memory: 3, multi: 1, space: 2, learn: 4, orders: 0, plan: 2 }], tested: 1, n: 30, snd: false, calm: false, open: false }; };
    const load = async save => { await p.goto(url + mode); await run(s => { localStorage.clear(); if (s) localStorage.setItem("mon2", JSON.stringify(s)); }, save); await p.goto(url + mode);
      await p.evaluate(() => Promise.all(["500", "700", "900"].map(w => document.fonts.load(w + " 20px Rubik", "אב12"))).then(() => document.fonts.ready));
      await p.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" }); };
    const menu = async k => { await p.click("#burger"); await p.click(`#nav [data-m="${k}"]`); };

    await load(null); await snap("hi");
    await p.click("#hiGo"); await snap("goals");
    await load(rich(1)); await snap("home");
    for (const s of ["plan", "prog2", "diary", "album", "how", "settings"]) { await menu(s); await snap(s); }
    await menu("guide"); for (const t of ["0", "1", "2"]) { await p.click(`#guT [data-t="${t}"]`); await snap("guide" + t); }
    await p.click("#guGo"); await snap("guide-more");
    await p.click("#burger"); await snap("menu"); await run(() => document.getElementById("menu").close());
    // every category, and in it every game: its levels, the tutorial, the banner, and the board right after it starts
    await load(rich(0));
    const cats = await run(() => [...document.querySelectorAll(".tile")].map(t => t.dataset.c));
    for (const c of cats) {
      await menu("home"); await run(c => document.querySelector(`.tile[data-c="${c}"]`).click(), c);
      const ids = await run(() => document.getElementById("games").hidden ? [null] : [...document.querySelectorAll(".gc")].map(b => b.dataset.id));
      if (ids[0]) await snap("cat-" + c);
      for (const id of ids) {
        if (id) { await menu("home"); await run(c => document.querySelector(`.tile[data-c="${c}"]`).click(), c); await run(id => document.querySelector(`.gc[data-id="${id}"]`).click(), id); }
        const gid = id || c; await run(k => window.__seed(k), 100 + IDS.indexOf(gid) + 1);
        await snap(`levels-${gid}`);
        await p.click('#lg [data-l="1"]');
        for (let i = 0; i < 6 && !(await run(() => document.getElementById("brief").hidden)); i++) { await snap(`brief-${gid}-${i}`); await p.click("#go"); }
        await snap(`${gid}-banner`); await p.click("#ban"); await snap(`${gid}-board`);
        await p.click("#back"); await p.click("#aYes");
      }
    }
    // the "stop in the middle?" question, a round that broke (the result screen), and the safety-net window
    await menu("home"); await run(() => document.querySelector('.tile[data-c="flex"]').click()); await p.click(".gc"); await p.click('#lg [data-l="0"]');
    await p.click("#ban"); await p.click("#back"); await snap("ask"); await p.click("#aNo");
    await run(m => dispatchEvent(new ErrorEvent("error", { error: new Error(m), message: m })), "photo test: inside a round"); await p.clock.runFor(900); await snap("result-crash");
    await run(m => dispatchEvent(new ErrorEvent("error", { error: new Error(m), message: m })), "photo test: outside a round"); await snap("oops");
    await ctx.close();
  }
  await b.close();
  const n = fs.readdirSync(out).length;
  console.log(`${n} pictures in tests/shots/${name}/` + (errs.length ? "\nJS ERRORS: " + errs.join(" | ") : ""));
  if (errs.length) process.exitCode = 1;
}

async function compare(a, b) {
  const A = path.join(DIR, a), Bd = path.join(DIR, b), names = [...new Set([...fs.readdirSync(A), ...fs.readdirSync(Bd)])].filter(n => n.endsWith(".png")).sort();
  const br = await chromium.launch({ executablePath: EXE }); const p = await br.newPage();
  let bad = 0;
  for (const n of names) {
    const fa = path.join(A, n), fb = path.join(Bd, n);
    if (!fs.existsSync(fa) || !fs.existsSync(fb)) { bad++; console.log("MISSING " + n); continue; }
    const x = fs.readFileSync(fa), y = fs.readFileSync(fb);
    if (x.equals(y)) continue;
    // bytes differ: count the pixels that really differ
    const d = await p.evaluate(async ([u, v]) => {
      const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
      const [i, j] = await Promise.all([load(u), load(v)]);
      if (i.width != j.width || i.height != j.height) return -1;
      const px = im => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
      const P = px(i), Q = px(j); let k = 0; for (let t = 0; t < P.length; t += 4) if (Math.abs(P[t] - Q[t]) > 2 || Math.abs(P[t + 1] - Q[t + 1]) > 2 || Math.abs(P[t + 2] - Q[t + 2]) > 2 || Math.abs(P[t + 3] - Q[t + 3]) > 2) k++; return k;
    }, [x.toString("base64"), y.toString("base64")]);
    if (d) { bad++; console.log(`DIFF ${n}: ${d < 0 ? "different size" : d + " pixels"}`); }
  }
  await br.close();
  console.log(bad ? `\n${bad} OF ${names.length} PICTURES DIFFER` : `\nALL ${names.length} PICTURES IDENTICAL`);
  process.exitCode = bad ? 1 : 0;
}

const args = process.argv.slice(2);
(args[0] === "--compare" ? compare(args[1] || "before", args[2] || "after") : take(args[0] || "before")).catch(e => { console.error(e); process.exitCode = 1; });
