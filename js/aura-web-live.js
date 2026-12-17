/* [Aura Expressive] Live RootColors for Store/Community webviews (js/aura-web-live.js)
   Millennium bakes <style id="RootColors"> into the HTML at load; Aura Studio (other origin) rewrites RootColors
   through Core_ChangeColor. Re-read them when the page regains focus/visibility, and poll slowly only while
   the page is visible but unfocused (Aura Studio popup / client UI in front). One IPC call, string compare. */
(() => {
  "use strict";
  if (
    (location.hostname === "store.steampowered.com" && /^\/+(?:checkout|login|account|cart|twofactor|join|mobileconf|phone)(?:\/|$)/i.test(location.pathname)) ||
    (location.hostname === "steamcommunity.com" && /^\/+(?:login|openid|tradeoffer|oauth)(?:\/|$)/i.test(location.pathname))
  ) return;
  if (window.__AURA_WEB_LIVE__) return;
  window.__AURA_WEB_LIVE__ = true;

  let last = null;
  let busy = false;
  let timer = 0;
  let idlePolls = 0;
  let pending = false;
  const api = () => typeof window.Millennium?.callServerMethod === "function";

  async function refresh() {
    const M = window.Millennium;
    if (busy) { pending = true; return; }
    if (document.hidden || !api()) return;
    busy = true;
    try {
      let css = await M.callServerMethod("core", "Core_GetRootColors");
      if (typeof css === "string" && css.startsWith('"')) css = JSON.parse(css);
      if (typeof css !== "string" || !css.includes("--aura-") || css === last) return;
      const first = last === null;
      last = css;
      const baked = document.getElementById("RootColors");
      if (first && baked && baked.textContent.trim() === css.trim()) return;
      let el = document.getElementById("aura-live-rootcolors");
      if (!el) {
        el = document.createElement("style");
        el.id = "aura-live-rootcolors";
      }
      el.textContent = css;
      // Last in <head>: same :root specificity as the baked style, later wins
      (document.head || document.documentElement).appendChild(el);
    } catch {} finally {
      busy = false;
      if (pending) { pending = false; refresh(); }
    }
  }

  // Poll only while visible and unfocused; ~2 min cap, re-armed by blur/focus/visibility
  function tick() {
    clearTimeout(timer);
    if (document.hidden || document.hasFocus() || !api() || ++idlePolls > 48) return;
    refresh();
    timer = setTimeout(tick, 2500);
  }

  const arm = () => { clearTimeout(timer); if (!document.hidden && !document.hasFocus()) timer = setTimeout(tick, 2500); };
  const now = () => { idlePolls = 0; refresh(); arm(); };
  window.addEventListener("focus", now);
  window.addEventListener("blur", () => { idlePolls = 0; arm(); });
  window.addEventListener("pageshow", now);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else now(); });
  // Millennium's SDK module may finish after us: first read once it is ready
  let tries = 0;
  const boot = setInterval(() => {
    if (api()) { clearInterval(boot); now(); }
    else if (++tries > 20) clearInterval(boot);
  }, 250);
})();
