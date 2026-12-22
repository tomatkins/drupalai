(function () {
  'use strict';
  var form = document.getElementById('site-search-form');
  var input = document.getElementById('site-search-input');
  var clearBtn = document.getElementById('site-search-clear');
  var status = document.getElementById('site-search-status');
  var results = document.getElementById('search-results');
  var heading = document.getElementById('search-results-heading');
  if (!form || !input || !results) { return; }
  var indexUrl = form.getAttribute('data-index');
  var stories = [];
  var loaded = false;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\$&'); }
  function terms(q) {
    return q.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 0; });
  }
  function highlight(text, ts) {
    var safe = escapeHtml(text);
    if (!ts.length) { return safe; }
    var re = new RegExp('(' + ts.map(function (t) { return escapeRegExp(escapeHtml(t)); }).join('|') + ')', 'gi');
    return safe.replace(re, '<mark class="search-hit">$1</mark>');
  }
  function snippet(story, ts) {
    var source = story.body || story.summary || '';
    var lower = source.toLowerCase();
    var pos = -1;
    for (var i = 0; i < ts.length; i++) {
      var p = lower.indexOf(ts[i]);
      if (p !== -1 && (pos === -1 || p < pos)) { pos = p; }
    }
    if (pos === -1 || !ts.length) { return story.summary || source.slice(0, 220); }
    var start = Math.max(0, pos - 90);
    var end = Math.min(source.length, pos + 170);
    if (start > 0) { var sp = source.indexOf(' ', start); if (sp !== -1 && sp < pos) { start = sp + 1; } }
    if (end < source.length) { var ep = source.lastIndexOf(' ', end); if (ep > pos) { end = ep; } }
    return (start > 0 ? '… ' : '') + source.slice(start, end) + (end < source.length ? ' …' : '');
  }
  function count(hay, t) {
    var n = 0, i = 0;
    while ((i = hay.indexOf(t, i)) !== -1) { n++; i += t.length; }
    return n;
  }
  function search(q) {
    var ts = terms(q);
    if (!ts.length) {
      return [];
    }
    var phrase = q.trim().toLowerCase();
    var out = [];
    stories.forEach(function (s) {
      var title = s.title.toLowerCase();
      var summary = (s.summary || '').toLowerCase();
      var body = (s.body || '').toLowerCase();
      var date = (s.date || '').toLowerCase() + ' ' + (s.datetime || '');
      var all = title + ' ' + summary + ' ' + body + ' ' + date;
      var ok = ts.every(function (t) { return all.indexOf(t) !== -1; });
      if (!ok) { return; }
      var score = 0;
      ts.forEach(function (t) {
        if (title.indexOf(t) !== -1) { score += 100; }
        if (summary.indexOf(t) !== -1) { score += 20; }
        if (date.indexOf(t) !== -1) { score += 15; }
        score += Math.min(count(body, t), 10);
      });
      if (title.indexOf(phrase) !== -1) { score += 150; }
      out.push({ story: s, score: score });
    });
    out.sort(function (a, b) {
      if (b.score !== a.score) { return b.score - a.score; }
      return (b.story.datetime || '').localeCompare(a.story.datetime || '');
    });
    return out;
  }
  function render() {
    if (!loaded) { return; }
    var q = input.value;
    var ts = terms(q);
    var found = search(q);
    var n = found.length;
    clearBtn.hidden = !q.trim();
    if (!ts.length) {
      // Empty search: keep the page to just the search box.
      status.textContent = '';
      heading.textContent = '';
      heading.hidden = true;
      results.innerHTML = '';
      return;
    }
    heading.hidden = false;
    status.textContent = (n === 1 ? '1 story matches' : n + ' stories match') + ' “' + q.trim() + '”.';
    heading.textContent = 'Results';
    if (!n) {
      results.innerHTML = '<p class="search-empty">No stories matched. Try a shorter or different word, or <a href="' + escapeHtml(form.getAttribute('data-daily')) + '">browse Daily Drupal AI Stories</a>.</p>';
      return;
    }
    results.innerHTML = found.map(function (r) {
      var s = r.story;
      return '<article class="search-result">' +
        '<p class="search-result__date"><time datetime="' + escapeHtml(s.datetime) + '">' + highlight(s.date, ts) + '</time></p>' +
        '<h3 class="search-result__title"><a href="' + escapeHtml(s.url) + '">' + highlight(s.title, ts) + '</a></h3>' +
        '<p class="search-result__summary">' + highlight(snippet(s, ts), ts) + '</p>' +
        '</article>';
    }).join('');
  }
  function updateUrl() {
    var q = input.value.trim();
    var url = window.location.pathname + (q ? '?q=' + encodeURIComponent(q) : '');
    try { window.history.replaceState(null, '', url); } catch (e) { /* ignore */ }
  }
  var initial = new URLSearchParams(window.location.search).get('q');
  if (initial) { input.value = initial; }

  form.addEventListener('submit', function (e) { e.preventDefault(); updateUrl(); render(); });
  input.addEventListener('input', function () { updateUrl(); render(); });
  clearBtn.addEventListener('click', function () {
    input.value = '';
    updateUrl();
    render();
    input.focus();
  });

  fetch(indexUrl, { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
    .then(function (data) {
      stories = Array.isArray(data) ? data : (data.stories || []);
      loaded = true;
      render();
    })
    .catch(function () {
      status.textContent = 'Search is unavailable right now. Browse Daily Drupal AI Stories instead.';
    });
}());
