
// Wishlist Page
(async function () {
  console.log('Wishlist JS is running');
  // Get wishlist elements
  const wishlistGrid = document.getElementById('wishlistGrid');
  const wishlistEmpty = document.getElementById('wishlistEmpty');
  const wishlistCount = document.getElementById('wishlistCount');
  const wishlistSort = document.getElementById('wishlistSort');
  const moveAllButton = document.getElementById('moveAllToCart');
  const statusMessage = document.getElementById('wishlistMessage');
  const userId = Store.getSessionId();
  const apiBase = window.FITLY_API_BASE || 'http://localhost:5000';
  let wishlistEntries = [];

  if (!userId) {
    wishlistCount.textContent = '(0)';
    wishlistEmpty.hidden = false;
    wishlistGrid.hidden = true;
    moveAllButton.disabled = true;
    return;
  }

  // Show a centered loading indicator while product details are fetched.
  wishlistEmpty.hidden = true;
  wishlistGrid.hidden = false;
  wishlistGrid.setAttribute('aria-busy', 'true');
  wishlistGrid.innerHTML = '<div class="fitly-loading" role="status" aria-live="polite">' + window.FitlyLoadingContent() + '</div>';

  // Get products from the shared catalog
  let products;
  try {
    const results = await Promise.all([
      window.loadFitlyCatalog(),
      fetch(apiBase + '/api/users/' + encodeURIComponent(userId) + '/wishlist').then(async function (response) {
        const body = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(body.error || 'Your wishlist could not be loaded.');
        return body;
      })
    ]);
    products = results[0];
    wishlistEntries = Array.isArray(results[1]) ? results[1] : [];
  } catch (error) {
    console.error('Could not load wishlist products:', error);
    wishlistGrid.removeAttribute('aria-busy');
    wishlistGrid.textContent = error.message || 'Products could not be loaded. Please check the product API and try again.';
    return;
  }

  // Show action message
  function showMessage(message) {
    statusMessage.textContent = message;
    statusMessage.hidden = false;
  }

  // Get saved products from the current user's wishlist
  function getSavedProducts() {
    return wishlistEntries.map(function (entry) {
      return products.find(function (product) {
        return product.id === entry.productId;
      });
    }).filter(Boolean);
  }

  async function updateWishlist(productId, saved, size) {
    const response = await fetch(apiBase + '/api/users/' + encodeURIComponent(userId) + '/wishlist', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: productId, saved: saved, size: size || '' })
    });
    const body = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(body.error || 'Your wishlist could not be updated.');
    wishlistEntries = Array.isArray(body) ? body : wishlistEntries;
  }

  // Add a product to cart
  function addProductToCart(productId, size) {
    const cart = Store.getCart();

    const existingItem = cart.find(function (item) {
      return item.productId === productId &&
             item.size === size;
    });

    if (existingItem) {
      existingItem.qty = (existingItem.qty || 1) + 1;
    } else {
      cart.push({
        productId: productId,
        size: size,
        qty: 1
      });
    }

    Store.saveCart(cart);
  }

  // Remove a product from wishlist
  async function removeProduct(productId) { await updateWishlist(productId, false, ''); }

  // Sort products
  function sortProducts(savedProducts) {
    const sortValue = wishlistSort.value;

    if (sortValue === 'recent') {
      return savedProducts.reverse();
    }

    if (sortValue === 'name') {
      return savedProducts.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });
    }

    if (sortValue === 'price-low') {
      return savedProducts.sort(function (a, b) {
        return a.price - b.price;
      });
    }

    if (sortValue === 'price-high') {
      return savedProducts.sort(function (a, b) {
        return b.price - a.price;
      });
    }

    return savedProducts;
  }

  // Render wishlist products
  function renderWishlist() {

    wishlistGrid.removeAttribute('aria-busy');
    const savedProducts = getSavedProducts();

    // Update wishlist count
    wishlistCount.textContent = '(' + savedProducts.length + ')';

    // Show empty wishlist message
    wishlistEmpty.hidden = savedProducts.length > 0;
    wishlistGrid.hidden = savedProducts.length === 0;

    // Disable Move All button if wishlist is empty
    moveAllButton.disabled = savedProducts.length === 0;

    // Apply selected sorting
    const sortedProducts = sortProducts(savedProducts);

    // Render product cards
    wishlistGrid.innerHTML = sortedProducts.map(function (product) {

      const sizes = product.sizes || [];
      const entry = wishlistEntries.find(function (item) { return item.productId === product.id; });
      let selectedSize = entry ? entry.size : '';

      // Automatically select One size products
      if (sizes.includes('One size') && !selectedSize) {
        selectedSize = 'One size';
      }

      const hasSize = Boolean(
        selectedSize && sizes.includes(selectedSize) && window.FitlyInventory.getStock(product, selectedSize) !== 0
      );

      return `
        <article class="wishlist-card" data-product-id="${product.id}">
          <!-- Remove Heart -->
          <button
            type="button"
            class="wishlist-remove-heart"
            data-action="remove"
            aria-label="Remove ${product.name} from wishlist"
            title="Remove from wishlist"
          >
            ♥
          </button>

          <!-- Product Image -->
          <a class="wishlist-details-link" href="../pages/details.html?id=${encodeURIComponent(product.id)}&from=wishlist&theme=${encodeURIComponent(document.documentElement.dataset.theme || 'light')}" aria-label="View details for ${product.name}">
            <img
              src="${product.image}"
              alt="${product.imageAlt || product.name}"
              class="wishlist-image"
            >
          </a>
          <!-- Product Information -->
          <div class="wishlist-card-info">
            <h3><a class="wishlist-details-link" href="../pages/details.html?id=${encodeURIComponent(product.id)}&from=wishlist&theme=${encodeURIComponent(document.documentElement.dataset.theme || 'light')}">${product.name}</a></h3>
            <p class="wishlist-price">
              EGP ${Number(product.price).toLocaleString('en-EG')}
            </p>
            <label class="wishlist-size-label">
              Select Size
            </label>
            <select
              class="wishlist-size-select"
              data-product-id="${product.id}"
              aria-label="Select size for ${product.name}"
            >
              <option value="">Select size</option>
              ${sizes.map(function (size) {
                const stock = window.FitlyInventory.getStock(product, size);
                const out = stock === 0;
                const stockLabel = out ? ' — Out of stock' : (stock !== null && stock <= 3 ? ' — Only ' + stock + ' left' : '');
                return `
                  <option
                    value="${size}"
                    ${size === selectedSize && !out ? 'selected' : ''}
                    ${out ? 'disabled' : ''}
                  >
                    ${size}${stockLabel}
                  </option>
                `;
              }).join('')}
            </select>
            <!-- Action Buttons -->
            <div class="wishlist-card-actions">
              <button
                type="button"
                class="wishlist-add-cart"
                data-action="add-cart"
                ${hasSize ? '' : 'disabled'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 3h2l2.4 12.5a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6"/>
                  <circle cx="10" cy="21" r="1"/>
                  <circle cx="18" cy="21" r="1"/>
                </svg>
                Move to Cart
              </button>

              <button
                type="button"
                class="wishlist-remove"
                data-action="remove"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 6h18"/>
                  <path d="M8 6V4h8v2"/>
                  <path d="m19 6-1 14H6L5 6"/>
                  <path d="M10 11v5M14 11v5"/>
                </svg>
                Remove
              </button>

            </div>

          </div>

        </article>
      `;

    }).join('');

    console.log('Saved products rendered:', savedProducts.length);
  }

  // Save selected size when dropdown changes
  wishlistGrid.addEventListener('change', function (event) {

    if (!event.target.classList.contains('wishlist-size-select')) {
      return;
    }

    const productId = event.target.dataset.productId;
    const selectedSize = event.target.value;
    const product = products.find(function (item) { return item.id === productId; });
    if (selectedSize && window.FitlyInventory.getStock(product, selectedSize) === 0) {
      event.target.value = '';
      showMessage('That size is out of stock.');
      return;
    }
    // Enable or disable Move to Cart button
    const card = event.target.closest('.wishlist-card');
    const addButton = card.querySelector('.wishlist-add-cart');
    addButton.disabled = !selectedSize;
    updateWishlist(productId, true, selectedSize).then(function () {
      showMessage(selectedSize ? 'Size updated successfully.' : 'Size cleared.');
    }).catch(function (error) { showMessage(error.message); });

    console.log('Wishlist size updated:', productId, selectedSize);
  });

  // Handle Remove and Move to Cart buttons
  wishlistGrid.addEventListener('click', async function (event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const card = button.closest('.wishlist-card');
    const productId = card.dataset.productId;
    const action = button.dataset.action;

    // Remove product
    if (action === 'remove') {
      try {
        await removeProduct(productId);
        showMessage('Product removed from your wishlist.');
        renderWishlist();
      } catch (error) { showMessage(error.message); }
      return;
    }

    // Move one product to cart
    if (action === 'add-cart') {
      const product = products.find(function (item) { return item.id === productId; });
      const savedEntry = wishlistEntries.find(function (item) { return item.productId === productId; });
      const size = savedEntry && savedEntry.size ? savedEntry.size :
        (product.sizes && product.sizes.length === 1 && product.sizes[0] === 'One size' ? 'One size' : '');
      if (!size) {
        showMessage('Please select a size first.');
        return;
      }

      if (window.FitlyInventory.getStock(product, size) === 0) {
        showMessage('That size is out of stock.');
        return;
      }
      addProductToCart(productId, size);
      try {
        await removeProduct(productId);
        showMessage('Product moved to your cart successfully.');
        renderWishlist();
      } catch (error) { showMessage(error.message); }
    }

  });

  // Move All to Cart
  moveAllButton.addEventListener('click', async function () {
    const savedProducts = getSavedProducts();
    let movedCount = 0;
    let skippedCount = 0;
    for (const product of savedProducts) {
      const sizes = product.sizes || [];
      const savedEntry = wishlistEntries.find(function (item) { return item.productId === product.id; });
      let size = savedEntry && savedEntry.size ? savedEntry.size : '';

      // Handle One size products
      if (sizes.includes('One size') && !size) {
        size = 'One size';
      }

      // Skip products without an available selected size.
      if (!size || !sizes.includes(size) || window.FitlyInventory.getStock(product, size) === 0) {
        skippedCount++;
        continue;
      }

      addProductToCart(product.id, size);
      await removeProduct(product.id);
      movedCount++;

    }

    renderWishlist();
    if (movedCount > 0 && skippedCount > 0) {
      showMessage(
        movedCount + ' product(s) moved to cart. ' +
        skippedCount + ' product(s) need an available size or are out of stock.'
      );
    } else if (movedCount > 0) {
      showMessage('All selected products moved to your cart.');
    } else if (skippedCount > 0) {
      showMessage('Select an available size for saved products; sold-out sizes cannot be moved to the cart.');
    } else {
      showMessage('Your wishlist is empty.');
    }

  });

  // Sort products when dropdown changes
  wishlistSort.addEventListener('change', function () {
    renderWishlist();
  });

  // Match Explore's accessible custom sort menu while keeping the select as
  // the single source of truth for the existing wishlist sorting logic.
  const sortRoot = document.getElementById('wishlistSortControl');
  const sortTrigger = document.getElementById('wishlistSortTrigger');
  const sortMenu = document.getElementById('wishlistSortMenu');
  const sortCurrent = document.getElementById('wishlistSortCurrent');
  function sortOptions() {
    return Array.prototype.slice.call(sortMenu.querySelectorAll('[role="option"]'));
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
    if (sortMenu.hidden) openSort(); else closeSort(false);
  });
  sortMenu.addEventListener('click', function (event) {
    const option = event.target.closest('[data-sort]');
    if (!option) return;
    wishlistSort.value = option.dataset.sort;
    sortCurrent.textContent = option.textContent;
    sortOptions().forEach(function (item) {
      item.setAttribute('aria-selected', String(item === option));
    });
    closeSort(true);
    wishlistSort.dispatchEvent(new Event('change', { bubbles: true }));
  });
  sortRoot.addEventListener('keydown', function (event) {
    const options = sortOptions();
    const currentIndex = options.indexOf(document.activeElement);
    if (event.key === 'Escape' && !sortMenu.hidden) {
      event.preventDefault(); closeSort(true); return;
    }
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
  sortRoot.addEventListener('focusout', function (event) {
    if (!sortRoot.contains(event.relatedTarget)) closeSort(false);
  });
  document.addEventListener('click', function (event) {
    if (!sortRoot.contains(event.target)) closeSort(false);
  });

  // Initial render
  renderWishlist();

})();
