/* ==========================================================================
   AURA EXPRESSIVE — Unified Header Layout & Lifted Bottom-Bar Controller
   Runs only in the main Steam desktop window:
   - Keeps signature Floating Capsule SuperNav dead-center in the 56px header
   - Pins lifted BottomBar ([+], [↓], [👥]) 6px to the left of the leftmost
     visible right-side Steam control (News / Notifications / Account / etc.)
   - Centers the web URL pill cleanly in the left gap between STEAM and SuperNav
     (--aura-url-mid / --aura-url-gap), with automatic in-flow fallback
   - Supports hot-reloading on Millennium skin reload (cleans up previous instance)
   ========================================================================== */
(() => {
  if (/^https?:$/.test(location.protocol) && location.hostname !== "steamloopback.host") return;

  // Clean up any previous instance if Millennium reloads the skin without restarting Steam
  try { window.__AURA_SHELL_CLEANUP__?.(); } catch {}

  const root = document.documentElement;
  if (
    !root.classList.contains("MillenniumWindow_MainSteamWindow") &&
    !/^Steam$/i.test((document.title || "").trim())
  ) return;
  const TOPBAR = "._3Z7VQ1IMk4E3HsHvrkLNgo";
  const STEAM_PILL = "._2UyOBeiSdBayaFdRa39N2O";
  const NAV_CAPSULE = "._2D64jIEK7wpUR_NlObDW76";
  const NAV_BTN = "._7AlhCx3XGzBeIrQaCneUD";
  const NAV_LABEL = "._19axKcqYRuaJ8vdYKYmtTQ";
  const RIGHT_AREA = "._1-9sir4j_KQiMqdkZjQN0u";
  const ACCOUNT_BLOCK = "._3cykd-VfN_xBxf3Qxriccm";
  const LIFTED_CONTAINER = "._1_yS5UP7el0aN4vntx3dx";
  const LIFTED_BAR = "._3vCzSrrXZzZjVJFZNg9SGu";
  const STUDIO_BTN_ID = "aura-studio-hb";
  const STUDIO_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/>' +
    '<line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/>' +
    '<line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/>' +
    '</svg>';

  function ensureStudioHeaderButton(steam) {
    if (!steam || !steam.isConnected) return null;
    let btn = document.getElementById(STUDIO_BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.id = STUDIO_BTN_ID;
      btn.type = "button";
      btn.className = "aura-header-studio-btn";
      btn.title = "Aura Studio — Impostazioni tema (Ctrl+Shift+A)";
      btn.setAttribute("aria-label", "Aura Studio");
      btn.innerHTML = STUDIO_ICON;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.__AURA_STUDIO__?.open?.(document);
      });
    }
    if (btn.previousElementSibling !== steam) {
      steam.after(btn);
    }
    return btn;
  }

  let lastUrlState = "";
  let watchedAccount = null;
  let watchedLifted = null;
  let watchedNav = null;
  let watchedSteam = null;
  let watchedTopbar = null;
  let watchedLiftedCtn = null;
  let resizeObserver = null;
  let headerObserver = null;
  let bootObserver = null;
  let intervalId = null;
  let rafId = null;

  function setProp(name, value) {
    if (root.style.getPropertyValue(name) !== value) {
      root.style.setProperty(name, value);
    }
  }

  // Find the true leftmost edge of ALL visible controls on the right side of the header
  // (News megaphone, Family View, Notifications bell, Account pill, Big Picture, etc.)
  function getRightClusterLeft(account) {
    let minLeft = Infinity;
    const inspect = (el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 4 && r.height > 4 && r.left > 0 && r.left < minLeft) {
        minLeft = r.left;
      }
    };

    if (account) {
      for (const child of account.children) inspect(child);
    }

    const rightArea = document.querySelector(RIGHT_AREA);
    if (rightArea) {
      const buttons = rightArea.querySelectorAll(
        "._5wILZhsLODVwGfcJ0hKmJ, .RtSv39ZoBOySnb8XQ5hJf, ._3yD46y5pd3zOGR7CzKs0mC, ._3LKQ3S_yqrebeNLF6aeiog, ._13vrqU6oOqmmxrsZSW5O39, ._3arz-hc3FJ0QKXLPRUSaah"
      );
      for (const btn of buttons) inspect(btn);
    }

    if (Number.isFinite(minLeft)) return minLeft;
    if (account) {
      const r = account.getBoundingClientRect();
      if (r.width > 0) return r.left;
    }
    return null;
  }

  function attachHeaderObservers(topbar, liftedCtn) {
    if (topbar === watchedTopbar && liftedCtn === watchedLiftedCtn) return;
    headerObserver?.disconnect();
    headerObserver = new MutationObserver(schedule);
    if (topbar) headerObserver.observe(topbar, { childList: true, subtree: true });
    if (liftedCtn) headerObserver.observe(liftedCtn, { childList: true, subtree: true });
    watchedTopbar = topbar;
    watchedLiftedCtn = liftedCtn;
    if (topbar && bootObserver) {
      bootObserver.disconnect();
      bootObserver = null;
    }
  }

  function layoutHeader() {
    const topbar = document.querySelector(TOPBAR);
    if (!topbar) return;

    const steam = document.querySelector(STEAM_PILL);
    const nav = document.querySelector(NAV_CAPSULE);
    const account = document.querySelector(ACCOUNT_BLOCK);
    const liftedBar = document.querySelector(LIFTED_BAR);
    const liftedCtn = document.querySelector(LIFTED_CONTAINER);

    attachHeaderObservers(topbar, liftedCtn);
    const studioBtn = ensureStudioHeaderButton(steam);

    // Reads first, writes after: no forced synchronous layout between setProp and getBoundingClientRect
    const rightClusterLeft = getRightClusterLeft(account);
    const leftAnchor = steam && nav ? ((studioBtn && studioBtn.isConnected && studioBtn.offsetWidth > 0) ? studioBtn : steam) : null;
    const s = leftAnchor?.getBoundingClientRect();
    const n = leftAnchor ? nav.getBoundingClientRect() : null;

    // 1. Pin lifted BottomBar ([+], [↓], [👥]) exactly 6px left of the leftmost right-side button
    if (rightClusterLeft !== null) {
      const rightOffset = Math.max(8, Math.round((window.innerWidth - rightClusterLeft + 6) * 100) / 100);
      setProp("--aura-bottombar-right", `${rightOffset}px`);
    }

    // 2. Center URL pill in the left gap between [STEAM + Aura Studio btn] and dead-center SuperNav capsule
    if (s && n) {
      if (s.width > 0 && n.width > 0) {
        const gapRaw = Math.floor(n.left - s.right - 28);
        const stateKey = `${Math.round(s.right)}|${Math.round(n.left)}|${gapRaw}`;
        if (stateKey !== lastUrlState) {
          lastUrlState = stateKey;
          if (gapRaw >= 140) {
            const mid = Math.round((s.right + n.left) / 2);
            setProp("--aura-url-mid", `${mid}px`);
            setProp("--aura-url-gap", `${gapRaw}px`);
            root.classList.remove("aura-urlbar-inflow");
          } else {
            root.classList.add("aura-urlbar-inflow");
          }
        }
      }
    }

    // Keep ResizeObserver attached if React recreated header elements
    if (window.ResizeObserver && (account !== watchedAccount || liftedBar !== watchedLifted || nav !== watchedNav || steam !== watchedSteam)) {
      resizeObserver?.disconnect();
      resizeObserver = new ResizeObserver(schedule);
      if (account) resizeObserver.observe(account);
      if (liftedBar) resizeObserver.observe(liftedBar);
      if (nav) resizeObserver.observe(nav);
      if (steam) resizeObserver.observe(steam);
      watchedAccount = account;
      watchedLifted = liftedBar;
      watchedNav = nav;
      watchedSteam = steam;
    }

    if (liftedCtn && liftedCtn.style.bottom && liftedCtn.style.bottom !== "auto") {
      liftedCtn.style.setProperty("bottom", "auto", "important");
    }
  }

  let disposed = false;
  let bootTimerId = null;
  let dndTimerId = null;
  let dndReg = null;
  let settleTimerId = null;

  function schedule() {
    if (disposed || rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (!disposed) layoutHeader();
    });
  }

  function onNavClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(NAV_LABEL)) return;
    const btn = target.closest(NAV_BTN);
    if (!btn) return;
    btn.querySelector(NAV_LABEL)?.click();
  }

  function start() {
    if (disposed || !document.body) return;
    document.addEventListener("click", onNavClick);
    // Scoped bootstrap: wait for TOPBAR, then observe ONLY the header + lifted bar (never document.body!)
    if (!document.querySelector(TOPBAR)) {
      bootObserver = new MutationObserver(() => {
        if (!disposed && document.querySelector(TOPBAR)) schedule();
      });
      bootObserver.observe(document.body, { childList: true, subtree: true });
      bootTimerId = setTimeout(() => { bootTimerId = null; bootObserver?.disconnect(); bootObserver = null; }, 30000);
    }
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("load", schedule);
    intervalId = setInterval(() => {
      if (!disposed && !document.hidden) schedule();
    }, 15000);
    schedule();
    settleTimerId = setTimeout(() => { settleTimerId = null; if (!disposed) schedule(); }, 600);
    syncDnd();
    try {
      const sc = (() => { try { return window.opener?.SteamClient; } catch { return null; } })() || window.SteamClient;
      dndReg = sc?.FriendSettings?.RegisterForSettingsChanges?.(onFriendSettings) || null;
    } catch { dndReg = null; }
    if (typeof dndReg?.unregister !== "function") dndTimerId = setInterval(() => { if (!document.hidden) syncDnd(); }, 1500);
    window.addEventListener("focus", syncDnd);
    document.addEventListener("visibilitychange", syncDnd);
  }

  function setDnd(on) {
    if (!disposed && root.classList.contains("aura-dnd") !== on) root.classList.toggle("aura-dnd", on);
  }

  function onFriendSettings(raw) {
    if (disposed) return;
    let v;
    try {
      const st = typeof raw === "string" ? JSON.parse(raw) : raw?.FriendsSettings;
      if (st && "bDoNotDisturbMode" in st) v = !!st.bDoNotDisturbMode;
    } catch {}
    if (v === undefined) setTimeout(syncDnd, 50);
    else setDnd(v);
  }

  function syncDnd() {
    if (disposed) return;
    let shared = null;
    try { shared = window.opener; } catch {}
    for (const w of [window, shared]) {
      try {
        const fs = w?.g_FriendsUIApp?.FriendStore;
        if (fs?.GetUserDoNotDisturb) { setDnd(!!fs.GetUserDoNotDisturb()); return; }
      } catch {}
    }
  }

  window.__AURA_SHELL_CLEANUP__ = () => {
    disposed = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (intervalId !== null) clearInterval(intervalId);
    if (dndTimerId !== null) clearInterval(dndTimerId);
    window.removeEventListener("focus", syncDnd);
    document.removeEventListener("visibilitychange", syncDnd);
    try { dndReg?.unregister?.(); } catch {}
    root.classList.remove("aura-dnd");
    if (bootTimerId !== null) clearTimeout(bootTimerId);
    if (settleTimerId !== null) clearTimeout(settleTimerId);
    resizeObserver?.disconnect();
    headerObserver?.disconnect();
    bootObserver?.disconnect();
    document.removeEventListener("DOMContentLoaded", start);
    document.removeEventListener("click", onNavClick);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("load", schedule);
    document.getElementById(STUDIO_BTN_ID)?.remove();
  };

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
