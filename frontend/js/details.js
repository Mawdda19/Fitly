(function () {
  'use strict';

  const apiBase = window.FITLY_API_BASE || 'http://localhost:5000';
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  let userId = typeof Store !== 'undefined'
    ? Store.getSessionId()
    : null;

  const state = document.getElementById('detailsState');
  const productView = document.getElementById('detailsProduct');
  const sizeField = document.getElementById('detailSizeField');
  const sizeOptions = document.getElementById('detailSizes');
  const feedback = document.getElementById('detailsFeedback');
  const themeButton = document.getElementById('themeToggle');

  let product = null;
  let saved = false;
  let savedSize = null;
  let selectedSize = '';

  function recommendProfileSize(measurements) {
    if (!measurements || !(measurements.bust > 0) || !(measurements.waist > 0) || !(measurements.hips > 0)) return null;
    const labels = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    function bucket(value, cuts) {
      let index = 0;
      while (index < cuts.length && value >= cuts[index]) index++;
      return index;
    }
    let index = Math.max(
      bucket(Number(measurements.bust), [82, 88, 94, 100, 108]),
      bucket(Number(measurements.waist), [66, 72, 78, 84, 92]),
      bucket(Number(measurements.hips), [90, 96, 102, 108, 116])
    );
    if (measurements.preferredFit === 'Relaxed') index = Math.min(index + 1, labels.length - 1);
    return labels[index];
  }

  const profileUser = typeof Store !== 'undefined' ? Store.getCurrentUser() : null;
  const recommendedSize = recommendProfileSize(profileUser && profileUser.sizes);

  document.getElementById('detailsSignIn').hidden = Boolean(userId);
  document.getElementById('detailsProfile').hidden = !userId;

  function updateDetailsCartBadge() {
    const link = document.getElementById('detailsCartLink');
    if (!link) return;
    const count = userId
      ? Store.getCart().reduce(function (sum, item) { return sum + (item.qty || 1); }, 0)
      : 0;
    let badge = link.querySelector('.badge');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'badge';
        link.appendChild(document.createTextNode(' '));
        link.appendChild(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  }

  window.addEventListener('fitly:cart', updateDetailsCartBadge);
  updateDetailsCartBadge();
  if (userId && typeof Store.loadCart === 'function') {
    Store.loadCart().catch(function () {});
  }
  function syncThemeLinks() {
    document.querySelectorAll(
      '.site-header a[href$=".html"], .details-footer a[href$=".html"]'
    ).forEach(function (link) {
      const target = new URL(link.href, window.location.href);

      target.searchParams.set(
        'theme',
        document.documentElement.dataset.theme || 'light'
      );

      link.href = target.pathname + target.search;
    });
  }

  document.getElementById('detailsSignIn').href =
    'signin.html?next=' + encodeURIComponent(
      'details.html?id=' + (productId || '') +
      '&from=' + (params.get('from') || 'explore') +
      '&theme=' + (params.get('theme') || 'light')
    );

  themeButton.textContent =
    document.documentElement.dataset.theme === 'dark' ? '☀' : '☾';

  themeButton.addEventListener('click', function () {
    const nextTheme =
      document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

    document.documentElement.dataset.theme = nextTheme;

    themeButton.textContent = nextTheme === 'dark' ? '☀' : '☾';

    params.set('theme', nextTheme);

    window.history.replaceState(
      null,
      '',
      window.location.pathname + '?' + params.toString()
    );

    syncThemeLinks();
  });

  syncThemeLinks();

  function showField(id, value, formatter) {
    const element = document.getElementById(id);

    if (value === undefined || value === null || value === '') {
      element.hidden = true;
      return;
    }

    element.textContent = formatter
      ? formatter(value)
      : String(value);

    element.hidden = false;
  }

  function setMessage(message, isError) {
    feedback.textContent = message || '';
    feedback.classList.toggle('is-error', Boolean(isError));
  }

  function currentSize() {
    const sizes = Array.isArray(product.sizes)
      ? product.sizes
      : [];

    if (sizes.length === 1 && sizes[0] === 'One size') {
      return 'One size';
    }

    return selectedSize || null;
  }

  function selectSize(size) {
    selectedSize = size;

    sizeOptions.querySelectorAll('[data-size]').forEach(function (button) {
      const isSelected = button.dataset.size === size;

      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderProduct(item) {
    product = item;

    document.title = item.name + ' | Fitly';

    document.getElementById('detailImage').src = item.image;
    document.getElementById('detailImage').alt =
      item.imageAlt || item.name;

    document.querySelector('.details-photo').style.setProperty(
      '--details-image',
      'url("' + String(item.image).replace(/["\\]/g, '\\$&') + '")'
    );

    showField('detailCategory', item.category);
    showField('detailName', item.name);

    showField('detailRating', item.rating, function (rating) {
      return '★ ' + Number(rating).toFixed(1);
    });

    showField('detailPrice', item.price, function (price) {
      return 'EGP ' + Number(price).toLocaleString('en-EG');
    });

    showField('detailDescription', item.description);

    showField('detailFit', item.fit, function (fit) {
      return 'Fit: ' + fit;
    });

    const sizes = Array.isArray(item.sizes)
      ? item.sizes
      : [];

    sizeField.hidden =
      sizes.length === 0 ||
      (sizes.length === 1 && sizes[0] === 'One size');

    if (!sizeField.hidden) {
      sizeOptions.innerHTML = sizes.map(function (size) {
        const stock = item.stockBySize && item.stockBySize[size];

        const unavailable =
          Number.isInteger(stock) && stock === 0;

        const lowStock =
          Number.isInteger(stock) && stock > 0 && stock <= 3;

        const label = unavailable
          ? ' — Out of stock'
          : (lowStock ? ' — Only ' + stock + ' left' : '');

        return (
          '<button class="details-size-option' +
          (unavailable ? ' is-unavailable' : '') +
          '" type="button" data-size="' +
          escapeAttribute(size) +
          '" aria-pressed="false"' +
          (unavailable ? ' disabled' : '') +
          '>' +
          escapeHTML(size) +
          (label ? '<small>' + escapeHTML(label) + '</small>' : '') +
          '</button>'
        );
      }).join('');

      selectedSize = '';
    }

    const available = sizes.filter(function (size) {
      const stock = item.stockBySize && item.stockBySize[size];

      return !Number.isInteger(stock) || stock > 0;
    });

    const stockCopy = document.getElementById('detailStock');
    const badge = document.getElementById('detailStockBadge');

    const noStock =
      sizes.length > 0 && available.length === 0;

    const stockValues = available
      .map(function (size) {
        return item.stockBySize && item.stockBySize[size];
      })
      .filter(Number.isInteger);

    const minimum = stockValues.length
      ? Math.min.apply(null, stockValues)
      : null;

    let stockText = '';

    if (noStock) {
      stockText = 'No sizes are available right now.';
    } else if (recommendedSize) {
      if (available.includes(recommendedSize)) {
        const profileStock = item.stockBySize && item.stockBySize[recommendedSize];
        stockText = Number.isInteger(profileStock) && profileStock > 0 && profileStock <= 3
          ? 'Good news! Your recommended size ' + recommendedSize + ' is available — only ' + profileStock + ' left.'
          : 'Good news! Your recommended size ' + recommendedSize + ' is available.';
      } else {
        stockText = 'Your recommended size ' + recommendedSize + ' is currently unavailable, but other sizes are available.';
      }
    } else if (minimum !== null && minimum <= 3) {
      stockText = 'Only ' + minimum + ' left in selected sizes';
    }

    stockCopy.textContent = stockText;
    stockCopy.hidden = !stockText;

    badge.textContent = noStock ? 'Sold out' : 'Available';
    badge.hidden = sizes.length === 0;

    badge.classList.toggle('is-sold-out', noStock);

    document.getElementById('addToCart').disabled = noStock;

    state.hidden = true;
    productView.hidden = false;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[character];
    });
  }

  function escapeAttribute(value) {
    return escapeHTML(value);
  }

  async function request(url, options) {
    options = options || {};

    const response = await fetch(url, options);

    const body = await response.json().catch(function () {
      return {};
    });

    if (!response.ok) {
      throw new Error(
        body.error || 'The request could not be completed.'
      );
    }

    return body;
  }

  // Load the current user's wishlist from Member 5's API.
  async function loadWishlistState() {
    if (!userId) return;

    const data = await Store.getWishlistFromAPI();

    const items = Array.isArray(data.products)
      ? data.products
      : [];

    const savedEntry = items.find(function (item) {
      return item.productId === product.id;
    });

    saved = Boolean(savedEntry);

    savedSize = savedEntry
      ? savedEntry.size
      : null;

    if (savedEntry && savedEntry.size) {
      const sizeButton = Array.from(
        sizeOptions.querySelectorAll('[data-size]')
      ).find(function (button) {
        return button.dataset.size === savedEntry.size;
      });

      if (sizeButton && !sizeButton.disabled) {
        selectSize(savedEntry.size);
      }
    }

    updateWishlistButton();
  }

  function updateWishlistButton() {
    const button = document.getElementById('toggleWishlist');

    button.setAttribute('aria-pressed', String(saved));

    button.innerHTML =
      (saved ? '♥' : '♡') +
      ' <span>' +
      (saved ? 'Saved to Wishlist' : 'Save to Wishlist') +
      '</span>';
  }

  document.getElementById('detailsBack').addEventListener(
    'click',
    function (event) {
      const from = params.get('from');

      const destination =
        from === 'wishlist' ? 'wishlist.html' : 'explore.html';

      this.href =
        destination +
        '?theme=' +
        encodeURIComponent(
          document.documentElement.dataset.theme || 'light'
        );
    }
  );

  sizeOptions.addEventListener('click', function (event) {
    const button = event.target.closest('[data-size]');

    if (!button || button.disabled) return;

    selectSize(button.dataset.size);
    setMessage('');
  });

  // Add, remove, or update a product in the separate Wishlist collection.
  document.getElementById('toggleWishlist').addEventListener(
    'click',
    async function () {
      if (!userId) {
        window.location.href =
          'signin.html?next=' +
          encodeURIComponent(
            'details.html?id=' + productId +
            '&from=' + (params.get('from') || 'explore') +
            '&theme=' + (params.get('theme') || 'light')
          );

        return;
      }

      const size = currentSize();

      const sizes = Array.isArray(product.sizes)
        ? product.sizes
        : [];

      if (
        sizes.length > 0 &&
        !(sizes.length === 1 && sizes[0] === 'One size') &&
        !size
      ) {
        setMessage('Choose a size before saving this product.', true);
        return;
      }

      this.disabled = true;

      try {
        if (!saved) {
          // Product is not saved: add it.
          await Store.addToWishlistAPI(product.id, size);

          saved = true;
          savedSize = size;
        } else if (size !== savedSize) {
          // Product is saved but its selected size changed.
          await Store.updateWishlistSizeAPI(product.id, size);

          savedSize = size;
        } else {
          // Product is already saved with the same size: remove it.
          await Store.removeFromWishlistAPI(product.id);

          saved = false;
          savedSize = null;
        }

        updateWishlistButton();

        setMessage(
          saved
            ? 'Saved to your wishlist.'
            : 'Removed from your wishlist.'
        );
      } catch (error) {
        setMessage(error.message, true);
      } finally {
        this.disabled = false;
      }
    }
  );

  // Add the selected product to the user's cart.
  document.getElementById('addToCart').addEventListener(
    'click',
    async function () {
      if (!userId) {
        window.location.href =
          'signin.html?next=' +
          encodeURIComponent(
            'details.html?id=' + productId +
            '&from=' + (params.get('from') || 'explore') +
            '&theme=' + (params.get('theme') || 'light')
          );

        return;
      }

      const size = currentSize();

      if (!size) {
        setMessage(
          'Choose a size before adding this product to your cart.',
          true
        );

        const firstAvailable = sizeOptions.querySelector(
          '[data-size]:not(:disabled)'
        );

        if (firstAvailable) firstAvailable.focus();

        return;
      }

      this.disabled = true;

      try {
        await Store.addToCartAPI(product.id, size, 1);

        setMessage('Added to your cart.');
      } catch (error) {
        setMessage(error.message, true);
      } finally {
        this.disabled = false;
      }
    }
  );

  // Load the product details and then its wishlist state.
  (async function init() {
    if (!productId) {
      state.textContent =
        'Choose a product from Explore or Wishlist to see its details.';

      return;
    }

    try {
      const item = await request(
        apiBase + '/api/products/' + encodeURIComponent(productId)
      );

      renderProduct(item);

      if (userId) {
        try {
          await loadWishlistState();
        } catch (error) {
          setMessage('Your saved state could not be loaded.', true);
        }
      }
    } catch (error) {
      state.textContent =
        error.message === 'Product not found.'
          ? 'This product could not be found.'
          : 'Product details could not be loaded. Check that the Fitly API is running, then refresh.';

      state.classList.add('is-error');
    }
  })();

})();