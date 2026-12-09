// /opt-out additions (Dec 2026): "Start here: find your own listings" with an
// in-browser findings list (public/static/js/tracker.js), the Google Refresh
// Outdated Content entry, and three short sections after removal: AI chat
// history, asking companies what they deleted, and data already exposed.
// Three layers, as in test/optout-footprint.test.ts:
//   1. tracker.js loaded directly (pure functions, storage, translations);
//   2. the server-rendered page in en, es and vi;
//   3. a real browser (playwright-core + Chromium, skipped without them):
//      add a row, keep it after a reload, remove it; nothing reaches the server.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import vm from 'node:vm';
import { ENTRIES } from '../src/optout-data.ts';

const OUTDATED_CONTENT_URL = ENTRIES.find((e) => e.id === 'google-outdated')!.official_url!;
import { get, startServer, type TestServer } from './helpers.ts';
import { stubGtagIn } from './ga4.ts';

const SRC = readFileSync(new URL('../public/static/js/tracker.js', import.meta.url), 'utf8');
const OPTOUT_SRC = readFileSync(new URL('../public/static/js/optout.js', import.meta.url), 'utf8');

interface Row { site: string; url: string; data: string; route: string; checked: string }
interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
interface Api {
  KEY: string;
  MAX: number;
  validate(i: Partial<Row>): Record<string, string>;
  makeRow(i: unknown): Row | null;
  nextCheck(day: string): string;
  load(s?: Store): Row[];
  save(list: Row[], s?: Store): boolean;
}

function load(lang: string | null = null): Api {
  const sandbox: Record<string, unknown> = {};
  if (lang !== null) sandbox.document = { documentElement: { lang }, getElementById: () => null };
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);
  return sandbox.STMTracker as Api;
}

function memStore(): Store & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
}

const T = load();
const row = { site: 'Spokeo', url: 'https://www.spokeo.com/Avery-Example/p1', data: 'address, phone', route: 'web form', checked: '2026-12-02' };

