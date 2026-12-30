/* Penumbra — Library Home Dashboard (js/penumbra-home.js)
   100% own code: Hero Bento ("Continue Playing" + "Last 2 Weeks" Replay card)
   and "Recently Played" vertical capsule strip above Steam's native shelves.
   Data: Steam appStore (window.opener). Zero setInterval polling, zero broad
   document.body MutationObserver, safe escaping + bracket access for Millennium. */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (/GamepadUIPopupWindowBody|_1UJDmU3N-pkv7oTJ_Zf9nK|_68Ebf3RFJvI-|OverlayPopupBody/i.test(document.body?.className || '')) return;

  try { window.__PB_HOME_CLEANUP__?.(); } catch {}

  const HOME_SEL = Object.freeze({
    host: '._5vCM-W9orgY-',
    libraryHome: '.LibraryHome',
    scrollInner: '.InnerContainer',
    whatsNewShelf: '.txLryFC2Jig-',
  });
  window.__PENUMBRA_HOME_SEL__ = HOME_SEL;

  const getW = () => { try { return window.opener?.appStore ? window.opener : window; } catch { return window; } };
  const getShell = () => { try { return window.opener?.SteamUIStore ? window.opener : getW(); } catch { return window; } };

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

  const I18N = Object.freeze({
    en: Object.freeze({
      continuePlaying: 'Continue Playing',
      running: 'Running',
      installed: 'Installed',
      inLibrary: 'In Library',
      play: 'Play',
      stop: 'Stop',
      stopSure: 'Confirm?',
      stopWarn: 'Unsaved progress will be lost',
      install: 'Install',
      gamePage: 'Game Page',
      lastTwoWeeks: 'Last 2 Weeks',
      replayTag: 'Library Pulse',
      hoursUnit: 'hours played',
      minsUnit: 'minutes played',
      noRecentPlay: 'No recent activity',
      topGamePrefix: 'Top:',
      totalHoursLbl: 'Total hours',
      games2w: 'Games (2w)',
      installedLbl: 'Installed',
      libraryTotal: 'Library Total',
      recentlyPlayed: 'Recently Played',
      totalPlaytime: (h) => `${h} total`,
      neverPlayed: 'Not played yet',
      today: 'Today',
      yesterday: 'Yesterday',
      daysAgo: (n) => `${n} days ago`,
      weeksAgo: (n) => `${n} weeks ago`,
    }),
    it: Object.freeze({
      continuePlaying: 'Continua a giocare',
      running: 'In esecuzione',
      installed: 'Installato',
      inLibrary: 'In libreria',
      play: 'Gioca',
      stop: 'Ferma',
      stopSure: 'Confermi?',
      stopWarn: 'I progressi non salvati andranno persi',
      install: 'Installa',
      gamePage: 'Pagina gioco',
      lastTwoWeeks: 'Ultime 2 settimane',
      replayTag: 'Attività libreria',
      hoursUnit: 'ore giocate',
      minsUnit: 'minuti giocati',
      noRecentPlay: 'Nessuna attività recente',
      topGamePrefix: 'Top:',
      totalHoursLbl: 'Ore totali',
      games2w: 'Giochi (2 sett)',
      installedLbl: 'Installati',
      libraryTotal: 'Totale libreria',
      recentlyPlayed: 'Giocati di recente',
      totalPlaytime: (h) => `${h} totali`,
      neverPlayed: 'Mai avviato',
      today: 'Oggi',
      yesterday: 'Ieri',
      daysAgo: (n) => `${n} giorni fa`,
      weeksAgo: (n) => `${n} settimane fa`,
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const DIGITS_RE = /^\d+$/;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const validId = (v) => { const s = String(v ?? ''); return DIGITS_RE.test(s) ? s : ''; };
  const safeImgUrl = (u) => {
    if (typeof u !== 'string' || !u) return '';
    try {
      const p = new URL(u, location.origin);
      if (p.protocol === 'https:' || (p.protocol === 'http:' && p.hostname === 'steamloopback.host')) return p.href;
    } catch {}
    return '';
  };

  const ICON = Object.freeze({
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l11-7z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg>',
    page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
  });

  const CDN = (id) => `https://shared.steamstatic.com/store_item_assets/steam/apps/${id}`;
  const fmtPlaytime = (minutes) => {
    const m = Math.max(0, Number(minutes) || 0);
    if (m <= 0) return '0 h';
    if (m < 60) return `${Math.round(m)} min`;
    const h = m / 60;
    return `${h >= 100 ? Math.round(h).toLocaleString(LOCALE) : (Math.round(h * 10) / 10).toLocaleString(LOCALE)} h`;
  };
  const dateFmtShort = (() => { try { return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }); } catch { return null; } })();
  const dateFmtFull = (() => { try { return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return null; } })();
  const fmtRelativeDate = (rt) => {
    const ts = Number(rt) || 0;
    if (ts <= 0) return '';
    const now = Date.now();
    // Calendar days, not 24-hour blocks: last night is "yesterday" even if it was 8 hours ago
    const midnight = (ms) => new Date(ms).setHours(0, 0, 0, 0);
    const diffDays = Math.round((midnight(now) - midnight(ts * 1000)) / 86400000);
    if (diffDays <= 0) return t('today');
    if (diffDays === 1) return t('yesterday');
    if (diffDays < 14) return t('daysAgo')(diffDays);
    if (diffDays < 42) return t('weeksAgo')(Math.floor(diffDays / 7));
    try {
      const d = new Date(ts * 1000);
      const sameYear = d.getFullYear() === new Date(now).getFullYear();
      const fmt = sameYear ? dateFmtShort : dateFmtFull;
      return fmt ? fmt.format(d) : '';
    } catch { return ''; }
  };

  function execSteamUrl(steamUrl) {
    try {
      const urlApi = getShell().SteamClient?.['URL'] || window.SteamClient?.['URL'];
      if (urlApi && typeof urlApi.ExecuteSteamURL === 'function') urlApi.ExecuteSteamURL(steamUrl);
    } catch {}
  }

  function stopApp(appid) {
    const id = validId(appid);
    if (!id) return;
    try {
      const gameId = getW().appStore?.GetAppOverviewByAppID?.(Number(id))?.GetGameID?.() || id;
      getShell().SteamClient?.Apps?.TerminateApp?.(String(gameId), false);
    } catch {}
  }

  function openGameDetails(appid) {
    const id = validId(appid);
    if (!id) return;
    try {
      const hist = historyObj();
      if (hist && typeof hist.push === 'function') {
        hist.push(`/library/app/${id}`);
        return;
      }
    } catch {}
    execSteamUrl(`steam://nav/games/details/${id}`);
  }

  function historyObj() {
    try {
      return getShell().SteamUIStore?.WindowStore?.SteamUIWindows?.find((i) => i.BrowserWindow === window)?.m_history || null;
    } catch { return null; }
  }

  const currentRoute = () => {
    try { return String(historyObj()?.location?.pathname || ''); } catch { return ''; }
  };

  const isHomeRoute = () => {
    const p = currentRoute();
    if (!p) return Boolean(document.querySelector(HOME_SEL.libraryHome));
    return /^\/library\/(?:home\/?)?$/i.test(p) || p === '/';
  };

  const isInstalled = (app) => {
    if (!app) return false;
    if (app.installed) return true;
    try {
      return Array.isArray(app.per_client_data) && app.per_client_data.some((c) => c && c.installed);
    } catch { return false; }
  };

  const isHidden = (appid) => {
    try { return Boolean(getW().collectionStore?.BIsHidden?.(appid)); } catch { return false; }
  };

  function getAllOwnedGames() {
    const store = getW().appStore;
    if (!store) return [];
    let raw = [];
    try {
      raw = Array.isArray(store.allApps)
        ? store.allApps
        : (typeof store.GetAllApps === 'function' ? store.GetAllApps() : []);
    } catch { return []; }
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const a = raw[i];
      if (!a || Number(a.app_type) !== 1) continue;
      if (a.visible_in_game_list === false) continue;
      if (!validId(a.appid)) continue;
      if (isHidden(a.appid)) continue;
      out.push(a);
    }
    return out;
  }

  function listFromStore(fn, app) {
    try {
      const v = getW().appStore?.[fn]?.(app);
      return Array.isArray(v) ? v : (v ? [v] : []);
    } catch { return []; }
  }

  function heroCandidates(app) {
    const id = validId(app?.appid);
    if (!id) return [];
    const custom = app.rt_custom_image_mtime ? listFromStore('GetCustomHeroImageURLs', app) : [];
    const raw = [
      ...custom,
      ...listFromStore('GetHeroImages', app),
      `${location.origin}/assets/${id}/library_hero.jpg`,
      `${CDN(id)}/library_hero.jpg`,
      `${CDN(id)}/library_hero_2x.jpg`,
    ];
    const seen = new Set();
    const urls = [];
    for (const u of raw) {
      const safe = safeImgUrl(u);
      if (safe && !seen.has(safe)) { seen.add(safe); urls.push(safe); }
    }
    return urls;
  }

  function capsuleCandidates(app) {
    const id = validId(app?.appid);
    if (!id) return [];
    const raw = [
      ...listFromStore('GetCustomVerticalCapsuleURLs', app),
      ...listFromStore('GetCachedVerticalCapsuleURL', app),
      ...listFromStore('GetVerticalCapsuleURLForApp', app),
      ...listFromStore('GetPregeneratedVerticalCapsuleForApp', app),
      `${CDN(id)}/library_600x900.jpg`,
    ];
    const seen = new Set();
    const urls = [];
    for (const u of raw) {
      const safe = safeImgUrl(u);
      if (safe && !seen.has(safe)) { seen.add(safe); urls.push(safe); }
    }
    return urls;
  }

  function loadImgChain(img, urls, onFail) {
    if (!img) return;
    if (!urls.length) { onFail?.(); return; }
    let idx = 0;
    const tryNext = () => {
      if (idx >= urls.length) {
        img.removeEventListener('error', onErr);
        img.removeEventListener('load', onLoad);
        img.removeAttribute('src');
        onFail?.();
        return;
      }
      img.src = urls[idx++];
    };
    const onLoad = () => {
      img.removeEventListener('error', onErr);
      img.removeEventListener('load', onLoad);
      img.classList.add('is-loaded');
    };
    const onErr = () => tryNext();
    img.addEventListener('load', onLoad);
    img.addEventListener('error', onErr);
    tryNext();
  }

  function getRunningAppId() {
    try { return Number(getShell().SteamUIStore?.MainRunningAppID || 0); } catch { return 0; }
  }

  function computeData() {
    const games = getAllOwnedGames();
    if (!games.length) return null;

    const runningId = getRunningAppId();
    let installedCount = 0;
    let totalForeverMin = 0;
    let twoWeekMin = 0;
    let twoWeekGames = 0;
    let top2wGame = null;
    const played = [];

    for (let i = 0; i < games.length; i++) {
      const g = games[i];
      if (isInstalled(g)) installedCount++;
      totalForeverMin += Math.max(0, Number(g.minutes_playtime_forever) || 0);
      const w2 = Number(g.minutes_playtime_last_two_weeks) || 0;
      if (w2 > 0) {
        twoWeekMin += w2;
        twoWeekGames++;
        if (!top2wGame || w2 > (Number(top2wGame.minutes_playtime_last_two_weeks) || 0)) {
          top2wGame = g;
        }
      }
      if ((Number(g.rt_last_time_played) || 0) > 0) played.push(g);
    }

    played.sort((a, b) => (Number(b.rt_last_time_played) || 0) - (Number(a.rt_last_time_played) || 0));

    let hero = (runningId && games.find((g) => Number(g.appid) === runningId)) || played[0] || games.find(isInstalled) || games[0];
    const heroId = Number(hero.appid);

    const recentPool = played.filter((g) => Number(g.appid) !== heroId);
    const recent = (recentPool.length ? recentPool : played).slice(0, 8);

    return {
      hero,
      running: runningId > 0 && runningId === heroId,
      heroInstalled: isInstalled(hero),
      totalForeverMin,
      twoWeekMin,
      twoWeekGames,
      top2wGame,
      installedCount,
      totalCount: games.length,
      recent,
    };
  }

  let lastSig = '';
  let lastMount = null;
  let hostMo = null;
  let bootMo = null;
  let bootMoTimer = 0;
  let attrMo = null;
  let bootTimer = 0;
  let mountTimer = 0;
  let dataRetryTimer = 0;
  let dataRetryCount = 0;
  let unlisten = null;
  let disposed = false;

  function clearMountTimer() {
    if (mountTimer) { clearTimeout(mountTimer); mountTimer = 0; }
  }

  function clearDataRetry() {
    if (dataRetryTimer) { clearTimeout(dataRetryTimer); dataRetryTimer = 0; }
  }

  function disconnectHostMo() {
    if (hostMo) { hostMo.disconnect(); hostMo = null; }
  }

  function disconnectBootMo() {
    if (bootMoTimer) { clearTimeout(bootMoTimer); bootMoTimer = 0; }
    if (bootMo) { bootMo.disconnect(); bootMo = null; }
  }

  function scheduleDataRetry() {
    if (disposed || dataRetryTimer || dataRetryCount >= 8) return;
    const delay = Math.min(4000, 250 * (2 ** dataRetryCount));
    dataRetryCount++;
    dataRetryTimer = setTimeout(() => {
      dataRetryTimer = 0;
      if (!disposed && isHomeRoute() && root.getAttribute('data-aura-home') !== 'steam') {
        renderHome(false);
      }
    }, delay);
  }

  function findHomeAnchor() {
    const libHome = document.querySelector(HOME_SEL.libraryHome);
    if (!libHome) return null;
    return libHome.closest(HOME_SEL.scrollInner) || libHome.parentElement || libHome;
  }

  function removeHome() {
    document.querySelectorAll('.pb-home').forEach((el) => el.remove());
    lastSig = '';
    lastMount = null;
  }

  function renderHome(force = false) {
    if (disposed) return;
    if (root.getAttribute('data-aura-home') === 'steam') {
      removeHome();
      return;
    }
    if (!isHomeRoute()) {
      disconnectHostMo();
      disconnectBootMo();
      clearDataRetry();
      return;
    }
    const anchor = findHomeAnchor();
    if (!anchor) {
      watchHostUntilMounted();
      return;
    }
    disconnectHostMo();
    disconnectBootMo();

    const data = computeData();
    if (!data) {
      scheduleDataRetry();
      return;
    }
    clearDataRetry();
    dataRetryCount = 0;

    const { hero, running, heroInstalled, totalForeverMin, twoWeekMin, twoWeekGames, top2wGame, installedCount, totalCount, recent } = data;
    const heroId = validId(hero.appid);
    const lastRel = fmtRelativeDate(hero.rt_last_time_played);
    const sig = [
      LANG,
      lastRel,
      heroId,
      running ? 1 : 0,
      heroInstalled ? 1 : 0,
      hero.rt_last_time_played || 0,
      hero.minutes_playtime_forever || 0,
      totalForeverMin,
      twoWeekMin,
      twoWeekGames,
      installedCount,
      totalCount,
      recent.map((g) => g.appid).join(','),
    ].join('|');

    const existing = anchor.querySelector(':scope > .pb-home');
    if (existing && !force && sig === lastSig) {
      if (anchor.firstElementChild !== existing) anchor.insertBefore(existing, anchor.firstElementChild);
      return;
    }

    const statusLabel = running
      ? t('running')
      : ((Number(hero.rt_last_time_played) || 0) > 0 && heroInstalled
          ? t('continuePlaying')
          : (heroInstalled ? t('installed') : t('inLibrary')));

    const totalMin = Number(hero.minutes_playtime_forever) || 0;
    const metaParts = [];
    if (lastRel) metaParts.push(lastRel);
    metaParts.push(totalMin > 0 ? t('totalPlaytime')(fmtPlaytime(totalMin)) : t('neverPlayed'));

    let primaryLabel = t('play');
    let primaryIcon = ICON.play;
    let primaryClass = '';
    let primaryAct = `data-steam-url="steam://rungameid/${heroId}"`;
    if (running) {
      primaryLabel = t('stop');
      primaryIcon = ICON.stop;
      primaryClass = ' is-stop';
      primaryAct = `data-stop-app="${heroId}"`;
    } else if (!heroInstalled) {
      primaryLabel = t('install');
      primaryIcon = ICON.install;
      primaryAct = `data-steam-url="steam://install/${heroId}"`;
    }

    const isMinsOnly = twoWeekMin > 0 && twoWeekMin < 60;
    const replayBig = twoWeekMin <= 0
      ? '0'
      : (isMinsOnly
          ? String(Math.round(twoWeekMin))
          : (twoWeekMin / 60 >= 100
              ? Math.round(twoWeekMin / 60).toLocaleString(LOCALE)
              : (Math.round((twoWeekMin / 60) * 10) / 10).toLocaleString(LOCALE)));
    const replayUnit = isMinsOnly ? t('minsUnit') : t('hoursUnit');
    const top2wHtml = top2wGame
      ? `<div class="pb-home-replay-top">${esc(t('topGamePrefix'))} <b>${esc(top2wGame.display_name || '')}</b> · ${esc(fmtPlaytime(top2wGame.minutes_playtime_last_two_weeks))}</div>`
      : `<div class="pb-home-replay-top">${esc(t('noRecentPlay'))}</div>`;

    const recentHtml = recent.length
      ? `<section class="pb-home-recent">
          <div class="pb-home-sec-head">
            <h3 class="pb-home-sec-title">${esc(t('recentlyPlayed'))}</h3>
          </div>
          <div class="pb-home-strip">
            ${recent.map((g) => {
              const id = validId(g.appid);
              const name = g.display_name || `App ${id}`;
              const sub = (Number(g.minutes_playtime_forever) || 0) > 0
                ? fmtPlaytime(g.minutes_playtime_forever)
                : (fmtRelativeDate(g.rt_last_time_played) || t('inLibrary'));
              return `<button type="button" class="pb-home-cap" data-appid="${esc(id)}" title="${esc(name)}" aria-label="${esc(name)}">
                <div class="pb-home-cap-fallback" aria-hidden="true">${esc(name)}</div>
                <img alt="" decoding="async" loading="lazy">
                <div class="pb-home-cap-overlay">
                  <b>${esc(name)}</b>
                  <span>${esc(sub)}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
        </section>`
      : '';

    const el = existing || document.createElement('section');
    el.className = 'pb-home';
    el.setAttribute('aria-label', 'Penumbra Library Home');
    el.innerHTML = `
      <div class="pb-home-bento">
        <article class="pb-home-hero">
          <img class="pb-home-hero-art" alt="" decoding="async">
          <div class="pb-home-hero-body">
            <span class="pb-home-pill${running ? ' is-running' : ''}">${esc(statusLabel)}</span>
            <h2 class="pb-home-hero-title">${esc(hero.display_name || `App ${heroId}`)}</h2>
            <div class="pb-home-hero-meta">${esc(metaParts.join(' · '))}</div>
            <div class="pb-home-actions">
              <button type="button" class="pb-home-btn pb-home-btn-play${primaryClass}" ${primaryAct}>${primaryIcon}<span>${esc(primaryLabel)}</span></button>
              <button type="button" class="pb-home-btn pb-home-btn-ghost" data-open-app="${esc(heroId)}">${ICON.page}<span>${esc(t('gamePage'))}</span></button>
            </div>
          </div>
        </article>
        <aside class="pb-home-replay">
          <div class="pb-home-replay-head">
            <span class="pb-home-replay-eyebrow">${esc(t('lastTwoWeeks'))}</span>
            <span class="pb-home-replay-badge">${esc(t('replayTag'))}</span>
          </div>
          <div class="pb-home-replay-main">
            <div class="pb-home-replay-stat"><strong>${esc(replayBig)}</strong> <span>${esc(replayUnit)}</span></div>
            ${top2wHtml}
          </div>
          <div class="pb-home-metrics">
            <div class="pb-home-metric"><b>${esc(fmtPlaytime(totalForeverMin))}</b><small>${esc(t('totalHoursLbl'))}</small></div>
            <div class="pb-home-metric"><b>${esc(twoWeekGames.toLocaleString(LOCALE))}</b><small>${esc(t('games2w'))}</small></div>
            <div class="pb-home-metric"><b>${esc(installedCount.toLocaleString(LOCALE))}</b><small>${esc(t('installedLbl'))}</small></div>
            <div class="pb-home-metric"><b>${esc(totalCount.toLocaleString(LOCALE))}</b><small>${esc(t('libraryTotal'))}</small></div>
          </div>
        </aside>
      </div>
      ${recentHtml}`;

    if (!existing) anchor.insertBefore(el, anchor.firstElementChild);
    else if (anchor.firstElementChild !== el) anchor.insertBefore(el, anchor.firstElementChild);

    el.querySelectorAll('[data-open-app]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGameDetails(btn.getAttribute('data-open-app'));
      });
    });

    // Wire action buttons safely (no inline handlers)
    el.querySelectorAll('[data-steam-url]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const u = btn.getAttribute('data-steam-url');
        if (u && u.startsWith('steam://')) execSteamUrl(u);
      });
    });

    let armedAt = 0;
    // Stopping a game can lose progress, so it takes a second click (Steam asks too)
    el.querySelector('[data-stop-app]')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const btn = e.currentTarget;
      const label = btn.querySelector('span');
      if (btn.classList.contains('is-confirm')) {
        // The second half of a double click is not an answer
        if (Date.now() - armedAt > 500) stopApp(btn.getAttribute('data-stop-app'));
        return;
      }
      armedAt = Date.now();
      btn.classList.add('is-confirm');
      btn.title = t('stopWarn');
      label.textContent = t('stopSure');
      setTimeout(() => {
        btn.classList.remove('is-confirm');
        btn.removeAttribute('title');
        label.textContent = t('stop');
      }, 4000);
    });

    // Wire hero artwork fallback chain
    const heroImg = el.querySelector('.pb-home-hero-art');
    loadImgChain(heroImg, heroCandidates(hero));

    // Wire recent capsules & click navigation
    const capBtns = el.querySelectorAll('.pb-home-cap');
    capBtns.forEach((btn, i) => {
      const g = recent[i];
      if (!g) return;
      const id = validId(g.appid);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGameDetails(id);
      });
      const img = btn.querySelector('img');
      const fallback = btn.querySelector('.pb-home-cap-fallback');
      loadImgChain(img, capsuleCandidates(g), () => { if (fallback) fallback.style.opacity = '1'; });
      if (fallback) {
        img.addEventListener('load', () => { fallback.style.opacity = '0'; }, { once: true });
      }
    });

    lastSig = sig;
    lastMount = el;
  }

  function watchHostUntilMounted() {
    if (disposed || !isHomeRoute() || root.getAttribute('data-aura-home') === 'steam') return;
    const scope = document.querySelector(HOME_SEL.host);
    if (scope) {
      disconnectBootMo();
      if (hostMo) return;
      hostMo = new MutationObserver(() => {
        if (findHomeAnchor()) {
          disconnectHostMo();
          clearMountTimer();
          renderHome(false);
        }
      });
      hostMo.observe(scope, { childList: true, subtree: true });
      clearMountTimer();
      mountTimer = setTimeout(() => {
        mountTimer = 0;
        disconnectHostMo();
      }, 10000);
      return;
    }
    if (!bootMo && document.body) {
      bootMo = new MutationObserver(() => {
        if (!document.querySelector(HOME_SEL.host)) return;
        disconnectBootMo();
        if (isHomeRoute() && root.getAttribute('data-aura-home') !== 'steam') renderHome(false);
      });
      bootMo.observe(document.body, { childList: true, subtree: true });
      bootMoTimer = setTimeout(() => {
        bootMoTimer = 0;
        disconnectBootMo();
      }, 15000);
    }
  }

  function onRoute() {
    if (disposed) return;
    clearMountTimer();
    clearDataRetry();
    dataRetryCount = 0;
    if (!isHomeRoute()) {
      disconnectHostMo();
      disconnectBootMo();
      return;
    }
    if (root.getAttribute('data-aura-home') === 'steam') {
      removeHome();
      return;
    }
    renderHome(false);
    if (!findHomeAnchor()) {
      mountTimer = setTimeout(() => {
        mountTimer = 0;
        if (isHomeRoute()) renderHome(false);
      }, 180);
    }
  }

  function startHistory(attempt = 0) {
    if (disposed) return;
    const h = historyObj();
    if (h?.listen) {
      unlisten = h.listen(onRoute);
      onRoute();
      return;
    }
    if (attempt < 20) {
      const delay = Math.min(800, 120 + attempt * 80);
      bootTimer = setTimeout(() => startHistory(attempt + 1), delay);
    } else {
      onRoute();
    }
  }

  function bindAttrObserver() {
    if (attrMo || disposed) return;
    attrMo = new MutationObserver(() => {
      if (root.getAttribute('data-aura-home') === 'steam') removeHome();
      else if (isHomeRoute()) renderHome(false);
    });
    attrMo.observe(root, { attributes: true, attributeFilter: ['data-aura-home'] });
  }

  const onPopState = () => onRoute();
  window.addEventListener('popstate', onPopState, { passive: true });
  // Sent by penumbra-library.js when a game starts, stops or finishes installing. renderHome redraws only if something changed.
  const onAppsChanged = () => { if (!disposed && isHomeRoute()) renderHome(false); };
  window.addEventListener('pb-apps-changed', onAppsChanged);
  window.addEventListener('focus', onAppsChanged);

  window.__PENUMBRA_HOME_SELFCHECK__ = () => {
    const onHome = isHomeRoute();
    const results = {};
    const required = new Set(['host', 'libraryHome', 'scrollInner']);
    const missingRequired = [];
    for (const [k, sel] of Object.entries(HOME_SEL)) {
      const count = document.querySelectorAll(sel).length;
      const req = onHome && required.has(k);
      results[k] = { sel, count, required: req, ok: count > 0 || !req };
      if (req && count === 0) missingRequired.push(k);
    }
    const mounted = Boolean(document.querySelector('.pb-home'));
    return {
      surface: 'library-home',
      onHome,
      mounted,
      mode: root.getAttribute('data-aura-home') || 'bento',
      ok: missingRequired.length === 0,
      missingRequired,
      results,
    };
  };

  window.__PB_HOME_CLEANUP__ = () => {
    disposed = true;
    clearMountTimer();
    clearDataRetry();
    if (bootTimer) { clearTimeout(bootTimer); bootTimer = 0; }
    disconnectHostMo();
    disconnectBootMo();
    if (attrMo) { attrMo.disconnect(); attrMo = null; }
    try { unlisten?.(); } catch {}
    unlisten = null;
    window.removeEventListener('popstate', onPopState);
    window.removeEventListener('pb-apps-changed', onAppsChanged);
    window.removeEventListener('focus', onAppsChanged);
    removeHome();
    delete window.__PENUMBRA_HOME_SEL__;
    delete window.__PENUMBRA_HOME_SELFCHECK__;
  };

  bindAttrObserver();
  if (document.body) startHistory(0);
  else document.addEventListener('DOMContentLoaded', () => startHistory(0), { once: true });
})();
