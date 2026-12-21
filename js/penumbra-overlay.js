/* ==========================================================================
   PENUMBRA — Shift+Tab Overlay Command Deck telemetry (js/penumbra-overlay.js)
   Loaded ONLY on ^SP Overlay: via skin.json. Read-only: adds a .pb-ov-deck
   container (title, session / total / 2-week playtime, achievements, server &
   network) inside Steam's top bar. Steam's real React nodes are never moved,
   cloned or removed; layout is done in css/overlay.css (grid placement).

   - Zero polling while hidden: one 60s timer runs ONLY while the document is
     visible and is cleared on hidden / beforeunload (window.__PB_OV_CLEANUP__).
   - Only textContent / createElement (no innerHTML). No external URLs.
   - Millennium rewrites dotted URL / after / before / disabled / playerAvatar
     property access in theme JS: none of those are touched here.
   ========================================================================== */
(() => {
  'use strict';

  const FLAG = '__PB_OV_LOADED__';
  if (window[FLAG]) return;
  window[FLAG] = true;

  /* All Steam hashed classes live here (chunk~5ad53110ba). Any missing one
     degrades gracefully: the deck simply is not mounted. */
  const OV_SEL = {
    root: '._8ZdEUsSJfZk-',
    topBar: '._5WeQYVbKKuQ-',
    leftIsland: '.E7SNe9vaRLw-',
    centerSlot: '.uFoIjcHrZTU-',
    centerLogoOnly: '.HAU7bQn3Z9c-',
    rightIsland: '.fdFBCWalE5A-',
    clock: '.I0kTq1zQvcc-',
    date: '.mcf8X3mriMI-',
    session: '.Or3T-oV-fWY-',
    netStatus: '.o77-mSxwEk8-',
    dock: '.l0j46SFqDDI-',
    dockBar: '.ObVX0lPurkw-',
    returnGroup: '.ukusNg84-5c-',
    closeBtn: '.Fll5d6VIcjQ-',
    exitBtn: '.uWrnFHQrZ1I-',
  };

  const L10N = {
    it: {
      game: 'Gioco',
      session: 'Sessione attuale',
      since: 'dalle',
      total: 'Ore totali',
      weeks: '2s',
      ach: 'Obiettivi',
      net: 'Server e rete',
      online: 'Steam Online · Sessione locale',
      offline: 'Modalità Offline',
      min: 'min',
    },
    en: {
      game: 'Game',
      session: 'Current session',
      since: 'since',
      total: 'Total playtime',
      weeks: '2w',
      ach: 'Achievements',
      net: 'Server & network',
      online: 'Steam Online · Local session',
      offline: 'Offline mode',
      min: 'min',
    },
  };

  let W = window;
  try {
    W = window.opener || window;
  } catch (e) {
    W = window;
  }

  const lang = (() => {
    let l = '';
    try {
      l = document.documentElement.lang || navigator.language || 'en';
    } catch (e) {
      l = 'en';
    }
    return /^it/i.test(l) ? 'it' : 'en';
  })();
  const T = L10N[lang];
  const locale = lang === 'it' ? 'it-IT' : 'en-US';

  const q = (sel, root) => {
    if (!sel) return null;
    try {
      return (root || document).querySelector(sel);
    } catch (e) {
      return null;
    }
  };

  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  };

  const setText = (node, text) => {
    if (node && node.textContent !== text) node.textContent = text;
  };

  const nowSec = () => Math.floor(Date.now() / 1000);
  const bootSec = nowSec();
  let baseForever = null;

  /* ---------- Data resolution (read-only, all guarded) ---------- */
  function resolveOverlayWindow() {
    let found = null;
    try {
      const list = (W.SteamUIStore && W.SteamUIStore.WindowStore && W.SteamUIStore.WindowStore.SteamUIWindows) || [];
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        let isOv = false;
        try {
          isOv = typeof w.IsDesktopOverlayWindow === 'function' && w.IsDesktopOverlayWindow();
        } catch (e) {
          isOv = false;
        }
        if (!isOv) continue;
        let mine = false;
        try {
          mine = w.BrowserWindow === window || (w.BrowserWindow && w.BrowserWindow.document === document);
        } catch (e) {
          mine = false;
        }
        if (mine) return w;
        if (!found) found = w;
      }
    } catch (e) {
      /* ignore */
    }
    return found;
  }

  function appIdFromLogo() {
    const img = q(OV_SEL.centerSlot + ' img');
    const src = img ? img.getAttribute('src') || '' : '';
    const m = /(\d+)(?:_logo|\/logo)/.exec(src);
    return m ? parseInt(m[1], 10) : 0;
  }

  function resolveGame() {
    const out = { appid: 0, ov: null, overview: null, sessionStart: 0, forever: 0, twoWeeks: 0, name: '' };
    const win = resolveOverlayWindow();
    try {
      if (win) {
        const params = win.params || {};
        out.ov = win.DesktopOverlay || null;
        out.appid = (out.ov && out.ov.appid) || params.appid || (params.browserInfo && params.browserInfo.m_unAppID) || 0;
      }
    } catch (e) {
      /* ignore */
    }
    if (!out.appid) {
      try {
        const pops = (W.g_PopupManager && W.g_PopupManager.GetPopups && W.g_PopupManager.GetPopups()) || [];
        for (let i = 0; i < pops.length; i++) {
          const p = pops[i];
          if (p && (p.window === window || p.m_popup === window)) {
            const id = p.m_params && p.m_params.browserInfo && p.m_params.browserInfo.m_unAppID;
            if (id) {
              out.appid = id;
              break;
            }
          }
        }
      } catch (e) {
        /* ignore */
      }
    }
    if (!out.appid) out.appid = appIdFromLogo();
    if (!out.appid) {
      try {
        const apps = (W.appStore && W.appStore.allApps) || [];
        for (let i = 0; i < apps.length; i++) {
          const a = apps[i];
          if (a && typeof a.BIsRunning === 'function' && a.BIsRunning()) {
            out.appid = a.appid;
            break;
          }
        }
      } catch (e) {
        /* ignore */
      }
    }
    try {
      if (out.appid && W.appStore && W.appStore.GetAppOverviewByAppID) out.overview = W.appStore.GetAppOverviewByAppID(out.appid);
    } catch (e) {
      out.overview = null;
    }
    const ovw = out.overview;
    try {
      out.name = (ovw && ovw.display_name) || '';
      out.forever = (ovw && ovw.minutes_playtime_forever) || (out.ov && out.ov.playtime_forever) || 0;
      out.twoWeeks = (ovw && ovw.minutes_playtime_last_two_weeks) || (out.ov && out.ov.playtime_last_two_weeks) || 0;
      const start = out.ov && out.ov.time_session_start;
      out.sessionStart = start && start > 1e9 ? start : 0;
    } catch (e) {
      /* ignore */
    }
    if (!out.sessionStart) out.sessionStart = bootSec;
    return out;
  }

  function readAchievements(appid) {
    if (!appid) return null;
    try {
      const c = W.appAchievementProgressCache;
      if (!c) return null;
      if (typeof c.BGameHasAchievements === 'function' && !c.BGameHasAchievements(appid)) return null;
      const entry = c.m_achievementProgress && c.m_achievementProgress.mapCache && c.m_achievementProgress.mapCache.get(appid);
      let pct = 0;
      if (typeof c.GetAchievementProgress === 'function') pct = Math.round(c.GetAchievementProgress(appid) || 0);
      if (entry && entry.total > 0) {
        const unlocked = entry.unlocked || 0;
        return { unlocked, total: entry.total, pct: Math.round(entry.percentage != null ? entry.percentage : (unlocked / entry.total) * 100) };
      }
      if (entry && entry.total === 0) return null;
      return pct > 0 ? { unlocked: -1, total: 0, pct } : null;
    } catch (e) {
      return null;
    }
  }

  function dottedIp(n) {
    if (!n || typeof n !== 'number' || n <= 0) return '';
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  }

  function readPersona() {
    const out = { offline: false, presence: '', ip: '' };
    try {
      const self = W.friendStore && W.friendStore.self;
      const p = self && self.persona;
      if (!p) {
        out.offline = typeof navigator.onLine === 'boolean' ? !navigator.onLine : false;
        return out;
      }
      if (typeof p.BIsOfflineMode === 'function' && p.BIsOfflineMode()) out.offline = true;
      out.presence = String(p.rich_presence_string || p.m_strGameExtraInfo || '').trim();
      out.ip = dottedIp(p.m_unGameServerIP);
    } catch (e) {
      /* ignore */
    }
    return out;
  }

  /* ---------- Formatting ---------- */
  const fmtMinutes = (m) => {
    m = Math.max(0, Math.floor(m));
    if (m < 60) return m + ' ' + T.min;
    const h = Math.floor(m / 60);
    return h + ' h ' + String(m % 60).padStart(2, '0') + ' ' + T.min;
  };

  const fmtHours = (m) => {
    m = Math.max(0, Math.round(m));
    if (m < 60) return m + ' ' + T.min;
    return (m / 60).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' h';
  };

  const fmtClock = (sec) => {
    try {
      return new Date(sec * 1000).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  /* ---------- Deck DOM ---------- */
  let deck = null;
  let refs = null;
  let mo = null;
  let bootMoTimer = 0;
  let timer = 0;
  let raf = 0;
  let lastEnterMs = 0;

  function stat(extraCls) {
    const card = make('div', 'pb-ov-stat ' + extraCls);
    const k = make('span', 'pb-ov-k');
    const v = make('span', 'pb-ov-v');
    const s = make('span', 'pb-ov-s');
    card.appendChild(k);
    card.appendChild(v);
    card.appendChild(s);
    return { card, k, v, s };
  }

  function findTopBar() {
    const direct = q(OV_SEL.topBar, q(OV_SEL.root) || document);
    if (direct) return direct;
    const island = q(OV_SEL.leftIsland) || q(OV_SEL.rightIsland);
    return island ? island.parentElement : null;
  }

  function buildDeck(topBar) {
    deck = make('div', 'pb-ov-deck');

    const title = make('div', 'pb-ov-title');

    const stats = make('div', 'pb-ov-stats');
    const sess = stat('pb-ov-stat-session');
    const tot = stat('pb-ov-stat-total');
    sess.k.textContent = T.session;
    tot.k.textContent = T.total;
    stats.appendChild(sess.card);
    stats.appendChild(tot.card);

    const ach = make('div', 'pb-ov-ach');
    const achHead = make('div', 'pb-ov-ach-head');
    const achK = make('span', 'pb-ov-k', T.ach);
    const achV = make('span', 'pb-ov-ach-v');
    const bar = make('div', 'pb-ov-bar');
    const fill = make('i', 'pb-ov-bar-fill');
    achHead.appendChild(achK);
    achHead.appendChild(achV);
    bar.appendChild(fill);
    ach.appendChild(achHead);
    ach.appendChild(bar);
    ach.hidden = true;

    const net = make('div', 'pb-ov-net');
    const netHead = make('div', 'pb-ov-net-head');
    const netK = make('span', 'pb-ov-k', T.net);
    const netChip = make('span', 'pb-ov-net-fallback');
    const netLine = make('div', 'pb-ov-net-line');
    netHead.appendChild(netK);
    net.appendChild(netHead);
    net.appendChild(netChip);
    net.appendChild(netLine);

    deck.appendChild(title);
    deck.appendChild(stats);
    deck.appendChild(ach);
    deck.appendChild(net);
    topBar.appendChild(deck);

    refs = { title, sess, tot, ach, achV, fill, net, netChip, netLine };
    document.documentElement.classList.add('pb-ov-on');
  }

  function proxyReturnClick() {
    const group = q(OV_SEL.returnGroup);
    if (!group || group.getAttribute('data-pb-proxy') === '1') return;
    group.setAttribute('data-pb-proxy', '1');
    group.addEventListener('click', (e) => {
      const t = e.target;
      if (t && t.closest && t.closest(OV_SEL.closeBtn)) return;
      const btn = q(OV_SEL.closeBtn, group);
      if (btn) btn.click();
    });
  }

  function stopBootMo() {
    if (bootMoTimer) {
      window.clearTimeout(bootMoTimer);
      bootMoTimer = 0;
    }
    if (mo) {
      mo.disconnect();
      mo = null;
    }
  }

  function ensure() {
    if (deck && deck.isConnected) {
      stopBootMo();
      return true;
    }
    deck = null;
    refs = null;
    const topBar = findTopBar();
    if (!topBar) return false;
    const stale = q('.pb-ov-deck', topBar);
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    buildDeck(topBar);
    proxyReturnClick();
    stopBootMo();
    return true;
  }

  /* ---------- Render ---------- */
  function render() {
    if (!ensure() || !refs) return;
    const g = resolveGame();
    const sessMin = Math.max(0, Math.floor((nowSec() - g.sessionStart) / 60));

    setText(refs.title, g.name || T.game);
    refs.title.hidden = !g.name;

    setText(refs.sess.v, fmtMinutes(sessMin));
    setText(refs.sess.s, T.since + ' ' + fmtClock(g.sessionStart));

    /* Steam flushes playtime when the game exits: if the stored total never moved
       during this session, add the running session minutes on top. */
    if (baseForever === null && g.overview) baseForever = g.forever;
    const flushed = baseForever === null || g.forever !== baseForever;
    const add = flushed ? 0 : sessMin;
    setText(refs.tot.v, fmtHours(g.forever + add));
    setText(refs.tot.s, '+' + fmtHours(g.twoWeeks + add) + ' (' + T.weeks + ')');

    const a = readAchievements(g.appid);
    if (a) {
      refs.ach.hidden = false;
      setText(refs.achV, a.unlocked >= 0 ? a.unlocked + ' / ' + a.total + ' · ' + a.pct + '%' : a.pct + '%');
      refs.fill.style.width = Math.max(0, Math.min(100, a.pct)) + '%';
    } else {
      refs.ach.hidden = true;
    }

    const sdr = q(OV_SEL.netStatus);
    const hasSdr = !!sdr && sdr.textContent.trim().length > 0;
    const p = readPersona();
    const line = [p.presence, p.ip].filter(Boolean).join(' · ');
    setText(refs.netLine, line);
    refs.netLine.hidden = !line;
    refs.net.setAttribute('data-sdr', hasSdr ? '1' : '0');
    if (hasSdr) {
      refs.netChip.hidden = true;
      refs.net.setAttribute('data-mode', line ? 'presence' : 'none');
    } else {
      refs.netChip.hidden = false;
      refs.net.setAttribute('data-mode', 'fallback');
      refs.netChip.setAttribute('data-state', p.offline ? 'off' : 'on');
      setText(refs.netChip, (p.offline ? '○ ' : '● ') + (p.offline ? T.offline : T.online));
    }
  }

  /* ---------- Lifecycle: no work while hidden ---------- */
  const isVisible = () => document.visibilityState === 'visible';

  function stopTimer() {
    if (timer) {
      window.clearInterval(timer);
      timer = 0;
    }
  }

  function startTimer() {
    if (timer || !isVisible()) return;
    timer = window.setInterval(() => {
      if (!isVisible()) {
        stopTimer();
        return;
      }
      render();
    }, 60000);
  }

  function onVisibility() {
    if (isVisible()) {
      render();
      startTimer();
    } else {
      stopTimer();
    }
  }

  function onFocus() {
    if (isVisible()) {
      render();
      startTimer();
    }
  }

  function onEnter() {
    if (!isVisible()) return;
    const now = Date.now();
    if (now - lastEnterMs < 2000) return;
    lastEnterMs = now;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      if (isVisible()) {
        render();
        startTimer();
      }
    });
  }

  function cleanup() {
    stopTimer();
    stopBootMo();
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
    document.removeEventListener('visibilitychange', onVisibility);
    document.documentElement.removeEventListener('pointerenter', onEnter);
    window.removeEventListener('focus', onFocus);
    window.removeEventListener('beforeunload', cleanup);
  }

  window.__PB_OV_CLEANUP__ = cleanup;
  window.__PB_OV_REFRESH__ = render;

  document.addEventListener('visibilitychange', onVisibility);
  document.documentElement.addEventListener('pointerenter', onEnter, { passive: true });
  window.addEventListener('focus', onFocus);
  window.addEventListener('beforeunload', cleanup);

  /* Bounded boot observer: disconnects as soon as deck mounts or after 15s fail-safe. */
  const scheduleEnsure = () => {
    if (raf || (deck && deck.isConnected)) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      if (isVisible()) {
        render();
        startTimer();
      }
    });
  };

  const boot = () => {
    if (isVisible()) {
      render();
      startTimer();
    }
    if (!(deck && deck.isConnected) && document.body && typeof MutationObserver === 'function') {
      mo = new MutationObserver(scheduleEnsure);
      mo.observe(document.body, { childList: true, subtree: true });
      bootMoTimer = window.setTimeout(stopBootMo, 15000);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
