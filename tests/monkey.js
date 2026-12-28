// Robot player: every game, at levels 1, 3, 5 and endless, gets ~3 seconds of random taps and drags.
// It fails on any page error, error message in the console, or a round that the engine had to stop
// ("משהו השתבש במשחק הזה"). Random on purpose, so each run tries other moves; a failure prints the seed.
//   node tests/monkey.js            (or: node tests/monkey.js 1234   to repeat a run)
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const path = require("path");
const EXE = "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe";
const url = "file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?dev";
const SEED = +process.argv[2] || Date.now() % 100000;
let s = SEED; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const LEVELS = [0, 2, 4, 6], MS = 3000;

(async () => {
  const b = await chromium.launch({ executablePath: EXE });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  p.setDefaultTimeout(8000);
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => { if (m.type() == "error") errs.push(m.text()); });
  await p.goto(url);
  // every level open (?dev + open), tutorials already seen
  const ids = await p.evaluate(() => MB.reg.games.map((g) => g.id));
  await p.evaluate((ids) => localStorage.setItem("mon2", JSON.stringify({ v: 2, tested: 2, open: true, snd: false, g: Object.fromEntries(ids.map((id) => [id, { tut: 1, seen: 1 }])) })), ids);
  await p.reload();
  let bad = 0, rounds = 0;
  for (const id of ids) for (const lv of LEVELS) {
    if (process.env.TRACE) console.log("round", id, lv);
    const before = errs.length;
    try {
    // to the game's levels: home -> category (-> game)
    await p.evaluate(() => { if (document.getElementById("menu").open) document.getElementById("menu").close(); });
    await p.click("#burger"); await p.click('#nav [data-m="home"]');
    const cat = await p.evaluate((id) => MB.reg.game(id).cat, id);
    await p.click(`.tile[data-c="${cat}"]`);
    if (await p.evaluate(() => !document.getElementById("games").hidden)) await p.click(`.gc[data-id="${id}"]`);
    await p.click(lv == 6 ? "#endless" : `#lg [data-l="${lv}"]`);
    await p.click("#ban");
    rounds++;
    const end = Date.now() + MS;
    while (Date.now() < end && (await p.evaluate(() => !document.getElementById("play").hidden))) {
      // something to press inside the game, or a free drag across the field
      const box = await p.evaluate(() => {
        const root = document.getElementById("game").shadowRoot, f = document.getElementById("field").getBoundingClientRect();
        const els = [...root.querySelectorAll("button,[id],svg *")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.height > 4 && r.top >= f.top && r.bottom <= f.bottom + 2);
        return { els: els.map((r) => [r.left, r.top, r.width, r.height]), f: [f.left, f.top, f.width, f.height] };
      });
      const r = R();
      if (r < 0.7 && box.els.length) {
        const [x, y, w, h] = box.els[Math.floor(R() * box.els.length)];
        await p.mouse.click(x + w * (0.2 + 0.6 * R()), y + h * (0.2 + 0.6 * R()));
      } else {
        const [x, y, w, h] = box.f, pt = () => [x + w * R(), y + h * R()];
        const [a, c] = [pt(), pt()];
        await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(c[0], c[1], { steps: 6 }); await p.mouse.up();
      }
      await p.waitForTimeout(40 + R() * 80);
    }
    const crashed = await p.evaluate(() => !document.getElementById("result").hidden && document.getElementById("rH").textContent.includes("השתבש"));
    const newErrs = errs.slice(before);
    if (crashed || newErrs.length) { bad++; console.log(`FAIL ${id} level ${lv == 6 ? "endless" : lv + 1}: ${crashed ? "the round broke. " : ""}${newErrs.join(" | ")}`); }
    // out of the round if it is still running
    if (await p.evaluate(() => !document.getElementById("play").hidden)) { await p.click("#back"); await p.click("#aYes"); }
    } catch (e) {
      // the robot itself got stuck (a button it waits for did not come): say where, keep a picture, go on
      bad++; const shot = path.join(__dirname, `monkey-stuck-${id}-${lv}.tmp.png`);
      await p.screenshot({ path: shot }).catch(() => {});
      console.log(`STUCK ${id} level ${lv == 6 ? "endless" : lv + 1}: ${e.message.split("\n")[0]} (picture: ${shot})`);
      await p.evaluate(() => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); });
    }
  }
  await b.close();
  console.log(bad ? `\n${bad} OF ${rounds} ROUNDS FAILED (seed ${SEED})` : `\nALL ${rounds} ROUNDS RAN CLEAN (seed ${SEED})`);
  process.exitCode = bad ? 1 : 0;
})();
