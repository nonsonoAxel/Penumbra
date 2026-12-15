/* ==========================================================================
   [Aura Expressive] Aura Studio Standalone Popup Window UI (aura-studio-ui.js)
   Opens as a real standalone Steam popup window (works over Library, Store &
   Community — never hidden behind BrowserView!) with graceful overlay fallback.
   ========================================================================== */
(() => {
  'use strict';

  const API = window.__AURA_STUDIO__;
  if (!API) return;

  const ICONS = {
    palette: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
    library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="8" rx="2"/><rect x="14" y="15" width="7" height="6" rx="2"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    veil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 7.5 18.5 14"/><path d="M12 12.5 16.5 17"/></svg>`,
    corners: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10V6a2 2 0 0 1 2-2h4"/><path d="M20 10V6a2 2 0 0 0-2-2h-4"/><path d="M4 14v4a2 2 0 0 0 2 2h4"/><path d="M20 14v4a2 2 0 0 1-2 2h-4"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    ripple: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" opacity=".6"/><circle cx="12" cy="12" r="10" opacity=".3"/></svg>`,
    sidebar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    news: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M10 6h8"/><path d="M10 10h8"/><path d="M10 14h5"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
    key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`,
  };

  const TABS = [
    { id: 'appearance', label: 'Aspetto', title: 'Aspetto', sub: 'Palette colori, profondità della superficie, raggio delle card e feedback visivo.', icon: ICONS.palette },
    { id: 'library', label: 'Libreria', title: 'Libreria', sub: 'Posizione lista giochi, dashboard Home Bento e scaffale Novità.', icon: ICONS.library },
    { id: 'web', label: 'Negozio & Community', title: 'Negozio e Community', sub: 'Controlli Frame 0 gestiti nativamente da Millennium senza rallentare le pagine.', icon: ICONS.globe },
    { id: 'shortcuts', label: 'Scorciatoie & Info', title: 'Scorciatoie e Accesso Rapido', sub: 'Accesso veloce a Millennium, Impostazioni Steam e scorciatoie da tastiera.', icon: ICONS.bolt },
  ];

  const MOODS = [
    { key: 'obsidian', label: 'Obsidian · Firma', presets: ['violet', 'arctic'] },
    { key: 'cool', label: 'Neon · Freddi', presets: ['cyan', 'emerald'] },
    { key: 'warm', label: 'Caldi', presets: ['rose', 'amber'] },
  ];

  // Searchable client setting rows
  const SETTINGS_SPEC = [
    {
      tab: 'appearance',
      id: 'surface',
      icon: ICONS.layers,
      title: 'Superficie',
      desc: 'Scegli la profondità dello sfondo per client, Libreria e menu.',
      keywords: 'superficie oled nero obsidian twilight tema sfondo',
      render: (doc, cfg) => makeSegmented(doc, [['obsidian', 'Obsidian'], ['oled', 'OLED Pure'], ['twilight', 'Twilight']], cfg.surface, (v) => API.set('surface', v)),
    },
    {
      tab: 'appearance',
      id: 'veil',
      icon: ICONS.veil,
      title: 'Sfondo Overlay (Shift+Tab)',
      desc: 'Regola la trasparenza dello sfondo sopra il gioco. Si applica subito, anche con OLED e Twilight.',
      keywords: 'overlay shift tab velo sfondo trasparenza opacita gioco',
      render: (doc, cfg) => makeSegmented(doc, [['light', 'Chiaro'], ['balanced', 'Bilanciato'], ['dark', 'Scuro']], cfg.veil, (v) => API.set('veil', v)),
    },
    {
      tab: 'appearance',
      id: 'radius',
      icon: ICONS.corners,
      title: 'Angoli e card',
      desc: 'Adatta gli angoli di Libreria, pagine gioco, menu, Amici, overlay e Studio (Store e Community restano Expressive).',
      keywords: 'angoli raggio arrotondati compatto expressive border radius',
      render: (doc, cfg) => makeSegmented(doc, [['expressive', 'Expressive'], ['compact', 'Compatto']], cfg.radius, (v) => API.set('radius', v)),
    },
    {
      tab: 'appearance',
      id: 'dynamic',
      icon: ICONS.spark,
      title: 'Living Game Aura',
      desc: 'Adatta dinamicamente accenti e glow dell’header ai colori del gioco aperto in Libreria.',
      keywords: 'living game aura dinamico colori gioco copertina',
      render: (doc, cfg) => makeSwitch(doc, cfg.dynamic, (v) => API.set('dynamic', v), 'Colore dinamico dal gioco'),
    },
    {
      tab: 'appearance',
      id: 'ripple',
      icon: ICONS.ripple,
      title: 'Effetto Ripple Material 3',
      desc: 'Onda tattile morbida al clic sui tab dell’header e sui pulsanti delle finestre.',
      keywords: 'ripple onda animazione clic material',
      render: (doc, cfg) => makeSwitch(doc, cfg.ripple, (v) => API.set('ripple', v), 'Effetto onda al clic'),
    },
    {
      tab: 'library',
      id: 'list',
      icon: ICONS.sidebar,
      title: 'Posizione lista giochi',
      desc: 'Sposta istantaneamente la barra laterale dei giochi a sinistra o a destra.',
      keywords: 'lista giochi sidebar sinistra destra colonna',
      render: (doc, cfg) => makeSegmented(doc, [['left', 'Sinistra'], ['right', 'Destra']], cfg.list, (v) => API.set('list', v)),
    },
    {
      tab: 'library',
      id: 'home',
      icon: ICONS.home,
      title: 'Dashboard Home Libreria',
      desc: 'Usa la dashboard Bento con statistiche e Continua oppure la Home nativa di Steam.',
      keywords: 'home libreria dashboard bento steam statistiche',
      render: (doc, cfg) => makeSegmented(doc, [['bento', 'Aura Bento'], ['steam', 'Steam']], cfg.home, (v) => API.set('home', v)),
    },
    {
      tab: 'library',
      id: 'whatsnew',
      icon: ICONS.news,
      title: 'Scaffale "Novità"',
      desc: 'Mostra o nascondi la fascia degli aggiornamenti in cima alla Home della Libreria.',
      keywords: 'novita whats new aggiornamenti scaffale',
      render: (doc, cfg) => makeSegmented(doc, [['hide', 'Nascosto'], ['show', 'Visibile']], cfg.whatsnew, (v) => API.set('whatsnew', v)),
    },
  ];

  const WEB_ITEMS = [
    {
      condition: 'Video Hero esteso (/app/)',
      icon: ICONS.video,
      title: 'Video Hero esteso (/app/)',
      desc: 'Estende il trailer dietro Panoramica, Screenshot e Trailer oppure usa lo stile classico.',
      options: [['Esteso', 'Esteso'], ['Classico', 'Classico']],
      keywords: 'video hero esteso bleed negozio app',
    },
    {
      condition: 'Trailer autoplay (/app/)',
      icon: ICONS.video,
      title: 'Trailer autoplay (/app/)',
      desc: 'Riproduce il trailer in background nella pagina gioco oppure mostra solo la copertina.',
      options: [['Attivo', 'Attivo'], ['Solo copertina', 'Solo copertina']],
      keywords: 'trailer autoplay video copertina negozio',
    },
    {
      condition: 'Masonry Community Hub',
      icon: ICONS.grid,
      title: 'Masonry Community Hub',
      desc: 'Griglia Bento a 4 colonne sull’Hub Community oppure griglia standard di Steam.',
      options: [['Bento 4 colonne', 'Bento 4 col'], ['Griglia Steam', 'Griglia']],
      keywords: 'masonry community hub griglia bento',
    },
    {
      condition: 'Performance chip Community',
      icon: ICONS.bolt,
      title: 'Performance chip Community',
      desc: 'Modalità Ultra Fast: rimuove il blur sui chip ripetuti di Hub e Workshop durante lo scroll.',
      options: [['Bilanciato', 'Bilanciato'], ['Ultra Fast (no blur)', 'Ultra Fast']],
      keywords: 'performance blur chip ultra fast workshop hub',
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

  function normSearch(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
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
      getSteamClient()?.URL?.ExecuteSteamURL?.('steam://open/settings');
    } catch {}
  }

  function openSteamSettings() {
    try {
      getSteamClient()?.URL?.ExecuteSteamURL?.('steam://open/settings');
    } catch {}
  }

  function injectStylesheets(targetDoc) {
    const sheets = [
      ['aura-studio-rc', '../css/root-colors.css'],
      ['aura-studio-tok', '../css/tokens.css'],
      ['aura-studio-prefs-css', '../css/aura-prefs.css'],
      ['aura-studio-css', '../css/aura-studio.css'],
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

  function mountStudio(container, doc, mode, onClose) {
    let tabId = 'appearance';
    let query = '';
    let resetArmed = false;
    let resetTimer = 0;
    let webState = { loaded: false, available: false, isAuraActive: false, values: { ...API.WEB_DEFAULTS } };
    let webStatusText = '';
    let webNeedsRestart = false;
    const webSaving = new Set();
    let mounted = true;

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
    mark.innerHTML = ICONS.sliders;
    const bText = el(doc, 'div', 'aura-studio-brand-text');
    bText.append(
      el(doc, 'div', 'aura-studio-brand-title', 'Aura Expressive'),
      el(doc, 'div', 'aura-studio-brand-sub', 'Versione 0.8.0 · Studio')
    );
    brand.append(mark, bText);
    rail.appendChild(brand);

    // Search input
    const searchWrap = el(doc, 'div', 'aura-studio-search-wrap');
    searchWrap.innerHTML = ICONS.search;
    const searchInput = doc.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'aura-studio-search';
    searchInput.placeholder = 'Cerca impostazioni…';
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
    const resetBtn = el(doc, 'button', 'aura-studio-reset', 'Ripristina tutto');
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.classList.add('is-armed');
        resetBtn.textContent = 'Conferma ripristino';
        resetTimer = setTimeout(() => {
          resetArmed = false;
          resetBtn.classList.remove('is-armed');
          resetBtn.textContent = 'Ripristina tutto';
        }, 3000);
        return;
      }
      clearTimeout(resetTimer);
      resetArmed = false;
      resetBtn.classList.remove('is-armed');
      resetBtn.textContent = 'Ripristina tutto';
      API.reset();
    });
    foot.appendChild(resetBtn);
    rail.appendChild(foot);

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
      closeBtn.title = 'Chiudi (Esc)';
      closeBtn.setAttribute('aria-label', 'Chiudi');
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
        el(doc, 'div', 'aura-studio-section-label', 'Colori e Palette'),
        el(doc, 'span', 'aura-studio-active-pill', activePal.name)
      );
      wrap.appendChild(sh);

      const moodBox = el(doc, 'div', 'aura-mood-box');
      for (const mood of MOODS) {
        const row = el(doc, 'div', 'aura-mood-row');
        row.appendChild(el(doc, 'div', 'aura-mood-name', mood.label));
        const grid = el(doc, 'div', 'aura-mini-grid');
        for (const pKey of mood.presets) {
          const pal = API.PRESETS[pKey];
          if (pal) grid.appendChild(makeMiniatureCard(doc, pKey, pal, cfg.palette === pKey));
        }
        // Put the dashed "Personalizzato" tile at the end of the Warm row
        if (mood.key === 'warm') {
          const customTile = el(doc, 'button', 'aura-mini-card');
          customTile.type = 'button';
          customTile.dataset.presetKey = 'custom';
          customTile.setAttribute('aria-pressed', String(cfg.palette === 'custom'));
          customTile.style.setProperty('--sw-accent', cfg.customHex);
          const scr = el(doc, 'div', 'aura-mini-screen is-custom');
          scr.innerHTML = ICONS.pencil;
          const lbl = el(doc, 'div', 'aura-mini-label');
          lbl.append(el(doc, 'span', '', 'Personalizzato'), el(doc, 'span', 'aura-mini-dot'));
          customTile.append(scr, lbl);
          customTile.addEventListener('click', () => {
            API.patch({ palette: 'custom', customHex: cfg.customHex });
            const picker = body.querySelector('.aura-color-input');
            picker?.click();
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
      const hexPill = el(doc, 'span', 'aura-color-hex', cfg.palette === 'custom' ? cfg.customHex : activePal.accent);
      const input = doc.createElement('input');
      input.type = 'color';
      input.className = 'aura-color-input';
      input.value = cfg.palette === 'custom' ? cfg.customHex : activePal.accent;
      input.title = 'Scegli un colore personalizzato';
      input.addEventListener('input', () => {
        hexPill.textContent = input.value;
        API.patch({ palette: 'custom', customHex: input.value });
      });
      ctrl.append(dots, hexPill, input);
      cCard.appendChild(
        makeRow(
          doc,
          ICONS.pencil,
          'Colore personalizzato',
          'Deriva automaticamente CTA, contenitori, glow e contrasto leggibile.',
          ctrl
        )
      );
      body.appendChild(cCard);
    }

    function renderSpecList(title, specs, cfg) {
      if (!specs.length) return;
      const sec = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.appendChild(el(doc, 'div', 'aura-studio-section-label', title));
      sec.appendChild(sh);
      const card = el(doc, 'div', 'aura-studio-card');
      for (const item of specs) {
        card.appendChild(makeRow(doc, item.icon, item.title, item.desc, item.render(doc, cfg)));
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
      webStatusText = 'Salvataggio…';
      renderBody();
      try {
        const res = await API.setWebCondition(condition, nextVal);
        if (!mounted) return;
        if (res?.ok) {
          webNeedsRestart = true;
          webStatusText = 'Salvato · Riavvia Steam per applicare le modifiche Web';
        } else {
          webState.values[condition] = prev;
          webStatusText = res?.reason || 'Errore salvataggio';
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
      return seg;
    }

    function renderWebSection() {
      const callout = el(doc, 'div', 'aura-web-callout');
      const left = el(doc, 'div');
      const titleTxt = !webState.loaded
        ? 'Caricamento stato Millennium…'
        : !webState.available
          ? 'API Millennium non rilevata'
          : !webState.isAuraActive
            ? 'Attiva Aura Expressive in Millennium per modificare le opzioni Web'
            : 'Opzioni Web dirette (Store & Community)';
      const descTxt = webStatusText ||
        (webState.available && webState.isAuraActive
          ? 'Le modifiche vengono salvate direttamente in Millennium. Per applicare le opzioni Web (Store e Community) è necessario riavviare Steam.'
          : 'Puoi comunque gestirle dal pannello Millennium › Temi › ▾ Modifica tema.');
      left.append(el(doc, 'h3', '', titleTxt), el(doc, 'p', '', descTxt));

      const acts = el(doc, 'div', 'aura-web-callout-actions');
      if (webNeedsRestart) {
        const restartBtn = el(doc, 'button', 'aura-action-btn is-primary', 'Riavvia Steam');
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
      const jumpBtn = el(doc, 'button', 'aura-action-btn', 'Apri Millennium');
      jumpBtn.type = 'button';
      jumpBtn.addEventListener('click', () => {
        openMillenniumSettings();
        if (mode === 'overlay') onClose();
      });
      acts.appendChild(jumpBtn);
      callout.append(left, acts);
      body.appendChild(callout);

      const sec = el(doc, 'div');
      const sh = el(doc, 'div', 'aura-studio-section-head');
      sh.appendChild(el(doc, 'div', 'aura-studio-section-label', 'Controlli Store & Community'));
      if (webStatusText) sh.appendChild(el(doc, 'span', 'aura-web-status', webNeedsRestart ? 'Salvato' : webStatusText));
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
      sh1.appendChild(el(doc, 'div', 'aura-studio-section-label', 'Accesso Rapido'));
      sec1.appendChild(sh1);
      const card1 = el(doc, 'div', 'aura-studio-card');

      const btnMill = el(doc, 'button', 'aura-action-btn', 'Apri');
      btnMill.type = 'button';
      btnMill.addEventListener('click', () => {
        openMillenniumSettings();
        if (mode === 'overlay') onClose();
      });
      card1.appendChild(makeRow(doc, ICONS.sliders, 'Millennium › Temi & Plugin', 'Gestisci temi, plugin, Quick CSS e opzioni Web.', btnMill));

      const btnSteam = el(doc, 'button', 'aura-action-btn', 'Apri');
      btnSteam.type = 'button';
      btnSteam.addEventListener('click', openSteamSettings);
      card1.appendChild(makeRow(doc, ICONS.layers, 'Impostazioni Steam', 'Account, download, interfaccia e schermo.', btnSteam));
      sec1.appendChild(card1);
      body.appendChild(sec1);

      const sec2 = el(doc, 'div');
      const sh2 = el(doc, 'div', 'aura-studio-section-head');
      sh2.appendChild(el(doc, 'div', 'aura-studio-section-label', 'Scorciatoie da tastiera'));
      sec2.appendChild(sh2);
      const card2 = el(doc, 'div', 'aura-studio-card');
      card2.appendChild(makeRow(doc, ICONS.key, 'Apri Aura Studio', 'Richiama questa finestra da qualsiasi pagina di Steam.', el(doc, 'span', 'aura-kbd', 'Ctrl + Shift + A')));
      card2.appendChild(makeRow(doc, ICONS.search, 'Ricerca rapida giochi', 'Porta il focus nella barra di ricerca della Libreria.', el(doc, 'span', 'aura-kbd', 'Ctrl + K')));
      sec2.appendChild(card2);
      body.appendChild(sec2);
    }

    function renderBody() {
      const cfg = API.get();
      if (doc.activeElement?.classList?.contains('aura-color-input') && body.querySelector('.aura-mood-box')) {
        body.querySelectorAll('.aura-mini-card').forEach((card) => {
          card.setAttribute('aria-pressed', String(cfg.palette === card.dataset.presetKey));
        });
        const pill = body.querySelector('.aura-color-hex');
        if (pill) pill.textContent = cfg.palette === 'custom' ? cfg.customHex : (API.PRESETS[cfg.palette]?.accent || '#c084fc');
        const activeLabel = body.querySelector('.aura-studio-active-pill');
        if (activeLabel) activeLabel.textContent = cfg.palette === 'custom' ? 'Personalizzato' : (API.PRESETS[cfg.palette]?.name || '');
        return;
      }

      body.textContent = '';

      if (query) {
        headTitle.textContent = 'Risultati ricerca';
        headSub.textContent = `Filtro attivo per "${searchInput.value.trim()}"`;
        const matchedClient = SETTINGS_SPEC.filter((s) =>
          normSearch(`${s.title} ${s.desc} ${s.keywords}`).includes(query)
        );
        const matchedWeb = WEB_ITEMS.filter((w) =>
          normSearch(`${w.title} ${w.desc} ${w.keywords}`).includes(query)
        );
        if (matchedClient.length) renderSpecList('Impostazioni Client (live)', matchedClient, cfg);
        if (matchedWeb.length) {
          const sec = el(doc, 'div');
          const sh = el(doc, 'div', 'aura-studio-section-head');
          sh.appendChild(el(doc, 'div', 'aura-studio-section-label', 'Negozio & Community'));
          sec.appendChild(sh);
          const card = el(doc, 'div', 'aura-studio-card');
          for (const item of matchedWeb) {
            card.appendChild(makeRow(doc, item.icon, item.title, item.desc, makeWebControl(item)));
          }
          sec.appendChild(card);
          body.appendChild(sec);
        }
        if (!matchedClient.length && !matchedWeb.length) {
          body.appendChild(el(doc, 'div', 'aura-empty-search', 'Nessuna impostazione trovata.'));
        }
        return;
      }

      const tab = TABS.find((t) => t.id === tabId) || TABS[0];
      headTitle.textContent = tab.title;
      headSub.textContent = tab.sub;

      if (tab.id === 'appearance') {
        renderPaletteSection(cfg);
        renderSpecList('Regolazione fine', SETTINGS_SPEC.filter((s) => s.tab === 'appearance'), cfg);
      } else if (tab.id === 'library') {
        renderSpecList('Layout e Dashboard', SETTINGS_SPEC.filter((s) => s.tab === 'library'), cfg);
      } else if (tab.id === 'web') {
        renderWebSection();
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
        onClose();
      }
    };
    doc.addEventListener('keydown', onKey, true);

    const unsub = API.subscribe((cfg) => {
      if (doc !== document) API.applyToDocument(doc, cfg);
      render();
    });
    render();

    return () => {
      mounted = false;
      if (resetTimer) clearTimeout(resetTimer);
      unsub();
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
    const SE = window.__se;

    const isReact = (v) => Boolean(v && typeof v.createElement === 'function' && typeof v.useEffect === 'function');
    let React = null;
    for (const o of owners) {
      try { if (isReact(o?.SP_REACT)) { React = o.SP_REACT; break; } } catch {}
    }
    if (!React && SE?.requires) {
      for (const req of SE.requires()) {
        for (const mod of Object.values(req.c || {})) {
          const exp = mod?.exports;
          if (isReact(exp)) { React = exp; break; }
          if (exp && typeof exp === 'object') {
            for (const v of Object.values(exp)) {
              if (isReact(v)) { React = v; break; }
            }
          }
          if (React) break;
        }
        if (React) break;
      }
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

    // 2. Steam's own CModalManager (direct global or loaded webpack cache via __se.requires)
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
    if (!mgr && SE?.requires) {
      for (const req of SE.requires()) {
        for (const mod of Object.values(req.c || {})) {
          const exp = mod?.exports;
          mgr = pickMgr(exp);
          if (!mgr && exp && typeof exp === 'object') {
            for (const v of Object.values(exp)) {
              mgr = pickMgr(v);
              if (mgr) break;
            }
          }
          if (mgr) break;
        }
        if (mgr) break;
      }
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

  function openOverlayFallback(targetDoc) {
    const doc = targetDoc || document;
    injectStylesheets(doc);
    const backdrop = el(doc, 'div', 'aura-studio-backdrop');
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Aura Studio');

    const teardown = mountStudio(backdrop, doc, 'overlay', close);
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

  function open(targetDoc) {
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

          const teardown = mountStudio(hostEl, popDoc, 'popup', close);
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

    openOverlayFallback(targetDoc || document);
  }

  window.__AURA_STUDIO_UI__ = { open, close };
})();
