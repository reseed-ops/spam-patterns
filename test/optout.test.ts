// /opt-out: the Personal Data Removal & Opt-Out Center.
//   1. the email generator logic in public/static/js/optout.js, loaded directly;
//   2. the server-rendered page: order, SEO, navigation, sitemap, counters,
//      CSP-clean markup, links only to checked destinations;
//   3. a real browser: the generator builds every request type, form-only
//      organizations get wording and a link but no address, copy and clear
//      work, and nothing the visitor types reaches the server, the URL or
//      storage (the network/storage audit).
// Names and addresses are fictional (example.com).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import vm from 'node:vm';
import { SITEMAP_PATHS, SITEMAP_XML } from '../src/app.ts';
import { DATASET, ENTRIES, emailTypesFor, generatorEntries } from '../src/optout-data.ts';
import { OPTOUT_DESCRIPTION, OPTOUT_TITLE } from '../src/optout-page.ts';
import { get, startServer, type TestServer } from './helpers.ts';
import { withoutGa4 } from './ga4.ts';
import { stubGtagIn } from './ga4.ts';

interface Email { subject: string; body: string }
interface Api {
  TYPES: Record<string, { subject: string; sentence: string }>;
  CLOSING: string;
  buildRequestEmail(i: { type: string; orgName: string; name?: string; url?: string; ref?: string }): Email;
  mailtoHref(to: string, e: Email): string;
  validateDraft(i: { name?: string; url?: string; ref?: string }): Record<string, string>;
}
const SRC = readFileSync(new URL('../public/static/js/optout.js', import.meta.url), 'utf8');
function load(): Api {
  const sandbox: Record<string, unknown> = {};
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);
  const o = sandbox.STMOptOut as Api;
  return { ...o, buildRequestEmail: (i) => ({ ...o.buildRequestEmail(i) }), validateDraft: (i) => ({ ...o.validateDraft(i) }) };
}
const O = load();

/** Parse a mailto: href back into its parts. */
function parseMailto(href: string): Email & { to: string } {
  assert.ok(href.startsWith('mailto:'), href);
  const [to, query] = href.slice('mailto:'.length).split('?') as [string, string];
  const q: Record<string, string> = {};
  for (const part of query.split('&')) {
    const [k, v] = part.split('=') as [string, string];
    q[k] = decodeURIComponent(v);
  }
  return { to, subject: q.subject!, body: q.body! };
}

const SPEC: Record<string, [string, string]> = {
  suppression: ['Personal information removal request', 'Please remove or suppress my personal information from your publicly accessible listings.'],
  deletion: ['Personal data deletion request', 'Please delete personal information associated with me to the extent permitted by applicable law.'],
  'sale-sharing': ['Opt-out of personal data sale and sharing', 'Please stop selling or sharing my personal information where applicable.'],
  access: ['Personal data access request', 'Please provide information about the personal data you hold about me, its sources, purposes and categories of recipients.'],
  'follow-up': ['Follow-up on privacy request', 'I am following up on my previous privacy request. Please provide its current status and identify any further steps required.'],
};

