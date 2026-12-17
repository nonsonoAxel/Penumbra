/*
 * [Penumbra] Community Progressive Enhancement (js/aura-community.js)
 * - Replaces expensive CSS :has() selectors on body, cards, discussions, workshop & market
 *   with one-shot classes / data-attributes set at boot and in scan()
 * - Activates 4-column responsive Bento Masonry (html.aura-masonry) on #AppHubCards
 * - Loads crisp library_hero.jpg into Game Hub hero banners (.apphub_HomeHeader)
 */
(() => {
  'use strict';

  if (location.hostname !== 'steamcommunity.com') return;
  if (/^\/+(?:login|openid|tradeoffer)(?:\/|$)/i.test(location.pathname)) return;
  if (window.__AURA_COMMUNITY_BOOTED__) return;
  window.__AURA_COMMUNITY_BOOTED__ = true;

  const root = document.documentElement;
  const safeImgUrl = (u) => {
    if (typeof u !== 'string' || !u) return '';
    try {
      const p = new URL(u);
      if (p.protocol === 'https:' || (p.protocol === 'http:' && p.hostname === 'steamloopback.host')) return p.href;
    } catch {}
    return '';
  };

  const tagLayout = () => {
    root.classList.toggle('aura-has-hub-header', Boolean(document.querySelector('.apphub_HomeHeader')));
    root.classList.toggle('aura-has-comm-header', Boolean(document.querySelector('.community_home_header')));

    for (const gta of document.querySelectorAll('.game_title_area')) {
      gta.classList.toggle(
        'aura-gta-wide',
        Boolean(gta.querySelector('.apphub_HomeHeaderContent') && !gta.querySelector('.apphub_HomeHeader'))
      );
    }
    for (const sc of document.querySelectorAll('.community_home_app_shortcuts .community_home_shortcut_content')) {
      sc.classList.toggle(
        'aura-sc-4col',
        !sc.querySelector('.community_home_login') &&
          !sc.querySelector('.community_home_app_shortcuts_list + .community_home_app_shortcuts_list')
      );
    }

    // Discussions
    for (const mc of document.querySelectorAll('.maincontent')) {
      mc.classList.toggle('aura-disc-2col', Boolean(mc.querySelector(':scope > .leftcol ~ .rightcol')));
      mc.classList.toggle('aura-disc-intro', Boolean(mc.querySelector('.steam_discussions_intro')));
    }
    for (const ga of document.querySelectorAll('div.discussions_page > .grouppage_content_area')) {
      ga.classList.toggle('aura-disc-intro', Boolean(ga.querySelector('.steam_discussions_intro')));
    }

    // Workshop
    const mainC = document.getElementById('mainContents');
    if (mainC && mainC.querySelector(':scope > .browseApps')) {
      mainC.classList.add('aura-ws-home');
      document.getElementById('ig_bottom')?.classList.add('aura-ws-home');
    }
    const appRows = document.getElementById('workshop_appsRows');
    if (appRows) {
      for (const div of appRows.querySelectorAll(':scope > div')) {
        if (div.querySelector('.app')) div.classList.add('aura-ws-app-row');
      }
    }
    for (const mp of document.querySelectorAll('#rightContents .primary_panel .menu_panel')) {
      if (!mp.querySelector('[class~="playerAvatar"]')) continue;
      mp.classList.add('aura-ws-avatar');
      for (const ch of mp.children) {
        if (ch.tagName === 'DIV' && ch.querySelector('[class~="playerAvatar"]')) ch.classList.add('aura-ws-avatar-row');
      }
    }

    // Market
    const bgBot = document.getElementById('BG_bottom');
    if (bgBot && bgBot.querySelector(':scope > #mainContents') && bgBot.querySelector(':scope > #sideBar')) {
      bgBot.classList.add('aura-mkt-2col');
    }
  };

  const tagCard = (card) => {
    card.dataset.auraHasImg = card.querySelector('img.apphub_CardContentPreviewImage') ? '1' : '0';
    card.dataset.auraTall = card.querySelector('.apphub_CardContentAuthorBlock.tall') ? '1' : '0';
    const vh = card.querySelector('.apphub_UserReviewCardContent .vote_header');
    if (vh) {
      if (vh.querySelector('img[src*="icon_thumbsUp"]')) vh.dataset.auraVote = 'up';
      else if (vh.querySelector('img[src*="icon_thumbsDown"]')) vh.dataset.auraVote = 'down';
    }
  };

  const initHubCards = () => {
    const grid = document.getElementById('AppHubCards');
    if (!grid) return;

    const masonryOff =
      Boolean(document.querySelector('link[href*="web-masonry-off.css"]')) ||
      getComputedStyle(root).getPropertyValue('--aura-web-masonry').trim() === '0';

    let ro = null;
    if (!masonryOff) {
      root.classList.add('aura-masonry');
      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
          if (h > 0) {
            const val = String(Math.ceil((h + 16) / 4));
            if (entry.target.style.getPropertyValue('--aura-span') !== val) {
              entry.target.style.setProperty('--aura-span', val);
            }
          }
        }
      });
    }

    const scan = () => {
      const cards = grid.querySelectorAll('.apphub_Card:not([data-aura-m])');
      for (const card of cards) {
        card.dataset.auraM = '1';
        tagCard(card);
        if (ro) ro.observe(card);
      }
    };

    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        scan();
      });
    });
    mo.observe(grid, { childList: true, subtree: true });
  };

  const initHubHeroArt = () => {
    const match = /^\/app\/(\d+)(?:\/|$)/i.exec(location.pathname);
    if (!match) return;
    const header = document.querySelector('.apphub_HomeHeader');
    if (!header) return;

    const appId = match[1];
    const sources = [
      `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_hero.jpg`,
      `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/library_hero.jpg`,
    ];

    const tryNext = (idx) => {
      if (idx >= sources.length) return;
      const safe = safeImgUrl(sources[idx]);
      if (!safe) return tryNext(idx + 1);
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth < 100) {
          tryNext(idx + 1);
          return;
        }
        header.style.setProperty('--aura-hub-art', `url(${JSON.stringify(safe)})`);
        header.setAttribute('data-aura-hub-art', '');
      };
      img.onerror = () => tryNext(idx + 1);
      img.src = safe;
    };

    tryNext(0);
  };

  const boot = () => {
    tagLayout();
    initHubCards();
    initHubHeroArt();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
