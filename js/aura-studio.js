/* ==========================================================================
   [Aura Expressive] Settings Runtime & Lazy Studio Launcher (js/aura-studio.js)
   - Runs in Steam client windows (including https://steamloopback.host)
   - Boot cost < 0.2ms: reads localStorage['aura-settings-v1'] once and injects
     a single <style id="aura-prefs"> + data-aura-* attributes on <html>
   - Syncs live across Main Window, Friends, Aura Studio Popup & Dialogs
   - Opens Aura Studio from:
       1. Dedicated 32px header button (#aura-studio-hb injected by aura-shell.js)
       2. Ctrl+Shift+A shortcut in Main Window
       3. "Personalizza Aura" button in Millennium > Temi & Quick-Access Sidebar
   ========================================================================== */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;

  try { window.__AURA_STUDIO_CLEANUP__?.(); } catch {}

  const STORAGE_KEY = 'aura-settings-v1';
  const STYLE_ID = 'aura-prefs';
  const root = document.documentElement;

  const LANG = (() => {
    let raw = '';
    try {
      const sh = (() => { try { return window.opener || null; } catch { return null; } })();
      raw =
        window.LocalizationManager?.m_strLanguage ||
        sh?.LocalizationManager?.m_strLanguage ||
        new URLSearchParams(location.search).get('LANGUAGE') ||
        root.lang ||
        navigator.language ||
        '';
    } catch {}
    return /^it/i.test(String(raw)) ? 'it' : 'en';
  })();
  const I18N = Object.freeze({
    en: Object.freeze({
      custom: 'Custom',
      disallowed: 'Value not allowed',
      apiMissing: 'Millennium API unavailable',
      notActive: 'Penumbra is not the active theme',
      saveError: 'Save error',
      error: 'Error',
      customizeBtn: 'Customize Penumbra',
      openStudioBtn: 'Open Aura Studio',
      sidebarHint: 'Live palette, surface, header and Library layout. Options below control Store and Community.',
    }),
    it: Object.freeze({
      custom: 'Personalizzato',
      disallowed: 'Valore non consentito',
      apiMissing: 'API Millennium non disponibile',
      notActive: 'Penumbra non è il tema attivo',
      saveError: 'Errore salvataggio',
      error: 'Errore',
      customizeBtn: 'Personalizza Penumbra',
      openStudioBtn: 'Apri Aura Studio',
      sidebarHint: 'Palette live, superficie, header e layout Libreria. Le opzioni qui sotto controllano Store e Community.',
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const SELF_SRC =
    document.currentScript?.src ||
    [...document.scripts].find((s) => /\/js\/aura-studio\.js(?:[?#]|$)/.test(s.src))?.src ||
    '';

  const THEME_FOLDER =
    (() => {
      const m = /\/themes\/([^/?#]+)\/js\//i.exec(SELF_SRC);
      return m ? decodeURIComponent(m[1]) : 'Penumbra';
    })();

  const PRESETS = {
    violet: {
      name: 'Hyper Violet',
      mood: 'obsidian',
      accent: '#c084fc',
      onAccent: '#2a0a4f',
      container: '#3b1e6d',
      onContainer: '#f3e8ff',
      play: '#9333ea',
      playText: '#ffffff',
    },
    arctic: {
      name: 'Arctic Blue',
      mood: 'obsidian',
      accent: '#8ab4ff',
      onAccent: '#071d46',
      container: '#17366d',
      onContainer: '#dbeafe',
      play: '#2563eb',
      playText: '#ffffff',
    },
    cyan: {
      name: 'Electric Cyan',
      mood: 'cool',
      accent: '#38bdf8',
      onAccent: '#06263d',
      container: '#0f3954',
      onContainer: '#e0f2fe',
      play: '#0ea5e9',
      playText: '#06263d',
    },
    emerald: {
      name: 'Emerald Pulse',
      mood: 'cool',
      accent: '#34d399',
      onAccent: '#03291b',
      container: '#0d4232',
      onContainer: '#d1fae5',
      play: '#10b981',
      playText: '#032016',
    },
    rose: {
      name: 'Rose Neon',
      mood: 'warm',
      accent: '#fb7185',
      onAccent: '#3d0814',
      container: '#5c1729',
      onContainer: '#ffe4e6',
      play: '#e11d48',
      playText: '#ffffff',
    },
    amber: {
      name: 'Amber Gold',
      mood: 'warm',
      accent: '#fbbf24',
      onAccent: '#331c02',
      container: '#54340a',
      onContainer: '#fef3c7',
      play: '#f59e0b',
      playText: '#1c0f02',
    },
    titanium: {
      name: 'Titanium Mono',
      mood: 'obsidian',
      accent: '#d5dce8',
      onAccent: '#161b26',
      container: '#3a4456',
      onContainer: '#f1f5f9',
      play: '#c3ccdb',
      playText: '#131823',
    },
    lime: {
      name: 'Acid Lime',
      mood: 'cool',
      accent: '#bef264',
      onAccent: '#1c2b04',
      container: '#34480f',
      onContainer: '#f0fccf',
      play: '#a3e635',
      playText: '#17240a',
    },
    ember: {
      name: 'Copper Ember',
      mood: 'warm',
      accent: '#ff9650',
      onAccent: '#381303',
      container: '#5e2609',
      onContainer: '#ffe6d5',
      play: '#f2600c',
      playText: '#1d0800',
    },
  };

  const DEFAULTS = Object.freeze({
    v: 1,
    palette: 'violet',
    customHex: '#c084fc',
    surface: 'obsidian', // 'obsidian' | 'oled' | 'twilight'
    veil: 'balanced', // 'light' | 'balanced' | 'dark' (Shift+Tab overlay canvas opacity)
    ovDock: 'left', // 'left' | 'right' | 'top' (Shift+Tab overlay command deck side)
    header: 'normal', // 'normal' | 'icons'
    urlbar: 'on', // 'on' | 'off' (title-bar URL pill)
    nav: 'left', // 'left' | 'center' (title-bar pill nav position)
    bar: 'top', // 'top' | 'left' (header on top, or a side bar of icons: js/penumbra-rail.js)
    dynamic: false,
    list: 'left', // 'left' | 'right'
    gameList: 'normal', // 'normal' | 'compact' (Library sidebar row height, see js/penumbra-gamelist.js)
    home: 'bento', // 'bento' | 'steam'
    whatsnew: 'hide', // 'hide' | 'show'
    favoriteSize: 'normal', // 'normal' | 'compact' (Friends & Chat favorites)
    favoriteGameIcon: 'show', // 'show' | 'hide' (game badge on favorite avatars)
    ripple: true,
    intro: 'eclipse', // 'eclipse' | 'off' (startup animation, see js/penumbra-intro.js)
    curtain: false, // Steam started with -silent: show the window once the theme is in (js/penumbra-intro.js)
  });

  // Mirrors skin.json Conditions: setWebCondition refuses anything else before touching Core_ChangeCondition or PLUGIN_LIST
  const WEB_ALLOWED = Object.freeze({
    'Trailer Autoplay (/app/)': new Set(['On', 'Cover only']),
    'Hero Background Blur (/app/)': new Set(['Sharp', 'Blurred']),
    'Community Hub Masonry': new Set(['Bento 4 columns', 'Steam grid']),
    'Community Chip Performance': new Set(['Balanced', 'Ultra Fast (no blur)']),
    'URL in Header (Store)': new Set(['On', 'On · Icons only', 'Hidden', 'On · Nav centered']),
  });

  const WEB_DEFAULTS = Object.freeze({
    'Trailer Autoplay (/app/)': 'On',
    'Hero Background Blur (/app/)': 'Sharp',
    'Community Hub Masonry': 'Bento 4 columns',
    'Community Chip Performance': 'Balanced',
    'URL in Header (Store)': 'On',
  });

  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return [192, 132, 252];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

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
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const hx = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
    return `#${hx(f(0))}${hx(f(8))}${hx(f(4))}`;
  }

  function relLum(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hexA, hexB) {
    const la = relLum(hexA);
    const lb = relLum(hexB);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function bestInk(bgHex, darkHex) {
    return contrastRatio(bgHex, '#ffffff') >= contrastRatio(bgHex, darkHex) ? '#ffffff' : darkHex;
  }

  // darkMin: ratio required when the text is dark (buttons shade their background 10% towards black)
  function ensureContrast(h, s, startL, darkHex, minRatio = 4.6, darkMin = minRatio) {
    let l = startL;
    let bg = hslToHex(h, s, l);
    let ink = bestInk(bg, darkHex);
    if (contrastRatio(bg, ink) >= (ink === '#ffffff' ? minRatio : darkMin)) return [bg, ink];
    const dir = ink === '#ffffff' ? -2 : 2;
    for (let i = 0; i < 24; i++) {
      l = Math.max(18, Math.min(88, l + dir));
      bg = hslToHex(h, s, l);
      ink = bestInk(bg, darkHex);
      if (contrastRatio(bg, ink) >= (ink === '#ffffff' ? minRatio : darkMin)) return [bg, ink];
    }
    return [bg, ink];
  }

  function derivePalette(hex) {
    const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.toLowerCase() : '#c084fc';
    const [h, s, l] = rgbToHsl(...hexToRgb(clean));
    const [accent, onAccent] = ensureContrast(h, Math.max(48, s), Math.max(62, Math.min(82, l)), hslToHex(h, Math.min(72, s), 13));
    const [play, playText] = ensureContrast(h, Math.max(54, s), Math.max(46, Math.min(64, l - 10)), hslToHex(h, Math.min(72, s), 11), 4.6, 5.7);
    const container = hslToHex(h, Math.min(62, Math.max(36, s * 0.72)), 23);
    const onContainer = hslToHex(h, Math.min(90, Math.max(50, s)), 93);
    return { name: t('custom'), accent, onAccent, container, onContainer, play, playText };
  }

  function sanitize(raw) {
    const out = { ...DEFAULTS };
    if (!raw || typeof raw !== 'object') return out;
    if (raw.palette === 'custom' || Object.prototype.hasOwnProperty.call(PRESETS, raw.palette)) out.palette = raw.palette;
    if (typeof raw.customHex === 'string' && /^#[0-9a-f]{6}$/i.test(raw.customHex)) out.customHex = raw.customHex.toLowerCase();
    if (raw.surface === 'obsidian' || raw.surface === 'oled' || raw.surface === 'twilight') out.surface = raw.surface;
    if (raw.veil === 'light' || raw.veil === 'balanced' || raw.veil === 'dark') out.veil = raw.veil;
    if (raw.ovDock === 'left' || raw.ovDock === 'right' || raw.ovDock === 'top') out.ovDock = raw.ovDock;
    out.header = raw.header === 'icons' ? 'icons' : 'normal';
    out.urlbar = raw.urlbar === 'off' ? 'off' : 'on';
    out.nav = raw.nav === 'center' ? 'center' : 'left';
    out.bar = raw.bar === 'left' ? 'left' : 'top';
    if (typeof raw.dynamic === 'boolean') out.dynamic = raw.dynamic;
    if (raw.list === 'left' || raw.list === 'right') out.list = raw.list;
    out.gameList = raw.gameList === 'compact' ? 'compact' : 'normal';
    if (raw.home === 'bento' || raw.home === 'steam') out.home = raw.home;
    if (raw.whatsnew === 'hide' || raw.whatsnew === 'show') out.whatsnew = raw.whatsnew;
    out.favoriteSize = raw.favoriteSize === 'compact' ? 'compact' : 'normal';
    out.favoriteGameIcon = raw.favoriteGameIcon === 'hide' ? 'hide' : 'show';
    if (typeof raw.ripple === 'boolean') out.ripple = raw.ripple;
    out.intro = raw.intro === 'off' ? 'off' : 'eclipse';
    out.curtain = raw.curtain === true;
    return out;
  }

  function readSettings() {
    try {
      const txt = localStorage.getItem(STORAGE_KEY);
      return txt ? sanitize(JSON.parse(txt)) : { ...DEFAULTS };
    } catch {
      return { ...DEFAULTS };
    }
  }

  function applyToDocument(targetDoc, cfg) {
    if (!targetDoc?.documentElement) return;
    const tRoot = targetDoc.documentElement;
    const s = sanitize(cfg);
    const pal = s.palette === 'custom' ? derivePalette(s.customHex) : (PRESETS[s.palette] || PRESETS.violet);
    const [pr, pg, pb] = hexToRgb(pal.play);
    const [ar, ag, ab] = hexToRgb(pal.accent);

    const isOverlayWindow =
      /^SP Overlay:/i.test(targetDoc.title || '') ||
      Boolean(targetDoc.body?.classList?.contains('_68Ebf3RFJvI-')) ||
      Boolean(targetDoc.body?.classList?.contains('OverlayPopupBody'));

    const setAttr = (name, val, defVal) => {
      if (val === defVal) tRoot.removeAttribute(name);
      else tRoot.setAttribute(name, val);
    };
    if (isOverlayWindow) {
      tRoot.classList.add('aura-ov');
      tRoot.removeAttribute('data-aura-surface');
      setAttr('data-aura-ov-surface', s.surface, 'obsidian');
      setAttr('data-aura-ov-veil', s.veil, 'balanced');
      setAttr('data-aura-ov-dock', s.ovDock, 'left');
    } else {
      tRoot.classList.remove('aura-ov');
      tRoot.removeAttribute('data-aura-ov-surface');
      tRoot.removeAttribute('data-aura-ov-veil');
      tRoot.removeAttribute('data-aura-ov-dock');
      setAttr('data-aura-surface', s.surface, 'obsidian');
    }
    setAttr('data-aura-header', s.header, 'normal');
    setAttr('data-aura-url', s.urlbar, 'on');
    setAttr('data-aura-nav', s.nav, 'left');
    setAttr('data-aura-bar', s.bar, 'top');
    setAttr('data-aura-list', s.list, 'left');
    setAttr('data-aura-gamelist', s.gameList, 'normal');
    setAttr('data-aura-home', s.home, 'bento');
    setAttr('data-aura-whatsnew', s.whatsnew, 'hide');
    setAttr('data-aura-favorites', s.favoriteSize, 'normal');
    setAttr('data-aura-favorite-game-icon', s.favoriteGameIcon, 'show');
    tRoot.classList.toggle('aura-no-ripple', !s.ripple);

    if (targetDoc === document) {
      if (typeof window.__AURA_ENGINE__?.setDynamic === 'function') {
        window.__AURA_ENGINE__.setDynamic(s.dynamic);
      } else {
        tRoot.classList.toggle('aura-no-dynamic', !s.dynamic);
        if (!s.dynamic) {
          tRoot.style.removeProperty('--aura-dynamic-accent');
          tRoot.style.removeProperty('--aura-dynamic-glow');
        }
      }
    }

    let styleEl = targetDoc.getElementById(STYLE_ID);
    // Always set (violet too): Millennium RootColors may hold a previously synced palette
    if (s.palette) {
      tRoot.setAttribute('data-aura-p', s.palette);
      if (!styleEl) {
        styleEl = targetDoc.createElement('style');
        styleEl.id = STYLE_ID;
        (targetDoc.head || tRoot).appendChild(styleEl);
      }
      styleEl.textContent =
        `html:root[data-aura-p]{` +
        `--aura-accent:${pal.accent};` +
        `--aura-on-accent:${pal.onAccent};` +
        `--aura-accent-container:${pal.container};` +
        `--aura-on-accent-container:${pal.onContainer};` +
        `--aura-play-bg:${pal.play};` +
        `--aura-play-text:${pal.playText};` +
        `--aura-play-glow:rgba(${pr},${pg},${pb},0.42);` +
        `--aura-dynamic-glow:rgba(${ar},${ag},${ab},0.28);` +
        `}`;
    } else {
      tRoot.removeAttribute('data-aura-p');
      if (styleEl) styleEl.textContent = '';
    }
  }

  const isMainWindow = root.classList.contains('MillenniumWindow_MainSteamWindow') || /^Steam$/.test(document.title || '');
  const isTransientPopup =
    /(?:Root Menu|Supernav|Notifications Menu|Account Menu|notificationtoasts_)/i.test(document.title || '') ||
    Boolean(document.body?.classList?.contains('ContextMenuPopupBody')) ||
    Boolean(document.body?.classList?.contains('DesktopToastContainer'));

  let current = readSettings();
  applyToDocument(document, current);

  // Context menus and toasts: apply the palette/surface and follow later changes, nothing else. Steam creates the menu
  // windows (notifications panel included) once at startup and only hides them, so they kept the startup colours.
  if (!isMainWindow && isTransientPopup) {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => applyToDocument(document, readSettings()), { once: true });
    }
    let timer = 0;
    const flush = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      applyToDocument(document, readSettings());
    };
    const onChange = (e) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      clearTimeout(timer); // one restyle per window after a colour drag, not one per step
      timer = setTimeout(flush, 150);
    };
    window.addEventListener('storage', onChange);
    document.addEventListener('visibilitychange', flush); // hidden windows run timers up to 1 s late
    window.__AURA_STUDIO_CLEANUP__ = () => {
      clearTimeout(timer);
      window.removeEventListener('storage', onChange);
      document.removeEventListener('visibilitychange', flush);
    };
    return;
  }

  const listeners = new Set();
  function notify() {
    for (const fn of listeners) {
      try { fn(current); } catch {}
    }
  }

  function save(next) {
    current = sanitize(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); } catch {}
    applyToDocument(document, current);
    notify();
    scheduleRootColorSync();
    scheduleStoreSync();
  }

  // The store is another origin: tell it which title-bar layout is active through the skin.json condition (applies on the next Steam start).
  const STORE_COND = 'URL in Header (Store)';
  let storeSyncTimer = 0;
  function scheduleStoreSync() {
    if (!isMainWindow) return;
    clearTimeout(storeSyncTimer);
    storeSyncTimer = setTimeout(async () => {
      try {
        const want = current.urlbar === 'off' || current.bar === 'left' ? 'Hidden' : current.nav === 'center' ? 'On · Nav centered' : current.header === 'icons' ? 'On · Icons only' : 'On';
        const st = await readWebState();
        if (st.available && st.isAuraActive && st.values[STORE_COND] !== want) await setWebCondition(STORE_COND, want);
      } catch {}
    }, 800);
  }

  // Store/Community pages are another origin (no access to this localStorage): push the palette into
  // Millennium RootColors, which Millennium injects into every webkit page as <style id="RootColors">.
  // Per theme folder: Millennium stores RootColors per theme, so one shared marker would skip the sync after a theme switch
  const ROOT_SYNC_KEY = `aura-rootcolors-synced-v3:${THEME_FOLDER}`;
  const ROOT_BASE_KEY = 'aura-rootcolors-obsidian-v2';
  const SURFACE_VARS = ['--aura-canvas', '--aura-surface', '--aura-surface-low', '--aura-surface-card', '--aura-surface-high', '--aura-surface-highest', '--aura-text-muted'];
  // Mirrors css/aura-prefs.css; missing keys fall back to the Obsidian baseline
  const SURFACE_ROOT = {
    oled: { '--aura-canvas': '#000000', '--aura-surface': '#000000', '--aura-surface-low': '#000000', '--aura-surface-card': '#060606', '--aura-surface-high': '#101010', '--aura-surface-highest': '#1a1a1a' },
    twilight: { '--aura-canvas': '#0b0d26', '--aura-surface': '#0e1131', '--aura-surface-low': '#151946', '--aura-surface-card': '#1b2054', '--aura-surface-high': '#242a66', '--aura-surface-highest': '#2e357a', '--aura-text-muted': '#a3abc6' },
  };
  // css/root-colors.css defaults
  const OBSIDIAN_DEFAULTS = { '--aura-canvas': '#20242d', '--aura-surface': '#20242d', '--aura-surface-low': '#262b36', '--aura-surface-card': '#2d3340', '--aura-surface-high': '#363e4d', '--aura-surface-highest': '#434c5e', '--aura-text-muted': '#adb6c8' };
  // Obsidian = whatever Millennium RootColors held before Aura Studio first wrote surfaces (user may have tuned them)
  function obsidianBaseline() {
    try { const b = JSON.parse(localStorage.getItem(ROOT_BASE_KEY) || 'null'); if (b && typeof b === 'object') return b; } catch {}
    const css = getPluginList()?.core?.RootColors;
    if (typeof css !== 'string') return null; // not loaded yet: skip, retry later (never clobber tuned colors)
    const b = {};
    for (const v of SURFACE_VARS) {
      const m = new RegExp('(?:^|[;{\\s])' + v + '\\s*:\\s*(#[0-9a-fA-F]{6})\\b').exec(css);
      if (!m) return null;
      b[v] = m[1].toLowerCase();
    }
    // Legacy dark Obsidian ramp (pre lighter-ramp): not a user tuning, use the current defaults
    if (b['--aura-canvas'] === '#0a0b0e' && b['--aura-surface-card'] === '#13161b') return OBSIDIAN_DEFAULTS;
    // Already holds a synced OLED/Twilight surface (marker lost): don't adopt it as Obsidian
    if (Object.values(SURFACE_ROOT).some((sr) => sr['--aura-canvas'] === b['--aura-canvas'] && sr['--aura-surface-card'] === b['--aura-surface-card'])) return OBSIDIAN_DEFAULTS;
    try { localStorage.setItem(ROOT_BASE_KEY, JSON.stringify(b)); } catch {}
    return b;
  }
  const ROOT_SYNC_MAP = [
    ['--aura-accent', 'accent'], ['--aura-on-accent', 'onAccent'],
    ['--aura-accent-container', 'container'], ['--aura-on-accent-container', 'onContainer'],
    ['--aura-play-bg', 'play'], ['--aura-play-text', 'playText'],
  ];
  let rootSyncTimer = 0;
  let rootSyncBusy = false;
  function scheduleRootColorSync(delay = 450) {
    if (!isMainWindow) return;
    clearTimeout(rootSyncTimer);
    rootSyncTimer = setTimeout(syncRootColors, delay);
  }
  async function syncRootColors() {
    if (!isMainWindow) return; // single writer; other windows reach it via the storage event
    if (rootSyncBusy) return scheduleRootColorSync();
    const pal = current.palette === 'custom' ? derivePalette(current.customHex) : (PRESETS[current.palette] || PRESETS.violet);
    const base = obsidianBaseline();
    const surf = SURFACE_ROOT[current.surface] || {};
    const pairs = ROOT_SYNC_MAP.map(([name, key]) => [name, String(pal[key] || '').toLowerCase()])
      .concat(SURFACE_VARS.map((v) => [v, String(surf[v] || base?.[v] || '').toLowerCase()]))
      .filter(([, hex]) => /^#[0-9a-f]{6}$/.test(hex));
    const sig = pairs.map((p) => p.join('=')).join(',');
    let prev = '';
    try { prev = localStorage.getItem(ROOT_SYNC_KEY) || ''; } catch {}
    if (prev === sig) return;
    const M = getMillennium();
    if (!M) return;
    rootSyncBusy = true;
    try {
      const resolved = await resolveActiveThemeNative(M, getPluginList());
      if (!resolved.ok || resolved.native !== THEME_FOLDER) return;
      const prevMap = Object.fromEntries(prev.split(',').map((p) => p.split('=')));
      for (let i = 0; i < pairs.length; i++) {
        const [color_name, new_color] = pairs[i];
        if (prevMap[color_name] === new_color) continue;
        const raw = await M.callServerMethod('core', 'Core_ChangeColor', { theme: THEME_FOLDER, color_name, new_color, color_type: 5 });
        if (raw == null) return;
        let res = raw;
        try { if (typeof raw === 'string') res = JSON.parse(raw); } catch {}
        if (res && res.success === false) return;
      }
      try { localStorage.setItem(ROOT_SYNC_KEY, sig); } catch {}
    } catch (err) {
      console.warn('[Aura Studio] RootColors sync', err);
    } finally {
      rootSyncBusy = false;
    }
  }

  function onStorage(e) {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    current = readSettings();
    applyToDocument(document, current);
    notify();
    scheduleRootColorSync();
    if (isMainWindow) scheduleStoreSync();
  }
  window.addEventListener('storage', onStorage);
  if (isMainWindow) { scheduleRootColorSync(2500); scheduleStoreSync(); }

  // ---------- Lazy Studio UI Loader (zero boot cost until first click) ----------
  let uiLoadPromise = null;
  function assetUrl(rel) {
    return SELF_SRC ? new URL(rel, SELF_SRC).href : '';
  }

  function ensureStudioUi() {
    if (typeof window.__AURA_STUDIO_UI__?.open === 'function') {
      return Promise.resolve(window.__AURA_STUDIO_UI__);
    }
    uiLoadPromise ??= new Promise((resolve, reject) => {
      const jsHref = assetUrl('aura-studio-ui.js');
      if (!jsHref) return reject(new Error('Aura Studio script URL unavailable'));
      const s = document.createElement('script');
      s.src = jsHref;
      s.async = false;
      s.addEventListener('load', () => resolve(window.__AURA_STUDIO_UI__), { once: true });
      s.addEventListener('error', () => {
        uiLoadPromise = null;
        reject(new Error('Failed to load aura-studio-ui.js'));
      }, { once: true });
      (document.head || root).appendChild(s);
    });
    return uiLoadPromise;
  }

  async function openStudio(doc, tab) {
    try {
      const ui = await ensureStudioUi();
      ui?.open?.(doc || document, tab);
    } catch (err) {
      console.warn('[Aura Studio]', err);
    }
  }

  // ---------- Public Millennium Web Conditions API (window.Millennium.callServerMethod) ----------
  function getMillennium() {
    try {
      if (typeof window.opener?.Millennium?.callServerMethod === 'function') return window.opener.Millennium;
    } catch {}
    try {
      if (typeof window.Millennium?.callServerMethod === 'function') return window.Millennium;
    } catch {}
    return null;
  }

  function getPluginList() {
    try { if (window.opener?.PLUGIN_LIST?.core) return window.opener.PLUGIN_LIST; } catch {}
    try { if (window.PLUGIN_LIST?.core) return window.PLUGIN_LIST; } catch {}
    return null;
  }

  async function resolveActiveThemeNative(M, plist) {
    const cached = plist?.core?.activeTheme?.native;
    if (typeof cached === 'string' && cached) return { ok: true, native: cached };
    const raw = await M.callServerMethod('core', 'Core_GetActiveTheme');
    if (raw == null) return { ok: false, native: '' };
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return { ok: true, native: parsed?.native || '' };
  }

  async function readWebState() {
    const M = getMillennium();
    const values = { ...WEB_DEFAULTS };
    if (!M) return { available: false, activeTheme: '', isAuraActive: false, values };
    try {
      const plist = getPluginList();
      const resolved = await resolveActiveThemeNative(M, plist);
      if (!resolved.ok) return { available: false, activeTheme: '', isAuraActive: false, values };
      const native = resolved.native;
      const isAuraActive = native === THEME_FOLDER;
      const saved = plist?.core?.conditionals?.[native];
      if (saved && typeof saved === 'object') {
        for (const key of Object.keys(WEB_DEFAULTS)) {
          if (typeof saved[key] === 'string' && saved[key]) values[key] = saved[key];
        }
      }
      return { available: true, activeTheme: native, isAuraActive, values };
    } catch {
      return { available: false, activeTheme: '', isAuraActive: false, values };
    }
  }

  async function setWebCondition(condition, newData) {
    if (typeof condition !== 'string' || typeof newData !== 'string' || !Object.prototype.hasOwnProperty.call(WEB_ALLOWED, condition) || !WEB_ALLOWED[condition].has(newData)) {
      return { ok: false, reason: t('disallowed') };
    }
    const M = getMillennium();
    if (!M) return { ok: false, reason: t('apiMissing') };
    try {
      const plist = getPluginList();
      const resolved = await resolveActiveThemeNative(M, plist);
      if (!resolved.ok) return { ok: false, reason: t('apiMissing') };
      const native = resolved.native;
      if (native !== THEME_FOLDER) return { ok: false, reason: t('notActive') };

      const rawRes = await M.callServerMethod('core', 'Core_ChangeCondition', {
        theme: native,
        condition,
        newData,
      });
      if (rawRes == null) return { ok: false, reason: t('apiMissing') };
      const res = typeof rawRes === 'string' ? JSON.parse(rawRes) : rawRes;
      if (res && res.success === false) return { ok: false, reason: res.message || t('saveError') };

      if (plist?.core) {
        if (plist.core.conditionals) {
          plist.core.conditionals[native] ||= {};
          plist.core.conditionals[native][condition] = newData;
        }
        plist.core.ConditionConfigHasChanged = true;
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: String(err?.message || err || t('error')) };
    }
  }

  // Store & Community options live in Millennium, not in this localStorage. STORE_COND is left out: scheduleStoreSync() derives it from the header settings.
  // Resolves to { ok, changed, reason }: changed = something was written, so Steam must restart.
  async function resetWebConditions() {
    const st = await readWebState();
    if (!st.available || !st.isAuraActive) return { ok: true, changed: false };
    let changed = false;
    for (const [condition, value] of Object.entries(WEB_DEFAULTS)) {
      if (condition === STORE_COND || st.values[condition] === value) continue;
      const res = await setWebCondition(condition, value);
      if (!res.ok) return { ok: false, changed, reason: res.reason };
      changed = true;
    }
    return { ok: true, changed };
  }

  window.__AURA_STUDIO__ = {
    LANG,
    PRESETS,
    DEFAULTS,
    WEB_DEFAULTS,
    THEME_FOLDER,
    assetUrl,
    derivePalette,
    applyToDocument,
    readWebState,
    setWebCondition,
    get: () => ({ ...current }),
    set: (key, val) => save({ ...current, [key]: val }),
    patch: (partial) => save({ ...current, ...partial }),
    reset: () => { save({ ...DEFAULTS }); return resetWebConditions(); },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    open: openStudio,
  };

  // ---------- Main Window Shortcut (Ctrl+Shift+A) & Millennium Triggers ----------
  const isSettingsHost = isMainWindow || root.classList.contains('MillenniumWindow_Settings');
  const isStudioPopup = /^Aura Studio$/i.test(document.title || '');

  function onKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      openStudio(document);
    }
  }

  let mo = null;
  let injectRaf = 0;

  const SLIDERS_ICON =
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/>` +
    `<line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/>` +
    `<line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/>` +
    `</svg>`;

  function makeTriggerButton(doc, label) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'aura-studio-trigger';
    btn.dataset.auraStudio = '1';
    btn.innerHTML = `${SLIDERS_ICON}<span>${label}</span>`;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openStudio(btn.ownerDocument);
    });
    return btn;
  }

  const fiberOf = (el) => {
    const k = Object.keys(el).find((x) => x.startsWith('__reactFiber$'));
    return k ? el[k] : null;
  };

  function isActiveTheme(el) {
    for (let f = fiberOf(el), d = 0; f && d < 8; f = f.return, d++) {
      const p = f.memoizedProps;
      if (p && typeof p === 'object' && p.theme && typeof p.theme === 'object' && 'activeTheme' in p)
        return Boolean(p.activeTheme && (p.theme.data?.name === p.activeTheme || p.theme.native === p.activeTheme));
    }
    return Boolean(el.querySelector('.MillenniumThemes_ThemeLabel svg'));
  }

  function injectTriggers() {
    injectRaf = 0;
    for (const item of document.querySelectorAll('.MillenniumThemes_ThemeItem')) {
      const on = isActiveTheme(item);
      if (on !== item.hasAttribute('data-aura-active')) item.toggleAttribute('data-aura-active', on);
    }
    const row = document.querySelector(`.MillenniumThemes_ThemeItem[data-theme-folder-name-on-disk="${CSS.escape(THEME_FOLDER)}"]`);
    if (row && !row.querySelector('[data-aura-studio]')) {
      const btn = makeTriggerButton(row.ownerDocument, t('customizeBtn'));
      const actions =
        row.querySelector('.DialogDropDown, .MillenniumButton, button.SettingsDialogButton')?.parentElement ||
        row.lastElementChild ||
        row;
      if (actions && actions !== row) actions.insertBefore(btn, actions.firstChild);
      else row.appendChild(btn);
    }

    const drawer = document.querySelector('.MillenniumDesktopSidebar_Content');
    if (drawer && !drawer.querySelector('[data-aura-studio]')) {
      const text = drawer.textContent || '';
      if (/Penumbra|Aura Expressive|Community Hub Masonry|Masonry Community/i.test(text)) {
        const banner = drawer.ownerDocument.createElement('div');
        banner.className = 'aura-studio-sidebar-banner';
        banner.dataset.auraStudio = 'banner';
        const btn = makeTriggerButton(drawer.ownerDocument, t('openStudioBtn'));
        const hint = drawer.ownerDocument.createElement('div');
        hint.className = 'aura-studio-sidebar-hint';
        hint.textContent = t('sidebarHint');
        banner.append(btn, hint);
        drawer.insertBefore(banner, drawer.firstChild);
      }
    }
  }

  function scheduleInject() {
    if (injectRaf) return;
    injectRaf = requestAnimationFrame(injectTriggers);
  }

  function startHost() {
    if (isStudioPopup || !isSettingsHost || !document.body) return;
    if (isMainWindow) document.addEventListener('keydown', onKeyDown);
    injectTriggers();
    mo = new MutationObserver((records) => {
      for (const r of records) {
        if (r.target instanceof Element && r.target.closest('.MillenniumDesktopSidebar_Content')) {
          scheduleInject();
          return;
        }
        if (!r.addedNodes.length) continue;
        for (const n of r.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (
            n.classList.contains('MillenniumSettings') ||
            n.classList.contains('MillenniumThemes_ThemeItem') ||
            n.classList.contains('MillenniumDesktopSidebar') ||
            n.classList.contains('MillenniumDesktopSidebar_Content') ||
            n.querySelector?.('.MillenniumThemes_ThemeItem, .MillenniumDesktopSidebar_Content')
          ) {
            scheduleInject();
            return;
          }
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) startHost();
  else document.addEventListener('DOMContentLoaded', () => {
    applyToDocument(document, current);
    startHost();
  }, { once: true });

  window.__AURA_STUDIO_CLEANUP__ = () => {
    clearTimeout(rootSyncTimer);
    clearTimeout(storeSyncTimer);
    if (injectRaf) cancelAnimationFrame(injectRaf);
    mo?.disconnect();
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('storage', onStorage);
    try { window.__AURA_STUDIO_UI__?.close?.(); } catch {}
    delete window.__AURA_STUDIO_UI__;
    document.querySelectorAll('[data-aura-studio]').forEach((el) => el.remove());
  };
})();
