// /opt-out directory and opt-out progress (public/static/js/directory.js).
//   1. the pure functions, loaded directly: search, filters, sort, progress
//      parsing/serializing, the summary and its denominator;
//   2. the server-rendered directory: one row per dataset entry, stable row
//      IDs, filter options from the data;
//   3. a real browser: filters and search, zero results and reset, progress
//      persisting across reloads, reset, disabled storage and bad data.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import vm from 'node:vm';
import { ENTRIES } from '../src/optout-data.ts';
import { PROGRESS_STATUSES } from '../src/optout-page.ts';
import { get, startServer, type TestServer } from './helpers.ts';
import { stubGtagIn } from './ga4.ts';

const SRC = readFileSync(new URL('../public/static/js/directory.js', import.meta.url), 'utf8');

interface Row { id: string; order: number; cat: string; jur: string[]; status: string; types: string[]; cost: string; name: string; verified: string; search: string }
interface Items { [id: string]: { s: string; d?: string } }
interface Api {
  KEY: string;
  STATUSES: string[];
  parse(raw: string | null, known?: string[]): { items: Items; dropped: number };
  serialize(items: Items): { text: string; count: number };
  load(known: string[], store: unknown): { items: Items; dropped: number; ok: boolean };
  save(items: Items, store: unknown): boolean;
  summarize(ids: string[], items: Items): { total: number; done: number; na: number; applicable: number; remaining: number; pct: number };
  matches(row: Row, f: Record<string, string>, items?: Items): boolean;
  sortRows(rows: Row[], key: string): Row[];
  filterRows(rows: Row[], f: Record<string, string>, items: Items, key: string): Row[];
}
function load(): Api {
  const sandbox: Record<string, unknown> = {};
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);
  const api = sandbox.STMDirectory as Api;
  // Copy results out of the vm realm so deepEqual compares plain values.
  const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
  return {
    ...api,
    parse: (r, k) => plain(api.parse(r, k)),
    load: (k, s) => plain(api.load(k, s)),
    summarize: (i, it) => plain(api.summarize(i, it)),
    sortRows: (r, k) => Array.from(api.sortRows(r, k)),
    filterRows: (r, f, it, k) => Array.from(api.filterRows(r, f, it, k)),
  };
}
const D = load();

class MemStore {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.has(k) ? this.data.get(k)! : null; }
  setItem(k: string, v: string) { this.data.set(k, String(v)); }
  removeItem(k: string) { this.data.delete(k); }
}

const rows: Row[] = [
  { id: 'spokeo', order: 0, cat: 'people-search', jur: ['US'], status: 'verified', types: ['suppression'], cost: 'unknown', name: 'spokeo', verified: '2026-12-03', search: 'spokeo people-search sites web form email' },
  { id: 'peopleconnect', order: 1, cat: 'people-search', jur: ['US'], status: 'verified', types: ['suppression'], cost: 'free', name: 'peopleconnect', verified: '2026-12-03', search: 'peopleconnect truthfinder instant checkmate intelius' },
  { id: 'california-drop', order: 2, cat: 'data-brokers', jur: ['US-CA'], status: 'verified', types: ['deletion', 'sale-sharing'], cost: 'free', name: 'california drop', verified: '2026-12-03', search: 'california drop delete request and opt-out platform' },
  { id: 'google-ad-center', order: 3, cat: 'advertising', jur: ['GLOBAL'], status: 'verified', types: ['advertising-opt-out'], cost: 'free', name: 'google: turn off personalized ads', verified: '2026-11-25', search: 'google my ad center quảng cáo' },
  { id: 'whitepages', order: 4, cat: 'people-search', jur: ['US'], status: 'restricted', types: ['suppression'], cost: 'unknown', name: 'whitepages', verified: '2026-11-25', search: 'whitepages' },
  { id: 'dmachoice', order: 5, cat: 'direct-marketing', jur: ['US'], status: 'verified', types: ['marketing-opt-out'], cost: 'paid', name: 'dmachoice', verified: '2026-12-03', search: 'dmachoice ana junk mail' },
];
const ids = (list: Row[]) => Array.from(list, (r) => r.id);

