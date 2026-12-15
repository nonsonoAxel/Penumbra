/*
 * [Aura Expressive] Stand-in for Steam-Enhanced's settings store (client/shared/settings/settings.js):
 * the game page reads SE.settings.get(key); Aura ships Steam-Enhanced's defaults for the game-page
 * keys (settings-schema.js) and no settings window, so nothing changes at run time.
 */
((SE) => {
  if (!SE || SE.settings) return;
  const VALUES = Object.freeze({
    glass: 'on',
    backdrop: 'off',
    'backdrop-web': 'art',
    'game-colour': 'off',
    'game-sections': Object.freeze(['achievements', 'friends', 'activity', 'screenshots', 'cards', 'dlc', 'workshop', 'review', 'notes']),
    'play-bar-style': 'card',
    'play-button': 'solid',
    'section-style': 'cards',
    'side-cards': 'left',
    'rarity-tiers': 'on',
    'ach-rows': '3',
    'logo-place': 'centred',
  });
  SE.settings = {
    get: (key) => (Array.isArray(VALUES[key]) ? [...VALUES[key]] : VALUES[key]),
    on: () => () => {},
    pages: null,
  };
})(window.__se);
