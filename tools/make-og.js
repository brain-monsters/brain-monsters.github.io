// Draws og.png, the 1200x630 picture WhatsApp/Facebook show when someone shares the link.
// It uses the game's own monsters (js/art.js) and categories (js/categories.js), so a new
// category or a new number of games shows up by running it again:   node tools/make-og.js
const { chromium } = require("C:/Users/luda/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/playwright");
const path = require("path");
const EXE = "C:/Users/luda/AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe";
const root = path.resolve(__dirname, "..");
const url = (f) => "file:///" + path.join(root, f).replace(/\\/g, "/");
(async () => {
  const b = await chromium.launch({ executablePath: EXE });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  // the real page loads the monsters and categories; then its body is swapped for the card
  await p.goto(url("index.html"));
  await p.evaluate(() => {
    document.head.insertAdjacentHTML("beforeend", `<style>
body{overflow:hidden;width:1200px;height:630px;padding:58px 70px 0;display:block}
h1{font-size:96px;font-weight:900;line-height:1;margin:0}
.sub{font-size:34px;font-weight:700;color:var(--mu);margin-top:22px}
.pill{display:inline-block;margin-top:30px;background:var(--ac);color:var(--ink);border:1px solid var(--line);border-radius:22px;padding:10px 26px;font-size:30px;font-weight:900}
.cards{position:absolute;left:70px;right:70px;bottom:40px;display:grid;grid-template-columns:repeat(var(--n),1fr);gap:14px}
.cards div{height:190px;border-radius:22px;background:var(--s1);border:1px solid var(--line);box-shadow:inset -6px 0 0 var(--gc);display:grid;place-items:center}
.cards svg{width:78%;height:auto}</style>`);
    document.body.innerHTML = '<h1>מפלצות בראש</h1><p class="sub"></p><span class="pill"></span><div class="cards"></div>';
  });
  await p.evaluate(() => {
    const { cats, games } = MB.reg, row = document.querySelector(".cards");
    row.style.setProperty("--n", cats.length);
    row.innerHTML = cats.map((c) => `<div style="--gc:${c.color}">${MB.art.mon(c.mon)}</div>`).join("");
    document.querySelector(".sub").textContent = "אימון מוח קצר: זיכרון, ריכוז, גמישות מחשבתית";
    document.querySelector(".pill").textContent = `${games.length} משחקונים, בחינם, בלי הרשמה`;
  });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(root, "og.png") });
  await b.close();
  console.log("og.png written");
})();
