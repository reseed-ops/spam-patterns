// Opt-out directory on /opt-out: search, filters, sort and the visitor's own
// opt-out progress. Runs entirely in this browser.
//
// The rows are server-rendered from data/optout-directory.json; this script
// only shows, hides and reorders them. Nothing here makes a network request,
// and the search box never goes into the URL.
//
// Progress storage (localStorage, one versioned key): ONLY stable entry IDs,
// a status from the fixed list below, and the day the status was set. Never
// names, contact details, listing URLs, drafts or anything typed. If storage
// is unavailable (private mode, disabled, quota), progress still works on the
// page but is not kept, and the page says so. Malformed data and IDs that are
// no longer in the directory are ignored.
//
// The pure functions take explicit inputs (and an explicit storage object),
// so test/optout-directory.test.ts loads this file directly (window.STMDirectory).
(function (root) {
  'use strict';

  var KEY = 'stm.optout.progress.v1';
  var VERSION = 1;
  var MAX_ITEMS = 500;
  var STATUSES = ['not-started', 'awaiting-user', 'submitted', 'pending-verification', 'confirmed-complete', 'not-applicable', 'unsuccessful'];
  var ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var DAY = /^\d{4}-\d{2}-\d{2}$/;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today(now) {
    var d = now || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  // Lower-case, accents removed, spaces collapsed: "Tiếng" and "tieng" match.
  function fold(s) {
    var v = String(s == null ? '' : s).toLowerCase();
    try { v = v.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* old engines */ }
    return v.replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }

  // ---- progress data ----

  // {items: {id: {s, d}}, dropped: n} from stored text. Unknown IDs, bad
  // statuses and bad dates are dropped; anything malformed gives no items.
  function parse(raw, knownIds) {
    var out = { items: {}, dropped: 0 };
    if (!raw) return out;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return out; }
    if (!data || typeof data !== 'object' || data.v !== VERSION || !data.items || typeof data.items !== 'object' || Array.isArray(data.items)) return out;
    var known = null;
    if (knownIds) { known = {}; for (var i = 0; i < knownIds.length; i++) known[knownIds[i]] = true; }
    var n = 0;
    for (var id in data.items) {
      if (!Object.prototype.hasOwnProperty.call(data.items, id)) continue;
      var it = data.items[id];
      if (n >= MAX_ITEMS || !ID.test(id) || !it || typeof it !== 'object' || STATUSES.indexOf(it.s) < 0 || it.s === 'not-started') { out.dropped++; continue; }
      if (known && !known[id]) { out.dropped++; continue; }
      var rec = { s: it.s };
      if (typeof it.d === 'string' && DAY.test(it.d)) rec.d = it.d;
      out.items[id] = rec;
      n++;
    }
    return out;
  }

  // The exact text stored: version, then id -> {s, d}. Nothing else.
  function serialize(items) {
    var clean = {};
    var n = 0;
    for (var id in items) {
      if (!Object.prototype.hasOwnProperty.call(items, id) || n >= MAX_ITEMS) continue;
      var it = items[id];
      if (!ID.test(id) || !it || STATUSES.indexOf(it.s) < 0 || it.s === 'not-started') continue;
      clean[id] = it.d && DAY.test(it.d) ? { s: it.s, d: it.d } : { s: it.s };
      n++;
    }
    return { text: JSON.stringify({ v: VERSION, items: clean }), count: n };
  }

  function storage(store) {
    if (store) return store;
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  function load(knownIds, store) {
    var s = storage(store);
    if (!s) return { items: {}, dropped: 0, ok: false };
    var raw;
    try { raw = s.getItem(KEY); } catch (e) { return { items: {}, dropped: 0, ok: false }; }
    var p = parse(raw, knownIds);
    p.ok = true;
    return p;
  }

  // True if kept. An empty set removes the key.
  function save(items, store) {
    var s = storage(store);
    if (!s) return false;
    try {
      var r = serialize(items);
      if (r.count) s.setItem(KEY, r.text);
      else s.removeItem(KEY);
      return true;
    } catch (e) { return false; }
  }

  // Counts for the summary. Not applicable is left out of the denominator.
  function summarize(ids, items) {
    var done = 0, na = 0;
    for (var i = 0; i < ids.length; i++) {
      var it = items[ids[i]];
      if (!it) continue;
      if (it.s === 'confirmed-complete') done++;
      else if (it.s === 'not-applicable') na++;
    }
    var applicable = ids.length - na;
    return {
      total: ids.length,
      done: done,
      na: na,
      applicable: applicable,
      remaining: applicable - done,
      pct: applicable > 0 ? Math.round((done / applicable) * 100) : 0,
    };
  }

  // ---- search, filters, sort ----

  function jurisdictionMatch(rowJur, want) {
    if (!want) return true;
    var ok = want === 'GLOBAL' ? ['GLOBAL'] : want === 'US' ? ['GLOBAL', 'US'] : want === 'US-CA' ? ['GLOBAL', 'US', 'US-CA'] : [want];
    for (var i = 0; i < rowJur.length; i++) if (ok.indexOf(rowJur[i]) >= 0) return true;
    return false;
  }

  // row: {id, cat, jur[], status, types[], cost, search}; f: {q, cat, jur, type, status, cost, prog}
  function matches(row, f, items) {
    f = f || {};
    if (f.cat && row.cat !== f.cat) return false;
    if (f.status && row.status !== f.status) return false;
    if (f.cost && row.cost !== f.cost) return false;
    if (f.type && row.types.indexOf(f.type) < 0) return false;
    if (!jurisdictionMatch(row.jur, f.jur)) return false;
    if (f.prog) {
      var s = items && items[row.id] ? items[row.id].s : 'not-started';
      if (f.prog === 'done' && s !== 'confirmed-complete') return false;
      if (f.prog === 'todo' && (s === 'confirmed-complete' || s === 'not-applicable')) return false;
    }
    var q = fold(f.q);
    if (q) {
      var hay = fold(row.search);
      var words = q.split(' ');
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }

  // Stable sorts; ties keep the dataset order.
  function sortRows(rows, key) {
    var list = rows.slice();
    list.sort(function (a, b) {
      if (key === 'name') {
        var c = a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
        if (c) return c;
      } else if (key === 'verified') {
        if (a.verified !== b.verified) return a.verified < b.verified ? 1 : -1;
      }
      return a.order - b.order;
    });
    return list;
  }

  function filterRows(rows, f, items, sortKey) {
    var out = [];
    for (var i = 0; i < rows.length; i++) if (matches(rows[i], f, items)) out.push(rows[i]);
    return sortRows(out, sortKey || 'category');
  }

  root.STMDirectory = {
    KEY: KEY, VERSION: VERSION, STATUSES: STATUSES,
    parse: parse, serialize: serialize, load: load, save: save, summarize: summarize,
    matches: matches, sortRows: sortRows, filterRows: filterRows, fold: fold, today: today,
  };

  if (!root.document) return;
  var doc = root.document;
  var body = doc.getElementById('dir-body');
  if (!body) return;
  var $ = function (id) { return doc.getElementById(id); };

  var msgs = {};
  var msgEl = $('optout-msgs');
  try { msgs = (msgEl && JSON.parse(msgEl.getAttribute('data-msgs') || '{}')) || {}; } catch (e) { msgs = {}; }
  function t(s, vars) {
    var out = typeof msgs[s] === 'string' ? msgs[s] : s;
    return vars ? out.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? String(vars[k]) : m; }) : out;
  }

  var trs = Array.prototype.slice.call(body.querySelectorAll('tr[data-id]'));
  var rows = trs.map(function (tr) {
    return {
      el: tr,
      id: tr.getAttribute('data-id'),
      order: +tr.getAttribute('data-order'),
      cat: tr.getAttribute('data-cat'),
      jur: (tr.getAttribute('data-jur') || '').split(' '),
      status: tr.getAttribute('data-status'),
      types: (tr.getAttribute('data-types') || '').split(' '),
      cost: tr.getAttribute('data-cost'),
      name: tr.getAttribute('data-name') || '',
      verified: tr.getAttribute('data-verified') || '',
      search: tr.getAttribute('data-search') || '',
    };
  });
  var ids = rows.map(function (r) { return r.id; });

  // ---- progress ----
  var loaded = load(ids);
  var items = loaded.items;
  var canStore = loaded.ok;
  var progressApp = $('progress-app');
  var unsaved = $('pg-unsaved');
  var statusEl = $('pg-status');

  function warn(text) {
    if (!unsaved) return;
    unsaved.textContent = text || '';
    unsaved.hidden = !text;
  }

  function renderSummary() {
    var s = summarize(ids, items);
    if (!progressApp) return;
    $('pg-total').textContent = String(s.total);
    $('pg-done').textContent = String(s.done);
    $('pg-left').textContent = String(s.remaining);
    var bar = $('pg-bar');
    bar.value = s.pct;
    bar.textContent = s.pct + '%';
    $('pg-text').textContent = s.applicable > 0
      ? t('{done} of {applicable} applicable entries confirmed complete ({pct}%).', { done: s.done, applicable: s.applicable, pct: s.pct })
      : t('No applicable entries: everything is marked Not applicable.');
  }

  function persist() {
    var ok = save(items);
    if (!ok) warn(t('This browser is not keeping data for this site, so your progress will be lost when you leave the page.'));
    else warn('');
    return ok;
  }

  var selects = Array.prototype.slice.call(body.querySelectorAll('select.prog'));
  selects.forEach(function (sel) {
    var id = sel.getAttribute('data-id');
    sel.hidden = false;
    var none = sel.parentNode && sel.parentNode.querySelector('.prog-none');
    if (none) none.hidden = true;
    sel.value = items[id] ? items[id].s : 'not-started';
    sel.addEventListener('change', function () {
      var v = sel.value;
      if (STATUSES.indexOf(v) < 0) return;
      if (v === 'not-started') delete items[id];
      else items[id] = { s: v, d: today() };
      var ok = persist();
      renderSummary();
      if (statusEl) statusEl.textContent = ok ? t('Saved in this browser.') : '';
      applyFilters(false);
    });
  });

  if (progressApp) {
    progressApp.hidden = false;
    if (!canStore) warn(t('This browser is not keeping data for this site, so your progress will be lost when you leave the page.'));
    else if (loaded.dropped) {
      if (statusEl) statusEl.textContent = t('Some saved progress was for entries that are no longer listed; it was left out.');
      persist();
    }
    var resetBtn = $('pg-reset');
    var confirmBox = $('pg-confirm');
    resetBtn.addEventListener('click', function () {
      confirmBox.hidden = false;
      $('pg-reset-no').focus();
    });
    $('pg-reset-no').addEventListener('click', function () {
      confirmBox.hidden = true;
      resetBtn.focus();
    });
    $('pg-reset-yes').addEventListener('click', function () {
      items = {};
      persist();
      selects.forEach(function (sel) { sel.value = 'not-started'; });
      confirmBox.hidden = true;
      renderSummary();
      applyFilters(false);
      if (statusEl) statusEl.textContent = t('Progress cleared.');
      resetBtn.focus();
    });
    renderSummary();
  }

  // ---- filters ----
  var tools = $('dir-tools');
  if (!tools) return;
  tools.hidden = false;
  var F = { q: $('dir-q'), cat: $('dir-cat'), jur: $('dir-jur'), type: $('dir-type'), status: $('dir-status'), cost: $('dir-cost'), prog: $('dir-prog') };
  var sortEl = $('dir-sort');
  var countEl = $('dir-count');
  var empty = $('dir-empty');
  var moreLabel = $('dir-more-label');
  var lastCount = '';

  function current() {
    var f = {};
    for (var k in F) if (F[k]) f[k] = F[k].value;
    return f;
  }

  // The filters under "More filters" that are set, so the closed summary
  // still says when they narrow the list.
  function moreInUse() {
    var n = 0;
    for (var k in F) if (F[k] && k !== 'q' && k !== 'jur' && F[k].value) n++;
    return n;
  }

  function applyFilters(announce) {
    var shown = filterRows(rows, current(), items, sortEl ? sortEl.value : 'category');
    var visible = {};
    shown.forEach(function (r) { visible[r.id] = true; body.appendChild(r.el); });
    rows.forEach(function (r) {
      if (!visible[r.id]) { r.el.hidden = true; body.appendChild(r.el); } else r.el.hidden = false;
    });
    var text = t('Showing {shown} of {total} entries.', { shown: shown.length, total: rows.length });
    if (announce !== false || text !== lastCount) countEl.textContent = text;
    lastCount = text;
    empty.hidden = shown.length > 0;
    if (moreLabel) {
      var n = moreInUse();
      moreLabel.textContent = n ? t('More filters ({n} in use)', { n: n }) : t('More filters');
    }
  }

  function reset() {
    for (var k in F) if (F[k]) F[k].value = '';
    if (sortEl) sortEl.value = 'category';
    applyFilters(true);
  }

  // Every filter back to its default except the search text (and the sort,
  // which hides nothing), so a search can be broadened without retyping it.
  function clearKeepSearch() {
    for (var k in F) if (F[k] && k !== 'q') F[k].value = '';
    applyFilters(true);
  }

  for (var k in F) {
    if (!F[k]) continue;
    F[k].addEventListener(k === 'q' ? 'input' : 'change', function () { applyFilters(true); });
  }
  if (sortEl) sortEl.addEventListener('change', function () { applyFilters(true); });
  $('dir-reset').addEventListener('click', function () { reset(); F.q.focus(); });
  $('dir-empty-reset').addEventListener('click', function () { reset(); F.q.focus(); });
  var keep = $('dir-empty-keep');
  if (keep) keep.addEventListener('click', function () { clearKeepSearch(); F.q.focus(); });
  applyFilters(false);
})(typeof window !== 'undefined' ? window : globalThis);
