// Main navigation as compact folder tabs (Dec 2026 redesign): one nav strip
// under the navy header, five left-aligned content-width tabs in a fixed
// order. The tab for the current route carries aria-current: "page" on the
// tab's own page, "location" on a page inside its section (/patterns/<id>,
// /junk-mail and /scams under "Opt out & resources"). Pages outside every
// section select no tab. There is no Menu button or toggle: on narrow
// screens the strip scrolls sideways inside itself. The footer nav stays
// plain links.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, describe, it } from 'node:test';
import { NAV, navCurrent } from '../src/html.ts';
import { get, startServer, type TestServer } from './helpers.ts';

const LINKS = [
  ['/', 'Overview'],
  ['/patterns', 'Patterns'],
  ['/data', 'Data'],
  ['/privacy', 'Privacy'],
  ['/opt-out', 'Opt out &amp; resources'],
] as const;
const css = readFileSync(new URL('../public/static/css/app.css', import.meta.url), 'utf8');
const rule = (sel: string) => {
  const i = css.indexOf(`${sel} {`);
  assert.ok(i >= 0, `rule ${sel}`);
  return css.slice(i, css.indexOf('}', i));
};

function mainNav(html: string): string {
  const m = /<nav class="nav-tabs" aria-label="[^"]+"><div class="wrap nav-row">(.*?)<\/div><\/nav>/.exec(html);
  assert.ok(m, 'main nav missing');
  return m[1]!;
}
const currents = (nav: string) => [...nav.matchAll(/<a href="([^"]+)" aria-current="(page|location)">/g)].map((m) => [m[1], m[2]]);

