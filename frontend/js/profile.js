// Profile page. Uses the shared Store (storage.js) and FitAuth (auth.js).
// Sections: personal details, fit profile summary, purchase history, change password.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  // ----- tiny helpers -----
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function money(n) { return 'EGP ' + Number(n || 0).toLocaleString('en-EG'); }
  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // ----- elements -----
  var guest = $('profileGuest');
  var layout = $('profileLayout');
  var messageBox = $('profileMessage');
  var messageTimer = null;

  var user = (typeof Store !== 'undefined') ? Store.getCurrentUser() : null;
  if (!user) {
    if (guest) guest.hidden = false;
    return;
  }
  layout.hidden = false;

  // ----- storage (checks that the save really happened, like auth.js) -----
  function saveUser(updated) {
    var users = Store.getUsers();
    var index = -1;
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === updated.id) { index = i; break; }
    }
    if (index === -1) return false;
    users[index] = updated;
    Store.saveUsers(users);
    var saved = Store.getUsers().filter(function (u) { return u.id === updated.id; })[0];
    return !!saved && JSON.stringify(saved) === JSON.stringify(updated);
  }

  function showMessage(text) {
    messageBox.textContent = text;
    messageBox.hidden = false;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(function () { messageBox.hidden = true; }, 4000);
  }

  // ----- validation (same rules as the sign-up form) -----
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
    if (!v) return 'Enter a new password.';
    if (v.length < 8) return 'Your password needs at least 8 characters.';
    if (/\s/.test(v)) return 'Your password cannot contain spaces.';
    if (!/[A-Za-z]/.test(v)) return 'Add at least one letter.';
    if (!/\d/.test(v)) return 'Add at least one number.';
    if (!/[^A-Za-z0-9]/.test(v)) return 'Add at least one special character, like ! @ # $ or %.';
    return '';
  }

  function setError(id, msg) {
    var input = $(id);
    var out = $(id + '-error');
    if (out) out.textContent = msg || '';
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      var field = input.closest('.field');
      if (field) field.classList.toggle('has-error', !!msg);
    }
    return !msg;
  }
  function clearOnInput(form, errorBoxId) {
    form.addEventListener('input', function (e) {
      if (e.target.id) setError(e.target.id, '');
      $(errorBoxId).textContent = '';
    });
  }

  // ----- side card + stats -----
  var cartStatListening = false;
  function updateCartStat() {
    var cartQty = Store.getCart().reduce(function (n, i) { return n + (i.qty || 1); }, 0);
    $('statCart').textContent = cartQty;
  }

  function renderSide() {
    var name = user.name || 'Fitly member';
    $('sideName').textContent = name;
    $('sideEmail').textContent = user.email || '';
    $('profileAvatar').textContent = name.trim().charAt(0) || 'F';

    var since = new Date(Number(user.id));
    $('sideSince').textContent = (Number(user.id) > 1e12 && !isNaN(since.getTime()))
      ? 'Member since ' + since.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
      : '';

    $('statOrders').textContent = Store.getOrders().length;
    updateCartStat();
    if (!cartStatListening) {
      cartStatListening = true;
      window.addEventListener('fitly:cart', updateCartStat);
    }

    // Load wishlist count from the Backend API.
    Store.getWishlistFromAPI()
      .then(function (data) {
        var products = Array.isArray(data.products) ? data.products : [];
        $('statWishlist').textContent = products.length;
      })
      .catch(function () {
        $('statWishlist').textContent = '—';
      });
  }

  // ----- personal details -----
  var detailsForm = $('detailsForm');
  $('name').value = user.name || '';
  $('email').value = user.email || '';
  clearOnInput(detailsForm, 'detailsError');

  detailsForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var newEmail = $('email').value.trim().toLowerCase();
    var emailMsg = checkEmail($('email').value);
    if (!emailMsg) {
      var taken = Store.getUsers().some(function (u) {
        return u.id !== user.id && String(u.email).toLowerCase() === newEmail;
      });
      if (taken) emailMsg = 'Another account already uses this email.';
    }
    var okName = setError('name', checkName($('name').value));
    var okEmail = setError('email', emailMsg);
    if (!okName) { $('name').focus(); return; }
    if (!okEmail) { $('email').focus(); return; }

    var updated = JSON.parse(JSON.stringify(user));
    updated.name = $('name').value.trim().replace(/\s+/g, ' ');
    updated.email = newEmail;
    if (!saveUser(updated)) {
      $('detailsError').textContent = 'We could not save your changes. Check that your browser allows site storage, then try again.';
      return;
    }
    user = updated;
    $('name').value = user.name;
    $('email').value = user.email;
    renderSide();
    showMessage('Your details were updated.');
  });

  // ----- fit profile summary -----
  function renderFit() {
    var box = $('fitSummary');
    var s = user.sizes || {};
    var hasFit = !!(s && s.bust);

    if (!hasFit) {
      $('fitEditLink').hidden = true;
      box.innerHTML =
        '<div class="profile-empty">' +
          '<p>You have not added your measurements yet. We use them to recommend a size on every product.</p>' +
          '<a href="fit-profile.html?next=profile.html" class="profile-btn profile-btn-primary">Create Fit Profile</a>' +
        '</div>';
      return;
    }

    $('fitEditLink').hidden = false;
    var size = (window.FitAuth && typeof window.FitAuth.recommendSize === 'function')
      ? window.FitAuth.recommendSize(s) : null;

    function tile(label, value, unit) {
      return '<div class="fit-tile"><span>' + label + '</span><strong>' + esc(value) + '</strong>' +
             (unit ? '<small>' + unit + '</small>' : '') + '</div>';
    }

    var interests = (user.interests || []).map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('');

    box.innerHTML =
      '<div class="fit-grid">' +
        tile('Height', s.height, 'cm') +
        tile('Bust', s.bust, 'cm') +
        tile('Waist', s.waist, 'cm') +
        tile('Hips', s.hips, 'cm') +
        '<div class="fit-tile fit-tile-size"><span>Your size</span><strong>' + esc(size || '–') + '</strong></div>' +
      '</div>' +
      '<div class="fit-row"><h3>Preferred fit</h3><p>' + esc(s.preferredFit || 'Not set') + '</p></div>' +
      '<div class="fit-row"><h3>Interests</h3>' +
        (interests ? '<ul class="chips">' + interests + '</ul>' : '<p>No interests selected.</p>') +
      '</div>';
  }

  // ----- purchase history -----
  function renderOrders() {
    var orders = Store.getOrders().slice().sort(function (a, b) {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
    var list = $('ordersList');
    $('ordersCount').textContent = '(' + orders.length + ')';
    $('ordersEmpty').hidden = orders.length > 0;

    list.innerHTML = orders.map(function (o) {
      var items = (o.items || []).map(function (it) {
        return '<li class="order-item">' +
          '<img src="' + esc(it.image) + '" alt="" loading="lazy">' +
          '<div><h3>' + esc(it.name) + '</h3><p>Size ' + esc(it.size) + ' · Qty ' + esc(it.qty) + '</p></div>' +
          '<span class="order-item-price">' + money(it.price * it.qty) + '</span>' +
        '</li>';
      }).join('');

      var a = o.address || {};
      var addressText = [a.street, a.city].filter(Boolean).join(', ') || 'Not available';

      return '<li><details class="order">' +
        '<summary>' +
          '<span class="order-id">Order ' + esc(o.id) + '<span class="order-date">' + esc(formatDate(o.date)) + '</span></span>' +
          '<span class="order-status">' + esc(o.status || 'Confirmed') + '</span>' +
          '<span class="order-total">' + money(o.total) + '</span>' +
        '</summary>' +
        '<div class="order-body">' +
          '<ul class="order-items">' + items + '</ul>' +
          '<div class="order-meta">' +
            '<div><h4>Delivered to</h4><p>' + esc(addressText) + '</p></div>' +
            '<div><h4>Payment</h4><p>' + esc(o.payment || 'Not available') + '</p></div>' +
          '</div>' +
          '<div class="order-sums">' +
            '<div><span>Subtotal</span><span>' + money(o.subtotal) + '</span></div>' +
            '<div><span>Shipping</span><span>' + (o.shipping === 0 ? 'Free' : money(o.shipping)) + '</span></div>' +
            (o.discount > 0 ? '<div><span>Discount</span><span>- ' + money(o.discount) + '</span></div>' : '') +
            '<div class="order-sum-total"><span>Total</span><span>' + money(o.total) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</details></li>';
    }).join('');
  }

  // ----- change password -----
  var pwForm = $('passwordForm');
  clearOnInput(pwForm, 'passwordError');

  pwForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var current = $('currentPassword').value;
    var next = $('newPassword').value;
    var confirm = $('confirmPassword').value;

    var currentMsg = current ? (current === user.password ? '' : 'That is not your current password.') : 'Enter your current password.';
    var nextMsg = checkPassword(next);
    if (!nextMsg && next === current) nextMsg = 'Choose a password different from your current one.';
    var confirmMsg = confirm === '' ? 'Confirm your new password.' : (confirm !== next ? 'The passwords do not match.' : '');

    var results = [
      ['currentPassword', setError('currentPassword', currentMsg)],
      ['newPassword', setError('newPassword', nextMsg)],
      ['confirmPassword', setError('confirmPassword', confirmMsg)]
    ];
    var bad = results.filter(function (r) { return !r[1]; })[0];
    if (bad) { $(bad[0]).focus(); return; }

    var updated = JSON.parse(JSON.stringify(user));
    updated.password = next;
    if (!saveUser(updated)) {
      $('passwordError').textContent = 'We could not update your password. Check that your browser allows site storage, then try again.';
      return;
    }
    user = updated;
    pwForm.reset();
    showMessage('Your password was updated.');
  });

  // ----- log out -----
  $('profileLogout').addEventListener('click', function () {
    Store.logout();
    window.location.href = '../index.html';
  });

  // ----- go -----
  renderSide();
  renderFit();
  renderOrders();
})();