describe('email generator (optout.js)', () => {
  it('every supported request type uses the spec subject and sentence', () => {
    assert.deepEqual(Object.keys(O.TYPES).sort(), Object.keys(SPEC).sort());
    for (const [type, [subject, sentence]] of Object.entries(SPEC)) {
      const e = O.buildRequestEmail({ type, orgName: 'Spokeo', name: 'Avery Example', url: 'https://www.spokeo.com/Avery-Example/p1' });
      assert.equal(e.subject, subject, type);
      const lines = e.body.split('\r\n');
      assert.deepEqual(lines, [
        'Hello Spokeo Privacy Team,',
        '',
        sentence,
        '',
        'Relevant listing: https://www.spokeo.com/Avery-Example/p1',
        '',
        O.CLOSING,
        '',
        'Thank you,',
        'Avery Example',
      ], type);
    }
    assert.equal(O.CLOSING, 'Please confirm receipt of this request, describe any verification requirements and confirm the outcome when processing is complete. If any information must be retained, please explain what is retained and why.');
  });

  it('optional fields are left out cleanly: no listing line, a name placeholder, no reference unless following up', () => {
    for (const url of [undefined, '', '   ']) {
      const e = O.buildRequestEmail({ type: 'deletion', orgName: 'Acxiom', url });
      assert.ok(!/Relevant listing/.test(e.body), String(url));
      assert.ok(!/\r\n\r\n\r\n/.test(e.body), 'no doubled blank lines');
      assert.match(e.body, /Thank you,\r\n\[Your name\]$/);
    }
    assert.ok(!/reference/i.test(O.buildRequestEmail({ type: 'deletion', orgName: 'Acxiom', ref: 'T-123' }).body), 'reference only on follow-ups');
    const f = O.buildRequestEmail({ type: 'follow-up', orgName: 'Acxiom', ref: 'T-123' });
    assert.match(f.body, /previous privacy request\. .*\r\n\r\nEarlier request reference: T-123\r\n/);
    // No legal claims, citations or deadlines beyond the spec wording.
    assert.ok(!/\b(CCPA|CPRA|GDPR|statute|section|§|days)\b/i.test(f.body));
  });

  it('strips line breaks and control characters so nothing can add lines or headers', () => {
    const e = O.buildRequestEmail({ type: 'suppression', orgName: 'Spokeo', name: 'Avery\r\nBcc: x@example.com\u0000' });
    assert.match(e.body, /Avery Bcc: x@example\.com$/);
    const href = O.mailtoHref('privacy@spokeo.com', e);
    assert.ok(!href.slice(0, href.indexOf('?')).includes('Bcc'));
    assert.deepEqual(parseMailto(href), { to: 'privacy@spokeo.com', ...e });
    const q = href.split('?').slice(1).join('?');
    assert.deepEqual(q.split('&').map((p) => p.split('=')[0]), ['subject', 'body']);
    assert.ok(!/[ \r\n#?]/.test(q), 'everything inside is percent-encoded');
  });

  it('validates the optional URL (http/https only) and lengths', () => {
    assert.deepEqual(O.validateDraft({}), {});
    assert.deepEqual(O.validateDraft({ name: 'Avery', url: 'https://example.com/x', ref: 'T-1' }), {});
    for (const bad of ['javascript:alert(1)', 'example', 'ftp://example.com/x', 'data:text/html,x']) assert.ok(O.validateDraft({ url: bad }).url, bad);
    assert.ok(O.validateDraft({ name: 'N'.repeat(101) }).name);
    assert.ok(O.validateDraft({ ref: 'R'.repeat(101) }).ref);
  });

  it('keeps the mailto link short at the field limits', () => {
    const e = O.buildRequestEmail({ type: 'follow-up', orgName: 'BeenVerified', name: 'N'.repeat(100), url: 'https://example.com/' + 'p'.repeat(280), ref: 'R'.repeat(100) });
    assert.ok(O.mailtoHref('privacy@beenverified.com', e).length < 2000);
  });

  it('makes no network calls and stores nothing', () => {
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|document\.cookie|\.submit\(|new Image|history\.(?:push|replace)State|location\.(?:href|search|hash)\s*=/.test(SRC));
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(SRC), 'text only, never raw HTML');
  });
});

describe('/opt-out page', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('SEO: title, description, canonical alternates; breadcrumb; H1 and the approved opening', async () => {
    const { status, text } = await get(s.base, '/opt-out');
    assert.equal(status, 200);
    assert.ok(text.includes(`<title>${OPTOUT_TITLE.replace('&', '&amp;')} | Spam Patterns</title>`));
    assert.equal(OPTOUT_TITLE, 'Personal Data Removal & Data Broker Opt-Out Guide');
    assert.ok(text.includes(`<meta name="description" content="${OPTOUT_DESCRIPTION}">`));
    for (const hl of ['en', 'es', 'vi', 'x-default']) assert.match(text, new RegExp(`<link rel="alternate" hreflang="${hl}" href="https://spampatterns\\.com/opt-out`));
    assert.ok(text.includes('<nav class="breadcrumb eyebrow" aria-label="Breadcrumb"><ol><li>Privacy resources</li><li aria-current="page">Opt-out directory</li></ol></nav>'));
    assert.ok(text.includes('<h1>Personal Data Removal &amp; Opt-Out Center</h1>'));
    assert.match(text, /Reduce your exposure to spam, unwanted marketing, identity theft and online tracking\./);
    assert.match(text, /cannot guarantee that unwanted messages will stop/);
    assert.match(text, /No Spam Patterns account required\./);
    assert.ok(!/independent resource/i.test(text), 'independence claim held back until the owner confirms commercial relationships');
  });

  it('sections in the UX-review order (directory first, then progress, then guidance), with jump links to each in page order', async () => {
    const { text } = await get(s.base, '/opt-out');
    const order = ['directory', 'progress', 'safety', 'quick-start', 'drop', 'builder', 'ai', 'start', 'ai-history', 'ask-deleted', 'exposed', 'keep-off', 'glossary', 'methodology', 'further'];
    let at = 0;
    for (const id of order) {
      const i = text.indexOf(`<h2 id="${id}">`);
      assert.ok(i > at, `${id} after the previous section`);
      at = i;
    }
    const main = text.slice(text.indexOf('<main'), text.indexOf('</main>'));
    assert.ok(main.indexOf('<h2 ') === main.indexOf('<h2 id="directory">'), 'the directory is the first section');
    const jump = /<nav class="jump" aria-label="On this page"><ul>([\s\S]*?)<\/ul><\/nav>/.exec(text)![1]!;
    const jumpIds = [...jump.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(jumpIds, ['directory', 'progress', 'safety', 'quick-start', 'drop', 'builder', 'ai', 'start', 'keep-off', 'glossary', 'methodology']);
    for (const id of jumpIds) assert.ok(text.includes(`<h2 id="${id}">`), `jump target #${id} exists`);
    assert.ok(text.includes('<div class="tools-grid" id="tools">'), 'generators share one grid');
  });

  it('search first: organization or brand search and location lead; the other filters and the sort are under More filters; official links come before guidance and progress', async () => {
    const { text } = await get(s.base, '/opt-out');
    const at = (s2: string) => {
      const i = text.indexOf(s2);
      assert.ok(i > 0, s2);
      return i;
    };
    assert.match(text, /<label for="dir-q">Organization or brand<\/label>/);
    const more = text.slice(at('<details class="dir-more" id="dir-more">'), text.indexOf('</details>', at('<details class="dir-more" id="dir-more">')));
    for (const id of ['dir-cat', 'dir-type', 'dir-status', 'dir-cost', 'dir-prog', 'dir-sort']) assert.ok(more.includes(`id="${id}"`), `${id} under More filters`);
    for (const id of ['dir-q', 'dir-jur']) assert.ok(!more.includes(`id="${id}"`), `${id} is not hidden`);
    assert.ok(at('id="dir-q"') < at('id="dir-jur"') && at('id="dir-jur"') < at('id="dir-more"'), 'search, then location, then More filters');
    // Official links (the directory rows) before the guidance and the progress tracker.
    assert.ok(at('id="dir-body"') < at('<h2 id="progress">'), 'results before progress');
    assert.ok(at('<h2 id="progress">') < at('<h2 id="safety">'), 'progress before guidance');
    assert.ok(at('id="dir-body"') < at('<h2 id="quick-start">'));
    // Safety guidance stays beside the links, and points at the full section.
    const tools = text.slice(at('id="dir-tools"'), at('id="dir-body"'));
    assert.match(tools, /Every link goes to the organization’s own page/);
    assert.match(tools, /cannot guarantee that unwanted messages will stop/);
    assert.match(tools, /<a href="#safety">What to do first<\/a>/);
    // The progress section now points up at the directory.
    assert.match(text, /Set a status on any row of the directory above\./);
  });

  it('no-results state offers "Clear filters and keep search" beside the full reset, in every language', async () => {
    const want = { en: 'Clear filters and keep search', es: 'Quitar filtros y mantener la búsqueda', vi: 'Bỏ bộ lọc, giữ từ khóa tìm kiếm' };
    for (const [lang, label] of Object.entries(want)) {
      const { text } = await get(s.base, `/opt-out${lang === 'en' ? '' : `?lang=${lang}`}`);
      const empty = text.slice(text.indexOf('<div id="dir-empty"'), text.indexOf('</div>', text.indexOf('<div id="dir-empty"')));
      assert.ok(empty.includes(`<button class="btn btn-primary" type="button" id="dir-empty-keep">${label}</button>`), lang);
      assert.ok(empty.includes('id="dir-empty-reset"'), `${lang}: full reset kept`);
      const msgs = JSON.parse(/<div id="optout-msgs" hidden data-msgs="([^"]*)"/.exec(text)![1]!.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
      assert.ok(msgs['More filters ({n} in use)'].includes('{n}'), `${lang}: in-use label`);
    }
  });

  it('immediate response: no STOP to unknown senders, 7726, and the verified FTC, FCC and IdentityTheft.gov links', async () => {
    const { text } = await get(s.base, '/opt-out');
    const sec = text.slice(text.indexOf('<h2 id="safety">'), text.indexOf('<h2 id="quick-start">'));
    assert.match(sec, /Do not reply STOP to a message you do not recognize\./);
    assert.match(sec, /reply STOP if you are sure the message really comes from that company/);
    assert.match(sec, /Forward it to 7726 \(SPAM\)/);
    for (const u of ['https://reportfraud.ftc.gov/', 'https://consumercomplaints.fcc.gov/', 'https://www.identitytheft.gov/']) assert.ok(sec.includes(`href="${u}" rel="noopener noreferrer"`), u);
    assert.ok(sec.includes('<a href="/report">Report it here</a>'));
  });

  it('quick start and credit freezes: the three bureaus, and freezes do not stop spam', async () => {
    const { text } = await get(s.base, '/opt-out');
    const qs = text.slice(text.indexOf('<h2 id="quick-start">'), text.indexOf('<h2 id="drop">'));
    assert.equal(qs.match(/<li>/g)?.length, 6);
    assert.match(qs, /Equifax, Experian and TransUnion/);
    assert.match(qs, /it does not stop spam/);
    assert.ok(qs.includes('href="https://myactivity.google.com/results-about-you"'));
  });

  it('DROP callout: residents only, verified timing that is not a deletion deadline, status meanings, portal link', async () => {
    const { text } = await get(s.base, '/opt-out');
    const sec = text.slice(text.indexOf('<h2 id="drop">'), text.indexOf('</section>', text.indexOf('<h2 id="drop">')));
    assert.match(sec, /California residents only/);
    assert.match(sec, /not available to people who live elsewhere/);
    assert.match(sec, /since August 1, 2026, registered data brokers must process DROP requests at least once every 45 days, and have up to 90 days to report a status\. That is a schedule for checking, not a deadline for deletion\./);
    assert.match(sec, /Only Deleted means data was deleted\./);
    assert.ok(sec.includes('href="https://consumer.drop.privacy.ca.gov/" rel="noopener noreferrer"'));
    assert.ok(sec.includes('href="https://privacy.ca.gov/drop/how-drop-works/"'));
  });

  it('methodology: statuses and counts, review dates, storage, outdated-link reporting without personal details', async () => {
    const { text } = await get(s.base, '/opt-out');
    const sec = text.slice(text.indexOf('<h2 id="methodology">'), text.indexOf('<h2 id="further">'));
    for (const s2 of ['Verified', 'Source-confirmed', 'Restricted', 'Needs review', 'Discontinued', 'Pending review']) assert.ok(sec.includes(`>${s2}</span>`), s2);
    assert.match(sec, /A page that loads is not proof the instructions are right/);
    assert.match(sec, new RegExp(`directory version ${DATASET.dataset_version.replace(/\./g, '\\.')}`));
    assert.match(sec, /Please do not include any personal details\./);
    assert.match(sec, /never stored or sent/);
  });

  it('no form, no named fields, no inline script, style or handlers, no cookies; only same-site scripts', async () => {
    const { text, headers } = await get(s.base, '/opt-out');
    const main = text.slice(text.indexOf('<main'), text.indexOf('</main>'));
    assert.ok(!/<form\b/i.test(main), 'nothing can be submitted');
    assert.ok(!/<(input|select|textarea)\b[^>]*\bname=(?!"ai-mode")/i.test(main), 'no named fields (except the mode radio group)');
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(withoutGa4(text, '/opt-out')), 'no inline script except the GA4 config');
    assert.ok(!/\son[a-z]+="/i.test(text), 'no inline handlers');
    assert.ok(!/\sstyle="/i.test(text) && !/<style\b/i.test(text), 'no inline style');
    assert.deepEqual([...text.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), ['/static/js/theme.js', '/static/js/lang.js', '/static/js/pwa.js', '/static/js/directory.js', '/static/js/optout.js', '/static/js/tracker.js']);
    assert.equal(headers.get('set-cookie'), null);
    for (const f of ['directory.js', 'optout.js', 'tracker.js']) assert.equal((await get(s.base, `/static/js/${f}`)).status, 200, f);
  });

  it('links only to checked destinations; external links carry noopener noreferrer; backlog names are never linked', async () => {
    const { text } = await get(s.base, '/opt-out');
    const main = text.slice(text.indexOf('<main'), text.indexOf('</main>'));
    const allowed = new Set([
      ...ENTRIES.flatMap((e) => [e.official_url, ...e.more_links.map((l) => l.url), ...e.source_urls].filter(Boolean) as string[]),
      ...DATASET.resources.flatMap((r) => r.links.map((l) => l.url)),
      ...DATASET.official_links.map((o) => o.url),
      'https://myactivity.google.com/results-about-you',
      'https://github.com/reseed-ops/spam-patterns/issues',
    ]);
    const anchors = [...main.matchAll(/<a\s([^>]*)>/g)].map((m) => m[1]!);
    let external = 0;
    for (const a of anchors) {
      const href = /href="([^"]*)"/.exec(a)![1]!;
      if (/^https?:/.test(href)) {
        external++;
        assert.ok(allowed.has(href.replace(/&amp;/g, '&')), href);
        assert.match(a, /rel="noopener noreferrer"/, href);
      } else assert.match(href, /^(\/|#|mailto:[A-Za-z0-9._%+-]+@[a-z0-9.-]+$|tel:\d+$)/i, href);
      if (/target="_blank"/.test(a)) assert.match(a, /rel="noopener noreferrer"/);
    }
    assert.ok(external > 60);
    // Unverified candidates and blocked sites are named only, never linked.
    const hosts = [...main.matchAll(/href="https?:\/\/([^/"]+)/g)].map((m) => m[1]!.toLowerCase());
    const blocked = /(?:^|\.)(truepeoplesearch|fastpeoplesearch|familytreenow|usphonebook|zabasearch|radaris|nuwber|peoplefinders|peekyou|aboutads|youradchoices|facebook|instagram|twitter|x|neustar|liveramp|epsilon|data-axle|dataaxle|corelogic|verisk|lotame|inmarket|id5|smartbackgroundchecks|clustrmaps|searchpeoplefree|cyberbackgroundchecks|moneymailer|valassis|redplum|roku|lg|bing)\.[a-z.]+$/;
    for (const h of hosts) assert.ok(!blocked.test(h), h);
    assert.ok(main.includes('TruePeopleSearch'), 'named in "Not listed yet"');
  });

  it('email generator: only generator entries, with their own types; web-form-only entries carry no address', async () => {
    const { text } = await get(s.base, '/opt-out');
    const select = text.slice(text.indexOf('<select id="e-org">'), text.indexOf('</select>', text.indexOf('<select id="e-org">')));
    const opts = [...select.matchAll(/<option value="([a-z0-9-]+)"([^>]*)>/g)];
    assert.deepEqual(opts.map((m) => m[1]), generatorEntries().map((e) => e.id));
    for (const [, id, attrs] of opts) {
      const e = ENTRIES.find((x) => x.id === id)!;
      assert.ok(attrs!.includes(`data-types="${emailTypesFor(e).join(' ')}"`), id!);
      if (e.email) assert.ok(attrs!.includes(`data-email="${e.email}"`), id!);
      else assert.ok(!/data-email=/.test(attrs!), `${id}: no invented address`);
    }
    assert.match(select, />PeopleConnect \(web form only\)<\/option>/);
    for (const id of ['e-org', 'e-type', 'e-name', 'e-url', 'e-ref', 'e-copy-subject', 'e-copy-body', 'e-copy-all', 'e-mailto', 'e-clear', 'e-status']) assert.ok(text.includes(`id="${id}"`), id);
    assert.match(text, /<div id="email-app" hidden>/);
    for (const id of ['e-name', 'e-url', 'e-ref']) assert.match(text, new RegExp(`<input id="${id}" type="text"[^>]*autocomplete="off"`), id);
    assert.match(text, /hands the draft to your own email app/);
    assert.match(text, /Never send ID images, Social Security numbers or other sensitive data by ordinary email or chat/);
    assert.match(text, /may not match the records a company holds/);
  });

  it('is in the sitemap and the counter, under the "Opt out & resources" tab', async () => {
    assert.ok((SITEMAP_PATHS as readonly string[]).includes('/opt-out'));
    assert.ok(SITEMAP_XML.includes('<loc>https://spampatterns.com/opt-out</loc>'));
    const { text } = await get(s.base, '/opt-out');
    // Selected once in the tab strip and once in the narrow-screen Menu (the same destinations).
    const tabs = text.slice(text.indexOf('<nav class="nav-tabs"'), text.indexOf('</nav>', text.indexOf('<nav class="nav-tabs"')));
    const menu = text.slice(text.indexOf('<details class="hd-drop nav-menu">'), text.indexOf('</details>', text.indexOf('<details class="hd-drop nav-menu">')));
    for (const nav of [tabs, menu]) assert.equal(nav.match(/<a href="\/opt-out" aria-current="page">Opt out &amp; resources<\/a>/g)?.length, 1);
    assert.equal(text.match(/<a href="\/opt-out" aria-current="page">Opt out &amp; resources<\/a>/g)?.length, 2);
    const before = JSON.parse((await get(s.base, '/stats')).text) as { pages: Record<string, number> };
    await get(s.base, '/opt-out');
    const after = JSON.parse((await get(s.base, '/stats')).text) as { pages: Record<string, number> };
    assert.equal(after.pages['/opt-out'], (before.pages['/opt-out'] ?? 0) + 1);
  });
});