describe('findings list (tracker.js)', () => {
  it('validates the site, an optional http(s) URL and a real date', () => {
    assert.deepEqual(Object.keys(T.validate(row)), []);
    assert.deepEqual(Object.keys(T.validate({ site: 'X', checked: '2026-01-31' })), []);
    assert.deepEqual(Object.keys(T.validate({ site: ' ', url: 'javascript:alert(1)', checked: '2026-02-30' })).sort(), ['checked', 'site', 'url']);
    assert.ok(T.validate({ ...row, url: 'example.com/x' }).url);
    assert.equal(T.makeRow({ ...row, url: 'javascript:alert(1)' }), null);
  });

  it('next check is three months later, with the same month-end rule as the calendar reminder', () => {
    assert.equal(T.nextCheck('2026-12-02'), '2027-03-02');
    assert.equal(T.nextCheck('2026-11-30'), '2027-02-28');
    assert.equal(T.nextCheck('2027-11-30'), '2028-02-29');
    assert.equal(T.nextCheck('2027-12-31'), '2028-03-31');
    assert.equal(T.nextCheck('nope'), '');
    // Same answer as optout.js buildReminderIcs for every day of a year.
    const sandbox: { window: Record<string, any> } = { window: {} };
    vm.runInNewContext(OPTOUT_SRC, sandbox);
    const ics = sandbox.window.STMOptOut.buildReminderIcs as (d: Date) => { date: string };
    for (let d = new Date(2027, 0, 1); d.getFullYear() === 2027; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      assert.equal(T.nextCheck(day).replace(/-/g, ''), ics(d).date, day);
    }
  });

  it('keeps rows in localStorage under one key, drops bad stored rows, and clears the key when empty', () => {
    const s = memStore();
    assert.deepEqual([...T.load(s)], []);
    assert.equal(T.save([T.makeRow(row)!], s), true);
    assert.deepEqual(JSON.parse(s.map.get(T.KEY)!), [row]);
    s.setItem(T.KEY, JSON.stringify([row, { site: '' }, 'x', null, { ...row, url: 'ftp://x' }]));
    assert.deepEqual([...T.load(s)].map((r) => ({ ...r })), [row]);
    s.setItem(T.KEY, '{not json');
    assert.deepEqual([...T.load(s)], []);
    assert.equal(T.save([], s), true);
    assert.equal(s.map.has(T.KEY), false);
  });

  it('a browser that refuses storage: load is empty and save reports false', () => {
    const throws: Store = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('quota'); }, removeItem: () => {} };
    assert.deepEqual([...T.load(throws)], []);
    assert.equal(T.save([T.makeRow(row)!], throws), false);
  });

  it('makes no network calls and sets no cookie', () => {
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie|\.submit\(|new Image|innerHTML/.test(SRC));
  });

  it('every message has Spanish and Vietnamese text, and follows the page language', () => {
    const m = /var L10N = (\{[\s\S]*?\n {2}\});/.exec(SRC);
    assert.ok(m, 'tracker.js has a var L10N = {...} dictionary');
    const L10N = vm.runInNewContext(`(${m[1]})`, {}) as Record<string, { es?: string; vi?: string }>;
    const keys = [...SRC.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map((x) => x[1]!);
    assert.ok(keys.length >= 10, 'found the t() calls');
    for (const k of keys) {
      assert.ok(L10N[k]?.es?.trim() && L10N[k]?.vi?.trim(), `es and vi for ${JSON.stringify(k)}`);
      assert.equal((L10N[k]!.es!.match(/\{\w+\}/g) ?? []).join(), (k.match(/\{\w+\}/g) ?? []).join(), `es placeholders ${k}`);
      assert.equal((L10N[k]!.vi!.match(/\{\w+\}/g) ?? []).join(), (k.match(/\{\w+\}/g) ?? []).join(), `vi placeholders ${k}`);
    }
    const bad = { site: '', checked: '' };
    assert.equal(load('es').validate(bad).site, L10N['Enter the site where you found the listing.']!.es);
    assert.equal(load('vi').validate(bad).checked, L10N['Enter the date you checked.']!.vi);
    assert.equal(load('fr').validate(bad).site, 'Enter the site where you found the listing.');
  });
});

/** The HTML between <h2 id="{id}"> and the next <h2>. */
function section(html: string, id: string): string {
  const start = html.indexOf(`<h2 id="${id}">`);
  assert.ok(start > 0, `section #${id}`);
  const rest = html.slice(start + 1);
  const end = rest.indexOf('<h2 ');
  return end > 0 ? rest.slice(0, end) : rest;
}

const HEADINGS = {
  en: {
    start: 'Start here: find your own listings',
    'ai-history': 'Review your AI chat history',
    'ask-deleted': 'Ask companies what they deleted',
    exposed: 'Deal with what is already exposed',
  },
  es: {
    start: 'Empiece aquí: encuentre sus propias fichas',
    'ai-history': 'Revise su historial de chats con IA',
    'ask-deleted': 'Pregunte a las empresas qué borraron',
    exposed: 'Qué hacer con lo que ya quedó expuesto',
  },
  vi: {
    start: 'Bắt đầu từ đây: tìm hồ sơ của chính bạn',
    'ai-history': 'Xem lại lịch sử trò chuyện với AI',
    'ask-deleted': 'Hỏi các công ty họ đã xóa những gì',
    exposed: 'Xử lý những gì đã bị lộ',
  },
} as const;