describe('directory.js: search, filters and sort', () => {
  it('no filters: every row, in dataset order', () => {
    assert.deepEqual(ids(D.filterRows(rows, {}, {}, 'category')), ids(rows));
  });

  it('search matches names, aliases and notes, every word, case- and accent-insensitive', () => {
    assert.deepEqual(ids(D.filterRows(rows, { q: 'Truthfinder' }, {}, 'category')), ['peopleconnect'], 'covered brand / alias');
    assert.deepEqual(ids(D.filterRows(rows, { q: 'junk mail' }, {}, 'category')), ['dmachoice'], 'two words');
    assert.deepEqual(ids(D.filterRows(rows, { q: 'quang cao' }, {}, 'category')), ['google-ad-center'], 'Vietnamese without accents');
    assert.deepEqual(ids(D.filterRows(rows, { q: '  SPOKEO ' }, {}, 'category')), ['spokeo']);
    assert.deepEqual(ids(D.filterRows(rows, { q: 'zzzz-nothing' }, {}, 'category')), [], 'zero results');
  });

  it('category, request type, status and cost filters combine', () => {
    assert.deepEqual(ids(D.filterRows(rows, { cat: 'people-search' }, {}, 'category')), ['spokeo', 'peopleconnect', 'whitepages']);
    assert.deepEqual(ids(D.filterRows(rows, { cat: 'people-search', status: 'restricted' }, {}, 'category')), ['whitepages']);
    assert.deepEqual(ids(D.filterRows(rows, { type: 'deletion' }, {}, 'category')), ['california-drop']);
    assert.deepEqual(ids(D.filterRows(rows, { cost: 'paid' }, {}, 'category')), ['dmachoice']);
    assert.deepEqual(ids(D.filterRows(rows, { cost: 'free', cat: 'people-search', q: 'intelius' }, {}, 'category')), ['peopleconnect']);
    assert.deepEqual(ids(D.filterRows(rows, { cost: 'paid', cat: 'people-search' }, {}, 'category')), []);
  });

  it('where you live: US includes global entries, California adds California-only ones, outside the US keeps global only', () => {
    assert.deepEqual(ids(D.filterRows(rows, { jur: 'US' }, {}, 'category')), ['spokeo', 'peopleconnect', 'google-ad-center', 'whitepages', 'dmachoice']);
    assert.deepEqual(ids(D.filterRows(rows, { jur: 'US-CA' }, {}, 'category')), ids(rows));
    assert.deepEqual(ids(D.filterRows(rows, { jur: 'GLOBAL' }, {}, 'category')), ['google-ad-center']);
  });

  it('progress filter: still to do leaves out complete and not applicable', () => {
    const items = { spokeo: { s: 'confirmed-complete' }, dmachoice: { s: 'not-applicable' }, whitepages: { s: 'submitted' } };
    assert.deepEqual(ids(D.filterRows(rows, { prog: 'done' }, items, 'category')), ['spokeo']);
    assert.deepEqual(ids(D.filterRows(rows, { prog: 'todo' }, items, 'category')), ['peopleconnect', 'california-drop', 'google-ad-center', 'whitepages']);
  });

  it('sorts are stable: name A–Z, most recently confirmed first, ties in dataset order', () => {
    assert.deepEqual(ids(D.sortRows(rows, 'name')), ['california-drop', 'dmachoice', 'google-ad-center', 'peopleconnect', 'spokeo', 'whitepages']);
    assert.deepEqual(ids(D.sortRows(rows, 'verified')), ['spokeo', 'peopleconnect', 'california-drop', 'dmachoice', 'google-ad-center', 'whitepages']);
    assert.deepEqual(ids(D.sortRows(rows, 'category')), ids(rows));
  });
});

