/* NSEYIN — theme switch (dark / light). Loaded in <head> without defer so the saved theme is applied before first paint.
   Only a functional preference ("dark" or "light") is kept in this browser; nothing is sent anywhere. */
(function () {
  var KEY = 'nseyin-theme', root = document.documentElement;
  var COLORS = { dark: '#0F060E', light: '#F5EFF4' };
  var read = function () { try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; } };
  var write = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
  function apply(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', COLORS[t]);
    var b = document.querySelector('.theme-toggle');
    if (b) {
      var next = t === 'dark' ? 'light' : 'dark';
      b.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      b.setAttribute('title', 'Switch to ' + next + ' theme');
      var l = b.querySelector('.tt-label'); if (l) l.textContent = next === 'light' ? 'Light theme' : 'Dark theme';
    }
  }
  apply(read() || 'dark');

  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z"/></svg>';
  document.addEventListener('DOMContentLoaded', function () {
    var rail = document.querySelector('.rail'); if (!rail) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'theme-toggle';
    b.innerHTML = '<span class="tt-ico tt-sun">' + SUN + '</span><span class="tt-ico tt-moon">' + MOON + '</span><span class="tt-label"></span>';
    b.addEventListener('click', function () {
      var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-anim'); apply(t); write(t);
      setTimeout(function () { root.classList.remove('theme-anim'); }, 400);
    });
    rail.appendChild(b); apply(root.getAttribute('data-theme'));
  });
})();
