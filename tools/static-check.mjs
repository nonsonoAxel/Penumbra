/**
 * Offline hash guard, run through `node tools/selector-check.mjs --static` (no Steam, no CDP).
 *
 * Reads the client CSS/JS that skin.json loads (plus @imports and the lazily loaded Aura Studio files),
 * extracts the Steam classes and compares them with the class tokens shipped in <Steam>/steamui.
 * Millennium rewrites old class names while serving a theme; the same table is read from
 * millennium.dll, so a name it can rewrite is reported as REMAPPED instead of dead.
 *
 * Exit code: 0 = no dead class, 1 = dead classes, 2 = steamui or theme files not readable.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THEME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LAZY = ['js/aura-studio-ui.js', 'css/aura-studio.css', 'js/penumbra-rail.js', 'css/penumbra-rail.css']; // loaded by js/aura-studio.js and js/aura-shell.js, not by skin.json
const OWN = /^(?:pb|aura|is|has|t)-|^Millennium|^millennium|^cmdpal/; // our classes and Millennium's own UI

const HASH = /(?<![\w-])_?[A-Za-z0-9_-]{11}-(?![\w-])/g; // current Steam format, e.g. e7kJUePEtDg-
const LEGACY = /(?<![\w-])_?[A-Za-z0-9_-]{18,23}(?![\w-])/g; // before 2026-12, e.g. hmT7JC84x7x3iWYzUZjij
const looksRandom = (t) => /[a-z]/.test(t) && /[A-Z\d]/.test(t) && !OWN.test(t) && !/^--/.test(t);
const looksLegacy = (t) => looksRandom(t) && /[A-Z]/.test(t) && /[A-Za-z]\d+[A-Za-z]/.test(t) && !/^[a-z]+(?:-[a-z]+)+/.test(t);

const blank = (s) => s.replace(/[^\n]/g, ' ');
const lineOf = (s, i) => { let n = 1; for (let k = s.indexOf('\n'); k !== -1 && k < i; k = s.indexOf('\n', k + 1)) n++; return n; };

function readSteamTokens(dir) {
  const tokens = new Set();
  let files = 0;
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'skins') walk(p); continue; } // skins = user themes, not Steam
      if (!/\.(?:js|css|html)$/.test(e.name)) continue;
      files++;
      for (const m of fs.readFileSync(p, 'utf8').matchAll(/[A-Za-z0-9_-]{3,}/g)) tokens.add(m[0]);
    }
  })(dir);
  return { tokens, files };
}

// Two JSON tables embedded in the DLL: "oldHash": "newHash" and "SemanticName": ["hash", …]
function readRemap(dll) {
  const map = new Map();
  let text;
  try { text = fs.readFileSync(dll, 'latin1'); } catch { return null; }
  for (const m of text.matchAll(/"([\w-]{18,24})": "(_?[\w-]{11}-)"/g)) map.set(m[1], [m[2]]);
  for (const m of text.matchAll(/"([\w-]+)": \[((?:"_?[\w-]{11}-",?\s*)+)\]/g)) {
    map.set(m[1], [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  }
  return map.size ? map : null;
}

function clientFiles(skin) {
  const files = new Set(LAZY);
  const webPattern = /^\^https/;
  for (const p of skin.Patches || []) {
    if (webPattern.test(p.MatchRegexString)) continue;
    for (const f of [p.TargetCss, p.TargetJs].flat()) if (f) files.add(f);
  }
  for (const f of files) { // Set iteration also visits the imports added here
    if (!f.endsWith('.css') || !fs.existsSync(path.join(THEME, f))) continue;
    const css = fs.readFileSync(path.join(THEME, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/@import\s+(?:url\()?["']?([^"')]+)/g)) {
      files.add(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
    }
  }
  return [...files].sort();
}

function webFiles(skip) {
  const out = [];
  (function walk(rel) {
    for (const e of fs.readdirSync(path.join(THEME, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!['vendor', '.git', 'tools', 'assets', 'assets-preview', 'fonts'].includes(e.name)) walk(r); }
      else if (/\.(?:css|js)$/.test(e.name) && !skip.has(r)) out.push(r);
    }
  })('');
  return out.sort();
}

// Yields { name, index, kind } with kind 'hash' | 'legacy' | 'semantic'
function* classesInCss(src) {
  const css = src.replace(/\/\*[\s\S]*?\*\//g, blank);
  for (const m of css.matchAll(/([^{};]+)\{/g)) {
    if (/^\s*@/.test(m[1])) continue;
    const strings = [];
    const sel = m[1].replace(/"[^"]*"|'[^']*'/g, (s, i) => { strings.push([s, i]); return blank(s); });
    for (const c of sel.matchAll(/\.(-?[A-Za-z_][\w-]*|-[\w-]+)/g)) yield* classify(c[1], m.index + c.index + 1, true);
    for (const [s, i] of strings) for (const c of s.matchAll(HASH)) yield* classify(c[0], m.index + i + c.index, false);
  }
}

function* classesInJs(src) {
  const js = src.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (s, a) => a + blank(s.slice(a.length)));
  for (const re of [HASH, LEGACY]) for (const m of js.matchAll(re)) yield* classify(m[0], m.index, false);
}

function* classify(name, index, semanticToo) {
  if (OWN.test(name)) return;
  if (/^_?[\w-]{11}-$/.test(name)) { if (looksRandom(name)) yield { name, index, kind: 'hash' }; }
  else if (/^_?[\w-]{18,23}$/.test(name) && looksLegacy(name)) yield { name, index, kind: 'legacy' };
  else if (semanticToo) yield { name, index, kind: 'semantic' };
}

export function runStatic(argv) {
  const opt = (k, def) => { const a = argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : def; };
  const steamRoot = path.resolve(THEME, '../../..');
  const steamui = path.resolve(opt('steamui', process.env.STEAMUI_DIR || path.join(steamRoot, 'steamui')));
  const dll = path.resolve(opt('millennium', path.join(steamRoot, 'millennium/lib/millennium.dll')));
  const all = argv.includes('--all');

  let steam, skin;
  try { steam = readSteamTokens(steamui); } catch (e) { console.error(`[selector-check] Cannot read steamui at ${steamui} (use --steamui=<path>): ${e.message}`); return 2; }
  if (steam.tokens.size < 10000) { console.error(`[selector-check] ${steamui} does not look like Steam's steamui folder (${steam.files} files).`); return 2; }
  try { skin = JSON.parse(fs.readFileSync(path.join(THEME, 'skin.json'), 'utf8')); } catch (e) { console.error(`[selector-check] skin.json: ${e.message}`); return 2; }
  const remap = readRemap(dll);

  const live = (n) => steam.tokens.has(n);
  const verdict = ({ name, kind }) => {
    if (live(name)) return { status: 'ok' };
    const to = remap?.get(name);
    if (to) { const alive = to.filter(live); return alive.length ? { status: 'remapped', to: alive } : { status: 'dead', why: `Millennium rewrites it to ${to.join(', ')}, also missing` }; }
    if (kind === 'hash') return { status: 'dead', why: 'not in steamui' };
    if (kind === 'legacy') return remap ? { status: 'dead', why: 'old hash, no Millennium remap' } : { status: 'unknown', why: 'old hash, remap table not readable' };
    return { status: 'unknown', why: 'readable name, neither in steamui nor in the remap table' };
  };

  const report = [];
  const add = (file, src, found) => {
    const byName = new Map();
    for (const c of found) {
      const line = lineOf(src, c.index);
      const hit = byName.get(c.name);
      if (hit) { if (!hit.lines.includes(line)) hit.lines.push(line); }
      else byName.set(c.name, { name: c.name, kind: c.kind, lines: [line], ...verdict(c) });
    }
    report.push({ file, classes: [...byName.values()] });
  };

  const files = clientFiles(skin);
  const missing = files.filter((f) => !fs.existsSync(path.join(THEME, f)));
  for (const f of files) {
    if (missing.includes(f)) continue;
    const src = fs.readFileSync(path.join(THEME, f), 'utf8');
    add(f, src, f.endsWith('.css') ? classesInCss(src) : classesInJs(src));
  }

  // Literal class matchers (".someClass") decide which windows get a file at all
  const raw = fs.readFileSync(path.join(THEME, 'skin.json'), 'utf8');
  const matchers = [];
  for (const m of raw.matchAll(/"MatchRegexString":\s*"\.([\w-]+)"/g)) {
    const kind = /^_?[\w-]{11}-$/.test(m[1]) ? 'hash' : 'semantic';
    matchers.push({ name: m[1], index: m.index, kind });
  }
  add('skin.json (window matchers)', raw, matchers);

  if (argv.includes('--json')) {
    console.log(JSON.stringify({ steamui, remap: remap?.size ?? null, missing, report }, null, 2));
  } else {
    console.log(`steamui: ${steamui} (${steam.files} files)`);
    console.log(remap ? `Millennium remap table: ${remap.size} names` : `Millennium remap table: NOT READABLE at ${dll} (use --millennium=<path>); old names are listed as unknown`);
    for (const f of missing) console.log(`\n[MISSING FILE] ${f}`);
    for (const { file, classes } of report) {
      const pick = (s) => classes.filter((c) => c.status === s);
      const [dead, re, un, ok] = ['dead', 'remapped', 'unknown', 'ok'].map(pick);
      const hashes = classes.filter((c) => c.kind === 'hash');
      console.log(`\n=== ${file} === [${dead.length ? `FAIL: ${dead.length} dead` : 'OK'}] hashes ${hashes.filter((c) => c.status === 'ok').length}/${hashes.length}, live ${ok.length}, remapped ${re.length}, unknown ${un.length}`);
      for (const c of dead) console.log(`  [DEAD    ] ${file}:${c.lines.join(',')}  ${c.name}  (${c.why})`);
      for (const c of re) if (c.kind !== 'semantic' || all) console.log(`  [REMAPPED] ${file}:${c.lines.join(',')}  ${c.name} -> ${c.to.join(', ')}`);
      const sem = re.filter((c) => c.kind === 'semantic');
      if (sem.length && !all) console.log(`  [REMAPPED] ${sem.length} readable names: ${sem.map((c) => c.name).join(', ')}`);
      if (un.length) console.log(`  [UNKNOWN ] ${un.map((c) => `${c.name}:${c.lines[0]}`).join(', ')}`);
      if (all) for (const c of ok) console.log(`  [LIVE    ] ${file}:${c.lines.join(',')}  ${c.name}`);
    }
    const web = webFiles(new Set(files));
    console.log(`\n=== web-only files === [NOT CHECKED] ${web.length} files: store and community pages are served by Valve's sites, their classes are not in steamui. Use the CDP modes for them.`);
    console.log(`  ${web.join(', ')}`);
    const deadN = report.reduce((n, r) => n + r.classes.filter((c) => c.status === 'dead').length, 0);
    console.log(`\n${deadN || missing.length ? `FAIL: ${deadN} dead classes, ${missing.length} missing files` : 'OK: no dead classes'}. REMAPPED = rewritten by Millennium when served; UNKNOWN = readable names to review, never a failure.`);
  }
  return missing.length || report.some((r) => r.classes.some((c) => c.status === 'dead')) ? 1 : 0;
}
