/* Penumbra — store /app/<id>/ page: rebuilds Steam's native page in the profile language
   (identity header, pill nav, stat card, glass cards). Native nodes are MOVED, never cloned,
   so Steam's own scripts (cart, wishlist, carousel, reviews) keep working. */
(() => {
  'use strict';
  if (location.hostname !== 'store.steampowered.com' || !/^\/app\/\d+/.test(location.pathname)) return;
  if (window.__PB_APP__) return;
  window.__PB_APP__ = true;

  const root = document.documentElement;
  const LANG = (() => {
    let raw = '';
    try { raw = root.lang || navigator.language || ''; } catch {}
    return /^it/i.test(String(raw)) ? 'it' : 'en';
  })();
  const LOCALE = LANG === 'it' ? 'it-IT' : 'en-US';
  const I18N = Object.freeze({
    en: Object.freeze({
      inLibrary: 'In your library',
      notAvailable: 'Not yet available',
      notForSale: 'Not available for purchase',
      play: 'Play',
      playFree: 'Play free',
      buy: 'Buy',
      wishlist: 'Wishlist',
      played: 'played',
      lastTwoWeeks: 'last 2 weeks',
      ofReviews: (n) => `of ${n} reviews`,
      positive: 'positive',
      reviews: 'reviews',
      last30Days: 'last 30 days',
      achievements: 'achievements',
      unmuteTrailer: 'Unmute trailer',
      muteTrailer: 'Mute trailer',
      pauseTrailer: 'Pause trailer',
      playTrailer: 'Play trailer',
      close: 'Close',
      prev: 'Previous',
      next: 'Next',
      trailers: 'Trailers',
      screenshots: 'Screenshots',
      youSave: 'You save',
      onSale: 'On sale',
      ends: 'Ends',
      endsIn: (v) => `in ${v}`,
      historicalLow: 'Historical low',
      lowestEver: 'Lowest price ever',
      seenOn: (at, d, n) => `${at ? 'already seen' : 'seen'} on ${d}${n > 1 ? ` · ${n} times` : ''}`,
      yourActivity: 'Your activity',
      media: 'Media',
      aboutGame: 'About this game',
      sysReq: 'System requirements',
      overview: 'Overview',
      info: 'Info',
      requirements: 'Requirements',
      reviewsNav: 'Reviews',
      similar: 'Similar',
    }),
    it: Object.freeze({
      inLibrary: 'Nella tua libreria',
      notAvailable: 'Non ancora disponibile',
      notForSale: 'Non acquistabile',
      play: 'Gioca',
      playFree: 'Gioca gratis',
      buy: 'Acquista',
      wishlist: 'Lista dei desideri',
      played: 'giocate',
      lastTwoWeeks: 'ultime 2 sett.',
      ofReviews: (n) => `di ${n} recensioni`,
      positive: 'positive',
      reviews: 'recensioni',
      last30Days: 'ultimi 30 giorni',
      achievements: 'achievement',
      unmuteTrailer: 'Attiva audio trailer',
      muteTrailer: 'Disattiva audio trailer',
      pauseTrailer: 'Metti in pausa trailer',
      playTrailer: 'Riproduci trailer',
      close: 'Chiudi',
      prev: 'Precedente',
      next: 'Successivo',
      trailers: 'Trailer',
      screenshots: 'Screenshot',
      youSave: 'Risparmi',
      onSale: 'In offerta',
      ends: 'Scadenza',
      endsIn: (v) => `tra ${v}`,
      historicalLow: 'Minimo storico',
      lowestEver: 'Prezzo più basso di sempre',
      seenOn: (at, d, n) => `${at ? 'già visto' : 'visto'} il ${d}${n > 1 ? ` · ${n} volte` : ''}`,
      yourActivity: 'La tua attività',
      media: 'Media',
      aboutGame: 'Informazioni sul gioco',
      sysReq: 'Requisiti di sistema',
      overview: 'Panoramica',
      info: 'Info',
      requirements: 'Requisiti',
      reviewsNav: 'Recensioni',
      similar: 'Simili',
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;
  const appid = location.pathname.split('/')[2] || '';
  if (!/^\d+$/.test(appid)) return;
  root.classList.add('pb-app');

  // Central selector map for Store /app/ page + sub-nav + reviews (all stable web hooks + optional hashed review/subnav hooks)
  const APP_SEL = Object.freeze({
    pageContainer: '.page_content_ctn',
    appTitle: '#appHubAppName, .apphub_AppName',
    purchaseArea: '#game_area_purchase',
    glance: '.glance_ctn',
    subNav: '[data-featuretarget="store-menu-v7"] [role="navigation"].Panel',
    subNavSearch: '[role="navigation"].Panel form[role="search"]',
    reviewsRoot: '#app_reviews_hash',
    reviewsSummaryPanel: '#app_reviews_hash .d57g2l1FXWk-',
    reviewsCard: '#app_reviews_hash ._4rFF1L9jPC8-',
    reviewsFilterBar: '#app_reviews_hash .nS3iAoyO-XI-',
    reviewsVerdictBadge: '#app_reviews_hash .PaJFVCJu0g0- .H2acnhvyOf8-',
    reviewsVoteBtn: '#app_reviews_hash .kJdKC3epVXw-',
  });
  const APP_REQUIRED = new Set(['pageContainer', 'appTitle', 'subNav', 'subNavSearch']);
  let pbDev = false;
  try { pbDev = sessionStorage.getItem('pb-dev') === '1'; } catch {}
  if (pbDev) window.__PENUMBRA_APP_SEL__ = APP_SEL;
  const appSelfCheck = () => {
    const results = {};
    const missingRequired = [];
    for (const [key, sel] of Object.entries(APP_SEL)) {
      const count = document.querySelectorAll(sel).length;
      const required = APP_REQUIRED.has(key);
      results[key] = { sel, count, required, ok: count > 0 || !required };
      if (required && count === 0) missingRequired.push(key);
    }
    return { surface: 'store-app-page', appid, ok: missingRequired.length === 0, missingRequired, results };
  };
  if (pbDev) window.__PENUMBRA_APP_SELFCHECK__ = appSelfCheck;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const txt = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const safeImgUrl = (u) => {
    if (typeof u !== 'string' || !u) return '';
    try {
      const p = new URL(u, location.href);
      if (p.protocol === 'https:' || (p.protocol === 'http:' && p.hostname === 'steamloopback.host')) return p.href;
    } catch {}
    return '';
  };
  const safeHttpsUrl = (u) => {
    if (typeof u !== 'string' || !u) return '';
    try {
      const p = new URL(u, location.href);
      if (p.protocol === 'https:') return p.href;
    } catch {}
    return '';
  };
  const h = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const wrap = (cls, node) => {
    const e = h('div', cls);
    e.append(node);
    return e;
  };
  const step = (fn) => {
    try {
      return fn();
    } catch (err) {
      console.warn('[Penumbra] app step failed:', err);
    }
  };
  const firstOk = (urls) =>
    new Promise((res) => {
      const next = (i) => {
        if (i >= urls.length) return res(null);
        const im = new Image();
        im.onload = () => (im.naturalWidth > 8 ? res(urls[i]) : next(i + 1));
        im.onerror = () => next(i + 1);
        im.src = urls[i];
      };
      next(0);
    });

  const ICON = {
    over: '<svg viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h12"/></svg>',
    media: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>',
    buy: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    req: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    rev: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    more: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    muted: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  };

  function reviewRow(row) {
    if (!row) return null;
    const sum = $('.game_review_summary', row);
    const tip = row.getAttribute('data-tooltip-html') || sum?.getAttribute('data-tooltip-html') || '';
    // Turkish writes "%95"; French and Finnish group thousands with a space ("8 974")
    const pct = tip.match(/\d{1,3}(?=\s?%)|(?<=%\s?)\d{1,3}/)?.[0];
    const cnt = (txt($('.responsive_hidden', row)) || tip).match(/\d(?:[\d.,\s]*\d)?/);
    const tone = (sum?.className.match(/positive|mixed|negative/) || [pct ? (pct >= 70 ? 'positive' : pct >= 40 ? 'mixed' : 'negative') : 'none'])[0];
    row.dataset.pbTone = tone;
    return {
      label: txt(sum),
      pct: pct ? Number(pct) : null,
      count: cnt ? cnt[0] : '',
      tone,
    };
  }

  function readData() {
    const rows = $$('#userReviews .user_reviews_summary_row');
    const allRow = rows.find((r) => r.hasAttribute('itemprop')) || rows[rows.length - 1];
    rows.forEach(reviewRow);
    // Bundles can come first ("complete your collection") and Steam recalculates their price after load: never the game's price
    const boxes = $$('#game_area_purchase .game_area_purchase_game').filter((b) => !b.closest('.demo_above_purchase'));
    const box = boxes.find((b) => !b.closest('[data-ds-bundleid]')) || boxes[0];
    const ach = txt($('#achievement_block .block_title')).match(/\d[\d.]*/);
    const headerImg = $('.game_header_image_full')?.src || '';
    const final = box ? txt($('.discount_final_price', box)) || txt($('.game_purchase_price', box)) : '';
    const priced = box?.querySelector('[data-price-final]');
    const until = box ? $('.game_purchase_discount_countdown', box) : null;
    const hours = txt($('.hours_played'));
    const soon = Boolean($('#game_area_purchase .game_area_comingsoon'));
    return {
      name: txt($(APP_SEL.appTitle)) || document.title.replace(/ su Steam$| on Steam$/, ''),
      devs: $$('#developers_list a').map(txt).filter(Boolean),
      date: txt($('.release_date .date')),
      tags: $$('.glance_tags a.app_tag').map(txt).filter(Boolean).slice(0, 3),
      all: reviewRow(allRow),
      recent: rows.length > 1 && allRow !== rows[0] ? reviewRow(rows[0]) : null,
      meta: txt($('#game_area_metascore .score')),
      ach: ach ? ach[0] : '',
      owned: Boolean($('.game_area_already_owned')),
      // Hours have a decimal: skips the "2" of "last 2 weeks", which some languages write before them
      hours: hours.match(/\d[\d.,]*[.,]\d+/g) || hours.match(/\d[\d.,]*/g) || [],
      final,
      // Steam's own free-game block, or a price of 0; the words are only a fallback
      free: Boolean(box?.querySelector('#freeGameBtn, [id^="game_area_purchase_section_free_"]')) || (priced ? Number(priced.dataset.priceFinal) === 0 : /grat|free/i.test(final)),
      soon,
      // Nothing to buy and no release ahead: withdrawn, or not sold in this country (Steam's notice says which)
      gone: !boxes.length && !soon,
      orig: box ? txt($('.discount_original_price', box)) : '',
      pct: box ? txt($('.discount_pct', box)) : '',
      until: txt(until),
      // In the last two days Steam counts down in this span; its script fills it later than this read
      clock: until?.querySelector('[id*="_countdown_"]') || null,
      buyBtn: box ? $('.btn_addtocart a, a.btn_green_steamui', box) : null,
      headerImg,
      base: headerImg ? headerImg.split('?')[0].replace(/[^/]*$/, '') : '',
    };
  }

  function buildHeader(d) {
    const head = h('header', 'pb-id');
    const cap = h('div', 'pb-cap');
    const safeHeaderImg = safeImgUrl(d.headerImg);
    if (safeHeaderImg) cap.style.setProperty('--pb-cap-fallback', `url(${JSON.stringify(safeHeaderImg)})`);
    const cdn = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/`;
    const capUrls = [d.base, cdn].filter(Boolean).map((b) => safeImgUrl(b + 'library_600x900.jpg')).filter(Boolean);
    firstOk([...new Set(capUrls)]).then((u) => {
      if (u) cap.append(Object.assign(new Image(), { src: u, alt: '' }));
      else cap.classList.add('is-wide');
    });

    const main = h('div', 'pb-id-main');
    const crumbs = $('.page_title_area .breadcrumbs');
    if (crumbs) main.append(wrap('pb-crumbs', crumbs));
    main.append(h('h1', 'pb-title', esc(d.name)));
    const meta = [d.devs.slice(0, 2).join(', '), d.date].filter(Boolean).join(' · ');
    if (meta) main.append(h('div', 'pb-meta', esc(meta)));
    const chips = h('div', 'pb-chips');
    if (d.all?.label) {
      chips.append(
        h('span', `pb-chip pb-chip-rev is-${d.all.tone}`, `<i></i>${esc(d.all.label)}${d.all.pct != null ? ` · ${d.all.pct}%` : ''}`)
      );
    }
    for (const t of d.tags) chips.append(h('span', 'pb-chip', esc(t)));
    if (chips.childElementCount) main.append(chips);

    const buy = h('aside', 'pb-buy pb-card');
    const price = h('div', 'pb-price');
    if (d.owned) price.innerHTML = `<span class="pb-k">${esc(t('inLibrary'))}</span>`;
    else if (d.final) {
      if (d.pct) price.innerHTML = `<span class="pb-badge">${esc(d.pct)}</span>` + (d.orig ? `<s>${esc(d.orig)}</s>` : '');
    } else if (d.soon || d.gone) price.innerHTML = `<span class="pb-k">${esc(t(d.soon ? 'notAvailable' : 'notForSale'))}</span>`;
    if (price.innerHTML) buy.append(price);

    const row = h('div', 'pb-cta-row');
    const cta = h('a', 'pb-cta');
    if (d.owned) {
      cta.href = `steam://run/${appid}`;
      cta.innerHTML = `${ICON.play}<span>${esc(t('play'))}</span>`;
    } else if (d.final) {
      const { free } = d;
      cta.href = '#pb-sec-buy';
      cta.innerHTML = `${ICON.cart}<span>${esc(free ? t('playFree') : t('buy'))}</span>` + (free ? '' : `<b class="pb-cta-price">${esc(d.final)}</b>`);
      cta.addEventListener('click', (e) => {
        e.preventDefault();
        if (free && d.buyBtn) d.buyBtn.click();
        else $('#pb-sec-buy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      cta.href = '#';
      cta.innerHTML = `${ICON.heart}<span>${esc(t('wishlist'))}</span>`;
      cta.addEventListener('click', (e) => {
        e.preventDefault();
        $('#add_to_wishlist_area a')?.click();
      });
    }
    const wishSrc = $('#add_to_wishlist_area a');
    // Without a price the button is only a shortcut to Steam's wishlist link: a withdrawn game may not have one
    if (d.owned || !d.gone || wishSrc) row.append(cta);
    if (wishSrc && !d.owned) {
      const heart = h('button', 'pb-sq', ICON.heart);
      heart.type = 'button';
      heart.title = t('wishlist');
      const okEl = $('#add_to_wishlist_area_success');
      // Check inline style / hidden rather than computed display because .pb-queue hides okEl with display:none !important
      const sync = () => {
        const on = Boolean(okEl && !okEl.hidden && okEl.style.display !== 'none');
        heart.classList.toggle('is-on', on);
        heart.setAttribute('aria-pressed', on ? 'true' : 'false');
      };
      heart.addEventListener('click', () => {
        (heart.classList.contains('is-on') ? $('#add_to_wishlist_area_success a') : wishSrc)?.click();
        setTimeout(sync, 600);
        setTimeout(sync, 1800);
      });
      if (okEl) new MutationObserver(sync).observe(okEl, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
      sync();
      row.append(heart);
    }
    if (row.childElementCount) buy.append(row);
    const queue = $('#queueActionsCtn');
    if (queue) buy.append(wrap('pb-queue', queue));

    head.append(cap, main, wrap('pb-buycol', buy));
    return head;
  }

  function navStats(d) {
    const items = [];
    if (d.owned && d.hours.length) {
      items.push([`${d.hours[d.hours.length - 1]} h`, t('played'), true]);
      if (d.hours.length > 1) items.push([`${d.hours[0]} h`, t('lastTwoWeeks')]);
    }
    if (d.all?.pct != null) items.push([`${d.all.pct}%`, d.all.count ? t('ofReviews')(d.all.count) : t('positive'), false, d.all.tone]);
    else if (d.all?.count) items.push([d.all.count, t('reviews')]);
    if (d.recent?.pct != null) items.push([`${d.recent.pct}%`, t('last30Days'), false, d.recent.tone]);
    if (d.meta) items.push([d.meta, 'Metacritic']);
    if (d.ach) items.push([d.ach, t('achievements')]);
    if (!items.length) return null;
    return h(
      'div',
      'pb-nav-stats',
      items
        .slice(0, 4)
        .map(([v, l, a, t]) => `<div class="pb-num${a ? ' is-accent' : ''}${t ? ` is-${t}` : ''}"><b>${esc(v)}</b><span>${esc(l)}</span></div>`)
        .join('')
    );
  }

  const SELF = document.currentScript?.src || [...document.scripts].find((x) => /\/js\/penumbra-app\.js/.test(x.src))?.src || '';
  const loadHls = () =>
    (window.__pbHls ??= new Promise((resolve) => {
      if (window.Hls?.isSupported?.()) return resolve(window.Hls);
      if (!SELF) return resolve(null);
      const sc = document.createElement('script');
      sc.src = new URL('../vendor/hls/hls.min.js', SELF).href;
      sc.onload = () => resolve(window.Hls?.isSupported?.() ? window.Hls : null);
      sc.onerror = () => resolve(null);
      document.head.append(sc);
    }));

  const urlsOf = (v, out = []) => {
    if (typeof v === 'string') {
      if (/^https?:\/\//.test(v)) out.push(v);
    } else if (v && typeof v === 'object') for (const x of Object.values(v)) urlsOf(x, out);
    return out;
  };

  const media = fetch(`/api/appdetails?appids=${appid}&filters=movies,screenshots`, { credentials: 'same-origin' })
    .then((r) => r.json())
    .then((j) => {
      const data = j?.[appid]?.data || {};
      const movies = (data.movies || [])
        .map((m) => {
          const urls = urlsOf(m);
          return {
            name: m.name || '',
            thumb: safeHttpsUrl(m.thumbnail),
            hls: safeHttpsUrl(m.hls_h264 || urls.find((u) => /\.m3u8/i.test(u)) || ''),
            mp4: safeHttpsUrl(m.mp4?.max || m.mp4?.['480'] || m.webm?.max || urls.find((u) => /\.(mp4|webm)(\?|$)/i.test(u) && !/microtrailer/i.test(u)) || ''),
          };
        })
        .filter((m) => m.hls || m.mp4);
      const shots = (data.screenshots || []).map((x) => ({ thumb: safeImgUrl(x.path_thumbnail), full: safeImgUrl(x.path_full) })).filter((x) => x.full);
      return { movies, shots };
    })
    .catch(() => ({ movies: [], shots: [] }));

  async function playInto(v, t) {
    if (t.mp4) v.src = safeHttpsUrl(t.mp4);
    else {
      if (!safeHttpsUrl(t.hls)) return false;
      const Hls = await loadHls();
      if (!Hls) return false;
      const hls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 20 });
      hls.loadSource(safeHttpsUrl(t.hls));
      hls.attachMedia(v);
      v._pbHls = hls;
    }
    return true;
  }

  const heroCtl = { pause: () => {}, resume: () => {} };

  async function heroVideo(bg, app) {
    if (getComputedStyle(root).getPropertyValue('--aura-web-autoplay').trim() === '0') return;
    const mv = (await media).movies[0];
    if (!mv) return;
    const v = document.createElement('video');
    v.className = 'pb-bg-video';
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.volume = 0.6;
    v.setAttribute('aria-hidden', 'true');
    bg.prepend(v);
    if (!(await playInto(v, mv))) return v.remove();
    v.addEventListener('playing', () => bg.classList.add('has-video'));

    let userPaused = false;
    let visible = true;
    let held = false;
    let loading = true;
    const sync = () => {
      const on = visible && !userPaused && !held && !document.hidden;
      if (on !== loading && v._pbHls) on ? v._pbHls.startLoad() : v._pbHls.stopLoad();
      loading = on;
      if (on) v.play().catch(() => {});
      else v.pause();
    };
    addEventListener('pagehide', () => {
      v._pbHls?.destroy();
      v.removeAttribute('src');
      v.load();
    }, { once: true });
    heroCtl.pause = () => ((held = true), sync());
    heroCtl.resume = () => ((held = false), sync());
    const ctl = h('div', 'pb-vid-ctl');
    const mute = h('button', 'pb-vid-btn', ICON.muted);
    const pause = h('button', 'pb-vid-btn', ICON.pause);
    mute.type = pause.type = 'button';
    mute.title = t('unmuteTrailer');
    pause.title = t('pauseTrailer');
    mute.addEventListener('click', () => {
      v.muted = !v.muted;
      mute.innerHTML = v.muted ? ICON.muted : ICON.sound;
      mute.title = v.muted ? t('unmuteTrailer') : t('muteTrailer');
    });
    pause.addEventListener('click', () => {
      userPaused = !userPaused;
      pause.innerHTML = userPaused ? ICON.play : ICON.pause;
      pause.title = userPaused ? t('playTrailer') : t('pauseTrailer');
      sync();
    });
    ctl.append(mute, pause);
    app.append(ctl);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    }, { threshold: 0.2 }).observe(app.querySelector('.pb-id') || bg);
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  function lightbox(list, start) {
    let i = start;
    const box = h('div', 'pb-lb');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', t('media'));
    // Keyboard focus stays in the viewer: the page behind is inert until it closes
    const opener = document.activeElement;
    const behind = [...document.body.children].filter((e) => e.inert === false);
    box.innerHTML = `<div class="pb-lb-stage"></div><div class="pb-lb-bar"><span class="pb-lb-n"></span><span class="pb-lb-t"></span></div>`;
    const stage = box.firstChild;
    const btn = (cls, icon, title, fn) => {
      const b = h('button', `pb-lb-btn ${cls}`, icon);
      b.type = 'button';
      b.title = title;
      b.addEventListener('click', (e) => (e.stopPropagation(), fn()));
      box.append(b);
      return b;
    };
    let seq = 0;
    const show = async () => {
      const my = ++seq;
      stage.querySelector('video')?._pbHls?.destroy();
      stage.replaceChildren();
      const it = list[i];
      box.querySelector('.pb-lb-n').textContent = `${i + 1} / ${list.length}`;
      box.querySelector('.pb-lb-t').textContent = it.name || '';
      if (it.full) stage.append(Object.assign(new Image(), { src: it.full, alt: '' }));
      else {
        const v = Object.assign(document.createElement('video'), { controls: true, autoplay: true, playsInline: true, volume: 0.6 });
        if (safeHttpsUrl(it.thumb)) v.poster = safeHttpsUrl(it.thumb);
        stage.append(v);
        const ok = await playInto(v, it);
        if (my !== seq || !v.isConnected) return v._pbHls?.destroy();
        if (ok) v.play().catch(() => ((v.muted = true), v.play().catch(() => {})));
      }
    };
    const go = (n) => ((i = (i + n + list.length) % list.length), show());
    const close = () => {
      seq++;
      stage.querySelector('video')?._pbHls?.destroy();
      box.remove();
      behind.forEach((e) => (e.inert = false));
      opener?.focus?.({ preventScroll: true });
      removeEventListener('keydown', key, true);
      watcher?.destroy();
      heroCtl.resume();
    };
    const key = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    const closeBtn = btn('is-close', ICON.close, t('close'), close);
    if (list.length > 1) {
      btn('is-prev', ICON.left, t('prev'), () => go(-1));
      btn('is-next', ICON.right, t('next'), () => go(1));
    }
    box.addEventListener('click', (e) => e.target === box && close());
    addEventListener('keydown', key, true);
    // The video's own controls keep their key presses: there Esc only reaches the browser's close request
    const watcher = window.CloseWatcher ? new CloseWatcher() : null;
    if (watcher) watcher.onclose = close;
    heroCtl.pause();
    behind.forEach((e) => (e.inert = true));
    document.body.append(box);
    closeBtn.focus();
    show();
  }

  function gallery({ movies, shots }) {
    const wrapEl = h('div', 'pb-gal');
    const group = (title, list, cls, max) => {
      if (!list.length) return;
      const g = h('div', `pb-gal-g ${cls}`, `<h3 class="pb-gal-h">${esc(title)}<em>${Number(list.length)}</em></h3>`);
      const grid = h('div', 'pb-gal-grid');
      list.slice(0, max).forEach((it, n) => {
        const more = n === max - 1 && list.length > max ? list.length - max + 1 : 0;
        const thumbSrc = safeImgUrl(it.thumb || it.full);
        const a = h(
          'button',
          'pb-gal-it',
          (thumbSrc ? `<img src="${esc(thumbSrc)}" alt="" loading="lazy">` : '') +
            (it.full ? '' : `<i class="pb-gal-play">${ICON.play}</i><span class="pb-gal-name">${esc(it.name)}</span>`) +
            (more ? `<b class="pb-gal-more">+${Number(more)}</b>` : '')
        );
        a.type = 'button';
        a.setAttribute('aria-label', it.name || `${title} ${n + 1} / ${list.length}`);
        a.addEventListener('click', () => lightbox(list, n));
        grid.append(a);
      });
      g.append(grid);
      wrapEl.append(g);
    };
    group(t('trailers'), movies, 'is-movies', 4);
    group(t('screenshots'), shots, 'is-shots', 4);
    return wrapEl.childElementCount ? wrapEl : null;
  }

  // First number in the text. Some currencies group thousands with a space ("17 999₸"); round prices can end in "--" (no cents)
  const NUM_RE = /\d(?:[\d.,\s]*\d)?(?:[.,]--)?/;
  const cents = (p) => {
    const m = String(p).match(NUM_RE);
    if (!m) return NaN;
    const raw = m[0].replace(/\s|[.,]--/g, '').replace(/[.,](?=\d{3}(?!\d))/g, '');
    return Math.round(Number(raw.replace(',', '.')) * 100);
  };
  // Same style as `like`: thousands separator, decimals only when the currency shows them
  const money = (c, like) => {
    const num = like.match(NUM_RE)?.[0] || '';
    const dec = num.match(/([.,])(?:\d{2}|--)$/)?.[1];
    const grp = num.match(/\d([.,\s])\d{3}(?!\d)/)?.[1] || '';
    const [int, frac] = (c / 100).toFixed(dec ? 2 : 0).split('.');
    return like.replace(NUM_RE, int.replace(/\B(?=(?:\d{3})+$)/g, grp) + (dec ? dec + frac : ''));
  };

  function readLow() {
    const top = $('#game_area_purchase .steamdb_prices_top');
    const price = txt(top?.querySelector('b'));
    if (!/\d/.test(price)) return null;
    const line = txt(top.parentElement?.querySelector('.steamdb_prices_bottom'));
    const raw = (line.match(/\bon ([^(]+)/) || [])[1]?.trim() || '';
    const dt = raw ? new Date(raw) : null;
    const last = dt && !isNaN(dt) ? dt.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }) : raw;
    // SteamDB writes in the browser's language: only English is read, any other is shown as it is, without "(3 days ago)"
    return { price, times: (line.match(/(\d+)\s+times/) || [])[1] || '', last, note: raw ? '' : line.replace(/\s*\([^()]*\)(?!.*\()/, '') };
  }

  function dealCard(d) {
    if (!d.pct || d.owned) return null;
    const card = h('section', 'pb-card pb-deal');
    const save = d.orig && d.final ? cents(d.orig) - cents(d.final) : NaN;
    const until = d.clock ? '' : d.until.replace(/^[^!！]*[!！]\s*/, '').replace(/[.。]$/, '');
    card.innerHTML =
      `<div class="pb-deal-top"><span class="pb-deal-k">${esc(save > 0 ? t('youSave') : t('onSale'))}</span><b class="pb-deal-save">${esc(save > 0 ? money(save, d.orig) : d.final)}</b><span class="pb-deal-pct">${esc(d.pct)}</span></div>` +
      '<dl class="pb-deal-rows">' +
      (until ? `<div><dt>${esc(t('ends'))}</dt><dd>${esc(until.replace(/^.*?(?:termina|ends)\s+(il giorno |in data |il |on )?/i, ''))}</dd></div>` : '') +
      (d.clock ? `<div class="pb-deal-clock" hidden><dt>${esc(t('ends'))}</dt><dd></dd></div>` : '') +
      `<div class="pb-deal-low" hidden><dt>${esc(t('historicalLow'))}</dt><dd></dd></div>` +
      '</dl>';
    if (d.clock) {
      // Steam's timer writes the time left (server clock) every second: copy it on each change, no timer of ours
      const row = $('.pb-deal-clock', card);
      const tick = () => {
        const left = txt(d.clock);
        row.hidden = !left;
        $('dd', row).textContent = left && t('endsIn')(left);
      };
      new MutationObserver(tick).observe(d.clock, { childList: true, characterData: true, subtree: true });
      tick();
    }
    card._update = () => {
      const low = readLow();
      const row = $('.pb-deal-low', card);
      if (!low || !row.hidden) return;
      const at = cents(d.final) <= cents(low.price);
      row.hidden = false;
      row.classList.toggle('is-at', at);
      $('dd', row).innerHTML =
        (at ? `<b>${esc(t('lowestEver'))}</b>` : esc(low.price)) + (low.last || low.note ? `<small>${esc(low.last ? t('seenOn')(at, low.last, Number(low.times) || 0) : low.note)}</small>` : '');
    };
    card._update();
    return card;
  }

  function section(id, title, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return null;
    const sec = h('section', 'pb-card pb-sec');
    sec.id = id;
    if (title) sec.append(h('h2', 'pb-h', esc(title)));
    sec.append(...list);
    return sec;
  }

  function build() {
    const ctn = $(APP_SEL.pageContainer);
    // Fail-safe: on age-gate or unrecognized Steam markup, release html.pb-app so native Store UI stays intact
    if (!ctn || !$(APP_SEL.appTitle)) {
      root.classList.remove('pb-app', 'pb-ready');
      return;
    }
    if ($('#pb-app')) return;
    const d = readData();

    const app = h('div', '');
    app.id = 'pb-app';
    const bg = h('div', 'pb-bg');
    app.append(bg);
    const fallbackBg = safeImgUrl($('.page_top_area .gameTexture')?.src || d.headerImg);
    const cdn = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/`;
    firstOk([...new Set([d.base && safeImgUrl(d.base + 'library_hero.jpg'), cdn + 'library_hero.jpg'].filter(Boolean))]).then((u) => {
      const heroUrl = safeImgUrl(u || fallbackBg);
      if (heroUrl) bg.style.setProperty('--pb-hero', `url(${JSON.stringify(heroUrl)})`);
      if (!u) bg.classList.add('is-soft');
    });

    app.append(step(() => buildHeader(d)));
    step(() => heroVideo(bg, app));

    const nav = h('nav', 'pb-nav');
    const sen = h('div', 'pb-nav-sen');
    app.append(sen, nav);

    const grid = h('div', 'pb-grid');
    const left = h('main', 'pb-left');
    const right = h('aside', 'pb-right');
    grid.append(left, right);
    app.append(grid);

    step(() => {
      const owned = $('.queue_and_playtime .game_area_already_owned');
      const stats = $('.queue_and_playtime .game_area_play_stats');
      if (owned || stats) left.append(section('pb-sec-owned', t('yourActivity'), [owned, stats]));
    });
    const mediaSec = section('pb-sec-media', t('media'), [h('div', 'pb-gal-wait')]);
    left.append(mediaSec);
    media.then((m) => {
      const hl = $('#game_highlights');
      const gal = step(() => gallery(m));
      if (!gal) return hl ? mediaSec.replaceChildren(h('h2', 'pb-h', esc(t('media'))), hl) : mediaSec.remove();
      mediaSec.replaceChildren(h('h2', 'pb-h', esc(t('media'))), gal);
      if (hl) {
        hl.addEventListener('play', (e) => e.target.pause?.(), true);
        hl.querySelectorAll('video').forEach((v) => (v.removeAttribute('autoplay'), v.pause()));
        hl.remove();
      }
    });
    step(() => left.append(section('pb-sec-buy', t('buy'), [$('#game_area_purchase')]) || ''));
    step(() =>
      $$('#pb-sec-buy .game_area_purchase_game > :is(h1, h2.title)', left).forEach((t) => {
        const n = t.firstChild;
        if (n?.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s*(Acquista|Buy)\s+/i, '');
      })
    );

    step(() => {
      const col = $('.page_content.middle_page > .leftcol');
      if (!col) return;
      const about = $('#aboutThisGame')?.closest('.game_page_autocollapse_ctn');
      const req = $('.sys_req')?.closest('.game_page_autocollapse_ctn');
      for (const el of [...col.children]) {
        if (el === req || el === about || el.classList.contains('purchase_area_spacer') || el.id === 'bannerCommunity') continue;
        if (!el.getBoundingClientRect().height && !el.querySelector('img, video')) continue;
        const title = txt(el.querySelector(':scope > h2, :scope > div > h2'));
        if (title) el.querySelector(':scope > h2, :scope > div > h2')?.remove();
        left.append(section('', title, [el]));
      }
      if (about) {
        const hd = $('#game_area_description > h2', about);
        const title = txt(hd) || t('aboutGame');
        hd?.remove();
        left.append(section('pb-sec-about', title, [about]));
      }
      if (req) {
        const hd = $('.sys_req > h2', req);
        const title = txt(hd) || t('sysReq');
        hd?.remove();
        left.append(section('pb-sec-req', title, [req]));
      }
    });

    const deal = step(() => dealCard(d));
    if (deal) right.append(deal);
    const glanceSlot = h('div', 'pb-slot');
    right.append(glanceSlot);
    step(() => {
      const meta = $('.page_content.middle_page > .rightcol');
      if (!meta) return;
      let carry = '';
      for (const el of [...meta.children]) {
        if (!el.getBoundingClientRect().height) continue;
        if (el.classList.contains('heading') && !el.querySelector('a, img')) {
          carry = txt(el);
          continue;
        }
        const t = el.querySelector(':scope > .block_title, :scope > h2, :scope > .block_header > h2');
        const title = carry || (t && !t.querySelector('a, select') ? txt(t) : '');
        if (title && !carry) t.remove();
        carry = '';
        right.append(section('', title, [el]));
      }
    });

    ctn.prepend(app);

    step(() => {
      const secs = [
        ['pb-app', t('overview'), ICON.over],
        ['pb-sec-media', t('media'), ICON.media],
        ['pb-sec-buy', t('buy'), ICON.buy],
        ['pb-sec-about', t('info'), ICON.info],
        ['pb-sec-req', t('requirements'), ICON.req],
        ['app_reviews_hash', t('reviewsNav'), ICON.rev],
        ['pb-related', t('similar'), ICON.more],
      ];
      const related = $('.related_items_ctn');
      if (related) related.id ||= 'pb-related';
      for (const [id, label, icon, count] of secs) {
        const target = document.getElementById(id);
        if (!target) continue;
        const a = h('a', 'pb-nav-a', `${icon}<span>${esc(label)}</span>${count ? `<em>${esc(count)}</em>` : ''}`);
        a.href = '#' + id;
        a.dataset.for = id;
        a.addEventListener('click', (e) => {
          e.preventDefault();
          if (id === 'pb-app') window.scrollTo({ top: 0, behavior: 'smooth' });
          else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        nav.append(a);
      }
      const stats = navStats(d);
      if (stats) nav.append(stats);
      const cta = $('.pb-id .pb-cta');
      if (cta) {
        const mini = h('div', 'pb-nav-buy');
        const b = h('button', 'pb-cta');
        b.type = 'button';
        b.append(...[...cta.childNodes].map((n) => n.cloneNode(true)));
        b.addEventListener('click', () => cta.click());
        mini.append(b);
        nav.append(mini);
      }
      const links = $$('.pb-nav-a', nav);
      const targets = links.map((a) => ({ a, el: document.getElementById(a.dataset.for) }));
      let stick = -1;
      let wasNearTop = null;
      let cachedTop = 0;
      let lastCur = null;
      let lastStuck = null;
      const measureMenuTop = () => {
        let top = 0;
        let el = document.elementFromPoint(innerWidth / 2, 2);
        const menu = el?.closest('[data-featuretarget="store-menu-v7"]');
        for (; menu && el && menu.contains(el); el = el.parentElement) {
          const r = el.getBoundingClientRect();
          if (r.height < 90) top = Math.max(top, Math.round(r.bottom));
        }
        return top;
      };
      const spy = (forceMenu = false) => {
        // READS FIRST (batched before any DOM write)
        let cur = links[0];
        for (let i = 0; i < targets.length; i++) {
          const { a, el } = targets[i];
          if (el && el.getBoundingClientRect().top < 160) cur = a;
        }
        const senTop = sen.getBoundingClientRect().top;
        const nearTop = senTop < 120;
        if (forceMenu || nearTop !== wasNearTop) {
          wasNearTop = nearTop;
          cachedTop = nearTop ? measureMenuTop() : 0;
        }
        const top = cachedTop;
        const stuck = senTop < top + 9;
        // WRITES AFTER
        if (cur !== lastCur) {
          lastCur = cur;
          for (let i = 0; i < links.length; i++) links[i].classList.toggle('is-on', links[i] === cur);
        }
        if (top !== stick) app.style.setProperty('--pb-stick', `${(stick = top)}px`);
        if (stuck !== lastStuck) nav.classList.toggle('is-stuck', (lastStuck = stuck));
      };
      let raf = 0;
      const onScroll = () => (raf ||= requestAnimationFrame(() => ((raf = 0), spy(false))));
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', () => spy(true), { passive: true });
      spy(true);
    });

    step(() => {
      const hltbSec = section('pb-sec-hltb', '', [h('div', 'pb-slot')]);
      right.prepend(hltbSec);
      let lastHltbSig = '';
      // Never reparent #hltb-store-data (plugin watches its own parent -> ping-pong storm!).
      // Mirror its data into our own card and hide the original via CSS.
      const syncHltb = () => {
        const hl = $('#hltb-store-data');
        if (!hl) return;
        const rows = $$('.hltb-store-row', hl).map((r) => {
          const span = r.querySelector('span');
          const val = txt(span);
          const lbl = txt(r).replace(val, '').trim();
          return [lbl, val];
        }).filter(([l, v]) => l || v);
        const loading = !rows.length && txt($('.hltb-store-loading', hl));
        const linkEl = $('.hltb-store-link', hl);
        let href = '';
        if (linkEl?.href) {
          try {
            const u = new URL(linkEl.href);
            if (u.protocol === 'https:' && (u.hostname === 'howlongtobeat.com' || u.hostname.endsWith('.howlongtobeat.com'))) href = u.href;
          } catch {}
        }
        const linkText = txt(linkEl);
        const sig = JSON.stringify([rows, loading, href, linkText]);
        if (sig === lastHltbSig) return;
        lastHltbSig = sig;
        if (!rows.length && !loading) {
          hltbSec.classList.remove('has-hltb');
          return;
        }
        const box = h('div', 'pb-hltb-mirror');
        const title = h('p', 'hltb-store-title');
        if (href) {
          const a = document.createElement('a');
          a.className = 'hltb-store-link';
          a.href = href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = linkText || 'How Long To Beat ↗';
          title.append(a);
        } else {
          title.textContent = 'How Long To Beat';
        }
        box.append(title);
        if (rows.length) {
          const list = h('div', 'hltb-store-rows');
          for (const [lbl, val] of rows) {
            const rowEl = h('div', 'hltb-store-row');
            rowEl.append(document.createTextNode(lbl));
            const sp = document.createElement('span');
            sp.textContent = val;
            rowEl.append(sp);
            list.append(rowEl);
          }
          box.append(list);
        } else if (loading) {
          const ld = h('span', 'hltb-store-loading');
          ld.textContent = loading;
          box.append(ld);
        }
        hltbSec.replaceChildren(box);
        hltbSec.classList.add('has-hltb');
      };
      const adopt = () => {
        const glance = $('.glance_ctn');
        if (glance && !right.contains(glance)) glanceSlot.replaceWith(section('pb-sec-glance', t('overview'), [glance]) || glanceSlot);
        syncHltb();
        deal?._update();
        const nx = $('#nextInDiscoveryQueue');
        if (nx && !nx.parentElement?.classList.contains('pb-buycol')) $('.pb-buycol')?.prepend(nx);
      };
      adopt();
      let queued = 0;
      const mo = new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.target instanceof Element && m.target.closest('#pb-sec-hltb')) continue;
          if (!queued) queued = requestAnimationFrame(() => ((queued = 0), adopt()));
          return;
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => mo.disconnect(), 15000);
    });

    root.classList.add('pb-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => step(build), { once: true });
  else step(build);
})();