describe('directory.js: progress data', () => {
  const known = ['spokeo', 'peopleconnect', 'dmachoice'];

  it('uses the spec statuses, and the page offers exactly those', () => {
    assert.deepEqual([...D.STATUSES], ['not-started', 'awaiting-user', 'submitted', 'pending-verification', 'confirmed-complete', 'not-applicable', 'unsuccessful']);
    assert.deepEqual(PROGRESS_STATUSES.map(([v]) => v), [...D.STATUSES]);
  });

  it('round-trips every status through storage under one versioned key, with only IDs, statuses and dates', () => {
    const store = new MemStore();
    const items: Items = { spokeo: { s: 'confirmed-complete', d: '2026-12-03' }, peopleconnect: { s: 'pending-verification', d: '2026-12-01' }, dmachoice: { s: 'not-applicable' } };
    assert.equal(D.save(items, store), true);
    assert.deepEqual([...store.data.keys()], ['stm.optout.progress.v1']);
    const stored = JSON.parse(store.getItem(D.KEY)!);
    assert.deepEqual(Object.keys(stored), ['v', 'items']);
    for (const v of Object.values(stored.items) as Array<Record<string, string>>) for (const k of Object.keys(v)) assert.ok(k === 's' || k === 'd', k);
    assert.deepEqual(D.load(known, store), { items, dropped: 0, ok: true });
    for (const s of D.STATUSES.filter((x) => x !== 'not-started')) {
      assert.equal(D.save({ spokeo: { s } }, store), true);
      assert.equal(D.load(known, store).items.spokeo!.s, s);
    }
  });

  it('never stores anything but IDs, statuses and dates, even if handed more', () => {
    const r = D.serialize({ spokeo: { s: 'submitted', d: '2026-12-03', name: 'Avery Example', url: 'https://example.com/me' } as unknown as { s: string } });
    assert.equal(r.text, '{"v":1,"items":{"spokeo":{"s":"submitted","d":"2026-12-03"}}}');
    const bad = D.serialize({ 'Avery Example': { s: 'submitted' }, spokeo: { s: 'not-a-status' }, x: { s: 'not-started' } });
    assert.equal(bad.count, 0);
  });

  it('not started is the default and removes the key when nothing is left', () => {
    const store = new MemStore();
    D.save({ spokeo: { s: 'submitted' } }, store);
    D.save({}, store);
    assert.equal(store.getItem(D.KEY), null);
  });

  it('malformed data, wrong versions, bad statuses, bad dates and stale IDs are ignored', () => {
    for (const raw of ['{', '[]', 'null', '"x"', '{"v":2,"items":{"spokeo":{"s":"submitted"}}}', '{"v":1,"items":[]}', '{"v":1}']) {
      assert.deepEqual(D.parse(raw, known).items, {}, raw);
    }
    const p = D.parse(JSON.stringify({ v: 1, items: { spokeo: { s: 'submitted', d: 'yesterday' }, gone: { s: 'submitted' }, peopleconnect: { s: 'hacked' }, 'Bad Id': { s: 'submitted' } } }), known);
    assert.deepEqual(p.items, { spokeo: { s: 'submitted' } });
    assert.equal(p.dropped, 3);
  });

  it('storage that is missing or throws: load reports not ok, save reports false, nothing throws', () => {
    const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };
    assert.deepEqual(D.load(known, throwing), { items: {}, dropped: 0, ok: false });
    assert.equal(D.save({ spokeo: { s: 'submitted' } }, throwing), false);
    const quota = new MemStore();
    quota.setItem = () => { throw new Error('QuotaExceededError'); };
    assert.equal(D.save({ spokeo: { s: 'submitted' } }, quota), false);
  });

  it('summary: not applicable leaves the denominator, no division by zero', () => {
    const all = ['a', 'b', 'c', 'd'];
    assert.deepEqual(D.summarize(all, {}), { total: 4, done: 0, na: 0, applicable: 4, remaining: 4, pct: 0 });
    assert.deepEqual(D.summarize(all, { a: { s: 'confirmed-complete' }, b: { s: 'not-applicable' }, c: { s: 'submitted' } }), { total: 4, done: 1, na: 1, applicable: 3, remaining: 2, pct: 33 });
    assert.deepEqual(D.summarize(['a', 'b'], { a: { s: 'not-applicable' }, b: { s: 'not-applicable' } }), { total: 2, done: 0, na: 2, applicable: 0, remaining: 0, pct: 0 });
    assert.deepEqual(D.summarize([], {}), { total: 0, done: 0, na: 0, applicable: 0, remaining: 0, pct: 0 });
    assert.equal(D.summarize(all, { a: { s: 'confirmed-complete' }, b: { s: 'confirmed-complete' }, c: { s: 'confirmed-complete' }, d: { s: 'confirmed-complete' } }).pct, 100);
    // Progress for an entry no longer listed does not count.
    assert.equal(D.summarize(['a'], { gone: { s: 'confirmed-complete' } }).done, 0);
  });

  it('makes no network calls and touches no cookies', () => {
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie|sessionStorage|indexedDB|\.submit\(|new Image|location\.(?:search|hash)\s*=|history\.(?:push|replace)State/.test(SRC));
  });
});

