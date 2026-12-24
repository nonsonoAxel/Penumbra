/* ==========================================================================
   [Aura Expressive v2] Steam Profile — 1:1 Mockup Bento Engine (aura-profile.js)
   Loaded ONLY on steamcommunity.com/(id|profiles)/<user>/.
   Each enhancement runs in an isolated, idempotent try/catch block so private
   profiles, missing showcases, or missing sections degrade cleanly.
   ========================================================================== */
(() => {
  if (!/^\/(id|profiles)\/[^/]+\/?$/.test(location.pathname)) return;
  if (/^\/+(?:login|openid|tradeoffer)(?:\/|$)/i.test(location.pathname)) return;
  const LANG = (() => {
    let raw = "";
    try {
      raw = document.documentElement?.lang || navigator.language || "";
    } catch {}
    return /^it/i.test(String(raw)) ? "it" : "en";
  })();
  const I18N = Object.freeze({
    en: Object.freeze({ more: "More", badges: "Badges", groups: "Groups", completion: "Completion" }),
    it: Object.freeze({ more: "Altro", badges: "Medaglie", groups: "Gruppi", completion: "Completamento" }),
  });
  const t = (k) => I18N[LANG][k] ?? I18N.en[k] ?? k;
  function safeImgUrl(u) {
    if (typeof u !== "string" || !u) return "";
    try {
      const p = new URL(u);
      if (p.protocol === "https:" || (p.protocol === "http:" && p.hostname === "steamloopback.host")) return p.href;
    } catch {}
    return "";
  }

  const NAV_ICONS = {
    games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/></svg>',
    badges: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/></svg>',
    screenshots: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L6 19"/></svg>',
    recommended: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>',
    friends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    groups: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-2.8 2.7-5 6-5s6 2.2 6 5"/><path d="M15.5 14.3c2.2.4 4.5 2 4.5 4.7"/></svg>',
    inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M12 12v4"/></svg>',
    videos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2.5"/><path d="m17 10 5-3v10l-5-3z"/></svg>',
    workshop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.1-2.1 2.3-2.3Z"/></svg>',
    guides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    images: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/></svg>',
    default: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  };

  // Primary 7 pills shown directly in the horizontal bar (matches mockup edge-to-edge)
  const NAV_PRIMARY = ["games", "badges", "screenshots", "recommended", "friends", "groups", "inventory"];
  const NAV_PRIORITY = [...NAV_PRIMARY, "images", "workshop", "guides", "videos"];

  function classifyLink(href) {
    try {
      const url = new URL(href, location.origin);
      const seg = (url.pathname.split("/")[3] || "").toLowerCase();
      if (seg === "myworkshopfiles") {
        return url.searchParams.get("section") === "guides" ? "guides" : "workshop";
      }
      if (seg === "reviews" || seg === "recommended") return "recommended";
      if (seg === "gamecards" || seg === "badges") return "badges";
      if (Object.prototype.hasOwnProperty.call(NAV_ICONS, seg)) return seg;
    } catch {}
    return "default";
  }

  function cleanText(el) {
    return el ? el.textContent.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() : "";
  }

  function buildNavLink(item, isMenu) {
    const link = document.createElement("a");
    link.className = isMenu ? "aura-profile-nav-menu-item" : "aura-profile-nav-item";
    if (isMenu) link.setAttribute("role", "menuitem");
    link.href = item.href;
    link.dataset.auraNavKey = item.key;

    const iconWrap = document.createElement("span");
    iconWrap.className = "aura-profile-nav-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.innerHTML = NAV_ICONS[item.key] || NAV_ICONS.default;

    const textSpan = document.createElement("span");
    textSpan.className = "aura-profile-nav-label";
    textSpan.textContent = item.label;

    link.append(iconWrap, textSpan);

    if (item.count) {
      const countSpan = document.createElement("span");
      countSpan.className = "aura-profile-nav-count";
      countSpan.textContent = item.count;
      link.appendChild(countSpan);
    }
    return link;
  }

  // 1. Status pill (● Online / ● In gioco / ● Offline) next to the name: on the avatar it covered Steam's frames
  function mountAvatarStatus() {
    const avatar = document.querySelector('.profile_header [class~="playerAvatar"].profile_header_size');
    const statusBox = document.querySelector(".profile_rightcol .profile_in_game");
    const nameRow = document.querySelector(".profile_header_centered_persona .persona_name");
    if (!avatar || !statusBox || !nameRow || nameRow.querySelector(".aura-avatar-status")) return;

    const headerText = cleanText(statusBox.querySelector(".profile_in_game_header"));
    if (!headerText) return;

    let state = "offline";
    if (avatar.classList.contains("in-game") || statusBox.classList.contains("in-game")) {
      state = "in-game";
    } else if (avatar.classList.contains("online") || statusBox.classList.contains("online")) {
      state = "online";
    }

    const badge = document.createElement("span");
    badge.className = `aura-avatar-status is-${state}`;
    badge.setAttribute("aria-label", headerText);

    const dot = document.createElement("span");
    dot.className = "aura-avatar-status-dot";
    const label = document.createElement("span");
    label.className = "aura-avatar-status-text";
    label.textContent = headerText;

    badge.append(dot, label);
    const history = nameRow.querySelector(":scope > .namehistory_link");
    if (history) history.insertAdjacentElement("afterend", badge);
    else nameRow.appendChild(badge);
  }

  // 2. Horizontal frosted pill nav bar: 7 core items + clean "···" overflow dropdown (zero clipping!)
  function mountProfileNav() {
    if (document.querySelector(".aura-profile-nav")) return true;
    const headerBg = document.querySelector(".profile_header_bg");
    const rightCol = document.querySelector(".profile_rightcol");
    if (!headerBg || !rightCol) return false;

    const anchors = Array.from(
      rightCol.querySelectorAll(
        ".profile_item_links .profile_count_link a, .profile_badges .profile_count_link a, .profile_friend_links .profile_count_link a, .profile_group_links .profile_count_link a"
      )
    );
    if (!anchors.length) return false;

    const seen = new Set();
    const items = [];
    for (const a of anchors) {
      const href = a.getAttribute("href");
      if (!href || seen.has(href)) continue;
      const label = cleanText(a.querySelector(".count_link_label"));
      if (!label) continue;
      seen.add(href);
      const count = cleanText(a.querySelector(".profile_count_link_total"));
      const key = classifyLink(a.href);
      const prio = NAV_PRIORITY.indexOf(key);
      items.push({
        href,
        label,
        count,
        key,
        prio: prio === -1 ? 99 : prio,
        idx: items.length,
      });
    }
    if (!items.length) return false;

    items.sort((a, b) => a.prio - b.prio || a.idx - b.idx);

    const primaryItems = [];
    const extraItems = [];
    for (const item of items) {
      if (primaryItems.length < 7 && (NAV_PRIMARY.includes(item.key) || items.length <= 7)) {
        primaryItems.push(item);
      } else {
        extraItems.push(item);
      }
    }

    const nav = document.createElement("nav");
    nav.className = "aura-profile-nav";
    nav.setAttribute("aria-label", "Profile navigation");

    for (const item of primaryItems) {
      nav.appendChild(buildNavLink(item, false));
    }

    if (extraItems.length) {
      const moreWrap = document.createElement("div");
      moreWrap.className = "aura-profile-nav-more-wrap";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "aura-profile-nav-more";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-haspopup", "menu");
      btn.title = t("more");
      btn.innerHTML = NAV_ICONS.more;

      const menu = document.createElement("div");
      menu.className = "aura-profile-nav-menu";
      menu.setAttribute("role", "menu");
      menu.hidden = true;

      for (const item of extraItems) {
        menu.appendChild(buildNavLink(item, true));
      }

      const closeMenu = () => {
        if (menu.hidden) return;
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        moreWrap.classList.remove("is-open");
      };

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nextOpen = menu.hidden;
        menu.hidden = !nextOpen;
        btn.setAttribute("aria-expanded", String(nextOpen));
        moreWrap.classList.toggle("is-open", nextOpen);
      });

      document.addEventListener("click", (e) => {
        if (!moreWrap.contains(e.target)) closeMenu();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !menu.hidden) {
          closeMenu();
          btn.focus();
        }
      });

      moreWrap.append(btn, menu);
      nav.appendChild(moreWrap);
    }

    headerBg.insertAdjacentElement("afterend", nav);
    return true;
  }

  // 2b. VAC / game ban -> hero, right of "Livello N"; private notice -> slim strip above the 2-column grid
  function mountBanStrip() {
    if (document.querySelector(".aura-ban-strip, .aura-ban-hero")) return;
    const profileContent = document.querySelector(".profile_content");

    const bans = Array.from(document.querySelectorAll(".profile_rightcol .profile_ban_status"));
    const privs = Array.from(document.querySelectorAll(".profile_rightcol .profile_private_info"));
    if (!bans.length && !privs.length) return;

    const wrapsToCheck = new Set();
    const track = (node) => {
      const wrap = node.closest(".responsive_status_info");
      if (wrap) wrapsToCheck.add(wrap);
    };

    const heroSummary = document.querySelector(".profile_header .profile_header_summary.desktop, .profile_header .profile_header_summary:not(.mobile)");
    const stripNodes = [...privs];
    if (bans.length && heroSummary) {
      bans.forEach((ban, idx) => {
        track(ban);
        if (idx) { ban.hidden = true; return; }
        const walker = document.createTreeWalker(ban, NodeFilter.SHOW_TEXT);
        const pipes = [];
        while (walker.nextNode()) {
          if (/^[\s ]*\|[\s ]*$/.test(walker.currentNode.nodeValue)) pipes.push(walker.currentNode);
        }
        pipes.forEach((t) => t.remove());
        // Links become icon-only (CSS): keep their text as tooltip + accessible name
        for (const a of ban.querySelectorAll("a")) {
          const txt = cleanText(a);
          if (!txt) continue;
          if (!a.title) a.title = txt;
          a.setAttribute("aria-label", txt);
        }
        ban.classList.add("aura-ban-hero");
        heroSummary.appendChild(ban);
      });
    } else {
      stripNodes.unshift(...bans);
    }

    if (stripNodes.length && profileContent) {
      const strip = document.createElement("div");
      strip.className = "aura-ban-strip";
      stripNodes.forEach((node, idx) => {
        track(node);
        if (idx === 0) strip.appendChild(node);
        else node.hidden = true;
      });
      profileContent['before'](strip);
    }

    for (const wrap of wrapsToCheck) {
      if (!wrap.querySelector(".profile_in_game.in-game, .profile_ban_status:not([hidden]), .profile_private_info:not([hidden])")) {
        wrap.hidden = true;
      }
    }
  }

  // 3. Move Recent Activity (header + games + bottom "Visualizza" quicklinks) into right-column card
  function mountRecentCard() {
    const rightCol = document.querySelector(".profile_rightcol");
    const leftCol = document.querySelector(".profile_leftcol");
    if (!rightCol || !leftCol || rightCol.querySelector(".aura-card-recent")) return;

    const recentGames = leftCol.querySelector(".recent_games");
    if (!recentGames || !recentGames.querySelector(".recent_game")) return;

    const card = document.createElement("section");
    card.className = "aura-card aura-card-recent";

    const header = leftCol.querySelector(".profile_recentgame_header");
    if (header) card.appendChild(header);
    card.appendChild(recentGames);

    // Icon-only screenshot/review buttons: keep the label as tooltip + accessible name
    for (const a of recentGames.querySelectorAll(".published_file_count_ctn a")) {
      const txt = cleanText(a);
      if (!txt) continue;
      if (!a.title) a.title = txt;
      a.setAttribute("aria-label", txt);
    }

    // Grab the bottom quicklinks bar ("Visualizza: Prodotti avviati di recente | Lista dei desideri | Recensioni")
    const bottomQuicklinks = leftCol.querySelector(".recentgame_quicklinks:not(.recentgame_recentplaytime)");
    if (bottomQuicklinks) {
      const oldParent = bottomQuicklinks.parentElement;
      const anchorLinks = Array.from(bottomQuicklinks.querySelectorAll("a"));
      if (anchorLinks.length) {
        // Keep ONLY the actual <a> pills (strips "Visualizza" text and Steam's "|" separator spans/text)
        bottomQuicklinks.replaceChildren(...anchorLinks);
        bottomQuicklinks.classList.add("aura-recent-footer-links");
        card.appendChild(bottomQuicklinks);
      }
      if (oldParent && oldParent !== leftCol && !oldParent.textContent.trim() && !oldParent.querySelector("a, img, video, iframe")) {
        oldParent.remove();
      }
    }

    // Remove any now-empty wrapper div left behind inside leftCol where .recent_games lived
    for (const child of Array.from(leftCol.children)) {
      if (
        child.tagName === "DIV" &&
        !child.classList.contains("profile_customization_area") &&
        !child.classList.contains("profile_comment_area") &&
        !child.textContent.trim() &&
        !child.querySelector("img, video, iframe, a, textarea, form")
      ) {
        child.remove();
      }
    }

    // Insert at top of right column (or right after an active in-game status box)
    const statusBox = rightCol.querySelector(".profile_in_game.in-game");
    const statusWrap = statusBox?.closest(".responsive_status_info") || statusBox;
    if (statusWrap && statusWrap.parentElement === rightCol) {
      statusWrap.insertAdjacentElement("afterend", card);
    } else {
      rightCol.prepend(card);
    }
  }

  // 4. Unified "Medaglie & Gruppo" card (descendant query catches .profile_badges inside .responsive_count_link_area!)
  function mountBadgesGroupCard() {
    const rightCol = document.querySelector(".profile_rightcol");
    if (!rightCol || rightCol.querySelector(".aura-card-badges-groups")) return;

    const badges = rightCol.querySelector(".profile_badges");
    const groups = rightCol.querySelector(".profile_group_links");
    if (!badges && !groups) return;

    const card = document.createElement("section");
    card.className = "aura-card aura-card-badges-groups";
    if (badges && groups) card.dataset.auraBoth = "1";

    const badgeLabel = cleanText(badges?.querySelector(".count_link_label"));
    const groupLabel = cleanText(groups?.querySelector(".count_link_label"));
    const titleText = badges && groups
      ? `${badgeLabel || t("badges")} & ${groupLabel || t("groups")}`
      : badgeLabel || groupLabel;
    if (titleText) {
      const title = document.createElement("div");
      title.className = "aura-card-title";
      title.textContent = titleText;
      card.appendChild(title);
    }

    // Add crisp small sub-label "Medaglie" above the 4 badge icons (since original link moves to bottom button)
    if (badges && badgeLabel) {
      const sub = document.createElement("div");
      sub.className = "aura-card-sublabel";
      sub.textContent = badgeLabel;
      badges.prepend(sub);
    }

    // Place right after Attività recente (or VAC ban if present), before Amici
    const friendsCard = rightCol.querySelector(":scope > .aura-card-friends, :scope > .profile_friend_links");
    if (friendsCard) {
      friendsCard.insertAdjacentElement("beforebegin", card);
    } else {
      rightCol.appendChild(card);
    }

    if (badges) card.appendChild(badges);
    if (groups) card.appendChild(groups);
  }

  // 5. Dedicated "Amici" card wrapping .profile_friend_links
  function mountFriendsCard() {
    const rightCol = document.querySelector(".profile_rightcol");
    if (!rightCol || rightCol.querySelector(".aura-card-friends")) return;

    const friends = rightCol.querySelector(".profile_friend_links");
    if (!friends) return;

    const card = document.createElement("section");
    card.className = "aura-card aura-card-friends";

    const label = cleanText(friends.querySelector(".count_link_label"));
    const count = cleanText(friends.querySelector(".profile_count_link_total"));
    if (label) {
      const title = document.createElement("div");
      title.className = "aura-card-title";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = label;
      title.appendChild(nameSpan);
      if (count) {
        const countSpan = document.createElement("span");
        countSpan.className = "aura-card-title-count";
        countSpan.textContent = `· ${count}`;
        title.appendChild(countSpan);
      }
      card.appendChild(title);
    }

    // Move right after badges-groups card (or end of rightCol)
    const badgesCard = rightCol.querySelector(":scope > .aura-card-badges-groups");
    if (badgesCard) {
      badgesCard.insertAdjacentElement("afterend", card);
    } else {
      rightCol.appendChild(card);
    }
    card.appendChild(friends);
  }

  // 6a. Replay: Steam's inner layout is unknown/hashed, so center the hero stat visually (translate only, no reflow)
  //     in the free area left of the cover images, vertically centered on the card and below the title.
  function centerReplayHero(card) {
    const hero = card.querySelector(".aura-replay-hero-stat");
    if (!hero) return;
    hero.style.translate = "";
    const c = card.getBoundingClientRect();
    // Measure the glyphs, not the (possibly full-width) block boxes
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      if (!walker.currentNode.nodeValue.trim()) continue;
      range.selectNodeContents(walker.currentNode);
      const q = range.getBoundingClientRect();
      if (!q.width) continue;
      l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
    }
    if (!c.width || !(r > l)) return;
    const h = { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t };
    const lefts = Array.from(card.querySelectorAll("img"))
      .filter((img) => !hero.contains(img))
      .map((img) => img.getBoundingClientRect())
      .filter((r) => r.width > 20 && r.height > r.width && r.width < c.width * 0.5 && r.left >= h.right - 8)
      .map((r) => r.left);
    if (!lefts.length) return;
    const rightEdge = Math.min(...lefts);
    const head = card.querySelector(":scope > .profile_customization_header");
    const minTop = (head ? head.getBoundingClientRect().bottom : c.top) + 8;
    const dx = (c.left + rightEdge) / 2 - (h.left + h.width / 2);
    let dx2 = Math.max(dx, c.left + 16 - h.left);
    dx2 = Math.min(dx2, rightEdge - 16 - h.right);
    let dy = (c.top + c.bottom) / 2 - (h.top + h.height / 2);
    if (h.top + dy < minTop) dy = minTop - h.top;
    dy = Math.min(dy, c.bottom - 8 - h.bottom);
    if (Math.abs(dx2) > c.width / 3 || Math.abs(dy) > c.height / 2) return;
    hero.style.translate = `${Math.round(dx2)}px ${Math.round(dy)}px`;
  }

  function watchReplayHero(card) {
    const run = () => requestAnimationFrame(() => centerReplayHero(card));
    run();
    window.addEventListener("load", run, { once: true });
    document.fonts?.ready.then(run);
    card.querySelectorAll("img").forEach((img) => { if (!img.complete) img.addEventListener("load", run, { once: true }); });
    if ("ResizeObserver" in window) new ResizeObserver(run).observe(card);
  }

  // 6. Enhance Showcases: Portrait 600x900 cover on Favorite Game (with safe fallback) + Replay full-bleed tag
  function enhanceShowcases() {
    const customizations = document.querySelectorAll(".profile_leftcol .profile_customization");
    for (const card of customizations) {
      // Steam hover link <a.profile_customization_editlink> (icon + text): move the WHOLE link onto the card
      const editEl = card.querySelector(".profile_customization_editlink") ||
        card.querySelector('a[href*="/edit/showcases"]:not(.customization_edit_instructions *)') ||
        card.querySelector(".profile_customization_edit_icon")?.closest("a");
      if (editEl) {
        editEl.classList.add("aura-showcase-edit");
        if (!editEl.title) editEl.title = cleanText(editEl);
        if (editEl.parentElement !== card) card.appendChild(editEl);
      }

      // Tag Steam Replay / Year in Review showcase for clean full-bleed framing & center its hero stat column
      if (card.querySelector('a[href*="/replay"], a[href*="/yearinreview"], .yearinreview_showcase, .replay_showcase')) {
        card.dataset.auraShowcase = "replay";
        // Safely locate the left hero stat block (e.g. "116 / Titoli giocati") without relying on hashed Steam classes
        if (!card.querySelector(".aura-replay-hero-stat")) {
          const candidates = card.querySelectorAll("a[href*='/replay'] div, a[href*='/yearinreview'] div, .showcase_content_bg div");
          for (const el of candidates) {
            if (el.children.length === 2 && !el.querySelector("img")) {
              const firstTxt = cleanText(el.children[0]);
              const secondTxt = cleanText(el.children[1]);
              if (/^\d[\d.,]*$/.test(firstTxt) && secondTxt.length > 2 && secondTxt.length < 36) {
                const style = getComputedStyle(el.children[0]);
                if (parseFloat(style.fontSize) >= 28) {
                  el.classList.add("aura-replay-hero-stat");
                  watchReplayHero(card);
                  break;
                }
              }
            }
          }
        }
      }

      // Upgrade Favorite Game showcase to mockup 2-column vertical portrait cover (only when 600x900 loads!)
      const fav = card.querySelector(".favoritegame_showcase");
      if (fav && !fav.dataset.auraFavChecked) {
        fav.dataset.auraFavChecked = "1";
        card.dataset.auraShowcase = "favorite";
        // Mockup has no achievement "rosette": hide stray icons in the stats block (keeps achievement thumbs)
        for (const icon of fav.querySelectorAll(".game_info_stats img, .game_info_stats svg")) {
          if (!icon.closest(".game_info_achievement, .game_info_badge_icon, .published_file_count_ctn, .game_info_stats_publishedfilecounts")) {
            icon.classList.add("aura-hide");
          }
        }
        const appLink = fav.querySelector('a[href*="/app/"]');
        const match = appLink?.getAttribute("href")?.match(/\/app\/(\d+)/);
        if (match) {
          const appId = match[1];
          const candidates = [
            `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900.jpg`,
            `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,
          ];
          const tryNext = (idx) => {
            if (idx >= candidates.length) return;
            const probe = new Image();
            probe.onload = () => {
              if (probe.naturalHeight <= probe.naturalWidth) {
                tryNext(idx + 1);
                return;
              }
              if (card.querySelector(".aura-fav-portrait-link")) return;
              const link = document.createElement("a");
              link.className = "aura-fav-portrait-link";
              link.href = appLink.href;
              const img = document.createElement("img");
              img.className = "aura-fav-portrait";
              img.src = candidates[idx];
              img.alt = cleanText(fav.querySelector(".showcase_item_detail_title")) || "Favorite game";
              link.appendChild(img);
              card.prepend(link);
              // Move Screenshot / Review micro-counts to the top-right of the Favorite Game card (same row as badge)
              // Screenshot / Review pills -> right end of the stats row (59 ore · 45 achievement · [pills])
              const counts = fav.querySelector(".game_info_stats_publishedfilecounts");
              const statsRow = fav.querySelector(".showcase_stats_row");
              if (counts) {
                const rule = fav.querySelector(".game_info_stats_rule");
                if (rule) rule.hidden = true;
                (statsRow || card).appendChild(counts);
                counts.classList.add("aura-fav-counts");
              }
              // Third stat: achievement completion % (from "45/55" or "45 di 55")
              const sum = cleanText(fav.querySelector(".game_info_achievement_summary"));
              const m = sum.match(/(\d+)\s*(?:\/|di|of|von|de|sur)\s*(\d+)/i);
              if (statsRow && m && +m[2] > 0 && !statsRow.querySelector(".aura-fav-pct")) {
                const stat = document.createElement("div");
                stat.className = "showcase_stat aura-fav-pct";
                const v = document.createElement("div");
                v.className = "value";
                v.textContent = `${Math.round((+m[1] / +m[2]) * 100)}%`;
                const lb = document.createElement("div");
                lb.className = "label";
                lb.textContent = t("completion");
                stat.append(v, lb);
                const cnt = statsRow.querySelector(".aura-fav-counts");
                cnt ? cnt['before'](stat) : statsRow.appendChild(stat);
              }
              // Faded hero artwork behind the info column (fills the empty right area)
              const heroArt = new Image();
              heroArt.onload = () => {
                const safeHero = safeImgUrl(heroArt.src);
                if (safeHero) {
                  card.style.setProperty("--aura-fav-hero", `url(${JSON.stringify(safeHero)})`);
                  card.dataset.auraFavHero = "1";
                }
              };
              heroArt.src = candidates[idx].replace("library_600x900.jpg", "library_hero.jpg");
              card.dataset.auraPortrait = "1";
            };
            probe.onerror = () => tryNext(idx + 1);
            probe.src = candidates[idx];
          };
          tryNext(0);
        }
      }
    }
  }

  // 6b. Screenshot showcase: right thumbnail column exactly as tall as the primary screenshot
  function syncScreenshotShowcase() {
    for (const shot of document.querySelectorAll(".screenshot_showcase_primary .screenshot_showcase_screenshot")) {
      const right = shot.closest(".profile_customization")?.querySelector(".screenshot_showcase_rightcol");
      if (!right) continue;
      right.classList.add("aura-ss-fit");
      const apply = () => {
        const hgt = shot.getBoundingClientRect().height;
        if (hgt > 40) right.style.setProperty("--aura-ss-h", `${Math.round(hgt)}px`);
      };
      apply();
      shot.querySelector("img")?.addEventListener("load", apply, { once: true });
      if ("ResizeObserver" in window) new ResizeObserver(apply).observe(shot);
    }
  }

  // 6c. Right column is a flex stack with gap: a displayed-but-empty child (e.g. a status wrapper whose only
  //     content we hid) adds a phantom gap above the first card -> columns no longer top-aligned. Hide those.
  function pruneEmptyRightCol() {
    const rightCol = document.querySelector(".profile_rightcol");
    if (!rightCol || rightCol.getBoundingClientRect().width < 1) return;
    for (const child of rightCol.children) {
      if (child.matches("script, style, .aura-hide, .aura-card")) continue;
      if (getComputedStyle(child).display === "none") continue;
      if (Array.from(child.querySelectorAll("img")).some((i) => !i.complete)) continue;
      // innerText skips CSS-hidden descendants; height alone misses wrappers measured before our CSS applied
      const text = (child.innerText ?? child.textContent ?? "").trim();
      const media = Array.from(child.querySelectorAll("img, video, iframe, canvas, svg, input, button"))
        .some((m) => m.getBoundingClientRect().width > 0);
      if (child.getBoundingClientRect().height < 1 || (!text && !media)) child.classList.add("aura-hide");
    }
  }

  function watchRightCol() {
    const rightCol = document.querySelector(".profile_rightcol");
    if (!rightCol) return;
    const run = () => { try { pruneEmptyRightCol(); } catch {} };
    for (const ms of [0, 400, 1500]) setTimeout(run, ms);
    window.addEventListener("load", run, { once: true });
    let queued = false;
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      if (queued) return;
      queued = true;
      (window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : (f) => setTimeout(f, 16))(() => { queued = false; run(); });
    }) : null;
    ro?.observe(rightCol);
    setTimeout(() => ro?.disconnect(), 8000);
  }

  // 7. Detect empty/missing left column (private profile / no showcases + no comments)
  function syncEmptyLeftCol() {
    const leftCol = document.querySelector(".profile_leftcol");
    if (!leftCol) {
      document.documentElement.classList.add("aura-profile-no-left");
      return;
    }
    const hasVisibleContent = Array.from(leftCol.children).some((el) => {
      if (el.matches("script, style")) return false;
      if (el.matches("div:empty") && !el.className) return false;
      return el.textContent.trim().length > 0 || el.querySelector("img, video, iframe, textarea");
    });
    document.documentElement.classList.toggle("aura-profile-no-left", !hasVisibleContent);
  }

  function init() {
    if (document.documentElement.dataset.auraProfileInit === "1") return;
    document.documentElement.dataset.auraProfileInit = "1";

    let navMounted = false;
    try { mountAvatarStatus(); } catch {}
    try { navMounted = mountProfileNav(); } catch {}
    try { mountBanStrip(); } catch {}
    try { mountRecentCard(); } catch {}
    try { mountBadgesGroupCard(); } catch {}
    try { mountFriendsCard(); } catch {}
    try { enhanceShowcases(); } catch {}
    try { syncScreenshotShowcase(); } catch {}
    try { watchRightCol(); } catch {}
    try { syncEmptyLeftCol(); } catch {}

    if (navMounted) {
      document.documentElement.classList.add("aura-profile-v2");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
