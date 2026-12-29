/* Penumbra — library game page. Own code on Steam's stock game page DOM: identity header, pill nav with
   stats and scroll-spy, HowLongToBeat and Panoramica cards, masonry of Steam's own sections.
   Data: Steam's stores (window.opener) + store.steampowered.com/api/appdetails. Steam's hashed classes: SEL. */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (/GamepadUIPopupWindowBody|_1UJDmU3N-pkv7oTJ_Zf9nK|_68Ebf3RFJvI-|OverlayPopupBody/i.test(document.body?.className || '')) return;

  try { window.__PENUMBRA_LIB_CLEANUP__?.(); } catch {}
  root.dataset.pbJs = '1';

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
  const IS_IT = LANG === 'it';
  const LOCALE = IS_IT ? 'it-IT' : 'en-US';
  const API_LANG = IS_IT ? 'italian' : 'english';
  const I18N = Object.freeze({
    en: Object.freeze({
      lblEdit: 'Edit',
      lblAll: 'All',
      lblSubs: 'Subscriptions',
      lblWorkshop: 'Workshop',
      reviews: ['', 'Overwhelmingly Negative', 'Very Negative', 'Negative', 'Mostly Negative', 'Mixed', 'Mostly Positive', 'Positive', 'Very Positive', 'Overwhelmingly Positive'],
      deck: ['', 'Unsupported', 'Playable', 'Verified'],
      navAch: 'Achievements',
      navNews: 'News',
      navShots: 'Screenshots',
      navAct: 'Activity',
      navFriends: 'Friends',
      navDlc: 'DLC',
      navStore: 'Store',
      navStoreTitle: 'Open Store page',
      navMoreLinks: 'More game links',
      tierL: 'Legendary',
      tierE: 'Epic',
      tierR: 'Rare',
      tierN: 'Uncommon',
      tierC: 'Common',
      evBroadcast: 'Broadcast',
      evRelease: 'Release',
      evEvent: 'Event',
      evUpdate: 'Update',
      evNews: 'News',
      hltbMain: 'Main Story',
      hltbPlus: 'Main + Extra',
      hltb100: '100%',
      installed: 'Installed',
      inLibrary: 'In your library',
      gameFallback: 'Game',
      minPlayed: 'Minutes played',
      hoursPlayed: 'Hours played',
      completion: 'Completion',
      positiveReviews: 'Positive reviews',
      activePlayers: 'Active players',
      overview: 'Overview',
      hiddenAch: 'Hidden achievement',
      showMyAch: 'Show my achievements',
      completed: 'Completed',
      inProgress: 'In progress',
      notStarted: 'Not started',
      unlockedOf: (g, tot) => `${g} of ${tot} achievements unlocked`,
      allUnlocked: 'all unlocked',
      remaining: (n) => `${n} remaining`,
      rarestSoFar: (name, p) => ` · rarest so far: ${name}, ${p}% of players`,
      recentUnlocks: 'Recent unlocks',
      ofPlayers: (p) => `${p}% of players`,
      showLess: 'Show less',
      showAll: (n) => `Show all (${n})`,
      latest: 'Latest',
      prev: 'Previous',
      next: 'Next',
      copyLabel: 'Copy',
      switchLabel: 'Switch',
      playedToday: 'Played today',
      yourActivity: 'Your activity',
      minPlayedUnit: 'minutes played',
      totalHoursUnit: 'total hours',
      lastPlayed: 'Last played',
      library: 'Library',
      ready: 'Ready',
      installedOnPc: 'Installed on this PC',
      notInstalled: 'Not installed',
      inLibrarySince: 'In library since',
      details: 'Details',
      developer: 'Developer',
      publisher: 'Publisher',
      genre: 'Genre',
      releaseDate: 'Release date',
      reviewsLabel: 'Reviews',
    }),
    it: Object.freeze({
      lblEdit: 'Modifica',
      lblAll: 'Tutte',
      lblSubs: 'Sottoscrizioni',
      lblWorkshop: 'Workshop',
      reviews: ['', 'Estremamente negativa', 'Molto negativa', 'Negativa', 'Perlopiù negativa', 'Nella media', 'Perlopiù positiva', 'Positiva', 'Molto positiva', 'Estremamente positiva'],
      deck: ['', 'Non supportato', 'Giocabile', 'Verificato'],
      navAch: 'Achievement',
      navNews: 'Notizie',
      navShots: 'Screenshot',
      navAct: 'Attività',
      navFriends: 'Amici',
      navDlc: 'DLC',
      navStore: 'Negozio',
      navStoreTitle: 'Apri pagina del Negozio',
      navMoreLinks: 'Altri collegamenti del gioco',
      tierL: 'Leggendario',
      tierE: 'Epico',
      tierR: 'Raro',
      tierN: 'Non comune',
      tierC: 'Comune',
      evBroadcast: 'Trasmissione',
      evRelease: 'Uscita',
      evEvent: 'Evento',
      evUpdate: 'Aggiornamento',
      evNews: 'Notizie',
      hltbMain: 'Storia principale',
      hltbPlus: 'Storia + Extra',
      hltb100: '100%',
      installed: 'Installato',
      inLibrary: 'Nella tua libreria',
      gameFallback: 'Gioco',
      minPlayed: 'Minuti di gioco',
      hoursPlayed: 'Ore di gioco',
      completion: 'Completamento',
      positiveReviews: 'Recensioni positive',
      activePlayers: 'Giocatori attivi',
      overview: 'Panoramica',
      hiddenAch: 'Achievement nascosto',
      showMyAch: 'Mostra i miei achievement',
      completed: 'Completato',
      inProgress: 'In corso',
      notStarted: 'Da iniziare',
      unlockedOf: (g, tot) => `${g} di ${tot} obiettivi sbloccati`,
      allUnlocked: 'tutti sbloccati',
      remaining: (n) => `ne mancano ${n}`,
      rarestSoFar: (name, p) => ` · il più raro finora: ${name}, ${p}% dei giocatori`,
      recentUnlocks: 'Sblocchi recenti',
      ofPlayers: (p) => `${p}% dei giocatori`,
      showLess: 'Mostra meno',
      showAll: (n) => `Mostra tutti (${n})`,
      latest: 'Più recenti',
      prev: 'Precedenti',
      next: 'Successive',
      copyLabel: 'Copia',
      switchLabel: 'Cambia',
      playedToday: 'Giocato oggi',
      yourActivity: 'La tua attività',
      minPlayedUnit: 'minuti giocati',
      totalHoursUnit: 'ore totali',
      lastPlayed: 'Ultimo avvio',
      library: 'Libreria',
      ready: 'Pronto',
      installedOnPc: 'Installato su questo PC',
      notInstalled: 'Non installato',
      inLibrarySince: 'In libreria dal',
      details: 'Dettagli',
      developer: 'Sviluppatore',
      publisher: 'Editore',
      genre: 'Genere',
      releaseDate: 'Data di rilascio',
      reviewsLabel: 'Recensioni',
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;
  root.style.setProperty('--pb-lbl-edit', JSON.stringify(t('lblEdit')));
  root.style.setProperty('--pb-lbl-all', JSON.stringify(t('lblAll')));
  root.style.setProperty('--pb-lbl-subs', JSON.stringify(t('lblSubs')));
  root.style.setProperty('--pb-lbl-workshop', JSON.stringify(t('lblWorkshop')));

  // Central selector map for Library Game Page (Steam build 2026-12-16).
  // Update ONLY here after a Steam class rehash; run window.__PENUMBRA_LIB_SELFCHECK__() or tools/selector-check.mjs to triage.
  const SEL = Object.freeze({
    // Shell & routing
    host: '._5vCM-W9orgY-',
    main: '.Ts7QPz3pNsA-',
    scroller: '.xOfwJtO8ewM-',
    page: '.e7kJUePEtDg-',
    // Hero
    heroCap: '.tBc3IiNaaho- .i9KcRmbfbvg-',
    heroImg: '.tBc3IiNaaho- img',
    // Steam's "VR required" / "Controller required" tag, over the hero image
    heroReq: '.DV5pu4qeJ1o- .ofxuggQxNBw-',
    // Play bar & sticky header
    bar: '.Aq5NYlWgszU-.xs-pwV5Sklo-',
    barCard: '.gQL2XzFZqMo-',
    playBtn: '.KdVXoRuMVqo-',
    copyRow: '.NSmu54j2n44-._9qK8flCJvd4-',
    copyLink: 'a.V2DqfA7PCew-',
    stickyBar: '.Aq5NYlWgszU-._6Skb7ujdQCY-',
    stickyOnClass: 'Jxod30MWUFY-',
    // Page sections & columns
    tabs: '.dK5e9X-GnA8-',
    content: '.HXrEg6CEJKI-',
    left: '._55I3oyLe33U-',
    right: '.LcjeGTqjtIs-',
    section: '.r-tPXWVPjIQ-',
    sectionPanel: '.pPDrGEY0Zu4-',
    sectionTitle: 'h2 .JGvla4ojsWc-',
    featured: '.DZe7GzEXXpM-',
    // Notices above the sections: one shared wrapper, one child each
    spots: '.kfyQ13Ys17s-',
    spotReview: '.uSPWpZWGB-M-',
    spotSummary: '.bahuH5nU7yw-',
    spotNotice: '.TDiW6NuDzJQ-',
    // Play-bar stats
    stat: '.pcJlQbCSw0s-',
    statLabel: '.uTs6uvkNsJc-',
    statValue: '._2a1N51LfkC0-',
    // Activity feed
    actFeed: '.riCKCQMfuLI-',
    actGroup: '.BGEtRLmyj4E-',
    actItem: '.gD19oc1L2Rg-',
    actNewsWrap: '.ZuNCnLlCLBQ-, .AD0M8ncMUIw-',
    actNewsActor: '._6-wHo76az40-, ._6vLkF4KcrXg-',
    actNewsTitle: '.A7rEq-tpG-s-',
    actItemTitle: '.mq1PO1PVTQs-',
    actItemActor: 'span[class*="HPTSN"], .HPTSN1L5dx0-',
    actClickTarget: '[role="button"], .jxUdB556VLE-',
    // Community content (prefers stable [role="grid"], falls back to hashed class)
    commGrid: '[role="grid"], .rY0fjC1fzYs-',
    commRow: '.S-dhVmiJMOA-',
    commCard: '.gBdJVA30Ado-',
    // Screenshots & section action buttons
    shotsTrack: '._0aqDBuJsqt4-',
    wsActions: '.pU8HUlKWkIs-',
    tipButtons: '.rOo0-VcCmwE- > button, .pU8HUlKWkIs- button, .qsj2LB8fnYo- > button',
  });
  const SEL_REQUIRED = new Set(['host', 'main', 'scroller', 'page', 'bar', 'barCard', 'playBtn', 'content', 'left', 'right', 'section', 'sectionPanel', 'sectionTitle']);
  window.__PENUMBRA_LIB_SEL__ = SEL;
  window.__PENUMBRA_LIB_SELFCHECK__ = () => {
    const scope = (watchedHost && watchedHost.isConnected) ? watchedHost : document;
    const onGame = Boolean(activeAppId || routeAppId());
    const results = {};
    const missingRequired = [];
    for (const [key, sel] of Object.entries(SEL)) {
      if (key === 'stickyOnClass') {
        results[key] = { sel: `.${sel}`, count: document.querySelectorAll(`.${sel}`).length, required: false, ok: true };
        continue;
      }
      const rootEl = (key === 'host' || key === 'main' || key === 'scroller' || key === 'page') ? document : scope;
      const count = rootEl.querySelectorAll(sel).length;
      const required = onGame && SEL_REQUIRED.has(key);
      results[key] = { sel, count, required, ok: count > 0 || !required };
      if (required && count === 0) missingRequired.push(key);
    }
    return { surface: 'library-game-page', onGame, appid: activeAppId || routeAppId(), ok: missingRequired.length === 0, missingRequired, results };
  };
  const GAME_ROUTE_RE = /^\/library\/app\/(\d+)/;
  const DIGITS_RE = /^\d+$/;
  const SAFE_FILE_RE = /^[a-zA-Z0-9._-]+$/;
  const W = (() => { try { return window.opener?.appStore ? window.opener : window; } catch { return window; } })();

  const ICON = {
    gift: '<svg viewBox="0 0 24 24"><path d="M4 12v9h16v-9M2 7h20v5H2zM12 7v14M12 7H7.5a2.5 2.5 0 1 1 2.5-2.5zM12 7h4.5A2.5 2.5 0 1 0 14 4.5z"/></svg>',
    disk: '<svg viewBox="0 0 24 24"><path d="M5.5 5h13L22 13v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5zM2 13h20M6 16.5h.01M10 16.5h.01"/></svg>',
    over: '<svg viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h12"/></svg>',
    ach: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v3M8 21h8M10 17h4v4h-4z"/></svg>',
    friends: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    dlc: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    act: '<svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    cards: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="12" height="16" rx="2"/><path d="M8 21h10a2 2 0 0 0 2-2V7"/></svg>',
    shots: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/></svg>',
    news: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  };
  const REVIEWS_LOC = t('reviews');
  const DECK_LOC = t('deck');
  // Language-independent React fiber memoizedProps.name mapping -> [key, col, order]
  const SECTION_BY_FIBER = Object.freeze({
    achievements: ['achsteam', 1, 10],
    screenshots: ['shots', 1, 30],
    activity: ['act', 1, 40],
    activityrollup: ['featured', 1, 20],
    community: ['community', 1, 60],
    friends: ['friends', 2, 30],
    dlc: ['dlc', 2, 40],
    cards: ['cards', 2, 50],
    notes: ['notes', 2, 60],
  });
  // Fallback title regexes (IT/EN) if React fiber name is unavailable
  const SECTIONS = [
    ['achsteam', /achievement|obiettiv/i, 1, 10],
    ['shots', /registrazion|screenshot/i, 1, 30],
    ['act', /attivit|activity/i, 1, 40],
    ['community', /contenuti della comunit|community content/i, 1, 60],
    ['friends', /amici|friends/i, 2, 30],
    ['dlc', /^dlc/i, 2, 40],
    ['cards', /carte collez|trading card/i, 2, 50],
    ['notes', /^note|notes/i, 2, 60],
  ];
  const NAV = [
    ['ach', t('navAch'), ICON.ach, 1, 10],
    ['news', t('navNews'), ICON.news, 1, 20],
    ['shots', t('navShots'), ICON.shots, 1, 30],
    ['act', t('navAct'), ICON.act, 1, 40],
    ['friends', t('navFriends'), ICON.friends, 2, 30],
    ['dlc', t('navDlc'), ICON.dlc, 2, 40],
  ];
  const TIERS = [[5, 'L', t('tierL')], [12, 'E', t('tierE')], [30, 'R', t('tierR')], [60, 'N', t('tierN')], [101, 'C', t('tierC')]];
  const tierOf = (p) => TIERS.find(([max]) => p <= max) || TIERS[4];
  const pct1 = (p) => (Math.round(Number(p || 0) * 10) / 10).toLocaleString(LOCALE);
  const EVENT_KIND = { 9: t('evBroadcast'), 10: t('evRelease'), 11: t('evEvent'), 12: t('evUpdate'), 13: t('evUpdate'), 14: t('evUpdate'), 15: t('evRelease'), 16: t('evUpdate'), 20: t('evBroadcast'), 22: t('evEvent'), 28: t('evNews') };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const txt = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const validId = (v) => { const s = String(v ?? ''); return DIGITS_RE.test(s) ? s : ''; };
  function safeImgUrl(u) {
    if (typeof u !== 'string' || !u) return '';
    try {
      const p = new URL(u);
      if (p.protocol === 'https:' || (p.protocol === 'http:' && p.hostname === 'steamloopback.host')) return p.href;
    } catch {}
    return '';
  }

  // LRU cache (cap 50) with optional sessionStorage persistence and eviction
  const CACHE_CAP = 50;
  function makeLRU(cap = CACHE_CAP, ssPrefix = '') {
    const map = new Map();
    const idxKey = ssPrefix ? `${ssPrefix}__idx` : '';
    const readIdx = () => {
      if (!idxKey) return [];
      try { const a = JSON.parse(sessionStorage.getItem(idxKey) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; }
    };
    const writeSS = (k, val) => {
      if (!ssPrefix) return;
      const fullKey = `${ssPrefix}${k}`;
      const raw = JSON.stringify(val);
      const saveIdx = (arr) => { try { sessionStorage.setItem(idxKey, JSON.stringify(arr)); } catch {} };
      let idx = readIdx().filter((x) => x !== k);
      idx.push(k);
      while (idx.length > cap) {
        const old = idx.shift();
        try { sessionStorage.removeItem(`${ssPrefix}${old}`); } catch {}
      }
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          sessionStorage.setItem(fullKey, raw);
          saveIdx(idx);
          return;
        } catch {
          // QuotaExceededError: evict oldest keys with this prefix
          const drop = Math.max(5, Math.ceil(idx.length / 3));
          for (let i = 0; i < drop && idx.length > 1; i++) {
            const old = idx.shift();
            try { sessionStorage.removeItem(`${ssPrefix}${old}`); } catch {}
          }
        }
      }
    };
    return {
      get size() { return map.size; },
      has(k) { return map.has(k); },
      get(k) {
        if (!map.has(k)) return undefined;
        const v = map.get(k);
        map.delete(k);
        map.set(k, v);
        return v;
      },
      set(k, v, persist = false) {
        if (map.has(k)) map.delete(k);
        map.set(k, v);
        while (map.size > cap) {
          const oldest = map.keys().next().value;
          map.delete(oldest);
        }
        if (persist && v != null) writeSS(k, v);
      },
      delete(k, stored = false) {
        map.delete(k);
        if (stored && ssPrefix) try { sessionStorage.removeItem(`${ssPrefix}${k}`); } catch {}
      },
      loadSS(k) {
        if (!ssPrefix) return null;
        try { return JSON.parse(sessionStorage.getItem(`${ssPrefix}${k}`) || 'null'); } catch { return null; }
      },
    };
  }

  // Persisted card heights per appid (ach, news) so Screenshots don't jump when late data arrives
  const HEIGHT_CAP = 200;
  const HEIGHT_KEY = 'pb-heights';
  const heightMap = new Map();
  let heightSaveT = 0;
  try {
    const raw = JSON.parse(sessionStorage.getItem(HEIGHT_KEY) || '[]');
    if (Array.isArray(raw)) {
      for (const e of raw) {
        if (Array.isArray(e) && validId(e[0])) heightMap.set(Number(e[0]), [Number(e[1]) || 0, Number(e[2]) || 0]);
      }
    }
  } catch {}
  function getCardHeight(appid, slot) {
    const rec = heightMap.get(appid);
    if (!rec) return 0;
    heightMap.delete(appid);
    heightMap.set(appid, rec);
    return slot === 'ach' ? rec[0] : rec[1];
  }
  function flushHeights() {
    heightSaveT = 0;
    try {
      const arr = [];
      for (const [k, v] of heightMap) if (v[0] > 0 || v[1] > 0) arr.push([k, v[0], v[1]]);
      sessionStorage.setItem(HEIGHT_KEY, JSON.stringify(arr));
    } catch {}
  }
  function setCardHeight(appid, slot, h) {
    if (!validId(appid)) return;
    const idx = slot === 'ach' ? 0 : 1;
    const val = h > 40 ? Math.round(h) : 0;
    const cur = heightMap.get(appid) || [0, 0];
    if (cur[idx] === val) return;
    const next = [cur[0], cur[1]];
    next[idx] = val;
    heightMap.delete(appid);
    if (next[0] > 0 || next[1] > 0) {
      heightMap.set(appid, next);
      while (heightMap.size > HEIGHT_CAP) heightMap.delete(heightMap.keys().next().value);
    }
    if (!heightSaveT) heightSaveT = setTimeout(flushHeights, 250);
  }
  function triggerFade(el) {
    if (!el || el.classList.contains('pb-fade-in')) return;
    el.classList.add('pb-fade-in');
    el.addEventListener('animationend', () => el.classList.remove('pb-fade-in'), { once: true });
  }

  // Bounded image preloader (Steam-local or Steam CDN only) to avoid grey cover/hero flash on route switch
  const STEAM_IMG_HOST_RE = /(?:^|\.)(?:steamstatic\.com|steampowered\.com|akamaihd\.net|steamusercontent\.com)$/i;
  const preloadCache = makeLRU(24);
  const heroUrlCache = makeLRU(HEIGHT_CAP);
  function preloadImg(rawUrl) {
    const url = safeImgUrl(rawUrl);
    if (!url || preloadCache.has(url)) return;
    try {
      const h = new URL(url).hostname;
      if (h !== 'steamloopback.host' && !STEAM_IMG_HOST_RE.test(h)) return;
    } catch { return; }
    const im = new Image();
    im.decoding = 'async';
    im.src = url;
    preloadCache.set(url, im);
  }

  function historyObj() {
    try { return W.SteamUIStore?.WindowStore?.SteamUIWindows?.find((i) => i.BrowserWindow === window)?.m_history || null; } catch { return null; }
  }
  const currentRoute = () => { try { return historyObj()?.location?.pathname || ''; } catch { return ''; } };
  const routeAppId = () => Number(GAME_ROUTE_RE.exec(currentRoute())?.[1] || 0);

  const dateFmtFull = (() => { try { return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return null; } })();
  const dateFmtShort = (() => { try { return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }); } catch { return null; } })();
  function fmtHours(minutes) {
    const m = Number(minutes) || 0;
    if (m <= 0) return '0';
    if (m < 60) return `${Math.round(m)}m`;
    const h = m / 60;
    return h >= 100 ? Math.round(h).toLocaleString(LOCALE) : (Math.round(h * 10) / 10).toLocaleString(LOCALE);
  }
  function fmtDate(rt) {
    const t = Number(rt) || 0;
    if (t <= 0) return '';
    try { return dateFmtFull ? dateFmtFull.format(new Date(t * 1000)) : ''; } catch { return ''; }
  }
  function fmtShortDate(rt) {
    const t = Number(rt) || 0;
    if (t <= 0) return '';
    try { return dateFmtShort ? dateFmtShort.format(new Date(t * 1000)) : ''; } catch { return ''; }
  }

  // Coalesce async fetch completions so cards render together in one pass without staggered pop-in
  let activeAppId = 0;
  let readyAppId = 0;
  let currentPage = null;
  let dataBatchTimer = 0;
  let pendingForRoute = 0;
  function notifyDataArrived(appid, immediateIfDone = true) {
    if (appid !== activeAppId) return;
    if (pendingForRoute > 0) pendingForRoute--;
    // If initial mount enhance() has not run yet, it will consume the prefetched data for free
    if (readyAppId !== appid) return;
    if (pendingForRoute <= 0 && immediateIfDone) {
      clearTimeout(dataBatchTimer);
      dataBatchTimer = 0;
      schedule(true);
    } else if (!dataBatchTimer) {
      dataBatchTimer = setTimeout(() => {
        dataBatchTimer = 0;
        if (appid === activeAppId) schedule(true);
      }, 220);
    }
  }

  // Each entry can carry a "good until" time. A failed or old one is asked again the next time its page opens,
  // and what was on screen stays there (under -appid) until the new answer arrives.
  const goodUntil = new Map();
  const keepFor = (kind, appid, minutes) => goodUntil.set(kind + appid, Date.now() + minutes * 60000);
  function dropIfOld(cache, kind, appid) {
    const until = goodUntil.get(kind + appid);
    if (!until || until > Date.now()) return;
    goodUntil.delete(kind + appid);
    const old = cache.get(appid);
    if (old && !old.none) cache.set(-appid, old);
    cache.delete(appid, true);
  }
  const okJson = (r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); };

  // Store page facts, LRU + sessionStorage
  const storeCache = makeLRU(CACHE_CAP, 'pb-store-');
  const storeInflight = new Map();
  // The store sends this text HTML-encoded. The parsed document is inert (no scripts, no loads); esc() still runs on output.
  const plainText = (s) => (s ? new DOMParser().parseFromString(String(s), 'text/html').body.textContent.trim() : '');
  // Non-Steam shortcuts have generated ids from 2^31 up: the store knows nothing about them, never ask
  const isShortcutId = (appid) => Number(appid) >= 2147483648;
  function storeFacts(appid) {
    const sid = validId(appid);
    if (!sid) return null;
    if (isShortcutId(sid)) return { none: true };
    if (storeCache.has(appid)) return storeCache.get(appid);
    const v = storeCache.loadSS(appid);
    if (v) { storeCache.set(appid, v); return v; }
    if (storeInflight.has(appid)) return null;
    storeCache.set(appid, null);
    pendingForRoute++;
    const p = fetch(`https://store.steampowered.com/api/appdetails?appids=${sid}&l=${API_LANG}${IS_IT ? '&cc=it' : ''}`, { credentials: 'omit' })
      .then(okJson)
      .then((j) => {
        if (!j) throw new Error('empty');
        const d = j[sid]?.data;
        const facts = d ? {
          desc: plainText(d.short_description),
          devs: Array.isArray(d.developers) ? d.developers : [],
          pubs: Array.isArray(d.publishers) ? d.publishers : [],
          release: d.release_date?.date || '',
          feats: (d.categories || []).map((c) => c.description).filter(Boolean),
          genres: (d.genres || []).map((g) => g.description).filter(Boolean),
        } : { none: true };
        storeCache.set(appid, facts, true);
      })
      .catch(() => { storeCache.set(appid, { none: true }); keepFor('store', appid, 1); })
      .finally(() => { storeInflight.delete(appid); notifyDataArrived(appid); });
    storeInflight.set(appid, p);
    return null;
  }

  // HowLongToBeat: only for app_type === 1 (game), LRU + sessionStorage. No overview yet, or a non-Steam shortcut: no call
  const hltbCache = makeLRU(CACHE_CAP, 'pb-hltb-');
  const hltbInflight = new Map();
  function hltbData(appid, ov) {
    const sid = validId(appid);
    if (!sid) return null;
    if (!ov) return null;
    if (isShortcutId(sid) || Number(ov.app_type) !== 1) return { none: true };
    if (hltbCache.has(appid)) return hltbCache.get(appid);
    const cached = hltbCache.loadSS(appid);
    if (cached) { hltbCache.set(appid, cached); return cached; }
    if (hltbInflight.has(appid)) return null;
    const call = W.Millennium?.callServerMethod;
    if (!call) return null;
    hltbCache.set(appid, null);
    pendingForRoute++;
    const p = Promise.resolve(call.call(W.Millennium, 'hltb-for-millennium', 'GetHltbData', { app_id: Number(sid), fallback_name: ov?.display_name || '', force_refresh: false }))
      .then((r) => {
        const j = typeof r === 'string' ? JSON.parse(r) : r;
        const x = j?.success ? j.data : null;
        const items = x ? [['comp_main', t('hltbMain')], ['comp_plus', t('hltbPlus')], ['comp_100', t('hltb100')]]
          .filter(([k]) => Number(x[k]) > 0)
          .map(([k, labelIt]) => {
            const num = Number(x[k]);
            return { num, labelIt, time: `${(Math.round(num * 10) / 10).toLocaleString(LOCALE)}h` };
          }) : [];
        const gid = validId(x?.game_id);
        const val = items.length ? { items, id: gid ? Number(gid) : 0 } : { none: true };
        hltbCache.set(appid, val, !val.none);
        if (val.none) keepFor('hltb', appid, 30);
      })
      .catch(() => { hltbCache.set(appid, { none: true }); keepFor('hltb', appid, 1); })
      .finally(() => { hltbInflight.delete(appid); notifyDataArrived(appid); });
    hltbInflight.set(appid, p);
    return null;
  }

  // Achievements, LRU (in-memory only so unlocks stay live)
  const achCache = makeLRU(CACHE_CAP);
  const achInflight = new Map();
  const achRetried = new Set();
  const achRetryTimers = new Set();
  function achData(appid) {
    const sid = validId(appid);
    if (!sid) return null;
    if (achCache.has(appid)) return achCache.get(appid);
    if (achInflight.has(appid)) return null;
    achCache.set(appid, achCache.get(-appid) || null);
    pendingForRoute++;
    const p = Promise.resolve(W.SteamClient?.Apps?.GetMyAchievementsForApp?.(sid))
      .then((r) => {
        const j = typeof r === 'string' ? JSON.parse(r) : r;
        const list = j?.data?.rgAchievements || [];
        achCache.set(appid, list.length ? list : { none: true });
        keepFor('ach', appid, 1);
        if (list.length && !achRetried.has(appid) && list.every((a) => !a.flAchieved)) {
          achRetried.add(appid);
          const tid = setTimeout(() => {
            achRetryTimers.delete(tid);
            achCache.set(-appid, achCache.get(appid));
            achCache.delete(appid);
            if (appid === activeAppId) schedule(true);
          }, 2500);
          achRetryTimers.add(tid);
        }
      })
      .catch(() => { achCache.set(appid, achCache.get(-appid) || { none: true }); keepFor('ach', appid, 1); })
      .finally(() => { achInflight.delete(appid); notifyDataArrived(appid); });
    achInflight.set(appid, p);
    return achCache.get(appid);
  }

  // Partner news events: credentials:'omit', validated clan/file/gid, LRU + sessionStorage
  const newsCache = makeLRU(CACHE_CAP, 'pb-news-');
  const newsInflight = new Map();
  function newsData(appid) {
    const sid = validId(appid);
    if (!sid) return null;
    if (isShortcutId(sid)) return [];
    if (newsCache.has(appid)) return newsCache.get(appid);
    const v = newsCache.loadSS(appid);
    if (v) { newsCache.set(appid, v); keepFor('news', appid, 30); return v; }
    if (newsInflight.has(appid)) return null;
    newsCache.set(appid, newsCache.get(-appid) || null);
    pendingForRoute++;
    const p = fetch(`https://store.steampowered.com/events/ajaxgetadjacentpartnerevents/?appid=${sid}&count_before=0&count_after=12&l=${API_LANG}`, { credentials: 'omit' })
      .then(okJson)
      .then((j) => {
        const items = (j?.events || []).filter((e) => !e.hidden).map((e) => {
          let jd = {};
          try { jd = JSON.parse(e.jsondata || '{}'); } catch {}
          const gid = validId(e.gid);
          const clan = validId(e.announcement_body?.clanid);
          const rawFile = jd.localized_capsule_image?.find(Boolean) || jd.localized_title_image?.find(Boolean) || '';
          const file = typeof rawFile === 'string' && SAFE_FILE_RE.test(rawFile) && !rawFile.includes('..') ? rawFile : '';
          return {
            gid,
            title: e.event_name || e.announcement_body?.headline || '',
            kind: EVENT_KIND[e.event_type] || t('evNews'),
            time: Number(e.rtime32_start_time || e.announcement_body?.posttime || 0),
            img: clan && file ? safeImgUrl(`https://clan.akamai.steamstatic.com/images/${clan}/${file}`) : '',
          };
        }).filter((x) => x.title).sort((a, b) => b.time - a.time);
        newsCache.set(appid, items, true);
        keepFor('news', appid, 30);
      })
      .catch(() => { newsCache.set(appid, newsCache.get(-appid) || []); keepFor('news', appid, 1); })
      .finally(() => { newsInflight.delete(appid); notifyDataArrived(appid); });
    newsInflight.set(appid, p);
    return newsCache.get(appid);
  }

  // Kick off all fetches in parallel immediately on route change, before DOM is ready
  function prefetch(appid) {
    if (!validId(appid)) return;
    pendingForRoute = 0;
    clearTimeout(dataBatchTimer);
    dataBatchTimer = 0;
    let ov = null;
    try { ov = W.appStore?.GetAppOverviewByAppID?.(appid) || null; } catch {}
    if (ov) {
      try { preloadImg(W.appStore.GetVerticalCapsuleURLForApp?.(ov)); } catch {}
      try { preloadImg(W.appStore.GetCustomHeroImageURLs?.(ov)?.[0]); } catch {}
    }
    const cachedHero = heroUrlCache.get(appid);
    if (cachedHero) preloadImg(cachedHero);
    dropIfOld(storeCache, 'store', appid);
    dropIfOld(achCache, 'ach', appid);
    dropIfOld(newsCache, 'news', appid);
    dropIfOld(hltbCache, 'hltb', appid);
    storeFacts(appid);
    achData(appid);
    newsData(appid);
    hltbData(appid, ov);
  }

  let cachedFiberKey = '';
  function sectionNameFromFiber(el) {
    try {
      if (!cachedFiberKey || !(cachedFiberKey in el)) {
        cachedFiberKey = Object.keys(el).find((k) => k.startsWith('__reactFiber')) || '';
      }
      for (let f = cachedFiberKey ? el[cachedFiberKey] : null, d = 0; f && d < 6; f = f.return, d++) {
        const n = f.memoizedProps?.name;
        if (typeof n === 'string' && n) return n.toLowerCase();
      }
    } catch {}
    return '';
  }

  function tagSections(page, content, left, right) {
    const found = {};
    const c = content || page.querySelector(SEL.content);
    if (!c) return found;
    const rightEl = right || c.querySelector(SEL.right);
    for (const sec of c.querySelectorAll(SEL.section)) {
      const fromRight = rightEl ? rightEl.contains(sec) : Boolean(sec.closest(SEL.right));
      let key = sec.querySelector(SEL.featured) ? 'featured' : '';
      let col = fromRight ? 2 : 1;
      let order = fromRight ? 70 : 50;
      if (key) order = 20;
      else {
        const fn = sectionNameFromFiber(sec);
        const mapped = fn && Object.prototype.hasOwnProperty.call(SECTION_BY_FIBER, fn) ? SECTION_BY_FIBER[fn] : null;
        if (mapped) {
          [key, col, order] = mapped;
        } else {
          const title = txt(sec.querySelector(SEL.sectionTitle));
          for (const [k, re, cl, o] of SECTIONS) if (re.test(title)) { key = k; col = cl; order = o; break; }
        }
      }
      key ||= 'other';
      const ds = sec.dataset;
      if (ds.pbSec !== key) ds.pbSec = key;
      const colS = String(col);
      if (ds.pbCol !== colS) ds.pbCol = colS;
      const ordS = String(order);
      if (ds.pbOrder !== ordS) ds.pbOrder = ordS;
      const bodyPanel = sec.querySelector(`:scope > ${SEL.sectionPanel}`);
      if (bodyPanel) {
        const hasWs = Boolean(bodyPanel.querySelector(SEL.wsActions));
        if (bodyPanel.classList.contains('pb-has-ws-acts') !== hasWs) bodyPanel.classList.toggle('pb-has-ws-acts', hasWs);
      }
      observeSpan(sec);
      if (!found[key]) found[key] = sec;
    }
    for (const el of c.querySelectorAll(`:scope > *, :scope > ${SEL.spots} > *, :scope > ${SEL.left} > *, :scope > ${SEL.right} > *`)) {
      const ds = el.dataset;
      const curSec = ds.pbSec;
      if (curSec && curSec !== 'loose') continue;
      if (el.matches(`${SEL.spots}, ${SEL.left}, ${SEL.right}, ${SEL.section}, .pb-lib-card`)) continue;
      const raw = el.textContent || '';
      const len = raw.length;
      const has = (sel) => el.matches(sel) || el.querySelector(sel);
      if (has(SEL.spotSummary)) {
        ds.pbSec = 'postgame'; ds.pbCol = '1'; ds.pbOrder = '5';
        observeSpan(el);
        continue;
      }
      if (has(SEL.spotReview)) {
        ds.pbSec = 'review'; ds.pbCol = '1'; ds.pbOrder = '7';
        observeSpan(el);
        continue;
      }
      if (has(SEL.spotNotice) || (len < 400 && /aggiunto al tuo account|added to your account/i.test(raw))) {
        ds.pbSec = 'notice'; ds.pbCol = '2'; ds.pbOrder = '45';
        observeSpan(el);
        continue;
      }
      const inRight = rightEl ? rightEl.contains(el) : Boolean(el.closest(SEL.right));
      ds.pbSec = 'loose'; ds.pbCol = inRight ? '2' : '1'; ds.pbOrder = '50';
      observeSpan(el);
    }
    return found;
  }

  function findHeroImg(main) {
    if (!main) return null;
    for (const img of main.querySelectorAll(SEL.heroImg)) {
      if (!/blur/i.test(img.src)) return img;
    }
    return null;
  }

  // Gratitude plugin: its badge sits in Steam's stats row, which this page replaces. Mirror it as a pill; clicks go back to the plugin
  const GIFT_SEL = '#injection-gifted-badge > [aria-label]';
  let giftNode = null;
  const giftMo = new MutationObserver(() => schedule(false));
  function readGift(bar) {
    const n = bar?.querySelector(GIFT_SEL) || null;
    if (n !== giftNode) {
      giftMo.disconnect();
      giftNode = n;
      if (n) giftMo.observe(n, { attributes: true, attributeFilter: ['aria-label'] });
    }
    if (!n) return null;
    const label = txt(n.querySelector(SEL.statLabel));
    const date = txt(n.querySelector(SEL.statValue));
    if (!/\d/.test(date)) return null;
    const tip = (n.getAttribute('aria-label') || '').slice(`${label}, ${date}. `.length).trim();
    // No giver recorded: the tooltip is an instruction, too long for a pill
    return { text: !tip || /^(click|clicca) /i.test(tip) ? label : tip, title: `${tip || label} · ${date}` };
  }

  // Size on Disk plugin: same story. Its stat has exactly this inline style (Player Count adds a colour); clicks open what the plugin opens
  const SIZE_SEL = `${SEL.stat}[style="cursor: pointer;"]`;
  let sizeNode = null;
  function readSize(bar) {
    sizeNode = bar?.querySelector(SIZE_SEL) || null;
    const text = txt(sizeNode?.querySelector(SEL.statValue));
    return /\d/.test(text) ? { text, title: `${txt(sizeNode.querySelector(SEL.statLabel))}: ${text}` } : null;
  }

  function readGameData(page, main, bar) {
    const appid = activeAppId || routeAppId();
    let ov = null;
    try { ov = appid ? W.appStore.GetAppOverviewByAppID(appid) : null; } catch {}
    const facts = appid ? storeFacts(appid) : null;
    let covers = [];
    try {
      if (ov) covers = [...((ov.rt_custom_image_mtime && W.appStore.GetCustomVerticalCapsuleURLs?.(ov)) || []), W.appStore.GetVerticalCapsuleURLForApp(ov)].map(safeImgUrl).filter(Boolean);
    } catch {}
    let achRaw = '', playersRaw = '';
    if (bar) {
      for (const s of bar.querySelectorAll(SEL.stat)) {
        const lbl = txt(s.querySelector(SEL.statLabel));
        const val = txt(s.querySelector(SEL.statValue));
        if (!achRaw && (/achievement|obiettiv/i.test(lbl) || /^\d+\s*\/\s*\d+$/.test(val))) achRaw = val;
        else if (!playersRaw && /players|giocatori/i.test(lbl)) playersRaw = val;
      }
    }
    const am = achRaw.match(/(\d+)\s*\/\s*(\d+)/);
    const ach = am ? { got: Number(am[1]), total: Math.max(1, Number(am[2])) } : null;
    if (ach) ach.pct = Math.min(100, Math.round((100 * ach.got) / ach.total));
    const reviewScore = Number(ov?.review_score_without_bombs || ov?.review_score_with_bombs || 0);
    const reviewPct = Number(ov?.review_percentage_without_bombs || ov?.review_percentage_with_bombs || 0);
    const heroEl = findHeroImg(main);
    if (heroEl && heroEl.getAttribute('fetchpriority') !== 'high') heroEl.setAttribute('fetchpriority', 'high');
    const rawHero = heroEl?.src || '';
    const heroImg = safeImgUrl(rawHero);
    if (appid && heroImg) heroUrlCache.set(appid, heroImg);
    const hltbRaw = appid ? hltbData(appid, ov) : null;
    const numId = Number(appid) || 0;
    const isRealSteamApp = Boolean(
      numId > 0 &&
      numId < 2147483648 &&
      ov &&
      !ov.BIsShortcut?.() &&
      Number(ov.app_type) !== 1073741824
    );
    return {
      appid,
      isRealSteamApp,
      name: ov?.display_name || '',
      covers,
      minutes: Number(ov?.minutes_playtime_forever || 0),
      lastPlayed: Number(ov?.rt_last_time_played || 0),
      purchased: Number(ov?.rt_purchased_time || 0),
      release: Number(ov?.rt_original_release_date || ov?.rt_steam_release_date || 0),
      installed: Boolean(ov?.installed),
      reviewScore,
      reviewPct,
      reviewLabel: REVIEWS_LOC[reviewScore] || '',
      reviewTone: reviewScore >= 6 ? 'positive' : reviewScore === 5 ? 'mixed' : reviewScore > 0 ? 'negative' : 'none',
      metaScore: Number(ov?.metacritic_score || 0),
      deckLabel: DECK_LOC[(Number(ov?.steam_hw_compat_category_packed) || 0) & 3] || '',
      facts: facts && !facts.none ? facts : null,
      ach,
      players: /\d/.test(playersRaw) ? playersRaw : '',
      hltb: hltbRaw && !hltbRaw.none ? hltbRaw : null,
      heroImg,
      req: txt(main?.querySelector(SEL.heroReq)),
      gift: readGift(bar),
      size: readSize(bar),
    };
  }

  function ensureChild(parent, cls, tag = 'div', first = false) {
    const k = cls.split(' ')[0];
    for (const ch of parent.children) if (ch.classList.contains(k)) return ch;
    const el = document.createElement(tag);
    el.className = cls;
    if (first) parent.prepend(el); else parent.append(el);
    return el;
  }

  function appIconUrl(appid) {
    try {
      const u = W.appStore.GetIconURLForApp(W.appStore.GetAppOverviewByAppID(appid)) || '';
      return /^data:image\/[\w.+-]+;base64,/.test(u) ? u : safeImgUrl(u);
    } catch { return ''; }
  }
  // Cover: custom art, then Steam's capsule. When none loads (non-Steam shortcuts, tools) the game icon takes its place
  function buildCap(d) {
    const cap = document.createElement('div');
    cap.className = 'pb-lib-cap';
    const img = document.createElement('img');
    img.alt = '';
    let i = 0;
    const next = () => {
      if (i < d.covers.length) { img.src = d.covers[i++]; return; }
      const icon = cap.classList.contains('pb-cap-icon') ? '' : appIconUrl(d.appid);
      if (!icon) { img.remove(); return; }
      cap.classList.add('pb-cap-icon');
      img.src = icon;
    };
    img.addEventListener('error', next);
    cap.append(img);
    next();
    return cap;
  }

  function renderIdentity(page, d) {
    const el = ensureChild(page, 'pb-lib-id-left', 'div', true);
    const f = d.facts;
    const metaLine = [f?.devs?.[0] || f?.pubs?.[0], f?.release || fmtDate(d.release)].filter(Boolean).join(' · ');
    const chips = [];
    if (d.reviewLabel && d.reviewPct) chips.push(`<span class="pb-chip pb-chip-rev is-${d.reviewTone}"><i></i>${esc(d.reviewLabel)} · ${Number(d.reviewPct)}%</span>`);
    if (d.deckLabel) chips.push(`<span class="pb-chip">Steam Deck: ${esc(d.deckLabel)}</span>`);
    for (const x of (f?.feats || []).slice(0, 3)) chips.push(`<span class="pb-chip">${esc(x)}</span>`);
    const chipTip = [d.reviewLabel, d.deckLabel && `Steam Deck: ${d.deckLabel}`, ...(f?.feats || []).slice(0, 3)].filter(Boolean).join(' · ');
    const capKey = [d.appid, ...d.covers].join('|');
    const sig = [capKey, d.name, metaLine, d.installed, d.req, d.size?.title, d.gift?.title, chips.join('')].join('|');
    if (el.dataset.pbSig === sig) return;
    el.dataset.pbSig = sig;
    // Same cover: keep the node, so late store facts do not load the image again
    const cap = (el.dataset.pbCap === capKey && el.querySelector(':scope > .pb-lib-cap')) || buildCap(d);
    el.dataset.pbCap = capKey;
    el.innerHTML =
      '<div class="pb-lib-id-main">' +
        `<div class="pb-lib-id-top"><span class="pb-lib-status-pill${d.installed ? ' is-inst' : ''}">${esc(d.installed ? t('installed') : t('inLibrary'))}</span>` +
        (d.size ? `<button type="button" class="pb-lib-status-pill pb-plug pb-size" title="${esc(d.size.title)}">${ICON.disk}<span>${esc(d.size.text)}</span></button>` : '') +
        (d.req ? `<span class="pb-lib-status-pill pb-req">${esc(d.req)}</span>` : '') +
        (d.gift ? `<button type="button" class="pb-lib-status-pill pb-plug pb-gift" title="${esc(d.gift.title)}">${ICON.gift}<span>${esc(d.gift.text)}</span></button>` : '') +
        '</div>' +
        `<h1 class="pb-lib-title${(d.name || '').length > 26 ? ' is-long' : ''}" title="${esc(d.name || '')}">${esc(d.name || t('gameFallback'))}</h1>` +
        (metaLine ? `<div class="pb-lib-meta">${esc(metaLine)}</div>` : '') +
        (chips.length ? `<div class="pb-chips" title="${esc(chipTip)}">${chips.join('')}</div>` : '') +
      '</div>';
    el.prepend(cap);
    el.querySelector('.pb-size')?.addEventListener('click', () => sizeNode?.click());
    el.querySelector('.pb-gift')?.addEventListener('click', (e) => {
      const target = e.target.closest('svg') ? giftNode?.firstElementChild : giftNode?.querySelector(SEL.statLabel);
      target?.click();
    });
  }

  function navStats(d) {
    const s = [[fmtHours(d.minutes), d.minutes > 0 && d.minutes < 60 ? t('minPlayed') : t('hoursPlayed'), true]];
    if (d.ach) s.push([`${Number(d.ach.pct)}%`, t('completion'), false, Number(d.ach.pct)]);
    else if (d.reviewPct > 0) s.push([`${Number(d.reviewPct)}%`, t('positiveReviews'), false]);
    if (d.players) s.push([d.players, t('activePlayers'), false]);
    else if (d.metaScore > 0) s.push([String(Number(d.metaScore)), 'Metacritic', false]);
    return `<div class="pb-nav-stats">${s.map(([v, l, a, bar]) =>
      `<div class="pb-num${a ? ' is-accent' : ''}"><b>${esc(v)}</b><span>${esc(l)}</span>` +
      (bar >= 0 ? `<i class="pb-num-bar" aria-hidden="true"><i style="width:${Number(bar)}%"></i></i>` : '') + '</div>').join('')}</div>`;
  }

  const foundNewsCount = (sec) => sec.querySelectorAll('.pb-news-card').length;

  function sectionCount(key, sec, d) {
    if (key === 'ach' && d.ach) return `${Number(d.ach.got)}/${Number(d.ach.total)}`;
    if (key === 'friends') { const m = txt(sec).match(/(\d+)\s+(?:amic|friend)/i) || txt(sec).match(/^\D{0,80}?(\d{1,3})\s+\p{L}/u); return m ? m[1] : ''; }
    if (key === 'news') return String(foundNewsCount(sec) || '');
    if (key === 'dlc') { const m = txt(sec).match(/(\d+)\s*DLC/i); return m ? m[1] : String(sec.querySelectorAll('img').length || ''); }
    return '';
  }

  // Steam mounts every section, then leaves the ones with nothing to say empty (tools have no achievements or DLC)
  const isEmptySec = (sec) => !/\S/.test(sec.textContent) && !sec.querySelector('img, video, canvas');

  const secOf = (page, id) => page.querySelector(id === 'ach' ? '[data-pb-sec="ach"], [data-pb-sec="achsteam"]:not(.pb-replaced)' : `[data-pb-sec="${id}"]`);
  let navLock = 0;
  let gameLinksMenu = null;

  // Steam still renders its own links in SEL.tabs, including the overflowed ones.
  // Store is always first; keep the existing Store button and delegate the rest to Steam.
  function nativeGameLinks(tabs) {
    if (!tabs) return [];
    return [...tabs.querySelectorAll('[role="link"]')].slice(1)
      .map((target) => ({ target, label: txt(target) }))
      .filter(({ label }) => label);
  }

  function closeGameLinksMenu(restoreFocus = false) {
    if (!gameLinksMenu) return;
    const { menu, trigger, events } = gameLinksMenu;
    gameLinksMenu = null;
    events.abort();
    menu.remove();
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus && trigger.isConnected) trigger.focus({ preventScroll: true });
  }

  function openGameLinksMenu(trigger) {
    if (gameLinksMenu?.trigger === trigger) { closeGameLinksMenu(true); return; }
    closeGameLinksMenu();
    const page = trigger.closest(SEL.page);
    const appid = activeAppId;
    const links = nativeGameLinks(page?.querySelector(`:scope > ${SEL.tabs}`));
    if (!links.length || page !== currentPage || readyAppId !== appid) return;

    const menu = document.createElement('div');
    menu.className = 'pb-game-links-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', t('navMoreLinks'));
    const events = new AbortController();
    const options = { signal: events.signal };
    gameLinksMenu = { menu, trigger, events };

    // A portal avoids the sticky navigation bar's overflow and inline-size container clipping.
    for (const { label } of links) {
      const item = document.createElement('button');
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      item.tabIndex = -1;
      item.textContent = label;
      item.addEventListener('click', () => {
        // Resolve the current native element again; Steam can replace its links while the menu is open.
        const target = page === currentPage && appid === activeAppId && appid === routeAppId()
          ? nativeGameLinks(page.querySelector(`:scope > ${SEL.tabs}`)).find((link) => link.label === label)?.target
          : null;
        closeGameLinksMenu(true);
        target?.click();
      }, options);
      menu.append(item);
    }
    document.body.append(menu);
    const rect = trigger.closest('.pb-nav-store-group').getBoundingClientRect();
    const gap = 6;
    const edge = 8;
    const below = window.innerHeight - rect.bottom - gap - edge;
    const above = rect.top - gap - edge;
    const openAbove = menu.offsetHeight > below && above > below;
    menu.style.maxHeight = `${Math.max(0, openAbove ? above : below)}px`;
    menu.style.left = `${Math.max(edge, Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - edge))}px`;
    menu.style.top = `${openAbove ? rect.top - gap - menu.offsetHeight : rect.bottom + gap}px`;
    trigger.setAttribute('aria-expanded', 'true');

    document.addEventListener('pointerdown', (e) => {
      if (!menu.contains(e.target) && !trigger.contains(e.target)) closeGameLinksMenu();
    }, { ...options, capture: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'Tab') {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); }
        closeGameLinksMenu(true);
        return;
      }
      const items = [...menu.children];
      const index = items.indexOf(document.activeElement);
      let next;
      if (e.key === 'ArrowDown') next = (index + 1) % items.length;
      else if (e.key === 'ArrowUp') next = (index <= 0 ? items.length : index) - 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = items.length - 1;
      else return;
      e.preventDefault();
      e.stopPropagation();
      items[next].focus();
    }, { ...options, capture: true });
    document.addEventListener('scroll', (e) => {
      if (!menu.contains(e.target)) closeGameLinksMenu();
    }, { ...options, capture: true, passive: true });
    window.addEventListener('resize', () => closeGameLinksMenu(), options);
    window.addEventListener('blur', () => closeGameLinksMenu(), options);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) closeGameLinksMenu();
    }, options);
    menu.firstElementChild?.focus({ preventScroll: true });
  }

  function renderNav(page, d, found) {
    const tabs = page.querySelector(`:scope > ${SEL.tabs}`);
    let nav = page.querySelector(':scope > .pb-lib-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.className = 'pb-lib-nav';
      nav.addEventListener('click', onNavClick);
    }
    if (tabs && nav.nextElementSibling !== tabs) tabs['before'](nav);
    else if (!tabs && !nav.isConnected) page.append(nav);
    // Pure data-attribute ordering (col 1 first, then col 2, by pbOrder) — zero getBoundingClientRect!
    const items = [{ id: 'top', label: t('overview'), icon: ICON.over, col: 0, order: -1 }];
    for (const [k, label, icon, defCol, defOrd] of NAV) {
      const sec = found[k];
      if (!sec || sec.hidden || isEmptySec(sec)) continue;
      const col = Number(sec.dataset.pbCol) || defCol;
      const order = Number(sec.dataset.pbOrder) || defOrd;
      items.push({ id: k, label, icon, count: sectionCount(k, sec, d), col, order });
    }
    items.sort((a, b) => (a.col !== b.col ? a.col - b.col : a.order - b.order));
    const stats = navStats(d);
    const moreLinks = d.isRealSteamApp ? nativeGameLinks(tabs) : [];
    const store = `<button type="button" class="pb-nav-a pb-nav-store" data-pb-act="store" data-pb-appid="${esc(String(d.appid))}" title="${esc(t('navStoreTitle'))}">${ICON.store}<span>${esc(t('navStore'))}</span></button>`;
    const storeBtn = d.isRealSteamApp
      ? `<span class="pb-nav-sep" aria-hidden="true"></span>${moreLinks.length ? `<div class="pb-nav-store-group">${store}<button type="button" class="pb-nav-a pb-nav-more-links" title="${esc(t('navMoreLinks'))}" aria-label="${esc(t('navMoreLinks'))}" aria-haspopup="menu" aria-expanded="false">${ICON.chev}</button></div>` : store}`
      : '';
    const sig = `${d.appid}|${d.isRealSteamApp ? 1 : 0}|${items.map((i) => `${i.id}:${i.count || ''}`).join(',')}|${JSON.stringify(moreLinks.map((link) => link.label))}|${stats}`;
    if (nav.dataset.pbSig === sig) return false;
    if (gameLinksMenu && nav.contains(gameLinksMenu.trigger)) closeGameLinksMenu();
    nav.dataset.pbSig = sig;
    const on = nav.querySelector('.pb-nav-a[data-pb-nav].is-on')?.dataset.pbNav || 'top';
    nav.innerHTML = `<div class="pb-nav-tabs">${items.map((it) =>
      `<button type="button" class="pb-nav-a${it.id === on ? ' is-on' : ''}" data-pb-nav="${esc(it.id)}" title="${esc(it.label)}" aria-label="${esc(it.label)}">${it.icon}<span>${esc(it.label)}</span>${it.count ? `<em>${esc(it.count)}</em>` : ''}</button>`).join('')}</div>${storeBtn}${stats}`;
    return true;
  }

  function renderAch(left, d, steamSec) {
    const raw = d.appid ? achData(d.appid) : null;
    const list = Array.isArray(raw) ? raw : null;
    let card = left.querySelector(':scope > .pb-lib-ach');
    if (!list) {
      if (raw === null && d.appid) {
        const savedH = getCardHeight(d.appid, 'ach');
        const hasSignal = Boolean((d.ach && d.ach.total > 0) || (steamSec && !steamSec.hidden));
        const resH = savedH > 0 ? savedH : (hasSignal ? 220 : 0);
        if (resH > 0) {
          if (!card) {
            card = document.createElement('section');
            card.className = 'pb-lib-ach pb-lib-card';
            card.addEventListener('click', onAchClick);
            left.prepend(card);
          }
          const span = String(Math.ceil(resH) + 20);
          card.hidden = false;
          card.classList.add('pb-is-placeholder');
          card.style.minHeight = `${resH}px`;
          card.style.setProperty('--pb-span', span);
          lastSpan.set(card, span);
          Object.assign(card.dataset, { pbSec: 'ach', pbCol: '1', pbOrder: '10', pbAppid: String(d.appid), pbSig: '' });
          if (card.children.length) card.textContent = '';
          steamSec?.classList.add('pb-replaced');
          observeSpan(card);
          return card;
        }
      }
      if (raw?.none && d.appid) setCardHeight(d.appid, 'ach', 0);
      if (card) {
        card.hidden = true;
        card.classList.remove('pb-is-placeholder');
        if (card.style.minHeight) card.style.minHeight = '';
      }
      steamSec?.classList.remove('pb-replaced');
      return null;
    }
    if (!card) {
      card = document.createElement('section');
      card.className = 'pb-lib-ach pb-lib-card';
      card.style.setProperty('--pb-span', '320');
      card.addEventListener('click', onAchClick);
      left.prepend(card);
    }
    card.hidden = false;
    card.classList.remove('pb-is-placeholder');
    if (card.style.minHeight) card.style.minHeight = '';
    Object.assign(card.dataset, { pbSec: 'ach', pbCol: '1', pbOrder: '10', pbAppid: String(d.appid) });
    if (!card.dataset.pbFold) card.dataset.pbFold = 'closed';
    steamSec?.classList.add('pb-replaced');
    const total = list.length;
    let gotCount = 0;
    let achSum = 0;
    for (let i = 0; i < total; i++) {
      const a = list[i];
      if (a.bAchieved) gotCount++;
      achSum += Math.max(0, Number(a.flAchieved) || 0);
    }
    const hasRarity = achSum > 0;
    const sig = [d.appid, gotCount, total, achSum.toFixed(1), hasRarity ? 1 : 0].join('|');
    if (card.dataset.pbSig !== sig) {
      card.dataset.pbSig = sig;
      const got = [];
      const locked = [];
      const tierMap = {};
      for (const [, l, label] of TIERS) tierMap[l] = { l, label, total: 0, got: 0 };
      let rarest = null;
      for (let i = 0; i < total; i++) {
        const a = list[i];
        if (hasRarity) {
          const t = tierMap[tierOf(a.flAchieved)[1]];
          t.total++;
          if (a.bAchieved) t.got++;
        }
        if (a.bAchieved) {
          got.push(a);
          if (hasRarity && (!rarest || a.flAchieved < rarest.flAchieved)) rarest = a;
        } else {
          locked.push(a);
        }
      }
      const tiers = hasRarity ? TIERS.map(([, l]) => tierMap[l]).filter((t) => t.total) : [];
      const pct = Math.round((100 * got.length) / total);
      const recent = [...got].sort((a, b) => b.rtUnlocked - a.rtUnlocked).slice(0, 3);
      if (hasRarity) {
        got.sort((a, b) => a.flAchieved - b.flAchieved);
        locked.sort((a, b) => b.flAchieved - a.flAchieved);
      }
      const ordered = got.concat(locked);
      const done = got.length === total;
      const ico = (a) => {
        const [, l] = tierOf(a.flAchieved);
        const hidden = a.bHidden && !a.bAchieved;
        const tip = hidden ? t('hiddenAch') : `${a.strName} — ${a.strDescription || ''}${hasRarity ? ` (${pct1(a.flAchieved)}%)` : ''}`;
        const imgUrl = safeImgUrl(a.strImage);
        const tCls = hasRarity ? ` t-${l}` : '';
        return `<span class="pb-ach-ico${tCls}${a.bAchieved ? ' is-got' : ''}" title="${esc(tip)}">${hidden ? '<b>?</b>' : (imgUrl ? `<img src="${esc(imgUrl)}" alt="" loading="lazy" decoding="async">` : '')}${hasRarity ? `<i>${l}</i>` : ''}</span>`;
      };
      card.innerHTML =
        `<div class="pb-card-head"><h3 class="pb-card-title">${esc(t('navAch'))}</h3><button type="button" class="pb-card-link" data-pb-act="steam-ach">${esc(t('showMyAch'))}</button></div>` +
        '<div class="pb-ach-sum">' +
          `<span class="pb-ach-emblem">${ICON.trophy}</span>` +
          `<div class="pb-ach-sumtext"><span class="pb-eyebrow">${esc(done ? t('completed') : got.length ? t('inProgress') : t('notStarted'))} · ${Number(pct)}%</span>` +
          `<b>${esc(t('unlockedOf')(Number(got.length), Number(total)))}</b>` +
          `<span class="pb-ach-sub">${esc(done ? t('allUnlocked') : t('remaining')(Number(total - got.length)))}${hasRarity && rarest ? esc(t('rarestSoFar')(rarest.strName, pct1(rarest.flAchieved))) : ''}</span></div>` +
          (tiers.length ? `<div class="pb-ach-tiers">${tiers.map((tr) => `<span class="pb-ach-tier t-${tr.l}" title="${esc(tr.label)}"><span class="pb-ach-tier-ico">${ICON.trophy}<i>${tr.l}</i></span><em>${tr.got === tr.total || tr.l === 'N' || tr.l === 'C' ? Number(tr.got) : `${Number(tr.got)}/${Number(tr.total)}`}</em></span>`).join('')}</div>` : '') +
        '</div>' +
        (recent.length ? `<div class="pb-eyebrow pb-ach-recent-k">${esc(t('recentUnlocks'))}</div><div class="pb-ach-recent">` + recent.map((a) => {
          const [, l, label] = tierOf(a.flAchieved);
          const meta = hasRarity ? `${esc(fmtDate(a.rtUnlocked))} · <em class="t-${l}">${esc(label)}</em> · ${esc(t('ofPlayers')(pct1(a.flAchieved)))}` : esc(fmtDate(a.rtUnlocked));
          return `<div class="pb-ach-rec">${ico(a)}<div><b>${esc(a.strName)}</b><span>${meta}</span></div></div>`;
        }).join('') + '</div>' : '') +
        (ordered.length ? `<div class="pb-ach-row">${ordered.map(ico).join('')}</div>` : '') +
        (total > 6 ? `<button type="button" class="pb-ach-more" data-pb-act="fold"><span>${esc(card.dataset.pbFold === 'open' ? t('showLess') : t('showAll')(Number(total)))}</span>${ICON.chev}</button>` : '');
      achRowSig.delete(card);
    }
    observeSpan(card);
    return card;
  }

  // Called ONLY from ResizeObserver entries (batched READ then WRITE, never mid-enhance)
  const achRowSig = new WeakMap();
  function readSyncMore(card, widthPx) {
    const key = `${widthPx}|${card.dataset.pbSig || ''}|${card.dataset.pbFold || ''}`;
    if (achRowSig.get(card) === key) return null;
    const b = card.querySelector('.pb-ach-more');
    const row = card.querySelector('.pb-ach-row');
    if (!b || !row) return null;
    const ico = row.firstElementChild;
    const h = ico ? ico.offsetHeight : 56;
    const sh = row.scrollHeight;
    const hide = card.dataset.pbFold !== 'open' && sh <= h + 6 + 4;
    return { card, key, b, row, hVal: `${h}px`, hide };
  }
  function writeSyncMore(m) {
    if (!m) return;
    achRowSig.set(m.card, m.key);
    if (m.row.style.getPropertyValue('--pb-row-h') !== m.hVal) m.row.style.setProperty('--pb-row-h', m.hVal);
    if (m.b.hidden !== m.hide) m.b.hidden = m.hide;
  }

  function onAchClick(e) {
    const b = e.target.closest('[data-pb-act]');
    if (!b) return;
    const card = b.closest('.pb-lib-ach');
    if (b.dataset.pbAct === 'fold') {
      const open = card.dataset.pbFold !== 'open';
      card.dataset.pbFold = open ? 'open' : 'closed';
      b.querySelector('span').textContent = open ? t('showLess') : t('showAll')(card.querySelectorAll('.pb-ach-row > .pb-ach-ico').length);
    } else {
      card.closest(SEL.content)?.querySelector('[data-pb-sec="achsteam"] button.DialogButton')?.click();
    }
  }

  function renderNews(left, d, isLate = false) {
    const items = d.appid ? newsData(d.appid) : null;
    let card = left.querySelector(':scope > .pb-lib-news');
    if (!items?.length) {
      if (items === null && d.appid) {
        const savedH = getCardHeight(d.appid, 'news');
        if (savedH > 0) {
          if (!card) {
            card = document.createElement('section');
            card.className = 'pb-lib-news pb-lib-card';
            card.addEventListener('click', onNewsClick);
            left.append(card);
          }
          const span = String(Math.ceil(savedH) + 20);
          card.hidden = false;
          card.classList.add('pb-is-placeholder');
          card.style.minHeight = `${savedH}px`;
          card.style.setProperty('--pb-span', span);
          lastSpan.set(card, span);
          Object.assign(card.dataset, { pbSec: 'news', pbCol: '1', pbOrder: '20', pbAppid: String(d.appid), pbSig: '' });
          if (card.children.length) card.textContent = '';
          observeSpan(card);
          return { card, real: false };
        }
      }
      if (Array.isArray(items) && !items.length && d.appid) setCardHeight(d.appid, 'news', 0);
      if (card) {
        card.hidden = true;
        card.classList.remove('pb-is-placeholder');
        if (card.style.minHeight) card.style.minHeight = '';
        delete card.dataset.pbShown;
      }
      return null;
    }
    if (!card) {
      card = document.createElement('section');
      card.className = 'pb-lib-news pb-lib-card';
      card.style.setProperty('--pb-span', '290');
      card.addEventListener('click', onNewsClick);
      left.append(card);
    }
    const appKey = String(d.appid);
    const newlyShown = card.hidden || card.classList.contains('pb-is-placeholder') || card.dataset.pbShown !== appKey;
    card.hidden = false;
    card.classList.remove('pb-is-placeholder');
    if (card.style.minHeight) card.style.minHeight = '';
    Object.assign(card.dataset, { pbSec: 'news', pbCol: '1', pbOrder: '20', pbAppid: appKey, pbShown: appKey });
    const hero = d.heroImg || '';
    const sig = [d.appid, items.length, items[0].gid, hero].join('|');
    if (card.dataset.pbSig !== sig) {
      card.dataset.pbSig = sig;
      card.innerHTML =
        `<div class="pb-card-head"><h3 class="pb-card-title">${esc(t('navNews'))}</h3><div class="pb-news-arrows"><button type="button" data-pb-dir="-1" aria-label="${esc(t('prev'))}">${ICON.left}</button><button type="button" data-pb-dir="1" aria-label="${esc(t('next'))}">${ICON.right}</button></div></div>` +
        '<div class="pb-news-track">' + items.map((n, i) => {
          const src = safeImgUrl(n.img || hero);
          return `<button type="button" class="pb-news-card" data-pb-gid="${esc(n.gid)}"><span class="pb-news-art">${src ? `<img src="${esc(src)}" alt=""${i < 4 ? '' : ' loading="lazy"'} decoding="async">` : ''}${i === 0 ? `<em>${esc(t('latest'))}</em>` : ''}</span>` +
            `<span class="pb-news-kind">${esc(n.kind)} · ${esc(fmtShortDate(n.time))}</span><b class="pb-news-title">${esc(n.title)}</b></button>`;
        }).join('') + '</div>';
    }
    if (newlyShown && isLate) triggerFade(card);
    observeSpan(card);
    return { card, real: true };
  }

  function openEvent(appid, eventid) {
    try {
      const hi = historyObj();
      const sid = validId(appid);
      const sgid = validId(eventid);
      if (!hi || !sid || !sgid) return false;
      hi['push'](hi.location.pathname, { event_to_show: { appid: Number(sid), eventid: sgid } });
      return true;
    } catch { return false; }
  }

  function onNewsClick(e) {
    const card = e.currentTarget;
    const dir = e.target.closest('[data-pb-dir]');
    const track = card.querySelector('.pb-news-track');
    if (dir && track) { track.scrollBy({ left: Number(dir.dataset.pbDir) * track.clientWidth, behavior: 'smooth' }); return; }
    const item = e.target.closest('.pb-news-card');
    const sid = validId(activeAppId || routeAppId());
    const sgid = validId(item?.dataset.pbGid);
    if (item && sid && sgid) {
      if (!openEvent(sid, sgid)) {
        try { W.SteamClient['URL'].ExecuteSteamURL(`steam://openurl/https://store.steampowered.com/news/app/${sid}/view/${sgid}`); } catch {}
      }
    }
  }

  // Screenshots arrows: synced ONLY from ResizeObserver entries
  let roShotsTracked = new WeakSet();
  const roShots = new ResizeObserver((entries) => {
    const pending = [];
    for (const e of entries) {
      const track = e.target;
      if (!track.isConnected) continue;
      const sec = track.closest('[data-pb-sec="shots"]');
      if (!sec) continue;
      const cw = e.contentRect?.width ?? track.clientWidth;
      pending.push([sec, track.scrollWidth <= cw + 2]);
    }
    for (const [sec, hide] of pending) {
      const ctl = sec.querySelector(':scope > .pb-shots-arrows');
      if (ctl && ctl.hidden !== hide) ctl.hidden = hide;
      if (sec.classList.contains('pb-has-arrows') === hide) sec.classList.toggle('pb-has-arrows', !hide);
    }
  });

  function renderShots(sec) {
    if (!sec) return;
    let ctl = sec.querySelector(':scope > .pb-shots-arrows');
    if (!ctl) {
      ctl = document.createElement('div');
      ctl.className = 'pb-shots-arrows pb-news-arrows';
      ctl.hidden = true;
      ctl.innerHTML = `<button type="button" data-pb-dir="-1" aria-label="${esc(t('prev'))}">${ICON.left}</button><button type="button" data-pb-dir="1" aria-label="${esc(t('next'))}">${ICON.right}</button>`;
      ctl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pb-dir]');
        const track = b && sec.querySelector(SEL.shotsTrack);
        if (track) track.scrollBy({ left: Number(b.dataset.pbDir) * track.clientWidth, behavior: 'smooth' });
      });
      sec.append(ctl);
    }
    const track = sec.querySelector(SEL.shotsTrack);
    if (track && !roShotsTracked.has(track)) {
      roShotsTracked.add(track);
      roShots.observe(track);
    }
  }

  // Compact "Copia" line built next to Steam's (hidden) copy row; the real link stays the one doing the work
  function renderCopy(page, barEl) {
    const card = barEl ? barEl.querySelector(SEL.barCard) : page.querySelector(`${SEL.bar} ${SEL.barCard}`);
    if (!card) return;
    const cp = card.querySelector(SEL.copyRow);
    let line = card.querySelector(':scope > .pb-copyline');
    if (!cp || !/\S/.test(cp.textContent)) { line?.remove(); return; }
    const cpWrap = cp.parentElement;
    if (cpWrap && cpWrap.parentElement === card && !cpWrap.classList.contains('pb-copy-orig')) cpWrap.classList.add('pb-copy-orig');
    const link = cp.querySelector(SEL.copyLink) || cp.querySelector('a');
    const full = [...cp.childNodes].filter((n) => n !== link && !(link && n.contains(link))).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    const leaf = [...cp.querySelectorAll('*')].find((e) => !e.children.length && !(link && link.contains(e)) && /\S/.test(e.textContent) && e.textContent.trim().length <= 32 && !/condivi|share|ultimo|last|copia|copy|offline|online/i.test(e.textContent));
    const name = leaf ? leaf.textContent.trim() : '';
    const img = safeImgUrl(cp.querySelector('img')?.getAttribute('src') || '');
    const sig = [full, name, img, link ? 1 : 0].join('|');
    if (!line) {
      line = document.createElement('div');
      line.className = 'pb-copyline';
      line.addEventListener('click', (e) => {
        if (e.target.closest('.pb-copy-a')) { e.preventDefault(); (card.querySelector(SEL.copyLink) || card.querySelector(`${SEL.copyRow} a`))?.click(); }
      });
      card.prepend(line);
    }
    if (line.dataset.pbSig === sig) return;
    line.dataset.pbSig = sig;
    line.title = full;
    // No owner found (Steam sometimes says only "from your family library"): show Steam's own sentence, never a bare label
    line.innerHTML = (name || img ? `<span class="pb-copy-k">${esc(t('copyLabel'))}</span>` : `<span class="pb-copy-n">${esc(full)}</span>`) + (img ? `<img src="${esc(img)}" alt="">` : '') + (name ? `<span class="pb-copy-n">${esc(name)}</span>` : '') + (link ? `<button type="button" class="pb-copy-a">${esc(t('switchLabel'))}</button>` : '');
  }

  // Attivita': text-only rows, paged (4 rows per page), cols from window.innerWidth (zero getComputedStyle)
  function actEntries(scope) {
    if (!scope) return [];
    const all = scope.querySelectorAll(`${SEL.actGroup} ${SEL.actItem}`);
    const out = [];
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!/\S/.test(e.textContent || '')) continue;
      let hasChildItem = false;
      for (let j = i + 1; j < all.length; j++) {
        if (!e.contains(all[j])) break;
        if (/\S/.test(all[j].textContent || '')) { hasChildItem = true; break; }
      }
      if (!hasChildItem) out.push(e);
    }
    return out;
  }
  function parseAct(e) {
    const nw = e.querySelector(SEL.actNewsWrap);
    if (nw) {
      const gh = e.closest(SEL.actGroup)?.querySelector('h4');
      return { actor: txt(nw.querySelector(SEL.actNewsActor)), text: txt(nw.querySelector(SEL.actNewsTitle)), extra: '', date: txt(gh).replace(/(\d+)\s+(\p{L}{3})\p{L}*/u, '$1 $2'), thumb: safeImgUrl(nw.querySelector('img')?.getAttribute('src') || ''), badge: false };
    }
    const t = e.querySelector(SEL.actItemTitle);
    const actorEl = t?.querySelector(SEL.actItemActor);
    const actor = actorEl ? txt(actorEl) : '';
    const leaves = [...e.querySelectorAll('*')].filter((x) => !x.children.length && !x.closest('svg') && !(t && t.contains(x)) && x.tagName !== 'IMG' && /\S/.test(x.textContent));
    const title = t ? txt(t) : txt(leaves.shift());
    const rest = actor && title.startsWith(actor) ? title.slice(actor.length).trim() : (actor ? title : '');
    const g = e.closest(SEL.actGroup)?.querySelector('h4');
    const imgs = [...e.querySelectorAll('img')];
    const av = imgs.find((i) => i.classList.contains('avatar') || i.closest('.avatarHolder'));
    const media = imgs.find((i) => i !== av);
    const date = txt(g).replace(/(\d+)\s+(\p{L}{3})\p{L}*/u, '$1 $2');
    return { actor, text: actor ? rest : title, extra: leaves.map(txt).join(' '), date, thumb: safeImgUrl((media || av)?.getAttribute('src') || ''), badge: !!media && !!av };
  }
  const actCols = () => (window.innerWidth <= 1500 ? 2 : window.innerWidth <= 2200 ? 3 : 4);
  const commCols = () => (window.innerWidth <= 1500 ? 3 : window.innerWidth <= 2200 ? 4 : 6);

  // Steam fills virtualized feed entries only while intersecting viewport: show feed fixed + invisible briefly until filled.
  // Fail-safe: only activates when SEL.actFeed exists, cancels cleanly on route change, never hides native content if selectors rehashed.
  function stopFillAct() {
    if (fillT) { clearInterval(fillT); fillT = 0; }
  }
  function fillAct(sec, feedEl) {
    const feed = feedEl || sec?.querySelector(SEL.actFeed);
    if (!sec || !feed) return;
    if (sec.dataset.pbFill === 'loading' || sec.dataset.pbFill === 'empty') return;
    const ownerApp = activeAppId;
    sec.dataset.pbFill = 'loading';
    let last = -1, same = 0, ticks = 0;
    stopFillAct();
    fillT = setInterval(() => {
      if (!sec.isConnected || activeAppId !== ownerApp) {
        stopFillAct();
        if (sec.isConnected && sec.dataset.pbFill === 'loading') delete sec.dataset.pbFill;
        return;
      }
      const curFeed = feed.isConnected ? feed : sec.querySelector(SEL.actFeed);
      const n = actEntries(curFeed).length;
      same = n === last ? same + 1 : 0;
      last = n;
      ticks++;
      if ((n && same >= 1) || ticks >= 12) {
        stopFillAct();
        if (n) {
          delete sec.dataset.pbFill;
          renderAct(sec);
        } else {
          const hasUnknownText = Boolean(curFeed && /\S/.test(curFeed.textContent || ''));
          const hasMedia = Boolean(curFeed && curFeed.querySelector('img, video, canvas, svg'));
          if (curFeed && !hasUnknownText && !hasMedia) sec.dataset.pbFill = 'empty';
          else {
            // Nothing we can read: leave Steam's own feed alone, one try per game
            sec.dataset.pbFill = 'failed';
            sec.dataset.pbFillApp = String(ownerApp);
          }
          renderAct(sec);
        }
      }
    }, 250);
  }
  function renderAct(sec) {
    const panel = sec?.querySelector(`:scope > ${SEL.sectionPanel}`);
    const feed = sec?.querySelector(SEL.actFeed);
    // Fail-safe: if Steam rehashed sectionPanel or actFeed, leave Steam's native Activity card completely intact
    if (!panel || !feed) return;
    const entries = actEntries(feed);
    // A card marked empty must come back as soon as Steam's feed shows any group, entry, text or media
    if (sec.dataset.pbFill === 'empty' && (entries.length || feed.querySelector(SEL.actGroup) || /\S/.test(feed.textContent || '') || feed.querySelector('img, video, canvas, svg'))) delete sec.dataset.pbFill;
    if (sec.dataset.pbFill === 'failed' && sec.dataset.pbFillApp !== String(activeAppId)) delete sec.dataset.pbFill;
    let actNewlyReady = false;
    if (entries.length) {
      stopFillAct();
      if (sec.dataset.pbFill) delete sec.dataset.pbFill;
      if (!sec.classList.contains('pb-act-ready')) {
        sec.classList.add('pb-act-ready');
        actNewlyReady = true;
      }
    } else if (!sec.dataset.pbFill) {
      const hasGroups = Boolean(feed.querySelector(SEL.actGroup));
      if (!hasGroups && /\S/.test(feed.textContent || '')) {
        // Feed has content but SEL.actGroup matched nothing -> likely class rehash, keep native UI visible
        sec.classList.remove('pb-act-ready');
        return;
      }
      fillAct(sec, feed);
    }
    let box = panel.querySelector(':scope > .pb-act');
    if (!box) {
      box = document.createElement('div');
      box.className = 'pb-act';
      box.innerHTML = '<div class="pb-act-grid"></div>';
      box.addEventListener('click', onActClick);
      box.addEventListener('keydown', clickOnKey);
      panel.append(box);
    }
    if (actNewlyReady && readyAppId === activeAppId) triggerFade(box);
    let ctl = sec.querySelector(':scope > .pb-act-arrows');
    if (!ctl) {
      ctl = document.createElement('div');
      ctl.className = 'pb-act-arrows pb-news-arrows';
      ctl.innerHTML = `<button type="button" data-pb-dir="-1" aria-label="${esc(t('prev'))}">${ICON.left}</button><button type="button" data-pb-dir="1" aria-label="${esc(t('next'))}">${ICON.right}</button>`;
      ctl.addEventListener('click', (e) => {
        const bt = e.target.closest('[data-pb-dir]');
        if (!bt || bt['disabled']) return;
        box.dataset.pbPage = String((Number(box.dataset.pbPage) || 0) + Number(bt.dataset.pbDir));
        renderAct(sec);
      });
      sec.append(ctl);
    }
    const grid = box.firstElementChild;
    const cols = actCols();
    const size = cols * 4;
    const total = entries.length;
    const pages = Math.max(1, Math.ceil(total / size));
    const page = Math.min(Math.max(Number(box.dataset.pbPage) || 0, 0), pages - 1);
    box.dataset.pbPage = String(page);
    const rows = Math.max(1, Math.min(4, Math.ceil(total / cols)));
    const hVal = `${rows * 44 + (rows - 1) * 6}px`;
    if (grid.style.height !== hVal) grid.style.height = hVal;
    box.hidden = !total;
    ctl.hidden = pages <= 1;
    ctl.children[0]['disabled'] = page <= 0;
    ctl.children[1]['disabled'] = page >= pages - 1;
    const start = page * size;
    const slice = entries.slice(start, start + size);
    const sig = `${size}|${page}|${total}|${slice.map((el) => txt(el)).join('~')}`;
    if (box.dataset.pbSig === sig) return;
    box.dataset.pbSig = sig;
    grid.innerHTML = slice.map((el, i) => {
      const it = parseAct(el);
      const full = [it.actor, it.text, it.extra].filter(Boolean).join(' ');
      return `<div class="pb-act-row" role="button" tabindex="0" data-pb-i="${start + i}" title="${esc(full)}"><span class="pb-act-ico${it.badge ? ' has-badge' : ''}">${it.thumb ? `<img src="${esc(it.thumb)}" alt="" loading="lazy" decoding="async">` : ''}</span><span class="pb-act-txt">${it.actor ? `<b>${esc(it.actor)}</b> ` : ''}<span>${esc([it.text, it.extra].filter(Boolean).join(' \u00b7 '))}</span></span><time>${esc(it.date)}</time></div>`;
    }).join('');
  }
  // Rows and cards that act as buttons answer Enter and Space too
  function clickOnKey(e) {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches?.('[role="button"]')) return;
    e.preventDefault();
    e.target.click();
  }
  function onActClick(e) {
    const sec = e.currentTarget.closest('[data-pb-sec]');
    const row = e.target.closest('.pb-act-row');
    if (row) { const en = actEntries(sec?.querySelector(SEL.actFeed))[Number(row.dataset.pbI)]; (en?.querySelector(SEL.actClickTarget) || en)?.click(); }
  }

  // Contenuti della comunita': cols from window.innerWidth (zero getComputedStyle / GBCR in enhance)
  function commItemsOf(grid) {
    if (!grid) return [];
    const mapped = [...grid.querySelectorAll(`:scope > ${SEL.commRow} > ${SEL.commCard}`)];
    if (mapped.length) return mapped;
    // Structural fallback inside [role="grid"] if row/card hashes change
    return [...grid.querySelectorAll(':scope > div > div')];
  }
  function renderCommunity(sec) {
    const grid = sec?.querySelector(SEL.commGrid);
    const items = commItemsOf(grid);
    if (!grid || !items.length) return;
    let ctl = sec.querySelector(':scope > .pb-comm-arrows');
    if (!ctl) {
      ctl = document.createElement('div');
      ctl.className = 'pb-comm-arrows pb-news-arrows';
      ctl.innerHTML = `<button type="button" data-pb-dir="-1" aria-label="${esc(t('prev'))}">${ICON.left}</button><button type="button" data-pb-dir="1" aria-label="${esc(t('next'))}">${ICON.right}</button>`;
      ctl.addEventListener('click', (e) => {
        const bt = e.target.closest('[data-pb-dir]');
        if (!bt || bt['disabled']) return;
        const next = (Number(sec.dataset.pbPage) || 0) + Number(bt.dataset.pbDir);
        sec.dataset.pbPage = String(next);
        const cs = commCols() * 2;
        const have = commItemsOf(sec.querySelector(SEL.commGrid)).length;
        if (have < (next + 1) * cs) {
          sec.dataset.pbTried = String(have);
          sec.setAttribute('data-pb-feed', '');
          clearTimeout(feedT);
          feedT = setTimeout(() => { sec.removeAttribute('data-pb-feed'); renderCommunity(sec); }, 900);
        }
        renderCommunity(sec);
      });
      sec.append(ctl);
    }
    const cols = commCols();
    const size = cols * 2;
    const pages = Math.max(1, Math.ceil(items.length / size));
    const page = Math.min(Math.max(Number(sec.dataset.pbPage) || 0, 0), pages - 1);
    sec.dataset.pbPage = String(page);
    if (sec.dataset.pbCols !== String(cols)) { sec.dataset.pbCols = String(cols); grid.style.minHeight = ''; delete sec.dataset.pbH; }
    items.forEach((r, i) => {
      const off = i < page * size || i >= (page + 1) * size;
      if (r.hasAttribute('data-pb-off') !== off) r.toggleAttribute('data-pb-off', off);
    });
    ctl.hidden = false;
    ctl.children[0]['disabled'] = page <= 0;
    ctl.children[1]['disabled'] = page >= pages - 1 && sec.dataset.pbTried === String(items.length);
  }

  function tipButtons(page) {
    for (const b of page.querySelectorAll(SEL.tipButtons)) {
      const t = txt(b);
      if (t && b.title !== t) b.title = t;
    }
  }

  function markPlayed(page, d, barEl) {
    const bar = barEl || page.querySelector(SEL.bar);
    const btn = bar ? (bar.querySelector(SEL.playBtn) || bar.querySelector('[role="button"]')) : null;
    renderCopy(page, bar);
    if (!btn) return;
    const today = d.lastPlayed && new Date(d.lastPlayed * 1000).toDateString() === new Date().toDateString();
    const v = today ? t('playedToday') : '';
    if ((btn.dataset.pbPlayed || '') !== v) { if (v) btn.dataset.pbPlayed = v; else delete btn.dataset.pbPlayed; }
  }

  function onNavClick(e) {
    const moreBtn = e.target.closest('.pb-nav-more-links');
    if (moreBtn) { openGameLinksMenu(moreBtn); return; }
    const storeBtn = e.target.closest('.pb-nav-store');
    if (storeBtn) {
      const sid = validId(storeBtn.dataset.pbAppid || activeAppId || routeAppId());
      if (sid) {
        const urlApi = W.SteamClient?.['URL'] || window.SteamClient?.['URL'];
        try { urlApi?.ExecuteSteamURL(`steam://store/${sid}`); } catch {}
      }
      return;
    }
    const btn = e.target.closest('.pb-nav-a[data-pb-nav]');
    if (!btn) return;
    const nav = btn.closest('.pb-lib-nav');
    const page = nav.closest(SEL.page);
    const scroller = page?.closest(SEL.scroller);
    if (!scroller) return;
    const id = btn.dataset.pbNav;
    const target = id !== 'top' && secOf(page, id);
    navLock = Date.now() + 3000;
    scroller.addEventListener('scrollend', () => { navLock = 0; scroller.dispatchEvent(new Event('scroll')); }, { once: true });
    if (!target) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    else {
      const y = scroller.scrollTop + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - nav.offsetHeight - 90;
      scroller.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
    for (const b of nav.querySelectorAll('.pb-nav-a[data-pb-nav]')) b.classList.toggle('is-on', b === btn);
  }

  function renderEmphasis(right, d) {
    const card = ensureChild(right, 'pb-lib-emphasis pb-lib-card', 'section', true);
    if (!card.style.getPropertyValue('--pb-span')) card.style.setProperty('--pb-span', '210');
    card.dataset.pbCol = '2';
    card.dataset.pbOrder = '0';
    let eyebrow, big, unit = '', rows = [], prog = null, clickable = false;
    const hltbId = validId(d.hltb?.id);
    if (d.hltb) {
      eyebrow = 'HowLongToBeat';
      const first = d.hltb.items[0];
      if (d.minutes > 0 && first.num > 0) {
        big = d.minutes < 60 ? fmtHours(d.minutes) : `${fmtHours(d.minutes)}h`;
        unit = `/ ${first.time}`;
        const pct = Math.min(100, Math.round((100 * d.minutes) / 60 / first.num));
        prog = { pct, label: `${first.labelIt} (${pct}%)` };
      } else { big = first.time; unit = first.labelIt; }
      rows = d.hltb.items.map((x) => `<span class="pb-emph-pill"><b>${esc(x.time)}</b> ${esc(x.labelIt)}</span>`);
      clickable = Boolean(hltbId);
    } else if (d.minutes > 0) {
      eyebrow = t('yourActivity');
      big = d.minutes < 60 ? fmtHours(d.minutes) : `${fmtHours(d.minutes)}h`;
      unit = d.minutes < 60 ? t('minPlayedUnit') : t('totalHoursUnit');
      if (d.lastPlayed) rows.push(`<span class="pb-emph-pill">${esc(t('lastPlayed'))}: <b>${esc(fmtDate(d.lastPlayed))}</b></span>`);
    } else {
      eyebrow = t('library');
      big = d.installed ? t('ready') : t('notInstalled');
      unit = d.installed ? t('installedOnPc') : '';
    }
    if (d.purchased && !d.hltb) rows.push(`<span class="pb-emph-pill">${esc(t('inLibrarySince'))} <b>${esc(fmtDate(d.purchased))}</b></span>`);
    const sig = [d.appid, eyebrow, big, unit, rows.join(''), prog?.pct, clickable].join('|');
    if (card.dataset.pbSig !== sig) {
      card.dataset.pbSig = sig;
      card.classList.toggle('is-clickable', clickable);
      if (clickable) { card.setAttribute('role', 'button'); card.tabIndex = 0; card.onkeydown = clickOnKey; }
      else { card.removeAttribute('role'); card.removeAttribute('tabindex'); card.onkeydown = null; }
      card.innerHTML =
        `<div class="pb-emph-head"><span class="pb-deal-k">${esc(eyebrow)}</span>${clickable ? `<span class="pb-emph-more">${esc(t('details'))}</span>` : ''}</div>` +
        `<div class="pb-emph-main"><b class="pb-deal-pct">${esc(big)}</b>${unit ? `<span class="pb-emph-unit">${esc(unit)}</span>` : ''}</div>` +
        (prog ? `<div class="pb-emph-bar"><div class="pb-bar"><i style="width:${Number(prog.pct)}%"></i></div><span>${esc(prog.label)}</span></div>` : '') +
        (rows.length ? `<div class="pb-emph-pills">${rows.join('')}</div>` : '');
    }
    card.onclick = clickable ? () => { try { W.SteamClient['URL'].ExecuteSteamURL(`steam://openurl_external/https://howlongtobeat.com/game/${hltbId}`); } catch {} } : null;
    observeSpan(card);
  }

  function renderGlance(right, d) {
    const card = ensureChild(right, 'pb-lib-glance pb-lib-card', 'section');
    if (!card.style.getPropertyValue('--pb-span')) card.style.setProperty('--pb-span', '340');
    card.dataset.pbCol = '2';
    card.dataset.pbOrder = '5';
    if (card.previousElementSibling?.classList.contains('pb-lib-emphasis') === false) right.querySelector('.pb-lib-emphasis')?.['after'](card);
    const f = d.facts;
    const rows = [
      [t('developer'), f?.devs?.join(', ')],
      [t('publisher'), f?.pubs?.join(', ')],
      [t('genre'), f?.genres?.slice(0, 3).join(', ')],
      [t('releaseDate'), f?.release || fmtDate(d.release)],
      [t('reviewsLabel'), d.reviewLabel && d.reviewPct ? `<span class="is-${d.reviewTone}">${esc(d.reviewLabel)} · ${Number(d.reviewPct)}%</span>` : '', true],
      ['Metacritic', d.metaScore > 0 ? String(Number(d.metaScore)) : ''],
      [t('inLibrarySince'), fmtDate(d.purchased)],
    ].filter((r) => r[1]);
    const sig = [d.appid, f?.desc, rows.map((r) => r[1]).join('|')].join('|');
    if (card.dataset.pbSig !== sig) {
      card.dataset.pbSig = sig;
      card.innerHTML =
        `<h3 class="pb-card-title">${esc(t('overview'))}</h3>` +
        (f?.desc ? `<p class="pb-glance-desc">${esc(f.desc)}</p>` : '') +
        `<dl class="pb-glance-facts">${rows.map(([k, v, raw]) => `<dt>${esc(k)}</dt><dd>${raw ? v : esc(v)}</dd>`).join('')}</dl>`;
    }
    card.hidden = !rows.length && !f?.desc;
    observeSpan(card);
  }

  // Masonry: every card spans its own height in a 1px-row grid (READ all before WRITE all; NO ro->schedule loop!)
  let observed = new WeakSet();
  let lastSpan = new WeakMap();
  const ro = new ResizeObserver((entries) => {
    const gridWrites = [];
    const spanWrites = [];
    const achReads = [];
    let spanChanged = false;
    let navStale = false;
    for (let i = 0; i < entries.length; i++) {
      const { target, borderBoxSize, contentRect } = entries[i];
      if (!target.isConnected) continue;
      const h = borderBoxSize?.[0]?.blockSize ?? contentRect.height;
      if (target.classList.contains('pb-lib-ach')) {
        if (!target.classList.contains('pb-is-placeholder')) {
          const m = readSyncMore(target, Math.round(contentRect.width));
          if (m) achReads.push(m);
          if (!target.hidden && h > 40) {
            const aid = Number(target.dataset.pbAppid) || activeAppId;
            if (aid) setCardHeight(aid, 'ach', h);
          }
        }
      } else if (target.classList.contains('pb-lib-news') && !target.classList.contains('pb-is-placeholder') && !target.hidden && h > 40) {
        const aid = Number(target.dataset.pbAppid) || activeAppId;
        if (aid) setCardHeight(aid, 'news', h);
      }
      if (target.dataset.pbSec === 'community' && target.dataset.pbPage === '0' && !target.dataset.pbH) {
        const grid = target.querySelector(SEL.commGrid);
        if (grid) {
          const gh = Math.ceil(grid.offsetHeight);
          if (gh > 20) gridWrites.push([target, grid, gh]);
        }
      }
      const v = h > 0 ? String(Math.ceil(h) + 20) : '1';
      const was = lastSpan.get(target);
      // A Steam section got its content late, or lost it: the nav has to list it again
      if (was && was !== v && (was === '1' || v === '1') && target.dataset.pbSec) navStale = true;
      if (was !== v) {
        spanWrites.push([target, v]);
        spanChanged = true;
      }
    }
    for (let i = 0; i < gridWrites.length; i++) {
      const [target, grid, gh] = gridWrites[i];
      target.dataset.pbH = String(gh);
      grid.style.minHeight = `${gh}px`;
    }
    for (let i = 0; i < spanWrites.length; i++) {
      const [target, v] = spanWrites[i];
      lastSpan.set(target, v);
      target.style.setProperty('--pb-span', v);
    }
    for (let i = 0; i < achReads.length; i++) writeSyncMore(achReads[i]);
    if (spanChanged) {
      for (const s of activeSpies) s.dirty = true;
    }
    if (navStale) schedule(false);
  });
  function observeSpan(el) {
    if (!el || observed.has(el)) return;
    observed.add(el);
    ro.observe(el);
  }

  // Scroll-spy with cached geometry (zero per-frame getBoundingClientRect storm)
  const spies = new WeakMap();
  const activeSpies = new Set();

  function refreshSpyCache(s, scroller) {
    const p = s.page;
    const nav = p?.isConnected ? p.querySelector(':scope > .pb-lib-nav') : null;
    if (!nav) { s.cache = null; return; }
    const scRect = scroller.getBoundingClientRect();
    const scrollTop = scroller.scrollTop;
    const navH = nav.offsetHeight || 48;
    const singleCol = window.innerWidth <= 1100;
    const links = [...nav.querySelectorAll('.pb-nav-a[data-pb-nav]')];
    const items = [];
    for (const b of links) {
      const id = b.dataset.pbNav;
      if (id === 'top') continue;
      const el = secOf(p, id);
      if (!el || el.hidden) continue;
      if (!singleCol && el.dataset.pbCol === '2') continue;
      const r = el.getBoundingClientRect();
      if (r.height <= 0) continue;
      items.push({ btn: b, id, offsetY: scrollTop + r.top - scRect.top });
    }
    const main = scroller.closest(SEL.main);
    const stickyEl = main?.querySelector(SEL.stickyBar) || null;
    let stickyOff = s.stickyOff || '68px';
    if (stickyEl && stickyEl.classList.contains(SEL.stickyOnClass)) {
      const sr = stickyEl.getBoundingClientRect();
      if (sr.height > 0) stickyOff = `${Math.max(58, Math.round(sr.bottom - scRect.top + 8))}px`;
    }
    s.stickyOff = stickyOff;
    s.cache = { nav, links, items, stickyEl, navH };
    s.dirty = false;
  }

  function bindSpy(page, invalidate = false) {
    const scroller = page.closest(SEL.scroller);
    if (!scroller) return;
    const st = spies.get(scroller);
    if (st) {
      if (st.page !== page || invalidate) {
        st.page = page;
        st.dirty = true;
        st.on();
      }
      return;
    }
    const s = { page, raf: 0, lt: 0, dirty: true, cache: null, lastBarOff: '', lastActive: null, stickyOff: '' };
    const run = () => {
      s.raf = 0;
      if (Date.now() < navLock) {
        if (!s.lt) s.lt = setTimeout(() => { s.lt = 0; s.on(); }, navLock - Date.now() + 40);
        return;
      }
      if (s.dirty || !s.cache || !s.cache.nav.isConnected) refreshSpyCache(s, scroller);
      const c = s.cache;
      if (!c) return;
      // Steady-state scroll: ZERO getBoundingClientRect, ZERO querySelectorAll!
      const top = scroller.scrollTop;
      const stickyOn = Boolean(c.stickyEl && c.stickyEl.classList.contains(SEL.stickyOnClass));
      if (stickyOn && !s.stickyMeasured && c.stickyEl) {
        const scTop = scroller.getBoundingClientRect().top;
        const sr = c.stickyEl.getBoundingClientRect();
        if (sr.height > 0) {
          s.stickyOff = `${Math.max(58, Math.round(sr.bottom - scTop + 8))}px`;
          s.stickyMeasured = true;
        }
      }
      const barOff = stickyOn ? (s.stickyOff || '68px') : '10px';
      const barPx = stickyOn ? (parseInt(barOff, 10) || 68) : 10;
      const threshold = top + barPx + c.navH + 40;
      let active = c.links[0] || null;
      if (top > 110) {
        let best = -Infinity;
        for (let i = 0; i < c.items.length; i++) {
          const it = c.items[i];
          if (it.offsetY <= threshold && it.offsetY > best) {
            best = it.offsetY;
            active = it.btn;
          }
        }
      }
      if (s.lastBarOff !== barOff) {
        s.lastBarOff = barOff;
        c.nav.style.setProperty('--pb-sticky-top', barOff);
      }
      if (s.lastActive !== active) {
        s.lastActive = active;
        for (let i = 0; i < c.links.length; i++) {
          const b = c.links[i];
          const on = b === active;
          if (b.classList.contains('is-on') !== on) b.classList.toggle('is-on', on);
        }
      }
    };
    s.on = () => { if (!s.raf) s.raf = requestAnimationFrame(run); };
    scroller.addEventListener('scroll', s.on, { passive: true });
    s.off = () => {
      scroller.removeEventListener('scroll', s.on);
      if (s.raf) cancelAnimationFrame(s.raf);
      if (s.lt) clearTimeout(s.lt);
      s.cache = null;
    };
    spies.set(scroller, s);
    activeSpies.add(s);
    s.on();
  }

  function resetPageObservers() {
    closeGameLinksMenu();
    stopFillAct();
    if (feedT) { clearTimeout(feedT); feedT = 0; }
    if (failSafeT) { clearTimeout(failSafeT); failSafeT = 0; }
    ro.disconnect();
    roShots.disconnect();
    observed = new WeakSet();
    roShotsTracked = new WeakSet();
    for (const s of [...activeSpies]) {
      if (!s.page?.isConnected) {
        s.off?.();
        activeSpies.delete(s);
      } else {
        s.dirty = true;
        s.stickyMeasured = false;
      }
    }
  }

  function liveMain() {
    if (watchedHost && watchedHost.isConnected) {
      for (const ch of watchedHost.children) if (ch.matches(SEL.main)) return ch;
      return null;
    }
    return document.querySelector(SEL.main);
  }
  function clearGhost() {
    if (pageGhost) { pageGhost.remove(); pageGhost = null; }
  }
  function showGhost(srcPage) {
    if (pageGhost && pageGhost.isConnected) return;
    const host = (watchedHost && watchedHost.isConnected) ? watchedHost : srcPage?.closest(SEL.host);
    const main = srcPage?.closest(SEL.main);
    if (!host || !main) return;
    const srcScroller = main.querySelector(SEL.scroller);
    const st = srcScroller ? srcScroller.scrollTop : 0;
    const ghost = document.createElement('div');
    ghost.className = 'pb-page-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('inert', '');
    // Lightweight snapshot (hero img + identity header when near top) avoids cloning 1200+ nodes & double style recalc
    const heroEl = findHeroImg(main);
    const idEl = st < 120 ? srcPage.querySelector(':scope > .pb-lib-id-left') : null;
    const heroRect = heroEl && heroEl.src ? heroEl.getBoundingClientRect() : null;
    const idRect = idEl ? idEl.getBoundingClientRect() : null;
    const sbGap = srcScroller ? Math.max(0, Math.round(host.clientWidth - srcScroller.clientWidth)) : 0;
    if (sbGap) ghost.style.setProperty('--pb-ghost-sb', `${sbGap}px`);
    if (heroRect && heroRect.height > 0) ghost.style.setProperty('--pb-ghost-hero-h', `${Math.round(heroRect.height)}px`);
    if (idRect && heroRect) ghost.style.setProperty('--pb-ghost-top', `${Math.round(idRect.top - heroRect.top)}px`);
    if (heroEl && heroEl.src) {
      const heroWrap = document.createElement('div');
      heroWrap.className = 'pb-ghost-hero';
      const heroClone = heroEl.cloneNode(false);
      heroClone.removeAttribute('class');
      heroClone.removeAttribute('style');
      heroClone.removeAttribute('loading');
      heroWrap.append(heroClone);
      ghost.append(heroWrap);
    }
    if (idEl) {
      const topWrap = document.createElement('div');
      topWrap.className = 'pb-ghost-top';
      topWrap.append(idEl.cloneNode(true));
      ghost.append(topWrap);
    }
    ghost.querySelectorAll('[data-pb-ready]').forEach((p) => p.removeAttribute('data-pb-ready'));
    ghost.querySelectorAll('video, audio, iframe, object, embed').forEach((m) => m.remove());
    ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    host.append(ghost);
    pageGhost = ghost;
  }

  function isStaleContent(main, content) {
    if (!prevContentNode || !prevContentNode.isConnected) return false;
    if (content !== prevContentNode) return false;
    const curHero = findHeroImg(main)?.src || '';
    if (prevHeroSrc && curHero && curHero !== prevHeroSrc) return false;
    return true;
  }

  function findPage() {
    if (currentPage && currentPage.isConnected && !currentPage.closest('.pb-page-ghost') && currentPage.querySelector(SEL.content)) return currentPage;
    const scope = liveMain() || ((watchedHost && watchedHost.isConnected) ? watchedHost : document);
    const list = scope.querySelectorAll(SEL.page);
    if (!list.length) return null;
    let fallback = null;
    for (const p of list) {
      if (p.closest('.pb-page-ghost') || !p.querySelector(SEL.content)) continue;
      if (!p.hidden && p.offsetParent !== null) return p;
      fallback = p;
    }
    return fallback;
  }

  function enhance() {
    const id = activeAppId || routeAppId();
    if (!id) return;
    activeAppId = id;
    const page = findPage();
    if (!page) return;
    const main = page.closest(SEL.main);
    const content = page.querySelector(SEL.content);
    if (!content) return;
    // Steam reuses .Ts7QPz3pNsA- (main) and .e7kJUePEtDg- (page), swapping .HXrEg6CEJKI- (content) on switch
    if (isStaleContent(main, content)) return;
    prevContentNode = null;
    prevHeroSrc = '';
    currentPage = page;
    // Fail-safe: both columns must match (Steam rehash otherwise) or the native page stays untouched
    const left = content.querySelector(SEL.left);
    const right = content.querySelector(SEL.right);
    if (!left || !right) {
      root.classList.remove('pb-lib', 'pb-page-ready');
      clearGhost();
      return;
    }
    if (!root.classList.contains('pb-lib')) root.classList.add('pb-lib');

    // Read phase: game data + section classification before DOM writes
    const bar = page.querySelector(SEL.bar);
    const d = readGameData(page, main, bar);
    if (!d.appid) return;

    const isLate = readyAppId === d.appid;
    const appKey = String(d.appid);
    const found = tagSections(page, content, left, right);
    renderIdentity(page, d);
    markPlayed(page, d, bar);
    let hasNews = false;
    const ach = renderAch(left, d, found.achsteam);
    if (ach) found.ach = ach;
    else if (found.achsteam) found.ach = found.achsteam;
    const newsRes = renderNews(left, d, isLate);
    if (newsRes) { found.news = newsRes.card; hasNews = newsRes.real; }
    if (content.classList.contains('pb-has-news') !== hasNews) content.classList.toggle('pb-has-news', hasNews);
    renderEmphasis(right, d);
    renderGlance(right, d);
    renderShots(found.shots);
    tipButtons(page);
    if (found.friends && found.friends.dataset.pbShown !== appKey) {
      found.friends.dataset.pbShown = appKey;
      if (isLate) triggerFade(found.friends);
    }
    if (found.act) {
      if (found.act.dataset.pbShown !== appKey) {
        found.act.dataset.pbShown = appKey;
        if (isLate) triggerFade(found.act);
      }
      renderAct(found.act);
    }
    if (found.community) renderCommunity(found.community);
    const navChanged = renderNav(page, d, found);

    if (page.dataset.pbReady !== String(d.appid)) page.dataset.pbReady = String(d.appid);
    readyAppId = d.appid;
    if (!root.classList.contains('pb-page-ready')) root.classList.add('pb-page-ready');
    clearGhost();
    bindSpy(page, navChanged);
  }

  let raf = 0;
  let timer = 0;
  let debounceSince = 0;
  function schedule(now = false) {
    if (raf) return;
    const go = () => {
      if (timer) { clearTimeout(timer); timer = 0; }
      debounceSince = 0;
      if (dataBatchTimer) { clearTimeout(dataBatchTimer); dataBatchTimer = 0; }
      raf = requestAnimationFrame(() => { raf = 0; enhance(); });
    };
    if (now) { go(); return; }
    const ts = Date.now();
    if (!debounceSince) debounceSince = ts;
    const remain = Math.max(0, 680 - (ts - debounceSince));
    const wait = Math.min(340, remain);
    if (timer) clearTimeout(timer);
    timer = setTimeout(go, wait);
  }

  let feedT = 0;
  let routeT = 0;
  let fillT = 0;
  let failSafeT = 0;
  let bootMoT = 0;
  let resizeT = 0;
  const onResize = () => {
    for (const s of activeSpies) { s.dirty = true; s.stickyMeasured = false; }
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { resizeT = 0; if (activeAppId) schedule(false); }, 150);
  };
  window.addEventListener('resize', onResize, { passive: true });

  const OWN = '.pb-lib-id-left, .pb-lib-nav, .pb-lib-card, .pb-shots-arrows, .pb-copyline, .pb-act, .pb-act-arrows, .pb-comm-arrows, .pb-page-ghost';
  const RELEVANT_ADDED_SEL = `${SEL.page}, ${SEL.content}, ${SEL.section}, ${SEL.tabs}, ${SEL.shotsTrack}, ${SEL.actGroup}, ${SEL.commRow}, ${GIFT_SEL}, ${SIZE_SEL}, ${SEL.heroReq}, ${SEL.spotReview}, ${SEL.spotSummary}, ${SEL.spotNotice}`;
  const WATCHED_TARGET_SEL = `${SEL.left}, ${SEL.right}, ${SEL.content}, ${SEL.actFeed}, ${SEL.commGrid}, ${SEL.shotsTrack}`;

  let watchedHost = null;
  let pageGhost = null;
  let prevContentNode = null;
  let prevHeroSrc = '';
  let bootMo = null;
  const mo = new MutationObserver((muts) => {
    if (!activeAppId) return;
    // Fast path before initial render: in-memory state check (no findPage / offsetParent!)
    if (readyAppId !== activeAppId) {
      for (let i = 0; i < muts.length; i++) {
        const t = muts[i].target;
        if (t instanceof Element && t.closest(OWN)) continue;
        if (watchedHost) {
          const m = liveMain();
          const c = m ? m.querySelector(SEL.content) : null;
          if (!m || !c) return;
          if (isStaleContent(m, c)) return;
        }
        schedule(true);
        return;
      }
      return;
    }
    // Post-ready: react only to relevant Steam section/content structural mutations (ignore fillAct loading churn)
    for (let i = 0; i < muts.length; i++) {
      const m = muts[i];
      if (!m.addedNodes.length && !m.removedNodes.length) continue;
      const t = m.target;
      if (t instanceof Element && (t.closest(OWN) || t.closest('[data-pb-fill="loading"]'))) continue;
      if (t instanceof Element && (t.matches(WATCHED_TARGET_SEL) || t.closest(SEL.tabs) || [...m.removedNodes].some((n) => n instanceof Element && n.matches(SEL.tabs)))) {
        schedule(false);
        return;
      }
      for (let j = 0; j < m.addedNodes.length; j++) {
        const n = m.addedNodes[j];
        if (n instanceof Element && !n.matches(OWN) && (n.matches(RELEVANT_ADDED_SEL) || n.querySelector(RELEVANT_ADDED_SEL))) {
          schedule(false);
          return;
        }
      }
    }
  });

  function ensureHostObserver() {
    const host = document.querySelector(SEL.host);
    if (host) {
      if (bootMo) { bootMo.disconnect(); bootMo = null; }
      if (bootMoT) { clearTimeout(bootMoT); bootMoT = 0; }
      if (host !== watchedHost) {
        mo.disconnect();
        mo.observe(host, { childList: true, subtree: true });
        watchedHost = host;
      }
      return true;
    }
    if (!bootMo && document.body) {
      bootMo = new MutationObserver(() => {
        if (document.querySelector(SEL.host)) {
          ensureHostObserver();
          if (activeAppId) schedule(true);
        }
      });
      bootMo.observe(document.body, { childList: true, subtree: true });
      // Fail-safe: never leave a document.body observer running forever if SEL.host was rehashed
      bootMoT = setTimeout(() => {
        bootMoT = 0;
        if (bootMo) { bootMo.disconnect(); bootMo = null; }
        if (!document.querySelector(SEL.host)) root.classList.remove('pb-lib', 'pb-game-route', 'pb-page-ready');
      }, 15000);
    }
    return false;
  }

  // A game that starts, stops or finishes installing changes hours, achievements and buttons while the page stays open.
  // Steam's hours arrive a few seconds after the game closes, hence the second look.
  let lifeReg = null;
  let dlReg = null;
  let dlDone = null;
  const appTimers = new Set();
  function appsChanged(appid, delays) {
    for (const ms of delays) {
      const tid = setTimeout(() => {
        appTimers.delete(tid);
        if (appid && appid === activeAppId) {
          goodUntil.set(`ach${appid}`, 1);
          dropIfOld(achCache, 'ach', appid);
        }
        if (activeAppId) schedule(false);
        window.dispatchEvent(new Event('pb-apps-changed'));
      }, ms);
      appTimers.add(tid);
    }
  }
  const onAppLifetime = (e) => { if (Number(e?.unAppID)) appsChanged(Number(e.unAppID), e.bRunning ? [800] : [1500, 12000]); };
  const onDownloadItems = (_, groups) => {
    try {
      const done = [...groups].flatMap((g) => g.item_data || []).filter((i) => i.completed).map((i) => i.appid).join();
      const changed = dlDone !== null && done !== dlDone;
      dlDone = done;
      if (changed) appsChanged(0, [800]);
    } catch {}
  };
  function watchApps() {
    try { lifeReg = W.SteamClient?.GameSessions?.RegisterForAppLifetimeNotifications?.(onAppLifetime) || null; } catch {}
    try { dlReg = W.SteamClient?.Downloads?.RegisterForDownloadItems?.(onDownloadItems) || null; } catch {}
  }

  let unlisten = null;
  let boot = 0;
  function onRoute() {
    const id = routeAppId();
    root.classList.toggle('pb-game-route', !!id);
    if (!id) {
      activeAppId = 0;
      readyAppId = 0;
      currentPage = null;
      prevContentNode = null;
      prevHeroSrc = '';
      clearTimeout(routeT);
      clearTimeout(dataBatchTimer);
      clearGhost();
      root.classList.remove('pb-lib', 'pb-page-ready');
      resetPageObservers();
      return;
    }
    if (id === activeAppId && readyAppId === id && currentPage?.isConnected) return;
    const wasGame = activeAppId !== 0;
    const prevPage = (wasGame && currentPage?.isConnected && root.classList.contains('pb-page-ready')) ? currentPage : null;
    if (prevPage) {
      const prevMain = prevPage.closest(SEL.main);
      prevContentNode = prevPage.querySelector(SEL.content);
      prevHeroSrc = findHeroImg(prevMain)?.src || '';
      showGhost(prevPage);
    } else if (!wasGame) {
      prevContentNode = null;
      prevHeroSrc = '';
    }
    activeAppId = id;
    readyAppId = 0;
    currentPage = null;
    if (timer) { clearTimeout(timer); timer = 0; }
    debounceSince = 0;
    clearTimeout(dataBatchTimer);
    dataBatchTimer = 0;
    root.classList.remove('pb-page-ready');
    resetPageObservers();
    ensureHostObserver();
    const scope = liveMain() || ((watchedHost && watchedHost.isConnected) ? watchedHost : document);
    scope.querySelectorAll(`${SEL.page}[data-pb-ready]`).forEach((p) => { if (p.dataset.pbReady !== String(id)) delete p.dataset.pbReady; });
    // Start all data fetches immediately before Steam finishes mounting the DOM
    prefetch(id);
    if (!wasGame && scope.querySelector(SEL.content)) schedule(true);
    clearTimeout(routeT);
    routeT = setTimeout(() => {
      if (activeAppId === id && readyAppId !== id) {
        prevContentNode = null;
        prevHeroSrc = '';
        schedule(true);
      }
    }, 160);
    // Fail-safe: if page/content selectors match nothing after 1.1s (e.g. Steam rehash), reveal & leave stock Steam UI intact
    failSafeT = setTimeout(() => {
      failSafeT = 0;
      if (activeAppId === id && readyAppId !== id) {
        prevContentNode = null;
        prevHeroSrc = '';
        clearGhost();
        root.classList.remove('pb-lib', 'pb-game-route', 'pb-page-ready');
      }
    }, 1100);
  }

  function start() {
    ensureHostObserver();
    watchApps();
    let tries = 0;
    boot = setInterval(() => {
      const h = historyObj();
      if (h?.listen || ++tries > 50) {
        clearInterval(boot);
        boot = 0;
        if (h?.listen) unlisten = h.listen(onRoute);
        onRoute();
      }
    }, 150);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });

  window.__PENUMBRA_LIB_CLEANUP__ = () => {
    closeGameLinksMenu();
    mo.disconnect();
    giftMo.disconnect();
    bootMo?.disconnect();
    ro.disconnect();
    roShots.disconnect();
    if (boot) clearInterval(boot);
    if (timer) clearTimeout(timer);
    if (raf) cancelAnimationFrame(raf);
    clearTimeout(feedT);
    stopFillAct();
    clearTimeout(routeT);
    clearTimeout(failSafeT);
    clearTimeout(bootMoT);
    clearTimeout(dataBatchTimer);
    clearTimeout(resizeT);
    clearTimeout(heightSaveT);
    heightSaveT = 0;
    delete window.__PENUMBRA_LIB_SEL__;
    delete window.__PENUMBRA_LIB_SELFCHECK__;
    for (const tid of achRetryTimers) clearTimeout(tid);
    achRetryTimers.clear();
    for (const tid of appTimers) clearTimeout(tid);
    appTimers.clear();
    try { lifeReg?.unregister?.(); } catch {}
    try { dlReg?.unregister?.(); } catch {}
    try { unlisten?.(); } catch {}
    for (const s of activeSpies) s.off?.();
    activeSpies.clear();
    document.querySelectorAll(OWN).forEach((el) => el.remove());
    pageGhost = null;
    prevContentNode = null;
    prevHeroSrc = '';
    root.classList.remove('pb-lib', 'pb-game-route', 'pb-page-ready');
    delete root.dataset.pbJs;
    document.querySelectorAll('[data-pb-ready]').forEach((p) => delete p.dataset.pbReady);
    window.removeEventListener('resize', onResize);
  };
})();
