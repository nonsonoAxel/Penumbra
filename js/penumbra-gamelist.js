/* ==========================================================================
   Penumbra — Compact game list (Library sidebar), Aura Studio "Game list density"
   Steam's list is a react-virtualized List: every row is absolutely positioned from the height
   its owner returns (RowHeightMeasure, a constant 26px). CSS alone would leave gaps and wrong
   offsets, so this hands the live List a lower rowHeight for game rows and lets it recompute.
   Scrolling, scroll-to-selection and collections keep using the list's own maths. Collection
   headers keep Steam's height. If Steam changes these components nothing is applied and the
   normal list stays. Signal: animationstart from css/penumbra-sidebar.css (mount or toggle).
   ========================================================================== */
(() => {
  'use strict';
  if (/^https?:$/.test(location.protocol) && location.hostname !== 'steamloopback.host') return;

  try { window.__PENUMBRA_GAMELIST_CLEANUP__?.(); } catch {}

  const root = document.documentElement;
  const GRID_SEL = '.lg6-cwV02aQ- .ReactVirtualized__Grid';
  const ON_CLASS = 'pb-gl-compact';
  const ROW_H = 20;
  const patched = new WeakSet(); // List instances whose render hands out the compact rowHeight
  let live = null;

  const wanted = () => root.getAttribute('data-aura-gamelist') === 'compact';

  // grid element -> { list: react-virtualized List, owner: Steam's game list component }
  function findParts(el) {
    const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
    let list = null;
    for (let f = key ? el[key] : null, d = 0; f && d < 16; f = f['return'], d++) {
      const n = f.stateNode;
      if (!n || n.nodeType) continue;
      if (!list && typeof n.recomputeRowHeights === 'function' && typeof n.scrollToPosition === 'function') list = n;
      if (typeof n.RowHeightMeasure === 'function' && n.visibleRows) return list ? { list, owner: n } : null;
    }
    return null;
  }

  const rowHeight = (owner, index, compact) => {
    const h = owner.RowHeightMeasure({ index });
    return compact && typeof h === 'number' && owner.visibleRows[index]?.bIsCollection === false ? Math.min(h, ROW_H) : h;
  };

  // Row at the top edge + how far it is scrolled, so a toggle keeps the same games in view
  function readAnchor(owner, compact) {
    const top = Number(owner.m_nScrollTop) || 0;
    if (top <= 0) return null;
    const count = owner.visibleRows.length;
    for (let i = 0, y = 0; i < count; i++) {
      const h = rowHeight(owner, i, compact) || 0;
      if (y + h > top) return { index: i, ratio: (top - y) / h };
      y += h;
    }
    return null;
  }

  function apply({ list, owner }, compact) {
    const anchor = readAnchor(owner, !compact);
    let used = false;
    if (compact) {
      const render = list.render;
      const measure = ({ index }) => { used = true; return rowHeight(owner, index, true); };
      list.render = function () {
        const el = render.call(this);
        return el?.props && 'rowHeight' in el.props ? { ...el, props: { ...el.props, rowHeight: measure } } : el;
      };
      patched.add(list);
    } else {
      delete list.render;
      patched.delete(list);
    }
    list.forceUpdate(() => {
      list.recomputeRowHeights(0);
      if (owner.visibleRows.length) list.getOffsetForRow({ alignment: 'start', index: 0 }); // sizes are lazy: ask for one now
      // Row CSS only once the list really asked for the new heights
      root.classList.toggle(ON_CLASS, compact && used);
      if (!anchor) return;
      let y = 0;
      for (let i = 0; i < anchor.index; i++) y += rowHeight(owner, i, compact) || 0;
      list.scrollToPosition(Math.round(y + anchor.ratio * (rowHeight(owner, anchor.index, compact) || 0)));
    });
  }

  function sync(grid) {
    try {
      const parts = findParts(grid);
      if (!parts) { root.classList.remove(ON_CLASS); return; }
      live = parts;
      const want = wanted();
      if (want !== patched.has(parts.list)) apply(parts, want);
    } catch (err) {
      root.classList.remove(ON_CLASS);
      console.warn('[Penumbra] compact game list', err);
    }
  }

  function onAnimationStart(e) {
    if (e.animationName !== 'pb-gl-compact' && e.animationName !== 'pb-gl-normal') return;
    if (e.target instanceof Element && e.target.matches(GRID_SEL)) sync(e.target);
  }
  document.addEventListener('animationstart', onAnimationStart);

  // The list may already be mounted when this script loads
  const now = document.querySelector(GRID_SEL);
  if (now) sync(now);

  window.__PENUMBRA_GAMELIST_CLEANUP__ = () => {
    document.removeEventListener('animationstart', onAnimationStart);
    try { if (live && patched.has(live.list)) apply(live, false); } catch {}
    root.classList.remove(ON_CLASS);
    live = null;
  };
})();