describe('/opt-out: server-rendered directory', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('one row per dataset entry, in dataset order, with stable row IDs and filter data', async () => {
    const { text } = await get(s.base, '/opt-out');
    const rowIds = [...text.matchAll(/<tr id="org-([a-z0-9-]+)" data-id="\1" data-order="(\d+)"/g)];
    assert.deepEqual(rowIds.map((m) => m[1]), ENTRIES.map((e) => e.id));
    assert.deepEqual(rowIds.map((m) => Number(m[2])), ENTRIES.map((_, i) => i));
    assert.ok(text.includes(`<caption id="dir-caption">Opt-out directory: ${ENTRIES.length} entries</caption>`));
    for (const e of ENTRIES) {
      const row = new RegExp(`<tr id="org-${e.id}"[^>]*>`).exec(text)![0];
      assert.ok(row.includes(`data-cat="${e.category}"`) && row.includes(`data-status="${e.verification_status}"`) && row.includes(`data-cost="${e.fee.kind}"`), e.id);
      assert.ok(row.includes(`data-jur="${e.jurisdictions.join(' ')}"`), e.id);
      // The progress select is labeled with the organization and starts hidden (no dead control without JS).
      assert.ok(text.includes(`<select class="prog" data-id="${e.id}" aria-label="Your progress: `), e.id);
    }
    // The table is in a labeled, focusable scroll region; filters and progress start hidden.
    assert.ok(text.includes('<div class="table-scroll dir-scroll" role="region" aria-labelledby="dir-caption" tabindex="0">'));
    assert.match(text, /<div id="dir-tools" class="dir-tools panel" hidden>/);
    assert.match(text, /<div id="progress-app" class="panel progress-panel" hidden>/);
    assert.match(text, /<script src="\/static\/js\/directory\.js" defer><\/script>/);
  });

  it('the opt-out progress and the listings tracker are separate and clearly labeled', async () => {
    const { text } = await get(s.base, '/opt-out');
    assert.ok(text.includes('<h2 id="progress">Your opt-out progress</h2>'));
    assert.ok(text.includes('<h3 id="tracker">Listings tracker: what you found</h3>'));
    assert.match(text, /Completion is self-reported/);
    assert.match(text, /It is not encrypted/);
    assert.match(text, /never your name, contact details, listing URLs or drafts/);
    assert.ok(text.indexOf('id="progress-app"') < text.indexOf('id="tracker-app"'));
  });
});

// ---- Real browser ----

const PW = process.env.PLAYWRIGHT_CORE || '/tmp/stm-e2e/node_modules/playwright-core';
const CHROME = process.env.CHROME || join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
const skip = existsSync(PW) && existsSync(CHROME) ? false : 'needs playwright-core and a Chromium (set PLAYWRIGHT_CORE and CHROME)';

