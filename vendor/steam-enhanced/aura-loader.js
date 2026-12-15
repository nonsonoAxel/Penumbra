/*
 * [Aura Expressive] Steam-Enhanced game page loader. Adapted from Steam-Enhanced client/loader.js
 * (NVHT, MIT): same mechanism (one <style id="se-sheets"> of @imports in list order, classic
 * scripts in list order once core/runtime.js fires `se-core`), but only the game page, its
 * runtime and what it calls. No entrance cover, nav rail, title bar, Friends dock, Home, overlay,
 * toasts, settings or web-page files: Aura and Glass Dusk own those.
 *
 * Main Steam window only (title "Steam"): Overlay, Friends, menus, Big Picture and web views exit
 * here. <html data-aura-gp="se"> tells Glass Dusk (steam.css, dusk.js) and Aura to leave the game
 * page to Steam-Enhanced.
 */
(() => {
  if (window.__seClient) return;
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  if (!/^Steam$/.test(document.title || '')) return;
  const bodyClass = document.body ? document.body.className : '';
  if (/GamepadUIPopupWindowBody/.test(bodyClass)) return;

  const self =
    document.currentScript?.src ||
    [...document.scripts].find((script) => /\/vendor\/steam-enhanced\/aura-loader\.js(?:[?#]|$)/.test(script.src))?.src;
  if (!self) {
    console.warn('[Aura Expressive] Steam-Enhanced game page: theme folder not found.');
    return;
  }

  const root = document.documentElement;
  root.setAttribute('data-aura-gp', 'se');

  // [folder, files] in list order (Steam-Enhanced client/loader.js order, game page subset)
  const FEATURES = [
    ['core/', ['font.css', 'tokens.css', 'icons-nav.css', 'icons-ui.css', 'icons-ui-settings.css', 'motion.css', 'images.css', 'images.js', 'levels.css', 'spinner-arc.css']],
    ['client/shared/popups/', ['popup-layer.css']],
    ['aura/', ['se-settings.js']],
    ['client/shared/', ['open-page.js', 'dialog-controls.css', 'dialog-controls.js']],
    ['client/shared/popups/', ['popup-layer.js', 'popup-layer-panel.js', 'popup-layer-menu.js']],
    ['client/shared/', ['news-feed.js', 'news-cards.js', 'download-feed.js']],
    ['client/game-page/', ['always-open-game-details.js']],
    ['compat/hltb-for-steam/', ['hltb-for-steam.css', 'hltb-for-steam.js']],
    ['client/shared/', ['achievement-tiers.css']],
    ['client/game-page/', [
      'layout.css', 'layout-missing.css', 'layout-narrow.css', 'play-bar.css', 'play-button.css', 'overview.css', 'achievements.css', 'friends.css', 'cards.css',
      'activity.css', 'activity-feed.css', 'activity-comments.css', 'news.css', 'shot-viewer.css', 'spotlights.css', 'player-count.css',
      'logo-free.css', 'game-name.css', 'game-hero.css',
      'util.js', 'achievements.js',
      'layout.js', 'facts.js', 'friends.js', 'activity.js', 'feed-groups.js', 'news.js', 'feed-tools.js', 'shot-viewer.js', 'cards.js', 'page.js', 'summary.js', 'play-bar.js', 'play-bar-links.js', 'play-bar-copy.js', 'play-button.js', 'page-reveal.js', 'logo-free.js', 'game-name.js', 'game-hero.js', 'game-colour.js', 'backdrop.js', 'main.js',
    ]],
    ['client/achievements/', ['achievements-page.css', 'achievements-page.js']],
    // Steam-Enhanced's default option sheets for the game page (Section style Cards, Side cards Left, Logo Centred)
    ['options/library/', ['sections-cards.css', 'side-cards-left.css', 'logo-centred.css']],
    ['client/game-page/', ['player-count.js', 'warm.js']],
    // Last: Aura's colours, surfaces and the game page's font scope
    ['aura/', ['se-bridge.css']],
  ];
  const RUNTIME = ['core/i18n.js', 'core/classmap.js', 'core/runtime.js', 'core/runtime-text.js', 'core/runtime-art.js'];

  const query = new URL(self).search;
  const asset = (file) => {
    const url = new URL(file, self);
    url.search = query;
    return url.href;
  };
  const head = document.head ?? root;
  const sheets = new Map();
  const scripts = [];
  for (const [folder, files] of FEATURES) {
    for (const name of files) {
      const file = folder + name;
      if (file.endsWith('.css')) sheets.set(file, asset(file));
      else if (!scripts.includes(file)) scripts.push(file);
    }
  }

  const style = document.createElement('style');
  style.id = 'se-sheets';
  style.textContent = [...sheets.values()].map((href) => `@import url("${href}");`).join('\n');
  head.append(style);

  const addScript = (file) => {
    const script = document.createElement('script');
    script.src = asset(file);
    script.async = false;
    script.dataset.seFile = file;
    head.append(script);
  };

  // What Steam-Enhanced's parts read from the loader (popup-layer.js copies `sheets` into its popups)
  window.__seClient = {
    groups: new Set(['all', 'main', 'content', 'desktop', 'notify', 'tiers']),
    files: new Set([...sheets.keys(), ...RUNTIME, ...scripts]),
    sheets,
    waiting: new Set(),
    applyOptions() {},
    toastLog: null,
    moveHold: null,
    aura: true,
  };

  if (window.__se) {
    scripts.forEach(addScript);
    return;
  }
  addEventListener('se-core', () => scripts.forEach(addScript), { once: true });
  RUNTIME.forEach(addScript);
})();
