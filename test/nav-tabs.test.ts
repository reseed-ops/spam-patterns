// Main navigation as plain tabs (the Nov 2026 tab style, restored Dec 10 2026
// in place of the folder tabs): one tab row under the navy header, five
// left-aligned content-width tabs in a fixed order, always shown at every
// width, with no Menu. The tab for the current route carries aria-current:
// "page" on the tab's own page, "location" on a page inside its section
// (/patterns/<id>, /junk-mail and /scams under "Opt out & resources"). Pages
// outside every section select no tab. Where the tabs do not fit, the row
// scrolls sideways inside itself. The report button is the header's only
// control. The footer nav stays plain links.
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
function headerOf(html: string): string {
  return html.slice(html.indexOf('<header'), html.indexOf('</header>'));
}
const currents = (nav: string) => [...nav.matchAll(/<a href="([^"]+)" aria-current="(page|location)">/g)].map((m) => [m[1], m[2]]);

describe('main nav: plain tabs', () => {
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
      const header = headerOf(text);
      // One selected tab and nothing else selected in the header: no Menu, no language menu.
      assert.equal(header.match(/aria-current="(page|location)"/g)?.length, 1, 'only the tab');
      assert.equal(header.match(/aria-current="true"/g), null, 'no current language in the header');
      assert.equal(header.match(/<a href="([^"]+)"/g)?.length, 5, 'besides the wordmark and the report button, the header links only to the five tabs');
      assert.equal(text.split('class="nav-tabs"').length - 1, 1, 'one tab row');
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
    it(`${current}: no Menu, no language menu and no theme control in the header; the report button is its only control`, async () => {
      const { text } = await get(s.base, current);
      const header = headerOf(text);
      assert.ok(!/<details|<summary|nav-menu|lang-menu|hd-drop|hd-pop|hd-ctl|Main \(mobile\)|>Menu</.test(header), 'no Menu or drop-down');
      assert.ok(!/theme-ctl|themeButton|themeSelect|<select|<button/.test(header), 'no theme control');
      // No toggle wiring anywhere: the tabs are plain links.
      assert.ok(!/aria-expanded|aria-controls|nav-toggle|menu-toggle/i.test(text), 'no toggle attributes or classes');
      assert.ok(!/<[^>]*\shidden(?:[\s>=])/.test(header), 'nothing in the header has the hidden attribute');
      assert.match(header, /<div class="head-actions">\s*<a class="btn btn-primary btn-report" href="\/report">Report a spam text<\/a>\s*<\/div>/);
    });
  }

  for (const [lang, report] of [['es', 'Reportar un mensaje de spam'], ['vi', 'Báo cáo tin nhắn rác']] as const) {
    it(`?lang=${lang}: no Menu in the header in the page language either; the report button is translated and keeps ?lang=`, async () => {
      const { text } = await get(s.base, `/data?lang=${lang}`);
      const header = headerOf(text);
      assert.ok(!/Menú|Danh mục|<details/.test(header), 'no Menu');
      assert.ok(header.includes(`<div class="head-actions">\n      <a class="btn btn-primary btn-report" href="/report?lang=${lang}">${report}</a>\n    </div>`));
    });
  }

  it('CSS: the tab row is always shown at every width, with no Menu; the report button is never hidden', () => {
    assert.ok(!/\.nav-tabs \{[^}]*display: none/.test(css), 'the tab row is never hidden');
    assert.ok(!/\.nav-row \{[^}]*display: none/.test(css), 'the tab row is never hidden');
    assert.ok(!/nav-menu|lang-menu|hd-drop|hd-pop|hd-ctl/.test(css), 'no Menu or header drop-down rules');
    assert.ok(!/\.btn-report \{[^}]*display: none/.test(css), 'the report button is never hidden');
    // Narrow screens: the row scrolls sideways inside itself instead.
    assert.match(rule('.nav-row'), /overflow-x: auto/);
  });

  it('the footer nav is untouched: no class, plain links', async () => {
    const { text } = await get(s.base, '/');
    assert.match(text, /<nav aria-label="Footer"><a href="\/privacy">Privacy &amp; threat model<\/a>/);
  });

  it('CSS: plain-tab spec (row, gap, padding, type, borders, square corners, colours, top bar) and no stretching or pills', () => {
    assert.match(css, /--tab-bg: #F3F5F8; --tab-active: #E0EBFC; --tab-border: #A9BFDF;/);
    assert.match(css, /--navy: #152334;/);
    const nav = rule('.nav-tabs');
    for (const d of ['background: var(--surface)', 'box-shadow: inset 0 -1px 0 var(--divider)']) assert.ok(nav.includes(d), d);
    const row = rule('.nav-row');
    for (const d of ['display: flex', 'gap: 4px', 'align-items: flex-end', 'padding-top: 8px', 'overflow-x: auto']) assert.ok(row.includes(d), d);
    const tab = rule('.nav-tabs a');
    for (const d of ['flex: none', 'display: inline-flex', 'min-height: 32px', 'padding: 5px 12px', 'background: var(--tab-bg)', 'border: 1px solid var(--divider)', 'border-bottom: 0', 'border-radius: 0', 'font-size: 15px', 'font-weight: 650', 'line-height: 1.4', 'white-space: nowrap']) {
      assert.ok(tab.includes(d), d);
    }
    assert.match(rule('.nav-tabs a:hover'), /color: var\(--action-hover\); background: var\(--surface\)/);
    const active = rule('.nav-tabs a[aria-current]');
    for (const d of ['color: var(--action)', 'background: var(--tab-active)', 'box-shadow: inset 0 3px 0 var(--action)']) {
      assert.ok(active.includes(d), d);
    }
    assert.match(css, /@media \(max-width: 899px\) \{ \.nav-tabs a \{ font-size: 14px; padding: 5px 11px; \} \}/);
    // Square and short: no rounded corners and no 44px height left on any main-nav tab rule.
    assert.ok(!/\.nav-tabs a[^{]*\{[^}]*(border-radius: (?!0;)|min-height: 44px)/.test(css), 'no rounded or 44px nav tabs');
    assert.match(css, /\.nav-tabs a:focus-visible \{/);
    assert.ok(!/border-radius: 2px 2px 0 0|var\(--strip\)/.test(css), 'no folder-tab corners or grey strip left');
    assert.match(css, /\.header-row \{[^}]*min-height: 58px/);
    // No stretched or pill tabs; only the strip scrolls sideways.
    assert.ok(!/\.nav-tabs a[^{]*\{[^}]*(flex: 1|flex-grow|999px)/.test(css));
    assert.ok(!/nav-mobile|nav-desktop/.test(css));
    assert.ok(!/site-footer[^{]*nav-tabs|nav-tabs[^{]*site-footer/.test(css));
  });
});
