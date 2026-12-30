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

  // Millennium loads this as a module, where currentScript is null
  const SELF_SRC = document.currentScript?.src || [...document.scripts].find((el) => /\/js\/aura-shell\.js(?:[?#]|$)/.test(el.src))?.src || "";
  const root = document.documentElement;
  if (
    !root.classList.contains("MillenniumWindow_MainSteamWindow") &&
    !/^Steam$/i.test((document.title || "").trim())
  ) return;
  // Central selector map for Client Title Bar (Steam build 2026-12-16).
  // Update ONLY here after a Steam class rehash; run window.__AURA_SHELL_SELFCHECK__() or tools/selector-check.mjs to triage.
  const SHELL_SEL = Object.freeze({
    topbar: ".d6lC1DgobB8-",
    steamPill: ".ytSNyYnMij4-",
    navWrap: ".AvYYV-KXj-0-",
    navCapsule: ".TeJUR2Ktcfk-",
    navBtn: "._9i6wly5eFP8-",
    navLabel: "._7Ncqx72nJZs-",
    urlBar: "._2qaCGzBcyVI-",
    rightCluster: ".lTKivHuJlDM-, .vhl-71y9Fbg-",
    liftedContainer: ".DzHIT5Uwdts-",
    liftedBar: "._--1xTZwIX4E-",
    // Side bar only (js/penumbra-rail.js)
    barRow: ".oLRWSnXHl10-",
    barMenus: ".wea-05Lcymo-",
    barSpacer: ".ssydBOE1yxE-",
    steamFace: ".Z66xkr0wN6Q-",
    navArrow: ".qMSrq2IijdQ-",
    navActive: "._1CKlUMeUypQ-",
    windowControls: "._4YWFTMJvaL0-",
    page: ".XE0-5ReyAJc-",
    webHost: ".AG1LMhd36Ls-",
    news: ".g6Q-3IUe2mE-",
    bell: "._56LqNWkTRfo-",
    bellFace: ".NrXJnE7n0oc-",
    account: ".VqBHOVNze5M-",
    vr: ".W0GGATzCRKQ-",
    bigPicture: "._-7-qiduVay0-",
    add: ".HlivdmRReCw-",
    downloads: ".sefPSwJDinI-",
    friends: ".h6ztqgqtW-M-",
  });
  const SHELL_OPTIONAL = new Set(["urlBar", "navActive", "news", "bell", "bellFace", "account", "vr", "bigPicture"]);
  window.__AURA_SHELL_SEL__ = SHELL_SEL;
  window.__AURA_SHELL_SELFCHECK__ = () => {
    const results = {};
    const missingRequired = [];
    for (const [key, sel] of Object.entries(SHELL_SEL)) {
      const count = document.querySelectorAll(sel).length;
      const required = !SHELL_OPTIONAL.has(key);
      results[key] = { sel, count, required, ok: count > 0 || !required };
      if (required && count === 0) missingRequired.push(key);
    }
    return { surface: "client-titlebar", ok: missingRequired.length === 0, missingRequired, results };
  };

  const LANG = (() => {
    let raw = "";
    try {
      const sh = (() => { try { return window.opener || null; } catch { return null; } })();
      raw =
        window.LocalizationManager?.m_strLanguage ||
        sh?.LocalizationManager?.m_strLanguage ||
        new URLSearchParams(location.search).get("LANGUAGE") ||
        root.lang ||
        navigator.language ||
        "";
    } catch {}
    return /^it/i.test(String(raw)) ? "it" : "en";
  })();
  const I18N = Object.freeze({
    en: Object.freeze({ studioTip: "Aura Studio — Theme settings (Ctrl+Shift+A)" }),
    it: Object.freeze({ studioTip: "Aura Studio — Impostazioni tema (Ctrl+Shift+A)" }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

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
      btn.title = t("studioTip");
      btn.setAttribute("aria-label", "Aura Studio");
      btn.innerHTML = STUDIO_ICON;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.__AURA_STUDIO__?.open?.(document);
      });
    }
    if (btn.previousElementSibling !== steam) {
      steam['after'](btn);
    }
    return btn;
  }

  let lastUrlState = "";
  let watchedAccount = null;
  let watchedLifted = null;
  let watchedNav = null;
  let watchedSteam = null;
  let watchedStudio = null;
  let watchedTopbar = null;
  let watchedLiftedCtn = null;
  let resizeObserver = null;
  let headerObserver = null;
  let bootObserver = null;
  let rafId = null;
  let cachedNavFullW = 0;
  let cachedNavIconsW = 0;
  let cachedNavCount = -1;
  let lastNavIcons = null;
  let lastNavShift = null;
  let cachedNavLeftCss = null;
  let layoutDirty = false; // fitNav toggled icons/shift this pass: the capsule moved, measure again next frame

  function setProp(name, value) {
    if (root.style.getPropertyValue(name) !== value) {
      root.style.setProperty(name, value);
    }
  }

  // Find the true leftmost edge of ALL visible controls on the right side of the header
  // Uses stable structural/class hooks (children + .Focusable / button / [role="button"]) instead of per-button hashed classes
  function getRightClusterLeft(cluster) {
    if (!cluster) return null;
    let minLeft = Infinity;
    const inspect = (el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 4 && r.height > 4 && r.left > 0 && r.left < minLeft) {
        minLeft = r.left;
      }
    };
    for (const child of cluster.children) inspect(child);
    if (!Number.isFinite(minLeft)) {
      const buttons = cluster.querySelectorAll('.Focusable, button, [role="button"]');
      for (const btn of buttons) inspect(btn);
    }
    if (Number.isFinite(minLeft)) return minLeft;
    const r = cluster.getBoundingClientRect();
    return r.width > 0 ? r.left : null;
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

  // The CSS block "titlebar: nav left, url centre" (aura-client.css) sets --aura-navleft: 1; cached once to avoid getComputedStyle on every resize
  const isUrlOff = () => root.getAttribute("data-aura-url") === "off";
  // "Posizione navigazione" (Aura Studio): data-aura-nav="center" centres the pill nav; default = left. Independent of the URL setting.
  const isNavCenter = () => root.getAttribute("data-aura-nav") === "center";
  const isNavLeft = () => {
    if (isNavCenter()) return false;
    // Never latch false permanently: on cold boot aura-shell.js can run before aura-client.css sets --aura-navleft: 1
    if (cachedNavLeftCss !== true) {
      const next = getComputedStyle(root).getPropertyValue("--aura-navleft").trim() === "1";
      if (cachedNavLeftCss === false && next) lastUrlState = "";
      cachedNavLeftCss = next;
    }
    return cachedNavLeftCss;
  };

  // Aura Studio "Bar position" = Left: the bar's script and style load on first use, so the normal header pays nothing for them
  const isRailWanted = () => root.getAttribute("data-aura-bar") === "left";
  let railLoad = null;
  function loadRail() {
    if (railLoad || !SELF_SRC) return;
    const add = (tag, props) => new Promise((resolve, reject) => {
      const node = Object.assign(document.createElement(tag), props);
      node.addEventListener("load", resolve, { once: true });
      node.addEventListener("error", () => { node.remove(); reject(new Error(props.src || props.href)); }, { once: true });
      (document.head || root).appendChild(node);
    });
    railLoad = Promise.all([
      document.getElementById("pb-rail-css") || add("link", { id: "pb-rail-css", rel: "stylesheet", href: new URL("../css/penumbra-rail.css", SELF_SRC).href }),
      window.__PB_RAIL__ || add("script", { src: new URL("penumbra-rail.js", SELF_SRC).href }),
    ]).then(() => { railReady = true; schedule(); }, (err) => { railLoad = null; console.warn("[Penumbra] side bar", err); });
  }
  let railReady = false;

  // True once the side bar is drawn: the header has nothing left to measure
  function layoutRail() {
    if (!railReady) { loadRail(); return false; }
    if (!window.__PB_RAIL__?.mount(SHELL_SEL, LANG)) return false;
    root.classList.remove("aura-nav-icons", "aura-nav-shift", "aura-urlbar-inflow");
    lastNavIcons = lastNavShift = null;
    lastUrlState = "";
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = watchedAccount = watchedLifted = watchedNav = watchedSteam = watchedStudio = null;
    }
    return true;
  }

  // Centred / nav-left capsule: cached widths, toggle classes ONLY on state change, returns resolved { left, width } so caller avoids extra GBCR reflow
  function fitNav(nav, leftAnchorRight, liftedW, rightClusterLeft, navLeft) {
    if (!nav || leftAnchorRight === null || rightClusterLeft === null) return null;
    const W = window.innerWidth;
    const left = leftAnchorRight + 10;
    const right = rightClusterLeft - 8 - (liftedW > 0 ? liftedW + 8 : 0) - 4;
    const fits = navLeft ? (w) => left + w + 12 + (isUrlOff() ? 0 : 170) <= right : (w) => W / 2 - w / 2 >= left && W / 2 + w / 2 <= right;
    const forced = root.getAttribute("data-aura-header") === "icons";

    const count = nav.childElementCount;
    if (count !== cachedNavCount) {
      cachedNavCount = count;
      cachedNavFullW = 0;
      cachedNavIconsW = 0;
    }

    const curIcons = root.classList.contains("aura-nav-icons");
    const curW = nav.offsetWidth;
    if (curW > 0) {
      if (curIcons) cachedNavIconsW = curW;
      else cachedNavFullW = curW;
    }

    let wantIcons = forced;
    if (!wantIcons) {
      // Re-measure the full width on every pass while in auto-icons: a boot-time measure (before fonts/styles/username settled) must not lock icons
      if (curIcons) {
        root.classList.remove("aura-nav-icons");
        const fw = nav.offsetWidth;
        if (fw > 0) cachedNavFullW = fw;
      }
      wantIcons = cachedNavFullW > 0 ? !fits(cachedNavFullW) : false;
      if (curIcons && wantIcons) root.classList.add("aura-nav-icons");
    }
    if (lastNavIcons !== wantIcons || root.classList.contains("aura-nav-icons") !== wantIcons) {
      root.classList.toggle("aura-nav-icons", wantIcons);
      lastNavIcons = wantIcons;
      layoutDirty = true;
    }

    let w = wantIcons ? cachedNavIconsW : cachedNavFullW;
    if (!w) {
      w = nav.offsetWidth;
      if (w > 0) {
        if (wantIcons) cachedNavIconsW = w;
        else cachedNavFullW = w;
      }
    }

    const wantShift = !navLeft && w > 0 && !fits(w);
    if (navLeft) setProp("--aura-nav-left", Math.round(left) + "px");
    if (lastNavShift !== wantShift || root.classList.contains("aura-nav-shift") !== wantShift) {
      root.classList.toggle("aura-nav-shift", wantShift);
      lastNavShift = wantShift;
      layoutDirty = true;
    }
    if (wantShift) {
      setProp("--aura-nav-cx", Math.round(Math.max(left + w / 2, Math.min(right - w / 2, (left + right) / 2))) + "px");
    }
    return { left, width: w };
  }

  function layoutHeader() {
    const topbar = document.querySelector(SHELL_SEL.topbar);
    if (!topbar) return;
    const steam = document.querySelector(SHELL_SEL.steamPill);
    const nav = document.querySelector(SHELL_SEL.navCapsule);
    const account = document.querySelector(SHELL_SEL.rightCluster);
    const liftedBar = document.querySelector(SHELL_SEL.liftedBar);
    const liftedCtn = document.querySelector(SHELL_SEL.liftedContainer);

    // Fail-safe: if core header elements are missing (e.g. Steam class rehash), leave Steam's original UI intact
    if (!steam || !nav) {
      root.setAttribute("data-aura-shell-fallback", "1");
      root.classList.remove("aura-nav-icons", "aura-nav-shift");
      window.__PB_RAIL__?.unmount();
      return;
    }
    if (root.hasAttribute("data-aura-shell-fallback")) root.removeAttribute("data-aura-shell-fallback");

    const navLeft = isNavLeft();
    attachHeaderObservers(topbar, liftedCtn);
    const studioBtn = ensureStudioHeaderButton(steam);
    if (isRailWanted()) {
      if (layoutRail()) return;
    } else window.__PB_RAIL__?.unmount();

    // Batch all geometry reads BEFORE writes (zero forced synchronous layout on resize)
    const rightClusterLeft = getRightClusterLeft(account);
    const liftedW = liftedBar ? liftedBar.offsetWidth : 0;
    const leftAnchor = (studioBtn && studioBtn.isConnected && studioBtn.offsetWidth > 0) ? studioBtn : steam;
    const s = leftAnchor.getBoundingClientRect();
    const n = !navLeft && !isUrlOff() ? nav.getBoundingClientRect() : null;

    const fitted = fitNav(nav, s.width > 0 ? s.right : null, liftedW, rightClusterLeft, navLeft);

    // 1. Pin lifted BottomBar ([+], [↓], [👥]) at least 8px left of the leftmost right-side button
    if (rightClusterLeft !== null) {
      const rightOffset = Math.max(8, Math.round((window.innerWidth - rightClusterLeft + 8) * 100) / 100);
      setProp("--aura-bottombar-right", `${rightOffset}px`);
    }

    // 2b. Nav-left mode: URL pill centred in the window, computed from cached fitted capsule width (no post-write GBCR reflow!)
    if (isUrlOff()) lastUrlState = "";
    if (navLeft && !isUrlOff() && fitted && fitted.width > 0 && rightClusterLeft !== null) {
      const navR = fitted.left + fitted.width;
      const lo = navR + 12;
      const hi = rightClusterLeft - 8 - (liftedW > 0 ? liftedW + 8 : 0) - 10;
      const room = Math.floor(hi - lo);
      const key = `nl|${Math.round(lo)}|${Math.round(hi)}|${window.innerWidth}`;
      if (key !== lastUrlState) {
        lastUrlState = key;
        if (room >= 140) {
          const w = Math.min(room, 460);
          const mid = Math.round(Math.max(lo + w / 2, Math.min(hi - w / 2, window.innerWidth / 2)));
          setProp("--aura-url-mid", `${mid}px`);
          setProp("--aura-url-gap", `${room}px`);
          root.classList.remove("aura-urlbar-inflow");
        } else root.classList.add("aura-urlbar-inflow");
      }
    }

    // 2. Center URL pill in the left gap between [STEAM + Aura Studio btn] and dead-center SuperNav capsule
    if (s && n && !navLeft && !isUrlOff()) {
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
    if (window.ResizeObserver && (account !== watchedAccount || liftedBar !== watchedLifted || nav !== watchedNav || steam !== watchedSteam || studioBtn !== watchedStudio)) {
      resizeObserver?.disconnect();
      resizeObserver = new ResizeObserver(schedule);
      if (account) resizeObserver.observe(account);
      if (liftedBar) resizeObserver.observe(liftedBar);
      if (nav) resizeObserver.observe(nav);
      if (steam) resizeObserver.observe(steam);
      if (studioBtn) resizeObserver.observe(studioBtn); // left anchor: laid out after CSS/fonts, must re-measure
      watchedAccount = account;
      watchedLifted = liftedBar;
      watchedNav = nav;
      watchedSteam = steam;
      watchedStudio = studioBtn;
    }

    if (layoutDirty) { layoutDirty = false; schedule(); }

    if (liftedCtn && liftedCtn.style.bottom && liftedCtn.style.bottom !== "auto") {
      liftedCtn.style.setProperty("bottom", "auto", "important");
    }
  }

  let attrObserver = null;
  let disposed = false;
  let bootTimerId = null;
  let dndTimerId = null;
  let dndKickId = null;
  let dndReg = null;
  let settleTimerId = null;

  function schedule() {
    if (disposed || rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (!disposed) layoutHeader();
    });
  }

  // The side bar follows the window with CSS alone
  function onResize() {
    if (!root.classList.contains("pb-rail")) schedule();
  }

  function onNavClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(SHELL_SEL.navLabel)) return;
    const btn = target.closest(SHELL_SEL.navBtn);
    if (!btn) return;
    (btn.querySelector(SHELL_SEL.navLabel) || btn.firstElementChild)?.click();
  }

  // Store, Community and profile are a native view above anything the header draws: there the tip is the system one
  const TIP_HOST = `:is(${SHELL_SEL.rightCluster}) > .tool-tip-source, ${SHELL_SEL.add}, ${SHELL_SEL.downloads}, ${SHELL_SEL.friends}`;
  const TIP_TEXT = "._4XPgNWVf7Kk-, .XdrecRFvT7Y-, .qg0CaUcZgx0-, .kQa4r1iuV-g- > .QrVkgXNtTlA-";
  let tipObserver = null;

  function onTipOver(event) {
    const host = event.target instanceof Element ? event.target.closest(TIP_HOST) : null;
    if (!host || host.contains(event.relatedTarget) || root.classList.contains("pb-rail")) return;
    tipObserver?.disconnect();
    if (!document.querySelector(SHELL_SEL.webHost)?.checkVisibility()) { host.removeAttribute("title"); return; }
    const read = () => {
      const text = host.querySelector(TIP_TEXT)?.textContent.trim();
      if (text && host.title !== text) host.title = text;
      return !!text;
    };
    if (read()) return;
    // Steam adds the text of some tips a moment after the pointer arrives
    tipObserver = new MutationObserver(() => { if (read()) tipObserver.disconnect(); });
    tipObserver.observe(host, { childList: true });
  }

  // ---------- URL pill: Steam gives its parts no name, so they are found by position and marked for aura-client.css ----------
  const MARK = Object.freeze({ refresh: "data-pb-refresh", globe: "data-pb-globe", address: "data-pb-address", tip: "data-pb-tip", idle: "data-pb-idle" });
  const URL_GAP = 7; // refresh to address
  const EXT_BAR = ".extensions-bar-container"; // Extendium plugin
  const isIcon = (el) => el.matches("svg, img") || !!el.querySelector("svg, img");
  const centredIcons = new WeakSet();
  let watchedUrl = null;
  // Steam swaps the icons on every page load: the new ones are marked before they are painted
  const urlObserver = new MutationObserver(() => { if (watchedUrl?.isConnected) markUrl(watchedUrl); });

  function floatingParent(node, bar) {
    for (let el = node.parentElement; el && el !== bar; el = el.parentElement) if (/absolute|fixed/.test(getComputedStyle(el).position)) return el;
    return null;
  }

  // What stands before the address is, in order, refresh (or the spinner that replaces it while a page loads) and the globe
  function findUrlParts(bar) {
    const texts = [];
    const walker = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.data.trim() && !n.parentElement.closest(`svg, style, ${EXT_BAR}`)) texts.push(n);
    }
    const text = texts.find((n) => /^\s*[a-z][a-z\d+.-]*:\S+\s*$/i.test(n.data)) || texts.find((n) => !floatingParent(n, bar));

    // With the pointer on refresh Steam adds a floating bubble ("Loading")
    const tips = new Set(texts.filter((n) => n !== text).map((n) => floatingParent(n, bar)).filter((el) => el && !isIcon(el) && !el.contains(text ?? null)));
    const isTip = (el) => tips.has(el) || (el.children.length > 0 && [...el.children].every(isTip));

    let slots = text ? [] : [...bar.children];
    for (let node = text; node && node !== bar; node = node.parentNode) {
      const siblings = [...node.parentNode.children];
      slots.unshift(...siblings.filter((el) => el !== node && el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING));
    }
    // One wrapper may hold both icons
    const split = (el) => {
      const parts = el.matches("svg") ? [] : [...el.children].filter((x) => !isTip(x));
      return parts.length > 1 && parts.some(isIcon) ? parts.flatMap(split) : [el];
    };
    slots = slots.filter((el) => !el.matches(EXT_BAR) && !isTip(el)).flatMap(split);

    const isDrawn = (el) => [el, ...el.querySelectorAll("*")].some((x) => x.getBoundingClientRect().width > 0);
    const refresh = slots.find(isDrawn) || slots[0];
    const globes = slots.slice(slots.indexOf(refresh) + 1).filter(isIcon);
    const address = [];
    for (let el = text?.parentElement; el && el !== bar && !el.contains(refresh ?? null); el = el.parentElement) address.unshift(el);
    return { text, refresh, globes, address, tips };
  }

  // The spinner has no click handler, so a click on it reached the wrapper that copies the address. React keeps handlers in __reactProps$.
  function isIdle(bar, refresh, text) {
    if (!refresh || !text) return false;
    const clicks = (el) => {
      const key = Object.keys(el).find((k) => k.startsWith("__reactProps$"));
      return !!key && Object.entries(el[key] || {}).some(([k, v]) => /^on(?:Click|Mouse(?:Down|Up)|Pointer(?:Down|Up))/.test(k) && typeof v === "function");
    };
    if ([refresh, ...refresh.querySelectorAll("*")].some(clicks)) return false;
    for (let el = refresh.parentElement; ; el = el.parentElement) {
      if (clicks(el)) return el.contains(text);
      if (el === bar) return false;
    }
  }

  // Spinner and arrows sit in different wrappers: refresh always starts at the pill's padding and the address URL_GAP after it,
  // so nothing moves while a page loads
  function alignUrl(bar, { text, refresh, address: [address] }) {
    refresh.style.removeProperty("--pb-refresh-x");
    address?.style.removeProperty("--pb-address-x");
    const shift = (el, name, by) => { if (Math.abs(by) > 0.1 && Math.abs(by) < 60) el.style.setProperty(name, `${by.toFixed(2)}px`); };
    const { borderLeftWidth, paddingLeft } = getComputedStyle(bar);
    shift(refresh, "--pb-refresh-x", bar.getBoundingClientRect().left + parseFloat(borderLeftWidth) + parseFloat(paddingLeft) - refresh.getBoundingClientRect().left);
    if (!address) return;
    const range = document.createRange();
    range.selectNodeContents(text);
    shift(address, "--pb-address-x", refresh.getBoundingClientRect().right + URL_GAP - range.getBoundingClientRect().left);
  }

  // Steam's arrows are not in the middle of their own icon
  function centreIcon(refresh) {
    const icon = refresh.querySelector("svg");
    if (!icon || centredIcons.has(icon)) return;
    const shapes = [...icon.querySelectorAll("path, polygon, polyline, rect, circle, line")]
      .filter((el) => !el.closest("defs, clipPath, mask"))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0);
    if (!shapes.length) return;
    centredIcons.add(icon);
    const box = refresh.getBoundingClientRect();
    const mid = (Math.min(...shapes.map((r) => r.left)) + Math.max(...shapes.map((r) => r.right))) / 2;
    const dx = (parseFloat(refresh.style.getPropertyValue("--pb-refresh-dx")) || 0) + box.left + box.width / 2 - mid;
    refresh.style.setProperty("--pb-refresh-dx", `${Math.max(-20, Math.min(20, dx)).toFixed(2)}px`);
  }

  function markUrl(bar) {
    if (bar !== watchedUrl) {
      urlObserver.disconnect();
      watchedUrl = bar;
      urlObserver.observe(bar, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
    for (const el of bar.querySelectorAll(`[${MARK.globe}]`)) el.removeAttribute(MARK.globe); // hidden parts have no size to look at

    const parts = findUrlParts(bar);
    const { text, refresh, globes, address, tips } = parts;
    const marks = [
      [MARK.refresh, refresh ? [refresh] : []],
      [MARK.globe, globes],
      [MARK.address, address],
      [MARK.tip, [...tips]],
      [MARK.idle, isIdle(bar, refresh, text) ? [refresh] : []],
    ];
    for (const [mark, els] of marks) {
      for (const old of bar.querySelectorAll(`[${mark}]`)) if (!els.includes(old)) old.removeAttribute(mark);
      for (const el of els) el.setAttribute(mark, "");
    }
    if (!refresh || !bar.offsetWidth) return;
    alignUrl(bar, parts);
    centreIcon(refresh);
  }

  // The spinner lets the pointer through to the pill, which may hold the copy handler itself
  function onUrlClick(event) {
    const bar = event.target instanceof Element ? event.target.closest(SHELL_SEL.urlBar) : null;
    const r = bar?.querySelector(`[${MARK.idle}]`)?.getBoundingClientRect();
    if (r && event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom) event.stopImmediatePropagation();
  }

  // Steam draws the pill anew when a web page opens: its CSS animation says when, without watching the whole page
  function onUrlDrawn(event) {
    if (event.animationName === "pb-url-in" && event.target instanceof Element && event.target.matches(SHELL_SEL.urlBar)) markUrl(event.target);
  }

  function start() {
    if (disposed || !document.body) return;
    document.addEventListener("click", onNavClick);
    document.addEventListener("mouseover", onTipOver, { passive: true });
    document.addEventListener("animationstart", onUrlDrawn);
    document.addEventListener("click", onUrlClick, true);
    const urlBar = document.querySelector(SHELL_SEL.urlBar);
    if (urlBar) markUrl(urlBar);
    // Scoped bootstrap: wait for topbar, then observe ONLY the header + lifted bar (never document.body!)
    if (!document.querySelector(SHELL_SEL.topbar)) {
      bootObserver = new MutationObserver(() => {
        if (!disposed && document.querySelector(SHELL_SEL.topbar)) schedule();
      });
      bootObserver.observe(document.body, { childList: true, subtree: true });
      bootTimerId = setTimeout(() => {
        bootTimerId = null;
        bootObserver?.disconnect();
        bootObserver = null;
        // Fail-safe: if Steam rehashed topbar, release CSS titlebar overrides cleanly
        if (!disposed && !document.querySelector(SHELL_SEL.topbar)) {
          root.setAttribute("data-aura-shell-fallback", "1");
        }
      }, 15000);
    }
    attrObserver = new MutationObserver(() => { cachedNavLeftCss = null; lastUrlState = ""; root.classList.remove("aura-urlbar-inflow"); schedule(); });
    attrObserver.observe(root, { attributes: true, attributeFilter: ["data-aura-header", "data-aura-url", "data-aura-nav", "data-aura-arrows", "data-aura-bar"] });
    if (isRailWanted()) loadRail();
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", schedule);
    document.fonts?.ready?.then(schedule);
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
    if (v === undefined) { clearTimeout(dndKickId); dndKickId = setTimeout(syncDnd, 50); }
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
    if (dndTimerId !== null) clearInterval(dndTimerId);
    clearTimeout(dndKickId);
    window.removeEventListener("focus", syncDnd);
    document.removeEventListener("visibilitychange", syncDnd);
    try { dndReg?.unregister?.(); } catch {}
    root.classList.remove("aura-dnd");
    if (bootTimerId !== null) clearTimeout(bootTimerId);
    if (settleTimerId !== null) clearTimeout(settleTimerId);
    resizeObserver?.disconnect();
    headerObserver?.disconnect();
    attrObserver?.disconnect();
    root.classList.remove("aura-nav-icons", "aura-nav-shift");
    root.removeAttribute("data-aura-shell-fallback");
    delete window.__AURA_SHELL_SEL__;
    delete window.__AURA_SHELL_SELFCHECK__;
    bootObserver?.disconnect();
    document.removeEventListener("DOMContentLoaded", start);
    document.removeEventListener("click", onNavClick);
    document.removeEventListener("mouseover", onTipOver);
    document.removeEventListener("animationstart", onUrlDrawn);
    document.removeEventListener("click", onUrlClick, true);
    urlObserver.disconnect();
    tipObserver?.disconnect();
    window.removeEventListener("resize", onResize);
    window.__PB_RAIL__?.unmount();
    window.removeEventListener("load", schedule);
    document.getElementById(STUDIO_BTN_ID)?.remove();
  };

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
