/* NSEYIN — show/hide button for every password field (also picks up fields added later). Does not touch values or submission. */
(function () {
  var EYE = '<svg class="eye-on" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' +
            '<svg class="eye-off" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3l18 18"/><path d="M10.6 5.6A10 10 0 0112 5.5C18.4 5.5 22 12 22 12a17 17 0 01-3.2 3.9M6.5 6.9A17 17 0 002 12s3.6 6.5 10 6.5c1.5 0 2.9-.4 4.1-.9"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>';
  function enhance(input) {
    if (input.getAttribute('data-pw') || input.type !== 'password') return;
    input.setAttribute('data-pw', '1');
    var wrap = document.createElement('div'); wrap.className = 'pw-wrap';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'pw-toggle'; btn.innerHTML = EYE;
    btn.setAttribute('aria-label', 'Show password'); btn.setAttribute('aria-pressed', 'false');
    function set(show) {
      input.type = show ? 'text' : 'password';
      btn.classList.toggle('on', show);
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    }
    btn.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep focus and caret in the field
    btn.addEventListener('click', function () { set(input.type === 'password'); input.focus({ preventScroll: true }); });
    wrap.appendChild(btn);
    if (input.form) { input.form.addEventListener('submit', function () { set(false); }); input.form.addEventListener('reset', function () { set(false); }); }
  }
  function scan(root) { Array.prototype.forEach.call((root || document).querySelectorAll('input[type="password"]'), enhance); }
  scan();
  if (window.MutationObserver) new MutationObserver(function () { scan(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
