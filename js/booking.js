/* NSEYIN — guest booking request form (4 short steps: session, contact, schedule, review). Sends to a server-side function; stores nothing in the browser. */
(function () {
  var form = document.getElementById('booking-form');
  if (!form) return;
  var cfg = window.NSEYIN_CONFIG || {};
  var steps = Array.prototype.slice.call(form.querySelectorAll('.step'));
  var crumbs = Array.prototype.slice.call(document.querySelectorAll('#progress li'));
  var statusBox = document.getElementById('form-status');
  var current = 0, loadedAt = Date.now();
  var idemKey = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  var SERVICES = {
    'deep-tissue': 'Deep Tissue Massage', 'swedish': 'Swedish Massage',
    'sports': 'Sports Massage', 'shiatsu': 'Shiatsu Massage', 'unsure': 'Not sure yet — advise me'
  };
  var DURATIONS = { '30': '30 minutes', '60': '1 hour', custom: 'Custom length, 15 minutes or more (price agreed with you)' };
  var LOCATIONS = { workspace: 'At the workspace (Boundary, Ajegunle, Lagos)', home: 'Home service (you cover transportation)', suite: 'Private suite (you cover transportation)' };
  var data = { prices: {}, slots: {} };
  try { data = JSON.parse(document.getElementById('site-data').textContent); } catch (e) {}
  var naira = function (n) { return '₦' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var TIMES = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', flexible: 'Flexible' };
  var CONTACT = { email: 'Email', phone: 'Phone call', whatsapp: 'WhatsApp' };

  // Preselect service from ?service=
  var qs = new URLSearchParams(location.search).get('service');
  if (qs && SERVICES[qs]) { var r = form.querySelector('input[name="service"][value="' + qs + '"]'); if (r) r.checked = true; }

  // Date limits (local date, not UTC)
  var dateEl = form.elements.date;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var fmt = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var t = new Date(); t.setDate(t.getDate() + 1); dateEl.min = fmt(t);
  var m = new Date(); m.setDate(m.getDate() + 120); dateEl.max = fmt(m);

  function field(name) { var el = form.elements[name]; var n = el && el.length && !el.tagName ? el[0] : el; return n.closest('.field'); }
  function setError(name, msg) {
    var f = field(name), e = f.querySelector('.error-msg');
    f.classList.add('invalid'); e.textContent = msg;
    var inputs = form.querySelectorAll('[name="' + name + '"]');
    inputs.forEach(function (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', e.id); });
    return inputs[0];
  }
  function clearError(name) {
    var f = field(name); if (!f) return;
    f.classList.remove('invalid');
    form.querySelectorAll('[name="' + name + '"]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
  }
  var validators = {
    service: function () { return form.querySelector('input[name="service"]:checked') ? '' : 'Please choose a service, or "Not sure yet".'; },
    name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, e.g. name@example.com.'; },
    phone: function (v) { var d = v.replace(/[^\d]/g, ''); return (d.length >= 7 && d.length <= 15 && /^[+\d][\d\s\-()]*$/.test(v.trim())) ? '' : 'Please enter a phone number with 7–15 digits.'; },
    contactMethod: function () { return form.querySelector('input[name="contactMethod"]:checked') ? '' : 'Please choose how we should reach you.'; },
    date: function (v) { if (!v) return 'Please choose a preferred date.'; if (v < dateEl.min) return 'Please choose a date from tomorrow onward.'; if (v > dateEl.max) return 'Please choose a date within the next 4 months.'; return ''; },
    duration: function () { return form.querySelector('input[name="duration"]:checked') ? '' : 'Please choose how long you would like.'; },
    location: function () { return form.querySelector('input[name="location"]:checked') ? '' : 'Please choose where you would like the session.'; },
    time: function (v) { return v ? '' : 'Please choose a preferred time of day.'; },
    message: function (v) { return v.length <= 600 ? '' : 'Please keep your note under 600 characters.'; },
    terms: function () { return form.elements.terms.checked ? '' : 'Please accept the booking terms to continue.'; },
    boundaries: function () { return form.elements.boundaries.checked ? '' : 'Please confirm you have read the boundaries and consent policy.'; }
  };
  var stepFields = [['service', 'duration', 'location'], ['name', 'email', 'phone', 'contactMethod'], ['date', 'time', 'message'], ['terms', 'boundaries']];
  var STEP_NAMES = ['Session', 'Contact', 'Schedule', 'Review'];

  function value(name) {
    var el = form.elements[name];
    if (el instanceof RadioNodeList) return el.value;
    return el.value;
  }
  function validateStep(i) {
    var first = null;
    stepFields[i].forEach(function (n) {
      clearError(n);
      var msg = validators[n](value(n) || '');
      if (msg) { var el = setError(n, msg); if (!first) first = el; }
    });
    if (first) { first.focus(); return false; }
    return true;
  }
  function show(i, user) {
    current = i;
    steps.forEach(function (s, k) { s.classList.toggle('active', k === i); });
    crumbs.forEach(function (c, k) {
      c.classList.toggle('current', k === i); c.classList.toggle('done', k < i);
      if (k === i) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current');
    });
    var cnt = document.getElementById('wiz-count'), nx = document.getElementById('wiz-next');
    if (cnt) cnt.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    if (nx) nx.textContent = i < steps.length - 1 ? 'Next: ' + STEP_NAMES[i + 1] : 'Last step';
    if (i === 3) renderReview();
    if (!user) return; // no focus/scroll on initial load
    var h = steps[i].querySelector('[data-step-title]'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    var top = document.getElementById('wiz-head') || document.getElementById('progress') || steps[i];
    top.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  // Used by service cards: preselect a service and show step 1 (so length and place can be chosen)
  window.NSEYIN_BOOKING = { select: function (slug) {
    var r = form.querySelector('input[name="service"][value="' + slug + '"]');
    if (r) { r.checked = true; clearError('service'); show(0, true); }
    else { var b = document.getElementById('book'); if (b) b.scrollIntoView(); }
  } };
  function priceText() {
    var d = value('duration'), sv = value('service'), loc = value('location');
    var needsDeposit = d === 'custom' || loc === 'home' || loc === 'suite';
    if (d === 'custom') return 'Agreed with you. A 30% deposit holds your time.';
    if (sv === 'unsure') return 'Depends on the service (' + naira(5000) + ' to ' + naira(14000) + '). We will confirm.' + (needsDeposit ? ' A 30% deposit holds your time.' : '');
    var p = data.prices[sv]; if (!(p && p[d])) return '—';
    return needsDeposit ? naira(p[d]) + ', with a 30% deposit (' + naira(Math.round(p[d] * 0.3)) + ') to hold your time' : naira(p[d]) + ' (paid after your appointment is confirmed)';
  }
  // Time-of-day choices (radio chips) follow the opening hours for the chosen date
  var timeBox = document.getElementById('time-seg');
  function refreshTimes() {
    var cur = form.querySelector('input[name="time"]:checked'), keep = cur ? cur.value : '';
    var d = dateEl.value.split('-'), opts = [];
    if (d.length === 3) {
      var wd = String(new Date(+d[0], +d[1] - 1, +d[2]).getDay());
      opts = (data.slots[wd] || []).slice();
    } else { opts = [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']]; }
    opts.push(['flexible', 'Flexible (any open time)']);
    timeBox.textContent = '';
    opts.forEach(function (o) {
      var m = /^(.*?)\s*\((.*)\)$/.exec(o[1]), main = m ? m[1] : o[1], sub = m ? m[2] : '';
      var lab = document.createElement('label'), inp = document.createElement('input'), sp = document.createElement('span');
      lab.className = 'seg-opt'; inp.type = 'radio'; inp.name = 'time'; inp.value = o[0]; if (o[0] === keep) inp.checked = true;
      sp.textContent = main; if (sub) { var sm = document.createElement('small'); sm.textContent = sub; sp.appendChild(sm); }
      lab.appendChild(inp); lab.appendChild(sp); timeBox.appendChild(lab);
    });
  }

  // Quick-pick day strip (next 12 days) kept in sync with the date field
  var strip = document.getElementById('datestrip');
  function buildStrip() {
    if (!strip) return;
    var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (var k = 1; k <= 12; k++) {
      var dd = new Date(); dd.setDate(dd.getDate() + k);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dchip'; b.setAttribute('data-date', fmt(dd)); b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', dd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
      var a = document.createElement('span'), n = document.createElement('b'), c = document.createElement('span');
      a.textContent = k === 1 ? 'Tmrw' : WD[dd.getDay()]; n.textContent = dd.getDate(); c.textContent = MO[dd.getMonth()];
      b.appendChild(a); b.appendChild(n); b.appendChild(c); strip.appendChild(b);
    }
    strip.addEventListener('click', function (e) {
      var b = e.target.closest('.dchip'); if (!b) return;
      dateEl.value = b.getAttribute('data-date'); dateEl.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  function syncStrip() {
    if (!strip) return;
    Array.prototype.forEach.call(strip.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-date') === dateEl.value ? 'true' : 'false'); });
  }
  dateEl.addEventListener('change', function () { refreshTimes(); syncStrip(); });
  buildStrip(); refreshTimes(); syncStrip();

  // Short helper line under length / place choices
  form.addEventListener('change', function (e) {
    var h = e.target.getAttribute && e.target.getAttribute('data-help'); if (!h) return;
    var p = e.target.closest('fieldset').querySelector('.help'); if (p) p.textContent = h;
  });
  Array.prototype.forEach.call(form.querySelectorAll('input[data-help]:checked'), function (i) { i.dispatchEvent(new Event('change', { bubbles: true })); });

  function renderReview() {
    var d = form.elements.date.value.split('-');
    var nice = d.length === 3 ? new Date(+d[0], +d[1] - 1, +d[2]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    var groups = [
      ['Session', 0, [['Service', SERVICES[value('service')]], ['Length', DURATIONS[value('duration')]], ['Where', LOCATIONS[value('location')]], ['Price', priceText(), 'rv-price']]],
      ['You', 1, [['Name', value('name').trim()], ['Email', value('email').trim()], ['Phone', value('phone').trim()], ['Contact by', CONTACT[value('contactMethod')]]]],
      ['When', 2, [['Date', nice], ['Time', TIMES[value('time')]], ['Note', value('message').trim() || '—']]]
    ];
    var box = document.getElementById('review'); box.textContent = '';
    groups.forEach(function (g) {
      var sec = document.createElement('section'), head = document.createElement('header'), h = document.createElement('h4'), eb = document.createElement('button'), dl = document.createElement('dl');
      sec.className = 'rv-group'; h.textContent = g[0];
      eb.type = 'button'; eb.className = 'rv-edit'; eb.textContent = 'Edit'; eb.setAttribute('data-goto', g[1]); eb.setAttribute('aria-label', 'Edit ' + g[0].toLowerCase() + ' details');
      head.appendChild(h); head.appendChild(eb); sec.appendChild(head);
      g[2].forEach(function (r) {
        var row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        if (r[2]) row.className = r[2]; dt.textContent = r[0]; dd.textContent = r[1]; row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
      });
      sec.appendChild(dl); box.appendChild(sec);
    });
  }
  function status(kind, html) {
    statusBox.className = 'alert alert--' + kind; statusBox.hidden = false; statusBox.textContent = '';
    statusBox.appendChild(html); statusBox.focus();
  }
  function text(s) { var p = document.createElement('p'); p.style.margin = 0; p.textContent = s; return p; }

  form.addEventListener('click', function (e) {
    var g = e.target.closest('[data-goto]'); if (g) { show(+g.getAttribute('data-goto'), true); return; }
    var b = e.target.closest('[data-next],[data-prev]'); if (!b) return;
    if (b.hasAttribute('data-next')) { if (validateStep(current)) show(current + 1, true); }
    else show(current - 1, true);
  });
  form.addEventListener('input', function (e) { if (e.target.name && field(e.target.name)) clearError(e.target.name); });
  form.addEventListener('change', function (e) { if (e.target.name && field(e.target.name)) clearError(e.target.name); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.classList.contains('is-loading')) return; // block double-submit
    for (var i = 0; i < steps.length; i++) { if (!validateStep(i)) { show(i, true); return; } }
    if (!cfg.bookingEndpoint) {
      var w = document.createElement('div');
      w.appendChild(text('Online booking is not switched on yet, so nothing was sent. Please contact us directly using the details in the Contact section. (Site owner: set bookingEndpoint in js/config.js — see docs/SETUP.md.)'));
      status('warn', w); return;
    }
    var btn = form.querySelector('[type="submit"]'); form.classList.add('is-loading'); btn.disabled = true;
    var payload = {
      idempotencyKey: idemKey, service: value('service'), duration: value('duration'), location: value('location'), name: value('name').trim(), email: value('email').trim(),
      phone: value('phone').trim(), contactMethod: value('contactMethod'), date: value('date'), time: value('time'),
      message: value('message').trim(), acceptedTerms: true, acknowledgedBoundaries: true,
      website: form.elements.website.value, elapsedMs: Date.now() - loadedAt
    };
    var headers = { 'Content-Type': 'application/json' };
    if (cfg.supabaseAnonKey) { headers.apikey = cfg.supabaseAnonKey; headers.Authorization = 'Bearer ' + cfg.supabaseAnonKey; }
    var ctrl = new AbortController(), to = setTimeout(function () { ctrl.abort(); }, 20000);
    fetch(cfg.bookingEndpoint, { method: 'POST', headers: headers, body: JSON.stringify(payload), signal: ctrl.signal })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, status: res.status, body: j }; }); })
      .then(function (r) {
        if (r.ok && r.body && r.body.ok) {
          var c = document.createElement('div');
          c.appendChild(text('Thank you — your request has been received.'));
          c.appendChild(text('Reference: ' + (r.body.reference || '—') + '. This is a request, not a confirmed appointment. We will contact you by your chosen method to confirm or suggest another time.'));
          form.hidden = true; document.getElementById('wiz-head').hidden = true; status('ok', c); document.dispatchEvent(new CustomEvent('nseyin:booking-sent', { detail: { service: payload.service } }));
        } else if (r.status === 429) {
          status('error', text('Too many requests from this connection. Please wait a few minutes and try again, or contact us directly.'));
        } else if (r.status === 400 && r.body && r.body.errors) {
          var firstEl = null;
          Object.keys(r.body.errors).forEach(function (k) { if (form.elements[k]) { var el = setError(k, r.body.errors[k]); if (!firstEl) firstEl = el; } });
          status('error', text('Some details need fixing. Please check the highlighted fields.'));
          for (var s = 0; s < stepFields.length; s++) { if (stepFields[s].some(function (k) { return r.body.errors[k]; })) { show(s, true); break; } }
        } else {
          status('error', text('Sorry, we could not send your request. Nothing was saved. Please try again, or contact us directly.'));
        }
      })
      .catch(function () { status('error', text('Network problem — your request was not sent. Please check your connection and try again.')); })
      .finally(function () { clearTimeout(to); form.classList.remove('is-loading'); btn.disabled = false; });
  });

  // "What happens next" starts collapsed on phones so the form stays short
  var nextInfo = document.getElementById('next-info');
  if (nextInfo && window.matchMedia('(max-width:699px)').matches) nextInfo.removeAttribute('open');
  document.documentElement.classList.add('js');
  show(0);
})();
