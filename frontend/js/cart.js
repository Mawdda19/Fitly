(async function () {
  const cartLoading = document.getElementById('cartLoading');
  const guestState = document.getElementById('stateGuest');
  const emptyState = document.getElementById('stateEmpty');
  const cartSteps = document.getElementById('cartSteps');
  const hasUser = Store.isLoggedIn();
  if (!hasUser) {
    guestState.hidden = false;
    cartSteps.hidden = true;
    return;
  }

  // The cart lives in the backend: load it first (GET /api/cart).
  cartLoading.innerHTML = window.FitlyLoadingContent();
  cartLoading.hidden = false;
  try {
    await Store.loadCart();
  } catch (error) {
    cartLoading.hidden = true;
    console.error('Could not load the cart:', error);
    emptyState.querySelector('h2').textContent = 'Your cart could not be loaded';
    emptyState.querySelector('p').textContent = error.message || 'Please make sure the server is running, then refresh this page.';
    emptyState.hidden = false;
    cartSteps.hidden = true;
    return;
  }
  cartLoading.hidden = true;

  const restoreOrder = window.location.hash === '#confirmation' && Store.getCart().length === 0
    ? Store.getOrders().slice(-1)[0] || null
    : null;

  if (Store.getCart().length === 0 && !restoreOrder) {
    emptyState.hidden = false;
    return;
  }

  let products = [];
  if (!restoreOrder || Store.getCart().length > 0) {
    cartLoading.innerHTML = window.FitlyLoadingContent();
    cartLoading.hidden = false;
    try {
      products = await window.loadFitlyCatalog();
    } catch (error) {
      cartLoading.hidden = true;
      console.error('Could not load cart products:', error);
      const errorState = document.getElementById('stateEmpty');
      if (errorState) {
        errorState.querySelector('h2').textContent = 'Your cart could not be loaded';
        errorState.querySelector('p').textContent = 'Please make sure the product API is running, then refresh this page.';
        errorState.hidden = false;
      }
      const steps = document.getElementById('cartSteps');
      if (steps) steps.hidden = true;
      return;
    }
    cartLoading.hidden = true;
  }

  // ----- pricing rules -----
  const SHIPPING_FEE = 60;
  const FREE_SHIPPING_FROM = 5000;
  const MAX_QTY = 10;
  const PROMOS = {
    FITLY10: { type: 'percent', value: 10, label: '10% off' },
    WELCOME200: { type: 'flat', value: 200, label: 'EGP 200 off' }
  };

  const $ = function (id) { return document.getElementById(id); };
  const el = {
    title: $('pageTitle'), steps: $('cartSteps'),
    guest: $('stateGuest'), empty: $('stateEmpty'), layout: $('cartLayout'), done: $('stateDone'),
    message: $('cartMessage'), stepCart: $('stepCart'), form: $('checkoutForm'),
    list: $('cartList'), count: $('itemCount'),
    subtotal: $('sumSubtotal'), shipping: $('sumShipping'), discount: $('sumDiscount'),
    discountRow: $('discountRow'), total: $('sumTotal'), shipNote: $('shipNote'),
    promoInput: $('promoInput'), promoMsg: $('promoMsg'),
    goCheckout: $('goCheckout'), confirm: $('confirmOrder'), formError: $('formError'),
    cardFields: $('cardFields')
  };

  let promo = null;      // { code, ...rule }
  let view = window.location.hash === '#checkout' ? 'checkout' : 'cart';

  // ----- helpers -----
  function money(n) { return 'EGP ' + Number(n).toLocaleString('en-EG'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function findProduct(id) {
    return products.find(function (p) { return p.id === id; }) || null;
  }

  // Cart lines joined with product data. Lines whose product no longer exists are dropped.
  function getLines() {
    const raw = Store.getCart();
    const lines = [];
    raw.forEach(function (item) {
      const product = findProduct(item.productId);
      if (!product) return;
      lines.push({ product: product, size: item.size, qty: Math.min(MAX_QTY, Math.max(1, item.qty || 1)) });
    });
    return lines;
  }

  // Run one cart change against the backend, then redraw from the updated cart.
  let busy = false;
  async function runCartAction(action) {
    if (busy) return;
    busy = true;
    el.list.classList.add('is-busy');
    try {
      await action();
    } catch (error) {
      showMessage(error.message || 'We could not update your cart.');
    } finally {
      busy = false;
      el.list.classList.remove('is-busy');
    }
    updateHeaderBadge();
    render();
  }

  function updateHeaderBadge() {
    const link = document.querySelector('.site-nav a[href$="cart.html"]');
    if (!link) return;
    const n = Store.getCart().reduce(function (sum, i) { return sum + (i.qty || 1); }, 0);
    let badge = link.querySelector('.badge');
    if (n > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'badge';
        link.appendChild(document.createTextNode(' '));
        link.appendChild(badge);
      }
      badge.textContent = n;
    } else if (badge) {
      badge.remove();
    }
  }

  // ----- totals -----
  function calcTotals(lines) {
    const subtotal = lines.reduce(function (s, l) { return s + l.product.price * l.qty; }, 0);
    const shipping = (subtotal === 0 || subtotal >= FREE_SHIPPING_FROM) ? 0 : SHIPPING_FEE;
    let discount = 0;
    if (promo) {
      discount = promo.type === 'percent' ? Math.round(subtotal * promo.value / 100) : promo.value;
      discount = Math.min(discount, subtotal);
    }
    return { subtotal: subtotal, shipping: shipping, discount: discount, total: subtotal + shipping - discount };
  }

  function showMessage(text) {
    el.message.textContent = text;
    el.message.hidden = false;
    clearTimeout(showMessage.t);
    showMessage.t = setTimeout(function () { el.message.hidden = true; }, 3500);
  }

  function orderErrorMessage(code) {
    const messages = {
      AUTH_REQUIRED: 'Your sign-in session expired. Please sign in again.',
      INVALID_CART: 'Please review the items and quantities in your cart, then try again.',
      INCOMPLETE_DETAILS: 'Please complete your delivery and payment details.',
      PRODUCT_UNAVAILABLE: 'An item or size is no longer available. Please review your cart.',
      MAX_QTY: 'You can order up to 10 pieces of one size.',
      STOCK_UNCONFIGURED: 'We could not verify stock for one of these sizes. Please try again later.',
      OUT_OF_STOCK: 'That size just sold out. Please update your cart and try another size.',
      PROMO_INVALID: 'That promo code is not valid. Please remove it and try again.'
    };
    return messages[code] || 'We could not place your order. Please check your details and try again.';
  }

  // ----- rendering -----
  function setStep(step, keepScroll) {
    view = step;
    const hash = step === 'checkout' ? '#checkout' : (step === 'done' ? '#confirmation' : '');
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search + hash);
    }
    const n = step === 'cart' ? 1 : step === 'checkout' ? 2 : 3;
    Array.prototype.forEach.call(el.steps.children, function (li) {
      const s = Number(li.getAttribute('data-step'));
      li.classList.toggle('is-current', s === n);
      li.classList.toggle('is-done', s < n);
    });
    el.title.textContent = step === 'cart' ? 'My Cart' : step === 'checkout' ? 'Checkout' : 'Order Confirmed';
    document.title = el.title.textContent + ' | Fitly';
    el.stepCart.hidden = step !== 'cart';
    el.form.hidden = step !== 'checkout';
    el.goCheckout.hidden = step !== 'cart';
    if (!keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function hideAll() {
    el.guest.hidden = true; el.empty.hidden = true; el.layout.hidden = true; el.done.hidden = true;
  }

  function render() {
    hideAll();

    if (!Store.isLoggedIn()) {
      el.steps.hidden = true;
      el.guest.hidden = false;
      return;
    }
    el.steps.hidden = false;

    const lines = getLines();

    if (!lines.length) {
      el.empty.hidden = false;
      setStep('cart', true);
      return;
    }

    el.layout.hidden = false;
    const count = lines.reduce(function (n, l) { return n + l.qty; }, 0);
    el.count.textContent = '(' + count + ')';

    el.list.innerHTML = lines.map(function (l, i) {
      const p = l.product;
      return '<li class="cart-item" data-index="' + i + '">' +
        '<img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.name) + '" width="110" height="140">' +
        '<div class="cart-item-info">' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<p class="cart-item-meta"><span>' + esc(p.category) + '</span><span>Size: ' + esc(l.size) + '</span></p>' +
          '<p class="cart-item-unit">' + money(p.price) + '</p>' +
          '<div class="qty" role="group" aria-label="Quantity for ' + esc(p.name) + '">' +
            '<button type="button" data-action="dec" aria-label="Decrease quantity"' + (l.qty <= 1 ? ' disabled' : '') + '>−</button>' +
            '<output aria-live="polite">' + l.qty + '</output>' +
            '<button type="button" data-action="inc" aria-label="Increase quantity"' + (l.qty >= MAX_QTY ? ' disabled' : '') + '>+</button>' +
          '</div>' +
        '</div>' +
        '<div class="cart-item-side">' +
          '<span class="cart-item-total">' + money(p.price * l.qty) + '</span>' +
          '<button type="button" class="cart-remove" data-action="remove">Remove</button>' +
        '</div>' +
      '</li>';
    }).join('');

    renderSummary(lines);
    setStep(view === 'checkout' ? 'checkout' : 'cart', true);
  }

  function renderSummary(lines) {
    const t = calcTotals(lines);
    el.subtotal.textContent = money(t.subtotal);
    el.shipping.textContent = t.shipping === 0 ? 'Free' : money(t.shipping);
    el.discountRow.hidden = t.discount === 0;
    el.discount.textContent = '- ' + money(t.discount);
    el.total.textContent = money(t.total);
    el.shipNote.textContent = t.shipping === 0
      ? 'You qualify for free shipping.'
      : 'Add ' + money(FREE_SHIPPING_FROM - t.subtotal) + ' more for free shipping.';
  }

  // ----- cart actions (quantity / remove / clear) -----
  el.list.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('.cart-item');
    const index = Number(li.getAttribute('data-index'));
    const lines = getLines();
    const line = lines[index];
    if (!line) return;

    const action = btn.getAttribute('data-action');
    if (action === 'inc' && line.qty < MAX_QTY) {
      runCartAction(function () { return Store.updateCartItemAPI(line.product.id, line.size, line.qty + 1); });
    } else if (action === 'dec' && line.qty > 1) {
      runCartAction(function () { return Store.updateCartItemAPI(line.product.id, line.size, line.qty - 1); });
    } else if (action === 'remove') {
      runCartAction(async function () {
        await Store.removeCartItemAPI(line.product.id, line.size);
        showMessage(line.product.name + ' was removed from your cart.');
      });
    }
  });

  $('clearCart').addEventListener('click', function () {
    $('clearCartDialog').showModal();
  });

  $('cancelClearCart').addEventListener('click', function () {
    $('clearCartDialog').close();
  });

  $('clearCartDialog').addEventListener('click', function (event) {
    if (event.target === this) this.close();
  });

  $('confirmClearCart').addEventListener('click', function () {
    $('clearCartDialog').close();
    runCartAction(async function () {
      await Store.clearCartAPI();
      promo = null;
    });
  });
  // ----- promo code -----
  $('applyPromo').addEventListener('click', function () {
    const code = el.promoInput.value.trim().toUpperCase();
    el.promoMsg.className = 'promo-msg';
    if (!code) { el.promoMsg.textContent = 'Enter a promo code first.'; el.promoMsg.classList.add('is-bad'); return; }
    const rule = PROMOS[code];
    if (!rule) {
      promo = null;
      el.promoMsg.textContent = 'This promo code is not valid.';
      el.promoMsg.classList.add('is-bad');
    } else {
      promo = { code: code, type: rule.type, value: rule.value };
      el.promoMsg.textContent = code + ' applied: ' + rule.label + '.';
      el.promoMsg.classList.add('is-ok');
    }
    renderSummary(getLines());
  });
  el.promoInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); $('applyPromo').click(); }
  });

  // ----- step navigation -----
  el.goCheckout.addEventListener('click', function () {
    if (!getLines().length) return;
    prefillForm();
    setStep('checkout');
  });
  $('backToCart').addEventListener('click', function () { setStep('cart'); });

  function prefillForm() {
    const user = Store.getCurrentUser();
    if (user && !$('fullName').value) $('fullName').value = user.name || '';
  }

  // ----- payment method toggle + input formatting -----
  Array.prototype.forEach.call(document.querySelectorAll('input[name="payment"]'), function (r) {
    r.addEventListener('change', function () {
      el.cardFields.hidden = currentPayment() !== 'Credit / Debit Card';
    });
  });
  function currentPayment() {
    const r = document.querySelector('input[name="payment"]:checked');
    return r ? r.value : 'Cash on Delivery';
  }

  $('cardNumber').addEventListener('input', function (e) {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });
  $('cardExpiry').addEventListener('input', function (e) {
    let d = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2);
    e.target.value = d;
  });
  $('cardCvv').addEventListener('input', function (e) {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
  });

  // ----- validation -----
  function setError(id, message) {
    const input = $(id);
    const err = $(id + '-error');
    if (err) err.textContent = message || '';
    const field = input.closest('.field');
    if (field) field.classList.toggle('has-error', !!message);
    return !message;
  }

  function validate() {
    let ok = true;
    const name = $('fullName').value.trim();
    const phone = $('phone').value.replace(/\s/g, '');
    const address = $('address').value.trim();

    ok = setError('fullName', name.length < 3 ? 'Please enter your full name.' : '') && ok;
    ok = setError('phone', /^01[0125]\d{8}$/.test(phone) ? '' : 'Enter a valid Egyptian mobile number (11 digits).') && ok;
    ok = setError('address', address.length < 8 ? 'Please enter your full street address.' : '') && ok;
    ok = setError('city', $('city').value ? '' : 'Please choose a city.') && ok;

    const isCard = currentPayment() === 'Credit / Debit Card';
    if (isCard) {
      const num = $('cardNumber').value.replace(/\s/g, '');
      ok = setError('cardNumber', /^\d{16}$/.test(num) ? '' : 'Card number must be 16 digits.') && ok;

      const m = /^(\d{2})\/(\d{2})$/.exec($('cardExpiry').value);
      let expiryMsg = '';
      if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) {
        expiryMsg = 'Use the format MM/YY.';
      } else {
        const now = new Date();
        const expires = new Date(2000 + Number(m[2]), Number(m[1]), 1); // first day of the month AFTER expiry
        if (expires <= now) expiryMsg = 'This card has expired.';
      }
      ok = setError('cardExpiry', expiryMsg) && ok;
      ok = setError('cardCvv', /^\d{3,4}$/.test($('cardCvv').value) ? '' : 'Enter the 3 or 4 digit CVV.') && ok;
    } else {
      ['cardNumber', 'cardExpiry', 'cardCvv'].forEach(function (id) { setError(id, ''); });
    }
    return ok;
  }

  // Clear a field's error as soon as the user edits it
  ['fullName', 'phone', 'address', 'city', 'cardNumber', 'cardExpiry', 'cardCvv'].forEach(function (id) {
    $(id).addEventListener('input', function () { setError(id, ''); el.formError.textContent = ''; });
    $(id).addEventListener('change', function () { setError(id, ''); });
  });

  // ----- place the order -----
  el.form.addEventListener('submit', async function (e) {
    e.preventDefault();
    el.formError.textContent = '';

    const user = Store.getCurrentUser();
    const lines = getLines();
    if (!user) { window.location.href = 'signin.html'; return; }
    if (!lines.length) { el.formError.textContent = 'Your cart is empty.'; return; }
    if (!validate()) { el.formError.textContent = 'Please fix the highlighted fields.'; return; }

    el.confirm.disabled = true;
    el.confirm.textContent = 'Placing order…';
    try {
      const response = await fetch(window.FITLY_API_BASE + '/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: String(user.id),
          items: lines.map(function (line) {
            return { productId: line.product.id, size: line.size, qty: line.qty };
          }),
          promoCode: promo ? promo.code : null,
          payment: currentPayment(),
          address: {
            fullName: $('fullName').value.trim(),
            phone: $('phone').value.replace(/\s/g, ''),
            street: $('address').value.trim(),
            city: $('city').value,
            notes: $('notes').value.trim()
          }
        })
      });
      const result = await response.json();
      if (!response.ok) {
        const error = new Error('Order request rejected.');
        error.apiCode = result.code;
        throw error;
      }

      const order = result;
      Store.addOrder(order);
      try {
        await Store.clearCartAPI();
      } catch (clearError) {
        console.error('The order was placed but the cart could not be cleared:', clearError);
      }
      promo = null;
      updateHeaderBadge();
      showConfirmation(order);
    } catch (error) {
      el.formError.textContent = error.apiCode
        ? orderErrorMessage(error.apiCode)
        : (error instanceof TypeError
          ? 'We could not connect to checkout. Please try again in a moment.'
          : 'We could not place your order. Please check your details and try again.');
    } finally {
      el.confirm.disabled = false;
      el.confirm.textContent = 'Confirm Order';
    }
  });

  function showConfirmation(order) {
    hideAll();
    el.done.hidden = false;
    $('doneId').textContent = '#' + order.id;
    $('doneDate').textContent = new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    $('doneItems').innerHTML = order.items.map(function (i) {
      return '<li><img src="' + esc(i.image) + '" alt="" width="48" height="60">' +
        '<span class="ci-name">' + esc(i.name) + '<small>Size ' + esc(i.size) + ' · Qty ' + i.qty + '</small></span>' +
        '<strong>' + money(i.price * i.qty) + '</strong></li>';
    }).join('');
    $('doneSubtotal').textContent = money(order.subtotal);
    $('doneShipping').textContent = order.shipping === 0 ? 'Free' : money(order.shipping);
    $('doneDiscountRow').hidden = order.discount === 0;
    $('doneDiscount').textContent = '- ' + money(order.discount);
    $('doneTotal').textContent = money(order.total);
    $('doneAddress').textContent = order.address.street + ', ' + order.address.city;
    $('donePayment').textContent = order.payment;
    $('doneStatus').textContent = order.status;
    setStep('done');
    el.steps.hidden = false;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (restoreOrder) showConfirmation(restoreOrder); else render();
    }, { once: true });
  } else {
    if (restoreOrder) showConfirmation(restoreOrder); else render();
  }
})();
