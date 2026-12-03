// The opt-out directory dataset (data/optout-directory.json): types, loading
// and validation. It is the single source of truth for the /opt-out
// directory, its filters, the email generator and the AI prompt generator.
//
// The file is validated when this module loads, so a bad edit stops the
// server from starting (and fails `npm test`) instead of shipping. Unknown
// facts are null; nothing here may hold a visitor's data.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SCHEMA_VERSION = 1;

export const JURISDICTIONS = ['GLOBAL', 'US', 'US-CA'] as const;
export const METHODS = ['web-form', 'email', 'phone', 'mail', 'portal', 'account-settings', 'in-product'] as const;
export const REQUEST_TYPES = [
  'suppression',
  'deletion',
  'sale-sharing',
  'access',
  'de-indexing',
  'advertising-opt-out',
  'marketing-opt-out',
  'credit-freeze',
  'settings',
  'account-deletion',
] as const;
export const VERIFICATION_STATUSES = ['verified', 'source-confirmed', 'restricted', 'needs-review', 'discontinued', 'pending-review'] as const;
export const FEE_KINDS = ['free', 'paid', 'unknown'] as const;
/** Request types the email generator writes (follow-up is offered for every generator entry). */
export const EMAIL_TYPES = ['suppression', 'deletion', 'sale-sharing', 'access'] as const;
/** Categories whose entries take a written request, so the email generator offers them. */
export const GENERATOR_CATEGORIES = ['people-search', 'data-brokers'] as const;

export type Jurisdiction = (typeof JURISDICTIONS)[number];
export type Method = (typeof METHODS)[number];
export type RequestType = (typeof REQUEST_TYPES)[number];
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export type FeeKind = (typeof FEE_KINDS)[number];

export interface Link {
  url: string;
  label: string;
}

export interface Category {
  id: string;
  label: string;
}

export interface Entry {
  id: string;
  name: string;
  aliases: string[];
  covered_brands: string[];
  category: string;
  jurisdictions: Jurisdiction[];
  eligibility: string | null;
  methods: Method[];
  official_url: string | null;
  official_url_label: string | null;
  email: string | null;
  email_source: string | null;
  phone: string | null;
  more_links: Link[];
  request_types: RequestType[];
  verification: string | null;
  fee: { kind: FeeKind; amount: number | null; currency: string | null };
  account_required: boolean | null;
  processing_time_days: number | null;
  processing_note: string | null;
  irreversible: string | null;
  summary: string;
  caveats: string[];
  verification_status: VerificationStatus;
  last_verified: string;
  last_checked: string;
  source_urls: string[];
  review_notes: string;
}

export interface Resource {
  id: string;
  name: string;
  text: string;
  links: Link[];
  last_verified: string;
  last_checked: string;
}

export interface OfficialLink {
  id: string;
  url: string;
  label: string;
  status: VerificationStatus;
  last_verified: string;
  review_notes?: string;
}

export interface BacklogItem {
  name: string;
  category: string;
  status: VerificationStatus;
  note: string;
}

