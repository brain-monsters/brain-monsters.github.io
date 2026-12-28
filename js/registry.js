/* The contract between the app and the games.
   A game is one file in games/ that calls MB.game({...}). The app never names a game, and a game never touches the app.

   Required: id      short name, never changed once people have played (saved progress hangs on it)
             cat     id of a category from js/categories.js
             n,sh,how  name, one-line description, instructions
             m       its monster, for MB.art.mon
             tw      6 lines, what is special in each level
             tips    strategy tips; aid: what the extra help does
             goals   6 numbers, how much progress wins each level
             start(G)  builds the round. G.kit has the tools, G.kit.$('id') finds things inside the game only
   Optional: demo()   the tutorial: a list of [picture, one sentence]. pictures are made with MB.art.scene
             both    practical tips that hold in the game and in life: [principle, in the game, in life]
             cover() the picture on its card in the category screen, 300 by 190. without one, the first tutorial picture
             css     applies inside this game only
             test    how many trials in the opening check. the first game of a category that has it represents the category
             up      right answers in a row to go up a level in the check (2)
             clock, endlessStep, testLevel(G), hard(G)
             _t      helpers that make the levels, exposed only for tests/generators.js
   start(G) sets G.start (called when play begins), G.stat (one line for the summary) and, if needed, G.up(ms) every frame.
   A game that breaks a rule here is left out, and the rest of the app goes on. */
window.MB = window.MB || {};
(() => {
  const games = [],
    cats = [],
    problems = [];
  const need = {
    id: "string",
    cat: "string",
    n: "string",
    sh: "string",
    how: "string",
    m: "object",
    aid: "string",
    start: "function",
  };
  MB.category = (c) => {
    if (!c.id || !c.n || !c.color || !c.mon || !Array.isArray(c.life) || cats.some((x) => x.id == c.id))
      return problems.push("category " + c.id);
    cats.push(c);
  };
  MB.game = (g) => {
    const bad = Object.keys(need).filter((k) => typeof g[k] != need[k]);
    for (const k of ["tw", "goals"]) if (!Array.isArray(g[k]) || g[k].length != 6) bad.push(k);
    if (!Array.isArray(g.tips) || !g.tips.length) bad.push("tips");
    if (games.some((x) => x.id == g.id)) bad.push("id is taken");
    if (!cats.some((c) => c.id == g.cat)) bad.push("cat");
    if (bad.length) {
      problems.push(`game ${g.id}: ${bad.join(", ")}`);
      console.error("MB.game", g.id, bad);
      return;
    }
    for (const k of ["demo", "cover"]) if (typeof g[k] != "function") delete g[k];
    g.both = (g.both || []).filter((x) => x.length == 3);
    games.push(g);
  };
  MB.reg = {
    games,
    problems,
    game: (id) => games.find((g) => g.id == id),
    of: (c) => games.filter((g) => g.cat == c),
    get cats() {
      return cats.filter((c) => games.some((g) => g.cat == c.id));
    },
    cat: (id) => cats.find((c) => c.id == id),
  };
})();
