/*
 * [Aura Expressive v2] Community Progressive Enhancement (js/aura-community.js)
 * - Activates 4-column responsive Bento Masonry (html.aura-masonry) on #AppHubCards
 *   using ResizeObserver + MutationObserver (Level-A pure CSS fallback if absent)
 * - Loads crisp library_hero.jpg into Game Hub hero banners (.apphub_HomeHeader)
 */
(() => {
  'use strict';

  if (location.hostname !== 'steamcommunity.com') return;
  if (window.__AURA_COMMUNITY_BOOTED__) return;
  window.__AURA_COMMUNITY_BOOTED__ = true;

  const root = document.documentElement;

  const initMasonry = () => {
    const off =
      Boolean(document.querySelector('link[href*="web-masonry-off.css"]')) ||
      getComputedStyle(root).getPropertyValue('--aura-web-masonry').trim() === '0';
    if (off) return;
    const grid = document.getElementById('AppHubCards');
    if (!grid) return;

    root.classList.add('aura-masonry');

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
        if (h > 0) {
          const val = String(Math.ceil((h + 16) / 4));
          if (entry.target.style.getPropertyValue('--aura-span') !== val) {
            entry.target.style.setProperty('--aura-span', val);
          }
        }
      }
    });

    const scan = () => {
      const cards = grid.querySelectorAll('.apphub_Card:not([data-aura-m])');
      for (const card of cards) {
        card.dataset.auraM = '1';
        ro.observe(card);
      }
    };

    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        scan();
      });
    });
    mo.observe(grid, { childList: true, subtree: true });
  };

  const initHubHeroArt = () => {
    const match = /^\/app\/(\d+)(?:\/|$)/i.exec(location.pathname);
    if (!match) return;
    const header = document.querySelector('.apphub_HomeHeader');
    if (!header) return;

    const appId = match[1];
    const sources = [
      `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_hero.jpg`,
      `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/library_hero.jpg`,
    ];

    const tryNext = (idx) => {
      if (idx >= sources.length) return;
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth < 100) {
          tryNext(idx + 1);
          return;
        }
        header.style.setProperty('--aura-hub-art', `url(${JSON.stringify(sources[idx])})`);
        header.setAttribute('data-aura-hub-art', '');
      };
      img.onerror = () => tryNext(idx + 1);
      img.src = sources[idx];
    };

    tryNext(0);
  };

  const boot = () => {
    initMasonry();
    initHubHeroArt();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
