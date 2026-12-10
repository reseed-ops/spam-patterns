// Astra's UX review (Dec 3, 2026), the seven findings:
//   1. what filing accomplishes, beside the first report button (home hero)
//   2. what reaches the server before the preview, beside the preview button
//   3. /opt-out: search first (covered in test/optout.test.ts and the browser
//      test in test/optout-directory.test.ts)
//   4. empty states with a way forward (Patterns, Data; the directory's
//      "Clear filters and keep search" is in test/optout.test.ts)
//   5. header language control and narrow-screen Menu; since the Dec 10
//      header rework the header has neither: plain tabs always shown, the
//      language flags in the footer (markup in test/i18n.test.ts and
//      test/nav-tabs.test.ts; the 390px layout below)
//   6. deletion and aggregate counting on the privacy and delete pages
//   7. System / Light / Dark (theme.js in test/theme.test.ts; the real
//      control, now an icon-only button in the footer, in a browser below)
// Every copy check runs in English, Spanish and Vietnamese.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { DICT } from '../src/i18n/index.ts';
import { HERO_WHY_TEXT, LOST_CODE_TEXT, NOT_A_COMPLAINT_TEXT, PREVIEW_NOTE_TEXT, RECEIPT_NOTE_TEXT, VISIT_COUNT_TEXT } from '../src/pages.ts';
import { PATTERN_THRESHOLD } from '../src/patterns.ts';
import { get, startServer, type TestServer } from './helpers.ts';
import { stubGtagIn } from './ga4.ts';