// ---- Real browser: generator behavior and the network/storage audit ----

const PW = process.env.PLAYWRIGHT_CORE || '/tmp/stm-e2e/node_modules/playwright-core';
const CHROME = process.env.CHROME || join(homedir(), '.cache/ms-playwright/chromium-1254/chrome-linux64/chrome');
const skip = existsSync(PW) && existsSync(CHROME) ? false : 'needs playwright-core and a Chromium (set PLAYWRIGHT_CORE and CHROME)';

describe('browser: /opt-out email generator', { skip }, () => {
  let s: TestServer;
  let browser: any;
  before(async () => {
    s = await startServer();
    const { chromium } = createRequire(import.meta.url)(PW);
    // Serve a stand-in for the GA4 gtag.js: no live Google script or hits from tests (test/ga4.ts).
    browser = stubGtagIn(await chromium.launch({ executablePath: CHROME, headless: true }));
  });
  after(async () => {
    await browser?.close();
    await s?.close();
  });

  const SECRET_NAME = 'Zyx Secretname Q';
  const SECRET_URL = 'https://www.spokeo.com/Zyx-Secretname/p999';
  const SECRET_REF = 'REF-SECRET-4242';

  for (const [label, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['phone', { width: 390, height: 844 }],
  ] as const) {
    it(`builds every type, handles form-only entries, copies and clears; drafts never leave the browser (${label})`, async () => {
      const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
      await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: s.base });
      const page = await context.newPage();
      const problems: string[] = [];
      page.on('console', (m: any) => {
        if ((m.type() === 'error' || m.type() === 'warning') && !/Service Worker registration blocked by Playwright/.test(m.text())) problems.push(m.text());
      });
      page.on('pageerror', (e: Error) => problems.push(e.message));
      // Every request the page makes, anywhere, with its URL and body.
      const requests: string[] = [];
      page.on('request', (r: any) => requests.push(`${r.method()} ${r.url()} ${r.postData() ?? ''}`));
      await page.goto(s.base + '/opt-out');
      await page.waitForSelector('#email-app:not([hidden])');
      requests.length = 0;

      assert.equal(await page.isVisible('#e-out'), false, 'nothing until an organization is chosen');
      await page.selectOption('#e-org', 'spokeo');
      // Spokeo takes suppression (and follow-ups) only.
      const enabled = await page.$$eval('#e-type option', (os: any[]) => os.filter((o) => !o.disabled).map((o) => o.value));
      assert.deepEqual(enabled, ['suppression', 'follow-up']);
      await page.fill('#e-name', SECRET_NAME);
      await page.fill('#e-url', SECRET_URL);
      assert.equal(await page.textContent('#e-subject'), 'Personal information removal request');
      assert.match((await page.textContent('#e-body'))!, new RegExp(`Relevant listing: ${SECRET_URL.replace(/[.\/]/g, '\\$&')}`));
      assert.equal(await page.textContent('#e-to'), 'privacy@spokeo.com');
      const href: string = await page.getAttribute('#e-mailto', 'href');
      assert.equal(parseMailto(href).to, 'privacy@spokeo.com');
      assert.match(parseMailto(href).body, new RegExp(SECRET_NAME));
      assert.equal(await page.isVisible('#e-mailto-note'), true, 'says plainly the draft opens the email app');

      // A bad URL is flagged and left out of the draft.
      await page.fill('#e-url', 'javascript:alert(1)');
      assert.equal(await page.isVisible('#e-e-url'), true);
      assert.ok(!/javascript:/.test((await page.textContent('#e-body'))!));
      await page.fill('#e-url', '');
      assert.ok(!/Relevant listing/.test((await page.textContent('#e-body'))!));

      // Follow-up shows the reference field and uses it.
      await page.selectOption('#e-type', 'follow-up');
      assert.equal(await page.isVisible('#e-ref'), true);
      await page.fill('#e-ref', SECRET_REF);
      assert.equal(await page.textContent('#e-subject'), 'Follow-up on privacy request');
      assert.match((await page.textContent('#e-body'))!, new RegExp(`Earlier request reference: ${SECRET_REF}`));

      // Every type BeenVerified takes.
      await page.selectOption('#e-org', 'beenverified');
      for (const [type, [subject]] of Object.entries(SPEC)) {
        await page.selectOption('#e-type', type);
        assert.equal(await page.textContent('#e-subject'), subject, type);
      }

      // Web form only: wording plus the official form link, no address and no mailto.
      await page.selectOption('#e-org', 'peopleconnect');
      assert.equal(await page.isVisible('#e-mailto'), false);
      assert.equal(await page.isVisible('#e-formonly'), true);
      assert.equal(await page.getAttribute('#e-fo-link', 'href'), 'https://suppression.peopleconnect.us/');
      assert.equal(await page.getAttribute('#e-fo-link', 'rel'), 'noopener noreferrer');
      assert.ok(!/@/.test((await page.textContent('#e-to'))!), 'no invented address');

      // Copy with an accessible confirmation.
      await page.click('#e-copy-body');
      await page.waitForFunction(() => ((globalThis as any).document.getElementById('e-status')!.textContent ?? '').length > 0);
      assert.equal(await page.textContent('#e-status'), 'Copied the email body.');
      assert.match(await page.evaluate('navigator.clipboard.readText()'), /Hello PeopleConnect Privacy Team,/);
      await page.click('#e-copy-all');
      await page.waitForFunction(() => (globalThis as any).document.getElementById('e-status')!.textContent === 'Copied the subject and body.');

      // HTML typed into a field is shown as text, never parsed.
      await page.fill('#e-name', '<img src=x onerror="window.__pwned=1">');
      assert.equal(await page.evaluate('window.__pwned === 1'), false);
      assert.equal(await page.locator('#e-body img').count(), 0);

      // Clear draft empties every field and the output.
      await page.click('#e-clear');
      assert.equal(await page.inputValue('#e-name'), '');
      assert.equal(await page.inputValue('#e-url'), '');
      assert.equal(await page.inputValue('#e-ref'), '');
      assert.equal(await page.isVisible('#e-out'), false);
      assert.equal(await page.textContent('#e-status'), 'Draft cleared.');

      // The audit: nothing typed went anywhere.
      await page.fill('#e-name', SECRET_NAME);
      await page.selectOption('#e-org', 'spokeo');
      await page.fill('#e-url', SECRET_URL);
      await page.waitForTimeout(300);
      for (const r of requests) for (const secret of [SECRET_NAME, 'Secretname', SECRET_REF, 'p999']) assert.ok(!r.includes(secret) && !r.includes(encodeURIComponent(secret)), `leaked in request: ${r}`);
      assert.deepEqual(requests, [], 'typing and building made no request at all');
      assert.equal(page.url(), s.base + '/opt-out', 'nothing in the page URL');
      const storage: string = await page.evaluate('JSON.stringify([Object.assign({}, localStorage), Object.assign({}, sessionStorage), document.cookie])');
      for (const secret of ['Secretname', SECRET_REF, 'p999']) assert.ok(!storage.includes(secret), `stored: ${storage}`);
      const dbs: string = await page.evaluate("indexedDB.databases ? indexedDB.databases().then((d) => JSON.stringify(d)) : '[]'");
      assert.equal(dbs, '[]', 'no IndexedDB');

      const overflow: number = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth');
      assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);
      assert.deepEqual(problems, []);
      await context.close();
    });
  }
});
