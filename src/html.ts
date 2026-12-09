// Tiny HTML helpers. Everything interpolated goes through esc().

import { LANGS, LANG_LOCALE, LANG_NAME, currentLang, currentRequest, localizeLinks, t, type Lang } from './i18n.ts';

export function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Browser UI color: the midnight-navy header (--navy), so the browser chrome
 * continues it. /static/js/theme.js switches the meta tag to THEME_COLOR_DARK
 * in the dark theme; the manifest keeps the light value (one value per app).
 */
export const THEME_COLOR = '#152334';
/** The dark theme's header (--navy in :root[data-theme="dark"]). */
export const THEME_COLOR_DARK = '#101923';
/** Page background for the installed app's splash screen (--canvas). */
export const BACKGROUND_COLOR = '#F4F6F8';

/** Optional page-hero band shown above the content (presentation only). */
export interface PageHero {
  /** Short uppercase kicker above the title (left out when empty). */
  kicker: string;
  /** Breadcrumb trail shown instead of the kicker; the last item is this page. */
  breadcrumb?: string[];
  /** Page title (becomes the page's h1). */
  title: string;
  /** Already-escaped HTML placed under the title (lead paragraph, dates). */
  html?: string;
}

/** Canonical origin of the official instance (sitemap.xml and robots.txt). */
export const SITE_ORIGIN = 'https://spampatterns.com';

/**
 * A schema.org node, written in the same shape as JSON-LD ("@type" plus
 * properties). It is rendered as microdata, not as a JSON-LD script block,
 * because pages must carry no inline <script> (see the CSP and the hygiene
 * tests). Every value must restate content the page visibly shows.
 */
export interface SchemaNode {
  '@type': string;
  [prop: string]: string | number | SchemaNode | Array<string | SchemaNode>;
}

/** Visible text of an HTML fragment built with esc(): tags dropped, entities decoded, spacing collapsed. */
export function textOf(html: string): string {
  return html
    .replace(/<\/?(?:p|li|ul|ol|h[1-6]|div|dt|dd|dl|br|table|tr|td|th)\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Render a schema.org node as microdata: nested itemscopes and <meta itemprop> values. */
export function microdata(node: SchemaNode, itemprop?: string): string {
  const props = Object.entries(node)
    .filter(([k]) => k !== '@type')
    .flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, x] as const) : [[k, v] as const]))
    .map(([k, v]) => (typeof v === 'object' ? microdata(v, k) : `<meta itemprop="${esc(k)}" content="${esc(v)}">`))
    .join('');
  const prop = itemprop ? ` itemprop="${esc(itemprop)}"` : '';
  return `<div${prop} itemscope itemtype="https://schema.org/${esc(node['@type'])}">${props}</div>`;
}

export interface LayoutOptions {
  title: string;
  /** Full <title> text when it should not be "{title} · Spam Patterns". */
  docTitle?: string;
  path: string;
  body: string;
  demo: boolean;
  scripts?: string[];
  description?: string;
  hero?: PageHero;
  /** The body brings its own full-width sections and .wrap containers. */
  fullBleed?: boolean;
  /** Structured data for this page (rendered as hidden microdata at the end of <main>). */
  schema?: SchemaNode;
}

/** Original line-art icons for cards (decorative; aria-hidden). */
export const ICON = {
  image: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="m5 18 5-5 3 3 2.5-2.5L19.5 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  type: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 10h9M7.5 13.5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
} as const;

/**
 * Main navigation: folder tabs, in this order. Each tab owns its own path,
 * any path below it (/patterns/<id>), and the extra sections listed here
 * (the resource guides sit under "Opt out & resources").
 */
