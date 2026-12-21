/* drupalai light / dark (Obsidian) theme toggle. Zero dependencies. */
(function () {
  'use strict';
  var KEY = 'drupalai-theme';
  var root = document.documentElement;

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncLogos(theme) {
    var logos = document.querySelectorAll('img[data-light-src][data-dark-src]');
    for (var i = 0; i < logos.length; i++) {
      var want = logos[i].getAttribute(theme === 'dark' ? 'data-dark-src' : 'data-light-src');
      if (want && logos[i].getAttribute('src') !== want) {
        logos[i].setAttribute('src', want);
      }
    }
  }

  function syncButton(theme) {
    var btn = document.getElementById('theme-toggle');
    if (!btn) { return; }
    var dark = theme === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    var label = btn.querySelector('.theme-toggle__text');
    if (label) { label.textContent = dark ? 'Light' : 'Dark'; }
  }

  function apply(theme, save) {
    root.setAttribute('data-theme', theme);
    if (save) {
      try { window.localStorage.setItem(KEY, theme); } catch (e) { /* storage unavailable */ }
    }
    syncButton(theme);
    syncLogos(theme);
  }

  function init() {
    apply(current(), false);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        apply(current() === 'dark' ? 'light' : 'dark', true);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Keep other open tabs in sync. */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
      apply(e.newValue, false);
    }
  });
})();
