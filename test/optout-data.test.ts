// The opt-out directory dataset (data/optout-directory.json) and its
// validator (src/optout-data.ts): unique IDs, valid enums, safe https
// destinations, separate validated emails, honest unknowns, the required
// official resources, and no user data anywhere in the file.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  DATASET,
  ENTRIES,
  FEE_KINDS,
  JURISDICTIONS,
  METHODS,
  REQUEST_TYPES,
  VERIFICATION_STATUSES,
  emailTypesFor,
  generatorEntries,
  isSafeHttpsUrl,
  statusCounts,
  validateDataset,
  type Dataset,
} from '../src/optout-data.ts';

const RAW = readFileSync(new URL('../data/optout-directory.json', import.meta.url), 'utf8');
const clone = (): Dataset => JSON.parse(RAW) as Dataset;

describe('opt-out dataset: validation', () => {
  it('the shipped dataset is valid', () => {
    assert.deepEqual(validateDataset(JSON.parse(RAW)), []);
    assert.equal(DATASET.schema_version, 1);
    assert.match(DATASET.dataset_version, /^\d{4}\.\d{2}\.\d{2}$/);
  });

  it('IDs are unique, stable kebab-case, and never reused by a resource', () => {
    const ids = ENTRIES.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const r of DATASET.resources) assert.ok(!ids.includes(r.id), r.id);
  });

  it('every enum value is one the schema knows', () => {
    const cats = new Set(DATASET.categories.map((c) => c.id));
    for (const e of ENTRIES) {
      assert.ok(cats.has(e.category), e.id);
      for (const j of e.jurisdictions) assert.ok((JURISDICTIONS as readonly string[]).includes(j), `${e.id} ${j}`);
      for (const m of e.methods) assert.ok((METHODS as readonly string[]).includes(m), `${e.id} ${m}`);
      for (const r of e.request_types) assert.ok((REQUEST_TYPES as readonly string[]).includes(r), `${e.id} ${r}`);
      assert.ok((VERIFICATION_STATUSES as readonly string[]).includes(e.verification_status), e.id);
      assert.ok((FEE_KINDS as readonly string[]).includes(e.fee.kind), e.id);
    }
  });

  it('every destination is a safe https URL; emails are separate validated fields', () => {
    const urls = [
      ...ENTRIES.flatMap((e) => [e.official_url, ...e.more_links.map((l) => l.url), ...e.source_urls].filter((u): u is string => !!u)),
      ...DATASET.resources.flatMap((r) => r.links.map((l) => l.url)),
      ...DATASET.official_links.map((o) => o.url),
    ];
    assert.ok(urls.length > 80);
    for (const u of urls) assert.ok(isSafeHttpsUrl(u), u);
    for (const e of ENTRIES) {
      if (e.email) assert.match(e.email, /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}$/, e.id);
      for (const u of [e.official_url, ...e.more_links.map((l) => l.url)]) assert.ok(!u || !/mailto:|@/.test(u), `${e.id}: no address inside a URL`);
    }
  });

  it('the validator rejects unsafe and invented data', () => {
    const cases: Array<[string, (d: Dataset) => void, RegExp]> = [
      ['duplicate id', (d) => (d.entries[1]!.id = d.entries[0]!.id), /duplicate id/],
      ['bad category', (d) => (d.entries[0]!.category = 'nope'), /unknown category/],
      ['bad status', (d) => ((d.entries[0] as { verification_status: string }).verification_status = 'confirmed'), /verification_status/],
      ['http url', (d) => (d.entries[0]!.official_url = 'http://example.com/'), /safe https/],
      ['javascript url', (d) => (d.entries[0]!.official_url = 'javascript:alert(1)'), /safe https/],
      ['credentials in url', (d) => (d.entries[0]!.official_url = 'https://user:pw@example.com/'), /safe https/],
      ['ip address', (d) => (d.entries[0]!.official_url = 'https://10.0.0.1/'), /safe https/],
      ['personal mailbox', (d) => { const e = d.entries.find((x) => x.email)!; e.email = 'someone@gmail.com'; }, /not an organization address/],
      ['email without method', (d) => { const e = d.entries.find((x) => x.email)!; e.methods = e.methods.filter((m) => m !== 'email'); }, /method "email"/],
      ['invented fee', (d) => (d.entries[0]!.fee = { kind: 'unknown', amount: 5, currency: 'USD' }), /paid fee/],
      ['paid without amount', (d) => (d.entries[0]!.fee = { kind: 'paid', amount: null, currency: null }), /paid fee/],
      ['guessed processing time', (d) => ((d.entries[0] as { processing_time_days: unknown }).processing_time_days = 'about a week'), /processing_time_days/],
      ['date order', (d) => (d.entries[0]!.last_verified = '2099-01-01'), /last_verified <= last_checked/],
      ['no source for verified', (d) => { const e = d.entries.find((x) => x.verification_status === 'verified')!; e.source_urls = []; }, /source URL/],
      ['verified item in backlog', (d) => (d.research_backlog[0]!.status = 'verified'), /belongs in entries/],
      ['backlog duplicate of entry', (d) => (d.research_backlog[0]!.name = d.entries[0]!.name), /also listed as an entry/],
    ];
    for (const [label, mutate, want] of cases) {
      const d = clone();
      mutate(d);
      const problems = validateDataset(d);
      assert.ok(problems.some((p) => want.test(p)), `${label}: ${problems.join(' | ') || 'no problem found'}`);
    }
  });

  it('unknown facts are null, never guessed: only stated processing times and fees appear', () => {
    const withDays = ENTRIES.filter((e) => e.processing_time_days !== null).map((e) => [e.id, e.processing_time_days]);
    assert.deepEqual(withDays, [['thatsthem', 3], ['donotcall', 31]]);
    const paid = ENTRIES.filter((e) => e.fee.kind === 'paid').map((e) => [e.id, e.fee.amount, e.fee.currency]);
    assert.deepEqual(paid, [['dmachoice', 8, 'USD']]);
    for (const e of ENTRIES) if (e.processing_time_days !== null) assert.ok(e.processing_note, `${e.id}: a stated time needs the source's own words`);
  });

  it('holds no user data: no visitor fields, no example personal details, only organization addresses', () => {
    const text = RAW.toLowerCase();
    for (const bad of ['example.com', '"full_name"', '"user', '"listing_url"', '"draft', 'avery', 'password"', '"ssn']) assert.ok(!text.includes(bad), bad);
    const emails = [...RAW.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)].map((m) => m[0].toLowerCase());
    const allowed = new Set(['privacy@peopleconnect.us', 'privacy@beenverified.com', 'privacy@spokeo.com', 'membersupport@mylife.com', 'mapsimagecollection@apple.com']);
    for (const m of emails) assert.ok(allowed.has(m), m);
  });
});

