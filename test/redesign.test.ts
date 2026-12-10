// Compact folder-tab redesign (Dec 2026): the overview is a data-first
// dashboard wired to live data, the kit's fixed snapshot and prototype copy
// never ship, every page stays CSP-clean (no inline style or handlers), and
// the new 3 x 3 grid mark is the logo, favicon and app icon everywhere.
// All reports filed here are synthetic.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, describe, it } from 'node:test';
import { MANIFEST } from '../src/app.ts';
import { BACKGROUND_COLOR, THEME_COLOR } from '../src/html.ts';
import { get, previewAndFile, startServer, type TestServer } from './helpers.ts';
import { withoutGa4 } from './ga4.ts';

const PAGES = ['/', '/?view=chart', '/?view=map', '/patterns', '/data', '/privacy', '/opt-out', '/report', '/report/complete', '/methodology', '/junk-mail', '/scams', '/project', '/delete', '/offline', '/no-such-page'];

/** The three KPI figures as shown (zero-padded) and as read by assistive tech. */
function kpis(html: string) {
  const sec = html.slice(html.indexOf('<section class="kpis"'), html.indexOf('</section>', html.indexOf('<section class="kpis"')));
  return [...sec.matchAll(/<p class="eyebrow">([^<]+)<\/p><p class="kpi-num num"><span aria-hidden="true">(\d+)<\/span><span class="visually-hidden">(\d+)<\/span><\/p>/g)].map((m) => [m[1], m[2], Number(m[3])]);
}

