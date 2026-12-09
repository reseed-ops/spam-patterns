// /opt-out: "Stop it coming back" (doing what paid removal services do, for
// free) and the re-check reminder, a calendar file built in the browser
// (optout.js buildReminderIcs). The resources come from the dataset
// (data/optout-directory.json "resources") and render with their exact
// checked URLs in all three languages.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import vm from 'node:vm';
import { DICT } from '../src/i18n/index.ts';
import { t, withLang } from '../src/i18n.ts';
import { DATASET } from '../src/optout-data.ts';
import { RECHECK_FILENAME } from '../src/optout-page.ts';
import { get, startServer, type TestServer } from './helpers.ts';
import { stubGtagIn } from './ga4.ts';

const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const KEEP_OFF = DATASET.resources;

/** The HTML between <h2 id="{id}"> and the next <h2>. */
function section(html: string, id: string): string {
  const start = html.indexOf(`<h2 id="${id}">`);
  assert.ok(start > 0, `section #${id}`);
  const rest = html.slice(start + 1);
  const end = rest.indexOf('<h2 ');
  return end > 0 ? rest.slice(0, end) : rest;
}

describe('/opt-out: Stop it coming back', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('each resource renders with its text and exact links, after the after-removal sections (English)', async () => {
    const { text } = await get(s.base, '/opt-out');
    assert.ok(text.indexOf('<h2 id="exposed">') < text.indexOf('<h2 id="keep-off">Stop it coming back</h2>'));
    const html = section(text, 'keep-off');
    assert.equal(html.match(/<li id=/g)?.length, KEEP_OFF.length);
    for (const r of KEEP_OFF) {
      assert.ok(html.includes(`<li id="keep-${r.id}"><h3>${escHtml(r.name)}</h3><p>${escHtml(r.text)}</p>`), r.id);
      for (const l of r.links) assert.ok(html.includes(`<a href="${escHtml(l.url)}" rel="noopener noreferrer">${escHtml(l.label)}</a>`), `${r.id}: ${l.url}`);
    }
    assert.match(html, /Paid services cannot delete public records, court records or property records either, and neither can this page\./);
    assert.match(html, /Facebook, Instagram and X blocked our automated checks/);
    assert.match(html, /<h3 id="recheck">Check again in three months<\/h3>/);
    assert.ok(html.includes(`<a class="btn btn-secondary" id="recheck-ics" href="#recheck" download="${RECHECK_FILENAME}" hidden>Add a reminder to my calendar</a>`));
    assert.equal(text.split('https://haveibeenpwned.com/').length - 1, 1, 'HIBP linked once on the page');
  });

  for (const lang of ['es', 'vi'] as const) {
    it(`renders translated with the same links (?lang=${lang})`, async () => {
      const { text } = await get(s.base, `/opt-out?lang=${lang}`);
      const html = section(text, 'keep-off');
      assert.ok(html.startsWith(`h2 id="keep-off">${DICT['Stop it coming back']![lang]}</h2>`));
      for (const r of KEEP_OFF) {
        assert.ok(html.includes(`<li id="keep-${r.id}"><h3>${escHtml(DICT[r.name]![lang]!)}</h3><p>${escHtml(DICT[r.text]![lang]!)}</p>`), `${lang} ${r.id}`);
        for (const l of r.links) assert.ok(html.includes(`<a href="${escHtml(l.url)}" rel="noopener noreferrer">${escHtml(DICT[l.label]![lang]!)}</a>`), `${lang} ${l.url}`);
      }
      assert.ok(text.includes(`>${DICT['Add a reminder to my calendar']![lang]}</a>`));
    });
  }
});

// ---- The re-check reminder (.ics) built by optout.js ----

interface Reminder { date: string; ics: string }
const SRC = readFileSync(new URL('../public/static/js/optout.js', import.meta.url), 'utf8');
/** Load optout.js with a page language and the page's translated messages (as #optout-msgs carries them). */
function load(lang: 'en' | 'es' | 'vi' = 'en'): (now: Date) => Reminder {
  const msgs = withLang(lang, '/opt-out', null, () => ({
    'Check people-search sites again': t('Check people-search sites again'),
    'Listings come back when new data arrives. Go through the opt-out list again: ': t('Listings come back when new data arrives. Go through the opt-out list again: '),
  }));
  const msgEl = { getAttribute: () => JSON.stringify(msgs) };
  const document = { documentElement: { lang }, getElementById: (id: string) => (id === 'optout-msgs' ? msgEl : null) };
  const sandbox: Record<string, any> = { document };
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);
  return sandbox.STMOptOut.buildReminderIcs;
}

/** Parse an .ics: unfold, split lines, map property name -> value. */
function parseIcs(ics: string): { lines: string[]; props: Record<string, string> } {
  const lines = ics.replace(/\r\n /g, '').split('\r\n');
  const props: Record<string, string> = {};
  for (const l of lines) {
    const i = l.indexOf(':');
    if (i > 0) props[l.slice(0, i)] = l.slice(i + 1);
  }
  return { lines, props };
}