describe('/opt-out: new sections', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('order: directory and generators, then start here (with the listings tracker), the three after-removal sections, keep-off', async () => {
    const { text } = await get(s.base, '/opt-out');
    const at = (id: string) => text.indexOf(`<h2 id="${id}">`);
    const ids = ['directory', 'builder', 'ai', 'start', 'ai-history', 'ask-deleted', 'exposed', 'keep-off'];
    for (let i = 1; i < ids.length; i++) assert.ok(at(ids[i - 1]!) > 0 && at(ids[i]!) > at(ids[i - 1]!), `${ids[i - 1]} before ${ids[i]}`);
    const start = section(text, 'start');
    for (const id of ['tracker', 'tracker-app', 't-site', 't-url', 't-data', 't-route', 't-date', 't-add', 't-list', 't-status']) assert.ok(start.includes(`id="${id}"`), id);
    assert.match(start, /<div id="tracker-app" hidden>/);
    assert.match(start, /<noscript>/);
    assert.match(start, /A username match is only a lead/);
    assert.match(start, /save its URL/);
    assert.match(start, /three months after the date you checked it, the same as the reminder at the end of this page/);
    assert.match(start, /This is separate from your opt-out progress above/);
    assert.match(start, /it stores what you type here, including listing URLs/);
    assert.match(start, /Nothing is sent to this site, and there is no account/);
    for (const q of ['full name and your city', 'home address, in quotes', 'Usernames', 'email addresses', 'Phone numbers']) assert.ok(start.includes(q), q);
  });

  it('the directory has the Refresh Outdated Content entry with the official tool URL', async () => {
    assert.equal(OUTDATED_CONTENT_URL, 'https://search.google.com/search-console/remove-outdated-content');
    const row = /<tr id="org-google-outdated"[\s\S]*?<\/tr>/.exec((await get(s.base, '/opt-out')).text)![0];
    assert.ok(row.includes(`<a href="${OUTDATED_CONTENT_URL}" rel="noopener noreferrer">Google: Refresh Outdated Content</a>`));
  });

  it('the three new sections say what was asked, and add no Have I Been Pwned, Optery or Hermes', async () => {
    const { text } = await get(s.base, '/opt-out');
    const ai = section(text, 'ai-history');
    assert.match(ai, /change the password or revoke the key first/);
    assert.match(ai, /ChatGPT’s data export/);
    assert.match(ai, /keep it out of any folder an AI agent or coding assistant can read/);
    const ask = section(text, 'ask-deleted');
    assert.match(ask, /what data it deleted, what it still keeps, and why/);
    assert.match(ask, /GDPR/);
    assert.match(ask, /CCPA/);
    assert.match(ask, /Keep proof that the company received your request/);
    const exp = section(text, 'exposed');
    assert.match(exp, /revoke the key and issue a new one/);
    assert.match(exp, /A copy of your ID/);
    assert.match(exp, /remove saved cards/);
    assert.match(exp, /contact the card issuer/);
    for (const html of [ai, ask, exp, section(text, 'start')]) {
      assert.ok(!/haveibeenpwned|Have I Been Pwned/.test(html), 'HIBP is linked only once, in keep-off');
      assert.ok(!/<a\s(?![^>]*href="#)/.test(html), 'no external links in these sections (in-page links only)');
    }
    assert.equal(text.split('https://haveibeenpwned.com/').length - 1, 1, 'HIBP linked once on the page');
    assert.ok(!/Optery|Hermes|AAIP|25\.326/i.test(text));
  });

  for (const lang of ['es', 'vi'] as const) {
    it(`renders the new sections translated (${lang})`, async () => {
      const { text } = await get(s.base, `/opt-out?lang=${lang}`);
      for (const [id, h] of Object.entries(HEADINGS[lang])) assert.ok(text.includes(`<h2 id="${id}">${h}</h2>`), `${lang} ${id}`);
      for (const h of Object.values(HEADINGS.en)) assert.ok(!text.includes(h), `no English heading ${h}`);
      assert.ok(text.includes(`<a href="${OUTDATED_CONTENT_URL}" rel="noopener noreferrer">Google: Refresh Outdated Content (`), 'translated link label keeps the tool name');
      assert.ok(!text.includes('Refresh a result that is out of date'));
    });
  }
});

// ---- Real browser: add a row, reload, remove it; three languages, two widths ----

const PW = process.env.PLAYWRIGHT_CORE || '/tmp/stm-e2e/node_modules/playwright-core';
const CHROME = process.env.CHROME || join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
const skip = existsSync(PW) && existsSync(CHROME) ? false : 'needs playwright-core and a Chromium (set PLAYWRIGHT_CORE and CHROME)';

describe('browser: /opt-out findings list', { skip }, () => {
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

  for (const [label, viewport] of [
    ['desktop', { width: 1280, height: 900 }],
    ['390px', { width: 390, height: 844 }],
  ] as const) {
    for (const lang of ['en', 'es', 'vi'] as const) {
      it(`adds a row, keeps it after a reload, removes it (${label}, ${lang})`, async () => {
        const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
        const page = await context.newPage();
        const problems: string[] = [];
        page.on('console', (m: any) => {
          if ((m.type() === 'error' || m.type() === 'warning') && !/Service Worker registration blocked by Playwright/.test(m.text())) problems.push(m.text());
        });
        page.on('pageerror', (e: Error) => problems.push(e.message));
        const url = s.base + '/opt-out' + (lang === 'en' ? '' : `?lang=${lang}`);
        await page.goto(url);
        await page.waitForSelector('#tracker-app:not([hidden])');
        for (const id of Object.keys(HEADINGS[lang])) {
          assert.equal(await page.isVisible(`h2#${id}`), true, id);
          assert.equal((await page.textContent(`h2#${id}`))!.trim(), HEADINGS[lang][id as keyof (typeof HEADINGS)['en']]);
        }
        assert.equal(await page.getAttribute('#org-google-outdated .dir-link a', 'href'), OUTDATED_CONTENT_URL);
        assert.equal(await page.isVisible('#t-empty'), true);
        assert.match(await page.inputValue('#t-date'), /^\d{4}-\d{2}-\d{2}$/, 'date checked defaults to today');

        // An empty site is refused, with a translated message.
        await page.click('#t-add');
        assert.equal(await page.isVisible('#e-t-site'), true);
        if (lang !== 'en') assert.notEqual((await page.textContent('#e-t-site'))!.trim(), 'Enter the site where you found the listing.');

        seen.length = 0;
        await page.fill('#t-site', 'Spokeo');
        await page.fill('#t-url', 'https://www.spokeo.com/Avery-Example/p1');
        await page.fill('#t-data', 'address, phone');
        await page.fill('#t-route', 'web form');
        await page.fill('#t-date', '2026-11-30');
        await page.click('#t-add');
        assert.equal(await page.locator('#t-list > li').count(), 1);
        assert.equal(await page.isVisible('#e-t-site'), false);
        assert.equal(await page.inputValue('#t-site'), '', 'the form clears after adding');
        assert.deepEqual(seen, [], 'adding a row makes no request to the server');

        await page.reload();
        await page.waitForSelector('#tracker-app:not([hidden])');
        const li = page.locator('#t-list > li');
        assert.equal(await li.count(), 1, 'the row survives a reload');
        assert.equal((await li.locator('h3').textContent())!.trim(), 'Spokeo');
        assert.equal(await li.locator('a').getAttribute('href'), 'https://www.spokeo.com/Avery-Example/p1');
        const dts: string[] = await li.locator('dt').allTextContents();
        const want = { en: 'Next check', es: 'Próxima revisión', vi: 'Lần kiểm tra tới' }[lang];
        assert.ok(dts.includes(want), `${lang} labels: ${dts.join(', ')}`);
        const dd: string = (await li.locator('dd').last().textContent())!;
        assert.match(dd, /2027/, 'next check after 2026-11-30 is in February 2027');
        assert.match(dd, /28/);
        assert.equal(await page.isVisible('#t-empty'), false);

        const overflow: number = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth');
        assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);

        await li.locator('button').click();
        assert.equal(await page.locator('#t-list > li').count(), 0);
        await page.reload();
        await page.waitForSelector('#tracker-app:not([hidden])');
        assert.equal(await page.locator('#t-list > li').count(), 0, 'removal is kept too');
        assert.deepEqual(problems, []);
        await context.close();
      });
    }
  }
});
