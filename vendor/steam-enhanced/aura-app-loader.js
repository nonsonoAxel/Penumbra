/*
 * [Aura Expressive] Store /app/<id>/ Game Page Loader.
 * Paired with render-blocking vendor/steam-enhanced/aura/app-prepaint.css via skin.json Patches.
 * - Pre-paint hiding is owned by app-prepaint.css (active at Frame 0 before this module runs)
 * - Timer hierarchy: site-loader cap (1200ms) < JS fallback (2200ms) < CSS release (3000ms)
 * - Downloads i18n, site-loader, and store/loader in parallel (async = false keeps order)
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const reveal = () => {
    if (!root.hasAttribute('data-se-styled')) {
      if (performance.now() >= 2900) root.setAttribute('data-aura-late-reveal', '');
      root.setAttribute('data-se-styled', '');
    }
  };

  if (location.hostname !== 'store.steampowered.com' || !/^\/app\/\d+(?:\/|$)/i.test(location.pathname)) {
    reveal();
    return;
  }
  if (window.__AURA_SE_APP_BOOTED__) return;
  window.__AURA_SE_APP_BOOTED__ = true;

  const self =
    document.currentScript?.src ||
    [...document.scripts].find((s) => /\/vendor\/steam-enhanced\/aura-app-loader\.js(?:[?#]|$)/.test(s.src))?.src;
  if (!self) {
    console.warn('[Aura Expressive] Store /app/ loader: theme folder not found.');
    reveal();
    return;
  }

  const head = document.head ?? root;
  root.classList.add('se-store', 'se-store-app');

  // Secondary JS safety net if a script fails before site-loader takes over (after site-loader's 1200ms cap)
  const fallbackTimer = setTimeout(reveal, 2200);

  const urlOf = (rel) => new URL(rel, self).href;
  const queueScript = (rel) =>
    new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = urlOf(rel);
      s.async = false;
      s.addEventListener('load', resolve, { once: true });
      s.addEventListener('error', resolve, { once: true });
      head.append(s);
    });

  Promise.all([
    queueScript('core/i18n.js'),
    queueScript('web/shared/site-loader.js'),
    queueScript('web/store/loader.js'),
  ]).then(() => {
    try {
      window.__seWeb?.start?.('__seStore');
    } catch (err) {
      console.error('[Aura Expressive] Store /app/ start failed:', err);
    }
    if (!window.__seStore) {
      root.classList.remove('se-store', 'se-store-app');
      clearTimeout(fallbackTimer);
      reveal();
    }
  });
})();
