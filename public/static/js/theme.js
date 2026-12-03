// Light / dark theme, and the header's drop-down controls. Loaded (not
// deferred) in every page's head, right after the stylesheet, so the theme is
// set before first paint. It is a file, not an inline <script>, because the
// CSP allows scripts from 'self' only.
//
// - With no saved choice the page follows the operating system
//   (prefers-color-scheme), including live changes while it is open.
// - The header theme control (#themeSelect) offers System, Light and Dark and
//   shows the current setting. Light or Dark is stored on this device in
//   localStorage under "spam-patterns-theme" ("light" or "dark"), and from
//   then on wins over the system setting. System removes the stored value, so
//   the page follows the system again. Nothing is sent anywhere.
// - If localStorage is unavailable the page follows the system setting, and the
//   control still works for the current page; errors are swallowed.
// - The control's labels come from the server in the page language. This file
//   only sets data-theme on <html>, the control's value, and the theme-color
//   meta.
// - The header's language and Menu drop-downs (<details class="hd-drop">) work
//   without this file; it only closes an open one on Escape or a click
//   outside it, and closes the others when one opens.
//
// Exposed as window.STMTheme for test/theme.test.ts.
(function (root) {
  'use strict';
  var KEY = 'spam-patterns-theme';
  // Browser UI color: the header of each theme (THEME_COLOR in src/html.ts).
  var COLOR = { light: '#152334', dark: '#101923' };

  function storage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }
  function readSaved(s) {
    var v = null;
    try { v = s ? s.getItem(KEY) : null; } catch (e) { v = null; }
    return v === 'light' || v === 'dark' ? v : null;
  }
  // The theme for a saved value (or null) and the system preference.
  function decide(saved, systemDark) {
    return saved === 'light' || saved === 'dark' ? saved : systemDark ? 'dark' : 'light';
  }
  // The control's setting for a saved value: "light", "dark" or "system".
  function setting(saved) {
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  }

  root.STMTheme = { KEY: KEY, COLOR: COLOR, decide: decide, readSaved: readSaved, setting: setting };

  var doc = root.document;
  if (!doc || !doc.documentElement) return;
  var html = doc.documentElement;
  var media = null;
  try { media = root.matchMedia ? root.matchMedia('(prefers-color-scheme: dark)') : null; } catch (e) { media = null; }
  // The visitor's setting for this page: "system", "light" or "dark".
  var choice = setting(readSaved(storage()));

  function systemDark() { return !!(media && media.matches); }

  function apply(theme) {
    html.setAttribute('data-theme', theme);
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', COLOR[theme]);
  }

  apply(decide(choice === 'system' ? null : choice, systemDark()));

  function onSystemChange(e) {
    if (choice === 'system') apply(e.matches ? 'dark' : 'light');
  }
  if (media) {
    if (media.addEventListener) media.addEventListener('change', onSystemChange);
    else if (media.addListener) media.addListener(onSystemChange);
  }

  function choose(v) {
    if (v !== 'light' && v !== 'dark' && v !== 'system') return;
    choice = v;
    apply(v === 'system' ? (systemDark() ? 'dark' : 'light') : v);
    try {
      var s = storage();
      if (s) { if (v === 'system') s.removeItem(KEY); else s.setItem(KEY, v); }
    } catch (e) { /* not remembered; works for this page */ }
  }

  function bindDrops() {
    if (!doc.querySelectorAll) return;
    var drops = Array.prototype.slice.call(doc.querySelectorAll('details.hd-drop'));
    if (!drops.length) return;
    drops.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) drops.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
    doc.addEventListener('click', function (e) {
      drops.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      drops.forEach(function (d) {
        if (!d.open) return;
        d.open = false;
        var sum = d.querySelector('summary');
        if (sum && d.contains(doc.activeElement)) sum.focus();
      });
    });
  }

  function bind() {
    var sel = doc.getElementById('themeSelect');
    if (sel) {
      sel.value = choice;
      sel.addEventListener('change', function () { choose(sel.value); });
    }
    bindDrops();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', bind);
  else bind();
})(typeof window !== 'undefined' ? window : globalThis);
