#!/usr/bin/env node
/**
 * Penumbra Selector Self-Check (dev-only triage tool for Steam class rehashes)
 *
 * Offline (no Steam needed): dead Steam classes in the client files, compared with steamui on disk
 *   node tools/selector-check.mjs --static   # exit 1 on dead classes; --all lists every class, --json for machines
 *                                            # --steamui=<path> / --millennium=<millennium.dll> override the locations
 *
 * Live modes: Steam running with remote debugging (-cef-enable-debugging, CDP on 127.0.0.1:8080).
 *   node tools/selector-check.mjs            # check currently open Steam/Store targets
 *   node tools/selector-check.mjs --nav      # navigate Library to app 1272080 and Store to /app/730 + /wishlist/ first
 *   CDP_URL=http://127.0.0.1:8080 node tools/selector-check.mjs --json
 */

const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:8080';
const ARGS = new Set(process.argv.slice(2));
const DO_NAV = ARGS.has('--nav');
const JSON_OUT = ARGS.has('--json');
const assertLoopback = (u) => {
  let p;
  try { p = new URL(u); } catch { throw new Error('[selector-check] invalid CDP URL'); }
  if (!['http:', 'ws:'].includes(p.protocol) || !['127.0.0.1', 'localhost', '[::1]', '::1'].includes(p.hostname)) {
    throw new Error('[selector-check] refusing non-loopback CDP endpoint: ' + p.host);
  }
  return u;
};
assertLoopback(CDP_URL);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function evalIn(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(assertLoopback(wsUrl));
    const t = setTimeout(() => { ws.close(); reject(new Error('CDP eval timeout')); }, 15000);
    ws.onopen = () => ws.send(JSON.stringify({
      id: 1,
      method: 'Runtime.evaluate',
      params: { expression, awaitPromise: true, returnByValue: true },
    }));
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id === 1) {
        clearTimeout(t);
        ws.close();
        if (m.result?.exceptionDetails) reject(new Error(m.result.exceptionDetails.exception?.description || 'eval exception'));
        else resolve(m.result?.result?.value);
      }
    };
    ws.onerror = (e) => { clearTimeout(t); reject(e); };
  });
}

// Store sub-nav & wishlist hashed/stable selectors to triage alongside runtime JS maps
const STORE_SUBNAV_CHECKS = {
  subNavFeature: { sel: '[data-featuretarget="store-menu-v7"]', required: true },
  subNavBar: { sel: '[data-featuretarget="store-menu-v7"] > div > div > div > div.Panel', required: true },
  subNavInner: { sel: '[role="navigation"].Panel', required: true },
  subNavSearchForm: { sel: '[role="navigation"].Panel form[role="search"]', required: true },
  subNavSearchInput: { sel: '[role="navigation"].Panel form[role="search"] input', required: true },
  subNavUnderlineSpacer: { sel: '[role="navigation"].Panel :is(.y9M1Pq24Trk-, .SSKzoqpi1KQ-)', required: false },
};

const WISHLIST_CHECKS = {
  wishlistGlassBar: { sel: '.WCG-2-OYepA-', required: true },
  wishlistNavInner: { sel: '[role="navigation"].Panel', required: true },
  wishlistSearchForm: { sel: '[role="navigation"].Panel form[role="search"]', required: true },
};

async function getTargets() {
  try {
    const list = await (await fetch(`${CDP_URL}/json`)).json();
    for (const t of list) if (t.webSocketDebuggerUrl) assertLoopback(t.webSocketDebuggerUrl);
    return list;
  } catch (err) {
    console.error(`[selector-check] Cannot reach Steam CDP at ${CDP_URL}. Start Steam with .cef-enable-remote-debugging and -cef-enable-debugging.`);
    process.exit(2);
  }
}

