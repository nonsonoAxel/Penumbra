/* ==========================================================================
   AURA EXPRESSIVE — Friends List Enhancements (NEVKO-inspired card UX, single unified view)
   - Mirrors Friend Requests / Add Friend buttons beside the user profile pill
   - Makes entire user profile pill open Steam's status menu
   - Formats group headers cleanly ("In gioco · 5")
   - Injects Quick Chat & Join Game pill buttons + unread count badges on friend cards
   - Avatar click opens friend's Steam profile; double-click on row still opens chat
   - Never alters Steam's docking/window settings (works standalone AND docked in one window)
   ========================================================================== */
(() => {
  if (/^https?:$/.test(location.protocol) && location.hostname !== "steamloopback.host") return;

  // Clean up any previous instance on Millennium hot-reload
  try { window.__AURA_FRIENDS_CLEANUP__?.(); } catch {}

  const root = document.documentElement;
  if (
    root.classList.contains("MillenniumWindow_MainSteamWindow") ||
    root.classList.contains("MillenniumWindow_Settings") ||
    /(?:Root Menu|Supernav|Notifications Menu|Account Menu|notificationtoasts_|^Aura Studio$|^(?:SP|Steam) Overlay)/i.test(document.title || "") ||
    /ContextMenuPopupBody|DesktopToastContainer|GamepadUIPopupWindowBody|_68Ebf3RFJvI-|_1UJDmU3N-pkv7oTJ_Zf9nK|OverlayPopupBody/i.test(document.body?.className || "")
  ) {
    return;
  }

  const shared = (() => {
    try { return window.opener || null; } catch { return null; }
  })();

  const LIST_SEL = ".friendlistListContainer";
  const ROW_SEL = `${LIST_SEL} .friend`;
  const HOLE_ID = "aura-friends-header-actions";
  const ACTIONS_CLASS = "aura-friend-actions";

  function isMainSteamWindow() {
    return !!document.querySelector(".d6lC1DgobB8-");
  }

  function localize(token, fallback) {
    for (const win of [window, shared]) {
      try {
        const text = win?.LocalizationManager?.LocalizeString?.(token);
        if (text && !text.startsWith("#")) return text;
      } catch {}
    }
    return fallback;
  }

  const LANG = (() => {
    let raw = "";
    try {
      raw =
        window.LocalizationManager?.m_strLanguage ||
        shared?.LocalizationManager?.m_strLanguage ||
        new URLSearchParams(location.search).get("LANGUAGE") ||
        root.lang ||
        navigator.language ||
        "";
    } catch {}
    return /^it/i.test(String(raw)) ? "it" : "en";
  })();
  const I18N = Object.freeze({
    en: Object.freeze({ chat: "Send Message", join: "Join Game", search: "Search" }),
    it: Object.freeze({ chat: "Invia messaggio", join: "Unisciti alla partita", search: "Cerca" }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;

  const CHAT_TITLE = localize("#Friend_Menu_SendMessage", t("chat"));
  const JOIN_TITLE = localize("#Friend_Menu_JoinFriendGame", t("join"));
  const SEARCH_TEXT = localize("#FriendList_SearchPlaceholder", localize("#Search", t("search")));

  // Set CSS string variable for search pill placeholder
  root.style.setProperty("--aura-search-text", JSON.stringify(SEARCH_TEXT));

  // ---------- React fiber helpers (cached fiber key — avoids Object.keys() per row on scroll) ----------
  let cachedFiberKey = "";
  function dataOf(row) {
    try {
      if (!cachedFiberKey || !(cachedFiberKey in row)) {
        const found = Object.keys(row).find((k) => k.startsWith("__reactFiber"));
        if (!found) return null;
        cachedFiberKey = found;
      }
      for (let fiber = row[cachedFiberKey], depth = 0; fiber && depth < 9; fiber = fiber.return, depth++) {
        const props = fiber.memoizedProps;
        if (props?.friend?.persona && props.browserContext) {
          return { friend: props.friend, browserContext: props.browserContext };
        }
      }
    } catch {}
    return null;
  }

  function unreadCounts() {
    const counts = new Map();
    try {
      const chats = shared?.g_FriendsUIApp?.ChatStore?.FriendChatStore?.m_rgFriendChats || [];
      for (const chat of chats) {
        if (chat.unread_message_count > 0) {
          counts.set(chat.m_unAccountIDFriend, chat.unread_message_count);
        }
      }
    } catch {}
    return counts;
  }

  function isJoinable(friend) {
    try {
      const p = friend?.persona;
      if (!p || !(p.m_unGamePlayedAppID > 0)) return false;
      const lobby = p.m_game_lobby_id;
      return !!(p.has_joinable_game_flag || (lobby && lobby !== "0") || p.has_server_ip);
    } catch {
      return false;
    }
  }

  const DIGITS_RE = /^\d+$/;
  const validId = (v) => { const s = String(v ?? ""); return DIGITS_RE.test(s) ? s : ""; };

  function joinUrl(friend) {
    try {
      const p = friend.persona;
      const app = validId(p.m_unGamePlayedAppID);
      const sid = validId(friend.steamid64);
      const lobby = p.m_game_lobby_id && p.m_game_lobby_id !== "0" ? validId(p.m_game_lobby_id) : "";
      if (app && lobby && sid) return `steam://joinlobby/${app}/${lobby}/${sid}`;
      return null;
    } catch {
      return null;
    }
  }

  function openChat(row) {
    const data = dataOf(row);
    try {
      if (data?.friend?.OpenChatDialog) {
        data.friend.OpenChatDialog(data.browserContext);
        shared?.g_FriendsUIApp?.UIStore?.FocusChatTextEntryByAccountID?.(data.browserContext, data.friend.accountid);
        return;
      }
    } catch {}
    row.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true, view: window }));
  }

  function joinGame(row, x, y) {
    const data = dataOf(row);
    const url = data?.friend ? joinUrl(data.friend) : null;
    if (url) {
      location.href = url;
      return;
    }
    try {
      if (typeof data?.friend?.JoinGame === "function") {
        data.friend.JoinGame(data.browserContext);
        return;
      }
    } catch {}
    const target = row.querySelector(".labelHolder") || row;
    target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 2 }));
  }

  function openProfile(row) {
    const id = validId(dataOf(row)?.friend?.steamid64);
    if (id) location.href = `steam://url/SteamIDPage/${id}`;
  }

  // ---------- Top header: Mirror Friend Requests & Add Friend buttons next to user pill ----------
  const outsideHole = (sel) => `${sel}:not(#${HOLE_ID} *)`;
  const HEADER_BUTTONS = [
    { key: "req", find: () => document.querySelector(outsideHole(".friendRequestButton")) },
    {
      key: "add",
      find: () => {
        const el = document.querySelector(outsideHole(".addFriendButton"));
        return el?.closest("a") || el;
      },
    },
  ];

  const mirrorMap = new Map();
  let holeEl = null;
  let preparedAnchor = null;
  let anchorHandler = null;

  function syncClone(entry) {
    const { original, clone } = entry;
    if (!original || !clone) return;
    const fresh = original.cloneNode(true);
    clone.className = fresh.className;
    const title = original.getAttribute("title") || original.querySelector("[title]")?.getAttribute("title") || "";
    if (title) clone.setAttribute("title", title);
    clone.replaceChildren(...fresh.childNodes);
  }

  function updateHeaderControls() {
    const anchor = document.querySelector(".currentUserContainer .AvatarAndUser");
    const titleArea = anchor?.closest(".titleBarContainer")?.querySelector(".title-area") || document.querySelector(".friendsui-container .title-area");
    if (!anchor || !titleArea) return;

    // Clicking anywhere on user pill opens status menu (deduped across hot-reloads)
    if (anchor !== preparedAnchor) {
      if (preparedAnchor && anchorHandler) {
        preparedAnchor.removeEventListener("click", anchorHandler);
      }
      preparedAnchor = anchor;
      anchorHandler = (event) => {
        if (event.target instanceof Element && event.target.closest(".ContextMenuButton")) return;
        const arrow = anchor.querySelector(".ContextMenuButton");
        if (!arrow) return;
        arrow.click();
      };
      anchor.addEventListener("click", anchorHandler);
    }

    const offline = !!document.querySelector(".friendsListContainer ._4HFTHtG6xpI-.OfflineMessage, .friendListHeaderContainer .OfflineMessage");
    if (offline) {
      if (holeEl) holeEl.style.display = "none";
      return;
    }

    const clones = [];
    for (const def of HEADER_BUTTONS) {
      const orig = def.find();
      let entry = mirrorMap.get(def.key);
      if (!orig || holeEl?.contains(orig)) {
        entry?.clone?.remove();
        continue;
      }
      if (!entry) {
        const clone = document.createElement("button");
        clone.type = "button";
        clone.dataset.auraClone = def.key;
        clone.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          def.find()?.click();
        });
        const observer = new MutationObserver(() => syncClone(entry));
        entry = { original: null, clone, observer };
        mirrorMap.set(def.key, entry);
      }
      if (entry.original !== orig) {
        entry.original = orig;
        entry.observer.disconnect();
        entry.observer.observe(orig, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "title"] });
        syncClone(entry);
      }
      clones.push(entry.clone);
    }

    if (!clones.length) return;

    if (!holeEl || !holeEl.isConnected) {
      if (getComputedStyle(titleArea).position === "static") titleArea.style.position = "relative";
      holeEl = document.createElement("div");
      holeEl.id = HOLE_ID;
      titleArea.append(holeEl);
    }
    holeEl.style.removeProperty("display");

    const current = [...holeEl.children];
    if (current.length !== clones.length || clones.some((c, i) => current[i] !== c)) {
      holeEl.replaceChildren(...clones);
    }

    // Position right beside the user pill, vertically centered
    const aRect = anchor.getBoundingClientRect();
    const tRect = titleArea.getBoundingClientRect();
    if (aRect.width > 0 && tRect.width > 0) {
      const left = `${Math.round(aRect.right - tRect.left + 8)}px`;
      const top = `${Math.round(aRect.top - tRect.top + (aRect.height - 32) / 2)}px`;
      if (holeEl.style.left !== left) holeEl.style.left = left;
      if (holeEl.style.top !== top) holeEl.style.top = top;
    }
  }

  // ---------- Friend rows: group counts + quick action buttons ----------
  function setAttr(el, name, val) {
    if (val === null || val === undefined || val === "") {
      if (el.hasAttribute(name)) el.removeAttribute(name);
    } else if (el.getAttribute(name) !== String(val)) {
      el.setAttribute(name, String(val));
    }
  }

  function makeActionBtn(cls, title) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `aura-friend-btn ${cls}`;
    btn.title = title;
    return btn;
  }

  function ensureRowActions(row) {
    let box = row._auraActionsBox;
    if (!box || box.parentElement !== row) {
      box = row.querySelector(`:scope > .${ACTIONS_CLASS}`);
      if (!box) {
        box = document.createElement("div");
        box.className = ACTIONS_CLASS;
        const joinBtn = makeActionBtn("aura-friend-join", JOIN_TITLE);
        joinBtn.hidden = true;
        const chatBtn = makeActionBtn("aura-friend-chat", CHAT_TITLE);
        box.append(joinBtn, chatBtn);
        row.append(box);
      }
      row._auraActionsBox = box;
    }
    return box;
  }

  function updateFriendRow(row, unread) {
    if (!row || !row.isConnected || row.closest(".friendInviteContainer")) return;
    const box = ensureRowActions(row);
    const data = dataOf(row);
    const friend = data?.friend;

    const joinBtn = box.firstElementChild;
    const chatBtn = box.lastElementChild;
    const count = friend ? (unread.get(friend.accountid) || 0) : 0;
    setAttr(chatBtn, "data-aura-unread", count > 0 ? (count > 99 ? "99+" : count) : null);

    const canJoin = isJoinable(friend);
    if (joinBtn.hidden === canJoin) joinBtn.hidden = !canJoin;
  }

  function refreshCounts(list) {
    for (const count of list.querySelectorAll(".groupName > .groupCount")) {
      const digits = count.textContent.replace(/\D/g, "");
      setAttr(count, "data-aura-count", digits || null);
    }
  }

  function refreshList(onlyRows = null, updateCounts = true) {
    if (isMainSteamWindow()) return;

    const list = document.querySelector(LIST_SEL);
    if (!list) return;

    if (updateCounts) refreshCounts(list);

    const unread = unreadCounts();
    const rows = onlyRows ? onlyRows : list.querySelectorAll(".friend");
    for (const row of rows) updateFriendRow(row, unread);
  }

  // ---------- Event handlers ----------
  function onClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    // Quick action buttons
    const btn = target.closest(".aura-friend-btn");
    if (btn) {
      const row = btn.closest(".friend");
      if (!row) return;
      event.preventDefault();
      event.stopPropagation();
      if (btn.classList.contains("aura-friend-join")) {
        joinGame(row, event.clientX, event.clientY);
      } else {
        openChat(row);
      }
      return;
    }

    // Avatar click -> Steam profile (only inside friend list rows)
    const avatar = target.closest(`${ROW_SEL} .avatarHolder`);
    if (avatar) {
      const row = avatar.closest(".friend");
      if (row && !row.closest(".friendInviteContainer")) {
        event.preventDefault();
        event.stopPropagation();
        openProfile(row);
      }
      return;
    }

    // Clicking anywhere on the full-width search bar activates Steam's search icon if input isn't mounted yet
    const searchPill = target.closest(".socialTabContainer .TabSearchButton");
    if (searchPill && !target.closest("input, .friendSearchClear, .searchIconButton")) {
      searchPill.querySelector(".searchIconButton")?.click();
      searchPill.querySelector("input.friendSearchInput")?.focus();
    }
  }

  function swallowOnActions(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(`.${ACTIONS_CLASS}`)) {
      event.stopPropagation();
    }
  }

  // ---------- Init & Observers (incremental row updates; never triggers full scans on presence blips) ----------
  let listTimer = null;
  let headerRaf = null;
  let bodyObserver = null;
  let intervalId = null;
  const dirtyRows = new Set();
  let dirtyFullList = false;
  let dirtyCounts = false;

  function scheduleList(delay = 80, full = false) {
    if (full) dirtyFullList = true;
    if (listTimer !== null) return;
    listTimer = setTimeout(() => {
      listTimer = null;
      requestAnimationFrame(() => {
        if (dirtyFullList) {
          dirtyFullList = false;
          dirtyCounts = false;
          dirtyRows.clear();
          refreshList();
        } else if (dirtyRows.size || dirtyCounts) {
          const batch = [...dirtyRows];
          const counts = dirtyCounts;
          dirtyRows.clear();
          dirtyCounts = false;
          refreshList(batch, counts);
        }
      });
    }, delay);
  }

  function scheduleHeader() {
    if (headerRaf !== null) return;
    headerRaf = requestAnimationFrame(() => {
      headerRaf = null;
      updateHeaderControls();
    });
  }

  let probeObserver = null;
  let probeTimer = null;
  let activated = false;

  function isOverlayBody() {
    return Boolean(
      document.body?.classList?.contains("_68Ebf3RFJvI-") ||
      document.body?.classList?.contains("OverlayPopupBody") ||
      /^(?:SP|Steam) Overlay/i.test(document.title || "")
    );
  }

  function isFriendsOrChatDom() {
    return Boolean(document.querySelector(".friendsui-container, .chatWindow"));
  }

  function activate() {
    if (activated) return;
    if (isOverlayBody()) {
      probeObserver?.disconnect();
      probeObserver = null;
      if (probeTimer !== null) {
        clearTimeout(probeTimer);
        probeTimer = null;
      }
      return;
    }
    activated = true;
    probeObserver?.disconnect();
    probeObserver = null;
    if (probeTimer !== null) {
      clearTimeout(probeTimer);
      probeTimer = null;
    }

    root.classList.add("aura-friends-js");
    document.addEventListener("click", onClick, true);
    for (const type of ["mousedown", "pointerdown", "dragstart"]) {
      document.addEventListener(type, swallowOnActions, true);
    }

    bodyObserver = new MutationObserver((records) => {
      let needHeader = false;
      let needList = false;
      for (const r of records) {
        const t = r.target;
        if (holeEl?.contains(t)) continue;
        if (!(t instanceof Element)) continue;
        if (t.closest(".multiChatDialog, .chatWindow")) continue;
        if (t.closest(".friendListHeaderContainer, .socialTabContainer")) {
          needHeader = true;
          continue;
        }
        const directRow = t.closest(".friend");
        if (directRow) {
          dirtyRows.add(directRow);
          needList = true;
          continue;
        }
        if (t.closest(".groupName")) {
          dirtyCounts = true;
          needList = true;
          continue;
        }
        if (r.addedNodes.length && t.closest(LIST_SEL)) {
          dirtyCounts = true;
          for (const node of r.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (node.classList.contains("friend")) {
              dirtyRows.add(node);
            } else {
              for (const childRow of node.querySelectorAll(".friend")) dirtyRows.add(childRow);
            }
          }
          needList = true;
        } else if (r.addedNodes.length) {
          for (const node of r.addedNodes) {
            if (node instanceof Element && (node.matches(LIST_SEL) || node.querySelector(LIST_SEL))) {
              dirtyFullList = true;
              needList = true;
              break;
            }
          }
        }
      }
      if (needHeader) scheduleHeader();
      if (needList) scheduleList(90);
    });
    bodyObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("resize", scheduleHeader, { passive: true });
    intervalId = setInterval(() => {
      if (!document.hidden && document.querySelector(".friendsui-container")) refreshList();
    }, 6000);
    scheduleHeader();
    scheduleList(0, true);
  }

  function start() {
    if (isMainSteamWindow() || !document.body) return;
    if (
      document.body.classList.contains("ContextMenuPopupBody") ||
      document.body.classList.contains("DesktopToastContainer") ||
      document.body.classList.contains("GamepadUIPopupWindowBody") ||
      isOverlayBody() ||
      /^Aura Studio$/i.test(document.title || "")
    ) {
      return;
    }

    if (root.classList.contains("MillenniumWindow_FriendsList") || isFriendsOrChatDom()) {
      activate();
      return;
    }

    // Wait briefly in case Steam hydrates detached Chat React roots asynchronously;
    // disconnect permanently after 12s so non-Friends windows incur zero overhead.
    probeObserver = new MutationObserver(() => {
      if (isOverlayBody()) {
        probeObserver?.disconnect();
        probeObserver = null;
        if (probeTimer !== null) {
          clearTimeout(probeTimer);
          probeTimer = null;
        }
        return;
      }
      if (isFriendsOrChatDom()) activate();
    });
    probeObserver.observe(document.body, { childList: true, subtree: true });
    probeTimer = setTimeout(() => {
      probeObserver?.disconnect();
      probeObserver = null;
      probeTimer = null;
    }, 12000);
  }

  window.__AURA_FRIENDS_CLEANUP__ = () => {
    if (probeTimer !== null) clearTimeout(probeTimer);
    probeObserver?.disconnect();
    probeObserver = null;
    if (listTimer !== null) clearTimeout(listTimer);
    if (headerRaf !== null) cancelAnimationFrame(headerRaf);
    if (intervalId !== null) clearInterval(intervalId);
    bodyObserver?.disconnect();
    for (const entry of mirrorMap.values()) entry.observer?.disconnect();
    mirrorMap.clear();
    if (preparedAnchor && anchorHandler) {
      preparedAnchor.removeEventListener("click", anchorHandler);
    }
    preparedAnchor = null;
    anchorHandler = null;
    holeEl?.remove();
    holeEl = null;
    root.classList.remove("aura-friends-js");
    document.removeEventListener("click", onClick, true);
    for (const type of ["mousedown", "pointerdown", "dragstart"]) {
      document.removeEventListener(type, swallowOnActions, true);
    }
    window.removeEventListener("resize", scheduleHeader);
  };

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
