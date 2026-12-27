/* safety net: any unexpected error shows a Hebrew message instead of a frozen screen; details go to the console
   and to localStorage "mon1_err" (last error only). An error inside a game round is the engine's job: it ends that
   round with its own message and the rest of the app goes on, so this window stays closed then. */
(() => {
  const show = (msg, where) => {
    if (/extension:\/\//.test(where || "")) return;
    console.error("[brain-monsters]", msg, where || "");
    try {
      localStorage.setItem("mon1_err", JSON.stringify({ t: new Date().toISOString(), msg: String(msg), where: where || "" }));
    } catch (e) {}
    const o = document.getElementById("oops");
    if (o) o.hidden = false;
  };
  const inRound = (e) => window.MB && MB.engine && MB.engine.on && (e.error || /^Script error/.test(e.message));
  addEventListener("error", (e) => {
    if (inRound(e)) return;
    show(e.message, e.filename + ":" + e.lineno + ":" + e.colno + (e.error && e.error.stack ? "\n" + e.error.stack : ""));
  });
  addEventListener("unhandledrejection", (e) => show((e.reason && e.reason.message) || e.reason, e.reason && e.reason.stack));
})();
