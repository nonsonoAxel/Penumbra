/* Native Steam popup windows for Millennium's existing Settings and Library Manager UI.
   Main-window only; fall back to Millennium's original behaviour if its runtime is unavailable. */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;
  const root = document.documentElement;
  if (!root.classList.contains('MillenniumWindow_MainSteamWindow') && document.title !== 'Steam') return;
  window.__PB_MILLENNIUM_WINDOWS__?.destroy?.();

  const SETTINGS = '/millennium/settings';
  const RETURN_FLAG = 'millennium-return-to-settings';
  const START_PAGE = 'millennium-original-start-page';
  const SIDEBAR = '.MillenniumDesktopSidebar';
  const REDIRECT_ATTR = 'data-pb-manager-redirect';
  const COPY = {
    en: {
      settings: {
        general: 'Configure startup behavior, updates, notifications and theme permissions.',
        themes: 'Install, switch and manage your Steam themes.',
        quickcss: 'Customize Steam using your own CSS rules.',
        plugins: 'Manage installed plugins and their status.',
        updates: 'Review available updates for Millennium, themes and plugins.',
        logs: 'Inspect Millennium and plugin logs for troubleshooting.',
      },
      manager: {
        title: 'Library Manager', plugins: 'Plugins', themes: 'Themes', settings: 'Millennium Settings',
        emptyPlugins: 'No plugins available', emptyThemes: 'No themes available',
        descriptions: {
          plugins: 'Open and configure settings for installed plugins.',
          themes: 'Customize installed themes and their available options.',
        },
      },
    },
    it: {
      settings: {
        general: 'Configura avvio, aggiornamenti, notifiche e permessi dei temi.',
        themes: 'Installa, cambia e gestisci i tuoi temi di Steam.',
        quickcss: 'Personalizza Steam con le tue regole CSS.',
        plugins: 'Gestisci i plugin installati e il loro stato.',
        updates: 'Controlla gli aggiornamenti disponibili per Millennium, temi e plugin.',
        logs: 'Consulta i log di Millennium e dei plugin per risolvere i problemi.',
      },
      manager: {
        title: 'Gestione libreria', plugins: 'Plugin', themes: 'Temi', settings: 'Impostazioni Millennium',
        emptyPlugins: 'Nessun plugin disponibile', emptyThemes: 'Nessun tema disponibile',
        descriptions: {
          plugins: 'Apri e configura le impostazioni dei plugin installati.',
          themes: 'Personalizza i temi installati e le loro opzioni disponibili.',
        },
      },
    },
  };
  const sessions = new Map();
  const patches = [];
  const menuDocs = new Set();
  const popupHooks = new Map();
  let disposed = false;
  let managerRegistry;
  let sidebar = null;
  let sidebarObserver = null;
  let refreshFrame = 0;
  let transferred = false;
  let redirectSuspended = false;

  const safe = (fn) => { try { return fn(); } catch {} };
  const isSettings = (path) => typeof path === 'string' && /^\/millennium\/settings(?:[/?#]|$)/.test(path);
  const owners = () => [...new Set([window, safe(() => window.PLUGIN_LIST?.core?.mainWindow), safe(() => window.opener)].filter(Boolean))];
  const api = () => owners().map((w) => safe(() => w.MILLENNIUM_API)).find(Boolean);
  const react = () => owners().map((w) => safe(() => w.SP_REACT)).find((r) => typeof r?.createElement === 'function');
  const copy = () => COPY[/^it/i.test(safe(() => window.__AURA_STUDIO__?.LANG) || safe(() => window.LocalizationManager?.m_strLanguage) || 'en') ? 'it' : 'en'];

  // React may have committed the alternate of the fiber attached to a DOM node.
  function fiberOf(el) {
    if (!el) return null;
    const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
    const fiber = key && el[key];
    if (!fiber) return null;
    let top = fiber;
    while (top.return) top = top.return;
    return top.stateNode?.current && top.stateNode.current !== top && fiber.alternate ? fiber.alternate : fiber;
  }

  function popupManager(win) {
    if (!managerRegistry) {
      managerRegistry = safe(() => api()?.findModuleDetailsByExport?.((value) =>
        typeof value?.m_mapModalManager?.get?.(window)?.ShowLegacyPopupModal === 'function')?.[1]);
    }
    return safe(() => managerRegistry?.m_mapModalManager?.get(win));
  }

  function raise(win) {
    if (!win || win.closed) return;
    safe(() => win.SteamClient?.Window?.ShowWindow?.());
    safe(() => win.SteamClient?.Window?.BringToFront?.());
    safe(() => win.focus());
  }

  function closeSession(session) {
    if (sessions.get(session.kind) !== session) return;
    sessions.delete(session.kind);
    safe(() => session.handle?.Close());
  }

  function activeSession(kind) {
    const session = sessions.get(kind);
    if (session && safe(() => session.win?.closed)) {
      sessions.delete(kind);
      return;
    }
    return session;
  }

  // Use the Steam modal manager when available (guarantees a separate popup), otherwise the SDK.
  function openPopup(kind, render, request) {
    const React = react();
    const mApi = api();
    const manager = popupManager(window);
    const hasLegacyPopup = typeof manager?.ShowLegacyPopupModal === 'function';
    if (!React || (!hasLegacyPopup && typeof mApi?.showModal !== 'function')) return false;
    const session = { kind, request, handle: null, win: null, doc: null };
    const title = kind === 'settings' ? 'Millennium' : 'Library Manager';
    const forget = () => { if (sessions.get(kind) === session) sessions.delete(kind); };
    const Host = () => {
      const ref = React.useRef(null);
      React.useEffect(() => {
        const host = ref.current;
        if (!host) return;
        session.doc = host.ownerDocument;
        session.win = session.doc.defaultView;
        if (session.doc !== document) session.doc.documentElement.setAttribute('data-pb-millennium-popup', kind);
        // The ordinary Aura Studio runtime also applies the current palette to popup windows.
        safe(() => window.__AURA_STUDIO__?.applyToDocument(session.doc, window.__AURA_STUDIO__.get()));
        raise(session.win);
        return () => {
          if (session.doc !== document) session.doc?.documentElement.removeAttribute('data-pb-millennium-popup');
          forget();
        };
      }, []);
      return React.createElement('div', { ref, className: 'pb-millennium-window' }, render(React, session));
    };
    const opts = {
      // Same default dimensions as the Aura Studio popup.
      strTitle: title, popupWidth: 1080, popupHeight: 740,
      bForcePopOut: true, bNeverPopOut: false, bHideMainWindowForPopouts: false,
      fnOnClose: forget,
    };
    sessions.set(kind, session);
    try {
      const node = React.createElement(Host);
      const handle = hasLegacyPopup
        ? manager.ShowLegacyPopupModal(title, node, { ...opts, browserContext: window.browserInfo }, { bHideActions: false })
        : mApi.showModal(node, window, opts);
      if (typeof handle?.Close !== 'function') { forget(); return false; }
      session.handle = handle;
      handle.ClosedPromise?.then?.(forget, forget);
      return true;
    } catch (err) {
      forget();
      console.warn('[Penumbra] Millennium popup unavailable:', err);
      return false;
    }
  }

  function settingsComponent() {
    for (const owner of owners()) {
      const state = safe(() => owner.__ROUTER_HOOK_INSTANCE?.routerState);
      const route = safe(() => (state?._routes || state?.publicState?.().routes)?.get(SETTINGS));
      if (typeof route?.component === 'function' || route?.component?.$$typeof) return route.component;
    }
    return null;
  }

  // Steam's SidebarNavigation also writes the selected route to the main Library router.
  // Use Millennium's own page callback instead, keeping navigation local to the popup.
  function pageProps(el) {
    for (let f = fiberOf(el); f; f = f.return) {
      const p = f.memoizedProps;
      if (Array.isArray(p?.pages) && typeof p.onPageRequested === 'function' && p.pages.some((page) => isSettings(page?.route))) return p;
    }
    return null;
  }

  function selectSettingsPage(host, path) {
    if (!path || path === SETTINGS) return true;
    const props = pageProps(host.querySelector('.MillenniumSettings'));
    const route = props?.pages.find((page) => page?.route === path)?.route;
    if (!route) return false;
    props.onPageRequested(route);
    return true;
  }

  // Different Steam/Millennium builds use different tabpanel wrappers. Resolve
  // the actual native heading from its page metadata, not generated DOM IDs.
  function watchSettingsDescription(host, session) {
    let watchedHeader = Symbol('initial');
    const sync = () => {
      const settings = host.querySelector('.MillenniumSettings');
      const header = settings?.querySelector('.PagedSettingDialog_ContentColumn .DialogHeader, .rLxoT9L8pa8- .DialogHeader') ||
        settings?.querySelector('.DialogHeader');
      if (header) {
        const props = pageProps(header) || pageProps(settings);
        const title = header.textContent.trim();
        const route = props?.pages.find((p) => isSettings(p?.route) && p.title?.trim() === title)?.route ||
          props?.page || session.request;
        const page = isSettings(route) && route !== SETTINGS ? route.slice(SETTINGS.length + 1) : 'general';
        const description = copy().settings[page];
        if (description && header.getAttribute('data-pb-settings-description') !== description) {
          header.setAttribute('data-pb-settings-description', description);
        } else if (!description) {
          header.removeAttribute('data-pb-settings-description');
        }
      }
      if (header === watchedHeader) return;
      watchedHeader = header;
      observer.disconnect();
      if (!header) {
        observer.observe(host, { childList: true, subtree: true });
        return;
      }
      // Observe the heading and its ancestor chain, not changing log/editor contents.
      observer.observe(header, { childList: true, subtree: true, characterData: true });
      for (let parent = header.parentElement; parent; parent = parent.parentElement) {
        observer.observe(parent, { childList: true });
        if (parent === host) break;
      }
    };
    const observer = new MutationObserver(sync);
    sync();
    return () => observer.disconnect();
  }

  function SettingsHost({ React, session, Component }) {
    const ref = React.useRef(null);
    React.useEffect(() => {
      const host = ref.current;
      const doc = host.ownerDocument;
      // The native route temporarily changes Steam's startup page so it can reopen after a reload.
      // A standalone popup must not change that preference or force the main Library to reopen it.
      for (const owner of owners()) safe(() => {
        if (session.hadReturnFlag) return;
        const storage = owner.sessionStorage;
        const original = storage.getItem(START_PAGE);
        if (original !== null && owner.settingsStore?.m_ClientSettings) {
          owner.settingsStore.m_ClientSettings.start_page = original;
          storage.removeItem(START_PAGE);
        }
        storage.removeItem(RETURN_FLAG);
      });
      let observer, timeout;
      const stopWaiting = () => {
        observer?.disconnect();
        clearTimeout(timeout);
        observer = null;
      };
      const select = () => {
        if (selectSettingsPage(host, session.request)) return stopWaiting();
        if (observer) return;
        observer = new MutationObserver(select);
        observer.observe(host, { childList: true, subtree: true });
        timeout = setTimeout(stopWaiting, 5000);
      };
      session.select = select;
      select();
      const stopDescriptions = watchSettingsDescription(host, session);

      const onPage = (event) => {
        if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
        const item = event.target?.closest?.('.PagedSettingsDialog_PageListItem, .rB0bL-tvRQQ-');
        if (!item || !host.contains(item)) return;
        const props = pageProps(item);
        const title = (item.querySelector('.PageListItem_Title') || item).textContent.trim();
        const page = props?.pages.find((p) => isSettings(p?.route) && p.title?.trim() === title);
        if (!page) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        session.request = page.route;
        props.onPageRequested(page.route);
      };
      doc.addEventListener('click', onPage, true);
      doc.addEventListener('keydown', onPage, true);
      return () => {
        stopWaiting();
        stopDescriptions();
        doc.removeEventListener('click', onPage, true);
        doc.removeEventListener('keydown', onPage, true);
        session.select = null;
      };
    }, []);
    return React.createElement('div', { className: 'pb-millennium-settings-content', ref }, React.createElement(Component));
  }

  function openSettings(path = SETTINGS) {
    if (disposed) return false;
    const active = activeSession('settings');
    if (active) {
      if (path !== SETTINGS) { active.request = path; safe(() => active.select?.()); }
      raise(active.win);
      return true;
    }
    const Component = settingsComponent();
    const hadReturnFlag = owners().some((owner) => safe(() => owner.sessionStorage.getItem(RETURN_FLAG)) != null);
    return !!Component && openPopup('settings', (React, session) => {
      session.hadReturnFlag = hadReturnFlag;
      return React.createElement(SettingsHost, { React, session, Component });
    }, path);
  }

  // The Library Manager is a native React drawer with its own state provider, not a URL.
  function managerComponents() {
    const el = document.querySelector(SIDEBAR);
    for (let f = fiberOf(el); f; f = f.return) {
      const value = f.memoizedProps?.value;
      if (typeof value?.openMenu !== 'function' || typeof value.closeMenu !== 'function' || !('isOpen' in value)) continue;
      const context = f.type?._context || f.type;
      const Provider = f.return?.type;
      const Drawer = f.child?.type;
      if (context && typeof Provider === 'function' && typeof Drawer === 'function') return { value, context, Provider, Drawer, el };
    }
    return null;
  }

  // Both the original and popup drawer have separate browser-blocker instances.
  function drawerBrowserBlocker(el, Drawer) {
    for (let f = fiberOf(el); f; f = f.return) {
      if (f.type !== Drawer) continue;
      for (let hook = f.memoizedState; hook; hook = hook.next) {
        const blocker = hook.memoizedState?.current;
        if (typeof blocker?.setBrowserVisible === 'function' && typeof blocker.setShouldBlockRequest === 'function' &&
            typeof blocker.hook === 'function' && typeof blocker.unhook === 'function') return blocker;
      }
      break;
    }
    return null;
  }

  // Both lists are rendered by the native drawer. Identify their containers from
  // React's item props rather than translated section headings or list positions.
  function markManagerSections(host) {
    const drawer = host.querySelector(SIDEBAR);
    const content = drawer?.querySelector('.MillenniumDesktopSidebar_Content');
    if (!content || drawer.hasAttribute('data-focused-item-type')) return;
    const sections = new Map();
    for (const button of content.querySelectorAll('.MillenniumDesktopSidebar_LibraryItemButton')) {
      let kind;
      for (let f = fiberOf(button); f; f = f.return) {
        const p = f.memoizedProps;
        if (p?.plugin?.data || (p?.pluginName && Array.isArray(p.plugins))) { kind = 'plugins'; break; }
        if (p?.theme?.data) { kind = 'themes'; break; }
      }
      if (!kind) continue;
      let section = button.closest('.PanelSection, .cGtmpwuGgRg-');
      if (!section || !content.contains(section)) {
        section = button;
        while (section.parentElement && section.parentElement !== content) section = section.parentElement;
      }
      if (section === content || !content.contains(section)) continue;
      if (!sections.has(section)) sections.set(section, new Set());
      sections.get(section).add(kind);
    }
    for (const section of content.querySelectorAll('[data-pb-manager-section]')) {
      if (sections.get(section)?.size !== 1) section.removeAttribute('data-pb-manager-section');
    }
    for (const [section, kinds] of sections) {
      if (kinds.size !== 1) continue;
      const kind = [...kinds][0];
      if (section.getAttribute('data-pb-manager-section') !== kind) section.setAttribute('data-pb-manager-section', kind);
    }
  }

  function managerIcon(React, kind) {
    const paths = kind === 'plugins'
      ? ['M9 3v4m6-4v4', 'M7 7h10v3a5 5 0 0 1-5 5v6', 'M7 10a5 5 0 0 0 5 5']
      : kind === 'studio'
        ? ['M4 6h16M9 3v6', 'M4 12h16M15 9v6', 'M4 18h16M10 15v6']
        : ['M4 3h13a2 2 0 0 1 2 2v4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M19 6h3v6l-10 2v7'];
    return React.createElement('svg', {
      viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
      strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    }, paths.map((d) => React.createElement('path', { key: d, d })));
  }

  function managerRequestTab(request) {
    if (!request || typeof request !== 'object') return null;
    if ('plugin' in request) return 'plugins';
    if ('theme' in request) return 'themes';
    return null;
  }

  function ManagerHost({ React, session, components }) {
    const value = React.useContext(components.context);
    const ref = React.useRef(null);
    const wasOpen = React.useRef(false);
    const started = React.useRef(false);
    const [tab, setTab] = React.useState(() => managerRequestTab(session.request) || 'plugins');
    // Changing only the overview tab must not remount the native list/editor or refetch its data.
    const drawerNode = React.useMemo(() => React.createElement(components.Drawer), [components.Drawer]);
    const focusedTab = value.focusedItem ? (value.focusedItemType === 1 ? 'themes' : 'plugins') : null;
    const activeTab = focusedTab || tab;
    const labels = copy().manager;
    const selectTab = (next) => {
      setTab(next);
      if (value.focusedItem) value.setFocusedItem(undefined, undefined);
    };
    React.useEffect(() => { if (focusedTab) setTab(focusedTab); }, [focusedTab]);
    React.useLayoutEffect(() => {
      const content = ref.current?.querySelector('.MillenniumDesktopSidebar_Content');
      if (content) content.scrollTop = 0;
    }, [activeTab, value.focusedItem]);
    React.useLayoutEffect(() => {
      const host = ref.current;
      if (!host || host.ownerDocument === document) return;
      // The original drawer captures/hides the Store webview while it is over the main window.
      // Disable that instance's browser blocker before its passive effects run in the popout.
      const blocker = drawerBrowserBlocker(host.querySelector(SIDEBAR), components.Drawer);
      if (blocker) safe(() => {
        blocker.setBrowserVisible = async () => {};
        blocker.hook = async () => {};
        blocker.unhook = async () => {};
        blocker.setShouldBlockRequest = () => {};
      });
      const mark = () => markManagerSections(host);
      const observer = new MutationObserver(mark);
      observer.observe(host, { childList: true, subtree: true });
      mark();
      return () => observer.disconnect();
    }, []);
    React.useEffect(() => {
      const apply = () => {
        const request = session.request;
        const requestedTab = managerRequestTab(request);
        // The provider fetches each list independently; only wait for the requested one.
        if (requestedTab && value[requestedTab] == null) return;
        session.request = null;
        started.current = true;
        if (requestedTab) setTab(requestedTab);
        value.openMenu(request || undefined);
      };
      session.select = apply;
      if (!started.current || session.request) apply();
      if (value.isOpen) wasOpen.current = true;
      else if (wasOpen.current) closeSession(session);
      return () => { session.select = null; };
    }, [value]);
    const otherTab = activeTab === 'plugins' ? 'themes' : 'plugins';
    const empty = !focusedTab && value[activeTab]?.length === 0 && value[otherTab]?.length > 0;
    return React.createElement('div', {
      ref, className: 'pb-millennium-manager-content', 'data-pb-manager-tab': activeTab,
      'data-pb-manager-editor': focusedTab || undefined,
    },
    React.createElement('nav', { className: 'pb-manager-nav', 'aria-label': labels.title },
      React.createElement('div', { className: 'pb-manager-brand' }, labels.title),
      ['plugins', 'themes'].map((kind) => React.createElement('button', {
        key: kind, type: 'button', className: 'pb-manager-tab', 'aria-pressed': activeTab === kind,
        onClick: () => selectTab(kind),
      }, managerIcon(React, kind), React.createElement('span', null, labels[kind]))),
      React.createElement('div', { className: 'pb-manager-footer' },
        React.createElement('button', {
          type: 'button', className: 'pb-manager-footer-button pb-manager-footer-studio',
          onClick: () => window.__AURA_STUDIO__?.open?.(ref.current?.ownerDocument || document),
        }, managerIcon(React, 'studio'), 'Aura Studio'),
        React.createElement('button', {
          type: 'button', className: 'pb-manager-footer-button',
          onClick: () => openSettings(),
        }, labels.settings))),
    React.createElement('div', { className: 'pb-manager-pane' },
      !focusedTab && React.createElement('header', { className: 'pb-manager-page-header' },
        React.createElement('h1', null, labels[activeTab]),
        React.createElement('p', { className: 'pb-millennium-description' }, labels.descriptions[activeTab])),
      React.createElement('div', { className: 'pb-manager-body' },
        drawerNode,
        empty && React.createElement('div', { className: 'pb-manager-empty' }, labels[activeTab === 'plugins' ? 'emptyPlugins' : 'emptyThemes']))));
  }

  function openManager(request) {
    if (disposed) return false;
    const active = activeSession('manager');
    if (active) {
      if (request) { active.request = request; safe(() => active.select?.()); }
      raise(active.win);
      return true;
    }
    const components = managerComponents();
    if (!components) return false;
    return openPopup('manager', (React, session) => React.createElement(components.Provider, null,
      React.createElement(ManagerHost, { React, session, components })), request);
  }

  // The Steam root menu calls a private Millennium store, bypassing the public
  // openQuickAccess API. Intercept the injected menu item before Steam invokes it.
  function onManagerMenuClick(event) {
    if (disposed || (event.button != null && event.button !== 0)) return;
    const item = event.target?.closest?.('[role="menuitem"]');
    if (!item) return;
    let menu = null;
    for (let f = fiberOf(item); f; f = f.return) {
      const instance = safe(() => f.stateNode?.instance);
      if (!menu && typeof instance?.ForceHide === 'function') menu = instance;
      const props = f.memoizedProps;
      if (!props?.millenniumInjected || typeof props.onClick !== 'function') continue;
      if (props.disabled || !/\bopenQuickAccess\b/.test(safe(() => Function.prototype.toString.call(props.onClick)) || '')) return;
      if (!safe(() => openManager())) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      safe(() => menu?.ForceHide());
      return;
    }
  }

  function attachMenuDoc(doc) {
    if (!doc || menuDocs.has(doc)) return;
    doc.addEventListener('click', onManagerMenuClick, true);
    menuDocs.add(doc);
  }

  function detachMenuDoc(doc) {
    if (!doc || !menuDocs.delete(doc)) return;
    safe(() => doc.removeEventListener('click', onManagerMenuClick, true));
  }

  function watchMenuPopups() {
    attachMenuDoc(document); // in-client menu presentation
    const attachPopup = (popup) => safe(() => {
      const doc = popup.window?.document;
      const title = popup.title || popup.m_strTitle || doc?.title || '';
      if (title === 'Steam Root Menu' || doc?.title === 'Steam Root Menu') attachMenuDoc(doc);
    });
    for (const owner of owners()) {
      const mgr = safe(() => owner.g_PopupManager);
      if (!mgr) continue;
      if (!popupHooks.has(mgr)) {
        const created = safe(() => mgr.AddPopupCreatedCallback(attachPopup));
        const destroyed = safe(() => mgr.AddPopupDestroyedCallback((popup) => detachMenuDoc(safe(() => popup.window?.document))));
        if (created || destroyed) popupHooks.set(mgr, [created, destroyed]);
      }
      for (const popup of safe(() => Array.from(mgr.GetPopups())) || []) attachPopup(popup);
    }
    for (const doc of menuDocs) {
      if (doc === document) continue;
      const win = safe(() => doc.defaultView);
      if (!win || safe(() => win.closed)) detachMenuDoc(doc);
    }
  }

  // Private quick-access calls (e.g. theme/plugin edit buttons) may still open the
  // original drawer internally before transferDrawer runs. While popouts are
  // supported, keep that main-window drawer invisible and prevent it hiding the Store.
  function prepareManagerRedirect(components = managerComponents()) {
    const ready = !disposed && !redirectSuspended && !!components && !!react() &&
      (typeof api()?.showModal === 'function' || typeof popupManager(window)?.ShowLegacyPopupModal === 'function');
    if (ready) {
      const blocker = drawerBrowserBlocker(components.el, components.Drawer);
      if (blocker) {
        let nativeHide = false;
        patch(blocker, 'setShouldBlockRequest', (original) => function (block) {
          return original.call(this, block && !root.hasAttribute(REDIRECT_ATTR));
        });
        patch(blocker, 'setBrowserVisible', (original) => function (win, visible) {
          if (!visible) {
            if (root.hasAttribute(REDIRECT_ATTR)) return Promise.resolve();
            nativeHide = true;
          } else {
            if (root.hasAttribute(REDIRECT_ATTR) && !nativeHide) return Promise.resolve();
            nativeHide = false;
          }
          return original.call(this, win, visible);
        });
      }
    }
    root.toggleAttribute(REDIRECT_ATTR, ready);
  }

  function transferDrawer() {
    refreshFrame = 0;
    if (disposed) return;
    const components = managerComponents();
    if (!components?.value.isOpen) {
      transferred = false;
      redirectSuspended = false;
      prepareManagerRedirect(components);
      return;
    }
    if (transferred) return;
    const { value, el } = components;
    const name = value.focusedItem?.data?.name;
    const type = el.getAttribute('data-focused-item-type')?.toLowerCase();
    const request = name && (type === 'theme' || type === 'plugin') ? { [type]: name } : undefined;
    // Steam's original menu and per-item edit buttons call Millennium's private quick-access
    // store directly. Transfer those opens too, but leave the drawer alone on unsupported builds.
    if (safe(() => openManager(request))) {
      transferred = true;
      value.closeMenu();
    } else if (root.hasAttribute(REDIRECT_ATTR)) {
      // Do not hide a functional native drawer if popout creation has failed.
      redirectSuspended = true;
      root.removeAttribute(REDIRECT_ATTR);
      const blocker = drawerBrowserBlocker(el, components.Drawer);
      safe(() => blocker?.setShouldBlockRequest(true));
      safe(() => blocker?.setBrowserVisible(window, false)?.catch?.(() => {}));
    }
  }

  function scheduleTransfer() {
    if (!refreshFrame) refreshFrame = requestAnimationFrame(transferDrawer);
  }

  function watchDrawer() {
    const next = document.querySelector(SIDEBAR);
    if (next === sidebar && sidebar?.isConnected) return;
    sidebarObserver?.disconnect();
    sidebar = next;
    transferred = false;
    redirectSuspended = false;
    if (!sidebar?.parentElement) return;
    const parent = sidebar.parentElement;
    // Observe only the drawer and its native style element, not the Library's entire React tree.
    const watchStyles = () => {
      for (const style of parent.querySelectorAll(':scope > style')) {
        if (style.textContent.includes(SIDEBAR)) sidebarObserver.observe(style, { childList: true, subtree: true, characterData: true });
      }
    };
    sidebarObserver = new MutationObserver((records) => {
      if (records.some((r) => r.target === parent)) watchStyles();
      scheduleTransfer();
    });
    sidebarObserver.observe(parent, { childList: true });
    sidebarObserver.observe(sidebar, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-focused-item-type'] });
    watchStyles();
    scheduleTransfer();
  }

  // Preserve original methods/descriptors and only consume requests our popup can handle.
  function patch(obj, key, wrap) {
    if (!obj || typeof obj[key] !== 'function' || patches.some((p) => p.obj === obj && p.key === key && obj[key] === p.wrapper)) return;
    const original = obj[key];
    const descriptor = Object.getOwnPropertyDescriptor(obj, key);
    const wrapper = wrap(original);
    try { obj[key] = wrapper; } catch { return; }
    if (obj[key] === wrapper) patches.push({ obj, key, descriptor, wrapper });
  }

  function install() {
    if (disposed) return;
    for (const owner of owners()) {
      const mApi = safe(() => owner.MILLENNIUM_API);
      patch(mApi?.Navigation, 'Navigate', (original) => function (path, ...args) {
        if (isSettings(path) && safe(() => openSettings(path))) return;
        return original.call(this, path, ...args);
      });
      patch(mApi, 'openQuickAccess', (original) => function (request, ...args) {
        if (safe(() => openManager(request))) return;
        return original.call(this, request, ...args);
      });
      // A nested settings dialog normally targets core.mainWindow; prefer the active popup.
      patch(mApi, 'showModal', (original) => function (element, target, opts, ...args) {
        if (!opts?.bForcePopOut && owners().includes(target)) {
          const active = [...sessions.values()].find((s) => s.win !== window && safe(() => s.doc?.hasFocus()));
          const manager = active && popupManager(active.win);
          if (typeof manager?.ShowModal === 'function' && !manager.BOnlyPopups?.()) {
            return original.call(this, element, active.win, { ...opts, bNeverPopOut: true, bHideMainWindowForPopouts: false }, ...args);
          }
        }
        return original.call(this, element, target, opts, ...args);
      });
    }
    watchDrawer();
    prepareManagerRedirect();
    watchMenuPopups();
  }

  function onKey(event) {
    if (!event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || event.key !== '2') return;
    if (!safe(() => openManager())) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  window.addEventListener('keydown', onKey, true);
  window.addEventListener('millennium-quick-access-ready', install);
  // Cheap guard for delayed Millennium startup and replaced APIs/drawer after a client reload.
  const guard = setInterval(install, 2000);
  install();
  function destroy() {
    disposed = true;
    root.removeAttribute(REDIRECT_ATTR);
    clearInterval(guard);
    if (refreshFrame) cancelAnimationFrame(refreshFrame);
    sidebarObserver?.disconnect();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('millennium-quick-access-ready', install);
    window.removeEventListener('pagehide', destroy);
    for (const doc of menuDocs) detachMenuDoc(doc);
    for (const registrations of popupHooks.values()) {
      for (const registration of registrations) safe(() => registration?.Unregister?.());
    }
    popupHooks.clear();
    for (const session of [...sessions.values()]) closeSession(session);
    for (const { obj, key, descriptor, wrapper } of patches.reverse()) safe(() => {
      if (obj[key] !== wrapper) return;
      if (descriptor) Object.defineProperty(obj, key, descriptor);
      else delete obj[key];
    });
    delete window.__PB_MILLENNIUM_WINDOWS__;
  }
  window.addEventListener('pagehide', destroy, { once: true });
  window.__PB_MILLENNIUM_WINDOWS__ = { openSettings, openManager, destroy };
})();
