// Dual-theme extension (Dec 2026): a dark theme and a theme control on top of
// the compact redesign; since the Dec 10 header rework the control is one
// icon-only button in the footer that steps through System, Light and Dark. Checks the early initializer (public/static/js/theme.js:
// system preference by default, explicit choice stored and winning, live
// system changes until a choice is made, silent fallback without
// localStorage), the translated toggle on every page in every language, the
// CSP staying intact, the kit's dark tokens, and WCAG AA for the dark pairs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { after, before, describe, it } from 'node:test';
import { CSP, MANIFEST } from '../src/app.ts';
import { THEME_COLOR, THEME_COLOR_DARK } from '../src/html.ts';
import { get, startServer, type TestServer } from './helpers.ts';
import { GTAG_INLINE_HASH, SCRIPT_SRC, withoutGa4 } from './ga4.ts';

// WCAG 2.2 relative luminance contrast (same formula as test/a11y-contrast.test.ts).
function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

const SRC = readFileSync(new URL('../public/static/js/theme.js', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../public/static/css/app.css', import.meta.url), 'utf8');
const KEY = 'spam-patterns-theme';

// ---- a minimal browser for theme.js -------------------------------------

type Listener = (e: { matches: boolean }) => void;

interface FakeOpts {
  systemDark?: boolean;
  saved?: string | null;
  /** 'ok' | 'getter-throws' (window.localStorage access throws) | 'methods-throw' | 'absent' */
  storage?: 'ok' | 'getter-throws' | 'methods-throw' | 'absent';
  readyState?: 'loading' | 'interactive';
  noMatchMedia?: boolean;
}

function fakeWindow(o: FakeOpts = {}) {
  const attrs: Record<string, string> = {};
  const html = {
    setAttribute: (k: string, v: string) => void (attrs[k] = v),
    getAttribute: (k: string) => (k in attrs ? attrs[k]! : null),
  };
  const meta = { content: THEME_COLOR, setAttribute(_k: string, v: string) { this.content = v; } };
  // The footer theme control: <button id="themeButton"> as the server renders it.
  const clicks: Array<() => void> = [];
  const battrs: Record<string, string> = {
    'data-setting': 'system',
    'data-label-system': 'Color theme: System',
    'data-label-light': 'Color theme: Light',
    'data-label-dark': 'Color theme: Dark',
    'aria-label': 'Color theme: System',
    title: 'Color theme: System',
  };
  const button = {
    setAttribute: (k: string, v: string) => void (battrs[k] = v),
    getAttribute: (k: string) => (k in battrs ? battrs[k]! : null),
    addEventListener: (type: string, fn: () => void) => { if (type === 'click') clicks.push(fn); },
  };
  const docListeners: Array<() => void> = [];
  const document = {
    documentElement: html,
    readyState: o.readyState ?? 'loading',
    querySelector: (sel: string) => (sel === 'meta[name="theme-color"]' ? meta : null),
    getElementById: (id: string) => (id === 'themeButton' && document.readyState !== 'loading' ? button : null),
    addEventListener: (type: string, fn: () => void) => { if (type === 'DOMContentLoaded') docListeners.push(fn); },
  };
  const store = new Map<string, string>();
  if (o.saved != null) store.set(KEY, o.saved);
  const mode = o.storage ?? 'ok';
  const localStorage = {
    getItem: (k: string) => { if (mode === 'methods-throw') throw new Error('SecurityError'); return store.has(k) ? store.get(k)! : null; },
    setItem: (k: string, v: string) => { if (mode === 'methods-throw') throw new Error('QuotaExceededError'); store.set(k, v); },
    removeItem: (k: string) => { if (mode === 'methods-throw') throw new Error('SecurityError'); store.delete(k); },
  };
  const mq: Listener[] = [];
  const media = { matches: !!o.systemDark, addEventListener: (_t: string, fn: Listener) => void mq.push(fn) };
  const win: Record<string, unknown> = { document };
  if (!o.noMatchMedia) win.matchMedia = () => media;
  if (mode === 'getter-throws') Object.defineProperty(win, 'localStorage', { get() { throw new Error('SecurityError: access denied'); } });
  else if (mode !== 'absent') win.localStorage = localStorage;
  win.window = win;
  return {
    win,
    run() { vm.runInNewContext(SRC, win); },
    theme: () => html.getAttribute('data-theme'),
    /** The setting the control shows: "system", "light" or "dark". */
    shown: () => battrs['data-setting'],
    /** The control's accessible name and tooltip. */
    label: () => [battrs['aria-label'], battrs.title],
    meta: () => meta.content,
    stored: () => store.get(KEY) ?? null,
    hasKey: () => store.has(KEY),
    domReady() { document.readyState = 'interactive'; docListeners.forEach((f) => f()); },
    click() { clicks.forEach((f) => f()); },
    /** Click the button until it shows v (it steps System, Light, Dark). */
    choose(v: 'system' | 'light' | 'dark') {
      for (let i = 0; i < 3 && battrs['data-setting'] !== v; i++) clicks.forEach((f) => f());
      assert.equal(battrs['data-setting'], v, `the control reaches ${v}`);
    },
    tamper(v: string) { battrs['data-setting'] = v; },
    system(dark: boolean) { media.matches = dark; mq.forEach((f) => f({ matches: dark })); },
  };
}

/** Load the page: run theme.js in <head>, then fire DOMContentLoaded. */
function load(o: FakeOpts = {}) {
  const b = fakeWindow(o);
  assert.doesNotThrow(() => b.run());
  const atHead = b.theme();
  assert.doesNotThrow(() => b.domReady());
  return { ...b, atHead };
}

describe('theme.js: early initializer', () => {
  it('with no saved choice, follows the system: dark when the system is dark, and the control shows System', () => {
    const b = load({ systemDark: true });
    assert.equal(b.atHead, 'dark', 'set before first paint (while the document is still loading)');
    assert.equal(b.theme(), 'dark');
    assert.equal(b.shown(), 'system');
    assert.deepEqual(b.label(), ['Color theme: System', 'Color theme: System']);
    assert.equal(b.meta(), THEME_COLOR_DARK);
  });
  it('with no saved choice, follows the system: light when the system is light', () => {
    const b = load({ systemDark: false });
    assert.equal(b.atHead, 'light');
    assert.equal(b.shown(), 'system');
    assert.equal(b.meta(), THEME_COLOR);
  });
  it('without matchMedia, defaults to light', () => {
    assert.equal(load({ noMatchMedia: true }).theme(), 'light');
  });
  it('choosing Light or Dark applies and stores it; the choice survives a reload and the control shows it', () => {
    const b = load({ systemDark: false });
    b.choose('dark');
    assert.equal(b.theme(), 'dark');
    assert.equal(b.meta(), THEME_COLOR_DARK);
    assert.equal(b.stored(), 'dark');
    assert.deepEqual(b.label(), ['Color theme: Dark', 'Color theme: Dark'], 'the name follows the setting');
    b.choose('light');
    assert.equal(b.theme(), 'light');
    assert.equal(b.stored(), 'light');
    // reload with the stored value
    const r = load({ systemDark: false, saved: 'dark' });
    assert.equal(r.atHead, 'dark');
    assert.equal(r.shown(), 'dark');
    assert.deepEqual(r.label(), ['Color theme: Dark', 'Color theme: Dark']);
  });
  it('existing saved light/dark choices keep working and are shown as selected', () => {
    const light = load({ systemDark: true, saved: 'light' });
    assert.equal(light.theme(), 'light');
    assert.equal(light.shown(), 'light');
    const dark = load({ systemDark: false, saved: 'dark' });
    assert.equal(dark.theme(), 'dark');
    assert.equal(dark.shown(), 'dark');
  });
  it('choosing System clears the saved choice and follows the system again, including later changes', () => {
    for (const saved of ['light', 'dark'] as const) {
      const b = load({ systemDark: true, saved });
      b.choose('system');
      assert.equal(b.hasKey(), false, `${saved}: the stored choice is removed`);
      assert.equal(b.theme(), 'dark', `${saved}: follows the (dark) system at once`);
      assert.equal(b.meta(), THEME_COLOR_DARK);
      b.system(false);
      assert.equal(b.theme(), 'light', `${saved}: follows a live system change`);
      // A reload with nothing stored keeps following the system and shows System.
      const r = load({ systemDark: false });
      assert.equal(r.theme(), 'light');
      assert.equal(r.shown(), 'system');
    }
  });
  it('ignores a stored value that is not light or dark (follows the system, shows System)', () => {
    const b = load({ systemDark: true, saved: 'purple' });
    assert.equal(b.theme(), 'dark');
    assert.equal(b.shown(), 'system');
  });
  it('steps System, Light, Dark, System on each click, and ignores a setting the control does not offer', () => {
    const b = load({ systemDark: true });
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) { b.click(); seen.push(`${b.shown()}:${b.theme()}:${b.stored()}`); }
    assert.deepEqual(seen, ['light:light:light', 'dark:dark:dark', 'system:dark:null', 'light:light:light']);
    // A tampered data-setting does not change what the next click does: it steps on from the real setting (Light).
    const t = load({ systemDark: false, saved: 'light' });
    t.tamper('sepia');
    t.click();
    assert.equal(t.shown(), 'dark');
    assert.equal(t.theme(), 'dark');
    assert.equal(t.stored(), 'dark');
  });
  it('follows live system changes while there is no explicit choice', () => {
    const b = load({ systemDark: false });
    b.system(true);
    assert.equal(b.theme(), 'dark');
    assert.equal(b.meta(), THEME_COLOR_DARK);
    b.system(false);
    assert.equal(b.theme(), 'light');
  });
  it('stops following the system once the visitor has chosen Light or Dark (saved or chosen)', () => {
    const saved = load({ systemDark: true, saved: 'light' });
    saved.system(false);
    saved.system(true);
    assert.equal(saved.theme(), 'light');
    const chosen = load({ systemDark: false });
    chosen.choose('dark');
    chosen.system(false);
    assert.equal(chosen.theme(), 'dark');
  });
  for (const storage of ['getter-throws', 'methods-throw', 'absent'] as const) {
    it(`localStorage unavailable (${storage}): follows the system, no errors, the control still works for the page`, () => {
      const dark = load({ systemDark: true, storage });
      assert.equal(dark.theme(), 'dark');
      const light = load({ systemDark: false, storage });
      assert.equal(light.theme(), 'light');
      assert.doesNotThrow(() => light.choose('dark'));
      assert.equal(light.theme(), 'dark');
      assert.equal(light.stored(), null);
      // after an in-page choice, system changes no longer override it
      light.system(false);
      assert.equal(light.theme(), 'dark');
      // System works for the page too
      assert.doesNotThrow(() => light.choose('system'));
      assert.equal(light.theme(), 'light');
    });
  }
  it('stores only the light/dark preference under spam-patterns-theme, and makes no requests', () => {
    assert.match(SRC, /var KEY = 'spam-patterns-theme';/);
    assert.doesNotMatch(SRC, /fetch\(|XMLHttpRequest|sendBeacon|navigator\.|document\.cookie|new Image/);
    assert.deepEqual(Object.keys(fakeWindow().win), ['document', 'matchMedia', 'localStorage', 'window']);
  });
  it('exposes decide() with the documented rule', () => {
    const b = fakeWindow();
    b.run();
    const decide = (b.win.STMTheme as { decide: (s: string | null, d: boolean) => string }).decide;
    assert.equal(decide(null, true), 'dark');
    assert.equal(decide(null, false), 'light');
    assert.equal(decide('light', true), 'light');
    assert.equal(decide('dark', false), 'dark');
    assert.equal(decide('x', true), 'dark');
    const setting = (b.win.STMTheme as { setting: (s: string | null) => string }).setting;
    assert.equal(setting(null), 'system');
    assert.equal(setting('light'), 'light');
    assert.equal(setting('dark'), 'dark');
    assert.equal(setting('x'), 'system');
    const next = (b.win.STMTheme as { next: (s: string) => string }).next;
    assert.deepEqual(['system', 'light', 'dark', 'sepia'].map(next), ['light', 'dark', 'system', 'system']);
  });
});

// ---- pages ----------------------------------------------------------------

const PAGES = ['/', '/?view=chart', '/?view=map', '/patterns', '/data', '/privacy', '/opt-out', '/report', '/methodology', '/junk-mail', '/scams', '/project', '/delete', '/offline'];
const LABELS = {
  en: { name: 'Color theme', system: 'System', dark: 'Dark', light: 'Light', report: 'Report a spam text' },
  es: { name: 'Tema de color', system: 'Sistema', dark: 'Oscuro', light: 'Claro', report: 'Reportar un mensaje de spam' },
  vi: { name: 'Màu giao diện', system: 'Theo máy', dark: 'Tối', light: 'Sáng', report: 'Báo cáo tin nhắn rác' },
} as const;

describe('theme toggle and initializer on every page', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  for (const lang of ['en', 'es', 'vi'] as const) {
    it(`${lang}: theme.js loads early in <head> (not deferred), the icon-only System / Light / Dark control is translated and sits in the footer beside the flags`, async () => {
      const L = LABELS[lang];
      for (const p of PAGES) {
        const url = p + (p.includes('?') ? '&' : '?') + `lang=${lang}`;
        const { status, text } = await get(s.base, url);
        assert.equal(status, 200, url);
        const head = text.slice(0, text.indexOf('</head>'));
        assert.ok(head.includes('<link rel="stylesheet" href="/static/css/app.css">\n<script src="/static/js/theme.js"></script>'), `${url}: theme.js right after the stylesheet`);
        assert.ok(head.indexOf('/static/js/theme.js') < head.indexOf('/static/js/lang.js'), url);
        assert.doesNotMatch(withoutGa4(text, url), /<script(?![^>]*\ssrc=)[^>]*>/i, `${url}: no inline <script> except the GA4 config`);
        assert.doesNotMatch(text, /\son[a-z]+="/i, `${url}: no inline handlers`);
        const named = (v: string) => `${L.name}: ${v}`;
        const open = `<button type="button" id="themeButton" class="theme-ctl" data-setting="system" data-label-system="${named(L.system)}" data-label-light="${named(L.light)}" data-label-dark="${named(L.dark)}" aria-label="${named(L.system)}" title="${named(L.system)}">`;
        assert.ok(text.includes(open), `${url}: translated System / Light / Dark names, System shown before the script runs`);
        const button = text.slice(text.indexOf(open) + open.length, text.indexOf('</button>', text.indexOf(open)));
        // Icon only: three decorative icons, one per setting, and no visible text.
        assert.deepEqual([...button.matchAll(/<svg class="ti-(\w+)" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false">/g)].map((m) => m[1]), ['system', 'light', 'dark'], url);
        assert.equal(button.replace(/<svg[\s\S]*?<\/svg>/g, ''), '', `${url}: no text in the button`);
        const footer = text.slice(text.indexOf('<footer'), text.indexOf('</footer>'));
        assert.match(footer, new RegExp(`<div class="footer-prefs"><nav class="lang-switch" aria-label="[^"]+">[\\s\\S]*?</nav>${open.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?</button></div>`), `${url}: in the footer, beside the flags`);
        const header = text.slice(text.indexOf('<header'), text.indexOf('</header>'));
        assert.ok(!/theme-ctl|themeButton|<button|<select/.test(header), `${url}: not in the header`);
        assert.match(header, new RegExp(`<div class="head-actions">\\s*<a class="btn btn-primary btn-report" href="/report[^"]*">${L.report}</a>\\s*</div>`), `${url}: the report button is in its place`);
        assert.equal(text.match(/id="themeButton"/g)?.length, 1, `${url}: one control`);
        assert.ok(!text.includes('themeToggle') && !text.includes('themeSelect'), `${url}: the old two-state toggle and the old select are gone`);
      }
    });
  }
  it('the CSP is unchanged: scripts from self plus only the GA4 tag and its config hash, styles from self only', async () => {
    assert.equal(CSP.split('; ').find((d) => d.startsWith('script-src')), SCRIPT_SRC);
    assert.equal(CSP.split('; ').find((d) => d.startsWith('style-src')), "style-src 'self'");
    assert.doesNotMatch(CSP, /unsafe-inline|nonce-/);
    assert.deepEqual(CSP.match(/'sha\d+-[^']*'/g), [`'${GTAG_INLINE_HASH}'`], 'the only hash is the GA4 config script');
    const r = await fetch(s.base + '/static/js/theme.js');
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type') ?? '', /text\/javascript/);
  });
  it('theme color: light header in the meta tag and manifest; theme.js uses the same two values', () => {
    assert.equal(THEME_COLOR, '#152334');
    assert.equal(THEME_COLOR_DARK, '#101923');
    assert.equal(MANIFEST.theme_color, THEME_COLOR);
    assert.match(SRC, /var COLOR = \{ light: '#152334', dark: '#101923' \};/);
  });
  it('the privacy page discloses the stored theme setting, translated', async () => {
    const want = {
      en: 'one setting, “spam-patterns-theme”',
      es: 'un solo ajuste, “spam-patterns-theme”',
      vi: 'một thiết lập duy nhất, “spam-patterns-theme”',
    };
    for (const [lang, s2] of Object.entries(want)) {
      const { text } = await get(s.base, `/privacy?lang=${lang}`);
      const p = /<p id="theme-pref">([^<]*)<\/p>/.exec(text)?.[1] ?? '';
      assert.ok(p.includes(s2), `${lang}: ${p}`);
    }
    assert.match(SRC, /localStorage/);
  });
  it('the service worker precaches theme.js and its revision is bumped', () => {
    const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
    assert.ok(Number(/var CACHE_REV = (\d+);/.exec(sw)![1]) >= 14, 'bumped for the dark theme (14) or later');
    assert.match(sw, /'\/static\/js\/theme\.js',/);
  });
});

// ---- dark tokens and contrast ---------------------------------------------

function block(sel: RegExp): Record<string, string> {
  const body = sel.exec(CSS)![1]!;
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1]!, m[2]!.toUpperCase()]));
}
const LIGHT = block(/:root\s*\{([^}]*)\}/);
const DARK_ONLY = block(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/);
const DARK = { ...LIGHT, ...DARK_ONLY };

describe('dark theme tokens (dual-theme kit)', () => {
  it('uses the kit dark values exactly', () => {
    assert.match(CSS, /:root\[data-theme="dark"\] \{\n  color-scheme: dark;/);
    const kit: Record<string, string> = { canvas: '#0D131C', surface: '#151E29', text: '#E2E9F2', 'text-2': '#A4B3C6', divider: '#303E50', action: '#83B4FF', navy: '#101923' };
    for (const [k, v] of Object.entries(kit)) assert.equal(DARK[k], v, `--${k}`);
    // nav strip and folder tabs
    assert.equal(DARK.strip, '#111A25');
    assert.equal(DARK['tab-bg'], '#192431');
    assert.equal(DARK['tab-active'], '#203B60');
    assert.equal(DARK['tab-border'], '#45658F');
    assert.match(CSS, /\[data-theme="dark"\] \.nav-tabs a\[aria-current\], \[data-theme="dark"\] \.nav-tabs a\[aria-current\]:hover \{ color: #B5D3FF; \}/);
    // panels, tags, empty states, samples, tracks, fills, step numbers, notices, focus
    assert.equal(DARK['panel-head'], '#192431');
    assert.match(CSS, /\[data-theme="dark"\] \.tag, \[data-theme="dark"\] \.badge \{ background: #1D2B3A; border-color: #374B62; color: #B6C6DA; \}/);
    assert.match(CSS, /\[data-theme="dark"\] \.empty-box \{ background: #111A25; border-color: #40536A; \}/);
    assert.match(CSS, /\[data-theme="dark"\] \.sample, \[data-theme="dark"\] \.scrubbed\.panel \{ border-left-color: #6386B4; \}/);
    assert.match(CSS, /\[data-theme="dark"\] \.track \{ background: #263345; \}/);
    assert.match(CSS, /\[data-theme="dark"\] \.track rect, \[data-theme="dark"\] \.bar rect \{ fill: #779FDB; \}/);
    assert.match(CSS, /\[data-theme="dark"\] \.flow-num, \[data-theme="dark"\] \.icon-box \{ background: #20344E; border-color: #405A7C; color: #A9CDFF; \}/);
    assert.match(CSS, /\[data-theme="dark"\] \.note-warn \{ background: #30291D; color: #E5C891; border-left-color: #B98B46; \}/);
    assert.equal(DARK.focus, '#A9CDFF');
    assert.equal(DARK.navy?.toLowerCase(), THEME_COLOR_DARK);
  });
  it('leaves the light theme tokens as the redesign set them', () => {
    const want: Record<string, string> = {
      canvas: '#F4F6F8', surface: '#FFFFFF', text: '#172333', 'text-2': '#647184', divider: '#D7DEE6', action: '#2458B5',
      focus: '#3977D6', strip: '#E9EDF2', 'tab-bg': '#F3F5F8', 'tab-active': '#E0EBFC', 'tab-border': '#A9BFDF', navy: '#152334',
    };
    for (const [k, v] of Object.entries(want)) assert.equal(LIGHT[k], v, `--${k}`);
    // every dark rule is scoped to the dark theme
    const darkSection = CSS.slice(CSS.indexOf('/* ---- dark theme'), CSS.indexOf('@media (forced-colors: active)'));
    for (const rule of darkSection.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((r) => r.trim()).filter(Boolean)) {
      const sel = rule.slice(0, rule.indexOf('{'));
      if (sel.trim().startsWith('--') || !sel.trim()) continue;
      for (const part of sel.split(',')) assert.match(part, /data-theme="dark"/, `unscoped dark rule: ${part.trim()}`);
    }
  });
  it('the theme control is hidden until theme.js sets data-theme', () => {
    assert.match(CSS, /\.theme-ctl \{ display: none;/);
    assert.match(CSS, /:root\[data-theme\] \.theme-ctl \{ display: inline-flex; \}/);
    assert.ok(!/theme-toggle|theme-to-(dark|light)|theme-select/.test(CSS), 'the old toggle and select rules are gone');
    // Each setting shows only its own icon.
    assert.match(CSS, /\.theme-ctl svg \{ display: none;/);
    assert.match(CSS, /\.theme-ctl\[data-setting="system"\] \.ti-system, \.theme-ctl\[data-setting="light"\] \.ti-light, \.theme-ctl\[data-setting="dark"\] \.ti-dark \{ display: block; \}/);
  });
  it('no -webkit-overflow-scrolling or flow-scroll in app.css', () => {
    assert.ok(!CSS.includes('flow-scroll'));
  });

  const t = (n: string) => (n.startsWith('#') ? n : DARK[n]!);
  const TEXT: Array<[string, string, string]> = [
    ['text', 'canvas', 'body text'], ['text', 'surface', 'panels'], ['text', 'map-bg', 'map area'], ['text', '#1D3150', 'selected table row'],
    ['text-2', 'canvas', 'meta'], ['text-2', 'surface', 'meta in panels'], ['text-2', 'tab-bg', 'inactive tab'], ['text-2', 'panel-head', 'panel index'], ['action-hover', '#253549', 'hovered tab'],
    ['action', 'canvas', 'links'], ['action', 'surface', 'links in panels'], ['action-hover', 'surface', 'hovered links'], ['action', '#1D3150', 'link in selected row'],
    ['#B5D3FF', 'tab-active', 'current tab'], ['#A9CDFF', 'seg-active', 'current view switch'], ['text', 'tint-blue', 'detail panel'], ['text', 'tint', 'samples'],
    ['#FFFFFF', '#2458B5', 'primary button'], ['#FFFFFF', '#194795', 'hovered primary button'], ['#FFFFFF', '#B02A2A', 'danger button'],
    ['err', 'err-bg', 'error notice'], ['err', 'surface', 'field error'], ['ok', 'ok-bg', 'success notice'], ['warn', 'warn-bg', 'warning'],
    ['action', 'tint-blue', 'source-confirmed badge'], ['text-2', 'tint', 'pending-review badge'],
    ['#E5C891', '#30291D', 'note-warn'], ['#B6C6DA', '#1D2B3A', 'tag'], ['#A9CDFF', '#20344E', 'step number'], ['#C9B8FF', '#241F38', 'status mark'],
    ['#8BD3AE', 'surface', 'status / check marks'], ['teal-text', 'surface', 'teal icon'],
    ['text-2', 'canvas', 'theme control icon'], ['#AEBFD4', 'navy', 'header meta'], ['#FFFFFF', 'navy', 'wordmark'],
  ];
  const NON_TEXT: Array<[string, string, string]> = [
    ['outline', 'surface', 'input borders'], ['outline', 'canvas', 'input borders on canvas'],
    ['focus', 'surface', 'focus ring'], ['focus', 'canvas', 'focus ring on canvas'], ['focus', 'tab-bg', 'focus in a tab'], ['focus', 'tab-active', 'focus in current tab'],
    ['err', 'surface', 'invalid field border'], ['action', 'tab-active', 'current tab top bar'], ['outline', 'canvas', 'theme control border'],
  ];
  for (const [fg, bg, where] of TEXT) {
    it(`dark text ${fg} on ${bg} >= 4.5:1 (${where})`, () => {
      const r = contrast(t(fg), t(bg));
      assert.ok(r >= 4.5, `${t(fg)} on ${t(bg)} = ${r.toFixed(2)}:1`);
    });
  }
  for (const [fg, bg, where] of NON_TEXT) {
    it(`dark non-text ${fg} against ${bg} >= 3:1 (${where})`, () => {
      const r = contrast(t(fg), t(bg));
      assert.ok(r >= 3, `${t(fg)} vs ${t(bg)} = ${r.toFixed(2)}:1`);
    });
  }
  it('light footer: the theme control icon and border meet AA on the light canvas too (and the hovered icon on the surface)', () => {
    assert.match(CSS, /\.theme-ctl \{[^}]*color: var\(--text-2\);[^}]*border: 1px solid var\(--outline\);/);
    assert.ok(contrast(LIGHT['text-2']!, LIGHT.canvas!) >= 4.5);
    assert.ok(contrast(LIGHT.text!, LIGHT.surface!) >= 4.5);
    assert.ok(contrast(LIGHT.outline!, LIGHT.canvas!) >= 3);
  });
});
