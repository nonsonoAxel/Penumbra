/* Penumbra — Library game page enhancer: translates Steam Enhanced's game page into the
   Community Profile / Store /app/ visual grammar (identity header, sticky pill nav with stats &
   scroll-spy, bordeaux->violet emphasis card) while keeping all Steam/SE React nodes & handlers intact. */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (!/^Steam$/i.test((document.title || '').trim()) && !root.classList.contains('MillenniumWindow_MainSteamWindow')) return;
  if (/GamepadUIPopupWindowBody|_1UJDmU3N-pkv7oTJ_Zf9nK|OverlayPopupBody/i.test(document.body?.className || '')) return;

  try { window.__PENUMBRA_LIB_CLEANUP__?.(); } catch {}

  root.classList.add('pb-lib');

  const CONTAINER = '._27RcNu8aXKBpYkHcNNrt-X';
  const HEADER = '._2gZXhRmKUk68pA28-5ZmGQ';
  const SCROLLER = '._3lDczhulqraStjCitLYJ1K.ScrollContainer';
  const INFO_INNER = '._37mmOlZM_8n5yJAG5CHiW7';
  const PORTRAIT_IMG = '._1Id6ZFEUVa5PKEMIvSg4nE img';
  const INPAGE_BAR = '._3Yf8b2v5oOD8Wqsxu04ar._1U7LKpx70kEsz3jJwAFOi-';
  const GAME_ROUTE_RE = /^\/library\/app\/(\d+)/;

  const ICON = {
    over: '<svg viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h12"/></svg>',
    ach: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v3M8 21h8M10 17h4v4h-4z"/></svg>',
    friends: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    dlc: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    news: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>',
    act: '<svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  };

  const REVIEWS_IT = [
    '', 'Estremamente negativa', 'Molto negativa', 'Negativa', 'Perlopiù negativa',
    'Nella media', 'Perlopiù positiva', 'Positiva', 'Molto positiva', 'Estremamente positiva',
  ];
  const DECK_IT = ['', 'Non supportato', 'Giocabile', 'Verificato'];

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const txt = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();

  function currentRoute() {
    try {
      return window.__se?.mainWindow?.()?.m_history?.location?.pathname || location.pathname || '';
    } catch {
      return location.pathname || '';
    }
  }

  function getAppId(c) {
    const se = window.__se;
    if (se?.appOf) {
      const res = se.appOf(c);
      const id = typeof res === 'number' ? res : res?.appid;
      if (id) return id;
    }
    if (se?.fromProps) {
      const id = se.fromProps(c, 16, (p) => p.overview?.appid || p.details?.unAppID || p.appid || p.appOverview?.appid);
      if (id) return id;
    }
    const m = GAME_ROUTE_RE.exec(currentRoute());
    return m ? Number(m[1]) : 0;
  }

  function fmtHours(minutes) {
    if (!minutes || minutes <= 0) return '0';
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const h = minutes / 60;
    return h >= 100 ? Math.round(h).toLocaleString('it-IT') : (Math.round(h * 10) / 10).toLocaleString('it-IT');
  }

  function fmtDate(rt) {
    if (!rt || rt <= 0) return '';
    try {
      return new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(rt * 1000));
    } catch {
      return '';
    }
  }

  function parseAch(c) {
    const hl = c.querySelector('._2xTb6N-jUUQ-mIkMB6OVMm');
    const raw = hl?.dataset?.seCount || c.querySelector(`${INPAGE_BAR} .UAhWiMg9Q2VPsQQBj_ikT ._2TYVGoD27ZMfjRirKQNLfk`)?.textContent || '';
    const m = String(raw).match(/(\d[\d.]*)\s*\/\s*(\d[\d.]*)/);
    if (!m) return null;
    const got = parseInt(m[1].replace(/\D/g, ''), 10) || 0;
    const total = Math.max(1, parseInt(m[2].replace(/\D/g, ''), 10) || 1);
    const pct = Math.min(100, Math.round((100 * got) / total));
    return { got, total, pct };
  }

  function readHltb(header) {
    const box = header?.querySelector('#hltb-for-millennium');
    if (!box) return null;
    const items = [];
    for (const li of box.querySelectorAll('.hltb-info li')) {
      const time = txt(li.querySelector('.hltb-gametime'));
      const label = txt(li.querySelector('.hltb-label'));
      if (!time || !label || time === '--') continue;
      const numMatch = time.replace(',', '.').match(/\d+(?:\.\d+)?/);
      const labelIt = /main\s*\+\s*extra/i.test(label)
        ? 'Storia + Extra'
        : /main/i.test(label)
          ? 'Storia principale'
          : /complet/i.test(label)
            ? '100%'
            : label;
      items.push({ time, label, labelIt, num: numMatch ? parseFloat(numMatch[0]) : NaN });
    }
    if (!items.length) return null;
    return { items, btn: box.querySelector('.hltb-details-btn') };
  }

  function readMetaRows(c) {
    const rows = c.querySelectorAll('._3cntzF30xAuwn1ARWJjvCb > *');
    const devs = [];
    let pub = '';
    let release = '';
    for (const r of rows) {
      const labEl = r.querySelector('._1vYL2q-91QLy-FBzntE7E5');
      const lab = (labEl?.dataset?.seLabel || labEl?.textContent || '').toLowerCase();
      const val = txt(r.querySelector('._-9icu8LqT7inRSJISgnkh, .izVv8jajo7mehdAkZozAK'));
      if (!val) continue;
      if (/svilupp|dev/.test(lab)) devs.push(val);
      else if (/editor|pub/.test(lab)) pub = val;
      else if (/rilasc|releas|data/.test(lab)) release = val;
    }
    return { devs, pub, release };
  }

  function readGameData(c) {
    const se = window.__se;
    const mainCls = se?.C?.AppDetailsMain || '_2Nq6ov7A1hGcHXVOXNt_OE';
    const rawApp = se?.appOf ? se.appOf(c) : null;
    const appid = (typeof rawApp === 'object' && rawApp?.appid) ? rawApp.appid : getAppId(c);
    const app = (typeof rawApp === 'object' && rawApp?.appid === appid ? rawApp : null) ||
      (appid && se?.run ? se.run(() => se.appStore()?.GetAppOverviewByAppID(appid)) : null);
    const header = c.closest(`.${mainCls}`)?.querySelector(HEADER) || null;

    let name = (app && se?.run ? se.run(() => app.display_name) : '') || '';
    if (!name) name = txt(header?.querySelector('.se-gp-name')) || '';

    const portraitEl = c.querySelector(PORTRAIT_IMG);
    let coverUrl = portraitEl?.currentSrc || portraitEl?.getAttribute('src') || '';
    if (!coverUrl && app && se?.coverURLs) {
      try { coverUrl = se.coverURLs(app, se.appStore())?.[0] || ''; } catch {}
    }

    const minutes = (app && se?.run ? se.run(() => app.minutes_playtime_forever) : 0) || 0;
    const lastPlayed = (app && se?.run ? se.run(() => app.rt_last_time_played) : 0) || 0;
    const purchased = (app && se?.run ? se.run(() => app.rt_purchased_time) : 0) || 0;
    const reviewScore = (app && se?.run ? se.run(() => app.review_score || app.review_score_with_bombs) : 0) || 0;
    const reviewPct = (app && se?.run ? se.run(() => app.review_percentage || app.review_percentage_with_bombs) : 0) || 0;
    const metaScore = (app && se?.run ? se.run(() => app.metacritic_score) : 0) || 0;
    const deckCat = (app && se?.run ? se.run(() => app.steam_deck_compat_category || ((app.steam_hw_compat_category_packed || 0) & 3)) : 0) || 0;
    const installed = (app && se?.run ? se.run(() => Boolean(app.installed || app.per_client_data?.some((x) => x.installed))) : false);

    const meta = readMetaRows(c);
    const features = [];
    for (const f of c.querySelectorAll('.nkIX48cHLbjc0eaP5CNmM > *')) {
      const t = txt(f);
      if (t) features.push(t);
      if (features.length >= 3) break;
    }

    const rawPlayers = txt(c.querySelector('#playercount-badge ._2TYVGoD27ZMfjRirKQNLfk, #se-player-count ._2TYVGoD27ZMfjRirKQNLfk, ._1U7LKpx70kEsz3jJwAFOi- ._1aKegVl9_lSdNAyWYZQlr9:not(.Playtime) ._2TYVGoD27ZMfjRirKQNLfk'));
    const players = /\d/.test(rawPlayers) ? rawPlayers : '';
    const ach = parseAch(c);
    const hltb = readHltb(header);

    const reviewLabel = REVIEWS_IT[reviewScore] || '';
    const reviewTone = reviewScore >= 6 ? 'positive' : reviewScore === 5 ? 'mixed' : reviewScore > 0 ? 'negative' : 'none';
    const deckLabel = DECK_IT[deckCat] || '';

    const achSec = c.querySelector('[data-se-sec="achievements"]:not([data-se-blank])');
    const frSec = c.querySelector('[data-se-sec="friends"]:not([data-se-blank])');
    const dlcSec = c.querySelector('[data-se-sec="dlc"]:not([data-se-blank])');
    const newsSec = c.querySelector(':scope > .se-news');
    const actSec = c.querySelector('[data-se-sec="activity"]:not([data-se-blank])');

    const newsCount = newsSec ? newsSec.getElementsByClassName('se-news-card').length : 0;
    const dlcText = dlcSec ? txt(dlcSec.querySelector('.se-ach-view')) : '';
    const dlcNum = dlcSec ? ((dlcText.match(/\d+/) || [dlcSec.getElementsByClassName('se-dlc-tile').length || ''])[0]) : '';
    const frCount = frSec ? frSec.querySelectorAll('[data-se-fr-grid] > *:not([data-se-fr-cut])').length : 0;

    return {
      appid, name, coverUrl, minutes, lastPlayed, purchased,
      reviewScore, reviewPct, reviewLabel, reviewTone, metaScore, deckLabel, deckCat, installed,
      meta, features, players, ach, hltb, header,
      sections: {
        hasAch: Boolean(achSec && ach),
        hasFriends: Boolean(frSec),
        frCount: frCount > 0 ? String(frCount) : '',
        hasDlc: Boolean(dlcSec),
        dlcNum,
        hasNews: Boolean(newsSec && newsCount > 0),
        newsCount,
        hasActivity: Boolean(actSec),
      },
    };
  }

  function ensureChild(parent, cls, tag = 'div') {
    const firstCls = cls.split(' ')[0];
    for (const ch of parent.children) {
      if (ch.classList.contains(firstCls)) return ch;
    }
    const el = document.createElement(tag);
    el.className = cls;
    parent.append(el);
    return el;
  }

  function renderIdentity(c, d) {
    const idLeft = ensureChild(c, 'pb-lib-id-left', 'div');
    const metaLine = [d.meta.devs[0] || d.meta.pub, d.meta.release].filter(Boolean).join(' · ');
    const chips = [];
    if (d.reviewLabel && d.reviewPct) {
      chips.push(`<span class="pb-chip pb-chip-rev is-${d.reviewTone}"><i></i>${esc(d.reviewLabel)} · ${d.reviewPct}%</span>`);
    }
    if (d.deckLabel) {
      chips.push(`<span class="pb-chip">Steam Deck: ${esc(d.deckLabel)}</span>`);
    }
    for (const f of d.features) {
      chips.push(`<span class="pb-chip">${esc(f)}</span>`);
    }

    const sig = `${d.appid}|${d.name}|${d.coverUrl}|${metaLine}|${d.installed}|${chips.join('')}`;
    if (idLeft.dataset.pbSig === sig) return idLeft;
    idLeft.dataset.pbSig = sig;

    const statusBadge = d.installed
      ? '<span class="pb-lib-status-pill is-inst">Installato</span>'
      : '<span class="pb-lib-status-pill">Nella tua libreria</span>';

    idLeft.innerHTML =
      `<div class="pb-lib-cap">${d.coverUrl ? `<img src="${esc(d.coverUrl)}" alt="">` : ''}</div>` +
      `<div class="pb-lib-id-main">` +
        `<div class="pb-lib-id-top">${statusBadge}</div>` +
        `<h1 class="pb-lib-title">${esc(d.name || 'Gioco')}</h1>` +
        (metaLine ? `<div class="pb-lib-meta">${esc(metaLine)}</div>` : '') +
        (chips.length ? `<div class="pb-chips">${chips.join('')}</div>` : '') +
      `</div>`;
    return idLeft;
  }

  function buildNavStats(d) {
    const stats = [];
    stats.push([fmtHours(d.minutes), d.minutes > 0 && d.minutes < 60 ? 'Minuti di gioco' : 'Ore di gioco', true]);
    if (d.ach) {
      stats.push([`${d.ach.pct}%`, 'Completamento', false, d.ach.pct]);
    } else if (d.reviewPct > 0) {
      stats.push([`${d.reviewPct}%`, 'Recensioni positive', false]);
    }
    if (d.players) {
      stats.push([d.players, 'Giocatori attivi', false]);
    } else if (d.metaScore > 0) {
      stats.push([String(d.metaScore), 'Metacritic', false]);
    }
    if (!stats.length) return '';
    return `<div class="pb-nav-stats">${stats
      .slice(0, 3)
      .map(
        ([v, l, a, bar]) =>
          `<div class="pb-num${a ? ' is-accent' : ''}"><b>${esc(v)}</b><span>${esc(l)}</span>` +
          (bar >= 0 ? `<i class="pb-num-bar" aria-hidden="true"><i style="width:${Number(bar)}%"></i></i>` : '') +
          '</div>'
      )
      .join('')}</div>`;
  }

  const spyAttached = new WeakMap(); // scroller -> { container, raf }

  // All geometry is read first, then written: a write between reads forced a full-page layout per scroll frame.
  function updateScrollSpy(c, scroller) {
    const nav = c.querySelector(':scope > .pb-lib-nav');
    if (!nav) return;
    const st = scroller.scrollTop;
    const navRect = nav.getBoundingClientRect();
    const cap = st <= 200 ? scroller.querySelector('._2gZXhRmKUk68pA28-5ZmGQ .NZMJ6g2iVnFsOOp-lDmIP') : null;
    const heroExt = cap ? `${Math.max(0, Math.round(navRect.bottom - cap.getBoundingClientRect().bottom))}px` : '';

    const main = c.closest(`.${window.__se?.C?.AppDetailsMain || '_2Nq6ov7A1hGcHXVOXNt_OE'}`);
    const stickyBar = main?.querySelector('._2L3s2nzh7yCnNESfI5_dN1.jnXtv79jL6SXXwlJYPtQz');
    let barOffset = '';
    if (stickyBar) {
      const sr = scroller.getBoundingClientRect();
      const sb = stickyBar.querySelector('._3fLo166MlaNqP8r8tTyRz')?.getBoundingClientRect() || stickyBar.getBoundingClientRect();
      barOffset = `${Math.max(58, Math.round(sb.bottom - sr.top + 8))}px`;
    }

    const links = [...nav.querySelectorAll('.pb-nav-a')];
    let active = links[0];
    if (links.length && st >= 110) {
      const navBottom = navRect.bottom + 40;
      let bestTop = -Infinity;
      for (const b of links) {
        const sel = b.dataset.pbSel;
        const target = sel && c.querySelector(sel);
        if (!target) continue;
        const top = target.getBoundingClientRect().top;
        if (top <= navBottom && top > bestTop) {
          bestTop = top;
          active = b;
        }
      }
    }

    if (heroExt && scroller.style.getPropertyValue('--pb-hero-ext') !== heroExt) scroller.style.setProperty('--pb-hero-ext', heroExt);
    if (barOffset && c.style.getPropertyValue('--pb-sticky-bar-offset') !== barOffset) c.style.setProperty('--pb-sticky-bar-offset', barOffset);
    for (const b of links) {
      const on = b === active;
      if (b.classList.contains('is-on') !== on) b.classList.toggle('is-on', on);
    }
  }

  function bindScrollSpy(c) {
    const scroller = c.closest(SCROLLER);
    if (!scroller) return;
    const prev = spyAttached.get(scroller);
    if (prev) {
      prev.container = c;
      prev.ro?.observe(c);
      return;
    }
    const state = { container: c, raf: 0 };
    const onScroll = () => {
      if (document.hidden) {
        if (state.container?.isConnected) updateScrollSpy(state.container, scroller);
        return;
      }
      if (state.raf) return;
      state.raf = requestAnimationFrame(() => {
        state.raf = 0;
        if (state.container?.isConnected) updateScrollSpy(state.container, scroller);
      });
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(scroller);
    ro.observe(c);
    state.ro = ro;
    state.off = () => {
      scroller.removeEventListener('scroll', onScroll);
      ro.disconnect();
      if (state.raf) cancelAnimationFrame(state.raf);
    };
    spyAttached.set(scroller, state);
    activeSpies.add(state);
  }

  function renderNav(c, d) {
    const nav = ensureChild(c, 'pb-lib-nav', 'nav');
    const items = [{ id: 'top', label: 'Panoramica', icon: ICON.over, sel: null }];
    if (d.sections.hasAch) {
      items.push({ id: 'ach', label: 'Achievement', icon: ICON.ach, count: `${d.ach.got}/${d.ach.total}`, sel: '[data-se-sec="achievements"]' });
    }
    if (d.sections.hasFriends) {
      items.push({ id: 'friends', label: 'Amici', icon: ICON.friends, count: d.sections.frCount, sel: '[data-se-sec="friends"]' });
    }
    if (d.sections.hasDlc) {
      items.push({ id: 'dlc', label: 'DLC', icon: ICON.dlc, count: d.sections.dlcNum || '', sel: '[data-se-sec="dlc"]' });
    }
    if (d.sections.hasNews) {
      items.push({ id: 'news', label: 'Notizie', icon: ICON.news, count: String(d.sections.newsCount), sel: ':scope > .se-news' });
    }
    if (d.sections.hasActivity) {
      items.push({ id: 'act', label: 'Attività', icon: ICON.act, sel: '[data-se-sec="activity"]' });
    }

    const statsHtml = buildNavStats(d);
    const achPct = d.ach ? d.ach.pct : -1;
    const sig = `${d.appid}|${items.map((i) => `${i.id}:${i.count || ''}`).join(',')}|${statsHtml}|${achPct}`;
    if (nav.dataset.pbSig === sig) {
      bindScrollSpy(c);
      return nav;
    }

    const order = { ach: 0, news: 1, friends: 2, act: 3, dlc: 4 };
    const pos = (it) => {
      const t = it.sel && c.querySelector(it.sel);
      return t ? t.getBoundingClientRect().top : 1e6 + order[it.id];
    };
    const tops = new Map(items.map((it) => [it, pos(it)]));
    const rank = (it) => (it.id === 'top' ? -1 : it.id === 'dlc' ? 1 : 0);
    items.sort((a, b) => rank(a) - rank(b) || tops.get(a) - tops.get(b) || order[a.id] - order[b.id]);

    nav.dataset.pbSig = sig;
    nav.classList.remove('has-prog');

    const activeId = nav.querySelector('.pb-nav-a.is-on')?.dataset.pbNav || 'top';
    const tabsHtml = items
      .map(
        (it) =>
          `<button type="button" class="pb-nav-a${it.id === activeId ? ' is-on' : ''}" data-pb-nav="${esc(it.id)}" data-pb-sel="${esc(it.sel || '')}">` +
          `${it.icon}<span>${esc(it.label)}</span>${it.count ? `<em>${esc(it.count)}</em>` : ''}</button>`
      )
      .join('');

    nav.innerHTML = `<div class="pb-nav-tabs">${tabsHtml}</div>${statsHtml}`;

    for (const btn of nav.querySelectorAll('.pb-nav-a')) {
      btn.addEventListener('click', () => {
        const scroller = c.closest(SCROLLER);
        if (!scroller) return;
        const sel = btn.dataset.pbSel;
        if (!sel) {
          scroller.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const target = c.querySelector(sel);
          if (target) {
            const sr = scroller.getBoundingClientRect();
            const tr = target.getBoundingClientRect();
            const offset = nav.offsetHeight + 76;
            const y = scroller.scrollTop + (tr.top - sr.top) - offset;
            scroller.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
          }
        }
        for (const b of nav.querySelectorAll('.pb-nav-a')) b.classList.toggle('is-on', b === btn);
      });
    }
    bindScrollSpy(c);
    return nav;
  }

  function renderEmphasisCard(c, d) {
    const card = ensureChild(c, 'pb-lib-emphasis pb-lib-card', 'section');
    let eyebrow = '';
    let big = '';
    let unit = '';
    let subRows = [];
    let prog = null;
    let clickable = false;

    if (d.hltb && d.hltb.items.length) {
      eyebrow = 'HowLongToBeat';
      const first = d.hltb.items[0];
      const playedH = d.minutes / 60;
      if (d.minutes > 0 && isFinite(first.num) && first.num > 0) {
        big = `${fmtHours(d.minutes)}h`;
        unit = `/ ${first.time}`;
        const pct = Math.min(100, Math.round((100 * playedH) / first.num));
        prog = { pct, label: `${first.labelIt} (${pct}%)` };
      } else {
        big = first.time;
        unit = first.labelIt;
      }
      subRows = d.hltb.items.map((x) => `<span class="pb-emph-pill"><b>${esc(x.time)}</b> ${esc(x.labelIt)}</span>`);
      clickable = Boolean(d.hltb.btn);
    } else if (d.minutes > 0) {
      eyebrow = 'La tua attività';
      big = d.minutes < 60 ? fmtHours(d.minutes) : `${fmtHours(d.minutes)}h`;
      unit = d.minutes < 60 ? 'minuti giocati' : 'ore totali';
      if (d.lastPlayed) subRows.push(`<span class="pb-emph-pill">Ultimo avvio: <b>${esc(fmtDate(d.lastPlayed))}</b></span>`);
      if (d.purchased) subRows.push(`<span class="pb-emph-pill">In libreria dal <b>${esc(fmtDate(d.purchased))}</b></span>`);
    } else if (d.reviewPct > 0) {
      eyebrow = 'Valutazione Steam';
      big = `${d.reviewPct}%`;
      unit = d.reviewLabel || 'Recensioni positive';
      if (d.metaScore > 0) subRows.push(`<span class="pb-emph-pill">Metacritic <b>${d.metaScore}</b></span>`);
      if (d.purchased) subRows.push(`<span class="pb-emph-pill">In libreria dal <b>${esc(fmtDate(d.purchased))}</b></span>`);
    } else {
      eyebrow = 'Libreria';
      big = d.installed ? 'Pronto' : 'Libreria';
      unit = d.installed ? 'Installato su questo PC' : 'Non ancora installato';
      if (d.purchased) subRows.push(`<span class="pb-emph-pill">Aggiunto il <b>${esc(fmtDate(d.purchased))}</b></span>`);
    }

    const sig = `${d.appid}|${eyebrow}|${big}|${unit}|${subRows.join('')}|${prog ? `${prog.pct}:${prog.label}` : ''}|${clickable}`;
    if (card.dataset.pbSig === sig) return card;
    card.dataset.pbSig = sig;
    card.classList.toggle('is-clickable', clickable);

    card.innerHTML =
      `<div class="pb-emph-head"><span class="pb-deal-k">${esc(eyebrow)}</span>${clickable ? '<span class="pb-emph-more">Dettagli</span>' : ''}</div>` +
      `<div class="pb-emph-main"><b class="pb-deal-pct">${esc(big)}</b>${unit ? `<span class="pb-emph-unit">${esc(unit)}</span>` : ''}</div>` +
      (prog ? `<div class="pb-emph-bar"><div class="pb-bar"><i style="width:${prog.pct}%"></i></div><span>${esc(prog.label)}</span></div>` : '') +
      (subRows.length ? `<div class="pb-emph-pills">${subRows.join('')}</div>` : '');

    card.onclick = clickable ? () => readHltb(d.header)?.btn?.click() : null;
    return card;
  }

  function syncActionCardState(c) {
    const bar = c.querySelector(`:scope > ${INPAGE_BAR}`);
    if (!bar) return;
    const statsWrap = bar.querySelector('._1YbtIWcfkQJOysLXQbwzRf');
    if (!statsWrap) return;

    // Check if any non-duplicate stat (Copy, Cloud, Size on Disk, non-hidden LastPlayed) is actually visible
    let hasVisible = false;
    if (statsWrap.querySelector('.se-copy-stat, [data-se-stat="size"], ._2cRYms-zZc4misk9tj3bt8 ._1nxYsdQLxAV_i8JIm-f64w._2sKVnd_AUg44QSdoAp8Lne')) {
      hasVisible = true;
    } else {
      for (const lp of statsWrap.querySelectorAll('._3pS8kMrtScuY1Qf-W8tmRV')) {
        if (lp.offsetParent !== null && !lp.hasAttribute('data-se-folded')) {
          hasVisible = true;
          break;
        }
      }
    }
    const nextVal = hasVisible ? '' : '1';
    if ((bar.dataset.pbEmptyStats || '') !== nextVal) {
      if (nextVal) bar.dataset.pbEmptyStats = nextVal;
      else delete bar.dataset.pbEmptyStats;
    }
  }

  // Masonry row span sync for Penumbra cards + SE's un-dissolved InnerContainer
  const observed = new WeakSet();
  const GAP = 16;
  const ro = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target;
      if (!el.isConnected) continue;
      const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      if (h > 0) el.style.setProperty('--se-span', String(Math.ceil(h + GAP)));
    }
  });

  function observeSpan(el) {
    if (!el || observed.has(el)) return;
    observed.add(el);
    ro.observe(el);
  }

  const containerMeta = new WeakMap(); // c -> { spansScanned: boolean, lastAppId: number }

  const achOpen = new Set();
  const achMeasure = new WeakMap();
  function renderAchFold(c, d) {
    const sec = c.querySelector('[data-se-sec="achievements"]');
    const row = sec?.querySelector('.se-ach-row');
    let btn = sec?.querySelector('.pb-ach-more');
    let m = row && achMeasure.get(row);
    if (row && (!m || m.n !== row.children.length || !m.h || m.w !== innerWidth)) {
      m = { n: row.children.length, w: innerWidth, cols: getComputedStyle(row).gridTemplateColumns.split(' ').length, h: row.firstElementChild?.offsetHeight || 0 };
      achMeasure.set(row, m);
    }
    const hidden = m ? m.n - m.cols : 0;
    if (!row || !row.firstElementChild || hidden <= 0) {
      btn?.remove();
      sec?.removeAttribute('data-pb-fold');
      return;
    }
    const open = achOpen.has(d.appid);
    const fold = open ? 'open' : 'closed';
    if (sec.dataset.pbFold !== fold) sec.dataset.pbFold = fold;
    const rh = `${m.h}px`;
    if (sec.style.getPropertyValue('--pb-ach-h') !== rh) sec.style.setProperty('--pb-ach-h', rh);
    if (!btn || btn.previousElementSibling !== row) {
      btn?.remove();
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-ach-more';
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.app);
        if (!achOpen.delete(id)) achOpen.add(id);
        renderAchFold(c, readGameData(c));
      });
      row.after(btn);
    }
    if (btn.dataset.app !== String(d.appid)) btn.dataset.app = String(d.appid);
    const label = open ? 'Mostra meno' : `Mostra tutti · altri ${hidden}`;
    if (btn.dataset.label !== label) {
      btn.dataset.label = label;
      btn.innerHTML = `<span>${esc(label)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
      btn.setAttribute('aria-expanded', String(open));
    }
  }

  function enhanceContainer(c, scanSections) {
    if (!c.isConnected || !c.querySelector('.OhSdLYuggDtBcWjYP0j_9')) return;
    const d = readGameData(c);
    if (!d.appid && !d.name) return;

    renderIdentity(c, d);
    renderNav(c, d);
    renderAchFold(c, d);
    const emph = renderEmphasisCard(c, d);
    syncActionCardState(c);

    let meta = containerMeta.get(c);
    if (!meta) {
      meta = { spansScanned: false, lastAppId: 0 };
      containerMeta.set(c, meta);
    }
    if (scanSections || !meta.spansScanned || meta.lastAppId !== d.appid) {
      meta.spansScanned = true;
      meta.lastAppId = d.appid;
      observeSpan(emph);
      const glance = c.querySelector(`._25oBZpa3dUcMw8QAsa2u67 > ._2jPMy2QZr8bWi6yrk5ZzHA > ${INFO_INNER}`);
      observeSpan(glance);
      for (const sec of c.querySelectorAll('[data-se-sec], :scope > .se-news')) observeSpan(sec);
    }
  }

  function findActiveContainer() {
    const se = window.__se;
    const tgCls = se?.C?.AppDetailsTransitionGroup || '_2Dd4T78PcCTUVgOtDGFY5j';
    const rootScope = document.querySelector(`.${tgCls}`) || document;
    const list = rootScope.querySelectorAll(CONTAINER);
    let fallback = null;
    for (const c of list) {
      if (!c.querySelector('.OhSdLYuggDtBcWjYP0j_9')) continue;
      if (c.offsetParent !== null) return c;
      fallback = c;
    }
    return fallback;
  }

  let pageMoTarget = null;
  let rafId = 0;
  let debounceTimer = 0;
  let lastRunAt = 0;
  let pendingForce = false;
  let pendingScan = false;
  let settleTimers = [];
  const activeSpies = new Set();

  function clearSettle() {
    for (const id of settleTimers) clearTimeout(id);
    settleTimers = [];
  }

  function isIgnoredMutation(m) {
    const t = m.target;
    if (!(t instanceof Element)) return false;
    if (t.closest('.pb-lib-id-left, .pb-lib-nav, .pb-lib-emphasis, .pb-ach-more')) return true;
    // Ignore hover/tooltip/scroll churn inside activity feed items or achievement tooltip portals
    if (t.closest('.se-ach-tip, .se-tip-label, [data-se-sec="activity"] .UVeN0kaD3zv1feMj_mMw5')) return true;
    return false;
  }

  function runPass() {
    rafId = 0;
    debounceTimer = 0;
    const scan = pendingScan;
    pendingForce = false;
    pendingScan = false;
    lastRunAt = performance.now();

    const c = findActiveContainer();
    if (!c) return;
    attachPageObserver(c);
    enhanceContainer(c, scan);
  }

  function schedule(force = false, scan = false) {
    if (!GAME_ROUTE_RE.test(currentRoute())) return;
    if (force) pendingForce = true;
    if (scan) pendingScan = true;
    if (rafId || debounceTimer) return;

    const elapsed = performance.now() - lastRunAt;
    if (!pendingForce && elapsed < 100) {
      debounceTimer = setTimeout(() => {
        debounceTimer = 0;
        if (!rafId && GAME_ROUTE_RE.test(currentRoute())) {
          if (document.hidden) runPass();
          else rafId = requestAnimationFrame(runPass);
        }
      }, 100 - elapsed);
      return;
    }
    if (document.hidden) {
      debounceTimer = setTimeout(() => {
        debounceTimer = 0;
        if (!rafId && GAME_ROUTE_RE.test(currentRoute())) runPass();
      }, 16);
      return;
    }
    rafId = requestAnimationFrame(runPass);
  }

  const pageMo = new MutationObserver((mutations) => {
    let relevant = false;
    let addedSections = false;
    for (const m of mutations) {
      if (isIgnoredMutation(m)) continue;
      relevant = true;
      for (const n of m.addedNodes) {
        if (n.nodeType === 1 && (n.matches?.('[data-se-sec], .se-news') || n.querySelector?.('[data-se-sec], .se-news'))) {
          addedSections = true;
          break;
        }
      }
      if (addedSections) break;
    }
    if (relevant) schedule(false, addedSections);
  });

  function attachPageObserver(c) {
    const mainCls = window.__se?.C?.AppDetailsMain || '_2Nq6ov7A1hGcHXVOXNt_OE';
    const target = c.closest(`.${mainCls}`) || c;
    if (target === pageMoTarget) return;
    pageMo.disconnect();
    pageMoTarget = target;
    pageMo.observe(target, { childList: true, subtree: true });
  }

  function disconnectPageObserver() {
    pageMo.disconnect();
    pageMoTarget = null;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = 0;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    clearSettle();
  }

  // Shallow observer ONLY used briefly while waiting for AppDetailsTransitionGroup on game route
  let waitMo = null;
  let lastRoute = '';

  function onRouteChange(pathname = currentRoute()) {
    const isGame = GAME_ROUTE_RE.test(pathname);
    if (!isGame) {
      lastRoute = pathname;
      disconnectPageObserver();
      if (waitMo) {
        waitMo.disconnect();
        waitMo = null;
      }
      return;
    }

    const changed = pathname !== lastRoute;
    lastRoute = pathname;
    if (changed) {
      // Reset pageMo target so it binds to the newly active AppDetailsMain once mounted
      disconnectPageObserver();
    }

    const c = findActiveContainer();
    if (c) {
      if (waitMo) {
        waitMo.disconnect();
        waitMo = null;
      }
      attachPageObserver(c);
      schedule(true, true);
    } else if (!waitMo) {
      const tgCls = window.__se?.C?.AppDetailsTransitionGroup || '_2Dd4T78PcCTUVgOtDGFY5j';
      const mountHost = document.querySelector(`.${tgCls}`) || document.querySelector('.MainPanel');
      if (mountHost) {
        waitMo = new MutationObserver(() => {
          const found = findActiveContainer();
          if (found) {
            waitMo?.disconnect();
            waitMo = null;
            attachPageObserver(found);
            schedule(true, true);
          }
        });
        waitMo.observe(mountHost, { childList: true, subtree: true });
      }
    }

    if (changed) {
      clearSettle();
      // Bounded settle checks for delayed async Steam stats (player count / achievement progress)
      settleTimers.push(setTimeout(() => schedule(true, true), 450));
      settleTimers.push(setTimeout(() => schedule(true, true), 1500));
    }
  }

  let unlistenHistory = null;
  let bootPoll = null;
  const onHltbReady = () => schedule(true, false);
  const onVisibility = () => {
    if (!document.hidden && GAME_ROUTE_RE.test(currentRoute())) schedule(true, true);
  };

  function start() {
    window.addEventListener('se-hltb-ready', onHltbReady);
    document.addEventListener('visibilitychange', onVisibility);

    const bindHistory = () => {
      const hist = window.__se?.mainWindow?.()?.m_history;
      if (hist?.listen) {
        unlistenHistory = hist.listen((loc) => onRouteChange(loc?.pathname || currentRoute()));
        onRouteChange(currentRoute());
        return true;
      }
      return false;
    };

    if (!bindHistory()) {
      let tries = 0;
      bootPoll = setInterval(() => {
        tries++;
        if (bindHistory() || tries > 30) {
          clearInterval(bootPoll);
          bootPoll = null;
          if (!unlistenHistory) onRouteChange(currentRoute());
        }
      }, 200);
    }
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });

  window.__PENUMBRA_LIB_CLEANUP__ = () => {
    disconnectPageObserver();
    if (waitMo) {
      waitMo.disconnect();
      waitMo = null;
    }
    if (bootPoll) {
      clearInterval(bootPoll);
      bootPoll = null;
    }
    try { unlistenHistory?.(); } catch {}
    window.removeEventListener('se-hltb-ready', onHltbReady);
    document.removeEventListener('visibilitychange', onVisibility);
    ro.disconnect();
    for (const s of activeSpies) s.off?.();
    activeSpies.clear();
    document.querySelectorAll('.pb-lib-id-left, .pb-lib-nav, .pb-lib-stats, .pb-lib-emphasis').forEach((el) => el.remove());
    document.querySelectorAll('[data-pb-empty-stats]').forEach((el) => el.removeAttribute('data-pb-empty-stats'));
    root.classList.remove('pb-lib');
  };
})();
