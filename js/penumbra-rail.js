/* ==========================================================================
   Penumbra — Side bar (Aura Studio "Bar position" = Left)
   Loaded by js/aura-shell.js the first time the option is on, together with css/penumbra-rail.css.
   Steam's own elements stay where React put them: this file only names them (data-pb-rail / data-pb-face),
   gives them a label and keyboard access; the style sheet draws the bar. No timers, no observers, no geometry:
   aura-shell.js calls mount() again when the header changes. Classes come from its SHELL_SEL map.
   If a required element is missing nothing is applied and the normal header stays.
   ========================================================================== */
(() => {
  'use strict';
  if (window.__PB_RAIL__) return;

  const root = document.documentElement;
  const ON = 'pb-rail';
  const REQUIRED = ['topbar', 'barRow', 'barMenus', 'steamPill', 'navWrap', 'navCapsule', 'rightCluster', 'windowControls', 'liftedContainer', 'liftedBar', 'page'];

  // [short label under the icon, accessible name]
  const TEXT = {
    it: {
      steam: ['Menu', 'Menu di Steam'], studio: ['Tema', 'Aura Studio, impostazioni del tema'], news: ['Novità', 'Novità da Steam'],
      bell: ['Notifiche', 'Notifiche'], account: ['', 'Account'], add: ['Aggiungi', 'Aggiungi un gioco'], downloads: ['Download', 'Gestisci i download'],
      friends: ['Amici', 'Amici e chat'], vr: ['', 'Modalità VR'], bigPicture: ['', 'Modalità Big Picture'], back: ['', 'Indietro'], forward: ['', 'Avanti'],
    },
    en: {
      steam: ['Menu', 'Steam menu'], studio: ['Theme', 'Aura Studio, theme settings'], news: ['News', 'Steam news'],
      bell: ['Alerts', 'Notifications'], account: ['', 'Account'], add: ['Add', 'Add a game'], downloads: ['Downloads', 'Manage downloads'],
      friends: ['Friends', 'Friends and chat'], vr: ['', 'VR mode'], bigPicture: ['', 'Big Picture mode'], back: ['', 'Back'], forward: ['', 'Forward'],
    },
  };

  let text = TEXT.en;
  let sel = null;

  const setAttr = (el, name, value) => { if (el.getAttribute(name) !== value) el.setAttribute(name, value); };
  const name = (el, value) => { if (el) setAttr(el, 'data-pb-rail', value); };

  // The visible square of an item: label, accessible name, keyboard stop
  function face(el, key, role = 'button') {
    if (!el) return;
    setAttr(el, 'data-pb-face', key);
    if (!el.hasAttribute('tabindex')) setAttr(el, 'tabindex', '0');
    const words = text[key];
    if (words?.[0]) setAttr(el, 'data-pb-label', words[0]);
    if (el.localName === 'button') return;
    setAttr(el, 'role', role);
    if (words) setAttr(el, 'aria-label', words[1]);
  }

  function mount(selectors, lang) {
    sel = selectors;
    text = TEXT[lang] || TEXT.en;
    const el = {};
    for (const key of REQUIRED) {
      el[key] = document.querySelector(sel[key]);
      if (!el[key]) { unmount(); return false; }
    }

    name(el.topbar, 'bar');
    name(el.barRow, 'group');
    name(el.barMenus, 'group');
    name(document.querySelector(sel.barSpacer), 'space');
    name(el.navWrap, 'group');
    name(el.navCapsule, 'nav');
    name(el.rightCluster, 'cluster');
    name(el.windowControls, 'window');
    name(el.liftedContainer, 'dock');
    name(el.liftedBar, 'dockbar');
    name(el.page, 'page');
    name(document.querySelector(sel.webHost), 'web');
    name(document.querySelector(sel.urlBar), 'url');

    // Items that open a Steam menu: Steam reads the box of the outer element to place it
    name(el.steamPill, 'steam');
    face(el.steamPill.querySelector(sel.steamFace) || el.steamPill.firstElementChild, 'steam');
    for (const btn of el.navCapsule.querySelectorAll(sel.navBtn)) {
      name(btn, 'go');
      face(btn.querySelector(sel.navLabel), 'go', 'link');
    }
    const [back, forward] = el.navCapsule.querySelectorAll(sel.navArrow);
    name(back, 'back'); face(back, 'back');
    name(forward, 'forward'); face(forward, 'forward');

    // Right cluster: each child is Steam's tooltip wrapper around one button. Unknown ones still show in the bar.
    for (const slot of el.rightCluster.children) {
      const key = ['news', 'bell', 'account', 'vr', 'bigPicture'].find((k) => slot.querySelector(sel[k]));
      if (!key) continue;
      name(slot, key);
      const hit = slot.querySelector(sel[key]);
      if (key === 'bell' || key === 'account') name(slot.firstElementChild, 'drop');
      face(key === 'bell' ? hit.querySelector(sel.bellFace) || hit : hit, key);
    }

    for (const key of ['add', 'downloads', 'friends']) {
      const btn = el.liftedBar.querySelector(sel[key]);
      name(btn, key);
      face(btn, key);
      // Same function every time: the browser adds it once
      if (key === 'downloads') btn?.addEventListener('mouseenter', onDownloadsEnter);
      if (key === 'add') btn?.addEventListener('click', onAddClick);
    }
    const studio = document.getElementById('aura-studio-hb');
    name(studio, 'studio');
    face(studio, 'studio');

    // aura-shell.js pins the lifted bar to the header with an inline !important value
    if (el.liftedContainer.style.getPropertyPriority('bottom')) el.liftedContainer.style.removeProperty('bottom');

    if (!root.classList.contains(ON)) {
      root.classList.add(ON);
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('focusin', onFocusIn);
    }
    return true;
  }

  function unmount() {
    if (!root.classList.contains(ON) && !document.querySelector('[data-pb-rail]')) return;
    root.classList.remove(ON);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('focusin', onFocusIn);
    for (const el of document.querySelectorAll('[data-pb-face]')) {
      for (const attr of ['data-pb-face', 'data-pb-label', 'tabindex', 'aria-current']) el.removeAttribute(attr);
      if (el.localName !== 'button') { el.removeAttribute('role'); el.removeAttribute('aria-label'); }
      if (el.getAttribute('data-pb-rail') === 'downloads') { el.removeEventListener('mouseenter', onDownloadsEnter); el.removeAttribute('title'); }
      if (el.getAttribute('data-pb-rail') === 'add') el.removeEventListener('click', onAddClick);
    }
    for (const el of document.querySelectorAll('[data-pb-rail]')) el.removeAttribute('data-pb-rail');
  }

  const faceOf = (e) => (e.target instanceof Element ? e.target.closest('[data-pb-face]') : null);

  // A click from just outside the bar: Steam opens some menus at the pointer, where they would cover the icons
  function press(el) {
    const box = el.getBoundingClientRect();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: box.right + 11, clientY: box.top }));
  }

  function onAddClick(e) {
    if (!e.isTrusted) return;
    e.stopPropagation();
    press(e.currentTarget);
  }

  // Enter/Space act like a click; up/down walk the bar in the order it is drawn
  function onKeyDown(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const at = faceOf(e);
    if (!at) return;
    if (e.key === 'Enter' || e.key === ' ') {
      if (at.localName === 'button') return;
      e.preventDefault();
      press(at);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const bar = at.getBoundingClientRect().left;
      const stops = [...document.querySelectorAll('[data-pb-face]')]
        .map((el) => ({ el, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.height > 0 && Math.abs(box.left - bar) < 12)
        .sort((a, b) => a.box.top - b.box.top);
      const i = stops.findIndex(({ el }) => el === at);
      const next = stops[i + (e.key === 'ArrowDown' ? 1 : -1)];
      if (i < 0 || !next) return;
      e.preventDefault();
      next.el.focus();
    }
  }

  // The current page is a class Steam moves around: read it when it matters
  function onFocusIn(e) {
    const at = faceOf(e);
    if (at?.dataset.pbFace !== 'go') return;
    if (at.closest(sel.navBtn)?.matches(sel.navActive)) at.setAttribute('aria-current', 'page');
    else at.removeAttribute('aria-current');
  }

  // Steam writes here "1 of 3 complete", "Downloading 45%", "No connection": no room in the bar, so hand it to the
  // system tooltip, the only one that shows above the Store page
  function onDownloadsEnter(e) {
    const at = e.currentTarget;
    const state = [...at.querySelectorAll('div')].filter((el) => !el.childElementCount).map((el) => el.textContent.trim()).filter(Boolean).join(' ');
    if (state && state !== at.getAttribute('aria-label')) setAttr(at, 'title', state);
    else at.removeAttribute('title');
  }

  window.__PB_RAIL__ = Object.freeze({ mount, unmount });
})();