describe('opt-out dataset: required resources', () => {
  const byId = (id: string) => ENTRIES.find((e) => e.id === id)!;

  it('names Equifax, Experian and TransUnion as credit freezes (Innovis supplemental) and says freezes do not stop spam', () => {
    const freezes = ENTRIES.filter((e) => e.category === 'credit-identity');
    assert.deepEqual(freezes.map((e) => e.id), ['equifax-freeze', 'experian-freeze', 'transunion-freeze', 'innovis-freeze']);
    for (const id of ['equifax-freeze', 'experian-freeze', 'transunion-freeze']) {
      assert.match(byId(id).summary, /does not stop spam/, id);
      assert.ok(byId(id).more_links.some((l) => l.url === 'https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts'), id);
    }
    assert.match(byId('innovis-freeze').name, /supplemental/);
  });

  it('California DROP: portal plus agency pages, residents only, timing not stated as a deletion deadline', () => {
    const d = byId('california-drop');
    assert.equal(d.official_url, 'https://consumer.drop.privacy.ca.gov/');
    assert.deepEqual(d.more_links.map((l) => l.url), ['https://privacy.ca.gov/drop/', 'https://privacy.ca.gov/drop/how-drop-works/']);
    assert.deepEqual(d.jurisdictions, ['US-CA']);
    assert.match(d.eligibility!, /California residents only/);
    assert.match(d.processing_note!, /August 1, 2026/);
    assert.match(d.processing_note!, /45 days/);
    assert.match(d.processing_note!, /not a deadline for deletion/);
    assert.equal(d.fee.kind, 'free');
  });

  it('official reporting links are the verified FTC, FCC and IdentityTheft.gov destinations', () => {
    assert.deepEqual(
      DATASET.official_links.map((o) => o.url),
      [
        'https://reportfraud.ftc.gov/',
        'https://consumercomplaints.fcc.gov/',
        'https://www.identitytheft.gov/',
        'https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts',
        'https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages',
      ],
    );
    assert.equal(byId('optoutprescreen').official_url, 'https://www.optoutprescreen.com/');
    assert.match(byId('optoutprescreen').caveats.join(' '), /not a credit freeze/);
  });

  it('every resource the old page listed is still here (reconciled, not dropped)', () => {
    const urls = new Set([
      ...ENTRIES.flatMap((e) => [e.official_url, ...e.more_links.map((l) => l.url)]),
      ...DATASET.resources.flatMap((r) => r.links.map((l) => l.url)),
    ]);
    const before = [
      'https://suppression.peopleconnect.us/', 'https://www.beenverified.com/faq/privacy/', 'https://www.spokeo.com/optout', 'https://www.whitepages.com/suppression-requests',
      'https://www.donotcall.gov/register.html', 'https://www.dmachoice.org/register.php', 'https://www.valpak.com/remove-address', 'https://thenai.org/how-to-opt-out/',
      'https://support.google.com/maps/answer/15439776', 'https://myactivity.google.com/results-about-you', 'https://support.google.com/websearch/answer/9673730',
      'https://search.google.com/search-console/remove-outdated-content', 'https://myadcenter.google.com/', 'https://myaccount.google.com/activitycontrols',
      'https://myactivity.google.com/product/youtube', 'https://myaccount.google.com/activitycontrols/location',
      'https://www.equifax.com/personal/credit-report-services/credit-freeze/', 'https://www.experian.com/help/credit-freeze/', 'https://www.innovis.com/personal/securityFreeze',
      'https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts', 'https://www.verizon.com/support/verizon-custom-experience-programs-faqs/', 'https://att.com/PrivacyChoices',
      'https://www.t-mobile.com/privacy-center/dashboard', 'https://www.samsung.com/us/support/answer/ANS10010616/', 'https://account.microsoft.com/privacy/ad-settings',
      'https://maps.apple.com/imagecollection', 'https://help.venmo.com/cs/articles/changing-payment-privacy-hiding-past-payments-vhel191',
      'https://support.strava.com/en-us/articles/15402012-how-do-i-edit-my-map-visibility-on-strava', 'https://checkpeople.com/opt-out', 'https://thatsthem.com/optout',
      'https://pipl.com/personal-information-removal-request', 'https://www.acxiom.com/optout/', 'https://consumer.risk.lexisnexis.com/opt',
      'https://www.zoominfo.com/trust-center/your-privacy', 'https://www.lusha.com/privacy-center/request-removal/', 'https://www.apollo.io/privacy-policy/remove',
      'https://duckduckgo.com/duckduckgo-help-pages/email-protection/what-is-duckduckgo-email-protection', 'https://relay.firefox.com/', 'https://simplelogin.io/pricing/',
      'https://support.google.com/voice/answer/115061', 'https://www.privacy.com/pricing', 'https://justdeleteme.xyz/', 'https://haveibeenpwned.com/',
      'https://www.linkedin.com/help/linkedin/answer/a1337839', 'https://support.tiktok.com/en/account-and-privacy/account-privacy-settings',
      'https://joindeleteme.com/permission-slip/', 'https://www.techsafety.org/address-confidentiality-programs', 'https://privacy.ca.gov/drop/',
    ];
    for (const u of before) assert.ok(urls.has(u), u);
    // MyLife had an email route only; it is still there.
    assert.equal(byId('mylife').email, 'membersupport@mylife.com');
  });

  it('the research backlog stays out of the directory and holds every spec candidate', () => {
    const names = DATASET.research_backlog.map((b) => b.name);
    for (const n of ['TruePeopleSearch', 'FastPeopleSearch', 'FamilyTreeNow', 'USPhoneBook', 'Radaris', 'Nuwber', 'PeopleFinders', 'ZabaSearch', 'Whitepages Premium', 'SmartBackgroundChecks', 'ClustrMaps', 'SearchPeopleFree', 'CyberBackgroundChecks', 'Data Axle', 'Epsilon', 'LiveRamp', 'TransUnion / Neustar', 'CoreLogic', 'Verisk', 'ID5', 'Lotame', 'InMarket']) {
      assert.ok(names.includes(n), n);
    }
    for (const b of DATASET.research_backlog) assert.ok(!['verified', 'source-confirmed'].includes(b.status), b.name);
    assert.equal(ENTRIES.length, 42);
  });

  it('the email generator offers only people-search and broker entries with an email or web form, and their own request types', () => {
    const offered = generatorEntries().map((e) => e.id);
    assert.ok(offered.includes('spokeo') && offered.includes('acxiom'));
    for (const id of ['california-drop', 'lexisnexis', 'google-ad-center', 'equifax-freeze', 'apple-maps-look-around', 'donotcall']) assert.ok(!offered.includes(id), id);
    assert.deepEqual(emailTypesFor(byId('spokeo')), ['suppression', 'follow-up']);
    assert.deepEqual(emailTypesFor(byId('beenverified')), ['suppression', 'deletion', 'sale-sharing', 'access', 'follow-up']);
    assert.equal(byId('peopleconnect').email, null, 'the appeal address is not offered as a request route');
  });

  it('status counts add up to the entry count', () => {
    const c = statusCounts();
    assert.equal(Object.values(c).reduce((a, b) => a + b, 0), ENTRIES.length);
  });
});
