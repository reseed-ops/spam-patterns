// Light / dark theme. Loaded (not deferred) in every page's head, right after
// the stylesheet, so the theme is set before first paint. It is a file, not an
// inline <script>, because the CSP allows scripts from 'self' only.
//
// - With no saved choice the page follows the operating system
//   (prefers-color-scheme), including live changes while it is open.
// - The footer theme control (#themeButton) is one icon-only button that steps
//   through System, Light and Dark, and shows the current setting (its
//   data-setting picks the icon). Light or Dark is stored on this device in
//   localStorage under "spam-patterns-theme" ("light" or "dark"), and from
//   then on wins over the system setting. System removes the stored value, so
//   the page follows the system again. Nothing is sent anywhere.
// - If localStorage is unavailable the page follows the system setting, and the
//   control still works for the current page; errors are swallowed.
// - The control's names come from the server in the page language
//   (data-label-system, -light, -dark). This file only sets data-theme on
//   <html>, the control's data-setting, aria-label and title, and the
//   theme-color meta.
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
  // The settings the control steps through, in order (THEME_CHOICES in src/html.ts).
  var ORDER = ['system', 'light', 'dark'];
  // The setting after v; anything unknown starts again at System.
  function next(v) {
    var i = ORDER.indexOf(v);
    return i < 0 ? 'system' : ORDER[(i + 1) % ORDER.length];
  }

  root.STMTheme = { KEY: KEY, COLOR: COLOR, ORDER: ORDER, decide: decide, readSaved: readSaved, setting: setting, next: next };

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

  var button = null;
  // Show the current setting: its icon (data-setting) and its name.
  function show() {
    if (!button) return;
    button.setAttribute('data-setting', choice);
    var label = button.getAttribute('data-label-' + choice);
    if (label) {
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    }
  }

  function bind() {
    button = doc.getElementById('themeButton');
    if (!button) return;
    show();
    button.addEventListener('click', function () {
      choose(next(choice));
      show();
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', bind);
  else bind();
})(typeof window !== 'undefined' ? window : globalThis);
