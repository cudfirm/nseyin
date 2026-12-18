/* NSEYIN — "More" page tabs: How we work / FAQ / Contact. One panel at a time, driven by the URL hash (#approach, #faq, #contact). */
(function () {
  var IDS = ['approach', 'faq', 'contact'];
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs .tab'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function current() { var h = location.hash.slice(1); return IDS.indexOf(h) > -1 ? h : 'approach'; }
  function show(id) {
    IDS.forEach(function (p) { var el = document.getElementById(p); if (el) el.hidden = p !== id; });
    tabs.forEach(function (t) { var on = t.getAttribute('href') === '#' + id; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    Array.prototype.forEach.call(document.querySelectorAll('.chipnav a'), function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  show(current());
  window.addEventListener('hashchange', function () {
    show(current());
    var t = document.querySelector('.tabs'); if (t) window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - 12), behavior: reduce ? 'auto' : 'smooth' });
  });
  // Arrow keys move between tabs
  document.querySelector('.tabs').addEventListener('keydown', function (e) {
    var i = tabs.indexOf(document.activeElement); if (i < 0) return;
    var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1; if (n < 0 || n >= tabs.length) return;
    e.preventDefault(); tabs[n].focus(); location.hash = tabs[n].getAttribute('href');
  });
})();