type Lang = 'en' | 'es' | 'vi';
const LANGS: Lang[] = ['en', 'es', 'vi'];
const q = (lang: Lang, path: string) => (lang === 'en' ? path : `${path}${path.includes('?') ? '&' : '?'}lang=${lang}`);
/** The text for a dictionary key in a language. */
const tr = (key: string, lang: Lang) => {
  if (lang === 'en') return key;
  const v = DICT[key]?.[lang];
  assert.ok(v && v !== key, `${lang} translation for: ${key.slice(0, 60)}`);
  return v;
};
/** Same-site links in a translated page carry ?lang=. */
const localized = (html: string, lang: Lang) => (lang === 'en' ? html : html.replace(/href="(\/[^"#]*)(#[^"]*)?"/g, (_m, p: string, h = '') => `href="${p}?lang=${lang}${h}"`));

describe('UX review: copy in every language', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('1. home hero: what filing does, beside the first report button, then the carrier/regulator line and the privacy essentials', async () => {
    assert.equal(PATTERN_THRESHOLD, 3, 'the hero says "three eligible matching reports"');
    assert.match(HERO_WHY_TEXT, /three eligible matching reports trigger maintainer review/);
    for (const lang of LANGS) {
      const { text } = await get(s.base, q(lang, '/'));
      const main = text.slice(text.indexOf('<main'), text.indexOf('</main>'));
      const hero = main.slice(main.indexOf('<div class="hero-cta">'), main.indexOf('</div>\n</div>', main.indexOf('<div class="hero-cta">')));
      assert.ok(hero.length > 0, `${lang}: hero entry point`);
      // The first report button in the page body is the hero's, and the explanation sits right beside it.
      const firstBtn = main.indexOf('href="/report');
      assert.ok(firstBtn > main.indexOf('<div class="hero-cta">') && firstBtn < main.indexOf('id="hero-why"'), `${lang}: button first, explanation beside it`);
      assert.ok(main.indexOf('<div class="hero-cta">') < main.indexOf('class="kpis"'), `${lang}: above the figures`);
      const why = main.indexOf(`<p id="hero-why">${tr(HERO_WHY_TEXT, lang)}</p>`);
      const not = main.indexOf(`<p class="meta" id="hero-not-complaint">${tr(NOT_A_COMPLAINT_TEXT, lang)}</p>`);
      assert.ok(why > 0, `${lang}: what filing does`);
      assert.ok(not > why, `${lang}: the carrier and regulator line directly underneath`);
      assert.ok(main.indexOf('id="hero-privacy"') > not, `${lang}: privacy essentials in the entry point`);
      // The longer processing explanation stays lower on the page.
      assert.ok(main.indexOf('id="how-h"') > main.indexOf('id="hero-privacy"'), `${lang}: processing pipeline below`);
    }
  });

  it('2. report page: the preview disclosure and the receipt sit beside the preview button, in every language', async () => {
    for (const lang of LANGS) {
      const { text } = await get(s.base, q(lang, '/report'));
      const details = text.slice(text.indexOf('<section data-step="details"'), text.indexOf('</section>', text.indexOf('<section data-step="details"')));
      const note = `<div class="notice notice-info preview-note" id="preview-note">\n<p>${tr(PREVIEW_NOTE_TEXT, lang)}</p>\n<p>${tr(RECEIPT_NOTE_TEXT, lang)}</p>\n</div>\n<button class="btn btn-primary" type="submit" aria-describedby="preview-note">`;
      assert.ok(details.includes(note), `${lang}: disclosure directly before the preview (Review report) button and tied to it`);
      const review = text.slice(text.indexOf('<section data-step="review"'), text.indexOf('</section>', text.indexOf('<section data-step="review"')));
      assert.ok(review.includes(`<p class="meta" id="file-receipt-note">${tr(RECEIPT_NOTE_TEXT, lang)}</p>\n<button class="btn btn-primary" type="button" id="file-btn" aria-describedby="file-receipt-note">`), `${lang}: receipt beside File this report`);
    }
    assert.match(PREVIEW_NOTE_TEXT, /^Your screenshot stays on this device\. To prepare the preview, we send the message text and sender number for scrubbing\. The report is saved when you choose <strong>File this report<\/strong>\.$/);
    assert.match(RECEIPT_NOTE_TEXT, /private receipt code/);
    assert.match(RECEIPT_NOTE_TEXT, /delete the report/);
    // Copy only: the preview still sends the text and number to /api/preview, as disclosed.
    const js = readFileSync(new URL('../public/static/js/report.js', import.meta.url), 'utf8');
    assert.match(js, /\/api\/preview/);
  });

  it('4. Patterns: the empty pilot status comes first, with the fictional example and a report link', async () => {
    for (const lang of LANGS) {
      const { text } = await get(s.base, q(lang, '/patterns'));
      const prose = text.slice(text.indexOf('<div class="prose">'), text.indexOf('</main>'));
      assert.ok(prose.startsWith('<div class="prose">\n<div class="empty-box" id="patterns-empty">'), `${lang}: status right under the introduction`);
      const empty = prose.slice(0, prose.indexOf('</figure>'));
      assert.ok(empty.includes(localized('<a class="btn btn-primary" href="/report">', lang)), `${lang}: report link`);
      assert.ok(empty.includes(tr('Report a spam text', lang)), `${lang}: report link text`);
      assert.ok(empty.includes(tr('<span class="example-label">Illustrative example</span> What a published script looks like after scrubbing. This is made up, not a real report.', lang)), `${lang}: labeled fictional example`);
      assert.ok(empty.includes('[phone number removed]') || empty.includes('class="scrubbed sample"'), `${lang}: scrubbed example`);
      // Before the review policy, the correction line and the match-tier list.
      assert.ok(prose.indexOf('</figure>') < prose.indexOf('<ul class="meta">'), `${lang}: before the policy text`);
    }
  });

  it('4. Data: "View current report counts" links to the dashboard from the no-release notice', async () => {
    for (const lang of LANGS) {
      const { text } = await get(s.base, q(lang, '/data'));
      const notice = text.slice(text.indexOf('aria-labelledby="scope-h"'), text.indexOf('</section>', text.indexOf('aria-labelledby="scope-h"')));
      assert.ok(notice.includes(`${localized('<a href="/">', lang)}${tr('View current report counts', lang)}`), `${lang}: dashboard link`);
    }
  });

  it('6. privacy: both counting dimensions (page and interface language), kept apart from the hosting logs', async () => {
    assert.match(VISIT_COUNT_TEXT, /by page \(which page was viewed\) and by interface language \(English, Spanish or Vietnamese/);
    for (const lang of LANGS) {
      const { text } = await get(s.base, q(lang, '/privacy'));
      const p = /<p id="visit-count">([\s\S]*?)<\/p>/.exec(text)![1]!;
      assert.ok(p.includes(tr(VISIT_COUNT_TEXT, lang)), `${lang}: counting text (its only link, /stats, never takes ?lang=)`);
      assert.ok(p.includes('href="#hosting-logs"'), `${lang}: points at the separate hosting-log disclosure`);
      assert.match(text, /<p id="hosting-logs">/);
      assert.ok(text.indexOf('<p id="visit-count">') < text.indexOf('<p id="hosting-logs">'));
    }
    // The language dimension is named in each language.
    assert.match(DICT[VISIT_COUNT_TEXT]!.es, /idioma de la interfaz/);
    assert.match(DICT[VISIT_COUNT_TEXT]!.vi, /ngôn ngữ giao diện/);
  });

  it('6. deletion: the receipt is the self-service route, and the privacy and delete pages say the same about a lost code', async () => {
    for (const lang of LANGS) {
      const priv = (await get(s.base, q(lang, '/privacy'))).text;
      const sec = priv.slice(priv.indexOf('<h2 id="deletion">'), priv.indexOf('<h2 id="contest">'));
      assert.ok(sec.includes(localized('<a href="/delete">', lang)), `${lang}: the delete page is the self-service route`);
      assert.match(sec, /<p id="lost-receipt">/);
      assert.ok(sec.includes('href="#contest"') && sec.includes('href="mailto:'), `${lang}: what support can do, and how to reach it`);
      const del = (await get(s.base, q(lang, '/delete'))).text;
      const lost = /<p class="meta" id="lost-code">([\s\S]*?)<\/p>/.exec(del)![1]!;
      assert.ok(lost.includes('href="mailto:'), `${lang}: the delete page names the same contact`);
      assert.ok(!/or an email to/.test(del), `${lang}: no email route for deleting a single report`);
    }
    assert.ok(!/only way to delete/.test((await get(s.base, '/privacy')).text), 'no longer says "only way"');
    assert.match(LOST_CODE_TEXT, /Support cannot find or delete a report without it/);
  });
});

// ---- Real browser: the 390px header, the Menu, the language control and the theme control ----

const PW = process.env.PLAYWRIGHT_CORE || '/tmp/stm-e2e/node_modules/playwright-core';
const CHROME = process.env.CHROME || join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
const skip = existsSync(PW) && existsSync(CHROME) ? false : 'needs playwright-core and a Chromium (set PLAYWRIGHT_CORE and CHROME)';

describe('browser: header, tabs and footer controls (UX review 5 and 7)', { skip }, () => {
  let s: TestServer;
  let browser: any;
  const seen: string[] = [];
  before(async () => {
    s = await startServer();
    s.server.on('request', (req) => seen.push(`${req.method} ${req.url}`));
    const { chromium } = createRequire(import.meta.url)(PW);
    // Serve a stand-in for the GA4 gtag.js: no live Google script or hits from tests (test/ga4.ts).
    browser = stubGtagIn(await chromium.launch({ executablePath: CHROME, headless: true }));
  });
  after(async () => {
    await browser?.close();
    await s?.close();
  });
  const watch = (page: any) => {
    const problems: string[] = [];
    page.on('console', (m: any) => {
      if ((m.type() === 'error' || m.type() === 'warning') && !/Service Worker registration blocked by Playwright/.test(m.text())) problems.push(m.text());
    });
    page.on('pageerror', (e: Error) => problems.push(e.message));
    return problems;
  };

  // Every main-nav tab is square (no rounded corner) and 32px tall; the current tab keeps its 3px blue (#2458B5) top bar.
  const tabShape = async (page: any) => {
    const shapes: { h: number; radius: string; current: boolean; shadow: string }[] = await page.$$eval('.nav-tabs a', (as: any[]) => as.map((a) => {
      const cs = (globalThis as any).getComputedStyle(a);
      return { h: a.getBoundingClientRect().height, radius: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomLeftRadius, cs.borderBottomRightRadius].join(' '), current: a.hasAttribute('aria-current'), shadow: cs.boxShadow };
    }));
    assert.equal(shapes.length, 5);
    for (const t of shapes) {
      assert.equal(t.radius, '0px 0px 0px 0px', 'square tab corners');
      assert.equal(t.h, 32, `tab height ${t.h}px`);
    }
    const cur = shapes.filter((t) => t.current);
    assert.equal(cur.length, 1, 'one current tab');
    assert.match(cur[0]!.shadow, /^rgb\(36, 88, 181\) 0px 3px 0px 0px inset$/, `current tab top bar: ${cur[0]!.shadow}`);
  };

  for (const lang of LANGS) {
    it(`390px (${lang}): header no taller than 133px, plain square 32px tabs always shown (no Menu), report button kept, controls in the footer, nothing overflows`, async () => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      const page = await context.newPage();
      const problems = watch(page);
      await page.goto(s.base + q(lang, '/opt-out'));
      const h: number = await page.evaluate('document.querySelector(".site-header").getBoundingClientRect().height');
      assert.ok(h <= 133, `header ${h}px at 390px`);
      assert.equal(await page.isVisible('.nav-tabs'), true, 'tab row shown');
      await tabShape(page);
      assert.equal(await page.locator('.site-header details, .site-header select, .site-header button, .nav-menu, .lang-menu').count(), 0, 'no Menu, language menu or theme control in the header');
      assert.equal(await page.isVisible('.site-header .btn-report'), true, 'report button visible');
      // Every tab is reachable: the row scrolls sideways inside itself, so the last tab can be brought into view.
      const tabs: string[] = await page.$$eval('.nav-tabs a', (as: any[]) => as.map((a) => a.getAttribute('href')));
      assert.deepEqual(tabs.map((l) => l.replace(/\?lang=\w+/, '')), ['/', '/patterns', '/data', '/privacy', '/opt-out']);
      const last: number[] = await page.evaluate('(() => { const row = document.querySelector(".nav-row"); row.scrollLeft = row.scrollWidth; const r = document.querySelector(".nav-tabs a:last-child").getBoundingClientRect(); return [r.left, r.right]; })()');
      assert.ok(last[0]! >= 0 && last[1]! <= 390, `last tab in view after scrolling the row to its end: ${last}`);
      // The footer holds the language flags and the icon-only theme control.
      assert.equal(await page.locator('.site-footer .lang-switch a').count(), 3);
      assert.equal(await page.isVisible('.site-footer #themeButton'), true, 'theme control visible in the footer');
      const overflow: number = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth');
      assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);
      assert.deepEqual(problems, []);
      await context.close();
    });
  }

  it('desktop: the tab row shows with square 32px tabs and there is no Menu; the footer flags switch language', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const page = await context.newPage();
    const problems = watch(page);
    await page.goto(s.base + '/data');
    assert.equal(await page.isVisible('.nav-tabs'), true);
    assert.equal(await page.locator('.nav-menu, .lang-menu, .site-header details').count(), 0);
    await tabShape(page);
    await Promise.all([page.waitForNavigation(), page.click('.site-footer .lang-switch a[hreflang="vi"]')]);
    assert.equal(new URL(page.url()).search, '?lang=vi');
    assert.equal(await page.getAttribute('html', 'lang'), 'vi');
    assert.equal(await page.getAttribute('.site-footer .lang-switch a[hreflang="vi"]', 'aria-current'), 'true');
    assert.deepEqual(problems, []);
    await context.close();
  });

  for (const scheme of ['light', 'dark'] as const) {
    it(`theme control (system ${scheme}): footer icon button shows System, Dark/Light are saved and win, System clears the saved choice`, async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme, serviceWorkers: 'block' });
      const page = await context.newPage();
      const problems = watch(page);
      await page.goto(s.base + '/');
      const theme = () => page.evaluate('document.documentElement.getAttribute("data-theme")');
      const saved = () => page.evaluate('localStorage.getItem("spam-patterns-theme")');
      const shown = () => page.getAttribute('#themeButton', 'data-setting');
      // Click the button until it shows v (it steps System, Light, Dark).
      const pick = async (v: string) => {
        for (let i = 0; i < 3 && (await shown()) !== v; i++) await page.click('#themeButton');
        assert.equal(await shown(), v);
      };
      // The only visible icon is the current setting's; the button has no text, only a name.
      const icons = () => page.$$eval('#themeButton svg', (sv: any[]) => sv.filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.getAttribute('class')));
      assert.equal(await page.locator('.site-footer #themeButton').count(), 1, 'in the footer');
      assert.equal(await page.textContent('#themeButton'), '');
      assert.equal(await shown(), 'system');
      assert.deepEqual(await icons(), ['ti-system']);
      assert.equal(await page.getAttribute('#themeButton', 'aria-label'), 'Color theme: System');
      assert.equal(await theme(), scheme);
      const other = scheme === 'light' ? 'dark' : 'light';
      await pick(other);
      assert.deepEqual(await icons(), [`ti-${other}`]);
      assert.equal(await page.getAttribute('#themeButton', 'aria-label'), `Color theme: ${other === 'dark' ? 'Dark' : 'Light'}`);
      assert.equal(await theme(), other);
      assert.equal(await saved(), other);
      await page.reload();
      assert.equal(await theme(), other, 'saved choice survives a reload');
      assert.equal(await shown(), other, 'and is shown as selected');
      await page.waitForLoadState('networkidle');
      seen.length = 0;
      await pick('system');
      assert.equal(await saved(), null, 'System removes the saved choice');
      assert.equal(await theme(), scheme, 'and follows the system again');
      // Late icon or manifest loads from the reload are not the theme's doing.
      assert.deepEqual(seen.filter((r) => !/^GET \/(static\/|manifest\.webmanifest|favicon)/.test(r)), [], 'changing the theme makes no request');
      await page.emulateMedia({ colorScheme: other });
      // Polled with evaluate: waitForFunction(string) needs eval, which the CSP
      // blocks, so it threw at once and the check below raced the change.
      for (let i = 0; i < 30 && (await theme()) !== other; i++) await page.waitForTimeout(100);
      assert.equal(await theme(), other, 'live system changes are followed again');
      await page.reload();
      assert.equal(await shown(), 'system');
      assert.deepEqual(problems, []);
      await context.close();
    });
  }
});