describe('browser: /opt-out directory and progress', { skip }, () => {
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
  const visible = (page: any) => page.$$eval('#dir-body tr[data-id]', (trs: any[]) => trs.filter((tr) => !tr.hidden).map((tr) => tr.getAttribute('data-id')));

  for (const [label, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['320px', { width: 320, height: 700 }],
  ] as const) {
    it(`search, filters, zero results and reset (${label})`, async () => {
      const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
      const page = await context.newPage();
      const problems = watch(page);
      await page.goto(s.base + '/opt-out');
      await page.waitForSelector('#dir-tools:not([hidden])');
      seen.length = 0;
      assert.equal((await visible(page)).length, ENTRIES.length);
      assert.equal(await page.textContent('#dir-count'), `Showing ${ENTRIES.length} of ${ENTRIES.length} entries.`);

      // Search and location lead; the other filters wait under "More filters".
      assert.equal(await page.isVisible('#dir-q'), true);
      assert.equal(await page.isVisible('#dir-jur'), true);
      assert.equal(await page.isVisible('#dir-cat'), false, 'category is under More filters');
      assert.equal(await page.textContent('#dir-more-label'), 'More filters');

      await page.fill('#dir-q', 'truthfinder');
      assert.deepEqual(await visible(page), ['peopleconnect']);
      await page.fill('#dir-q', '');
      await page.click('#dir-more > summary');
      await page.selectOption('#dir-cat', 'credit-identity');
      assert.equal(await page.textContent('#dir-more-label'), 'More filters (1 in use)');
      assert.deepEqual(await visible(page), ['equifax-freeze', 'experian-freeze', 'transunion-freeze', 'innovis-freeze']);
      await page.selectOption('#dir-cost', 'paid');
      assert.deepEqual(await visible(page), []);
      assert.equal(await page.isVisible('#dir-empty'), true, 'empty state');
      assert.equal(await page.textContent('#dir-count'), `Showing 0 of ${ENTRIES.length} entries.`);
      await page.click('#dir-empty-reset');
      assert.equal((await visible(page)).length, ENTRIES.length);
      assert.equal(await page.isVisible('#dir-empty'), false);
      assert.equal(await page.textContent('#dir-more-label'), 'More filters');

      // No results with a search: clear the filters but keep the typed search.
      await page.fill('#dir-q', 'equifax');
      await page.selectOption('#dir-cost', 'paid');
      assert.deepEqual(await visible(page), []);
      assert.equal(await page.isVisible('#dir-empty-keep'), true);
      await page.click('#dir-empty-keep');
      assert.equal(await page.inputValue('#dir-q'), 'equifax', 'search kept');
      assert.equal(await page.inputValue('#dir-cost'), '', 'filter cleared');
      const kept = await visible(page);
      assert.ok(kept.includes('equifax-freeze') && kept.length < ENTRIES.length, `search still applied: ${kept.join(', ')}`);
      assert.equal(await page.evaluate('document.activeElement.id'), 'dir-q');
      await page.fill('#dir-q', '');

      await page.selectOption('#dir-jur', 'GLOBAL');
      const global = await visible(page);
      assert.deepEqual(global, ENTRIES.filter((e) => e.jurisdictions.includes('GLOBAL')).map((e) => e.id));
      await page.selectOption('#dir-sort', 'name');
      const sorted = await visible(page);
      assert.deepEqual([...sorted].sort(), [...global].sort());
      await page.click('#dir-reset');
      assert.deepEqual(await visible(page), ENTRIES.map((e) => e.id), 'reset restores dataset order');

      const overflow: number = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth');
      assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);
      assert.equal(page.url(), s.base + '/opt-out', 'filters never go into the URL');
      assert.deepEqual(seen, [], 'filtering made no request');
      assert.deepEqual(problems, []);
      await context.close();
    });
  }

  it('progress: every status, persists across reloads, summary and denominator, reset with confirmation', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const page = await context.newPage();
    const problems = watch(page);
    await page.goto(s.base + '/opt-out');
    await page.waitForSelector('#progress-app:not([hidden])');
    seen.length = 0;
    const n = ENTRIES.length;
    assert.equal(await page.textContent('#pg-total'), String(n));
    assert.equal(await page.textContent('#pg-done'), '0');

    for (const st of ['awaiting-user', 'submitted', 'pending-verification', 'unsuccessful', 'confirmed-complete']) {
      await page.selectOption('select.prog[data-id="spokeo"]', st);
    }
    await page.selectOption('select.prog[data-id="dmachoice"]', 'not-applicable');
    await page.selectOption('select.prog[data-id="whitepages"]', 'submitted');
    assert.equal(await page.textContent('#pg-done'), '1');
    assert.equal(await page.textContent('#pg-left'), String(n - 2));
    assert.equal(await page.textContent('#pg-text'), `1 of ${n - 1} applicable entries confirmed complete (${Math.round(100 / (n - 1))}%).`);
    assert.equal(await page.textContent('#pg-status'), 'Saved in this browser.');

    const stored = await page.evaluate("localStorage.getItem('stm.optout.progress.v1')");
    const parsed = JSON.parse(stored);
    assert.deepEqual(Object.keys(parsed.items).sort(), ['dmachoice', 'spokeo', 'whitepages']);
    assert.deepEqual(Object.keys(await page.evaluate('Object.assign({}, localStorage)')).sort(), ['stm.optout.progress.v1']);

    await page.reload();
    await page.waitForSelector('#progress-app:not([hidden])');
    assert.equal(await page.inputValue('select.prog[data-id="spokeo"]'), 'confirmed-complete');
    assert.equal(await page.inputValue('select.prog[data-id="dmachoice"]'), 'not-applicable');
    assert.equal(await page.inputValue('select.prog[data-id="whitepages"]'), 'submitted');
    assert.equal(await page.textContent('#pg-done'), '1');

    await page.click('#dir-more > summary');
    await page.selectOption('#dir-prog', 'done');
    assert.deepEqual(await visible(page), ['spokeo']);
    await page.selectOption('#dir-prog', '');

    // Reset asks first; Cancel keeps everything.
    await page.click('#pg-reset');
    assert.equal(await page.isVisible('#pg-confirm'), true);
    await page.click('#pg-reset-no');
    assert.equal(await page.inputValue('select.prog[data-id="spokeo"]'), 'confirmed-complete');
    await page.click('#pg-reset');
    await page.click('#pg-reset-yes');
    assert.equal(await page.textContent('#pg-status'), 'Progress cleared.');
    assert.equal(await page.textContent('#pg-done'), '0');
    assert.equal(await page.evaluate("localStorage.getItem('stm.optout.progress.v1')"), null);
    await page.reload();
    await page.waitForSelector('#progress-app:not([hidden])');
    assert.equal(await page.inputValue('select.prog[data-id="spokeo"]'), 'not-started');

    assert.deepEqual(seen.filter((r) => !/^GET \/(opt-out|static\/|manifest)/.test(r)), [], 'only page loads, no other requests');
    assert.deepEqual(problems, []);
    await context.close();
  });

  it('malformed and stale stored progress is ignored; storage that throws keeps the page working and says so', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    await context.addInitScript(`try { localStorage.setItem('stm.optout.progress.v1', JSON.stringify({ v: 1, items: { spokeo: { s: 'submitted' }, 'no-longer-listed': { s: 'confirmed-complete' }, whitepages: { s: '<img src=x onerror=alert(1)>' } } })); } catch (e) {}`);
    const page = await context.newPage();
    const problems = watch(page);
    await page.goto(s.base + '/opt-out');
    await page.waitForSelector('#progress-app:not([hidden])');
    assert.equal(await page.inputValue('select.prog[data-id="spokeo"]'), 'submitted');
    assert.equal(await page.inputValue('select.prog[data-id="whitepages"]'), 'not-started');
    assert.equal(await page.textContent('#pg-status'), 'Some saved progress was for entries that are no longer listed; it was left out.');
    assert.deepEqual(Object.keys(JSON.parse(await page.evaluate("localStorage.getItem('stm.optout.progress.v1')")).items), ['spokeo']);
    assert.deepEqual(problems, []);
    await context.close();

    const blocked = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    await blocked.addInitScript(`Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError: storage disabled'); } });`);
    const p2 = await blocked.newPage();
    const problems2 = watch(p2);
    await p2.goto(s.base + '/opt-out');
    await p2.waitForSelector('#progress-app:not([hidden])');
    assert.equal(await p2.isVisible('#pg-unsaved'), true);
    assert.match((await p2.textContent('#pg-unsaved'))!, /will be lost when you leave the page/);
    await p2.selectOption('select.prog[data-id="spokeo"]', 'confirmed-complete');
    assert.equal(await p2.textContent('#pg-done'), '1', 'still works for the page');
    assert.deepEqual(problems2.filter((m) => !/storage disabled/.test(m)), []);
    await blocked.close();
  });
});
