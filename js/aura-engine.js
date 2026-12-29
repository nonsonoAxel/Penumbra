/* ==========================================================================
   AURA EXPRESSIVE — Living Game Aura & Material 3 Expressive Ripple Engine
   Zero-dependency Millennium JS patch for ^Steam$
   ========================================================================== */
(() => {
  if (/^https?:$/.test(location.protocol) && location.hostname !== "steamloopback.host") return;
  try { window.__AURA_ENGINE_CLEANUP__?.(); } catch {}

  const root = document.documentElement;
  const isTransientPopup = () =>
    /(?:Root Menu|Supernav|Notifications Menu|Account Menu|notificationtoasts_)/i.test(document.title || "") ||
    Boolean(document.body?.classList?.contains("ContextMenuPopupBody")) ||
    Boolean(document.body?.classList?.contains("DesktopToastContainer")) ||
    Boolean(document.body?.classList?.contains("GamepadUIPopupWindowBody"));
  const isOverlayDoc = () =>
    /^SP Overlay:/i.test(document.title || "") ||
    Boolean(document.body?.classList?.contains("_68Ebf3RFJvI-")) ||
    Boolean(document.body?.classList?.contains("_1UJDmU3N-pkv7oTJ_Zf9nK")) ||
    Boolean(document.body?.classList?.contains("OverlayPopupBody"));
  if (root.classList.contains("MillenniumWindow_Settings") || isTransientPopup() || isOverlayDoc()) return;
  let lastHeroSrc = "";

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = x => Math.round(x * 255).toString(16).padStart(2, "0");
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
  }

  function sampleHeroImage(img, isRetry = false) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 24;
      canvas.height = 24;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 24, 24);
      const data = ctx.getImageData(0, 0, 24, 24).data;

      let bestR = 138, bestG = 180, bestB = 255, bestScore = -1;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 200) continue;
        const [, s, l] = rgbToHsl(r, g, b);
        if (l < 15 || l > 88) continue;
        const score = s * (1 - Math.abs(l - 55) / 55);
        if (score > bestScore) {
          bestScore = score;
          bestR = r; bestG = g; bestB = b;
        }
      }

      if (bestScore > 12) {
        const [h, s] = rgbToHsl(bestR, bestG, bestB);
        // Normalize into a crisp Material 3 Expressive dark-mode tonal accent
        const accentHex = hslToHex(h, Math.min(88, Math.max(58, s)), 76);
        root.style.setProperty("--aura-dynamic-accent", accentHex);
        root.style.setProperty("--aura-dynamic-glow", `hsla(${Math.round(h)}, 85%, 65%, 0.26)`);
      } else {
        // Grey cover: back to the user's accent, not the previous game's colour
        root.style.removeProperty("--aura-dynamic-accent");
        root.style.removeProperty("--aura-dynamic-glow");
      }
    } catch {
      // CDN hero images without crossOrigin taint the canvas — retry once with anonymous CORS
      if (!isRetry && !img.crossOrigin) {
        const src = img.currentSrc || img.src || "";
        if (src) {
          const probe = new Image();
          probe.crossOrigin = "anonymous";
          probe.onload = () => {
            if (src === lastHeroSrc) sampleHeroImage(probe, true);
          };
          probe.onerror = () => {
            if (src !== lastHeroSrc) return;
            root.style.removeProperty("--aura-dynamic-accent");
            root.style.removeProperty("--aura-dynamic-glow");
          };
          probe.src = src;
          return;
        }
      }
      root.style.removeProperty("--aura-dynamic-accent");
      root.style.removeProperty("--aura-dynamic-glow");
    }
  }

  function scanForHero() {
    if (root.classList.contains("aura-no-dynamic")) return;
    const heroImg = document.querySelector(
      '.i9KcRmbfbvg- img, .rzNYjeGJ-u8- img, ._1SO3fzpXZMg- img'
    );
    if (!heroImg) {
      if (lastHeroSrc) {
        lastHeroSrc = "";
        root.style.removeProperty("--aura-dynamic-accent");
        root.style.removeProperty("--aura-dynamic-glow");
      }
      return;
    }
    const src = heroImg.currentSrc || heroImg.src || "";
    if (!src || src === lastHeroSrc) return;
    lastHeroSrc = src;

    if (heroImg.complete && heroImg.naturalWidth > 0) {
      sampleHeroImage(heroImg);
    } else {
      heroImg.addEventListener("load", () => sampleHeroImage(heroImg), { once: true });
    }
  }

  // Ctrl+K Quick Search Shortcut (just like the target mockup!)
  function onKeyDown(e) {
    if (isOverlayDoc()) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      const input = document.querySelector(".S-tynbigxQA- input, .VclgRi2SNLs- input");
      if (input) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    }
  }
  document.addEventListener("keydown", onKeyDown);

  // Observe Steam SPA navigation for game page changes ONLY in the main Steam window, and ONLY while the
  // dynamic accent is on (default: off): with it off scanForHero() has nothing to do
  const isMainWindow =
    root.classList.contains("MillenniumWindow_MainSteamWindow") ||
    /^Steam$/i.test((document.title || "").trim());
  let scanTimer = null;
  let guardTimer = null;
  let watchedScope = null;
  let disposed = false;
  const observer = isMainWindow
    ? new MutationObserver(() => {
        if (disposed || scanTimer !== null) return;
        scanTimer = setTimeout(() => {
          scanTimer = null;
          if (disposed) return;
          rebindScope();
          scanForHero();
        }, 250);
      })
    : null;

  function rebindScope() {
    if (!observer || disposed) return;
    const scope = document.querySelector(".OnJ8dHEJeWk-") || document.body;
    if (!scope || (scope === watchedScope && scope.isConnected)) return;
    observer.disconnect();
    observer.observe(scope, { childList: true, subtree: true });
    watchedScope = scope;
  }

  function startWatch() {
    if (disposed || !isMainWindow || !document.body || guardTimer !== null) return;
    if (root.classList.contains("aura-no-dynamic")) return;
    rebindScope();
    scanForHero();
    guardTimer = setInterval(() => {
      if (disposed || document.hidden) return;
      if (!watchedScope?.isConnected) {
        rebindScope();
        scanForHero();
      }
    }, 2000);
  }

  function stopWatch() {
    if (scanTimer !== null) clearTimeout(scanTimer);
    if (guardTimer !== null) clearInterval(guardTimer);
    scanTimer = null;
    guardTimer = null;
    observer?.disconnect();
    watchedScope = null;
  }

  if (isMainWindow) {
    if (document.body) startWatch();
    else document.addEventListener("DOMContentLoaded", startWatch, { once: true });
  }

  // Library home/game page/list belong to Penumbra (penumbra-home.js / penumbra-library.js): ripple only on header controls + dialog buttons
  const activeRipples = new Map();
  function onPointerDown(e) {
    if (e.button !== 0 || e.isPrimary === false || isOverlayDoc() || root.classList.contains("aura-no-ripple")) return;
    let target = e.target?.closest?.(
      '._9i6wly5eFP8-, .ytSNyYnMij4-:first-of-type, #aura-studio-hb, .HlivdmRReCw-, .sefPSwJDinI-, .h6ztqgqtW-M-, .g6Q-3IUe2mE-, ._56LqNWkTRfo-, button.DialogButton'
    );
    // The rail uses a zero-size Steam menu anchor; put the ripple on its visible face.
    if (target?.matches('[data-pb-rail="steam"]')) target = target.querySelector('[data-pb-face="steam"]');
    if (target?.matches('._56LqNWkTRfo-')) target = target.querySelector('.NrXJnE7n0oc-');
    if (!target) return;
    // One wave per control. Ignore duplicate pointer events and replace, rather
    // than stack, a previous wave if the user clicks the same control again.
    const previous = activeRipples.get(target);
    if (previous && e.timeStamp - previous.time < 40) return;
    previous?.remove();
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const style = getComputedStyle(target);
    const restores = [];
    const temporaryStyle = (prop, value) => {
      const old = target.style.getPropertyValue(prop);
      const priority = target.style.getPropertyPriority(prop);
      target.style.setProperty(prop, value);
      restores.push(() => {
        if (target.style.getPropertyValue(prop) !== value || target.style.getPropertyPriority(prop)) return;
        if (old) target.style.setProperty(prop, old, priority);
        else target.style.removeProperty(prop);
      });
    };
    if (style.position === "static") temporaryStyle("position", "relative");
    // Header controls have tooltips and external glow: clip only the ripple, not the control.
    const clipRipple = !target.matches('._9i6wly5eFP8-, button.DialogButton');
    const clip = clipRipple ? document.createElement("span") : null;
    if (clip) {
      clip.className = "aura-ripple-clip";
      clip.setAttribute("aria-hidden", "true");
      target.appendChild(clip);
    } else temporaryStyle("overflow", "hidden");
    const dot = document.createElement("span");
    dot.className = "aura-ripple-dot";
    const x = e.clientX - rect.left - target.clientLeft;
    const y = e.clientY - rect.top - target.clientTop;
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    if (clipRipple) {
      // Size the wave to the small header pill instead of making a 64px dot
      // expand to 205px. Freeze the color so opening a menu cannot flash it.
      const diameter = 2 * Math.hypot(Math.max(x, target.clientWidth - x), Math.max(y, target.clientHeight - y));
      dot.style.width = dot.style.height = `${Math.max(1, diameter / 3.2)}px`;
      dot.style.backgroundColor = style.color;
    }
    (clip || target).appendChild(dot);
    let timer;
    const entry = { time: e.timeStamp, remove: () => {
      clearTimeout(timer);
      (clip || dot).remove();
      if (activeRipples.get(target) === entry) {
        restores.forEach(restore => restore());
        activeRipples.delete(target);
      }
    } };
    activeRipples.set(target, entry);
    dot.addEventListener("animationend", entry.remove, { once: true });
    timer = setTimeout(entry.remove, 560);
  }
  document.addEventListener("pointerdown", onPointerDown, { passive: true });

  // "Game info" dialog (friend > view game info): Steam opens it at a fixed 600x700 even for three rows.
  // Same call Steam makes for its own FitToContent popups; it follows the rows as server data arrives.
  const GAME_INFO_BODY = ".iVaOAVx7gaM-";
  const GAME_INFO_MAX = 700;
  let fitObserver = null;
  let fitResize = null;
  let fitGiveUp = null;

  function stopFit() {
    clearTimeout(fitGiveUp);
    fitObserver?.disconnect();
    fitResize?.disconnect();
    fitObserver = fitResize = null;
  }

  function fitGameInfo(box) {
    const width = window.innerWidth;
    let asked = 0;
    const fit = () => {
      const last = box.lastElementChild;
      if (!last || !box.isConnected) return;
      const area = box.getBoundingClientRect();
      const content = last.getBoundingClientRect().bottom - area.top + box.scrollTop + parseFloat(getComputedStyle(last).marginBottom || 0);
      const scroller = box.parentElement;
      const hidden = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const height = Math.min(GAME_INFO_MAX, Math.ceil(window.innerHeight - area.height + content + hidden));
      if (Math.abs(height - (asked || window.innerHeight)) < 2) return;
      asked = height;
      try { window.SteamClient.Window.ResizeTo(width, height, true); } catch {}
    };
    fitResize = new ResizeObserver(fit);
    const watchRows = () => {
      fitResize.disconnect();
      for (const row of box.children) fitResize.observe(row);
      fit();
    };
    fitObserver = new MutationObserver(watchRows);
    fitObserver.observe(box, { childList: true });
    watchRows();
  }

  if (root.classList.contains("ModalDialogPopup") && typeof window.SteamClient?.Window?.ResizeTo === "function") {
    const find = () => {
      const box = document.querySelector(GAME_INFO_BODY);
      if (!box) return false;
      stopFit();
      fitGameInfo(box);
      return true;
    };
    if (!find()) {
      fitObserver = new MutationObserver(find);
      fitObserver.observe(root, { childList: true, subtree: true });
      fitGiveUp = setTimeout(stopFit, 10000);
    }
  }

  window.__AURA_ENGINE__ = {
    setDynamic(on) {
      root.classList.toggle("aura-no-dynamic", !on);
      lastHeroSrc = "";
      if (!on) {
        stopWatch();
        root.style.removeProperty("--aura-dynamic-accent");
        root.style.removeProperty("--aura-dynamic-glow");
      } else {
        startWatch();
        scanForHero();
      }
    },
  };

  window.__AURA_ENGINE_CLEANUP__ = () => {
    disposed = true;
    stopWatch();
    stopFit();
    document.removeEventListener("DOMContentLoaded", startWatch);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("pointerdown", onPointerDown);
    for (const ripple of activeRipples.values()) ripple.remove();
    delete window.__AURA_ENGINE__;
  };
})();