describe('re-check reminder (optout.js buildReminderIcs)', () => {
  const build = load();

  it('is a valid all-day calendar event three months from the day it is made', () => {
    const now = new Date(2026, 10, 25, 15, 30); // 25 Nov 2026, local time
    const r = build(now);
    assert.equal(r.date, '20270225');
    assert.ok(r.ics.endsWith('\r\n'));
    assert.ok(!/[^\r]\n/.test(r.ics), 'CRLF line endings only');
    const { lines, props } = parseIcs(r.ics);
    assert.equal(lines[0], 'BEGIN:VCALENDAR');
    assert.equal(lines.at(-2), 'END:VCALENDAR');
    assert.equal(props.VERSION, '2.0');
    assert.ok(props.PRODID);
    assert.equal(lines.filter((l) => l === 'BEGIN:VEVENT').length, 1);
    assert.equal(props['DTSTART;VALUE=DATE'], '20270225');
    assert.equal(props['DTEND;VALUE=DATE'], '20270226');
    assert.match(props.DTSTAMP!, /^\d{8}T\d{6}Z$/);
    assert.match(props.UID!, /@spampatterns\.com$/);
    assert.equal(props.SUMMARY, 'Check people-search sites again');
    assert.match(props.DESCRIPTION!, /https:\/\/spampatterns\.com\/opt-out$/);
    assert.equal(props.URL, 'https://spampatterns.com/opt-out');
    for (const l of r.ics.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, `line too long: ${l}`);
  });

  it('clamps to the end of a shorter month and crosses years', () => {
    assert.equal(build(new Date(2026, 10, 30)).date, '20270228');
    assert.equal(build(new Date(2027, 10, 30)).date, '20280229');
    assert.equal(build(new Date(2027, 11, 31)).date, '20280331');
    assert.equal(build(new Date(2026, 0, 1)).date, '20260401');
    assert.equal(parseIcs(build(new Date(2026, 10, 30)).ics).props['DTEND;VALUE=DATE'], '20270301');
  });

  for (const [lang, summary] of [
    ['es', 'Revisar otra vez los sitios de búsqueda de personas'],
    ['vi', 'Kiểm tra lại các trang tra cứu thông tin cá nhân'],
  ] as const) {
    it(`follows the page language and folds long UTF-8 lines (${lang})`, () => {
      const r = load(lang)(new Date(2026, 10, 25));
      for (const l of r.ics.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, `line too long: ${l}`);
      const { props } = parseIcs(r.ics);
      assert.equal(props.SUMMARY, summary);
      assert.equal(props.URL, `https://spampatterns.com/opt-out?lang=${lang}`);
    });
  }
});

// ---- Real browser: reminder downloads, nothing is sent ----

const PW = process.env.PLAYWRIGHT_CORE || '/tmp/stm-e2e/node_modules/playwright-core';
const CHROME = process.env.CHROME || join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
const skip = existsSync(PW) && existsSync(CHROME) ? false : 'needs playwright-core and a Chromium (set PLAYWRIGHT_CORE and CHROME)';

describe('browser: /opt-out re-check reminder', { skip }, () => {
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

  for (const lang of ['en', 'vi'] as const) {
    it(`downloads a reminder three months out, in the page language (${lang})`, async () => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true });
      const page = await context.newPage();
      const problems: string[] = [];
      page.on('console', (m: any) => {
        if ((m.type() === 'error' || m.type() === 'warning') && !/Service Worker registration blocked by Playwright/.test(m.text())) problems.push(m.text());
      });
      page.on('pageerror', (e: Error) => problems.push(e.message));
      await page.goto(s.base + '/opt-out' + (lang === 'en' ? '' : `?lang=${lang}`));
      await page.waitForSelector('#recheck-ics:not([hidden])');
      assert.equal(await page.isVisible('#keep-off-list'), true);
      seen.length = 0;
      const [download] = await Promise.all([page.waitForEvent('download'), page.click('#recheck-ics')]);
      assert.equal(download.suggestedFilename(), RECHECK_FILENAME);
      const { props } = parseIcs(readFileSync(await download.path(), 'utf8'));
      const now = new Date();
      const want = new Date(now.getFullYear(), now.getMonth() + 3, Math.min(now.getDate(), new Date(now.getFullYear(), now.getMonth() + 4, 0).getDate()));
      assert.equal(props['DTSTART;VALUE=DATE'], `${want.getFullYear()}${String(want.getMonth() + 1).padStart(2, '0')}${String(want.getDate()).padStart(2, '0')}`);
      if (lang === 'vi') assert.equal(props.SUMMARY, 'Kiểm tra lại các trang tra cứu thông tin cá nhân');
      assert.deepEqual(seen, [], 'the reminder makes no request to the server');
      assert.deepEqual(problems, []);
      await context.close();
    });
  }
});
