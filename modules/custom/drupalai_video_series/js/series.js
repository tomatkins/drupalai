/* Click-to-load YouTube player for the Drupal AI Module series pages.
   The iframe is created only after the visitor activates the play button. */
(function () {
  'use strict';
  function init() {
    var boxes = document.querySelectorAll('[data-series-video]');
    Array.prototype.forEach.call(boxes, function (box) {
      var link = box.querySelector('.series-video__play');
      if (!link) { return; }
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) { return; }
        e.preventDefault();
        var iframe = document.createElement('iframe');
        iframe.src = box.getAttribute('data-embed');
        iframe.title = box.getAttribute('data-title');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        box.textContent = '';
        box.appendChild(iframe);
        iframe.focus();
      });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
