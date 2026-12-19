<img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/header.jpg" alt="Penumbra banner" width="100%">

<div align="center">

<img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/icon.jpg" alt="Penumbra icon" width="72">

# Penumbra

A dark, smoked-glass skin for **Steam** running on [Millennium](https://steambrew.app).
Floating rounded islands on a deep obsidian canvas, a violet signature accent, cinematic store pages
and a fully redesigned community profile.

![Millennium Theme](https://img.shields.io/badge/Millennium-theme-7c5cff?style=for-the-badge&labelColor=131620)
[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FnonsonoAxel%2FPenumbra%2Fmain%2Fskin.json&query=%24.version&label=version&style=for-the-badge&labelColor=131620&color=a78bfa)](skin.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-98a2ad?style=for-the-badge&labelColor=131620)](LICENSE)

</div>

## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/splash.jpg" alt="Library — Game Page" width="100%"><br>
  <sub><b>Library — Game Page</b></sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/library-details.jpg" alt="Library — Media, Activity &amp; DLC" width="100%"><br>
      <sub><b>Library — Media, Activity &amp; DLC</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/store-app.jpg" alt="Store — Cinema App Page (/app/)" width="100%"><br>
      <sub><b>Store — Cinema App Page (/app/)</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/store-home.jpg" alt="Store — Home" width="100%"><br>
      <sub><b>Store — Home</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/profile.jpg" alt="Community — Profile" width="100%"><br>
      <sub><b>Community — Profile</b></sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/friends.png" alt="Friends List" width="320"><br>
  <sub><b>Friends List</b></sub>
</p>

## Features
- **Floating islands shell** – header, sidebar and main pane float as rounded glass islands; the bottom bar
  controls (add game, downloads, friends) are lifted into the header as icon pills.
- **Living Game Aura** (`js/aura-engine.js`) – samples the active game's artwork and tints accents and glow.
- **Store** – `/app/` pages rebuilt in the profile style (`js/penumbra-app.js`, `web/store/app.css`): trailer hero,
  buy card with price in the CTA, sticky pill nav with review stats, screenshot/trailer gallery with lightbox,
  deal card with all-time low (reads the SteamDB extension when installed), one-row editions; restyled wishlist.
- **Community** – redesigned profile (featured game card, stat blocks, Replay card, screenshot showcase),
  profile sub-pages, game hubs, workshop, discussions, market and inventory.
- **Library** – Glass Dusk home dashboard and game list; game page reworked by Penumbra
  (`js/penumbra-library.js`, `css/penumbra-library.css`): identity header, sticky pill nav with stats, compact achievements.
- **Friends & chat** – status rings, rich-presence chips, rounded message bubbles.
- **Shift+Tab overlay** – capsule top bar, glass dock and rounded panels.
- **Aura Studio & Millennium settings** (`Ctrl+Shift+A` / titlebar button; English UI by default, automatic Italian when Steam is set to Italian) – surface mode, signature accent, Living Game Aura, header layout, store hero, trailer autoplay, community grid and performance options, library options.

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
| Store trailer streaming (`vendor/hls/hls.min.js`) | [hls.js](https://github.com/video-dev/hls.js) | **Dailymotion** and contributors | Apache 2.0 – `vendor/hls/LICENSE` |
| Friends list card layout (inspiration, re-implemented) | [NEVKO-UI](https://github.com/dotFelixan/NEVKO-UI) | **dotFelixan** | – |
| Store patch injection approach (reference) | [Material Theme](https://github.com/kuska1/Material-Theme) | **kuska1** | – |

Files changed inside `vendor/` are marked with `[Aura Expressive]` or `[Penumbra]` comments.

**Fonts**
- [Poppins](https://fonts.google.com/specimen/Poppins) – Indian Type Foundry, SIL Open Font License 1.1 (`css/fonts/`).

Steam and the Steam logo are trademarks of Valve Corporation. This project is not affiliated with Valve.

## License
Penumbra's own code is released under the [MIT License](LICENSE). Bundled third-party code keeps its original license.
