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

<p align="center">
  <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/eclipse.webp" alt="The startup eclipse: a cat on the moon, Christmas snow, Halloween bats, then Steam opens" width="100%"><br>
  <sub><b>Startup eclipse</b></sub>
</p>

## Screenshots

Taken in the Steam client set to Italian. Account details, friends and play times are placeholders.

<p align="center">
  <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/library-game.jpg" alt="Library — Game Page" width="100%"><br>
  <sub><b>Library — Game Page</b></sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/library-home.jpg" alt="Library — Home" width="100%"><br>
      <sub><b>Library — Home</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/store-app.jpg" alt="Store — App Page (/app/)" width="100%"><br>
      <sub><b>Store — App Page (/app/)</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/store-home.jpg" alt="Store — Home" width="100%"><br>
      <sub><b>Store — Home</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/points-shop.jpg" alt="Points Shop" width="100%"><br>
      <sub><b>Points Shop</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/news.jpg" alt="News Hub" width="100%"><br>
      <sub><b>News Hub</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/aura-studio.png" alt="Aura Studio — Theme Settings" width="100%"><br>
      <sub><b>Aura Studio — Theme Settings</b></sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="https://raw.githubusercontent.com/nonsonoAxel/Penumbra/main/assets/screenshots/friends.png" alt="Friends List" width="320"><br>
  <sub><b>Friends List</b></sub>
</p>

## Features
- **Startup eclipse** (`js/penumbra-intro.js`) – a short eclipse around your avatar opens onto Steam, with a greeting and
  a light that follow the time of day, holiday skies and a few rare surprises. Click or press a key to skip it, or turn it off in Aura Studio > Appearance.
- **Floating islands shell** – header, sidebar and main pane float as rounded glass islands; the bottom bar
  controls (add game, downloads, friends) are lifted into the header as icon pills.
- **Living Game Aura** (`js/aura-engine.js`) – samples the active game's artwork and tints accents and glow.
- **Store** – `/app/` pages rebuilt in the profile style (`js/penumbra-app.js`, `web/store/app.css`): trailer hero,
  buy card with price in the CTA, sticky pill nav with review stats, screenshot/trailer gallery with lightbox,
  deal card with all-time low (reads the SteamDB extension when installed), one-row editions; restyled Home, Sales, Search, wishlist, Points Shop and News Hub.
- **Community** – redesigned profile (featured game card, stat blocks, Replay card, screenshot showcase),
  profile sub-pages, game hubs, workshop, guides, discussions, market and inventory.
- **Library** – 100% own-code Home dashboard (`js/penumbra-home.js`, `css/penumbra-home.css`: Continue Playing hero,
  Replay-style Last 2 Weeks card with total library hours, Recently Played strip), floating smoked-glass sidebar,
  collections and downloads (`css/penumbra-sidebar.css`), and game page (`js/penumbra-library.js`,
  `css/penumbra-library.css`: identity header, sticky pill nav with stats & Store button, compact achievements).
  The game list has an optional compact density (`js/penumbra-gamelist.js`, off by default).
- **Friends & chat** – status rings, rich-presence chips, grouped rounded messages, restyled embeds, game invites and group chat.
- **Notifications** – desktop and in-game toasts with a countdown bar and per-type accents, restyled notifications menu.
- **Steam windows** – Settings, game Properties, Recordings & Screenshots, Install and Game Servers dialogs.
- **Shift+Tab overlay** – side deck (left, right or classic top bar) with session time, total playtime, achievements and network status, plus rounded panels for notes, browser and timer.
- **Aura Studio & Millennium settings** (`Ctrl+Shift+A` / titlebar button; English UI by default, automatic Italian when Steam is set to Italian) – nine colour presets plus a custom accent, three surfaces (Obsidian, OLED Pure, Twilight), Living Game Aura, header layout, trailer autoplay, hero background blur, community grid and performance options, library options including the compact game list.

## Supported plugins
Penumbra is developed and tested with these [Millennium plugins](https://steambrew.app/plugins). They work out of the box,
with nothing to set up in the theme. All of them are optional: without a plugin, only its own information is missing.

| Plugin | In Penumbra |
|---|---|
| [Extendium](https://github.com/BossSloth/Extendium) | With the SteamDB extension, Store pages show the all-time low in the deal card |
| [Gratitude](https://github.com/BlythT/Gratitude-Millennium-Plugin) | A pill on the game page shows who gave you the game; click it for the details |
| [HLTB for Steam](https://github.com/jcdoll/hltb-millennium-plugin) | HowLongToBeat times in their own card, in the library and in the Store |
| [Player Count](https://github.com/swindlesmccoop/playercount-badge) | Live player count next to your playtime on the game page |
| [Recent Chats](https://github.com/Alex979/Steam-Recent-Chats-plugin) | A chat button next to the friends search opens your recent conversations, in the style of the theme |
| [Size on Disk](https://github.com/k0d13/steam-size-on-disk) | A pill on the game page shows the space used; click it for the installed files |

## Install
1. Install [Millennium](https://steambrew.app).
2. Clone or download this repository into `Steam/millennium/themes/Penumbra`.
3. Select **Penumbra** in Millennium → Themes and restart Steam.

## Credits
Penumbra's UI code is 100% own-code. The only bundled third-party library and font keep their original licenses next to the files.

| Part | Source | Author | License |
|---|---|---|---|
| Store trailer streaming (`vendor/hls/hls.min.js`) | [hls.js](https://github.com/video-dev/hls.js) | **Dailymotion** and contributors | Apache 2.0 – `vendor/hls/LICENSE` |

**Fonts**
- [Poppins](https://fonts.google.com/specimen/Poppins) – Indian Type Foundry, SIL Open Font License 1.1 (`css/fonts/`).

Steam and the Steam logo are trademarks of Valve Corporation. This project is not affiliated with Valve.

## License
Penumbra's own code is released under the [MIT License](LICENSE). Bundled third-party code keeps its original license.