export interface Dataset {
  schema_version: number;
  dataset_version: string;
  updated: string;
  publisher: string;
  scope: string;
  _notes?: string[];
  categories: Category[];
  entries: Entry[];
  resources: Resource[];
  official_links: OfficialLink[];
  research_backlog: BacklogItem[];
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE = /^\d(?:[\d-]{6,14})\d$/;
/** Personal mailbox providers: an organization's official privacy address never lives here. */
const PERSONAL_MAIL = /@(?:gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|proton|protonmail|gmx|mail)\.[a-z.]+$/i;

function isDay(v: unknown): v is string {
  if (typeof v !== 'string' || !DAY.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** An https URL to a public host: no credentials, no port, no IP address, no fragment-only tricks. */
export function isSafeHttpsUrl(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 300 || /\s/.test(v)) return false;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return false;
  }
  return (
    u.protocol === 'https:' &&
    !u.username &&
    !u.password &&
    !u.port &&
    /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(u.hostname) &&
    !/^\d+(?:\.\d+){3}$/.test(u.hostname)
  );
}

const str = (v: unknown) => typeof v === 'string' && v.trim().length > 0;
const strOrNull = (v: unknown) => v === null || str(v);
const strArray = (v: unknown) => Array.isArray(v) && v.every(str);
const oneOf = <T extends readonly string[]>(list: T, v: unknown): v is T[number] => typeof v === 'string' && (list as readonly string[]).includes(v);

/** Every problem in a dataset, as readable lines (empty when valid). */
export function validateDataset(d: unknown): string[] {
  const out: string[] = [];
  const bad = (where: string, msg: string) => out.push(`${where}: ${msg}`);
  if (!d || typeof d !== 'object') return ['dataset: not an object'];
  const ds = d as Dataset;
  if (ds.schema_version !== SCHEMA_VERSION) bad('dataset', `schema_version must be ${SCHEMA_VERSION}`);
  if (!str(ds.dataset_version)) bad('dataset', 'dataset_version missing');
  if (!isDay(ds.updated)) bad('dataset', 'updated must be YYYY-MM-DD');
  if (!str(ds.publisher) || !str(ds.scope)) bad('dataset', 'publisher and scope are required');

  const cats = new Set<string>();
  if (!Array.isArray(ds.categories) || !ds.categories.length) bad('categories', 'missing');
  for (const c of ds.categories ?? []) {
    if (!ID.test(String(c?.id)) || cats.has(c.id)) bad(`category ${c?.id}`, 'id must be unique kebab-case');
    if (!str(c?.label)) bad(`category ${c?.id}`, 'label missing');
    cats.add(c.id);
  }

  const ids = new Set<string>();
  if (!Array.isArray(ds.entries) || !ds.entries.length) bad('entries', 'missing');
  for (const e of ds.entries ?? []) {
    const w = `entry ${e?.id}`;
    if (!ID.test(String(e?.id))) bad(w, 'id must be kebab-case');
    if (ids.has(e.id)) bad(w, 'duplicate id');
    ids.add(e.id);
    if (!str(e.name) || !str(e.summary)) bad(w, 'name and summary are required');
    if (!strArray(e.aliases) || !strArray(e.covered_brands) || !strArray(e.caveats)) bad(w, 'aliases, covered_brands and caveats must be string arrays');
    if (!cats.has(e.category)) bad(w, `unknown category ${e.category}`);
    if (!Array.isArray(e.jurisdictions) || !e.jurisdictions.length || !e.jurisdictions.every((j) => oneOf(JURISDICTIONS, j))) bad(w, 'jurisdictions');
    if (!Array.isArray(e.methods) || !e.methods.length || !e.methods.every((m) => oneOf(METHODS, m))) bad(w, 'methods');
    if (!Array.isArray(e.request_types) || !e.request_types.length || !e.request_types.every((r) => oneOf(REQUEST_TYPES, r))) bad(w, 'request_types');
    if (new Set(e.methods).size !== e.methods?.length || new Set(e.request_types).size !== e.request_types?.length) bad(w, 'duplicate method or request type');
    for (const k of ['eligibility', 'verification', 'processing_note', 'irreversible', 'email_source', 'official_url_label', 'phone'] as const) {
      if (!strOrNull(e[k])) bad(w, `${k} must be text or null`);
    }
    if (e.official_url !== null && !isSafeHttpsUrl(e.official_url)) bad(w, `official_url is not a safe https URL: ${e.official_url}`);
    if ((e.official_url === null) !== (e.official_url_label === null)) bad(w, 'official_url and official_url_label go together');
    if (e.email !== null && (typeof e.email !== 'string' || !EMAIL.test(e.email) || PERSONAL_MAIL.test(e.email))) bad(w, `email is not an organization address: ${e.email}`);
    if ((e.email === null) !== (e.email_source === null)) bad(w, 'email needs email_source (and only then)');
    if (e.methods?.includes('email') !== (e.email !== null)) bad(w, 'method "email" if and only if an email address is listed');
    if (e.phone !== null && !PHONE.test(String(e.phone))) bad(w, 'phone must be digits and dashes');
    if (e.methods?.includes('phone') !== (e.phone !== null)) bad(w, 'method "phone" if and only if a phone number is listed');
    if (e.official_url === null && e.email === null) bad(w, 'needs an official_url or an email');
    for (const l of e.more_links ?? []) if (!isSafeHttpsUrl(l?.url) || !str(l?.label)) bad(w, `more_links entry ${l?.url}`);
    if (!Array.isArray(e.more_links)) bad(w, 'more_links must be an array');
    if (!e.fee || !oneOf(FEE_KINDS, e.fee.kind)) bad(w, 'fee.kind');
    else if (e.fee.kind === 'paid' ? !(typeof e.fee.amount === 'number' && e.fee.amount > 0 && /^[A-Z]{3}$/.test(String(e.fee.currency))) : e.fee.amount !== null || e.fee.currency !== null) {
      bad(w, 'a paid fee needs amount and currency; free and unknown fees have neither');
    }
    if (!(e.account_required === null || typeof e.account_required === 'boolean')) bad(w, 'account_required must be true, false or null');
    if (!(e.processing_time_days === null || (Number.isInteger(e.processing_time_days) && e.processing_time_days > 0))) bad(w, 'processing_time_days must be a positive integer or null');
    if (!oneOf(VERIFICATION_STATUSES, e.verification_status)) bad(w, `verification_status ${e.verification_status}`);
    if (!isDay(e.last_verified) || !isDay(e.last_checked)) bad(w, 'last_verified and last_checked must be YYYY-MM-DD');
    else if (e.last_verified > e.last_checked || e.last_checked > ds.updated) bad(w, 'dates must satisfy last_verified <= last_checked <= updated');
    if (!Array.isArray(e.source_urls) || !e.source_urls.every(isSafeHttpsUrl)) bad(w, 'source_urls must be safe https URLs');
    if ((e.verification_status === 'verified' || e.verification_status === 'source-confirmed') && !e.source_urls?.length) bad(w, 'a verified or source-confirmed entry needs a source URL');
    if (typeof e.review_notes !== 'string') bad(w, 'review_notes must be a string');
  }

  const rids = new Set<string>();
  for (const r of ds.resources ?? []) {
    const w = `resource ${r?.id}`;
    if (!ID.test(String(r?.id)) || rids.has(r.id) || ids.has(r.id)) bad(w, 'id must be unique kebab-case');
    rids.add(r.id);
    if (!str(r.name) || !str(r.text)) bad(w, 'name and text are required');
    if (!Array.isArray(r.links) || !r.links.length || !r.links.every((l) => isSafeHttpsUrl(l?.url) && str(l?.label))) bad(w, 'links must be safe https URLs with labels');
    if (!isDay(r.last_verified) || !isDay(r.last_checked)) bad(w, 'dates');
  }
  for (const o of ds.official_links ?? []) {
    if (!ID.test(String(o?.id)) || !isSafeHttpsUrl(o?.url) || !str(o?.label) || !oneOf(VERIFICATION_STATUSES, o?.status) || !isDay(o?.last_verified)) bad(`official link ${o?.id}`, 'invalid');
  }
  const names = new Set((ds.entries ?? []).map((e) => e.name.toLowerCase()));
  for (const b of ds.research_backlog ?? []) {
    if (!str(b?.name) || !cats.has(b?.category) || !oneOf(VERIFICATION_STATUSES, b?.status) || typeof b?.note !== 'string') bad(`backlog ${b?.name}`, 'invalid');
    if (b?.status === 'verified' || b?.status === 'source-confirmed') bad(`backlog ${b?.name}`, 'a verified item belongs in entries, not the backlog');
    if (names.has(String(b?.name).toLowerCase())) bad(`backlog ${b?.name}`, 'also listed as an entry');
  }
  return out;
}

function load(): Dataset {
  const d = JSON.parse(readFileSync(fileURLToPath(new URL('../data/optout-directory.json', import.meta.url)), 'utf8')) as Dataset;
  const problems = validateDataset(d);
  if (problems.length) throw new Error(`data/optout-directory.json is invalid:\n  ${problems.join('\n  ')}`);
  return d;
}

export const DATASET: Dataset = load();
export const ENTRIES: readonly Entry[] = DATASET.entries;
export const CATEGORIES: readonly Category[] = DATASET.categories;

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function entryById(id: string): Entry | undefined {
  return ENTRIES.find((e) => e.id === id);
}

/** Request types the email generator can write for this entry (empty: not offered). */
export function emailTypesFor(e: Entry): string[] {
  if (!(GENERATOR_CATEGORIES as readonly string[]).includes(e.category)) return [];
  if (!e.email && !(e.official_url && e.methods.includes('web-form'))) return [];
  const types = EMAIL_TYPES.filter((t) => e.request_types.includes(t));
  return types.length ? [...types, 'follow-up'] : [];
}

/** Entries the email generator offers, in dataset order. */
export function generatorEntries(): Entry[] {
  return ENTRIES.filter((e) => emailTypesFor(e).length > 0);
}

/** Entry counts per verification status (for the methodology section and the report). */
export function statusCounts(): Record<VerificationStatus, number> {
  const out = Object.fromEntries(VERIFICATION_STATUSES.map((s) => [s, 0])) as Record<VerificationStatus, number>;
  for (const e of ENTRIES) out[e.verification_status] += 1;
  return out;
}
