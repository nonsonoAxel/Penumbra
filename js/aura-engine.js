/* ==========================================================================
   AURA EXPRESSIVE — Living Game Aura & Material 3 Expressive Ripple Engine
   Zero-dependency Millennium JS patch for ^Steam$
   ========================================================================== */
(() => {
  if (/^https?:$/.test(location.protocol) && location.hostname !== "steamloopback.host") return;
  try { window.__AURA_ENGINE_CLEANUP__?.(); } catch {}

  const root = document.documentElement;
  const isOverlayDoc = () =>
    /^SP Overlay:/i.test(document.title || "") ||
    Boolean(document.body?.classList?.contains("_1UJDmU3N-pkv7oTJ_Zf9nK")) ||
    Boolean(document.body?.classList?.contains("OverlayPopupBody"));
  if (root.classList.contains("MillenniumWindow_Settings") || isOverlayDoc()) return;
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
      '.NZMJ6g2iVnFsOOp-lDmIP img, ._1IX7FPSY9Jb82KhBVBSkZa img, .QlR9EFwTdUNm_J5vx54_Z img'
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
      const input = document.querySelector("._12vo5L1hsNGdao6_ssuirS input, ._172OFJhtx4Jt2ydY6-9IUm input");
      if (input) {
        e.preventDefault();
        input.focus();
        input.select();
      }
    }
  }
  document.addEventListener("keydown", onKeyDown);

  // Observe Steam SPA navigation for game page changes ONLY in the main Steam window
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
    const scope = document.querySelector(".MainPanel") || document.body;
    if (!scope || (scope === watchedScope && scope.isConnected)) return;
    observer.disconnect();
    observer.observe(scope, { childList: true, subtree: true });
    watchedScope = scope;
  }

  function initMainObserver() {
    if (disposed || !isMainWindow || !document.body) return;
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

  if (isMainWindow) {
    if (document.body) initMainObserver();
    else document.addEventListener("DOMContentLoaded", initMainObserver, { once: true });

    // [Penumbra] Load library game-page enhancer in main Steam window
    try {
      const selfSrc = document.currentScript?.src || [...document.scripts].find((s) => /\/js\/aura-engine\.js(?:[?#]|$)/.test(s.src))?.src;
      if (selfSrc) {
        const s = document.createElement("script");
        s.src = new URL("penumbra-library.js", selfSrc).href;
        s.async = false;
        (document.head || root).appendChild(s);
      }
    } catch {}
  }

  // Library home/game page/list belong to Glass Dusk (vendor/glass-dusk/js/dusk.js): ripple only on header tabs + dialog buttons
  function onPointerDown(e) {
    if (isOverlayDoc() || root.classList.contains("aura-no-ripple")) return;
    const target = e.target?.closest?.(
      '._7AlhCx3XGzBeIrQaCneUD, button.DialogButton'
    );
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (getComputedStyle(target).position === "static") {
      target.style.position = "relative";
    }
    target.style.overflow = "hidden";
    const dot = document.createElement("span");
    dot.className = "aura-ripple-dot";
    dot.style.left = `${e.clientX - rect.left}px`;
    dot.style.top = `${e.clientY - rect.top}px`;
    target.appendChild(dot);
    setTimeout(() => dot.remove(), 560);
  }
  document.addEventListener("pointerdown", onPointerDown, { passive: true });

  window.__AURA_ENGINE__ = {
    setDynamic(on) {
      root.classList.toggle("aura-no-dynamic", !on);
      lastHeroSrc = "";
      if (!on) {
        root.style.removeProperty("--aura-dynamic-accent");
        root.style.removeProperty("--aura-dynamic-glow");
      } else {
        scanForHero();
      }
    },
  };

  window.__AURA_ENGINE_CLEANUP__ = () => {
    disposed = true;
    if (scanTimer !== null) clearTimeout(scanTimer);
    if (guardTimer !== null) clearInterval(guardTimer);
    observer?.disconnect();
    document.removeEventListener("DOMContentLoaded", initMainObserver);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("pointerdown", onPointerDown);
    delete window.__AURA_ENGINE__;
  };
})();