describe('main nav: folder tabs', () => {
  let s: TestServer;
  before(async () => {
    s = await startServer();
  });
  after(async () => {
    await s?.close();
  });

  for (const [current] of LINKS) {
    it(`${current}: five tabs in order, only ${current} is aria-current="page"`, async () => {
      const { status, text } = await get(s.base, current);
      assert.equal(status, 200);
      const expected = LINKS.map(([h, l]) => `<a href="${h}"${h === current ? ' aria-current="page"' : ''}>${l}</a>`).join('');
      assert.equal(mainNav(text), expected);
      const header = text.slice(text.indexOf('<header'), text.indexOf('</header>'));
      assert.equal(header.match(/aria-current=/g)?.length, 1, 'exactly one selected tab, in the header');
      assert.equal(text.split('class="nav-tabs"').length - 1, 1, 'one main nav (no separate mobile copy)');
    });
  }

  for (const [path, tab] of [['/junk-mail', '/opt-out'], ['/scams', '/opt-out']] as const) {
    it(`${path}: the ${tab} tab is the current location`, async () => {
      const { status, text } = await get(s.base, path);
      assert.equal(status, 200);
      assert.deepEqual(currents(mainNav(text)), [[tab, 'location']]);
    });
  }

  for (const path of ['/report', '/report/complete', '/methodology', '/project', '/delete', '/offline', '/no-such-page']) {
    it(`${path}: outside every tab's section, so no tab is selected`, async () => {
      const { text } = await get(s.base, path);
      assert.deepEqual(currents(mainNav(text)), []);
    });
  }

  it('navCurrent: own page, section pages and query strings', () => {
    assert.equal(navCurrent('/', '/'), 'page');
    assert.equal(navCurrent('/', '/patterns'), null, 'Overview owns only /');
    assert.equal(navCurrent('/patterns', '/patterns/abcd1234'), 'location');
    assert.equal(navCurrent('/opt-out', '/scams'), 'location');
    assert.equal(navCurrent('/privacy', '/privacy'), 'page');
    assert.equal(navCurrent('/data', '/data/schema.json'), 'location');
    assert.equal(navCurrent('/nope', '/nope'), null);
    for (const p of ['/', '/patterns', '/data', '/privacy', '/opt-out', '/junk-mail', '/scams', '/patterns/x']) {
      assert.equal(NAV.filter((n) => navCurrent(n.href, p)).length, 1, `exactly one tab for ${p}`);
    }
  });

  it('a filtered overview (?range=30&view=map) still selects Overview; deep links keep their query', async () => {
    const { text } = await get(s.base, '/?range=30&view=map');
    assert.deepEqual(currents(mainNav(text)), [['/', 'page']]);
  });

  for (const [lang, labels] of [
    ['es', ['Resumen', 'Patrones', 'Datos', 'Privacidad', 'Darse de baja y recursos']],
    ['vi', ['Tổng quan', 'Các mẫu', 'Dữ liệu', 'Quyền riêng tư', 'Gỡ tên và tài nguyên']],
  ] as const) {
    it(`?lang=${lang}: translated tab labels keep ?lang= and the same selected tab`, async () => {
      const { text } = await get(s.base, `/privacy?lang=${lang}`);
      const nav = mainNav(text);
      assert.deepEqual([...nav.matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]), [...labels]);
      assert.deepEqual(currents(nav), [[`/privacy?lang=${lang}`, 'page']]);
      for (const m of nav.matchAll(/href="([^"]+)"/g)) assert.match(m[1]!, new RegExp(`[?&]lang=${lang}$`));
    });
  }

  for (const [current] of LINKS) {
    it(`${current}: no Menu button, toggle or collapsible nav anywhere on the page`, async () => {
      const { text } = await get(s.base, current);
      // Content may use <details> (the opt-out directory's row details); navigation may not.
      const navs = [text.slice(text.indexOf('<header'), text.indexOf('</header>')), ...[...text.matchAll(/<nav\b[\s\S]*?<\/nav>/g)].map((m) => m[0])];
      for (const n of navs) assert.ok(!/<(details|summary)\b/i.test(n), 'no <details>/<summary> in the header or any nav');
      assert.ok(!/>\s*Menu\s*</.test(text), 'no element whose text is "Menu"');
      assert.ok(!/aria-expanded|aria-controls|nav-toggle|menu-toggle/i.test(text), 'no toggle attributes or classes');
      const header = text.slice(text.indexOf('<header'), text.indexOf('</header>'));
      assert.ok(!/\bhidden\b/.test(header), 'nothing in the header is hidden');
      assert.match(header, /<a class="btn btn-primary btn-report" href="\/report">Report a spam text<\/a>/);
    });
  }

  it('the footer nav is untouched: no class, plain links', async () => {
    const { text } = await get(s.base, '/');
    assert.match(text, /<nav aria-label="Footer"><a href="\/privacy">Privacy &amp; threat model<\/a>/);
  });

  it('CSS: folder-tab spec (strip, gap, inset, padding, type, borders, corners, colours) and no stretching or pills', () => {
    assert.match(css, /--strip: #E9EDF2;/);
    assert.match(css, /--tab-bg: #F3F5F8; --tab-active: #E0EBFC; --tab-border: #A9BFDF;/);
    assert.match(css, /--navy: #152334;/);
    assert.match(rule('.nav-tabs'), /background: var\(--strip\)/);
    const row = rule('.nav-row');
    for (const d of ['display: flex', 'gap: 3px', 'align-items: flex-end', 'padding-top: 5px', 'overflow-x: auto']) assert.ok(row.includes(d), d);
    const tab = rule('.nav-tabs a');
    for (const d of ['flex: 0 0 auto', 'padding: 4px 11px', 'background: var(--tab-bg)', 'border: 1px solid var(--divider)', 'border-bottom: 0', 'border-radius: 2px 2px 0 0', 'font-size: 12px', 'line-height: 18px', 'white-space: nowrap']) {
      assert.ok(tab.includes(d), d);
    }
    const active = rule('.nav-tabs a[aria-current]');
    for (const d of ['background: var(--tab-active)', 'border-color: var(--tab-border)', 'box-shadow: inset 0 2px var(--action)', 'color: var(--action)', 'font-weight: 700']) {
      assert.ok(active.includes(d), d);
    }
    assert.match(css, /\.nav-tabs a:focus-visible \{/);
    assert.match(css, /\.header-row \{[^}]*min-height: 58px/);
    // No stretched or pill tabs; only the strip scrolls sideways.
    assert.ok(!/\.nav-tabs a[^{]*\{[^}]*(flex: 1|flex-grow|999px)/.test(css));
    assert.ok(!/nav-mobile|nav-desktop/.test(css));
    assert.ok(!/site-footer[^{]*nav-tabs|nav-tabs[^{]*site-footer/.test(css));
  });
});
