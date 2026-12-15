# Penumbra

A dark, smoked-glass skin for **Steam** running on [Millennium](https://steambrew.app).
Floating rounded islands on a deep obsidian canvas, a violet signature accent, cinematic store pages
and a fully redesigned community profile.

## Features
- **Floating islands shell** – header, sidebar and main pane float as rounded glass islands; the bottom bar
  controls (add game, downloads, friends) are lifted into the header as icon pills.
- **Living Game Aura** (`js/aura-engine.js`) – samples the active game's artwork and tints accents and glow.
- **Store** – full-bleed trailer hero on `/app/` pages, frosted sub-nav, bento cards below the fold, restyled wishlist.
- **Community** – redesigned profile (featured game card, stat blocks, Replay card, screenshot showcase),
  profile sub-pages, game hubs, workshop, discussions, market and inventory.
- **Library** – Glass Dusk home dashboard and game list, Steam Enhanced game page (see credits).
- **Friends & chat** – status rings, rich-presence chips, rounded message bubbles.
- **Shift+Tab overlay** – capsule top bar, glass dock and rounded panels.
- **Millennium settings** (labels in Italian): surface mode, signature accent, Living Game Aura, store hero,
  trailer autoplay, community grid and performance options, library options.

## Install
1. Install [Millennium](https://steambrew.app).
2. Clone or download this repository into `Steam/millennium/themes/Penumbra`
   (or `Steam/steamui/skins/Penumbra` on older Millennium builds).
3. Select **Penumbra** in Millennium → Themes and restart Steam.

## Credits
Penumbra bundles and adapts work from other open-source Steam themes. Their licenses are kept next to the code.

| Part | Source | Author | License |
|---|---|---|---|
| Library home, game list and library styling (`vendor/glass-dusk/`, `css/dusk-library.css`) | [Glass Dusk](https://github.com/Yareli0i/glass-dusk) v2.0.12 | **Yareli** (Italian translation by MakinDay) | MIT – `vendor/glass-dusk/LICENSE` |
| Library game page and store `/app/` page enhancements (`vendor/steam-enhanced/`) | [Steam Enhanced](https://github.com/NVHT/Steam-Enhanced) v1.7.21 | **NVHT** | MIT – `vendor/steam-enhanced/LICENSE` |
| Friends list card layout (inspiration, re-implemented) | [NEVKO-UI](https://github.com/dotFelixan/NEVKO-UI) | **dotFelixan** | – |
| Store patch injection approach (reference) | [Material Theme](https://github.com/kuska1/Material-Theme) | **kuska1** | – |

Files changed inside `vendor/` are marked with `[Aura Expressive]` comments (the project's former name).

**Fonts**
- [Poppins](https://fonts.google.com/specimen/Poppins) – Indian Type Foundry, SIL Open Font License 1.1 (`css/fonts/`).
- SN Pro and Xmind – bundled with Steam Enhanced, SIL Open Font License 1.1 (`vendor/steam-enhanced/core/fonts/`).

Steam and the Steam logo are trademarks of Valve Corporation. This project is not affiliated with Valve.

## License
Penumbra's own code is released under the [MIT License](LICENSE). Bundled third-party code keeps its original license.
