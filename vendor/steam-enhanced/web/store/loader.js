/*
 * [Aura Expressive] Steam-Enhanced Store /app/<id>/ Game Page Manifest.
 * Runs ONLY on /app/<id>/ pages (Store Home & all other Store pages stay classic Aura).
 * Adds aura-hero-video.js (big-screen autoplay background trailer inside SE's hero)
 * and ../../aura/se-app-bridge.css (Aura Hyper Violet / Glass Dusk / Poppins tokens).
 */
(() => {
  'use strict';

  const isApp = (path) => /^\/app\/\d+(?:\/|$)/i.test(path);

  window.__seWeb.configure({
    siteClass: 'se-store',
    common: 'full',
    pages: {
      app: { test: isApp, root: 'se-store-app' },
      rows: { test: isApp, root: 'se-store-rows' },
    },
    files: [
      { css: 'shared/layout.css' },
      { css: 'shared/ui.css' },
      { css: 'shared/ui-buttons.css' },
      { css: 'shared/ui-flags.css' },
      { css: 'shared/ui-price.css' },
      { css: 'shared/ui-hover.css' },
      { js: 'shared/review.js' },
      { css: 'shared/modals.css' },
      { css: 'shared/queue.css' },
      { css: 'shared/reminder.css', js: 'shared/reminder.js' },
      { css: 'shared/rows.css', js: 'shared/rows.js', on: ['rows'] },
      { css: 'app/hero.css', js: 'app/hero.js', on: ['app'] },
      { js: '../shared/select.js', on: ['app'] },
      { js: 'app/player.js', on: ['app'] },
      { js: 'app/viewer.js', on: ['app'] },
      { js: 'app/trailers.js', on: ['app'] },
      { css: 'app/summary.css', js: 'app/summary.js', on: ['app'] },
      { css: 'app/summary-details.css', on: ['app'] },
      { css: 'app/summary-actions.css', on: ['app'] },
      { css: 'app/summary-viewer.css', on: ['app'] },
      { css: 'app/review.css', js: 'app/review.js', on: ['app'] },
      { css: 'app/owned.css', js: 'app/owned.js', on: ['app'] },
      { css: 'app/broadcast-chat.css', js: 'app/broadcast-chat.js', on: ['app'] },
      { css: 'app/broadcast.css', js: 'app/broadcast.js', on: ['app'] },
      { css: 'app/steam-player.css', js: 'app/steam-player.js', on: ['app'] },
      { css: 'shared/purchase.css', js: 'shared/purchase.js', on: ['app'] },
      { css: 'app/buy.css', js: 'app/buy.js', on: ['app'] },
      { css: 'app/dlc.css', js: 'app/dlc.js', on: ['app'] },
      { css: 'app/events.css', on: ['app'] },
      { css: 'app/about.css', js: 'app/about.js', on: ['app'] },
      { css: 'app/user-reviews.css', js: 'app/user-reviews.js', on: ['app'] },
      { css: 'app/side.css', on: ['app'] },
      // Aura Expressive: background autoplay trailer in the big hero + Aura token/Poppins bridge
      { js: 'app/aura-hero-video.js', on: ['app'] },
      { css: '../../aura/se-app-bridge.css', on: ['app'] },
    ],
  });
})();
