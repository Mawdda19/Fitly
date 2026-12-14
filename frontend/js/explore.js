
// Explore loads product data from the backend API.
(async function () {
  const grid = document.getElementById('productGrid');

  grid.setAttribute('aria-busy', 'true');
  grid.innerHTML =
    '<div class="fitly-loading" role="status" aria-live="polite">' +
    window.FitlyLoadingContent() +
    '</div>';

  let DEMO_PRODUCTS;

  try {
    DEMO_PRODUCTS = await window.loadFitlyCatalog();
  } catch (error) {
    console.error('Could not load Explore products:', error);

    grid.innerHTML =
      '<div class="empty-state"><h3>Products are unavailable right now</h3><p>Please make sure the product API is running and try again.</p></div>';

    grid.removeAttribute('aria-busy');
    return;
  }

  grid.removeAttribute('aria-busy');

  const allProducts = DEMO_PRODUCTS;

  const state = {
    category: 'All',
    query: '',
    sort: 'curated',
    selectedId: null
  };

  const user =
    typeof Store !== 'undefined' && Store.isLoggedIn()
      ? Store.getCurrentUser()
      : null;

  // Load saved wishlist products from the Backend
  const wishlistProductIds = new Set();

  if (user) {
    try {
      const wishlistData = await Store.getWishlistFromAPI();

      (wishlistData.products || []).forEach(function (item) {
        wishlistProductIds.add(item.productId);
      });
    } catch (error) {
      console.error('Could not load wishlist from Backend:', error);
    }
  }

  const wanted =
    user && Array.isArray(user.interests)
      ? user.interests.map(normalize)
      : [];

  const recommendedSize = user
    ? estimateSize(user.sizes || {})
    : null;

  window.FitlyRecommendedSize = recommendedSize;

  const personalized = Boolean(user && wanted.length);

  document.getElementById('forYouNote').hidden = !personalized;

  if (personalized) {
    document.getElementById('introDescription').textContent =
      'A fresh edit shaped around the styles you love and the fit that feels right.';
  }

  // Guests see a freshly sampled edit on each page load; filters stay stable during the visit.
  const feedCandidates = personalized
    ? DEMO_PRODUCTS.filter(matchesProfile)
    : DEMO_PRODUCTS.slice();

  const activeProducts = variedFeed(
    feedCandidates,
    Math.min(12, feedCandidates.length)
  );

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
  }

  function variedFeed(products, count) {
    const groups = {};

    products.forEach(function (product) {
      (groups[product.category] = groups[product.category] || []).push(product);
    });

    const picked = Object.keys(groups).map(function (category) {
      shuffle(groups[category]);
      return groups[category][0];
    });

    const selectedIds = picked.map(function (product) {
      return product.id;
    });

    const remaining = products.filter(function (product) {
      return !selectedIds.includes(product.id);
    });

    shuffle(picked);
    shuffle(remaining);

    return picked.concat(
      remaining.slice(0, Math.max(0, count - picked.length))
    );
  }

  function estimateSize(sizes) {
    const bust = Number(sizes.bust);
    const waist = Number(sizes.waist);
    const hips = Number(sizes.hips);

    if (!bust || !waist || !hips) return null;

    function bucket(value, cuts) {
      let index = 0;

      while (index < cuts.length && value >= cuts[index]) {
        index++;
      }

      return index;
    }

    let index = Math.max(
      bucket(bust, [82, 88, 94, 100, 108]),
      bucket(waist, [66, 72, 78, 84, 92]),
      bucket(hips, [90, 96, 102, 108, 116])
    );

    if (sizes.preferredFit === 'Relaxed') {
      index = Math.min(index + 1, 5);
    }

    return ['XS', 'S', 'M', 'L', 'XL', 'XXL'][index];
  }

  function matchesProfile(product) {
    if (!personalized) return true;

    const categoryInterests = {
      'Wedding': ['dresses', 'formal'],
      'Bride maids': ['dresses', 'formal'],
      'Flowers': ['accessories'],
      'Bags': ['accessories'],
      'Sportswear': ['activewear']
    };

    const interestMatch =
      product.interests.some(function (item) {
        return wanted.includes(normalize(item));
      }) ||
      wanted.includes(normalize(product.category)) ||
      (categoryInterests[product.category] || []).some(function (item) {
        return wanted.includes(item);
      });

    if (!interestMatch) return false;

    // Keep relevant out-of-stock pieces visible and label them.
    return true;
  }

  function inventoryStatus(product) {
    return window.FitlyInventory.getStatus(product, recommendedSize);
  }

  function safe(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function visibleProducts() {
    const source =
      state.category === 'All'
        ? (normalize(state.query) ? allProducts : activeProducts)
        : DEMO_PRODUCTS;

    let products = source.filter(function (product) {
      const categoryMatch =
        state.category === 'All' || product.category === state.category;

      const query = normalize(state.query);

      const queryMatch =
        !query ||
        normalize(
          product.name +
          ' ' +
          product.category +
          ' ' +
          product.interests.join(' ')
        ).includes(query);

      return (
        categoryMatch &&
        queryMatch &&
        (state.category !== 'All' || matchesProfile(product))
      );
    });

    if (state.sort === 'price-low') {
      products.sort(function (a, b) {
        return a.price - b.price;
      });
    }

    if (state.sort === 'price-high') {
      products.sort(function (a, b) {
        return b.price - a.price;
      });
    }

    if (state.sort === 'rating') {
      products.sort(function (a, b) {
        return b.rating - a.rating;
      });
    }

    return products;
  }

  function render() {
    const products = visibleProducts();

    grid.innerHTML = products.map(function (product, index) {
      const saved = user && wishlistProductIds.has(product.id);

      const inventory = inventoryStatus(product);
      const out = inventory.out;

      return (
        '<article class="product-card' +
        (out ? ' is-sold-out' : '') +
        '" style="--card-index:' + index + '">' +

          '<div class="product-visual" data-product="' +
          safe(product.id) + '">' +

            '<img src="' + safe(product.image) +
            '" alt="' + safe(product.imageAlt) +
            '" loading="lazy">' +

            (out
              ? '<span class="product-label sold">Out of stock</span>'
              : (product.label
                  ? '<span class="product-label">' +
                    safe(product.label) +
                    '</span>'
                  : '')
            ) +

            '<button class="product-open" type="button" data-open-product="' +
            safe(product.id) +
            '" aria-label="View ' + safe(product.name) +
            '"></button>' +

            '<button class="wishlist-button' +
            (saved ? ' is-saved' : '') +
            '" type="button" data-wishlist="' +
            safe(product.id) +
            '" aria-label="' +
            (saved ? 'Remove from wishlist' : 'Save to wishlist') +
            '" aria-pressed="' + Boolean(saved) + '">' +
            (saved ? '♥' : '♡') +
            '</button>' +

            '<span class="quick-view">Take a closer look&nbsp; ↗</span>' +

          '</div>' +

          '<div class="product-meta">' +
            '<div>' +
              '<p class="product-category">' +
              safe(product.category) +
              '</p>' +
              '<h3 class="product-name">' +
              safe(product.name) +
              '</h3>' +
            '</div>' +

            '<p class="product-price">EGP ' +
            product.price.toLocaleString('en-EG') +
            '</p>' +
          '</div>' +

          '<p class="product-fit' +
          (out ? ' is-out' : (inventory.lowStock ? ' is-low' : '')) +
          '"><strong>' +
          safe(inventory.status) +
          '</strong></p>' +

        '</article>'
      );
    }).join('');

    document.getElementById('resultCount').textContent =
      products.length + (products.length === 1 ? ' piece' : ' pieces');

    document.getElementById('emptyState').hidden = products.length > 0;
  }

  function openProduct(id) {
    const product = DEMO_PRODUCTS.find(function (item) {
      return item.id === id;
    });

    if (!product) return;

    state.selectedId = id;

    document.getElementById('dialogImage').src = product.image;
    document.getElementById('dialogImage').alt = product.imageAlt;
    document.getElementById('dialogCategory').textContent = product.category;
    document.getElementById('dialogTitle').textContent = product.name;

    document.getElementById('dialogPrice').textContent =
      'EGP ' + product.price.toLocaleString('en-EG');

    document.getElementById('dialogDescription').textContent =
      product.description;

    const stock = document.getElementById('dialogStock');
    const inventory = inventoryStatus(product);

    stock.textContent = inventory.status;
    stock.classList.toggle('is-out', inventory.out);
    stock.classList.toggle('is-low', inventory.lowStock);

    const dialog = document.getElementById('productDialog');

    dialog.classList.add('is-open');
    dialog.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    document.querySelector('.dialog-close').focus();
  }

  function closeProduct() {
    const dialog = document.getElementById('productDialog');

    dialog.classList.remove('is-open');
    dialog.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (state.selectedId) {
      document
        .querySelector('[data-open-product="' + state.selectedId + '"]')
        ?.focus();
    }
  }

  // Category filter
  document.getElementById('categoryTabs').addEventListener('click', function (event) {
    const button = event.target.closest('[data-category]');
    if (!button) return;

    state.category = button.dataset.category;

    document.querySelectorAll('.category-tab').forEach(function (tab) {
      tab.classList.toggle('is-active', tab === button);
    });

    DEMO_PRODUCTS =
      state.category === 'All'
        ? allProducts
        : allProducts.filter(function (product) {
            return product.category === state.category;
          });

    render();
  });

  // Search
  document.getElementById('searchInput').addEventListener('input', function (event) {
    state.query = event.target.value;
    render();
  });

  // Sorting
  const sortRoot = document.getElementById('sortSelect');
  const sortTrigger = document.getElementById('sortTrigger');
  const sortMenu = document.getElementById('sortMenu');

  function sortOptions() {
    return Array.prototype.slice.call(
      sortMenu.querySelectorAll('[role="option"]')
    );
  }

  function closeSort(restoreFocus) {
    sortMenu.hidden = true;
    sortTrigger.setAttribute('aria-expanded', 'false');

    if (restoreFocus) sortTrigger.focus();
  }

  function openSort() {
    sortMenu.hidden = false;
    sortTrigger.setAttribute('aria-expanded', 'true');

    const selected = sortMenu.querySelector('[aria-selected="true"]');

    if (selected) selected.focus();
  }

  sortTrigger.addEventListener('click', function () {
    if (sortMenu.hidden) {
      openSort();
    } else {
      closeSort(false);
    }
  });

  sortMenu.addEventListener('click', function (event) {
    const option = event.target.closest('[data-sort]');
    if (!option) return;

    state.sort = option.dataset.sort;

    document.getElementById('sortCurrent').textContent =
      option.textContent;

    sortOptions().forEach(function (item) {
      item.setAttribute('aria-selected', String(item === option));
    });

    closeSort(true);
    render();
  });

  sortRoot.addEventListener('keydown', function (event) {
    const options = sortOptions();
    const currentIndex = options.indexOf(document.activeElement);

    if (event.key === 'Escape' && !sortMenu.hidden) {
      event.preventDefault();
      closeSort(true);
      return;
    }

    if (
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      sortMenu.hidden
    ) {
      event.preventDefault();
      openSort();
      return;
    }

    if (currentIndex < 0) return;

    let nextIndex = currentIndex;

    if (event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % options.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    options[nextIndex].focus();
  });

  sortRoot.addEventListener('focusout', function (event) {
    if (!sortRoot.contains(event.relatedTarget)) {
      closeSort(false);
    }
  });

  document.addEventListener('click', function (event) {
    if (!sortRoot.contains(event.target)) {
      closeSort(false);
    }
  });

  // Wishlist buttons: use Backend API
  grid.addEventListener('click', async function (event) {
    const open = event.target.closest('[data-open-product]');

    if (open) {
      openProduct(open.dataset.openProduct);
      return;
    }

    const heart = event.target.closest('[data-wishlist]');
    if (!heart) return;

    if (!user) {
      window.location.href = '../pages/signin.html';
      return;
    }

    const productId = heart.dataset.wishlist;
    const saved = wishlistProductIds.has(productId);

    // Prevent repeated clicks while the API request is running
    heart.disabled = true;

    try {
      if (saved) {
        // Remove product from Backend wishlist
        await Store.removeFromWishlistAPI(productId);
        wishlistProductIds.delete(productId);
      } else {
        // Add product to Backend wishlist
        await Store.addToWishlistAPI(productId, null);
        wishlistProductIds.add(productId);
      }

      // Update heart appearance after successful API response
      const isSaved = wishlistProductIds.has(productId);

      heart.classList.toggle('is-saved', isSaved);
      heart.textContent = isSaved ? '♥' : '♡';
      heart.setAttribute('aria-pressed', String(isSaved));
      heart.setAttribute(
        'aria-label',
        isSaved ? 'Remove from wishlist' : 'Save to wishlist'
      );

    } catch (error) {
      console.error('Wishlist operation failed:', error);
      alert(error.message || 'Could not update your wishlist. Please try again.');
    } finally {
      heart.disabled = false;
    }
  });

  // Product dialog
  document.querySelectorAll('[data-close-dialog]').forEach(function (button) {
    button.addEventListener('click', closeProduct);
  });

  document.addEventListener('keydown', function (event) {
    if (
      event.key === 'Escape' &&
      document.getElementById('productDialog').classList.contains('is-open')
    ) {
      closeProduct();
    }
  });

  render();
})();