export const NAV: Array<{ href: string; label: string; also?: string[] }> = [
  { href: '/', label: 'Overview' },
  { href: '/patterns', label: 'Patterns' },
  { href: '/data', label: 'Data' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/opt-out', label: 'Opt out & resources', also: ['/junk-mail', '/scams'] },
];

const FOOT: Array<[string, string]> = [
  ['/privacy', 'Privacy & threat model'],
  ['/junk-mail', 'Stop junk mail'],
  ['/scams', 'Scams'],
  ['/methodology', 'Methodology'],
  ['/delete', 'Delete a report'],
  ['/project', 'Self-host & contribute'],
  ['https://github.com/reseed-ops/spam-patterns', 'GitHub'],
  ['https://reseed.net', 'More Reseed apps'],
];

/**
 * Which tab a path belongs to, and how: "page" when the path is the tab's
 * own page, "location" when it is a page inside that tab's section
 * (/patterns/<id>, /junk-mail, /scams). Pages outside every section
 * (/report, /methodology, /project, /delete, errors) select no tab.
 */
export function navCurrent(href: string, path: string): 'page' | 'location' | null {
  const tab = NAV.find((n) => n.href === href);
  if (!tab) return null;
  if (path === href) return 'page';
  if (href !== '/' && path.startsWith(href + '/')) return 'location';
  if (tab.also?.some((a) => path === a || path.startsWith(a + '/'))) return 'location';
  return null;
}

function navLink(n: (typeof NAV)[number], path: string): string {
  const cur = navCurrent(n.href, path);
  return `<a href="${n.href}"${cur ? ` aria-current="${cur}"` : ''}>${esc(t(n.label))}</a>`;
}

/** The logo mark: a bordered square holding a 3 x 3 grid of bars (logo.svg). */
export const LOGO_IMG = (size: number) => `<img class="logo" src="/static/img/logo.svg" alt="" width="${size}" height="${size}">`;

/**
 * Original, simplified flag drawings. Each sits alone inside a link whose
 * aria-label names the language, so the drawing itself is never announced.
 */
export const FLAG_SVG: Record<Lang, string> = {
  // United States: 13 stripes and a blue canton with rows of stars (dots at this size).
  en: `<svg viewBox="0 0 30 20" width="30" height="20" focusable="false"><rect width="30" height="20" fill="#FFFFFF"/>${[0, 2, 4, 6, 8, 10, 12]
    .map((i) => `<rect y="${((i * 20) / 13).toFixed(2)}" width="30" height="${(20 / 13).toFixed(2)}" fill="#B22234"/>`)
    .join('')}<rect width="13" height="${((7 * 20) / 13).toFixed(2)}" fill="#3C3B6E"/><g fill="#FFFFFF">${[1.8, 4.6, 7.4, 10.2]
    .flatMap((y, r) => (r % 2 ? [3.2, 6.4, 9.6] : [1.6, 4.8, 8, 11.2]).map((x) => `<circle cx="${x}" cy="${y}" r=".7"/>`))
    .join('')}</g></svg>`,
  // Spain: red, yellow (double height), red; the coat of arms is left out at this size.
  es: `<svg viewBox="0 0 30 20" width="30" height="20" focusable="false"><rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/></svg>`,
  // Vietnam: red field, centered yellow five-pointed star.
  vi: `<svg viewBox="0 0 30 20" width="30" height="20" focusable="false"><rect width="30" height="20" fill="#DA251D"/><polygon fill="#FFCD00" points="15,4 16.35,8.14 20.71,8.15 17.19,10.71 18.53,14.85 15,12.3 11.47,14.85 12.81,10.71 9.29,8.15 13.65,8.14"/></svg>`,
};

/** The theme settings the header control offers, in order (theme.js uses the same values). */
export const THEME_CHOICES: Array<[string, string]> = [
  ['system', 'System'],
  ['light', 'Light'],
  ['dark', 'Dark'],
];

/**
 * Theme control for the header: System, Light or Dark, labeled in the page
 * language. The select shows the current setting; /static/js/theme.js sets
 * its value, applies a change and stores it (System removes the stored
 * choice). Hidden until theme.js has set data-theme (without scripts the site
 * stays light).
 */
export function themeControl(): string {
  const opts = THEME_CHOICES.map(([v, l]) => `<option value="${v}"${v === 'system' ? ' selected' : ''}>${esc(t(l))}</option>`).join('');
  return `<label class="theme-ctl hd-ctl"><span class="visually-hidden">${esc(t('Color theme'))}</span><span class="hd-ico" aria-hidden="true">◐</span><select id="themeSelect" class="theme-select">${opts}</select></label>`;
}

/**
 * Header language control: a disclosure whose list names each language in
 * that language (English, Español, Tiếng Việt). The links are the same
 * ?lang= links as the footer flags, so it works without scripts.
 */
export function langMenu(path: string): string {
  const cur = currentLang();
  const links = LANGS.map(
    (l) => `<a href="${esc(pageUrl(l, path))}" hreflang="${l}" lang="${l}"${l === cur ? ' aria-current="true"' : ''}>${esc(LANG_NAME[l])}</a>`,
  ).join('');
  return `<details class="hd-drop lang-menu"><summary class="hd-ctl"><span class="visually-hidden">${esc(t('Language'))}: </span><span class="hd-ico" aria-hidden="true">${GLOBE_SVG}</span><span class="lang-name">${esc(LANG_NAME[cur])}</span><span class="lang-code" aria-hidden="true">${cur.toUpperCase()}</span></summary><nav class="hd-pop" aria-label="${esc(t('Language'))}">${links}</nav></details>`;
}

/**
 * Narrow-screen Menu: every main destination in a disclosure. app.css shows
 * it only where the folder-tab strip is hidden (760px and narrower); the
 * report button stays in the header beside it.
 */
function navMenu(path: string): string {
  return `<details class="hd-drop nav-menu"><summary class="hd-ctl"><span class="hd-ico" aria-hidden="true">☰</span>${esc(t('Menu'))}</summary><nav class="hd-pop" aria-label="${esc(t('Main (mobile)'))}">${NAV.map((n) => navLink(n, path)).join('')}</nav></details>`;
}

const GLOBE_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" focusable="false"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1.5 8h13M8 1.5c2 2 2.8 4.2 2.8 6.5S10 12.5 8 14.5M8 1.5C6 3.5 5.2 5.7 5.2 8S6 12.5 8 14.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

/** This page's URL (request path and query, lang replaced). */
function pageUrl(lang: Lang | null, path: string): string {
  const req = currentRequest();
  const q = new URLSearchParams(req?.query ?? undefined);
  if (lang) q.set('lang', lang);
  const s = q.toString();
  return `${req?.path ?? path}${s ? `?${s}` : ''}`;
}

/**
 * The language switcher: three flag links to this page with ?lang=, the
 * current one marked aria-current. English links carry ?lang=en too, so the
 * choice overrides a stored Spanish or Vietnamese preference (lang.js).
 */
export function langSwitcher(path: string): string {
  const cur = currentLang();
  const links = LANGS.map(
    (l) =>
      `<a href="${esc(pageUrl(l, path))}" hreflang="${l}" lang="${l}" aria-label="${esc(LANG_NAME[l])}" title="${esc(LANG_NAME[l])}"${l === cur ? ' aria-current="true"' : ''}>${FLAG_SVG[l]}</a>`,
  ).join('');
  return `<nav class="lang-switch" aria-label="${esc(t('Language'))}">${links}</nav>`;
}

/** hreflang alternates for this page (English has no parameter) plus x-default. */
export function hreflangLinks(path: string): string {
  const base = SITE_ORIGIN + (currentRequest()?.path ?? path);
  const alt = (hl: string, l: Lang) => `<link rel="alternate" hreflang="${hl}" href="${esc(l === 'en' ? base : `${base}?lang=${l}`)}">`;
  return [...LANGS.map((l) => alt(l, l)), alt('x-default', 'en')].join('\n');
}

export function layout(o: LayoutOptions): string {
  const nav = NAV.map((n) => navLink(n, o.path)).join('');
  const scripts = (o.scripts ?? []).map((s) => `<script src="${esc(s)}" defer></script>`).join('');
  const lang = currentLang();
  // localizeLinks: in Spanish or Vietnamese, every same-site link keeps ?lang=.
  return localizeLinks(`<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(o.docTitle ?? `${o.title} · Spam Patterns`)}</title>
<meta name="description" content="${esc(o.description ?? t('Report spam texts anonymously and see shared script patterns, with privacy built in.'))}">
${hreflangLinks(o.path)}
<meta name="theme-color" content="${THEME_COLOR}">
<link rel="stylesheet" href="/static/css/app.css">
<script src="/static/js/theme.js"></script>
<link rel="icon" href="/static/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/static/icons/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/static/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<script src="/static/js/lang.js"></script>
<script src="/static/js/pwa.js" defer></script>
${scripts}
<script async src="https://www.googletagmanager.com/gtag/js?id=G-Y349HX1TB2"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-Y349HX1TB2');
</script>
</head>
<body>
<a class="skip" href="#main">${esc(t('Skip to content'))}</a>
<header class="site-header">
  <div class="header-bar"><div class="wrap header-row">
    <a class="wordmark" href="/">${LOGO_IMG(36)}Spam Patterns</a>
    <p class="headmeta"><span>${esc(t('Public research / pilot'))}</span></p>
    ${navMenu(o.path)}
    <div class="head-actions">
      ${langMenu(o.path)}
      ${themeControl()}
      <a class="btn btn-primary btn-report" href="/report">${esc(t('Report a spam text'))}</a>
    </div>
  </div></div>
  <nav class="nav-tabs" aria-label="${esc(t('Main'))}"><div class="wrap nav-row">${nav}</div></nav>
</header>
${
  o.demo
    ? `<div class="demo-banner" role="note"><div class="wrap">${t('<strong>Demo instance.</strong> This site is not collecting public reports yet. Data shown here is synthetic or test data and may be reset at any time.')}</div></div>`
    : ''
}
<main id="main" tabindex="-1">
${
  o.hero
    ? `<div class="page-hero"><div class="wrap"><div class="page-hero-inner">
${
      o.hero.breadcrumb?.length
        ? `<nav class="breadcrumb eyebrow" aria-label="${esc(t('Breadcrumb'))}"><ol>${o.hero.breadcrumb
            .map((b, i, all) => `<li${i === all.length - 1 ? ' aria-current="page"' : ''}>${esc(b)}</li>`)
            .join('')}</ol></nav>`
        : o.hero.kicker
          ? `<p class="eyebrow">${esc(o.hero.kicker)}</p>`
          : ''
    }
<h1>${esc(o.hero.title)}</h1>
${o.hero.html ?? ''}
</div></div></div>
`
    : ''
}${o.fullBleed ? o.body : `<div class="wrap main-content">
${o.body}
</div>`}${o.schema ? `\n<div hidden>${microdata(o.schema)}</div>` : ''}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <a class="footer-brand" href="/">${LOGO_IMG(28)}Spam Patterns</a>
      <nav aria-label="${esc(t('Footer'))}">${FOOT.map((f) => `<a href="${f[0]}">${esc(t(f[1]))}</a>`).join('')}</nav>
    </div>
    ${langSwitcher(o.path)}
    <p class="meta footer-legal">${esc(t('Spam Patterns is a project of Reseed LLC. Reports are voluntary submissions. A listing is not an allegation against any person or business. Counts visits and filed reports in total, nothing about you.'))}</p>
  </div>
</footer>
</body>
</html>`, lang);
}

const CLAIMED_ORIGIN_TEXT =
  '<strong>Claimed origin, not evidence of location.</strong> This view groups reports by the displayed sender’s area code. Sender numbers can be spoofed. A city named in a message is recorded separately.';

/** The claimed-origin caveat, in the current language. */
export function claimedOriginWarning(): string {
  return `<aside class="geo-warning" role="note" aria-label="${esc(t('Claimed origin'))}"><p>${t(CLAIMED_ORIGIN_TEXT)}</p></aside>`;
}

/** The caveat as it renders in English. */
export const CLAIMED_ORIGIN_WARNING = `<aside class="geo-warning" role="note" aria-label="Claimed origin"><p>${CLAIMED_ORIGIN_TEXT}</p></aside>`;

/** A UTC day ("2026-11-25") as a short date in the current language. */
export function fmtDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  return dt.toLocaleDateString(LANG_LOCALE[currentLang()], { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
