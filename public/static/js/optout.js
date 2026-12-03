// Email generator, AI prompt generator and re-check reminder on /opt-out.
// Runs entirely in this browser.
//
// Drafts live in this page's memory only: nothing here makes a network
// request, stores anything in the browser (no web storage, cookies or
// databases), or puts what the visitor types into this site's URLs. The only
// ways a draft leaves the page are the visitor's own actions: a copy button
// (clipboard) or "Open in my email app" (a mailto: link handed to their own
// email app). Clear draft, or leaving the page, discards it.
//
// The organization list, request types, prompt lines and every message come
// from the server-rendered page (data/optout-directory.json, translated
// through the site dictionaries): see src/optout-page.ts.
//
// The pure functions are exposed as window.STMOptOut so the tests can load
// this file directly. The email itself (TYPES, buildRequestEmail) stays in
// English on purpose: it goes to US companies that process these requests
// in English.
(function (root) {
  'use strict';

  // Subjects and request sentences (spec section 9).
  var TYPES = {
    suppression: { subject: 'Personal information removal request', sentence: 'Please remove or suppress my personal information from your publicly accessible listings.' },
    deletion: { subject: 'Personal data deletion request', sentence: 'Please delete personal information associated with me to the extent permitted by applicable law.' },
    'sale-sharing': { subject: 'Opt-out of personal data sale and sharing', sentence: 'Please stop selling or sharing my personal information where applicable.' },
    access: { subject: 'Personal data access request', sentence: 'Please provide information about the personal data you hold about me, its sources, purposes and categories of recipients.' },
    'follow-up': { subject: 'Follow-up on privacy request', sentence: 'I am following up on my previous privacy request. Please provide its current status and identify any further steps required.' },
  };
  var CLOSING = 'Please confirm receipt of this request, describe any verification requirements and confirm the outcome when processing is complete. If any information must be retained, please explain what is retained and why.';
  var NAME_PLACEHOLDER = '[Your name]';
  var MAX = { name: 100, url: 300, ref: 100 };

  var msgs = {};
  function readMsgs() {
    try {
      var el = root.document && root.document.getElementById('optout-msgs');
      msgs = (el && JSON.parse(el.getAttribute('data-msgs') || '{}')) || {};
    } catch (e) { msgs = {}; }
  }
  function t(s, vars) {
    var out = typeof msgs[s] === 'string' ? msgs[s] : s;
    return vars ? out.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? String(vars[k]) : m; }) : out;
  }

  // One line, no control characters: nothing typed can add lines or headers.
  function clean(v) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function isListingUrl(v) {
    return /^https?:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/i.test(v) && v.length <= MAX.url;
  }

  // {} when valid, else {field: message}. Every field is optional.
  function validateDraft(input) {
    var e = {};
    var name = clean(input.name);
    var url = clean(input.url);
    var ref = clean(input.ref);
    if (name.length > MAX.name) e.name = t('Keep this under 100 characters.');
    if (url && !isListingUrl(url)) e.url = t('Paste the full address of your listing, starting with https://, or leave this blank.');
    if (ref.length > MAX.ref) e.ref = t('Keep this under 100 characters.');
    return e;
  }

  // {subject, body} in the spec's template. Optional lines are left out cleanly.
  function buildRequestEmail(input) {
    var type = TYPES[input.type] ? input.type : 'suppression';
    var org = clean(input.orgName);
    var name = clean(input.name);
    var url = clean(input.url);
    var ref = type === 'follow-up' ? clean(input.ref) : '';
    var lines = ['Hello ' + (org ? org + ' ' : '') + 'Privacy Team,', '', TYPES[type].sentence];
    if (ref) lines.push('', 'Earlier request reference: ' + ref);
    if (url) lines.push('', 'Relevant listing: ' + url);
    lines.push('', CLOSING, '', 'Thank you,', name || NAME_PLACEHOLDER);
    return { subject: TYPES[type].subject, body: lines.join('\r\n') };
  }

  function mailtoHref(to, email) {
    return 'mailto:' + to + '?subject=' + encodeURIComponent(email.subject) + '&body=' + encodeURIComponent(email.body);
  }

  // Selected entry ids in page order: every entry in a checked category, plus
  // every checked entry. entries: [{id, cat}] in page order.
  function selectTargets(entries, cats, ids) {
    var out = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (cats.indexOf(e.cat) >= 0 || ids.indexOf(e.id) >= 0) out.push(e.id);
    }
    return out;
  }

  // The prompt text, or '' when nothing is selected.
  // o: {template, jurisdiction, mode, targets: [block], notes: [line], emailFormat: '' | text}
  function buildPrompt(o) {
    if (!o.targets || !o.targets.length) return '';
    var targets = o.targets.join('\n');
    if (o.notes && o.notes.length) targets += '\n\n' + o.notes.join('\n');
    var text = String(o.template).replace(/\{(jurisdiction|targets|mode)\}/g, function (m, k) {
      return k === 'jurisdiction' ? o.jurisdiction : k === 'targets' ? targets : o.mode;
    });
    if (o.emailFormat) text += '\n\n' + o.emailFormat;
    return text;
  }

  // ---- Re-check reminder: an all-day calendar event three months out ----
  // Built here from the visitor's own clock; nothing is sent or stored.
  var LANG = (root.document && root.document.documentElement && root.document.documentElement.lang) || 'en';

  // Same day three months later, clamped to the end of a shorter month
  // (Nov 30 -> Feb 28 or 29).
  function addMonths(d, n) {
    var y = d.getFullYear();
    var m = d.getMonth() + n;
    var last = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(d.getDate(), last));
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  // RFC 5545 folds lines longer than 75 octets (UTF-8), continuing with a space.
  function fold(line) {
    var out = '';
    var bytes = 0;
    for (var i = 0; i < line.length; i++) {
      var c = line.charCodeAt(i);
      var ch = line[i];
      var len = c < 0x80 ? 1 : c < 0x800 ? 2 : (c >= 0xd800 && c < 0xdc00) ? 4 : 3;
      if (len === 4) { ch += line[i + 1]; i++; }
      if (bytes + len > 75) { out += '\r\n '; bytes = 1; }
      out += ch;
      bytes += len;
    }
    return out;
  }
  var RECHECK_URL = 'https://spampatterns.com/opt-out';

  // {date: 'YYYYMMDD', ics: text} for a reminder three months after `now`.
  function buildReminderIcs(now) {
    var start = addMonths(now, 3);
    var end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
    var stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var url = RECHECK_URL + (LANG === 'es' || LANG === 'vi' ? '?lang=' + LANG : '');
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Spam Patterns//Opt-out reminder//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + stamp + '-' + ymd(start) + '-recheck@spampatterns.com',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + ymd(start),
      'DTEND;VALUE=DATE:' + ymd(end),
      'SUMMARY:' + icsText(t('Check people-search sites again')),
      'DESCRIPTION:' + icsText(t('Listings come back when new data arrives. Go through the opt-out list again: ') + url),
      'URL:' + url,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
      'END:VCALENDAR',
    ];
    return { date: ymd(start), ics: lines.map(fold).join('\r\n') + '\r\n' };
  }

  root.STMOptOut = {
    TYPES: TYPES,
    CLOSING: CLOSING,
    NAME_PLACEHOLDER: NAME_PLACEHOLDER,
    clean: clean,
    validateDraft: validateDraft,
    buildRequestEmail: buildRequestEmail,
    mailtoHref: mailtoHref,
    selectTargets: selectTargets,
    buildPrompt: buildPrompt,
    buildReminderIcs: buildReminderIcs,
  };

  if (!root.document) return;
  var doc = root.document;
  var $ = function (id) { return doc.getElementById(id); };
  readMsgs();

  // Copy text to the clipboard; without the Clipboard API (or if it fails),
  // select the element's text so the visitor can copy it by hand.
  function selectNode(el) {
    try {
      var range = doc.createRange();
      range.selectNodeContents(el);
      var sel = root.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (e) { /* ignore */ }
  }
  function copyText(text, selectEl, statusEl, okMsg, failMsg) {
    var nav = root.navigator;
    if (nav && nav.clipboard && nav.clipboard.writeText) {
      nav.clipboard.writeText(text).then(function () { statusEl.textContent = okMsg; }, function () {
        if (selectEl) selectNode(selectEl);
        statusEl.textContent = failMsg;
      });
    } else {
      if (selectEl) selectNode(selectEl);
      statusEl.textContent = failMsg;
    }
  }

  // ---- Re-check reminder download (only where the link exists) ----
  var recheck = $('recheck-ics');
  if (recheck && typeof Blob !== 'undefined' && root.URL && URL.createObjectURL) {
    recheck.hidden = false;
    var recheckNote = $('recheck-note');
    if (recheckNote) recheckNote.hidden = false;
    var lastUrl = null;
    recheck.addEventListener('click', function () {
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      var r = buildReminderIcs(new Date());
      lastUrl = URL.createObjectURL(new Blob([r.ics], { type: 'text/calendar;charset=utf-8' }));
      recheck.href = lastUrl;
    });
  }

  // ---- Email generator ----
  var emailApp = $('email-app');
  if (emailApp) {
    emailApp.hidden = false;
    var org = $('e-org');
    var type = $('e-type');
    var fields = { name: $('e-name'), url: $('e-url'), ref: $('e-ref') };
    var out = $('e-out');
    var eStatus = $('e-status');
    var current = null;

    var selected = function () {
      var o = org.options[org.selectedIndex];
      if (!o || !o.value) return null;
      return {
        name: o.getAttribute('data-name'),
        email: o.getAttribute('data-email'),
        form: o.getAttribute('data-form'),
        formLabel: o.getAttribute('data-form-label'),
        note: o.getAttribute('data-note'),
        types: (o.getAttribute('data-types') || '').split(' '),
      };
    };

    var showErrors = function (errs) {
      ['name', 'url', 'ref'].forEach(function (k) {
        var el = $('e-e-' + k);
        if (errs[k]) {
          el.textContent = errs[k];
          el.hidden = false;
          fields[k].setAttribute('aria-invalid', 'true');
        } else {
          el.textContent = '';
          el.hidden = true;
          fields[k].removeAttribute('aria-invalid');
        }
      });
    };

    // Only the request types this organization takes are offered.
    var syncTypes = function (s) {
      var first = null;
      Array.prototype.forEach.call(type.options, function (op) {
        var ok = !s || s.types.indexOf(op.value) >= 0;
        op.hidden = !ok;
        op.disabled = !ok;
        if (ok && !first) first = op;
      });
      if (type.options[type.selectedIndex] && type.options[type.selectedIndex].disabled && first) type.value = first.value;
      $('e-ref-field').hidden = type.value !== 'follow-up';
    };

    var render = function () {
      var s = selected();
      syncTypes(s);
      $('e-pick').hidden = !!s;
      if (!s) { out.hidden = true; current = null; return; }
      var input = { type: type.value, orgName: s.name, name: fields.name.value, url: fields.url.value, ref: fields.ref.value };
      var errs = validateDraft(input);
      showErrors(errs);
      if (errs.url) input.url = '';
      if (errs.name) input.name = clean(input.name).slice(0, MAX.name);
      if (errs.ref) input.ref = clean(input.ref).slice(0, MAX.ref);
      current = buildRequestEmail(input);
      $('e-to').textContent = s.email || t('No email address: use the web form below.');
      $('e-subject').textContent = current.subject;
      $('e-body').textContent = current.body.replace(/\r\n/g, '\n');
      var mail = $('e-mailto');
      mail.hidden = !s.email;
      $('e-mailto-note').hidden = !s.email;
      mail.href = s.email ? mailtoHref(s.email, current) : '#builder';
      var fo = $('e-formonly');
      fo.hidden = !!s.email || !s.form;
      if (s.form) {
        $('e-fo-name').textContent = s.name;
        var a = $('e-fo-link');
        a.href = /^https:\/\//.test(s.form) ? s.form : '#builder';
        a.textContent = s.formLabel || s.form;
      }
      var note = $('e-note');
      note.hidden = !s.note;
      note.textContent = s.note || '';
      out.hidden = false;
    };

    org.addEventListener('change', render);
    type.addEventListener('change', render);
    ['name', 'url', 'ref'].forEach(function (k) { fields[k].addEventListener('input', render); });

    $('e-copy-subject').addEventListener('click', function () {
      if (current) copyText(current.subject, $('e-subject'), eStatus, t('Copied the subject.'), t('Copy failed. The text is selected; copy it by hand.'));
    });
    $('e-copy-body').addEventListener('click', function () {
      if (current) copyText(current.body.replace(/\r\n/g, '\n'), $('e-body'), eStatus, t('Copied the email body.'), t('Copy failed. The text is selected; copy it by hand.'));
    });
    $('e-copy-all').addEventListener('click', function () {
      if (current) copyText('Subject: ' + current.subject + '\n\n' + current.body.replace(/\r\n/g, '\n'), $('e-body'), eStatus, t('Copied the subject and body.'), t('Copy failed. The text is selected; copy it by hand.'));
    });
    $('e-clear').addEventListener('click', function () {
      fields.name.value = '';
      fields.url.value = '';
      fields.ref.value = '';
      org.value = '';
      type.value = 'suppression';
      current = null;
      $('e-to').textContent = '';
      $('e-subject').textContent = '';
      $('e-body').textContent = '';
      $('e-mailto').href = '#builder';
      render();
      eStatus.textContent = t('Draft cleared.');
      org.focus();
    });
    render();
  }

  // ---- AI prompt generator ----
  var aiApp = $('ai-app');
  if (aiApp) {
    aiApp.hidden = false;
    var preview = $('ai-preview');
    var copyBtn = $('ai-copy');
    var aiStatus = $('ai-status');
    var jur = $('ai-jur');
    var catBoxes = Array.prototype.slice.call(aiApp.querySelectorAll('input.ai-cat'));
    var orgBoxes = Array.prototype.slice.call(aiApp.querySelectorAll('input.ai-org'));
    var modeBoxes = Array.prototype.slice.call(aiApp.querySelectorAll('input[name="ai-mode"]'));
    var entries = orgBoxes.map(function (b) { return { id: b.value, cat: b.getAttribute('data-cat'), email: b.getAttribute('data-email') === '1', prompt: b.getAttribute('data-prompt') || '' }; });
    var byId = {};
    entries.forEach(function (e) { byId[e.id] = e; });
    var promptText = '';

    var checked = function (list) { return list.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); };

    var renderPrompt = function () {
      var ids = selectTargets(entries, checked(catBoxes), checked(orgBoxes));
      var mode = (checked(modeBoxes)[0] || 'guided') === 'assisted' ? preview.getAttribute('data-mode-assisted') : preview.getAttribute('data-mode-guided');
      var j = jur.value;
      var notes = [];
      if (j !== 'US' && j !== 'CA' && j !== 'TX') notes.push(preview.getAttribute('data-note-nonus'));
      if (j === 'CA' && ids.indexOf('california-drop') < 0) notes.push(preview.getAttribute('data-note-ca'));
      var anyEmail = ids.some(function (id) { return byId[id] && byId[id].email; });
      promptText = buildPrompt({
        template: preview.getAttribute('data-template'),
        jurisdiction: jur.options[jur.selectedIndex].text,
        mode: mode,
        targets: ids.map(function (id) { return byId[id].prompt; }),
        notes: notes,
        emailFormat: anyEmail ? preview.getAttribute('data-email-format') : '',
      });
      preview.textContent = promptText || preview.getAttribute('data-empty');
      copyBtn.disabled = !promptText;
      aiStatus.textContent = ids.length ? t('{n} selected.', { n: ids.length }) : '';
    };

    aiApp.addEventListener('change', function (ev) {
      var el = ev.target;
      if (el && el.classList && (el.classList.contains('ai-cat') || el.classList.contains('ai-org') || el.name === 'ai-mode' || el.id === 'ai-jur')) renderPrompt();
    });
    copyBtn.addEventListener('click', function () {
      if (!promptText) return;
      copyText(promptText, preview, aiStatus, t('Prompt copied. Paste it into a chat with your assistant.'), t('Copy failed. The prompt is selected; copy it by hand.'));
    });
    $('ai-clear').addEventListener('click', function () {
      catBoxes.concat(orgBoxes).forEach(function (b) { b.checked = false; });
      modeBoxes.forEach(function (b) { b.checked = b.value === 'guided'; });
      jur.value = 'US';
      renderPrompt();
      aiStatus.textContent = t('Selection cleared.');
    });
    renderPrompt();
  }
})(typeof window !== 'undefined' ? window : globalThis);
