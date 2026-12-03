// Findings list on /opt-out ("Start here: find your own listings"). Runs
// entirely in this browser: each row (site, listing URL, data exposed,
// removal route, date checked) is kept in this browser's localStorage under
// one key. Nothing here makes a network request, sets a cookie, or sends
// what the visitor types to this site, and there is no account.
//
// Each row's next check is three months after its date checked, with the
// same month-end rule as the page's re-check reminder (optout.js addMonths:
// Nov 30 -> Feb 28 or 29); test/optout-tracker.test.ts checks they agree.
//
// If localStorage is unavailable (private mode, disabled, quota), the list
// still works on the page but is not kept, and the page says so.
//
// The pure functions take an explicit storage object, so
// test/optout-tracker.test.ts loads this file directly (window.STMTracker).
(function (root) {
  'use strict';

  var KEY = 'stm.findings.v1';
  var MAX = 100;
  var MAXLEN = { site: 100, url: 300, data: 200, route: 200 };

  // Interface text in Spanish and Vietnamese (the page's <html lang>); the
  // English is the key.
  var L10N = {
    'Enter the site where you found the listing.': {
      es: 'Escriba el sitio donde encontró la ficha.',
      vi: 'Hãy nhập tên trang nơi bạn tìm thấy hồ sơ.',
    },
    'Paste the full address, starting with https://, or leave this blank.': {
      es: 'Pegue la dirección completa, que empiece con https://, o deje este campo en blanco.',
      vi: 'Hãy dán địa chỉ đầy đủ, bắt đầu bằng https://, hoặc để trống ô này.',
    },
    'Enter the date you checked.': { es: 'Escriba la fecha en que lo revisó.', vi: 'Hãy nhập ngày bạn kiểm tra.' },
    'Your list is full. Remove a row before adding another.': {
      es: 'Su lista está llena. Quite una fila antes de agregar otra.',
      vi: 'Danh sách đã đầy. Hãy xóa một dòng trước khi thêm dòng mới.',
    },
    'Added to your list.': { es: 'Se agregó a su lista.', vi: 'Đã thêm vào danh sách.' },
    'Removed from your list.': { es: 'Se quitó de su lista.', vi: 'Đã xóa khỏi danh sách.' },
    'This browser is not keeping data for this site, so the list will be lost when you leave the page.': {
      es: 'Este navegador no guarda datos de este sitio, así que la lista se perderá cuando salga de la página.',
      vi: 'Trình duyệt này không lưu dữ liệu cho trang này, nên danh sách sẽ mất khi bạn rời trang.',
    },
    'Listing': { es: 'Ficha', vi: 'Hồ sơ' },
    'Data exposed': { es: 'Datos expuestos', vi: 'Dữ liệu bị lộ' },
    'Removal route': { es: 'Vía para quitarla', vi: 'Cách gỡ' },
    'Checked': { es: 'Revisado', vi: 'Đã kiểm tra' },
    'Next check': { es: 'Próxima revisión', vi: 'Lần kiểm tra tới' },
    'Remove': { es: 'Quitar', vi: 'Xóa' },
    'Remove {site} from the list': { es: 'Quitar {site} de la lista', vi: 'Xóa {site} khỏi danh sách' },
  };
  var LOCALE = { en: 'en-US', es: 'es-US', vi: 'vi-VN' };
  var LANG = (root.document && root.document.documentElement && root.document.documentElement.lang) || 'en';
  if (!LOCALE[LANG]) LANG = 'en';
  function t(s, vars) {
    var e = LANG === 'en' ? null : L10N[s];
    var out = e && e[LANG] ? e[LANG] : s;
    return vars ? out.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? String(vars[k]) : m; }) : out;
  }

  function clean(v, max) {
    var s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
    return max ? s.slice(0, max) : s;
  }
  function isUrl(v) {
    return /^https?:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/i.test(v) && v.length <= MAXLEN.url;
  }

  // 'YYYY-MM-DD' -> {y, m (0-11), d}, or null if it is not a real date.
  function parseDay(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = +m[1], mo = +m[2] - 1, d = +m[3];
    var dt = new Date(Date.UTC(y, mo, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayString(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }

  // Same day three months later, clamped to the end of a shorter month: the
  // rule optout.js uses for the calendar reminder.
  function nextCheck(day) {
    var p = parseDay(day);
    if (!p) return '';
    var m = p.m + 3;
    var last = new Date(Date.UTC(p.y, m + 1, 0)).getUTCDate();
    var dt = new Date(Date.UTC(p.y, m, Math.min(p.d, last)));
    return dayString(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  }

  function today(now) {
    var d = now || new Date();
    return dayString(d.getFullYear(), d.getMonth(), d.getDate());
  }

  // Returns {} when valid, or {field: message}.
  function validate(input) {
    var e = {};
    if (!clean(input.site)) e.site = t('Enter the site where you found the listing.');
    var url = clean(input.url);
    if (url && !isUrl(url)) e.url = t('Paste the full address, starting with https://, or leave this blank.');
    if (!parseDay(clean(input.checked))) e.checked = t('Enter the date you checked.');
    return e;
  }

  // A clean row, or null if the input is not a valid row.
  function makeRow(input) {
    if (!input || typeof input !== 'object') return null;
    if (Object.keys(validate(input)).length) return null;
    return {
      site: clean(input.site, MAXLEN.site),
      url: clean(input.url),
      data: clean(input.data, MAXLEN.data),
      route: clean(input.route, MAXLEN.route),
      checked: clean(input.checked),
    };
  }

  function storage(store) {
    if (store) return store;
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  // Every valid stored row, in the order added (at most MAX).
  function load(store) {
    var s = storage(store);
    if (!s) return [];
    var raw;
    try { raw = JSON.parse(s.getItem(KEY) || '[]'); } catch (e) { return []; }
    if (!Array.isArray(raw)) return [];
    var out = [];
    for (var i = 0; i < raw.length && out.length < MAX; i++) {
      var r = makeRow(raw[i]);
      if (r) out.push(r);
    }
    return out;
  }

  // True if the list was kept.
  function save(list, store) {
    var s = storage(store);
    if (!s) return false;
    try {
      if (list.length) s.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
      else s.removeItem(KEY);
      return true;
    } catch (e) { return false; }
  }

  root.STMTracker = { KEY: KEY, MAX: MAX, validate: validate, makeRow: makeRow, nextCheck: nextCheck, load: load, save: save, today: today };

  if (!root.document) return;
  var app = root.document.getElementById('tracker-app');
  if (!app) return;
  var doc = root.document;
  var $ = function (id) { return doc.getElementById(id); };
  var fields = { site: $('t-site'), url: $('t-url'), data: $('t-data'), route: $('t-route'), checked: $('t-date') };
  var listEl = $('t-list');
  var emptyEl = $('t-empty');
  var statusEl = $('t-status');
  var warnEl = $('t-unsaved');
  app.hidden = false;

  var rows = load();
  fields.checked.value = today();

  function fmt(day) {
    var p = parseDay(day);
    if (!p) return day;
    try {
      return new Date(Date.UTC(p.y, p.m, p.d)).toLocaleDateString(LOCALE[LANG], { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
    } catch (e) { return day; }
  }

  function dlRow(dl, label, value) {
    var dt = doc.createElement('dt');
    dt.textContent = label;
    var dd = doc.createElement('dd');
    if (value && value.nodeType) dd.appendChild(value);
    else dd.textContent = value;
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  function render() {
    listEl.textContent = '';
    emptyEl.hidden = rows.length > 0;
    rows.forEach(function (r, i) {
      var li = doc.createElement('li');
      var h = doc.createElement('h3');
      h.textContent = r.site;
      li.appendChild(h);
      var dl = doc.createElement('dl');
      dl.className = 'dl compact';
      if (r.url) {
        var a = doc.createElement('a');
        a.href = r.url;
        a.rel = 'noopener noreferrer';
        a.textContent = r.url;
        dlRow(dl, t('Listing'), a);
      }
      if (r.data) dlRow(dl, t('Data exposed'), r.data);
      if (r.route) dlRow(dl, t('Removal route'), r.route);
      dlRow(dl, t('Checked'), fmt(r.checked));
      dlRow(dl, t('Next check'), fmt(nextCheck(r.checked)));
      li.appendChild(dl);
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-secondary';
      b.textContent = t('Remove');
      b.setAttribute('aria-label', t('Remove {site} from the list', { site: r.site }));
      b.addEventListener('click', function () {
        rows.splice(i, 1);
        persist();
        render();
        statusEl.textContent = t('Removed from your list.');
        fields.site.focus();
      });
      li.appendChild(b);
      listEl.appendChild(li);
    });
  }

  function persist() {
    warnEl.hidden = save(rows);
    if (!warnEl.hidden) warnEl.textContent = t('This browser is not keeping data for this site, so the list will be lost when you leave the page.');
  }

  function showErrors(errs) {
    var first = null;
    ['site', 'url', 'checked'].forEach(function (k) {
      var el = $('e-t-' + k);
      if (errs[k]) {
        el.textContent = errs[k];
        el.hidden = false;
        fields[k].setAttribute('aria-invalid', 'true');
        if (!first) first = fields[k];
      } else {
        el.textContent = '';
        el.hidden = true;
        fields[k].removeAttribute('aria-invalid');
      }
    });
    return first;
  }

  $('t-add').addEventListener('click', function () {
    var input = {};
    Object.keys(fields).forEach(function (k) { input[k] = fields[k].value; });
    var first = showErrors(validate(input));
    if (first) { first.focus(); return; }
    if (rows.length >= MAX) { statusEl.textContent = t('Your list is full. Remove a row before adding another.'); return; }
    rows.push(makeRow(input));
    persist();
    render();
    ['site', 'url', 'data', 'route'].forEach(function (k) { fields[k].value = ''; });
    statusEl.textContent = t('Added to your list.');
    fields.site.focus();
  });

  render();
})(typeof window !== 'undefined' ? window : globalThis);
