/* ==========================================================================
   [Aura Expressive] Aura Studio Standalone Popup Window UI (aura-studio-ui.js)
   Opens as a real standalone Steam popup window (works over Library, Store &
   Community — never hidden behind BrowserView!) with graceful overlay fallback.
   ========================================================================== */
(() => {
  'use strict';

  const API = window.__AURA_STUDIO__;
  if (!API) return;

  const LANG = API.LANG === 'it' ? 'it' : 'en';
  const I18N = Object.freeze({
    en: Object.freeze({
      tabAppearance: 'Appearance',
      tabAppearanceSub: 'Color palette, surfaces, dynamic game accents, animations and startup.',
      tabNavigation: 'Navigation Bar',
      tabNavigationSub: 'Main bar position, header labels, URL bar and navigation layout.',
      tabLibrary: 'Library',
      tabLibrarySub: 'Game list position and density, Home Bento dashboard and What’s New shelf.',
      tabFriends: 'Friends & Chat',
      tabFriendsSub: 'Customize the favorites grid and game badges.',
      tabOverlay: 'In-Game Overlay',
      tabOverlaySub: 'Backdrop opacity and command deck position in the Shift+Tab overlay.',
      tabWeb: 'Store & Community',
      tabWebTitle: 'Store & Community',
      tabWebSub: 'Frame 0 controls handled natively by Millennium with zero page overhead.',
      tabShortcuts: 'Shortcuts & Info',
      tabShortcutsTitle: 'Shortcuts & Quick Access',
      tabShortcutsSub: 'Quick access to Millennium, Steam Settings and keyboard shortcuts.',
      moodObsidian: 'Obsidian · Signature',
      moodCool: 'Neon · Cool',
      moodWarm: 'Warm',
      surfTitle: 'Surface',
      surfDesc: 'Choose the background depth for the client, Library and menus.',
      surfKw: 'surface oled black obsidian twilight theme background',
      veilTitle: 'Overlay Backdrop (Shift+Tab)',
      veilDesc: 'Adjust the backdrop opacity over the game. Applies immediately, including OLED and Twilight.',
      veilKw: 'overlay shift tab veil backdrop transparency opacity game',
      veilLight: 'Light',
      veilBalanced: 'Balanced',
      veilDark: 'Dark',
      dockTitle: 'Overlay Deck (Shift+Tab)',
      dockDesc: 'Dock the Shift+Tab command deck (clock, session, playtime, achievements, network, exit) on the left or right side, or keep the classic top bar.',
      dockKw: 'overlay shift tab deck plancia dock side left right top hud telemetry',
      dockTop: 'Top',
      barTitle: 'Bar position',
      barDesc: 'Top is the classic header. Left is a side bar of icons that leaves more height to every page: names show when you point at them.',
      barKw: 'bar position header side left top vertical rail sidebar icons navigation',
      topOnly: 'Only applies to the bar at the top.',
      headerTitle: 'Header',
      headerDesc: 'Labels next to icons in the center capsule. Normal switches to icons only when space runs short.',
      headerKw: 'header capsule labels icons text top bar',
      headerNormal: 'Normal',
      headerIcons: 'Icons only',
      urlTitle: 'URL in Header',
      urlDesc: 'Show or hide the URL bar (with reload and extensions) in the header. Off frees space; Store search moves right. Store changes apply after restarting Steam.',
      urlDescLeft: 'Show or hide the URL bar (with reload and extensions) above web pages.',
      urlKw: 'url address bar header search store hide',
      navTitle: 'Navigation position',
      navDesc: 'Where Store, Library, Community and Profile sit. Left: right after Steam and settings buttons, with URL centered. Center: navigation centered and URL on the left.',
      navKw: 'navigation pills capsule left center position header store library',
      left: 'Left',
      right: 'Right',
      center: 'Center',
      dynTitle: 'Living Game Aura',
      dynDesc: 'Dynamically adapts header accents and glow to the open Library game artwork.',
      dynKw: 'living game aura dynamic colors artwork cover',
      dynAria: 'Dynamic color from game',
      ripTitle: 'Material 3 Ripple Effect',
      ripDesc: 'Soft tactile wave on click for header tabs and dialog buttons.',
      ripKw: 'ripple wave animation click material',
      ripAria: 'Click ripple effect',
      listTitle: 'Game list position',
      listDesc: 'Instantly move the games sidebar to the left or right.',
      listKw: 'game list sidebar left right column',
      densTitle: 'Game list density',
      densDesc: 'Compact uses shorter rows and smaller icons to show about 30% more games. Handy for large libraries.',
      densKw: 'game list compact dense density rows height sidebar small',
      densNormal: 'Normal',
      densCompact: 'Compact',
      homeTitle: 'Library Home Dashboard',
      homeDesc: 'Use the Bento dashboard with stats and Continue, or Steam’s native Home.',
      homeKw: 'home library dashboard bento steam stats',
      newsTitle: '“What’s New” shelf',
      newsDesc: 'Show or hide the updates strip at the top of Library Home.',
      newsKw: 'whats new updates shelf news',
      favoriteSizeTitle: 'Favorites size',
      favoriteSizeDesc: 'Use smaller avatars and cards to fit more favorites in the friends list.',
      favoriteSizeKw: 'friends chat favorites favourite compact avatar size density quick access',
      favoriteGameIconTitle: 'Favorites game icon',
      favoriteGameIconDesc: 'Show or hide the game icon on favorite friends’ avatars without hiding their online status.',
      favoriteGameIconKw: 'friends chat favorites favourite game icon badge avatar status',
      favoritesControls: 'Favorites',
      hidden: 'Hidden',
      visible: 'Visible',
      webAutoTitle: 'Trailer Autoplay (/app/)',
      webAutoDesc: 'Plays the background trailer on game pages, or shows the cover image only.',
      webAutoOn: 'On',
      webAutoCover: 'Cover only',
      webAutoKw: 'trailer autoplay video cover store',
      webBlurTitle: 'Hero Background Blur (/app/)',
      webBlurDesc: 'Keep the Store game background sharp, or soften the trailer and hero artwork with blur.',
      webBlurSharp: 'Sharp',
      webBlurSoft: 'Blurred',
      webBlurKw: 'blur soft sharp background hero video store app',
      webMasonryTitle: 'Community Hub Masonry',
      webMasonryDesc: '4-column Bento grid on Community Hubs, or Steam’s default grid.',
      webMasonryBento: 'Bento 4 col',
      webMasonryGrid: 'Grid',
      webMasonryKw: 'masonry community hub grid bento',
      webPerfTitle: 'Community Chip Performance',
      webPerfDesc: 'Ultra Fast removes the last blurs on Hub and Workshop pages (header and back-to-top button) for lighter scrolling.',
      webPerfBal: 'Balanced',
      webPerfFast: 'Ultra Fast',
      webPerfKw: 'performance blur chip ultra fast workshop hub',
      introTitle: 'Startup animation',
      introDesc: 'An eclipse in your colors while Steam gets ready. Click or press a key to skip it.',
      introKw: 'startup animation intro eclipse splash boot',
      introPlay: 'Preview',
      introAria: 'Startup animation',
      curtainTitle: 'Clean start',
      curtainDesc: 'No flash of the plain Steam window. Add -silent to your Steam shortcut: Steam loads hidden and Penumbra opens the window when it is ready. With this on, Steam also opens its window when it starts with Windows.',
      curtainKw: 'clean start silent flash startup tray hidden shortcut',
      tabNews: 'What’s new',
      tabNewsSub: 'What changed in Penumbra, release by release.',
      newsLoading: 'Loading…',
      newsError: 'Release notes could not be loaded.',
      kind_new: 'New',
      kind_better: 'Improved',
      kind_fix: 'Fixed',
      brandSub: 'Version 1.5.0 · Studio',
      searchPlaceholder: 'Search settings…',
      resetAll: 'Reset all',
      report: 'Report a bug',
      reportTip: 'Opens a form on GitHub, in your browser',
      confirmReset: 'Confirm reset',
      close: 'Close',
      closeTip: 'Close (Esc)',
      colorsPalette: 'Colors & Palette',
      custom: 'Custom',
      customColorTip: 'Choose a custom color',
      customColorTitle: 'Custom color',
      customColorDesc: 'Automatically derives CTA, containers, glow and readable contrast.',
      pickArea: 'Saturation and brightness',
      pickHue: 'Hue',
      pickHex: 'Hex code',
      pickRed: 'Red',
      pickGreen: 'Green',
      pickBlue: 'Blue',
      saving: 'Saving…',
      savedRestart: 'Saved · Restart Steam to apply Web changes',
      saveError: 'Save error',
      saved: 'Saved',
      loadingMillennium: 'Loading Millennium status…',
      apiMissing: 'Millennium API not detected',
      activateTheme: 'Enable Penumbra in Millennium to edit Web options',
      directWebOpts: 'Direct Web options (Store & Community)',
      webDescActive: 'Changes are saved directly in Millennium. Restart Steam to apply Web options (Store and Community).',
      webDescInactive: 'You can still manage them in Millennium › Themes › ▾ Edit theme.',
      restartSteam: 'Restart Steam',
      openMillennium: 'Open Millennium',
      webControlsLabel: 'Store & Community Controls',
      quickAccess: 'Quick Access',
      open: 'Open',
      millenniumRowTitle: 'Millennium › Themes & Plugins',
      millenniumRowDesc: 'Manage themes, plugins, Quick CSS and Web options.',
      steamSettingsTitle: 'Steam Settings',
      steamSettingsDesc: 'Account, downloads, interface and display.',
      shortcutsLabel: 'Keyboard shortcuts',
      openStudioTitle: 'Open Aura Studio',
      openStudioDesc: 'Bring up this window from any Steam page.',
      quickSearchTitle: 'Quick game search',
      quickSearchDesc: 'Focus the Library search bar.',
      searchResults: 'Search results',
      filterFor: (q) => `Active filter for "${q}"`,
      clientSettingsLive: 'Client settings (live)',
      noSettingsFound: 'No settings found.',
      surfaceAccents: 'Surface & Accents',
      navigationLayout: 'Header & Navigation',
      layoutDashboard: 'Layout & Dashboard',
      overlayControls: 'Overlay Controls',
      startupEffects: 'Visual Feedback & Startup',
    }),
    it: Object.freeze({
      tabAppearance: 'Aspetto',
      tabAppearanceSub: 'Palette colori, superfici, accenti dinamici dei giochi, animazioni e avvio.',
      tabNavigation: 'Barra di navigazione',
      tabNavigationSub: 'Posizione della barra principale, etichette dell’header, barra URL e layout di navigazione.',
      tabLibrary: 'Libreria',
      tabLibrarySub: 'Posizione e densità della lista giochi, dashboard Home Bento e scaffale Novità.',
      tabFriends: 'Amici e chat',
      tabFriendsSub: 'Personalizza la griglia dei preferiti e le icone di gioco.',
      tabOverlay: 'Overlay in gioco',
      tabOverlaySub: 'Opacità dello sfondo e posizione della plancia nell’overlay Shift+Tab.',
      tabWeb: 'Negozio & Community',
      tabWebTitle: 'Negozio e Community',
      tabWebSub: 'Controlli Frame 0 gestiti nativamente da Millennium senza rallentare le pagine.',
      tabShortcuts: 'Scorciatoie & Info',
      tabShortcutsTitle: 'Scorciatoie e Accesso Rapido',
      tabShortcutsSub: 'Accesso veloce a Millennium, Impostazioni Steam e scorciatoie da tastiera.',
      moodObsidian: 'Obsidian · Firma',
      moodCool: 'Neon · Freddi',
      moodWarm: 'Caldi',
      surfTitle: 'Superficie',
      surfDesc: 'Scegli la profondità dello sfondo per client, Libreria e menu.',
      surfKw: 'superficie oled nero obsidian twilight tema sfondo',
      veilTitle: 'Sfondo Overlay (Shift+Tab)',
      veilDesc: 'Regola la trasparenza dello sfondo sopra il gioco. Si applica subito, anche con OLED e Twilight.',
      veilKw: 'overlay shift tab velo sfondo trasparenza opacita gioco',
      veilLight: 'Chiaro',
      veilBalanced: 'Bilanciato',
      veilDark: 'Scuro',
      dockTitle: 'Plancia Overlay (Shift+Tab)',
      dockDesc: 'Aggancia la plancia Shift+Tab (orologio, sessione, ore di gioco, obiettivi, rete, esci) a sinistra o a destra, oppure mantieni la barra classica in alto.',
      dockKw: 'overlay shift tab plancia dock lato sinistra destra alto hud telemetria',
      dockTop: 'In alto',
      barTitle: 'Posizione della barra',
      barDesc: 'In alto è l’header classico. A sinistra diventa una barra verticale di sole icone, che lascia più altezza a ogni pagina: i nomi compaiono passandoci sopra.',
      barKw: 'posizione barra header laterale lato sinistra alto verticale colonna icone navigazione',
      topOnly: 'Vale solo con la barra in alto.',
      headerTitle: 'Header',
      headerDesc: 'Etichette accanto alle icone nella capsula centrale. Con Normale le etichette passano a sole icone da sole quando manca spazio.',
      headerKw: 'header capsula etichette icone testo barra superiore',
      headerNormal: 'Normale',
      headerIcons: 'Solo icone',
      urlTitle: 'URL nell’header',
      urlDesc: 'Mostra o nasconde la barra URL (con aggiorna ed estensioni) nell’header. Off libera lo spazio; la ricerca del Negozio si sposta a destra. Per il Negozio serve riavviare Steam.',
      urlDescLeft: 'Mostra o nasconde la barra URL (con aggiorna ed estensioni) sopra le pagine web.',
      urlKw: 'url barra indirizzo header ricerca negozio nascondi',
      navTitle: 'Posizione navigazione',
      navDesc: 'Dove stanno Negozio, Libreria, Comunità e Profilo. Sinistra: subito dopo i pulsanti Steam e impostazioni, con l’URL al centro. Centro: la navigazione al centro e l’URL a sinistra.',
      navKw: 'navigazione pillole capsula sinistra centro posizione header negozio libreria',
      left: 'Sinistra',
      right: 'Destra',
      center: 'Centro',
      dynTitle: 'Living Game Aura',
      dynDesc: 'Adatta dinamicamente accenti e glow dell’header ai colori del gioco aperto in Libreria.',
      dynKw: 'living game aura dinamico colori gioco copertina',
      dynAria: 'Colore dinamico dal gioco',
      ripTitle: 'Effetto Ripple Material 3',
      ripDesc: 'Onda tattile morbida al clic sui tab dell’header e sui pulsanti delle finestre.',
      ripKw: 'ripple onda animazione clic material',
      ripAria: 'Effetto onda al clic',
      listTitle: 'Posizione lista giochi',
      listDesc: 'Sposta istantaneamente la barra laterale dei giochi a sinistra o a destra.',
      listKw: 'lista giochi sidebar sinistra destra colonna',
      densTitle: 'Densità lista giochi',
      densDesc: 'Compatta usa righe più basse e icone più piccole per mostrare circa il 30% di giochi in più. Utile con librerie grandi.',
      densKw: 'lista giochi compatta densita righe altezza sidebar piccola',
      densNormal: 'Normale',
      densCompact: 'Compatta',
      homeTitle: 'Dashboard Home Libreria',
      homeDesc: 'Usa la dashboard Bento con statistiche e Continua oppure la Home nativa di Steam.',
      homeKw: 'home libreria dashboard bento steam statistiche',
      newsTitle: 'Scaffale "Novità"',
      newsDesc: 'Mostra o nascondi la fascia degli aggiornamenti in cima alla Home della Libreria.',
      newsKw: 'novita whats new aggiornamenti scaffale',
      favoriteSizeTitle: 'Dimensione preferiti',
      favoriteSizeDesc: 'Usa avatar e schede più piccoli per mostrare più preferiti nella lista amici.',
      favoriteSizeKw: 'amici chat preferiti compatta avatar dimensione densita accesso rapido',
      favoriteGameIconTitle: 'Icona gioco nei preferiti',
      favoriteGameIconDesc: 'Mostra o nascondi l’icona del gioco sugli avatar degli amici preferiti senza nascondere il loro stato online.',
      favoriteGameIconKw: 'amici chat preferiti gioco icona badge avatar stato',
      favoritesControls: 'Preferiti',
      hidden: 'Nascosto',
      visible: 'Visibile',
      webAutoTitle: 'Trailer autoplay (/app/)',
      webAutoDesc: 'Riproduce il trailer in background nella pagina gioco oppure mostra solo la copertina.',
      webAutoOn: 'Attivo',
      webAutoCover: 'Solo copertina',
      webAutoKw: 'trailer autoplay video copertina negozio',
      webBlurTitle: 'Sfocatura sfondo Hero (/app/)',
      webBlurDesc: 'Mantiene nitido lo sfondo nelle pagine gioco dello Store oppure sfoca trailer e copertina.',
      webBlurSharp: 'Nitido',
      webBlurSoft: 'Sfocato',
      webBlurKw: 'blur sfocatura nitido sfondo hero video negozio app',
      webMasonryTitle: 'Masonry Community Hub',
      webMasonryDesc: 'Griglia Bento a 4 colonne sull’Hub Community oppure griglia standard di Steam.',
      webMasonryBento: 'Bento 4 col',
      webMasonryGrid: 'Griglia',
      webMasonryKw: 'masonry community hub griglia bento',
      webPerfTitle: 'Performance chip Community',
      webPerfDesc: 'Ultra Fast toglie le ultime sfocature nelle pagine Hub e Workshop (intestazione e pulsante per tornare su), per uno scroll più leggero.',
      webPerfBal: 'Bilanciato',
      webPerfFast: 'Ultra Fast',
      webPerfKw: 'performance blur chip ultra fast workshop hub',
      introTitle: 'Animazione di avvio',
      introDesc: 'Un’eclissi nei tuoi colori mentre Steam si prepara. Clicca o premi un tasto per saltarla.',
      introKw: 'avvio animazione intro eclissi splash',
      introPlay: 'Anteprima',
      introAria: 'Animazione di avvio',
      curtainTitle: 'Avvio pulito',
      curtainDesc: 'Niente lampo della finestra normale di Steam. Aggiungi -silent al collegamento di Steam: Steam si carica nascosto e Penumbra apre la finestra quando è pronta. Se è attivo, Steam apre la finestra anche quando parte con Windows.',
      curtainKw: 'avvio pulito silent lampo flash nascosto barra collegamento',
      tabNews: 'Novità',
      tabNewsSub: 'Cosa è cambiato in Penumbra, versione per versione.',
      newsLoading: 'Caricamento…',
      newsError: 'Impossibile caricare le novità.',
      kind_new: 'Nuovo',
      kind_better: 'Migliorato',
      kind_fix: 'Corretto',
      brandSub: 'Versione 1.5.0 · Studio',
      searchPlaceholder: 'Cerca impostazioni…',
      resetAll: 'Ripristina tutto',
      report: 'Segnala un bug',
      reportTip: 'Apre un modulo su GitHub, nel tuo browser',
      confirmReset: 'Conferma ripristino',
      close: 'Chiudi',
      closeTip: 'Chiudi (Esc)',
      colorsPalette: 'Colori e Palette',
      custom: 'Personalizzato',
      customColorTip: 'Scegli un colore personalizzato',
      customColorTitle: 'Colore personalizzato',
      customColorDesc: 'Deriva automaticamente CTA, contenitori, glow e contrasto leggibile.',
      pickArea: 'Saturazione e luminosità',
      pickHue: 'Tonalità',
      pickHex: 'Codice esadecimale',
      pickRed: 'Rosso',
      pickGreen: 'Verde',
      pickBlue: 'Blu',
      saving: 'Salvataggio…',
      savedRestart: 'Salvato · Riavvia Steam per applicare le modifiche Web',
      saveError: 'Errore salvataggio',
      saved: 'Salvato',
      loadingMillennium: 'Caricamento stato Millennium…',
      apiMissing: 'API Millennium non rilevata',
      activateTheme: 'Attiva Penumbra in Millennium per modificare le opzioni Web',
      directWebOpts: 'Opzioni Web dirette (Store & Community)',
      webDescActive: 'Le modifiche vengono salvate direttamente in Millennium. Per applicare le opzioni Web (Store e Community) è necessario riavviare Steam.',
      webDescInactive: 'Puoi comunque gestirle dal pannello Millennium › Temi › ▾ Modifica tema.',
      restartSteam: 'Riavvia Steam',
      openMillennium: 'Apri Millennium',
      webControlsLabel: 'Controlli Store & Community',
      quickAccess: 'Accesso Rapido',
      open: 'Apri',
      millenniumRowTitle: 'Millennium › Temi & Plugin',
      millenniumRowDesc: 'Gestisci temi, plugin, Quick CSS e opzioni Web.',
      steamSettingsTitle: 'Impostazioni Steam',
      steamSettingsDesc: 'Account, download, interfaccia e schermo.',
      shortcutsLabel: 'Scorciatoie da tastiera',
      openStudioTitle: 'Apri Aura Studio',
      openStudioDesc: 'Richiama questa finestra da qualsiasi pagina di Steam.',
      quickSearchTitle: 'Ricerca rapida giochi',
      quickSearchDesc: 'Porta il focus nella barra di ricerca della Libreria.',
      searchResults: 'Risultati ricerca',
      filterFor: (q) => `Filtro attivo per "${q}"`,
      clientSettingsLive: 'Impostazioni Client (live)',
      noSettingsFound: 'Nessuna impostazione trovata.',
      surfaceAccents: 'Superficie e accenti',
      navigationLayout: 'Header e navigazione',
      layoutDashboard: 'Layout e Dashboard',
      overlayControls: 'Controlli overlay',
      startupEffects: 'Feedback visivo e avvio',
    }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const ICONS = {
    friends: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M21 20v-2a6 6 0 0 0-4-5.7"/></svg>`,
    bug: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="8" width="10" height="12" rx="5"/><path d="M9 8a3 3 0 0 1 6 0M12 12v8M7 13H3M21 13h-4M7.5 9.5 4.5 7M16.5 9.5l3-2.5M7.6 17l-3.1 2.5M16.4 17l3.1 2.5"/></svg>`,
    palette: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
    library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="8" rx="2"/><rect x="14" y="15" width="7" height="6" rx="2"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    veil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 7.5 18.5 14"/><path d="M12 12.5 16.5 17"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    ripple: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" opacity=".6"/><circle cx="12" cy="12" r="10" opacity=".3"/></svg>`,
    sidebar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    news: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M10 6h8"/><path d="M10 10h8"/><path d="M10 14h5"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
    key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`,
    penumbra: `<svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="pb-mark-studio" x1="3" y1="5" x2="22" y2="18" gradientUnits="userSpaceOnUse"><stop offset=".08" stop-color="#fff"/><stop offset=".5" style="stop-color:var(--aura-accent,#c084fc)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--aura-accent,#c084fc) 35%,#0b0a12)"/></linearGradient></defs><circle cx="12" cy="12" r="11" fill="url(#pb-mark-studio)"/><circle cx="13.3" cy="12.65" r="9.15" fill="#050409"/></svg>`,
  };

  const TABS = [
    { id: 'appearance', label: t('tabAppearance'), title: t('tabAppearance'), sub: t('tabAppearanceSub'), icon: ICONS.palette, section: t('surfaceAccents') },
    { id: 'navigation', label: t('tabNavigation'), title: t('tabNavigation'), sub: t('tabNavigationSub'), icon: ICONS.sidebar, section: t('navigationLayout') },
    { id: 'library', label: t('tabLibrary'), title: t('tabLibrary'), sub: t('tabLibrarySub'), icon: ICONS.library, section: t('layoutDashboard') },
    { id: 'friends', label: t('tabFriends'), title: t('tabFriends'), sub: t('tabFriendsSub'), icon: ICONS.friends, section: t('favoritesControls') },
    { id: 'overlay', label: t('tabOverlay'), title: t('tabOverlay'), sub: t('tabOverlaySub'), icon: ICONS.layers, section: t('overlayControls') },
    { id: 'web', label: t('tabWeb'), title: t('tabWebTitle'), sub: t('tabWebSub'), icon: ICONS.globe },
    { id: 'shortcuts', label: t('tabShortcuts'), title: t('tabShortcutsTitle'), sub: t('tabShortcutsSub'), icon: ICONS.key },
    { id: 'news', label: t('tabNews'), title: t('tabNews'), sub: t('tabNewsSub'), icon: ICONS.news },
  ];

  const MOODS = [
    { key: 'obsidian', label: t('moodObsidian'), presets: ['violet', 'arctic', 'titanium'] },
    { key: 'cool', label: t('moodCool'), presets: ['cyan', 'emerald', 'lime'] },
    { key: 'warm', label: t('moodWarm'), presets: ['rose', 'amber', 'ember'] },
  ];

  // Searchable client setting rows
  const SETTINGS_SPEC = [
    {
      tab: 'appearance',
      id: 'surface',
      icon: ICONS.layers,
      title: t('surfTitle'),
      desc: t('surfDesc'),
      keywords: t('surfKw'),
      render: (doc, cfg) => makeSegmented(doc, [['obsidian', 'Obsidian'], ['oled', 'OLED Pure'], ['twilight', 'Twilight']], cfg.surface, (v) => API.set('surface', v)),
    },
    {
      tab: 'overlay',
      id: 'veil',
      icon: ICONS.veil,
      title: t('veilTitle'),
      desc: t('veilDesc'),
      keywords: t('veilKw'),
      render: (doc, cfg) => makeSegmented(doc, [['light', t('veilLight')], ['balanced', t('veilBalanced')], ['dark', t('veilDark')]], cfg.veil, (v) => API.set('veil', v)),
    },
    {
      tab: 'overlay',
      id: 'ovdock',
      icon: ICONS.layers,
      title: t('dockTitle'),
      desc: t('dockDesc'),
      keywords: t('dockKw'),
      render: (doc, cfg) => makeSegmented(doc, [['left', t('left')], ['right', t('right')], ['top', t('dockTop')]], cfg.ovDock || 'left', (v) => API.set('ovDock', v)),
    },
    {
      tab: 'navigation',
      id: 'bar',
      icon: ICONS.sidebar,
      title: t('barTitle'),
      desc: t('barDesc'),
      keywords: t('barKw'),
      render: (doc, cfg) => makeBarPicker(doc, cfg.bar),
    },
    {
      tab: 'navigation',
      id: 'header',
      topOnly: true,
      icon: ICONS.layers,
      title: t('headerTitle'),
      desc: t('headerDesc'),
      keywords: t('headerKw'),
      render: (doc, cfg) => makeSegmented(doc, [['normal', t('headerNormal')], ['icons', t('headerIcons')]], cfg.header, (v) => API.set('header', v)),
    },
    {
      tab: 'navigation',
      id: 'urlbar',
      icon: ICONS.layers,
      title: t('urlTitle'),
      desc: t('urlDesc'),
      descLeft: t('urlDescLeft'),
      keywords: t('urlKw'),
      render: (doc, cfg) => makeSegmented(doc, [['on', 'On'], ['off', 'Off']], cfg.urlbar, (v) => API.set('urlbar', v)),
    },
    {
      tab: 'navigation',
      id: 'navpos',
      topOnly: true,
      icon: ICONS.layers,
      title: t('navTitle'),
      desc: t('navDesc'),
      keywords: t('navKw'),
      render: (doc, cfg) => makeSegmented(doc, [['left', t('left')], ['center', t('center')]], cfg.nav, (v) => API.set('nav', v)),
    },
    {
      tab: 'appearance',
      id: 'dynamic',
      icon: ICONS.spark,
      title: t('dynTitle'),
      desc: t('dynDesc'),
      keywords: t('dynKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.dynamic, (v) => API.set('dynamic', v), t('dynAria')),
    },
    {
      tab: 'appearance',
      group: 'startup',
      id: 'ripple',
      icon: ICONS.ripple,
      title: t('ripTitle'),
      desc: t('ripDesc'),
      keywords: t('ripKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.ripple, (v) => API.set('ripple', v), t('ripAria')),
    },
    {
      tab: 'appearance',
      group: 'startup',
      id: 'intro',
      icon: ICONS.spark,
      title: t('introTitle'),
      desc: t('introDesc'),
      keywords: t('introKw'),
      render: (doc, cfg) => {
        const box = el(doc, 'div', 'aura-control-group');
        box.setAttribute('role', 'group');
        if (window.__PB_INTRO__) {
          const btn = el(doc, 'button', 'aura-action-btn', t('introPlay'));
          btn.type = 'button';
          btn.addEventListener('click', () => window.__PB_INTRO__.play(doc));
          box.appendChild(btn);
        }
        box.appendChild(makeSwitch(doc, cfg.intro !== 'off', (v) => API.set('intro', v ? 'eclipse' : 'off'), t('introAria')));
        return box;
      },
    },
    {
      tab: 'appearance',
      group: 'startup',
      id: 'curtain',
      icon: ICONS.spark,
      title: t('curtainTitle'),
      desc: t('curtainDesc'),
      keywords: t('curtainKw'),
      render: (doc, cfg) => makeSwitch(doc, cfg.curtain, (v) => API.set('curtain', v), t('curtainTitle')),
    },
    {
      tab: 'library',
      id: 'list',
      icon: ICONS.sidebar,
      title: t('listTitle'),
      desc: t('listDesc'),
      keywords: t('listKw'),
      render: (doc, cfg) => makeSegmented(doc, [['left', t('left')], ['right', t('right')]], cfg.list, (v) => API.set('list', v)),
    },
    {
      tab: 'library',
      id: 'gamelist',
      icon: ICONS.sidebar,
      title: t('densTitle'),
      desc: t('densDesc'),
      keywords: t('densKw'),
      render: (doc, cfg) => makeSegmented(doc, [['normal', t('densNormal')], ['compact', t('densCompact')]], cfg.gameList, (v) => API.set('gameList', v)),
    },
    {
      tab: 'library',
      id: 'home',
      icon: ICONS.home,
      title: t('homeTitle'),
      desc: t('homeDesc'),
      keywords: t('homeKw'),
      render: (doc, cfg) => makeSegmented(doc, [['bento', 'Aura Bento'], ['steam', 'Steam']], cfg.home, (v) => API.set('home', v)),
    },
    {
      tab: 'library',
      id: 'whatsnew',
      icon: ICONS.news,
      title: t('newsTitle'),
      desc: t('newsDesc'),
      keywords: t('newsKw'),
      render: (doc, cfg) => makeSegmented(doc, [['hide', t('hidden')], ['show', t('visible')]], cfg.whatsnew, (v) => API.set('whatsnew', v)),
    },
    {
      tab: 'friends',
      id: 'favoriteSize',
      icon: ICONS.grid,
      title: t('favoriteSizeTitle'),
      desc: t('favoriteSizeDesc'),
      keywords: t('favoriteSizeKw'),
      render: (doc, cfg) => makeSegmented(doc, [['normal', t('densNormal')], ['compact', t('densCompact')]], cfg.favoriteSize, (v) => API.set('favoriteSize', v)),
    },
    {
      tab: 'friends',
      id: 'favoriteGameIcon',
      icon: ICONS.friends,
      title: t('favoriteGameIconTitle'),
      desc: t('favoriteGameIconDesc'),
      keywords: t('favoriteGameIconKw'),
      render: (doc, cfg) => makeSegmented(doc, [['hide', t('hidden')], ['show', t('visible')]], cfg.favoriteGameIcon, (v) => API.set('favoriteGameIcon', v)),
    },
  ];

  const WEB_ITEMS = [
    {
      condition: 'Trailer Autoplay (/app/)',
      icon: ICONS.video,
      title: t('webAutoTitle'),
      desc: t('webAutoDesc'),
      options: [['On', t('webAutoOn')], ['Cover only', t('webAutoCover')]],
      keywords: t('webAutoKw'),
    },
    {
      condition: 'Hero Background Blur (/app/)',
      icon: ICONS.veil,
      title: t('webBlurTitle'),
      desc: t('webBlurDesc'),
      options: [['Sharp', t('webBlurSharp')], ['Blurred', t('webBlurSoft')]],
      keywords: t('webBlurKw'),
    },
    {
      condition: 'Community Hub Masonry',
      icon: ICONS.grid,
      title: t('webMasonryTitle'),
      desc: t('webMasonryDesc'),
      options: [['Bento 4 columns', t('webMasonryBento')], ['Steam grid', t('webMasonryGrid')]],
      keywords: t('webMasonryKw'),
    },
    {
      condition: 'Community Chip Performance',
      icon: ICONS.bolt,
      title: t('webPerfTitle'),
      desc: t('webPerfDesc'),
      options: [['Balanced', t('webPerfBal')], ['Ultra Fast (no blur)', t('webPerfFast')]],
      keywords: t('webPerfKw'),
    },
  ];

  let popupHandle = null;
  let activeSession = null; // { mode: 'popup'|'overlay', doc, win, destroy }
  let opening = false;

  function el(doc, tag, cls, text) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeRow(doc, iconHtml, title, desc, control) {
    const row = el(doc, 'div', 'aura-setting-row');
    const left = el(doc, 'div', 'aura-setting-left');
    const tile = el(doc, 'div', 'aura-icon-tile');
    tile.innerHTML = iconHtml;
    const info = el(doc, 'div', 'aura-setting-info');
    info.append(el(doc, 'div', 'aura-setting-title', title));
    if (desc) info.append(el(doc, 'div', 'aura-setting-desc', desc));
    left.append(tile, info);
    row.append(left, control);
    return row;
  }

  // Names the group for screen readers and gives each button a key that stays the same when the page is rebuilt
  function identify(control, id, title) {
    if (control.getAttribute('role') === 'group') control.setAttribute('aria-label', title);
    const buttons = control.matches('button') ? [control] : control.querySelectorAll('button');
    buttons.forEach((btn, i) => { btn.dataset.key = `${id}:${i}`; });
    return control;
  }

  function makeSegmented(doc, options, currentVal, onChange) {
    const box = el(doc, 'div', 'aura-seg');
    box.setAttribute('role', 'group');
    for (const [val, label] of options) {
      const btn = el(doc, 'button', '', label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(currentVal === val));
      btn.addEventListener('click', () => onChange(val));
      box.appendChild(btn);
    }
    return box;
  }

  // Two small drawings of the window: bar at the top, bar on the left
  function makeBarPicker(doc, current) {
    const box = el(doc, 'div', 'aura-bar-pick');
    box.setAttribute('role', 'group');
    for (const [val, label] of [['top', t('dockTop')], ['left', t('left')]]) {
      const btn = el(doc, 'button', `is-${val}`);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(current === val));
      const view = el(doc, 'span', 'aura-bar-view');
      const bar = el(doc, 'span', 'aura-bar-line');
      bar.append(el(doc, 'i'), el(doc, 'i'), el(doc, 'i'));
      view.append(bar, el(doc, 'span', 'aura-bar-list'), el(doc, 'span', 'aura-bar-page'));
      btn.append(view, el(doc, 'span', 'aura-bar-name', label));
      btn.addEventListener('click', () => API.set('bar', val));
      box.appendChild(btn);
    }
    return box;
  }

  function normSearch(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  // Greys have no hue and black has no saturation: keep the previous ones so the handles do not jump
  function hexToHsv(hex, prev) {
    const n = parseInt(hex.slice(1), 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    const h = !d ? prev.h : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return { h, s: max ? d / max : prev.s, v: max / 255, hex };
  }

  function rgbToHex(rgb) {
    return `#${rgb.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  }

  function hsvToHex(h, s, v) {
    return rgbToHex([5, 3, 1].map((n) => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))));
    }));
  }

  function makeSwitch(doc, checked, onChange, label) {
    const btn = el(doc, 'button', 'aura-switch');
    btn.type = 'button';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', String(!!checked));
    if (label) btn.setAttribute('aria-label', label);
    btn.addEventListener('click', () => onChange(!checked));
    return btn;
  }

  // Only what helps to find the bug: versions and header layout. The person reads it all in the form before sending.
  function openBugReport(version) {
    const root = document.documentElement;
    let agent = '';
    try { agent = window.opener?.navigator.userAgent || ''; } catch {} // only the opener's names the Steam build
    const q = new URLSearchParams({
      template: 'bug.yml',
      version: version.replace(/[^\w.]/g, ''),
      setup: [
        `Steam ${/Steam Client\/\w+\/(\d+)/.exec(agent)?.[1] || '?'}`,
        root.classList.contains('pb-rail') ? 'side bar' : 'top bar',
        `${Math.round(devicePixelRatio * 100)}%`,
      ].join(' · '),
    });
    try { getSteamClient()?.System?.OpenInSystemBrowser?.(`https://github.com/nonsonoAxel/Penumbra/issues/new?${q}`); } catch {}
  }

  function getSteamClient() {
    try { if (window.opener?.SteamClient) return window.opener.SteamClient; } catch {}
    try { if (window.SteamClient) return window.SteamClient; } catch {}
    return null;
  }

  function openMillenniumSettings() {
    try {
      const mApi = window.opener?.MILLENNIUM_API ?? window.MILLENNIUM_API;
      if (typeof mApi?.Navigation?.Navigate === 'function') {
        mApi.Navigation.Navigate('/millennium/settings/themes');
        return;
      }
    } catch {}
    try {
      getSteamClient()?.['URL']?.ExecuteSteamURL?.('steam://open/settings');
    } catch {}
  }

  function openSteamSettings() {
    try {
      getSteamClient()?.['URL']?.ExecuteSteamURL?.('steam://open/settings');
    } catch {}
  }

  function injectStylesheets(targetDoc) {
    const sheets = [
      ['aura-studio-rc', '../css/root-colors.css'],
      ['aura-studio-tok', '../css/tokens.css'],
      ['aura-studio-prefs-css', '../css/aura-prefs.css'],
      ['aura-studio-css', '../css/aura-studio.css'],
      ['aura-studio-intro-css', '../css/penumbra-intro.css'],
    ];
    for (const [id, rel] of sheets) {
      if (targetDoc.getElementById(id)) continue;
      const href = API.assetUrl(rel);
      if (!href) continue;
      const link = targetDoc.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      (targetDoc.head || targetDoc.documentElement).appendChild(link);
    }
  }

  function makeMiniatureCard(doc, key, pal, active) {
    const btn = el(doc, 'button', 'aura-mini-card');
    btn.type = 'button';
    btn.dataset.presetKey = key;
    btn.dataset.key = `palette:${key}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.style.setProperty('--sw-accent', pal.accent);
    btn.style.setProperty('--sw-play', pal.play);

    const screen = el(doc, 'div', 'aura-mini-screen');
    const top = el(doc, 'div', 'aura-mini-top');
    top.appendChild(el(doc, 'span', 'aura-mini-pill'));

    const side = el(doc, 'div', 'aura-mini-side');
    side.append(el(doc, 'i'), el(doc, 'i'), el(doc, 'i'), el(doc, 'i'));

    const main = el(doc, 'div', 'aura-mini-main');
    const lines = el(doc, 'div', 'aura-mini-lines');
    lines.append(el(doc, 'b'), el(doc, 'span'));
    main.append(lines, el(doc, 'div', 'aura-mini-cta'));

    screen.append(top, side, main);

    const lbl = el(doc, 'div', 'aura-mini-label');
    lbl.append(el(doc, 'span', '', pal.name), el(doc, 'span', 'aura-mini-dot'));

    btn.append(screen, lbl);
    btn.addEventListener('click', () => API.set('palette', key));
    return btn;
  }

  // Release notes (js/penumbra-changelog.js) load on first use
  let notesPromise = null;
  function loadNotes() {
    notesPromise ??= new Promise((resolve, reject) => {
      if (window.__PENUMBRA_CHANGELOG__) return resolve(window.__PENUMBRA_CHANGELOG__);
      const s = document.createElement('script');
      s.src = API.assetUrl('penumbra-changelog.js');
      s.addEventListener('load', () => resolve(window.__PENUMBRA_CHANGELOG__ || []), { once: true });
      s.addEventListener('error', () => { notesPromise = null; reject(new Error('penumbra-changelog.js')); }, { once: true });
      (document.head || document.documentElement).appendChild(s);
    });
    return notesPromise;
  }

  function mountStudio(container, doc, mode, onClose, startTab) {
    let tabId = TABS.some((x) => x.id === startTab) ? startTab : 'appearance';
    let query = '';
    let resetArmed = false;
    let resetTimer = 0;
    let webState = { loaded: false, available: false, isAuraActive: false, values: { ...API.WEB_DEFAULTS } };
    let webStatusText = '';
    let webNeedsRestart = false;
    const webSaving = new Set();
    let mounted = true;
    const win = doc.defaultView || window;
    let pickerOpen = false;
    let pick = { h: 0, s: 0, v: 0, hex: '' };
    let pickNext = ''; // colour still to be saved
    let pickRaf = 0;
    let picking = false; // the change being notified comes from the picker itself

    API.readWebState?.().then((st) => {
      if (!mounted) return;
      webState = { loaded: true, ...st };
      if (tabId === 'web' || query) renderBody();
    });

    const dialog = el(doc, 'div', 'aura-studio-dialog aura-studio-shell');

    // Left Rail
    const rail = el(doc, 'aside', 'aura-studio-rail');
    const brand = el(doc, 'div', 'aura-studio-brand');
    const mark = el(doc, 'div', 'aura-studio-mark');
    mark.innerHTML = ICONS.penumbra;
    const bText = el(doc, 'div', 'aura-studio-brand-text');
    const themeVer = (() => {
      try { return window.opener?.PLUGIN_LIST?.core?.activeTheme?.data?.version || window.PLUGIN_LIST?.core?.activeTheme?.data?.version || ''; } catch { return ''; }
    })();
    const brandSubText = themeVer ? `${LANG === 'it' ? 'Versione' : 'Version'} ${themeVer} · Studio` : t('brandSub');
    bText.append(
      el(doc, 'div', 'aura-studio-brand-title', 'Penumbra'),
      el(doc, 'div', 'aura-studio-brand-sub', brandSubText)
    );
    brand.append(mark, bText);
    rail.appendChild(brand);

    // Search input
    const searchWrap = el(doc, 'div', 'aura-studio-search-wrap');
    searchWrap.innerHTML = ICONS.search;
    const searchInput = doc.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'aura-studio-search';
    searchInput.placeholder = t('searchPlaceholder');
    searchInput.addEventListener('input', () => {
      query = normSearch(searchInput.value.trim());
      renderBody();
    });
    searchWrap.appendChild(searchInput);
    rail.appendChild(searchWrap);

    // Nav tabs
    const tabsNav = el(doc, 'div', 'aura-studio-tabs');
    tabsNav.setAttribute('role', 'tablist');
    const tabButtons = new Map();
    for (const tab of TABS) {
      const btn = el(doc, 'button', 'aura-studio-tab');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.innerHTML = `${tab.icon}<span>${tab.label}</span>`;
      btn.addEventListener('click', () => {
        tabId = tab.id;
        if (query) {
          query = '';
          searchInput.value = '';
        }
        render();
      });
      tabsNav.appendChild(btn);
      tabButtons.set(tab.id, btn);
    }
    rail.appendChild(tabsNav);

    // Rail Footer
    const foot = el(doc, 'div', 'aura-studio-rail-foot');
    const reportBtn = el(doc, 'button', 'aura-studio-report');
    reportBtn.type = 'button';
    reportBtn.title = t('reportTip');
    reportBtn.innerHTML = `${ICONS.bug}<span>${t('report')}</span>`;
    reportBtn.addEventListener('click', () => openBugReport(themeVer || /[\d.]+/.exec(t('brandSub'))[0]));
    foot.appendChild(reportBtn);
    const resetBtn = el(doc, 'button', 'aura-studio-reset', t('resetAll'));
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.classList.add('is-armed');
        resetBtn.textContent = t('confirmReset');
        resetTimer = setTimeout(() => {
          resetArmed = false;
          resetBtn.classList.remove('is-armed');
          resetBtn.textContent = t('resetAll');
        }, 3000);
        return;
      }
      clearTimeout(resetTimer);
      resetArmed = false;
      resetBtn.classList.remove('is-armed');
      resetBtn.textContent = t('resetAll');
      resetWeb();
    });
    foot.appendChild(resetBtn);
    rail.appendChild(foot);

    // Everything back to the defaults, Store & Community options (stored by Millennium) included
    async function resetWeb() {
      const conditions = WEB_ITEMS.map((item) => item.condition);
      for (const condition of conditions) webSaving.add(condition);
      let res = null;
      try {
        res = await API.reset();
        const st = await API.readWebState();
        if (!mounted) return;
        webState = { loaded: true, ...st };
        if (res.changed) {
          webNeedsRestart = true;
          webStatusText = t('savedRestart');
        }
        if (!res.ok) webStatusText = res.reason || t('saveError');
      } finally {
        for (const condition of conditions) webSaving.delete(condition);
      }
      if (tabId === 'web' || query) renderBody();
    }

    // Right Main
    const main = el(doc, 'section', 'aura-studio-main');
    const head = el(doc, 'header', 'aura-studio-head');
    const headText = el(doc, 'div');
    const headTitle = el(doc, 'h2');
    const headSub = el(doc, 'p');
    headText.append(headTitle, headSub);

    const headActions = el(doc, 'div', 'aura-studio-head-actions');
    if (mode !== 'popup') {
      const closeBtn = el(doc, 'button', 'aura-studio-close');
      closeBtn.type = 'button';
      closeBtn.title = t('closeTip');
      closeBtn.setAttribute('aria-label', t('close'));
      closeBtn.innerHTML = ICONS.close;
      closeBtn.addEventListener('click', onClose);
      headActions.appendChild(closeBtn);
    }
    head.append(headText, headActions);

    const body = el(doc, 'div', 'aura-studio-body');
    main.append(head, body);
    dialog.append(rail, main);
    container.appendChild(dialog);

    function renderPaletteSection(cfg) {
      const activePal = cfg.palette === 'custom' ? API.derivePalette(cfg.customHex) : (API.PRESETS[cfg.palette] || API.PRESETS.violet);
      const wrap = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.append(
        el(doc, 'div', 'aura-studio-section-label', t('colorsPalette')),
        el(doc, 'span', 'aura-studio-active-pill', activePal.name)
      );
      wrap.appendChild(sh);

      const moodBox = el(doc, 'div', 'aura-mood-box');
      for (const mood of MOODS) {
        const row = el(doc, 'div', 'aura-mood-row');
        row.appendChild(el(doc, 'div', 'aura-mood-name', mood.label));
        const grid = el(doc, 'div', 'aura-mini-grid');
        grid.setAttribute('role', 'group');
        grid.setAttribute('aria-label', `${t('colorsPalette')}: ${mood.label}`);
        for (const pKey of mood.presets) {
          const pal = API.PRESETS[pKey];
          if (pal) grid.appendChild(makeMiniatureCard(doc, pKey, pal, cfg.palette === pKey));
        }
        // Put the dashed "Personalizzato" tile at the end of the Warm row
        if (mood.key === 'warm') {
          const customTile = el(doc, 'button', 'aura-mini-card');
          customTile.type = 'button';
          customTile.dataset.presetKey = 'custom';
          customTile.dataset.key = 'palette:custom';
          customTile.setAttribute('aria-pressed', String(cfg.palette === 'custom'));
          customTile.style.setProperty('--sw-accent', cfg.customHex);
          const scr = el(doc, 'div', 'aura-mini-screen is-custom');
          scr.innerHTML = ICONS.pencil;
          const lbl = el(doc, 'div', 'aura-mini-label');
          lbl.append(el(doc, 'span', '', t('custom')), el(doc, 'span', 'aura-mini-dot'));
          customTile.append(scr, lbl);
          customTile.addEventListener('click', () => {
            pickerOpen = true;
            API.patch({ palette: 'custom', customHex: cfg.customHex });
            body.querySelector('.aura-color-area')?.focus({ preventScroll: true });
            body.querySelector('.aura-color-panel')?.scrollIntoView({ block: 'nearest' });
          });
          grid.appendChild(customTile);
        }
        row.appendChild(grid);
        moodBox.appendChild(row);
      }
      wrap.appendChild(moodBox);
      body.appendChild(wrap);

      // Custom color fine-tune row
      const cCard = el(doc, 'div', 'aura-studio-card');
      const ctrl = el(doc, 'div', 'aura-color-ctrl');
      const dots = el(doc, 'span', 'aura-color-dots');
      for (const col of [activePal.container, activePal.play, activePal.accent]) {
        const d = el(doc, 'i');
        d.style.background = col;
        dots.appendChild(d);
      }
      const value = cfg.palette === 'custom' ? cfg.customHex : activePal.accent;
      const hexPill = el(doc, 'span', 'aura-color-hex', value);
      const swatch = el(doc, 'button', 'aura-color-swatch');
      swatch.type = 'button';
      swatch.dataset.key = 'swatch';
      swatch.title = t('customColorTip');
      swatch.setAttribute('aria-label', t('customColorTip'));
      swatch.setAttribute('aria-expanded', String(pickerOpen));
      swatch.style.background = value;
      swatch.addEventListener('click', () => togglePicker(!pickerOpen));
      ctrl.append(dots, hexPill, swatch);
      cCard.appendChild(
        makeRow(
          doc,
          ICONS.pencil,
          t('customColorTitle'),
          t('customColorDesc'),
          ctrl
        )
      );
      if (pickerOpen) cCard.appendChild(makeColorPanel(value));
      body.appendChild(cCard);
    }

    function togglePicker(open) {
      savePick();
      pickerOpen = open;
      renderBody();
      body.querySelector('.aura-color-swatch')?.focus({ preventScroll: true });
      if (open) body.querySelector('.aura-color-panel').scrollIntoView({ block: 'nearest' });
    }

    function savePick() {
      if (!pickNext) return;
      const customHex = pickNext;
      pickNext = '';
      picking = true;
      API.patch({ palette: 'custom', customHex });
      picking = false;
    }

    // In-page picker: the native colour popup closes on its own (page scroll, relayout, re-render)
    function makeColorPanel(value) {
      if (value !== pick.hex) pick = hexToHsv(value, pick);
      const panel = el(doc, 'div', 'aura-color-panel');
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', t('customColorTitle'));

      const area = el(doc, 'div', 'aura-color-area');
      area.tabIndex = 0;
      area.setAttribute('role', 'slider');
      area.setAttribute('aria-label', t('pickArea'));
      const dot = el(doc, 'i');
      area.appendChild(dot);

      const input = (type, label) => {
        const node = doc.createElement('input');
        node.type = type;
        node.setAttribute('aria-label', label);
        return node;
      };
      const hue = input('range', t('pickHue'));
      hue.className = 'aura-color-hue';
      hue.max = '359';
      const hex = input('text', t('pickHex'));
      hex.spellcheck = false;
      const rgb = [t('pickRed'), t('pickGreen'), t('pickBlue')].map((label) => {
        const node = input('number', label);
        node.min = '0';
        node.max = '255';
        return node;
      });

      // from: the field being typed in, left as the user wrote it
      const sync = (from) => {
        panel.style.setProperty('--pick-hue', pick.h);
        dot.style.left = `${pick.s * 100}%`;
        dot.style.top = `${100 - pick.v * 100}%`;
        dot.style.background = pick.hex;
        area.setAttribute('aria-valuenow', String(Math.round(pick.s * 100)));
        area.setAttribute('aria-valuetext', `${Math.round(pick.s * 100)}%, ${Math.round(pick.v * 100)}%`);
        if (from !== hue) hue.value = String(Math.round(pick.h));
        if (from !== hex) hex.value = pick.hex;
        if (!rgb.includes(from)) rgb.forEach((node, i) => { node.value = String(parseInt(pick.hex.slice(1 + i * 2, 3 + i * 2), 16)); });
        for (const node of [hex, ...rgb]) node.removeAttribute('aria-invalid');
      };
      // One save per frame: each one restyles every Steam window
      const put = (next, from) => {
        pick = next;
        sync(from);
        pickNext = pick.hex;
        pickRaf ||= win.requestAnimationFrame(() => { pickRaf = 0; savePick(); });
      };
      const putHsv = (h, s, v, from) => put({ h, s, v, hex: hsvToHex(h, s, v) }, from);
      const unit = (x) => Math.max(0, Math.min(1, x));

      const track = (e) => {
        const r = area.getBoundingClientRect();
        putHsv(pick.h, unit((e.clientX - r.left) / r.width), unit(1 - (e.clientY - r.top) / r.height));
      };
      area.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        area.setPointerCapture(e.pointerId);
        track(e);
      });
      area.addEventListener('pointermove', (e) => { if (area.hasPointerCapture(e.pointerId)) track(e); });
      area.addEventListener('lostpointercapture', savePick);
      area.addEventListener('keydown', (e) => {
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
        if (!dir) return;
        e.preventDefault();
        const step = e.shiftKey ? 0.1 : 0.01;
        putHsv(pick.h, unit(pick.s + dir[0] * step), unit(pick.v + dir[1] * step));
      });
      hue.addEventListener('input', () => putHsv(Number(hue.value), pick.s, pick.v, hue));
      hue.addEventListener('change', savePick);

      const typed = (node, read) => {
        node.addEventListener('input', () => {
          const next = read();
          if (next) put(hexToHsv(next, pick), node);
          else node.setAttribute('aria-invalid', 'true');
        });
        // Enter or leaving the field: save, and put the last valid colour back
        node.addEventListener('change', () => { savePick(); sync(); });
      };
      typed(hex, () => {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex.value.trim());
        return m && `#${m[1].toLowerCase()}`;
      });
      for (const node of rgb) {
        typed(node, () => rgb.every((n) => /^\d{1,3}$/.test(n.value) && Number(n.value) < 256) && rgbToHex(rgb.map((n) => Number(n.value))));
      }

      const field = (name, node) => {
        const box = el(doc, 'label', 'aura-color-field');
        box.append(el(doc, 'span', '', name), node);
        return box;
      };
      const done = el(doc, 'button', 'aura-action-btn', t('close'));
      done.type = 'button';
      done.addEventListener('click', () => togglePicker(false));
      const fields = el(doc, 'div', 'aura-color-fields');
      fields.append(hue, field('HEX', hex), ...rgb.map((node, i) => field('RGB'[i], node)), done);
      panel.append(area, fields);
      sync();
      return panel;
    }

    function renderSpecList(title, specs, cfg) {
      if (!specs.length) return;
      const sec = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.appendChild(el(doc, 'div', 'aura-studio-section-label', title));
      sec.appendChild(sh);
      const card = el(doc, 'div', 'aura-studio-card');
      for (const item of specs) {
        const control = identify(item.render(doc, cfg), item.id, item.title);
        const side = cfg.bar === 'left';
        const off = side && item.topOnly;
        if (off) for (const btn of control.querySelectorAll('button')) btn.disabled = true;
        const row = makeRow(doc, item.icon, item.title, off ? t('topOnly') : (side && item.descLeft) || item.desc, control);
        if (off) row.classList.add('is-off');
        card.appendChild(row);
      }
      sec.appendChild(card);
      body.appendChild(sec);
    }

    async function handleWebToggle(condition, nextVal) {
      if (!webState.available || !webState.isAuraActive) return;
      if (webSaving.has(condition)) return;
      if (webState.values[condition] === nextVal) return;
      const prev = webState.values[condition];
      webSaving.add(condition);
      webState.values[condition] = nextVal;
      webStatusText = t('saving');
      renderBody();
      try {
        const res = await API.setWebCondition(condition, nextVal);
        if (!mounted) return;
        if (res?.ok) {
          webNeedsRestart = true;
          webStatusText = t('savedRestart');
        } else {
          webState.values[condition] = prev;
          webStatusText = res?.reason || t('saveError');
        }
      } finally {
        webSaving.delete(condition);
      }
      if (mounted) renderBody();
    }

    function makeWebControl(item) {
      const busy = webSaving.has(item.condition);
      const canEdit = webState.available && webState.isAuraActive && !busy;
      const seg = makeSegmented(doc, item.options, webState.values[item.condition], (val) => {
        if (canEdit) handleWebToggle(item.condition, val);
      });
      if (!canEdit) {
        seg.style.opacity = busy ? '0.68' : '0.5';
        seg.style.pointerEvents = 'none';
      }
      return identify(seg, item.condition, item.title);
    }

    function renderWebSection() {
      const callout = el(doc, 'div', 'aura-web-callout');
      const left = el(doc, 'div');
      const titleTxt = !webState.loaded
        ? t('loadingMillennium')
        : !webState.available
          ? t('apiMissing')
          : !webState.isAuraActive
            ? t('activateTheme')
            : t('directWebOpts');
      const descTxt = webStatusText ||
        (webState.available && webState.isAuraActive
          ? t('webDescActive')
          : t('webDescInactive'));
      left.append(el(doc, 'h3', '', titleTxt), el(doc, 'p', '', descTxt));

      const acts = el(doc, 'div', 'aura-web-callout-actions');
      if (webNeedsRestart) {
        const restartBtn = el(doc, 'button', 'aura-action-btn is-primary', t('restartSteam'));
        restartBtn.type = 'button';
        restartBtn.addEventListener('click', () => {
          try {
            const sc = getSteamClient();
            if (typeof sc?.User?.StartRestart === 'function') sc.User.StartRestart(false);
            else sc?.Browser?.RestartJSContext?.();
          } catch {}
        });
        acts.appendChild(restartBtn);
      }
      const jumpBtn = el(doc, 'button', 'aura-action-btn', t('openMillennium'));
      jumpBtn.type = 'button';
      jumpBtn.dataset.key = 'millennium';
      jumpBtn.addEventListener('click', () => {
        openMillenniumSettings();
        if (mode === 'overlay') onClose();
      });
      acts.appendChild(jumpBtn);
      callout.append(left, acts);
      body.appendChild(callout);

      const sec = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.appendChild(el(doc, 'div', 'aura-studio-section-label', t('webControlsLabel')));
      if (webStatusText) sh.appendChild(el(doc, 'span', 'aura-web-status', webNeedsRestart ? t('saved') : webStatusText));
      sec.appendChild(sh);
      const card = el(doc, 'div', 'aura-studio-card');
      for (const item of WEB_ITEMS) {
        card.appendChild(makeRow(doc, item.icon, item.title, item.desc, makeWebControl(item)));
      }
      sec.appendChild(card);
      body.appendChild(sec);
    }

    function renderShortcutsSection() {
      const sec1 = el(doc, 'div');
      const sh1 = el(doc, 'div', 'aura-studio-section-head');
      sh1.appendChild(el(doc, 'div', 'aura-studio-section-label', t('quickAccess')));
      sec1.appendChild(sh1);
      const card1 = el(doc, 'div', 'aura-studio-card');

      const btnMill = el(doc, 'button', 'aura-action-btn', t('open'));
      btnMill.type = 'button';
      btnMill.dataset.key = 'millennium';
      btnMill.addEventListener('click', () => {
        openMillenniumSettings();
        if (mode === 'overlay') onClose();
      });
      card1.appendChild(makeRow(doc, ICONS.sliders, t('millenniumRowTitle'), t('millenniumRowDesc'), btnMill));

      const btnSteam = el(doc, 'button', 'aura-action-btn', t('open'));
      btnSteam.type = 'button';
      btnSteam.dataset.key = 'steam';
      btnSteam.addEventListener('click', openSteamSettings);
      card1.appendChild(makeRow(doc, ICONS.layers, t('steamSettingsTitle'), t('steamSettingsDesc'), btnSteam));
      sec1.appendChild(card1);
      body.appendChild(sec1);

      const sec2 = el(doc, 'div');
      const sh2 = el(doc, 'div', 'aura-studio-section-head');
      sh2.appendChild(el(doc, 'div', 'aura-studio-section-label', t('shortcutsLabel')));
      sec2.appendChild(sh2);
      const card2 = el(doc, 'div', 'aura-studio-card');
      card2.appendChild(makeRow(doc, ICONS.key, t('openStudioTitle'), t('openStudioDesc'), el(doc, 'span', 'aura-kbd', 'Ctrl + Shift + A')));
      card2.appendChild(makeRow(doc, ICONS.search, t('quickSearchTitle'), t('quickSearchDesc'), el(doc, 'span', 'aura-kbd', 'Ctrl + K')));
      sec2.appendChild(card2);
      body.appendChild(sec2);
    }

    function renderNews() {
      const host = el(doc, 'div', 'aura-news');
      host.appendChild(el(doc, 'div', 'aura-empty-search', t('newsLoading')));
      body.appendChild(host);
      loadNotes().then((notes) => {
        if (!mounted || !host.isConnected) return;
        host.textContent = '';
        const pick = (v) => v[LANG] || v.en;
        notes.forEach((rel, i) => {
          const card = el(doc, 'section', `aura-news-release${i ? '' : ' is-latest'}`);
          const head = el(doc, 'div', 'aura-news-head');
          head.append(
            el(doc, 'span', 'aura-news-ver', rel.version),
            el(doc, 'h3', '', pick(rel.title)),
            el(doc, 'time', '', new Date(`${rel.date}T12:00`).toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' }))
          );
          const list = el(doc, 'ul', '');
          for (const [kind, text] of rel.items) {
            const li = el(doc, 'li', '');
            li.append(el(doc, 'span', `aura-news-kind is-${kind}`, t(`kind_${kind}`)), el(doc, 'p', '', pick(text)));
            list.appendChild(li);
          }
          card.append(head, list);
          host.appendChild(card);
        });
      }).catch(() => {
        if (host.isConnected) host.firstChild.textContent = t('newsError');
      });
    }

    // Every change rebuilds the controls: hand the keyboard focus to the new copy of the one in use
    function renderBody() {
      const key = body.contains(doc.activeElement) ? doc.activeElement.dataset.key : '';
      paintBody();
      if (key && !body.contains(doc.activeElement)) body.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    }

    function paintBody() {
      const cfg = API.get();
      // A colour from the picker: refresh around it, never rebuild the controls in use
      if (picking && body.querySelector('.aura-color-panel')) {
        const pal = API.derivePalette(cfg.customHex);
        body.querySelectorAll('.aura-mini-card').forEach((card) => {
          card.setAttribute('aria-pressed', String(cfg.palette === card.dataset.presetKey));
        });
        body.querySelector('.aura-mini-card[data-preset-key="custom"]').style.setProperty('--sw-accent', cfg.customHex);
        body.querySelector('.aura-studio-active-pill').textContent = pal.name;
        body.querySelector('.aura-color-hex').textContent = cfg.customHex;
        body.querySelector('.aura-color-swatch').style.background = cfg.customHex;
        body.querySelectorAll('.aura-color-dots i').forEach((d, i) => { d.style.background = [pal.container, pal.play, pal.accent][i]; });
        return;
      }

      body.textContent = '';

      if (query) {
        headTitle.textContent = t('searchResults');
        headSub.textContent = t('filterFor')(searchInput.value.trim());
        const matchedClient = SETTINGS_SPEC.filter((s) =>
          normSearch(`${s.title} ${s.desc} ${s.keywords}`).includes(query)
        );
        const matchedWeb = WEB_ITEMS.filter((w) =>
          normSearch(`${w.title} ${w.desc} ${w.keywords}`).includes(query)
        );
        if (matchedClient.length) renderSpecList(t('clientSettingsLive'), matchedClient, cfg);
        if (matchedWeb.length) {
          const sec = el(doc, 'div');
          const sh = el(doc, 'div', 'aura-studio-section-head');
          sh.appendChild(el(doc, 'div', 'aura-studio-section-label', t('tabWeb')));
          sec.appendChild(sh);
          const card = el(doc, 'div', 'aura-studio-card');
          for (const item of matchedWeb) {
            card.appendChild(makeRow(doc, item.icon, item.title, item.desc, makeWebControl(item)));
          }
          sec.appendChild(card);
          body.appendChild(sec);
        }
        if (!matchedClient.length && !matchedWeb.length) {
          body.appendChild(el(doc, 'div', 'aura-empty-search', t('noSettingsFound')));
        }
        return;
      }

      const tab = TABS.find((tItem) => tItem.id === tabId) || TABS[0];
      headTitle.textContent = tab.title;
      headSub.textContent = tab.sub;

      if (tab.section) {
        const specs = SETTINGS_SPEC.filter((s) => s.tab === tab.id);
        if (tab.id === 'appearance') {
          renderPaletteSection(cfg);
          renderSpecList(tab.section, specs.filter((s) => !s.group), cfg);
          renderSpecList(t('startupEffects'), specs.filter((s) => s.group === 'startup'), cfg);
        } else {
          renderSpecList(tab.section, specs, cfg);
        }
      } else if (tab.id === 'web') {
        renderWebSection();
      } else if (tab.id === 'news') {
        renderNews();
      } else {
        renderShortcutsSection();
      }
    }

    function render() {
      for (const [id, btn] of tabButtons) {
        btn.setAttribute('aria-selected', String(!query && id === tabId));
      }
      renderBody();
    }

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (query) {
          query = '';
          searchInput.value = '';
          render();
          return;
        }
        if (body.querySelector('.aura-color-panel')) {
          togglePicker(false);
          return;
        }
        onClose();
      }
    };
    doc.addEventListener('keydown', onKey, true);

    const unsub = API.subscribe((cfg) => {
      if (doc !== document) API.applyToDocument(doc, cfg);
      if (!picking) pickNext = '';
      render();
    });
    render();

    return () => {
      mounted = false;
      if (resetTimer) clearTimeout(resetTimer);
      unsub();
      savePick();
      doc.removeEventListener('keydown', onKey, true);
      dialog.remove();
    };
  }

  // ---------- Standalone Steam Popup Opener (works above Store & Community) ----------
  let cachedPopupOpener = null;
  function findPopupOpener() {
    if (cachedPopupOpener) return cachedPopupOpener;
    const owners = [window];
    try { if (window.opener && window.opener !== window) owners.push(window.opener); } catch {}

    const isReact = (v) => Boolean(v && typeof v.createElement === 'function' && typeof v.useEffect === 'function');
    let React = null;
    for (const o of owners) {
      try { if (isReact(o?.SP_REACT)) { React = o.SP_REACT; break; } } catch {}
    }
    if (!React) return null;

    // 1. Prefer Millennium's official showModal
    for (const o of owners) {
      try {
        if (typeof o?.MILLENNIUM_API?.showModal === 'function') {
          return (cachedPopupOpener = {
            React,
            open(elNode, opts) {
              return o.MILLENNIUM_API.showModal(elNode, window, opts);
            },
          });
        }
      } catch {}
    }

    // 2. Steam's own CModalManager (global)
    let mgr = null;
    const pickMgr = (v) => {
      try {
        const m = v?.m_mapModalManager?.get?.(window);
        return typeof m?.ShowLegacyPopupModal === 'function' ? m : null;
      } catch { return null; }
    };
    for (const o of owners) {
      mgr = pickMgr(o?.g_PopupManager) || pickMgr(o?.ModalManager);
      if (mgr) break;
    }
    if (mgr) {
      return (cachedPopupOpener = {
        React,
        open(elNode, opts) {
          return mgr.ShowLegacyPopupModal(opts.strTitle, elNode, {
            ...opts,
            browserContext: window.browserInfo || window.opener?.browserInfo,
          });
        },
      });
    }
    return null;
  }

  let openingTimer = 0;
  function clearOpening() {
    opening = false;
    if (openingTimer) {
      clearTimeout(openingTimer);
      openingTimer = 0;
    }
  }

  function close() {
    clearOpening();
    if (activeSession) {
      const s = activeSession;
      activeSession = null;
      try { s.destroy(); } catch {}
    }
    if (popupHandle) {
      const h = popupHandle;
      popupHandle = null;
      try { h.Close?.(); } catch {}
    }
  }

  function openOverlayFallback(targetDoc, tab) {
    const doc = targetDoc || document;
    injectStylesheets(doc);
    const backdrop = el(doc, 'div', 'aura-studio-backdrop');
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Aura Studio');

    const teardown = mountStudio(backdrop, doc, 'overlay', close, tab);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    doc.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('is-open'));

    activeSession = {
      mode: 'overlay',
      doc,
      win: doc.defaultView,
      destroy() {
        teardown();
        backdrop.classList.remove('is-open');
        setTimeout(() => backdrop.remove(), 200);
      },
    };
  }

  function open(targetDoc, tab) {
    // Single instance: focus existing popup window if open, ignore rapid double-clicks
    if (activeSession) {
      try { activeSession.win?.focus?.(); } catch {}
      return;
    }
    if (opening) return;

    const opener = findPopupOpener();
    if (opener) {
      opening = true;
      openingTimer = setTimeout(() => { opening = false; openingTimer = 0; }, 3000);
      const { React } = opener;
      const Host = () => {
        const ref = React.useRef(null);
        React.useEffect(() => {
          clearOpening();
          const hostEl = ref.current;
          if (!hostEl) return;
          const popDoc = hostEl.ownerDocument;
          const popWin = popDoc.defaultView;
          popDoc.documentElement.classList.add('aura-studio-popup');
          injectStylesheets(popDoc);
          API.applyToDocument(popDoc, API.get());

          const teardown = mountStudio(hostEl, popDoc, 'popup', close, tab);
          try { popWin?.focus?.(); } catch {}

          activeSession = {
            mode: 'popup',
            doc: popDoc,
            win: popWin,
            destroy: teardown,
          };
          return () => {
            if (activeSession?.doc === popDoc) activeSession = null;
            teardown();
          };
        }, []);
        return React.createElement('div', { ref, className: 'aura-studio-host-popup' });
      };

      try {
        const handle = opener.open(React.createElement(Host), {
          strTitle: 'Aura Studio',
          popupWidth: 1080,
          popupHeight: 740,
          bForcePopOut: true,
          bNeverPopOut: false,
          bHideMainWindowForPopouts: false,
          fnOnClose: () => {
            clearOpening();
            popupHandle = null;
            if (activeSession?.mode === 'popup') activeSession = null;
          },
        });
        if (handle) {
          popupHandle = handle;
          return;
        }
        clearOpening();
      } catch (err) {
        clearOpening();
        console.warn('[Aura Studio] Popup fallback to overlay:', err);
      }
    }

    openOverlayFallback(targetDoc || document, tab);
  }

  window.__AURA_STUDIO_UI__ = { open, close };
})();
