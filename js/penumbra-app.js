/* Penumbra — store /app/<id>/ page: rebuilds Steam's native page in the profile language
   (identity header, pill nav, stat card, glass cards). Native nodes are MOVED, never cloned,
   so Steam's own scripts (cart, wishlist, carousel, reviews) keep working. */
(() => {
  'use strict';
  if (location.hostname !== 'store.steampowered.com' || !/^\/app\/\d+/.test(location.pathname)) return;
  if (window.__PB_APP__) return;
  window.__PB_APP__ = true;

  const root = document.documentElement;
  root.classList.add('pb-app');
  const appid = location.pathname.split('/')[2];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const txt = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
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
    star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  };

  function reviewRow(row) {
    if (!row) return null;
    const sum = $('.game_review_summary', row);
    const tip = row.getAttribute('data-tooltip-html') || sum?.getAttribute('data-tooltip-html') || '';
    const pct = (tip.match(/(\d{1,3})\s?%/) || [])[1];
    const cnt = (txt($('.responsive_hidden', row)) || tip).match(/\d[\d.,]*/);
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
    const box = $$('#game_area_purchase .game_area_purchase_game').find((b) => !b.closest('.demo_above_purchase'));
    const ach = txt($('#achievement_block .block_title')).match(/\d[\d.]*/);
    const hltb = $$('#hltb-store-data .hltb-store-row').map((r) => r.innerText.split('\n').map((s) => s.trim()).filter(Boolean));
    const headerImg = $('.game_header_image_full')?.src || '';
    return {
      name: txt($('#appHubAppName')) || document.title.replace(/ su Steam$| on Steam$/, ''),
      devs: $$('#developers_list a').map(txt).filter(Boolean),
      date: txt($('.release_date .date')),
      tags: $$('.glance_tags a.app_tag').map(txt).filter(Boolean).slice(0, 3),
      all: reviewRow(allRow),
      recent: rows.length > 1 && allRow !== rows[0] ? reviewRow(rows[0]) : null,
      meta: txt($('#game_area_metascore .score')),
      ach: ach ? ach[0] : '',
      hltb: hltb.length ? hltb[0] : null,
      owned: Boolean($('.game_area_already_owned')),
      hours: (txt($('.hours_played')).match(/\d[\d.,]*/g) || []),
      final: box ? txt($('.discount_final_price', box)) || txt($('.game_purchase_price', box)) : '',
      orig: box ? txt($('.discount_original_price', box)) : '',
      pct: box ? txt($('.discount_pct', box)) : '',
      until: box ? txt($('.game_purchase_discount_countdown', box)) : '',
      buyBtn: box ? $('.btn_addtocart a, a.btn_green_steamui', box) : null,
      headerImg,
      base: headerImg ? headerImg.split('?')[0].replace(/[^/]*$/, '') : '',
    };
  }

  function buildHeader(d) {
    const head = h('header', 'pb-id');
    const cap = h('div', 'pb-cap');
    if (d.headerImg) cap.style.setProperty('--pb-cap-fallback', `url("${d.headerImg}")`);
    const cdn = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/`;
    const capUrls = [d.base, cdn].filter(Boolean).map((b) => b + 'library_600x900.jpg');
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
    if (d.owned) price.innerHTML = '<span class="pb-k">Nella tua libreria</span>';
    else if (d.final) {
      if (d.pct) price.innerHTML = `<span class="pb-badge">${esc(d.pct)}</span>` + (d.orig ? `<s>${esc(d.orig)}</s>` : '');
    } else price.innerHTML = '<span class="pb-k">Non ancora disponibile</span>';
    if (price.innerHTML) buy.append(price);

    const row = h('div', 'pb-cta-row');
    const cta = h('a', 'pb-cta');
    if (d.owned) {
      cta.href = `steam://run/${appid}`;
      cta.innerHTML = `${ICON.play}<span>Gioca</span>`;
    } else if (d.final) {
      const free = /grat|free/i.test(d.final);
      cta.href = '#pb-sec-buy';
      cta.innerHTML = `${ICON.cart}<span>${free ? 'Gioca gratis' : 'Acquista'}</span>` + (free ? '' : `<b class="pb-cta-price">${esc(d.final)}</b>`);
      cta.addEventListener('click', (e) => {
        e.preventDefault();
        if (free && d.buyBtn) d.buyBtn.click();
        else $('#pb-sec-buy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      cta.href = '#';
      cta.innerHTML = `${ICON.heart}<span>Lista dei desideri</span>`;
      cta.addEventListener('click', (e) => {
        e.preventDefault();
        $('#add_to_wishlist_area a')?.click();
      });
    }
    row.append(cta);
    const wishSrc = $('#add_to_wishlist_area a');
    if (wishSrc && !d.owned) {
      const heart = h('button', 'pb-sq', ICON.heart);
      heart.type = 'button';
      heart.title = 'Lista dei desideri';
      const okEl = $('#add_to_wishlist_area_success');
      const sync = () => heart.classList.toggle('is-on', Boolean(okEl && getComputedStyle(okEl).display !== 'none'));
      heart.addEventListener('click', () => {
        (heart.classList.contains('is-on') ? $('#add_to_wishlist_area_success a') : wishSrc)?.click();
        setTimeout(sync, 600);
        setTimeout(sync, 1800);
      });
      if (okEl) new MutationObserver(sync).observe(okEl, { attributes: true, attributeFilter: ['style', 'class'] });
      sync();
      row.append(heart);
    }
    buy.append(row);
    const queue = $('#queueActionsCtn');
    if (queue) buy.append(wrap('pb-queue', queue));

    head.append(cap, main, wrap('pb-buycol', buy));
    return head;
  }

  function navStats(d) {
    const items = [];
    if (d.owned && d.hours.length) {
      items.push([`${d.hours[d.hours.length - 1]} h`, 'giocate', true]);
      if (d.hours.length > 1) items.push([`${d.hours[0]} h`, 'ultime 2 sett.']);
    }
    if (d.all?.pct != null) items.push([`${d.all.pct}%`, d.all.count ? `di ${d.all.count} recensioni` : 'positive', false, d.all.tone]);
    else if (d.all?.count) items.push([d.all.count, 'recensioni']);
    if (d.recent?.pct != null) items.push([`${d.recent.pct}%`, 'ultimi 30 giorni', false, d.recent.tone]);
    if (d.meta) items.push([d.meta, 'Metacritic']);
    if (d.ach) items.push([d.ach, 'achievement']);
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
      sc.src = new URL('../vendor/steam-enhanced/web/store/vendor/hls.min.js', SELF).href;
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
            thumb: m.thumbnail || '',
            hls: m.hls_h264 || urls.find((u) => /\.m3u8/i.test(u)) || '',
            mp4: m.mp4?.max || m.mp4?.['480'] || m.webm?.max || urls.find((u) => /\.(mp4|webm)(\?|$)/i.test(u) && !/microtrailer/i.test(u)) || '',
          };
        })
        .filter((m) => m.hls || m.mp4);
      const shots = (data.screenshots || []).map((x) => ({ thumb: x.path_thumbnail, full: x.path_full })).filter((x) => x.full);
      return { movies, shots };
    })
    .catch(() => ({ movies: [], shots: [] }));

  async function playInto(v, t) {
    if (t.mp4) v.src = t.mp4;
    else {
      const Hls = await loadHls();
      if (!Hls) return false;
      const hls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 20 });
      hls.loadSource(t.hls);
      hls.attachMedia(v);
      v._pbHls = hls;
    }
    return true;
  }

  const heroCtl = { pause: () => {}, resume: () => {} };

  async function heroVideo(bg, app) {
    if (getComputedStyle(root).getPropertyValue('--aura-web-autoplay').trim() === '0') return;
    const t = (await media).movies[0];
    if (!t) return;
    const v = document.createElement('video');
    v.className = 'pb-bg-video';
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.volume = 0.6;
    v.setAttribute('aria-hidden', 'true');
    bg.prepend(v);
    if (!(await playInto(v, t))) return v.remove();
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
    mute.title = 'Attiva audio trailer';
    pause.title = 'Metti in pausa trailer';
    mute.addEventListener('click', () => {
      v.muted = !v.muted;
      mute.innerHTML = v.muted ? ICON.muted : ICON.sound;
      mute.title = v.muted ? 'Attiva audio trailer' : 'Disattiva audio trailer';
    });
    pause.addEventListener('click', () => {
      userPaused = !userPaused;
      pause.innerHTML = userPaused ? ICON.play : ICON.pause;
      pause.title = userPaused ? 'Riproduci trailer' : 'Metti in pausa trailer';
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
    box.innerHTML = `<div class="pb-lb-stage"></div><div class="pb-lb-bar"><span class="pb-lb-n"></span><span class="pb-lb-t"></span></div>`;
    const stage = box.firstChild;
    const btn = (cls, icon, title, fn) => {
      const b = h('button', `pb-lb-btn ${cls}`, icon);
      b.type = 'button';
      b.title = title;
      b.addEventListener('click', (e) => (e.stopPropagation(), fn()));
      box.append(b);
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
        if (it.thumb) v.poster = it.thumb;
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
      removeEventListener('keydown', key, true);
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
    btn('is-close', ICON.close, 'Chiudi', close);
    if (list.length > 1) {
      btn('is-prev', ICON.left, 'Precedente', () => go(-1));
      btn('is-next', ICON.right, 'Successivo', () => go(1));
    }
    box.addEventListener('click', (e) => e.target === box && close());
    addEventListener('keydown', key, true);
    heroCtl.pause();
    document.body.append(box);
    show();
  }

  function gallery({ movies, shots }) {
    const wrapEl = h('div', 'pb-gal');
    const group = (title, list, cls, max) => {
      if (!list.length) return;
      const g = h('div', `pb-gal-g ${cls}`, `<h3 class="pb-gal-h">${esc(title)}<em>${list.length}</em></h3>`);
      const grid = h('div', 'pb-gal-grid');
      list.slice(0, max).forEach((it, n) => {
        const more = n === max - 1 && list.length > max ? list.length - max + 1 : 0;
        const a = h(
          'button',
          'pb-gal-it',
          `<img src="${esc(it.thumb || it.full)}" alt="" loading="lazy">` +
            (it.full ? '' : `<i class="pb-gal-play">${ICON.play}</i><span class="pb-gal-name">${esc(it.name)}</span>`) +
            (more ? `<b class="pb-gal-more">+${more}</b>` : '')
        );
        a.type = 'button';
        a.addEventListener('click', () => lightbox(list, n));
        grid.append(a);
      });
      g.append(grid);
      wrapEl.append(g);
    };
    group('Trailer', movies, 'is-movies', 4);
    group('Screenshot', shots, 'is-shots', 4);
    return wrapEl.childElementCount ? wrapEl : null;
  }

  const cents = (p) => {
    const m = String(p).match(/\d[\d.,]*/);
    if (!m) return NaN;
    const raw = m[0].replace(/[.,](?=\d{3}\b)/g, '');
    return Math.round(Number(raw.replace(',', '.')) * 100);
  };
  const money = (c, like) => {
    const dec = /,\d{2}\b/.test(like) ? ',' : '.';
    const n = (c / 100).toFixed(2).replace('.', dec);
    return like.replace(/\d[\d.,]*/, n);
  };

  function readLow() {
    const top = $('#game_area_purchase .steamdb_prices_top');
    const price = txt(top?.querySelector('b'));
    if (!/\d/.test(price)) return null;
    const line = txt(top.parentElement?.querySelector('.steamdb_prices_bottom'));
    const raw = (line.match(/(?:last )?on ([^(]+)/) || [])[1]?.trim() || '';
    const dt = raw ? new Date(raw) : null;
    const last = dt && !isNaN(dt) ? dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : raw;
    return { price, times: (line.match(/(\d+)\s+times/) || [])[1] || '', last };
  }

  function dealCard(d) {
    if (!d.pct || d.owned) return null;
    const card = h('section', 'pb-card pb-deal');
    const save = d.orig && d.final ? cents(d.orig) - cents(d.final) : NaN;
    const until = d.until.replace(/^[^!]*!\s*/, '').replace(/\.$/, '');
    card.innerHTML =
      `<div class="pb-deal-top"><span class="pb-deal-k">${save > 0 ? 'Risparmi' : 'In offerta'}</span><b class="pb-deal-save">${esc(save > 0 ? money(save, d.final) : d.final)}</b><span class="pb-deal-pct">${esc(d.pct)}</span></div>` +
      '<dl class="pb-deal-rows">' +
      (until ? `<div><dt>Scadenza</dt><dd>${esc(until.replace(/^.*?termina\s+(il giorno |in data |il |on )?/i, ''))}</dd></div>` : '') +
      '<div class="pb-deal-low" hidden><dt>Minimo storico</dt><dd></dd></div>' +
      '</dl>';
    card._update = () => {
      const low = readLow();
      const row = $('.pb-deal-low', card);
      if (!low || !row.hidden) return;
      const at = cents(d.final) <= cents(low.price);
      row.hidden = false;
      row.classList.toggle('is-at', at);
      $('dd', row).innerHTML =
        (at ? '<b>Prezzo più basso di sempre</b>' : esc(low.price)) + (low.last ? `<small>${at ? 'già visto' : 'visto'} il ${esc(low.last)}${low.times > 1 ? ` · ${esc(low.times)} volte` : ''}</small>` : '');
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
    const ctn = $('.page_content_ctn');
    if (!ctn || $('#pb-app')) return;
    const d = readData();

    const app = h('div', '');
    app.id = 'pb-app';
    const bg = h('div', 'pb-bg');
    app.append(bg);
    const fallbackBg = $('.page_top_area .gameTexture')?.src || d.headerImg;
    const cdn = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/`;
    firstOk([...new Set([d.base && d.base + 'library_hero.jpg', cdn + 'library_hero.jpg'].filter(Boolean))]).then((u) => {
      bg.style.setProperty('--pb-hero', `url("${u || fallbackBg}")`);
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
      if (owned || stats) left.append(section('pb-sec-owned', 'La tua attività', [owned, stats]));
    });
    const mediaSec = section('pb-sec-media', 'Media', [h('div', 'pb-gal-wait')]);
    left.append(mediaSec);
    media.then((m) => {
      const hl = $('#game_highlights');
      const gal = step(() => gallery(m));
      if (!gal) return hl ? mediaSec.replaceChildren(h('h2', 'pb-h', 'Media'), hl) : mediaSec.remove();
      mediaSec.replaceChildren(h('h2', 'pb-h', 'Media'), gal);
      if (hl) {
        hl.addEventListener('play', (e) => e.target.pause?.(), true);
        hl.querySelectorAll('video').forEach((v) => (v.removeAttribute('autoplay'), v.pause()));
        hl.remove();
      }
    });
    step(() => left.append(section('pb-sec-buy', 'Acquista', [$('#game_area_purchase')]) || ''));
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
        const t = $('#game_area_description > h2', about);
        const title = txt(t) || 'Informazioni sul gioco';
        t?.remove();
        left.append(section('pb-sec-about', title, [about]));
      }
      if (req) {
        const t = $('.sys_req > h2', req);
        const title = txt(t) || 'Requisiti di sistema';
        t?.remove();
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
        ['pb-app', 'Panoramica', ICON.over],
        ['pb-sec-media', 'Media', ICON.media],
        ['pb-sec-buy', 'Acquista', ICON.buy],
        ['pb-sec-about', 'Info', ICON.info],
        ['pb-sec-req', 'Requisiti', ICON.req],
        ['app_reviews_hash', 'Recensioni', ICON.rev],
        ['pb-related', 'Simili', ICON.more],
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
        const b = h('button', 'pb-cta', cta.innerHTML);
        b.type = 'button';
        b.addEventListener('click', () => cta.click());
        mini.append(b);
        nav.append(mini);
      }
      const links = $$('.pb-nav-a', nav);
      let stick = -1;
      const spy = () => {
        let cur = links[0];
        for (const a of links) {
          const t = document.getElementById(a.dataset.for);
          if (t && t.getBoundingClientRect().top < 160) cur = a;
        }
        links.forEach((a) => a.classList.toggle('is-on', a === cur));
        let top = 0;
        if (sen.getBoundingClientRect().top < 120) {
          let el = document.elementFromPoint(innerWidth / 2, 2);
          const menu = el?.closest('[data-featuretarget="store-menu-v7"]');
          for (; menu && el && menu.contains(el); el = el.parentElement) {
            const r = el.getBoundingClientRect();
            if (r.height < 90) top = Math.max(top, Math.round(r.bottom));
          }
        }
        if (top !== stick) app.style.setProperty('--pb-stick', `${(stick = top)}px`);
        nav.classList.toggle('is-stuck', sen.getBoundingClientRect().top < top + 9);
      };
      let raf = 0;
      addEventListener('scroll', () => (raf ||= requestAnimationFrame(() => ((raf = 0), spy()))), { passive: true });
      spy();
    });

    step(() => {
      const hltbSec = section('pb-sec-hltb', '', [h('div', 'pb-slot')]);
      right.prepend(hltbSec);
      const adopt = () => {
        const glance = $('.glance_ctn');
        if (glance && !right.contains(glance)) glanceSlot.replaceWith(section('pb-sec-glance', 'Panoramica', [glance]) || glanceSlot);
        const hl = $('#hltb-store-data');
        if (hl && !hltbSec.contains(hl)) hltbSec.replaceChildren(hl);
        deal?._update();
        const nx = $('#nextInDiscoveryQueue');
        if (nx && !nx.parentElement.classList.contains('pb-buycol')) $('.pb-buycol')?.prepend(nx);
      };
      adopt();
      let queued = 0;
      const mo = new MutationObserver(() => (queued ||= requestAnimationFrame(() => ((queued = 0), adopt()))));
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => mo.disconnect(), 15000);
    });

    root.classList.add('pb-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => step(build), { once: true });
  else step(build);
})();
