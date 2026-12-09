// Translation of the opt-out center's client-side text. The scripts
// (directory.js, optout.js) carry no dictionary of their own: the page passes
// every message they show as translated JSON in #optout-msgs, built with the
// site dictionaries. The generated email itself stays in English.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, describe, it } from 'node:test';
import vm from 'node:vm';
import { DICT } from '../src/i18n/index.ts';
import { get, startServer, type TestServer } from './helpers.ts';

const OPTOUT = readFileSync(new URL('../public/static/js/optout.js', import.meta.url), 'utf8');
const DIRECTORY = readFileSync(new URL('../public/static/js/directory.js', import.meta.url), 'utf8');
const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** The #optout-msgs JSON a page carries. */
function messages(html: string): Record<string, string> {
  const m = /<div id="optout-msgs" hidden data-msgs="([^"]*)"><\/div>/.exec(html);
  assert.ok(m, '#optout-msgs');
  return JSON.parse(unesc(m[1]!)) as Record<string, string>;
}

describe('/opt-out: client-side messages', () => {
  let s: TestServer;
  before(async () => (s = await startServer()));
  after(() => s.close());

  it('every message the scripts show is in #optout-msgs', async () => {
    const msgs = messages((await get(s.base, '/opt-out')).text);
    const used = [...OPTOUT.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g), ...DIRECTORY.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]!.replace(/\\'/g, "'"));
    assert.ok(used.length >= 20, 'found the t() calls');
    for (const k of used) assert.ok(k in msgs, `#optout-msgs has ${JSON.stringify(k)}`);
    for (const [k, v] of Object.entries(msgs)) assert.equal(v, k, 'English page: English messages');
    assert.ok(!/var L10N/.test(OPTOUT + DIRECTORY), 'no second dictionary in the scripts');
  });

  for (const lang of ['es', 'vi'] as const) {
    it(`messages are translated from the site dictionaries, placeholders intact (${lang})`, async () => {
      const msgs = messages((await get(s.base, `/opt-out?lang=${lang}`)).text);
      for (const [k, v] of Object.entries(msgs)) {
        assert.equal(v, DICT[k]?.[lang], k);
        assert.notEqual(v, k, `${lang}: translated ${k}`);
        assert.deepEqual((v.match(/\{\w+\}/g) ?? []).sort(), (k.match(/\{\w+\}/g) ?? []).sort(), `${lang} placeholders ${k}`);
      }
    });
  }

  it('the scripts fall back to English without #optout-msgs', () => {
    const sandbox: Record<string, unknown> = { document: { documentElement: { lang: 'es' }, getElementById: () => null } };
    sandbox.window = sandbox;
    vm.runInNewContext(OPTOUT, sandbox);
    const o = sandbox.STMOptOut as { validateDraft: (i: Record<string, string>) => Record<string, string> };
    assert.equal(o.validateDraft({ url: 'nope' }).url, 'Paste the full address of your listing, starting with https://, or leave this blank.');
  });

  it('the generated email stays in English in every page language', async () => {
    const sandbox: Record<string, unknown> = {};
    sandbox.window = sandbox;
    vm.runInNewContext(OPTOUT, sandbox);
    const o = sandbox.STMOptOut as { buildRequestEmail: (i: Record<string, string>) => { subject: string; body: string } };
    const e = o.buildRequestEmail({ type: 'deletion', orgName: 'Acxiom', name: 'Avery Example' });
    assert.equal(e.subject, 'Personal data deletion request');
    const es = (await get(s.base, '/opt-out?lang=es')).text;
    assert.match(es, /El correo se redacta en inglés/);
    assert.match((await get(s.base, '/opt-out?lang=vi')).text, /Email được viết bằng tiếng Anh/);
    const en = (await get(s.base, '/opt-out')).text;
    assert.ok(!en.includes('The email is written in English because these companies handle requests in English.'));
  });

  it('generator options carry translated form labels; form-only entries say so in the page language', async () => {
    const es = (await get(s.base, '/opt-out?lang=es')).text;
    assert.ok(es.includes(`data-form-label="${DICT['Spokeo opt-out']!.es}"`));
    assert.match(es, />PeopleConnect \(solo formulario web\)<\/option>/);
    assert.match((await get(s.base, '/opt-out')).text, />PeopleConnect \(web form only\)<\/option>/);
  });
});
