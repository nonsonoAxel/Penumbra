/*
 * [Aura Expressive] Fullscreen Background Autoplay Trailer inside Steam-Enhanced's /app/ Hero.
 * - Finds the primary trailer from SE's trailers API OR directly from Steam's /api/appdetails
 * - Autoplays muted inside .se-app-hero__art behind the logo & floating bar (smooth fade-in)
 * - Mounts Fullscreen (⛶), Mute/Unmute (🔇/🔊) and Play/Pause (⏸/▶) glass buttons directly in
 *   the top toolbar (.page_title_area .apphub_OtherSiteInfo) on the same single horizontal row
 * - Clicking Fullscreen sends the playing hero trailer straight to true fullscreen (with audio +
 *   native controls, restoring muted background playback cleanly on Esc)
 * - Smart auto-pause on scroll out of view, SE lightbox (.se-viewer-open), or window hidden
 */
(() => {
  'use strict';
  const web = window.__seWeb;
  if (!web) return;

  const SELF = document.currentScript?.src;
  const HLS_VENDOR = '../vendor/hls.min.js';

  const ICON_FULLSCREEN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
  const ICON_MUTED = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
  const ICON_SOUND = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const ICON_PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>`;
  const ICON_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.2v13.6a1 1 0 0 0 1.52.85l10.6-6.8a1 1 0 0 0 0-1.7L8.52 4.35A1 1 0 0 0 7 5.2Z"/></svg>`;

  const loadHls = () => {
    window.__auraHlsP ??= new Promise((resolve) => {
      if (window.Hls?.isSupported?.()) return resolve(window.Hls);
      if (!SELF) return resolve(null);
      const url = new URL(HLS_VENDOR, SELF);
      url.search = new URL(SELF).search;
      const s = document.createElement('script');
      s.src = url.href;
      s.dataset.seFeature = 'aura-hls';
      s.addEventListener('load', () => resolve(window.Hls?.isSupported?.() ? window.Hls : null), { once: true });
      s.addEventListener('error', () => resolve(null), { once: true });
      (document.head ?? document.documentElement).append(s);
    });
    return window.__auraHlsP;
  };

  function extractUrls(val, out = []) {
    if (typeof val === 'string') {
      if (/^https?:\/\//.test(val)) out.push(val);
    } else if (val && typeof val === 'object') {
      for (const v of Object.values(val)) extractUrls(v, out);
    }
    return out;
  }

  async function fetchFirstTrailerDirect(appId) {
    try {
      const res = await fetch(`/api/appdetails?appids=${appId}&filters=movies`, { credentials: 'same-origin' });
      if (!res.ok) return null;
      const data = await res.json();
      const movies = data?.[appId]?.data?.movies;
      if (!Array.isArray(movies) || !movies.length) return null;
      for (const m of movies) {
        const urls = extractUrls(m);
        const hlsList = urls.filter((u) => /\.m3u8(?:[?#]|$)/i.test(u));
        const mp4List = urls.filter((u) => /\.(?:mp4|webm)(?:[?#]|$)/i.test(u) && !/microtrailer/i.test(u));
        const hls = m.hls_h264 || hlsList.find((u) => /h264|264/i.test(u)) || hlsList[0] || '';
        const mp4 = m.mp4?.max || m.mp4?.['480'] || m.webm?.max || m.webm?.['480'] || mp4List[0] || '';
        if (hls || mp4) return { hls, mp4, title: m.name || '' };
      }
    } catch {}
    return null;
  }

  web.define((dom) => {
    const { el, ready, scope } = dom;
    const life = scope();

    const appId = /^\/app\/(\d+)/i.exec(location.pathname)?.[1];
    if (!appId) return () => life.destroy();

    let destroyed = false;
    let hls = null;
    let video = null;
    let userPaused = false;
    let inView = true;
    let preFsMuted = true;
    let preFsPaused = false;

    life.add(() => {
      destroyed = true;
    });

    (async () => {
      await ready();
      if (destroyed) return;

    const isItalian = (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('it');
    const L_GROUP = isItalian ? 'Controlli trailer' : 'Trailer controls';
    const L_FS = isItalian ? 'Trailer a schermo intero' : 'Fullscreen trailer';
    const L_MUTE = isItalian ? 'Disattiva audio trailer' : 'Mute trailer';
    const L_UNMUTE = isItalian ? 'Attiva audio trailer' : 'Unmute trailer';
    const L_PAUSE = isItalian ? 'Metti in pausa trailer' : 'Pause trailer';
    const L_PLAY = isItalian ? 'Riproduci trailer' : 'Play trailer';

    const waitForHero = () =>
      new Promise((resolve) => {
        const find = () => document.querySelector('.se-app-hero');
        const existing = find();
        if (existing) return resolve(existing);
        let done = false;
        const finish = (node) => {
          if (done) return;
          done = true;
          mo.disconnect();
          clearTimeout(timer);
          resolve(node);
        };
        const mo = new MutationObserver(() => {
          const hit = find();
          if (hit) finish(hit);
        });
        mo.observe(document.body || document.documentElement, { childList: true, subtree: true });
        const timer = setTimeout(() => finish(find()), 6000);
        life.add(() => finish(null));
      });

    const hero = await waitForHero();
    if (destroyed || !hero) return;
    const art = hero.querySelector('.se-app-hero__art');
    if (!art) return;

    // [EXP] Hero bleed: measure .se-app-summary so hero art & trailer dissolve cleanly behind the summary cards
    (() => {
      let summary = null;
      let bleedRo = null;
      let bleedMo = null;
      let bleedMoTimer = 0;
      let rafId = 0;

      const clearBleed = () => {
        hero.removeAttribute('data-aura-bleed');
        hero.style.removeProperty('--aura-hero-bleed');
        document.documentElement.classList.remove('aura-hero-bleed');
      };

      const measure = () => {
        rafId = 0;
        if (destroyed) return;
        if (getComputedStyle(document.documentElement).getPropertyValue('--aura-web-hero').trim() === '0') {
          clearBleed();
          return;
        }
        if (!summary || !summary.isConnected) {
          const next = document.querySelector('.se-app-summary');
          if (next && next !== summary) {
            attachSummary(next);
            return;
          }
          summary = next;
        }
        if (!summary || !document.documentElement.classList.contains('se-app-summary-on')) {
          clearBleed();
          return;
        }
        const hRect = hero.getBoundingClientRect();
        const sRect = summary.getBoundingClientRect();
        const bleed = Math.max(0, Math.min(900, Math.round(sRect.bottom - hRect.bottom)));
        if (bleed > 0) {
          hero.style.setProperty('--aura-hero-bleed', `${bleed}px`);
          hero.setAttribute('data-aura-bleed', '');
          document.documentElement.classList.add('aura-hero-bleed');
        } else {
          clearBleed();
        }
      };

      const scheduleMeasure = () => {
        if (destroyed || rafId) return;
        rafId = requestAnimationFrame(measure);
      };

      const attachSummary = (node) => {
        if (!node || summary === node) return;
        summary = node;
        bleedRo?.disconnect();
        if (typeof ResizeObserver === 'function') {
          bleedRo = new ResizeObserver(scheduleMeasure);
          bleedRo.observe(hero);
          bleedRo.observe(summary);
        }
        scheduleMeasure();
      };

      const initialSummary = document.querySelector('.se-app-summary');
      if (initialSummary) {
        attachSummary(initialSummary);
      } else {
        const container = hero.closest('.page_content_ctn') || document.body || document.documentElement;
        bleedMo = new MutationObserver(() => {
          const hit = document.querySelector('.se-app-summary');
          if (hit) {
            clearTimeout(bleedMoTimer);
            bleedMo?.disconnect();
            bleedMo = null;
            attachSummary(hit);
          }
        });
        bleedMo.observe(container, { childList: true, subtree: true });
        bleedMoTimer = setTimeout(() => {
          bleedMo?.disconnect();
          bleedMo = null;
        }, 8000);
      }

      const onWinResize = () => scheduleMeasure();
      window.addEventListener('resize', onWinResize, { passive: true });

      life.add(() => {
        if (rafId) cancelAnimationFrame(rafId);
        clearTimeout(bleedMoTimer);
        bleedRo?.disconnect();
        bleedMo?.disconnect();
        window.removeEventListener('resize', onWinResize);
        clearBleed();
      });
    })();

    // Respect user Web preference: "Solo copertina" skips trailer network fetch & video entirely
    if (getComputedStyle(document.documentElement).getPropertyValue('--aura-web-autoplay').trim() === '0') {
      return;
    }

    // Find trailer via SE trailers API first, with direct Steam /api/appdetails fallback
    let first = null;
    try {
      const list = await web.parts?.trailers?.readTrailerMedia?.();
      first = list?.find((t) => t?.hls || t?.mp4) || null;
    } catch {}
    if (!first) {
      first = await fetchFirstTrailerDirect(appId);
    }
    if (destroyed || !first) return;

    // Build background video + lightweight scrim inside hero art
    video = el('video', {
      class: 'aura-hero-video',
      muted: true,
      loop: true,
      playsInline: true,
      preload: 'auto',
      'aria-hidden': 'true',
    });
    video.muted = true;
    video.volume = 0.65;
    const scrim = el('div', { class: 'aura-hero-video-scrim', 'aria-hidden': 'true' });
    art.append(video, scrim);

    // Bottom-right floating glass controls
    const fsBtn = el('button', {
      class: 'aura-hero-vid-btn aura-hero-vid-fs',
      type: 'button',
      title: L_FS,
      'aria-label': L_FS,
    });
    fsBtn.innerHTML = ICON_FULLSCREEN;

    const muteBtn = el('button', {
      class: 'aura-hero-vid-btn',
      type: 'button',
      title: L_UNMUTE,
      'aria-label': L_UNMUTE,
      'aria-pressed': 'true',
      hidden: true,
    });
    muteBtn.innerHTML = ICON_MUTED;

    const playBtn = el('button', {
      class: 'aura-hero-vid-btn',
      type: 'button',
      title: L_PAUSE,
      'aria-label': L_PAUSE,
      'aria-pressed': 'false',
      hidden: true,
    });
    playBtn.innerHTML = ICON_PAUSE;

    const controls = el('div', { class: 'aura-hero-vid-controls', role: 'group', 'aria-label': L_GROUP }, [fsBtn, muteBtn, playBtn]);

    let io = null;
    let viewerMo = null;
    let onVis = null;
    let onFullscreenChange = null;
    let hlsStopped = false;

    // Register cleanup immediately so early returns during await loadHls() never leak observers or DOM
    life.add(() => {
      destroyed = true;
      io?.disconnect();
      viewerMo?.disconnect();
      if (onVis) document.removeEventListener('visibilitychange', onVis);
      if (onFullscreenChange) document.removeEventListener('fullscreenchange', onFullscreenChange);
      try { hls?.destroy(); } catch {}
      hls = null;
      if (video) {
        try {
          video.pause();
          video.removeAttribute('src');
          video.load();
        } catch {}
        video.remove();
        video = null;
      }
      scrim.remove();
      controls.remove();
    });

    const mountControls = () => {
      if (controls.parentElement !== hero) {
        hero.append(controls);
      }
    };
    mountControls();

    let lastMuted = null;
    let lastPaused = null;
    const syncButtons = () => {
      if (!video) return;
      const muted = video.muted;
      if (muted !== lastMuted) {
        lastMuted = muted;
        muteBtn.innerHTML = muted ? ICON_MUTED : ICON_SOUND;
        muteBtn.title = muted ? L_UNMUTE : L_MUTE;
        muteBtn.setAttribute('aria-label', muteBtn.title);
        muteBtn.setAttribute('aria-pressed', String(muted));
      }

      const paused = userPaused || video.paused;
      if (paused !== lastPaused) {
        lastPaused = paused;
        playBtn.innerHTML = paused ? ICON_PLAY : ICON_PAUSE;
        playBtn.title = paused ? L_PLAY : L_PAUSE;
        playBtn.setAttribute('aria-label', playBtn.title);
        playBtn.setAttribute('aria-pressed', String(paused));
      }
      video.classList.toggle('is-paused', userPaused && document.fullscreenElement !== video);
    };

    const inFullscreen = () => document.fullscreenElement === video;

    const shouldPlay = () => {
      if (destroyed) return false;
      if (inFullscreen()) return true;
      return (
        !userPaused &&
        inView &&
        !document.hidden &&
        !document.documentElement.classList.contains('se-viewer-open')
      );
    };

    const syncPlayback = () => {
      if (!video) return;
      if (shouldPlay()) {
        if (hls && hlsStopped) {
          hlsStopped = false;
          try { hls.startLoad(); } catch {}
        }
        video.play().catch(() => {});
      } else {
        if (!video.paused) video.pause();
        if (hls && !hlsStopped) {
          hlsStopped = true;
          try { hls.stopLoad(); } catch {}
        }
      }
      syncButtons();
    };

    fsBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (video && (video.readyState >= 1 || video.src || hls)) {
        try {
          preFsMuted = video.muted;
          preFsPaused = userPaused;
          userPaused = false;
          video.muted = false;
          video.controls = true;
          video.classList.add('is-ready');
          video.classList.remove('is-paused');
          await video.requestFullscreen();
          syncPlayback();
          return;
        } catch {
          video.controls = false;
          video.muted = preFsMuted;
          userPaused = preFsPaused;
          syncPlayback();
        }
      }
      web.parts?.trailers?.openTrailer?.(0);
    });

    onFullscreenChange = () => {
      if (!video) return;
      if (document.fullscreenElement === video) {
        video.controls = true;
        video.muted = false;
        syncPlayback();
      } else {
        video.controls = false;
        video.muted = preFsMuted;
        userPaused = preFsPaused;
        syncPlayback();
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);

    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      if (!video.muted && userPaused) {
        userPaused = false;
        syncPlayback();
      } else {
        syncButtons();
      }
    });

    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userPaused = !userPaused;
      syncPlayback();
    });

    video.addEventListener('playing', () => {
      if (destroyed) return;
      if (!shouldPlay()) {
        video.pause();
        return;
      }
      video.classList.add('is-ready');
      muteBtn.hidden = false;
      playBtn.hidden = false;
      mountControls();
      syncButtons();
    });

    // Observe art (includes [EXP] bleed zone) so video stays playing smoothly behind .se-app-summary and pauses below it
    io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.08 },
    );
    io.observe(art);

    viewerMo = new MutationObserver(() => {
      mountControls();
      syncPlayback();
    });
    viewerMo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    onVis = () => syncPlayback();
    document.addEventListener('visibilitychange', onVis);

    const playMp4Fallback = () => {
      if (destroyed || !first.mp4) return;
      video.src = first.mp4;
      syncPlayback();
    };

    if (first.hls) {
      const Hls = await loadHls();
      if (destroyed) return;
      if (Hls) {
        hls = new Hls({
          enableWorker: true,
          capLevelToPlayerSize: true,
          startLevel: -1,
          maxBufferLength: 16,
          backBufferLength: 90,
        });
        hls.on(Hls.Events.ERROR, (_ev, data) => {
          if (data?.fatal) {
            try { hls?.destroy(); } catch {}
            hls = null;
            playMp4Fallback();
          }
        });
        hls.loadSource(first.hls);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => syncPlayback());
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = first.hls;
        syncPlayback();
      } else {
        playMp4Fallback();
      }
    } else {
      playMp4Fallback();
    }
    })();

    return () => life.destroy();
  });
})();
