/* ==========================================================================
   Penumbra Eclipse (js/penumbra-intro.js + css/penumbra-intro.css), main window only.
   - Plays once when the window is created; never on a hidden (tray) start or a live theme switch.
   - Opens as soon as the first page is ready (MIN_MS to MAX_MS). A click or a key skips it.
   - Aura Studio: on/off (settings.intro) and a preview through window.__PB_INTRO__.play(doc).
   - After an update it opens Aura Studio on "What's new" once.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.documentElement;
  if (window.__PB_INTRO__) return;

  const BOOT_WINDOW_MS = 8000; // older than this: the theme was enabled or reloaded in an open window
  const MIN_MS = 3500;
  const MAX_MS = 5500;
  const OUT_MS = 900;
  const PAGE_MS = 500; // into the exit, once the hole is already wide
  const SEEN_KEY = 'penumbra-seen-version';

  const shared = (() => { try { return window.opener || window; } catch { return window; } })();
  const IT = /^it/i.test(String(shared.LocalizationManager?.m_strLanguage || navigator.language || ''));
  const MARK =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 5.2h4.8l2.9 3.5-2.4 2.6L3.5 5.2Z" fill="#fff"/><path d="M10 5.2h4l-2 2.4-2-2.4Z" fill="var(--aura-accent,#c084fc)"/>' +
    '<path d="M15.8 5.2h4.7L9.8 16.5h2.8l1.8 2.3H3.5L15.8 5.2Z" fill="#fff"/><path d="M13.1 14.4 15.4 12l5.1 6.8h-4.1l-3.3-4.4Z" fill="var(--aura-accent,#c084fc)"/></svg>';

  const settings = () => { try { return JSON.parse(localStorage.getItem('aura-settings-v1') || '{}') || {}; } catch { return {}; } };
  const version = () => { try { return String(shared.PLUGIN_LIST?.core?.activeTheme?.data?.version || ''); } catch { return ''; } };
  // Display name only, never the account name
  const persona = () => {
    try {
      const self = shared.g_FriendsUIApp?.FriendStore?.self;
      return String(self?.persona?.m_strPlayerName || '');
    } catch { return ''; }
  };

  // Greeting, one line under it (picked at random) and the light in the sky (css: data-when), by local time
  const WORDS = {
    morning: IT
      ? ['Buongiorno', 'Caffè e si comincia.', 'La giornata parte da qui.', 'Una partita prima di tutto il resto?']
      : ['Good morning', 'Coffee first, then we play.', 'The day starts here.', 'One game before everything else?'],
    noon: IT
      ? ['Buon pranzo', 'Una pausa ci sta tutta.', 'Giusto il tempo di una partita.', 'Metà giornata è andata.']
      : ['Enjoy your lunch', 'You earned a break.', 'Just enough time for a game.', 'Halfway through the day.'],
    afternoon: IT
      ? ['Buon pomeriggio', 'Il momento giusto per giocare.', 'Da dove riprendiamo?', 'Il pomeriggio è lungo.']
      : ['Good afternoon', 'A good time to play.', 'Where were we?', 'The afternoon is long.'],
    evening: IT
      ? ['Buonasera', 'La serata è tua.', 'Luci basse, si gioca.', 'Cosa giochiamo stasera?']
      : ['Good evening', 'The evening is yours.', 'Lights down, game on.', 'What are we playing tonight?'],
    night: IT
      ? ['Notte fonda', 'Ancora una partita, poi a letto.', 'Fuori è buio, qui comincia il bello.', 'Il mondo dorme, tu giochi.']
      : ['Late night', 'One more game, then bed.', 'Dark outside, bright in here.', 'The world sleeps, you play.'],
  };
  const DAYS = {
    '12-24': IT ? 'Buona Vigilia' : 'Merry Christmas Eve',
    '12-25': IT ? 'Buon Natale' : 'Merry Christmas',
    '12-31': IT ? 'Buon San Silvestro' : 'Happy New Year’s Eve',
    '1-1': IT ? 'Buon anno' : 'Happy New Year',
    '10-31': IT ? 'Buon Halloween' : 'Happy Halloween',
  };
  function moment(date = new Date()) {
    const h = date.getHours();
    const when = h < 5 || h >= 23 ? 'night' : h < 12 ? 'morning' : h < 14 ? 'noon' : h < 18 ? 'afternoon' : 'evening';
    const [word, ...lines] = WORDS[when];
    return {
      when,
      word: DAYS[`${date.getMonth() + 1}-${date.getDate()}`] || word,
      line: lines[Math.floor(Math.random() * lines.length)],
    };
  }

  const div = (doc, cls, parent) => {
    const n = doc.createElement('div');
    n.className = cls;
    parent.appendChild(n);
    return n;
  };

  let active = null;

  // ready(): may the eclipse open? onOpen(): the hole is wide enough for Steam's own page view
  function play(doc, { ready = () => true, onOpen, onEnd, date } = {}) {
    active?.end();
    const win = doc.defaultView;
    const el = doc.createElement('div');
    el.className = 'pb-intro';
    el.setAttribute('aria-hidden', 'true');
    const now = moment(date);
    const hello = () => (persona() ? `${now.word}, ${persona()}` : now.word);
    el.dataset.when = now.when;
    div(doc, 'pb-intro-horizon', el);
    div(doc, 'pb-intro-stars', el);
    div(doc, 'pb-intro-stars is-far', el);
    const orb = div(doc, 'pb-intro-orb', el);
    for (const part of ['corona', 'rays', 'sun', 'wave', 'moon', 'ring', 'bead']) div(doc, `pb-intro-${part}`, orb);
    div(doc, 'pb-intro-mark', orb).innerHTML = MARK;
    const text = div(doc, 'pb-intro-text', el);
    const greet = div(doc, 'pb-intro-hello', text);
    div(doc, 'pb-intro-line', text).textContent = now.line;
    const ver = div(doc, 'pb-intro-ver', el);
    greet.textContent = hello();
    ver.textContent = `Penumbra ${version()}`.trim();
    doc.documentElement.appendChild(el);

    let t0 = win.performance.now();
    const timers = new Set();
    const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let leaving = false;
    let named = Boolean(persona());
    let opened = false;
    const open = () => { if (!opened) { opened = true; onOpen?.(); } };

    function end() {
      if (active !== me) return;
      active = null;
      for (const id of timers) win.clearTimeout(id);
      win.removeEventListener('keydown', skip, true);
      el.remove();
      open();
      onEnd?.();
    }
    function leave() {
      if (leaving) return;
      leaving = true;
      const plain = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.classList.add('is-out');
      if (plain) el.classList.add('is-plain');
      later(open, plain ? 0 : PAGE_MS);
      later(end, plain ? 260 : OUT_MS);
    }
    function skip(e) {
      if (leaving || (e.type === 'keydown' && e.repeat)) return;
      e.preventDefault();
      e.stopPropagation();
      leave();
    }
    // Bounded wait: MAX_MS at most
    function check() {
      const age = win.performance.now() - t0;
      if (age >= MAX_MS || (age >= MIN_MS && ready())) return leave();
      if (!named && persona()) { named = true; greet.textContent = hello(); }
      later(check, 90);
    }
    const me = { end };
    active = me;
    el.addEventListener('pointerdown', skip);
    // On window: runs before Aura Studio's own Esc handler
    win.addEventListener('keydown', skip, true);
    // Two frames in a row: the boot work is out of the way. The timer covers a window that draws none.
    let started = false;
    const start = () => {
      if (started || active !== me) return;
      started = true;
      t0 = win.performance.now();
      el.classList.add('is-on');
      check();
    };
    win.requestAnimationFrame(() => win.requestAnimationFrame(start));
    later(start, 900);
  }

  // Web start page: Steam says when it has loaded. Library Home: our dashboard is in place.
  function firstPageReady() {
    try {
      const m = shared.MainWindowBrowserManager;
      const path = String(m?.m_lastLocation?.pathname || '');
      if (/^\/browser/.test(path)) return !m.m_bLoading;
      if (/^\/library\/home/.test(path)) return settings().home === 'steam' || Boolean(document.querySelector('.pb-home'));
    } catch {}
    return true;
  }

  function whatsNew() {
    const now = version();
    if (!now) return;
    try {
      if (localStorage.getItem(SEEN_KEY) === now) return;
      localStorage.setItem(SEEN_KEY, now);
    } catch { return; } // storage refused: never nag at every start
    window.__AURA_STUDIO__?.open?.(document, 'news');
  }

  window.__PB_INTRO__ = { play };

  if (performance.now() > BOOT_WINDOW_MS) {
    root.setAttribute('data-pb-intro', 'done');
    return;
  }
  if (document.hidden || settings().intro === 'off') {
    root.setAttribute('data-pb-intro', 'done');
    if (!document.hidden) setTimeout(whatsNew, 2500);
    return;
  }
  root.setAttribute('data-pb-intro', 'hold');
  play(document, {
    ready: firstPageReady,
    onOpen: () => root.setAttribute('data-pb-intro', 'done'),
    onEnd: () => setTimeout(whatsNew, 700),
  });
})();
