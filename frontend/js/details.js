
// Product details dialog behavior. It shares Explore's document and theme state.
(async function () {
  let wishlistData = { products: [] };

  try {
    await window.loadFitlyCatalog();

    if (Store.isLoggedIn()) {
      wishlistData = await Store.getWishlistFromAPI();
    }
  } catch (error) {
    console.error('Product details are unavailable because the API could not be reached:', error);
    return;
  }

  const grid = document.getElementById('productGrid');
  const dialog = document.getElementById('productDialog');
  const get = function (id) {
    return document.getElementById(id);
  };

  if (!grid || !dialog) return;

  const palettes = {
    Dresses: [
      [{ name: 'Rose', value: '#bd818c' }, { name: 'Ivory', value: '#e9dfcf' }, { name: 'Black', value: '#292526' }],
      [{ name: 'Navy', value: '#293b55' }, { name: 'Sky blue', value: '#9db6c9' }]
    ],
    Streetwear: [
      [{ name: 'Black', value: '#292526' }, { name: 'Cocoa', value: '#725343' }],
      [{ name: 'Navy', value: '#293b55' }, { name: 'Stone', value: '#b5a99a' }]
    ],
    'Modest wear': [
      [{ name: 'Camel', value: '#b58a60' }, { name: 'Black', value: '#292526' }, { name: 'Olive', value: '#65704d' }],
      [{ name: 'Camel', value: '#b58a60' }, { name: 'Cream', value: '#e9dfcf' }]
    ],
    'Bride maids': [
      [{ name: 'Merlot', value: '#702a3c' }, { name: 'Sage', value: '#8b9b82' }, { name: 'Champagne', value: '#d8c6a4' }],
      [{ name: 'Sage', value: '#8b9b82' }, { name: 'Blush', value: '#d6a4ad' }, { name: 'Slate', value: '#74869c' }]
    ],
    Bags: [
      [{ name: 'Espresso', value: '#49352f' }, { name: 'Black', value: '#292526' }, { name: 'Ivory', value: '#e9dfcf' }],
      [{ name: 'Burgundy', value: '#702a3c' }, { name: 'Black', value: '#292526' }],
      [{ name: 'Moss', value: '#65704d' }, { name: 'Cocoa', value: '#725343' }]
    ],
    Wedding: [[{ name: 'Ivory', value: '#eee7d9' }]]
  };

  let selectedProduct = null;
  let pageScrollBeforeOpen = 0;

  function getWishlistItem(productId) {
    return wishlistData.products.find(function (item) {
      return item.productId === productId;
    });
  }

  function colorsFor(product) {
    if (product.category === 'Flowers' || product.category === 'Accessories') return [];

    const choices = palettes[product.category] || [];
    return choices.length ? choices[product.id.length % choices.length] : [];
  }

  function updateWishlistButtons(productId, saved) {
    const wishlistButton = get('dialogWishlist');

    if (selectedProduct && selectedProduct.id === productId) {
      wishlistButton.classList.toggle('is-saved', saved);
      wishlistButton.setAttribute('aria-pressed', String(saved));
      wishlistButton.innerHTML =
        (saved ? '♥' : '♡') +
        ' <span>' +
        (saved ? 'Saved to Wishlist' : 'Save to Wishlist') +
        '</span>';
    }

    document.querySelectorAll('[data-wishlist]').forEach(function (heart) {
      if (heart.dataset.wishlist !== productId) return;

      heart.classList.toggle('is-saved', saved);
      heart.textContent = saved ? '♥' : '♡';
      heart.setAttribute('aria-pressed', String(saved));
      heart.setAttribute(
        'aria-label',
        saved ? 'Remove from wishlist' : 'Add to wishlist'
      );
    });
  }

  function open(product) {
    if (!product) return;

    selectedProduct = product;

    const colorChoices = colorsFor(product);

    get('dialogImage').src = product.image;
    get('dialogImage').alt = product.imageAlt;
    get('dialogCategory').textContent = product.category;
    get('dialogTitle').textContent = product.name;
    get('dialogPrice').textContent = 'EGP ' + product.price.toLocaleString('en-EG');
    get('dialogDescription').textContent = product.description;
    get('dialogRating').textContent = product.rating.toFixed(1);
    get('dialogReviews').textContent = '(' + (18 + product.id.length * 7) + ' reviews)';

    const recommended = window.FitlyRecommendedSize;
    const inventory = window.FitlyInventory.getStatus(product, recommended);

    get('dialogStock').textContent = inventory.status;
    get('dialogStock').classList.toggle('is-out', inventory.out);
    get('dialogStock').classList.toggle('is-low', inventory.lowStock);

    get('dialogColorOption').hidden = !colorChoices.length;
    get('dialogColorName').textContent = colorChoices[0] ? colorChoices[0].name : '';

    get('dialogColors').innerHTML = colorChoices.map(function (color, index) {
      return '<button type="button" class="color-swatch' +
        (index === 0 ? ' is-selected' : '') +
        '" data-color-name="' + color.name +
        '" style="--swatch:' + color.value +
        '" aria-label="' + color.name +
        '" aria-pressed="' + (index === 0) + '"></button>';
    }).join('');

    const sizes = product.sizes.filter(function (size) {
      return size !== 'One size';
    });

    get('dialogSizeOption').hidden = !sizes.length;

    get('dialogSize').innerHTML =
      '<option value="">Select size</option>' +
      sizes.map(function (size) {
        const stock = window.FitlyInventory.getStock(product, size);
        const out = stock === 0;
        const stockLabel = out
          ? ' — Out of stock'
          : (stock !== null && stock <= 3 ? ' — Only ' + stock + ' left' : '');

        return '<option value="' + size + '"' +
          (out ? ' disabled' : '') +
          '>' + size + stockLabel + '</option>';
      }).join('');

    // Read the saved size from the Backend wishlist.
    const wishlistItem = getWishlistItem(product.id);
    const savedSize = wishlistItem ? wishlistItem.size : null;

    if (
      savedSize &&
      sizes.includes(savedSize) &&
      window.FitlyInventory.getStock(product, savedSize) !== 0
    ) {
      get('dialogSize').value = savedSize;
    }

    const preferredAvailable =
      recommended &&
      window.FitlyInventory.getStock(product, recommended) !== 0;

    get('recommendedSize').textContent =
      preferredAvailable ? '✦ Recommended for you: ' + recommended : '';

    get('sizeChart').hidden = true;
    get('sizeChartTrigger').setAttribute('aria-expanded', 'false');

    get('dialogAddCart').disabled =
      window.FitlyInventory.getAvailableSizes(product).length === 0;

    get('dialogFeedback').textContent = '';

    const saved = Boolean(wishlistItem);
    updateWishlistButtons(product.id, saved);

    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    get('detailsThemeToggle').textContent = dark ? '☀' : '☾';

    pageScrollBeforeOpen = window.scrollY;

    dialog.classList.add('is-open');
    dialog.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    get('detailsClose').focus();
  }

  function close() {
    dialog.classList.remove('is-open');
    dialog.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (selectedProduct) {
      const trigger = document.querySelector(
        '[data-open-product="' + selectedProduct.id + '"]'
      );

      if (trigger) {
        try {
          trigger.focus({ preventScroll: true });
        } catch (error) {
          trigger.focus();
        }
      }
    }

    window.scrollTo(0, pageScrollBeforeOpen);
  }

  grid.addEventListener('click', function (event) {
    if (event.target.closest('[data-wishlist]')) return;

    const card = event.target.closest('.product-card');
    if (!card) return;

    event.stopImmediatePropagation();

    const trigger = card.querySelector('[data-open-product]');

    const product = trigger && window.FitlyCatalog.find(function (item) {
      return item.id === trigger.dataset.openProduct;
    });

    open(product);
  }, true);

  get('dialogColors').addEventListener('click', function (event) {
    const chosen = event.target.closest('.color-swatch');
    if (!chosen) return;

    document.querySelectorAll('.color-swatch').forEach(function (swatch) {
      const active = swatch === chosen;

      swatch.classList.toggle('is-selected', active);
      swatch.setAttribute('aria-pressed', String(active));
    });

    get('dialogColorName').textContent = chosen.dataset.colorName;
  });

  get('dialogSize').addEventListener('change', function () {
    if (!selectedProduct) return;

    const size = get('dialogSize').value;
    const stock = window.FitlyInventory.getStock(selectedProduct, size);
    const status = get('dialogStock');

    if (!size) {
      const inventory = window.FitlyInventory.getStatus(
        selectedProduct,
        window.FitlyRecommendedSize
      );

      status.textContent = inventory.status;
      status.classList.toggle('is-out', inventory.out);
      status.classList.toggle('is-low', inventory.lowStock);
    } else if (stock === 0) {
      status.textContent = 'Out of stock in size ' + size;
      status.classList.add('is-out');
      status.classList.remove('is-low');
    } else if (stock !== null && stock <= 3) {
      status.textContent = 'Only ' + stock + ' left in size ' + size;
      status.classList.remove('is-out');
      status.classList.add('is-low');
    } else {
      status.textContent = 'Available in size ' + size;
      status.classList.remove('is-out', 'is-low');
    }
  });

  get('sizeChartTrigger').addEventListener('click', function () {
    const chart = get('sizeChart');

    chart.hidden = !chart.hidden;

    get('sizeChartTrigger').setAttribute(
      'aria-expanded',
      String(!chart.hidden)
    );
  });

  // Add or remove the product using the Backend Wishlist API.
  get('dialogWishlist').addEventListener('click', async function () {
    if (!Store.isLoggedIn()) {
      window.location.href = '../pages/signin.html';
      return;
    }

    if (!selectedProduct) return;

    const wishlistButton = get('dialogWishlist');
    const feedback = get('dialogFeedback');
    const productId = selectedProduct.id;
    const existingItem = getWishlistItem(productId);

    wishlistButton.disabled = true;
    feedback.textContent = '';

    try {
      if (existingItem) {
        // Product is already saved: remove it.
        await Store.removeFromWishlistAPI(productId);

        wishlistData.products = wishlistData.products.filter(function (item) {
          return item.productId !== productId;
        });

        updateWishlistButtons(productId, false);
        feedback.textContent = 'Product removed from Wishlist.';
      } else {
        // Product is not saved: check the selected size first.
        const size = get('dialogSize').value ||
          (selectedProduct.sizes.includes('One size') ? 'One size' : null);

        if (!size) {
          feedback.textContent = 'Please select a size first.';
          return;
        }

        if (window.FitlyInventory.getStock(selectedProduct, size) === 0) {
          feedback.textContent = 'That size is out of stock.';
          return;
        }

        await Store.addToWishlistAPI(productId, size);

        wishlistData.products.push({
          productId: productId,
          size: size
        });

        updateWishlistButtons(productId, true);
        feedback.textContent = 'Product added to Wishlist.';
      }
    } catch (error) {
      console.error('Could not update Wishlist:', error);
      feedback.textContent = error.message || 'Could not update Wishlist.';
    } finally {
      wishlistButton.disabled = false;
    }
  });

  get('dialogAddCart').addEventListener('click', function () {
    if (!Store.isLoggedIn()) {
      window.location.href = '../pages/signin.html';
      return;
    }

    const size = get('dialogSize').value ||
      (selectedProduct.sizes.includes('One size') ? 'One size' : null);

    if (!size) {
      get('dialogFeedback').textContent = 'Please select a size first';
      return;
    }

    if (window.FitlyInventory.getStock(selectedProduct, size) === 0) {
      get('dialogFeedback').textContent = 'That size is out of stock.';
      return;
    }

    const cart = Store.getCart();

    const item = cart.find(function (entry) {
      return entry.productId === selectedProduct.id && entry.size === size;
    });

    if (item) {
      item.qty = (item.qty || 1) + 1;
    } else {
      cart.push({
        productId: selectedProduct.id,
        size: size,
        qty: 1
      });
    }

    Store.saveCart(cart);
    get('dialogFeedback').textContent = 'Added to your cart';
  });

  get('detailsClose').addEventListener('click', close);

  get('productDialog').querySelector('.dialog-scrim').addEventListener('click', close);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && dialog.classList.contains('is-open')) {
      close();
    }
  });

  get('detailsThemeToggle').addEventListener('click', function () {
    get('themeToggle').click();
  });

  get('themeToggle').addEventListener('click', function () {
    setTimeout(function () {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      get('detailsThemeToggle').textContent = dark ? '☀' : '☾';
    }, 0);
  });
})();