async function run() {
  let targets = await getTargets();
  const steam = targets.find((t) => t.title === 'Steam' && t.webSocketDebuggerUrl);
  const shared = targets.find((t) => t.title === 'SharedJSContext' && t.webSocketDebuggerUrl);
  if (!steam) {
    console.error('[selector-check] Main "Steam" target not found.');
    process.exit(2);
  }

  const report = [];

  // 1. Client Title Bar (aura-shell.js)
  const shellRes = await evalIn(steam.webSocketDebuggerUrl, 'window.__AURA_SHELL_SELFCHECK__?.() || { surface: "client-titlebar", error: "__AURA_SHELL_SELFCHECK__ not loaded" }');
  report.push(shellRes);

  // 2. Library Game Page (penumbra-library.js)
  if (DO_NAV && shared) {
    await evalIn(shared.webSocketDebuggerUrl, 'SteamClient.URL.ExecuteSteamURL("steam://nav/games/details/1272080")');
    await sleep(1500);
  }
  const libRes = await evalIn(steam.webSocketDebuggerUrl, 'window.__PENUMBRA_LIB_SELFCHECK__?.() || { surface: "library-game-page", error: "__PENUMBRA_LIB_SELFCHECK__ not loaded" }');
  report.push(libRes);

  // 3. Store /app/ page & Sub-Nav & Reviews
  if (DO_NAV && shared) {
    await evalIn(shared.webSocketDebuggerUrl, 'SteamClient.URL.ExecuteSteamURL("steam://store/730")');
    await sleep(3000);
    targets = await getTargets();
  }
  const storeT = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl && (t.url || '').includes('store.steampowered.com'));
  if (storeT) {
    const url = await evalIn(storeT.webSocketDebuggerUrl, 'location.href');
    if (url.includes('/app/')) {
      // Dev hooks are gated on sessionStorage pb-dev: set it and reload so the page script exposes them
      await evalIn(storeT.webSocketDebuggerUrl, 'sessionStorage.setItem("pb-dev","1"); location.reload(); 1');
      await sleep(6000);
      const appRes = await evalIn(storeT.webSocketDebuggerUrl, 'window.__PENUMBRA_APP_SELFCHECK__?.() || { surface: "store-app-page", error: "__PENUMBRA_APP_SELFCHECK__ not loaded" }');
      report.push(appRes);
    }
    const subRes = await evalIn(storeT.webSocketDebuggerUrl, `(() => {
      const checks = ${JSON.stringify(STORE_SUBNAV_CHECKS)};
      const results = {};
      const missingRequired = [];
      for (const [k, { sel, required }] of Object.entries(checks)) {
        const count = document.querySelectorAll(sel).length;
        results[k] = { sel, count, required, ok: count > 0 || !required };
        if (required && count === 0) missingRequired.push(k);
      }
      return { surface: 'store-subnav', url: location.href, ok: missingRequired.length === 0, missingRequired, results };
    })()`);
    report.push(subRes);

    if (DO_NAV) {
      await evalIn(storeT.webSocketDebuggerUrl, 'location.href = "https://store.steampowered.com/wishlist/"');
      await sleep(3000);
      const wishRes = await evalIn(storeT.webSocketDebuggerUrl, `(() => {
        const checks = ${JSON.stringify(WISHLIST_CHECKS)};
        const results = {};
        const missingRequired = [];
        for (const [k, { sel, required }] of Object.entries(checks)) {
          const count = document.querySelectorAll(sel).length;
          results[k] = { sel, count, required, ok: count > 0 || !required };
          if (required && count === 0) missingRequired.push(k);
        }
        return { surface: 'store-wishlist-subnav', url: location.href, ok: missingRequired.length === 0, missingRequired, results };
      })()`);
      report.push(wishRes);
    }
  } else {
    report.push({ surface: 'store', skipped: true, note: 'No store.steampowered.com target open (pass --nav to open one)' });
  }

  const anyFail = report.some((s) => !s.skipped && (s.error || !s.ok));
  if (JSON_OUT) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const s of report) {
      if (s.skipped) { console.log(`\n=== ${s.surface} === [SKIPPED] ${s.note}`); continue; }
      if (s.error) { console.log(`\n=== ${s.surface} === [ERROR] ${s.error}`); continue; }
      const status = s.ok ? 'OK' : `FAIL (${s.missingRequired.join(', ')})`;
      console.log(`\n=== ${s.surface} === [${status}]${s.appid ? ` appid=${s.appid}` : ''}${s.url ? ` ${s.url}` : ''}`);
      for (const [k, v] of Object.entries(s.results || {})) {
        const mark = v.count > 0 ? 'OK  ' : v.required ? 'MISS' : 'opt ';
        if (v.count === 0 || ARGS.has('--all')) {
          console.log(`  [${mark}] ${k.padEnd(22)} count=${String(v.count).padEnd(3)} ${v.sel}`);
        }
      }
      const matched = Object.values(s.results || {}).filter((v) => v.count > 0).length;
      const total = Object.keys(s.results || {}).length;
      console.log(`  Matched ${matched}/${total} mapped selectors${!ARGS.has('--all') ? ' (pass --all to print matched entries)' : ''}`);
    }
  }
  process.exitCode = anyFail ? 1 : 0;
}

if (ARGS.has('--static')) {
  const { runStatic } = await import('./static-check.mjs');
  process.exitCode = runStatic(process.argv.slice(2));
} else {
  run().catch((err) => { console.error(err); process.exit(1); });
}
