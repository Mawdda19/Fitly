// Explore loads product data from the backend API.
(async function () {
  const grid = document.getElementById('productGrid');
  let DEMO_PRODUCTS;
  try {
    DEMO_PRODUCTS = await window.FitlyCatalogReady;
  } catch (error) {
    console.error('Could not load Explore products:', error);
    grid.innerHTML = '<div class="empty-state"><h3>Products are unavailable right now</h3><p>Please make sure the product API is running and try again.</p></div>';
    return;
  }
  const allProducts = DEMO_PRODUCTS;

  const state = { category: 'All', query: '', sort: 'curated', selectedId: null };
  const user = typeof Store !== 'undefined' && Store.isLoggedIn() ? Store.getCurrentUser() : null;
  const wanted = user && Array.isArray(user.interests) ? user.interests.map(normalize) : [];
  const recommendedSize = user ? estimateSize(user.sizes || {}) : null;
  window.FitlyRecommendedSize = recommendedSize;
  const personalized = Boolean(user && wanted.length);
  document.getElementById('forYouNote').hidden = !personalized;
  if (personalized) document.getElementById('introDescription').textContent = 'A fresh edit shaped around the styles you love and the fit that feels right.';

  // Guests see a freshly sampled edit on each page load; filters stay stable during the visit.
  const feedCandidates = personalized ? DEMO_PRODUCTS.filter(matchesProfile) : DEMO_PRODUCTS.slice();
  const activeProducts = variedFeed(feedCandidates, Math.min(12, feedCandidates.length));

  function normalize(value) { return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function shuffle(items) { for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; } }
  function variedFeed(products, count) {
    const groups = {};
    products.forEach(function (product) { (groups[product.category] = groups[product.category] || []).push(product); });
    const picked = Object.keys(groups).map(function (category) {
      shuffle(groups[category]);
      return groups[category][0];
    });
    const selectedIds = picked.map(function (product) { return product.id; });
    const remaining = products.filter(function (product) { return !selectedIds.includes(product.id); });
    shuffle(picked); shuffle(remaining);
    return picked.concat(remaining.slice(0, Math.max(0, count - picked.length)));
  }
  function estimateSize(sizes) {
    const bust = Number(sizes.bust), waist = Number(sizes.waist), hips = Number(sizes.hips);
    if (!bust || !waist || !hips) return null;
    function bucket(value, cuts) { let index = 0; while (index < cuts.length && value >= cuts[index]) index++; return index; }
    let index = Math.max(bucket(bust, [82, 88, 94, 100, 108]), bucket(waist, [66, 72, 78, 84, 92]), bucket(hips, [90, 96, 102, 108, 116]));
    if (sizes.preferredFit === 'Relaxed') index = Math.min(index + 1, 5);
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
    const interestMatch = product.interests.some(function (item) { return wanted.includes(normalize(item)); }) ||
      wanted.includes(normalize(product.category)) || (categoryInterests[product.category] || []).some(function (item) { return wanted.includes(item); });
    if (!interestMatch) return false;
    // Keep relevant out-of-stock pieces visible and label them; size availability is reflected on each card.
    return true;
  }
  function sizeStatus(product) {
    if (product.category === 'Accessories' || product.category === 'Bags' || product.category === 'Flowers') return 'One size';
    if (!product.sizes.length) return 'Out of stock';
    if (!recommendedSize) return product.sizes.length + ' sizes available';
    return product.sizes.includes(recommendedSize) ? 'Your size ' + recommendedSize + ' is available' : 'Out of stock in ' + recommendedSize;
  }
  function isOut(product) {
    return product.category !== 'Accessories' && product.category !== 'Bags' && product.category !== 'Flowers' && (product.sizes.length === 0 || (recommendedSize && !product.sizes.includes(recommendedSize)));
  }
  function safe(value) { return String(value).replace(/[&<>"']/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]; }); }
  function visibleProducts() {
    const source = state.category === 'All' ? activeProducts : DEMO_PRODUCTS;
    let products = source.filter(function (product) {
      const categoryMatch = state.category === 'All' || product.category === state.category;
      const query = normalize(state.query);
      const queryMatch = !query || normalize(product.name + ' ' + product.category + ' ' + product.interests.join(' ')).includes(query);
      return categoryMatch && queryMatch && (state.category !== 'All' || matchesProfile(product));
    });
    if (state.sort === 'price-low') products.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'price-high') products.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'rating') products.sort(function (a, b) { return b.rating - a.rating; });
    return products;
  }
  function render() {
    const products = visibleProducts();
    grid.innerHTML = products.map(function (product, index) {
      const saved = user && Store.getWishlist().includes(product.id);
      const out = isOut(product);
      return '<article class="product-card' + (out ? ' is-sold-out' : '') + '" style="--card-index:' + index + '">' +
        '<div class="product-visual" data-product="' + safe(product.id) + '">' +
          '<img src="' + safe(product.image) + '" alt="' + safe(product.imageAlt) + '" loading="lazy">' +
          (product.label ? '<span class="product-label">' + safe(product.label) + '</span>' : '') +
          (out ? '<span class="product-label sold">Out of stock</span>' : '') +
          '<button class="product-open" type="button" data-open-product="' + safe(product.id) + '" aria-label="View ' + safe(product.name) + '"></button>' +
          '<button class="wishlist-button' + (saved ? ' is-saved' : '') + '" type="button" data-wishlist="' + safe(product.id) + '" aria-label="' + (saved ? 'Remove from wishlist' : 'Save to wishlist') + '" aria-pressed="' + Boolean(saved) + '">' + (saved ? '♥' : '♡') + '</button>' +
          '<span class="quick-view">Take a closer look&nbsp; ↗</span>' +
        '</div><div class="product-meta"><div><p class="product-category">' + safe(product.category) + '</p><h3 class="product-name">' + safe(product.name) + '</h3></div><p class="product-price">EGP ' + product.price.toLocaleString('en-EG') + '</p></div>' +
        '<p class="product-fit"><strong>' + safe(sizeStatus(product)) + '</strong></p></article>';
    }).join('');
    document.getElementById('resultCount').textContent = products.length + (products.length === 1 ? ' piece' : ' pieces');
    document.getElementById('emptyState').hidden = products.length > 0;
  }
  function openProduct(id) {
    const product = DEMO_PRODUCTS.find(function (item) { return item.id === id; });
    if (!product) return;
    state.selectedId = id;
    document.getElementById('dialogImage').src = product.image;
    document.getElementById('dialogImage').alt = product.imageAlt;
    document.getElementById('dialogCategory').textContent = product.category;
    document.getElementById('dialogTitle').textContent = product.name;
    document.getElementById('dialogPrice').textContent = 'EGP ' + product.price.toLocaleString('en-EG');
    document.getElementById('dialogDescription').textContent = product.description;
    const stock = document.getElementById('dialogStock');
    stock.textContent = sizeStatus(product);
    stock.classList.toggle('is-out', isOut(product));
    const dialog = document.getElementById('productDialog');
    dialog.classList.add('is-open'); dialog.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    document.querySelector('.dialog-close').focus();
  }
  function closeProduct() {
    const dialog = document.getElementById('productDialog');
    dialog.classList.remove('is-open'); dialog.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    if (state.selectedId) document.querySelector('[data-open-product="' + state.selectedId + '"]')?.focus();
  }

  let categoryRequest = 0;
  document.getElementById('categoryTabs').addEventListener('click', async function (event) {
    const button = event.target.closest('[data-category]'); if (!button) return;
    state.category = button.dataset.category;
    document.querySelectorAll('.category-tab').forEach(function (tab) { tab.classList.toggle('is-active', tab === button); });
    if (state.category === 'All') {
      categoryRequest += 1;
      DEMO_PRODUCTS = allProducts;
      grid.removeAttribute('aria-busy');
      render();
      return;
    }
    const requestId = ++categoryRequest;
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = '<p class="empty-state">Loading pieces…</p>';
    try {
      const response = await fetch(window.FITLY_API_BASE + '/api/products?category=' + encodeURIComponent(state.category));
      if (!response.ok) throw new Error('Could not load this category.');
      const categoryProducts = await response.json();
      if (requestId !== categoryRequest) return;
      DEMO_PRODUCTS = categoryProducts;
      render();
    } catch (error) {
      if (requestId !== categoryRequest) return;
      console.error('Could not filter products from the API:', error);
      grid.innerHTML = '<div class="empty-state"><h3>Could not load this category</h3><p>Please try again.</p></div>';
    } finally {
      if (requestId === categoryRequest) grid.removeAttribute('aria-busy');
    }
  });
  document.getElementById('searchInput').addEventListener('input', function (event) { state.query = event.target.value; render(); });
  const sortRoot = document.getElementById('sortSelect');
  const sortTrigger = document.getElementById('sortTrigger');
  const sortMenu = document.getElementById('sortMenu');
  function sortOptions() { return Array.prototype.slice.call(sortMenu.querySelectorAll('[role="option"]')); }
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
    if (sortMenu.hidden) openSort(); else closeSort(false);
  });
  sortMenu.addEventListener('click', function (event) {
    const option = event.target.closest('[data-sort]'); if (!option) return;
    state.sort = option.dataset.sort;
    document.getElementById('sortCurrent').textContent = option.textContent;
    sortOptions().forEach(function (item) { item.setAttribute('aria-selected', String(item === option)); });
    closeSort(true);
    render();
  });
  sortRoot.addEventListener('keydown', function (event) {
    const options = sortOptions();
    const currentIndex = options.indexOf(document.activeElement);
    if (event.key === 'Escape' && !sortMenu.hidden) { event.preventDefault(); closeSort(true); return; }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && sortMenu.hidden) {
      event.preventDefault(); openSort(); return;
    }
    if (currentIndex < 0) return;
    let nextIndex = currentIndex;
    if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % options.length;
    else if (event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + options.length) % options.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = options.length - 1;
    else return;
    event.preventDefault(); options[nextIndex].focus();
  });
  sortRoot.addEventListener('focusout', function (event) { if (!sortRoot.contains(event.relatedTarget)) closeSort(false); });
  document.addEventListener('click', function (event) { if (!sortRoot.contains(event.target)) closeSort(false); });
  grid.addEventListener('click', function (event) {
    const open = event.target.closest('[data-open-product]');
    if (open) { openProduct(open.dataset.openProduct); return; }
    const heart = event.target.closest('[data-wishlist]'); if (!heart) return;
    if (!user) { window.location.href = '../pages/signin.html'; return; }
    const ids = Store.toggleWishlist(heart.dataset.wishlist);
    const saved = ids.includes(heart.dataset.wishlist);
    heart.classList.toggle('is-saved', saved); heart.textContent = saved ? '♥' : '♡'; heart.setAttribute('aria-pressed', String(saved)); heart.setAttribute('aria-label', saved ? 'Remove from wishlist' : 'Save to wishlist');
  });
  document.querySelectorAll('[data-close-dialog]').forEach(function (button) { button.addEventListener('click', closeProduct); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && document.getElementById('productDialog').classList.contains('is-open')) closeProduct(); });
  render();
})();