function pngSize(file: string): [number, number] {
  const b = readFileSync(new URL(`../public/static/icons/${file}`, import.meta.url));
  assert.equal(b.toString('latin1', 1, 4), 'PNG', file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe('redesign: live dashboard', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('empty instance: KPIs read 0 / 0 / 0, the empty states show, and no kit snapshot leaks in', async () => {
    const { text } = await get(s.base, '/');
    assert.deepEqual(kpis(text), [
      ['Reports filed', '00', 0],
      ['Regions represented', '00', 0],
      ['Published patterns', '00', 0],
    ]);
    assert.match(text, /No reports were filed in this date range\./);
    assert.match(text, /<strong>No patterns published yet\.<\/strong>/);
    assert.match(text, /<span class="tag">0 published<\/span>/);
    // The kit's fixed snapshot, placeholder links and concept labels never ship.
    // (The KPI figures themselves are checked above; "04" is also the pipeline panel's index.)
    for (const bad of ['SNAPSHOT', 'Snapshot', '03 DEC 2026', 'SEP 05', 'UI concept', 'Original website', 'prototype', 'fixed snapshot', 'not a live data connection', 'https://spampatterns.com/?lang=en', 'onclick', 'dashboard.js']) {
      assert.ok(!text.includes(bad), bad);
    }
    for (const code of ['254', '410', '814', '830', '949', '979']) assert.ok(!text.includes(`>${code}<`), `kit area code ${code}`);
  });

  it('after synthetic filings the KPIs, table bars, distribution and map follow the data and the selected range', async () => {
    const msgs = [
      ['(312) 555-0142', 'Your toll account has an unpaid balance of $4.15. Pay today at toll-pay-center.top to avoid a fee.'],
      ['(773) 555-0143', 'We buy houses for cash in any condition. Close in 7 days. Reply YES for a fair offer on your home.'],
      ['(212) 555-0144', 'Your package could not be delivered. Update your address at parcel-fix.top today.'],
    ];
    for (const [number, message] of msgs) {
      const r = await previewAndFile(s.base, { number: number!, message: message!, category: 'other', city: '', source: 'manual' });
      assert.equal(r.filed.status, 201, r.filed.text);
    }
    const home = (await get(s.base, '/')).text;
    assert.deepEqual(kpis(home), [
      ['Reports filed', '03', 3],
      ['Regions represented', '02', 2], // Illinois (312, 773) and New York (212)
      ['Published patterns', '00', 0],
    ]);
    assert.match(home, /<span class="num big">3<\/span> reports filed/);
    // Table: every filed code, with a bar sized from the largest count (all 1 here: full 52px).
    assert.equal(home.match(/<rect width="52" height="7"\/>/g)?.length, 3);
    // The intro and toolbar show the real selected range, never a fixed label.
    assert.match(home, /<p class="mono range-mono">Last 90 days · [A-Z][a-z]{2} \d{1,2}, \d{4} to [A-Z][a-z]{2} \d{1,2}, \d{4}<\/p>/);
    const all = (await get(s.base, '/?range=all')).text;
    assert.match(all, /<option value="all" selected>All time<\/option>/);
    assert.match(all, /<p class="mono range-mono">All time · /);

    // Distribution: one row per state, largest first, bars relative to the largest.
    const chart = (await get(s.base, '/?view=chart')).text;
    assert.ok(chart.includes('id="chart-view"') && !chart.includes('id="table-view"') && !chart.includes('id="map-view"'));
    const rows = [...chart.matchAll(/<li class="dist-row"><a href="([^"]+)">([^<]+)<\/a><svg class="track"[^>]*><rect width="(\d+)" height="12"\/><\/svg><span class="num">(\d+)<\/span><\/li>/g)].map((m) => [m[2], Number(m[3]), Number(m[4])]);
    assert.deepEqual(rows, [['Illinois', 100, 2], ['New York', 50, 1]]);
    assert.match(chart, /<a href="\/\?view=chart&amp;state=IL#detail-h">Illinois<\/a>/);
    assert.match(chart, /<a href="\/\?view=chart" aria-current="page">Distribution<\/a>/);
    // The map keeps working, with selection.
    const map = (await get(s.base, '/?view=map&state=IL')).text;
    assert.match(map, /class="tile-grid"/);
    assert.match(map, /<h3 id="detail-h" tabindex="-1">Illinois<\/h3>/);
  });

  it('the view switch is three links that keep the range; the range form keeps the view', async () => {
    const { text } = await get(s.base, '/?range=30&view=chart');
    const nav = text.slice(text.indexOf('<nav class="tabs"'), text.indexOf('</nav>', text.indexOf('<nav class="tabs"')));
    assert.deepEqual([...nav.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]), ['/?range=30', '/?range=30&amp;view=chart', '/?range=30&amp;view=map']);
    assert.equal(nav.match(/aria-current/g)?.length, 1);
    assert.match(text, /<input type="hidden" name="view" value="chart">/);
  });

  it('every report call to action goes to /report; panels link only to real routes', async () => {
    const { text } = await get(s.base, '/');
    const main = text.slice(text.indexOf('<main'), text.indexOf('</main>'));
    const internal = [...main.matchAll(/href="(\/[^"#]*)/g)].map((m) => m[1]!.replace(/&amp;/g, '&'));
    for (const h of new Set(internal)) assert.equal((await get(s.base, h)).status, 200, h);
    assert.ok(!/href="(#|https?:\/\/spampatterns)/.test(main), 'no placeholder or absolute self links');
    assert.match(text, /<a class="btn btn-primary btn-report" href="\/report">Report a spam text<\/a>/);
    assert.match(text, /<a class="btn btn-primary btn-block" href="\/report">/);
  });
});

describe('redesign: CSP-clean markup on every page', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());
  for (const lang of ['', 'es', 'vi']) {
    it(`${lang || 'en'}: no inline style attributes, <style>, inline scripts or handlers; the footer flags mark the language, the header has no language menu`, async () => {
      for (const p of PAGES) {
        const url = lang ? `${p}${p.includes('?') ? '&' : '?'}lang=${lang}` : p;
        const { text } = await get(s.base, url);
        assert.ok(!/\sstyle="/i.test(text), `inline style on ${url}`);
        assert.ok(!/<style\b/i.test(text), `<style> on ${url}`);
        assert.ok(!/<script(?![^>]*\ssrc=)[^>]*>/i.test(withoutGa4(text, url)), `inline script other than the GA4 config on ${url}`);
        assert.ok(!/\son[a-z]+="/i.test(text), `inline handler on ${url}`);
        // The language is marked once, on its footer flag; the header language menu (and its code label) is gone.
        assert.equal(text.match(/aria-current="true"/g)?.length, 1, url);
        assert.match(text, new RegExp(`<nav class="lang-switch" [^>]*>[\\s\\S]*?hreflang="${lang || 'en'}"[^>]*aria-current="true"`), url);
        assert.ok(!/lang-code|lang-menu/.test(text), `${url}: no header language menu`);
      }
    });
  }
});

describe('redesign: mark, icons and theme color', () => {
  it('theme color is the navy header; the splash background is the canvas', async () => {
    assert.equal(THEME_COLOR, '#152334');
    assert.equal(MANIFEST.theme_color, '#152334');
    assert.equal(BACKGROUND_COLOR, '#F4F6F8');
    const css = readFileSync(new URL('../public/static/css/app.css', import.meta.url), 'utf8');
    assert.match(css, /--navy: #152334;/);
    assert.match(css, /\.site-header \{ background: var\(--navy\);/);
  });

  it('PNG icons are regenerated at their declared sizes', () => {
    const want: Array<[string, number]> = [
      ['favicon-32.png', 32],
      ['apple-touch-icon.png', 180],
      ['icon-192.png', 192],
      ['icon-512.png', 512],
      ['icon-maskable-512.png', 512],
    ];
    for (const [f, n] of want) assert.deepEqual(pngSize(f), [n, n], f);
  });

  it('the service worker cache revision is bumped for the new CSS and icons', () => {
    const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
    // 13 for the redesign; later releases may bump it further (14: dark theme).
    assert.ok(Number(/var CACHE_REV = (\d+);/.exec(sw)![1]) >= 13);
  });
});

describe('redesign: opt-out findings tracker still wired', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());
  it('/opt-out keeps the tracker mount point and its script, in every language', async () => {
    for (const q of ['', '?lang=es', '?lang=vi']) {
      const { status, text } = await get(s.base, `/opt-out${q}`);
      assert.equal(status, 200);
      assert.match(text, /id="tracker-app"/);
      assert.match(text, /<script src="\/static\/js\/tracker\.js" defer><\/script>/);
      assert.match(text, /<a href="\/opt-out(\?lang=\w+)?" aria-current="page">/);
    }
  });
});
