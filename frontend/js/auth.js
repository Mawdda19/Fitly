(function () {
  'use strict';

  var API_BASE = 'http://localhost:5000/api/users';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var HOME = '../index.html';

  /* ---------- sync session with Store so other pages keep working ---------- */
  function syncSessionUser(user) {
    if (!user) return;
    user.id = user._id || user.id;
    var users = Store.getUsers().filter(function (u) { return u.id !== user.id; });
    users.push(user);
    Store.saveUsers(users);
    Store.setSessionId(user.id);
  }

  function getUser() { return Store.getCurrentUser(); }
  function isLoggedIn() { return Store.isLoggedIn() && !!Store.getCurrentUser(); }
  function logout() { Store.logout(); }

  function hasSizes(u) { return !!(u && u.sizes && u.sizes.bust); }

  /* ---------- size recommendation ---------- */
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  function bucket(value, cuts) {
    var i = 0;
    while (i < cuts.length && value >= cuts[i]) i++;
    return i;
  }
  function recommendSize(m) {
    if (!m || !(m.bust > 0) || !(m.waist > 0) || !(m.hips > 0)) return null;
    var idx = Math.max(
      bucket(m.bust,  [82, 88, 94, 100, 108]),
      bucket(m.waist, [66, 72, 78, 84, 92]),
      bucket(m.hips,  [90, 96, 102, 108, 116])
    );
    if (m.preferredFit === 'Relaxed') idx = Math.min(idx + 1, SIZES.length - 1);
    return SIZES[idx];
  }
  window.FitAuth = { getUser: getUser, isLoggedIn: isLoggedIn, logout: logout, recommendSize: recommendSize };

  /* ---------- show / hide password ---------- */
  $$('.toggle-pw').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.target);
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- validation helpers ---------- */
  function setError(id, msg) {
    var input = document.getElementById(id);
    var out = document.getElementById(id + '-error');
    if (out) out.textContent = msg || '';
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
    return !msg;
  }
  function clearOnInput(form) {
    form.addEventListener('input', function (e) {
      if (e.target.id) setError(e.target.id, '');
      var fe = $('#formError'); if (fe) fe.textContent = '';
    });
  }

  var EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var NAME_RE = /^[\p{L}][\p{L}\s'.-]*$/u;

  function checkName(v) {
    v = v.trim().replace(/\s+/g, ' ');
    if (!v) return 'Enter your full name.';
    if (/\d/.test(v)) return 'Your name cannot contain numbers.';
    if (!NAME_RE.test(v)) return 'Use letters only in your name.';
    if (v.replace(/[^\p{L}]/gu, '').length < 2) return 'Your name needs at least 2 letters.';
    return '';
  }
  function checkEmail(v) {
    v = v.trim();
    if (!v) return 'Enter your email address.';
    if (/\s/.test(v)) return 'Your email cannot contain spaces.';
    if (v.indexOf('@') === -1) return 'Your email needs an @, like name@example.com.';
    if (v.indexOf('..') !== -1 || v.indexOf('.@') !== -1 || v.charAt(0) === '.' || !EMAIL_RE.test(v)) {
      return 'Enter a valid email, like name@example.com.';
    }
    return '';
  }
  function checkPassword(v) {
    if (!v) return 'Enter a password.';
    if (v.length < 8) return 'Your password needs at least 8 characters.';
    if (/\s/.test(v)) return 'Your password cannot contain spaces.';
    if (!/[A-Za-z]/.test(v)) return 'Add at least one letter.';
    if (!/\d/.test(v)) return 'Add at least one number.';
    if (!/[^A-Za-z0-9]/.test(v)) return 'Add at least one special character, like ! @ # $ or %.';
    return '';
  }

  var RANGES = {
    height: { min: 120, max: 220, label: 'height' },
    bust:   { min: 60,  max: 150, label: 'bust' },
    waist:  { min: 45,  max: 140, label: 'waist' },
    hips:   { min: 60,  max: 160, label: 'hips' }
  };
  function checkMeasure(key, raw) {
    var r = RANGES[key];
    if (String(raw).trim() === '') return 'Enter your ' + r.label + ' in cm.';
    var n = Number(raw);
    if (!isFinite(n)) return 'Enter a number.';
    if (n < r.min || n > r.max) return 'Your ' + r.label + ' should be between ' + r.min + ' and ' + r.max + ' cm.';
    return '';
  }

  /* ============================================================
     SIGN UP  -> POST /api/users/register
     ============================================================ */
  var signup = $('#signupForm');
  if (signup) {
    clearOnInput(signup);

    function validateAccount() {
      var confirmMsg = signup.confirm.value === ''
        ? 'Confirm your password.'
        : (signup.confirm.value !== signup.password.value ? 'The passwords do not match.' : '');
      var ids = ['name', 'email', 'password', 'confirm'];
      var results = [
        setError('name', checkName(signup.name.value)),
        setError('email', checkEmail(signup.email.value)),
        setError('password', checkPassword(signup.password.value)),
        setError('confirm', confirmMsg)
      ];
      var firstBad = ids.filter(function (id, i) { return !results[i]; })[0];
      if (firstBad) document.getElementById(firstBad).focus();
      return !firstBad;
    }

    signup.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!validateAccount()) return;

      var payload = {
        name: signup.name.value.trim(),
        email: signup.email.value.trim().toLowerCase(),
        password: signup.password.value
      };

      try {
        var res = await fetch(API_BASE + '/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var data = await res.json();

        if (!res.ok) {
          var errMsg = data.error || data.message || 'Could not create account.';
          if (errMsg.toLowerCase().includes('email')) {
            setError('email', errMsg);
            signup.email.focus();
          } else {
            $('#formError').textContent = errMsg;
          }
          return;
        }

        syncSessionUser(data);
        window.location.href = 'fit-profile.html';
      } catch (err) {
        $('#formError').textContent = 'Cannot connect to server. Make sure the backend is running.';
      }
    });
  }

  /* ============================================================
     FIT PROFILE  -> GET /api/users/:id  &  PUT /api/users/:id
     ============================================================ */
  var fit = $('#fitForm');
  if (fit) {
    var sessionId = Store.getSessionId();
    if (!sessionId) {
      window.location.replace('signin.html');
      return;
    }
    clearOnInput(fit);

    function prefillForm(user) {
      if (!hasSizes(user)) return;
      var pm = user.sizes;
      ['height', 'bust', 'waist', 'hips'].forEach(function (k) { if (pm[k]) fit[k].value = pm[k]; });
      var radio = fit.querySelector('input[name="fit"][value="' + pm.preferredFit + '"]');
      if (radio) radio.checked = true;
      (user.interests || []).forEach(function (v) {
        var c = fit.querySelector('input[name="interests"][value="' + v + '"]');
        if (c) c.checked = true;
      });
      var h1 = $('h1', fit); if (h1) h1.textContent = 'My Measurements';
      var steps = $('#stepsBar'); if (steps) steps.hidden = true;
      var saveBtn = $('.btn.primary', fit); if (saveBtn) saveBtn.textContent = 'Save changes';
      updateEstimate();
    }

    (async function loadProfile() {
      try {
        var res = await fetch(API_BASE + '/' + sessionId);
        if (res.ok) {
          var freshUser = await res.json();
          syncSessionUser(freshUser);
          prefillForm(freshUser);
        } else {
          var cached = getUser();
          if (cached) prefillForm(cached);
        }
      } catch (err) {
        var cached = getUser();
        if (cached) prefillForm(cached);
      }
    })();

    function readMeasurements() {
      var f = fit.querySelector('input[name="fit"]:checked');
      return {
        height: parseFloat(fit.height.value),
        bust: parseFloat(fit.bust.value),
        waist: parseFloat(fit.waist.value),
        hips: parseFloat(fit.hips.value),
        preferredFit: f ? f.value : ''
      };
    }

    function updateEstimate() {
      var m = readMeasurements();
      var valid = ['bust', 'waist', 'hips'].every(function (k) { return !checkMeasure(k, isNaN(m[k]) ? '' : m[k]); });
      var size = valid ? recommendSize(m) : null;
      $('#estimate').classList.toggle('is-empty', !size);
      $('#estimateSize').textContent = size || '–';
      $('#estimateText').textContent = size
        ? 'Your estimated size is ' + size + (m.preferredFit === 'Relaxed' ? ' (adjusted up for a relaxed fit).' : '.') + ' You will see it on every product page.'
        : 'Enter your bust, waist and hips to see your estimated size.';
    }
    fit.addEventListener('input', updateEstimate);
    fit.addEventListener('change', updateEstimate);
    updateEstimate();

    fit.addEventListener('focusin', function (e) {
      var items = $$('.tips li');
      var key = e.target.id;
      if (!items.some(function (li) { return li.dataset.measure === key; })) return;
      items.forEach(function (li) { li.classList.toggle('is-active', li.dataset.measure === key); });
    });

    function validateFit() {
      var ok = true, firstBad = null;
      ['height', 'bust', 'waist', 'hips'].forEach(function (k) {
        var good = setError(k, checkMeasure(k, fit[k].value));
        if (!good && !firstBad) firstBad = k;
        ok = ok && good;
      });
      var fitOk = !!fit.querySelector('input[name="fit"]:checked');
      $('#fit-error').textContent = fitOk ? '' : 'Choose how you like your clothes to fit.';
      var intOk = fit.querySelectorAll('input[name="interests"]:checked').length > 0;
      $('#interests-error').textContent = intOk ? '' : 'Pick at least one interest.';
      if (firstBad) document.getElementById(firstBad).focus();
      return ok && fitOk && intOk;
    }

    fit.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!validateFit()) return;

      var m = readMeasurements();
      var payload = {
        sizes: {
          height: m.height,
          bust: m.bust,
          waist: m.waist,
          hips: m.hips,
          preferredFit: m.preferredFit
        },
        interests: $$('input[name="interests"]:checked', fit).map(function (c) { return c.value; })
      };

      try {
        var res = await fetch(API_BASE + '/' + sessionId, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var updatedUser = await res.json();

        if (!res.ok) {
          $('#formError').textContent = updatedUser.error || updatedUser.message || 'Could not save your fit profile.';
          return;
        }

        syncSessionUser(updatedUser);
        var next = new URLSearchParams(window.location.search).get('next');
        window.location.href = (next && /^[\w-]+\.html$/.test(next)) ? next : HOME;
      } catch (err) {
        $('#formError').textContent = 'Cannot connect to server. Make sure the backend is running.';
      }
    });
  }

  /* ============================================================
     SIGN IN  -> POST /api/users/login
     ============================================================ */
  var signin = $('#signinForm');
  if (signin) {
    clearOnInput(signin);

    signin.addEventListener('submit', async function (e) {
      e.preventDefault();
      var emailMsg = checkEmail(signin.email.value);
      var passMsg = signin.password.value ? '' : 'Enter your password.';
      var okEmail = setError('email', emailMsg);
      var okPass = setError('password', passMsg);
      if (!okEmail) { signin.email.focus(); return; }
      if (!okPass) { signin.password.focus(); return; }

      var payload = {
        email: signin.email.value.trim().toLowerCase(),
        password: signin.password.value
      };

      try {
        var res = await fetch(API_BASE + '/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var data = await res.json();

        if (!res.ok) {
          $('#formError').textContent = data.error || data.message || 'Sign in failed.';
          if (res.status === 400) signin.password.focus();
          return;
        }

        syncSessionUser(data);
        var next = new URLSearchParams(window.location.search).get('next');
        if (next) {
          try {
            var target = new URL(next, window.location.href);
            if (target.origin === window.location.origin && /^\/[\w/-]+\.html$/.test(target.pathname) && !target.pathname.includes('..')) {
              window.location.href = target.pathname + target.search + target.hash;
              return;
            }
          } catch (error) {}
        }
        window.location.href = hasSizes(data) ? HOME : 'fit-profile.html';
      } catch (err) {
        $('#formError').textContent = 'Cannot connect to server. Make sure the backend is running.';
      }
    });
  }
})();
