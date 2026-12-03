// Light / dark theme. Loaded (not deferred) in every page's head, right after
// the stylesheet, so the theme is set before first paint. It is a file, not
// an inline <script>, because the CSP allows scripts from 'self' only.
//
// - With no saved choice the page follows the operating system
//   (prefers-color-scheme), including live changes while it is open.
// - The header toggle (#themeToggle) stores an explicit choice on this device
//   in localStorage under "spam-patterns-theme" ("light" or "dark"); from then
//   on the saved choice wins over the system setting. Nothing is sent anywhere.
// - If localStorage is unavailable the page follows the system setting, and the
//   toggle still works for the current page; errors are swallowed.
// - The toggle's visible label comes from the server in the page language
//   (two spans; app.css shows the one for the other theme). This file only sets
//   data-theme on <html>, aria-pressed on the toggle, and the theme-color meta.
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

  root.STMTheme = { KEY: KEY, COLOR: COLOR, decide: decide, readSaved: readSaved };

  var doc = root.document;
  if (!doc || !doc.documentElement) return;
  var html = doc.documentElement;
  var media = null;
  try { media = root.matchMedia ? root.matchMedia('(prefers-color-scheme: dark)') : null; } catch (e) { media = null; }
  var saved = readSaved(storage());
  var explicit = saved !== null;

  function apply(theme) {
    html.setAttribute('data-theme', theme);
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', COLOR[theme]);
    var btn = doc.getElementById('themeToggle');
    if (btn) btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  apply(decide(saved, !!(media && media.matches)));

  function onSystemChange(e) {
    if (!explicit) apply(e.matches ? 'dark' : 'light');
  }
  if (media) {
    if (media.addEventListener) media.addEventListener('change', onSystemChange);
    else if (media.addListener) media.addListener(onSystemChange);
  }

  function bind() {
    var btn = doc.getElementById('themeToggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(html.getAttribute('data-theme') === 'dark'));
    btn.addEventListener('click', function () {
      var theme = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      explicit = true;
      apply(theme);
      try { var s = storage(); if (s) s.setItem(KEY, theme); } catch (e) { /* not remembered; works for this page */ }
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', bind);
  else bind();
})(typeof window !== 'undefined' ? window : globalThis);
