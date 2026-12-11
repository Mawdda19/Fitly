
// Wishlist Page
(function () {
  console.log('Wishlist JS is running');
  // Get wishlist elements
  const wishlistGrid = document.getElementById('wishlistGrid');
  const wishlistEmpty = document.getElementById('wishlistEmpty');
  const wishlistCount = document.getElementById('wishlistCount');
  const wishlistSort = document.getElementById('wishlistSort');
  const moveAllButton = document.getElementById('moveAllToCart');
  const statusMessage = document.getElementById('wishlistMessage');

  // Get products from the shared catalog
  const products = window.FitlyCatalog || [];

  // Show action message
  function showMessage(message) {
    statusMessage.textContent = message;
    statusMessage.hidden = false;
  }

  // Get saved products from the current user's wishlist
  function getSavedProducts() {
    const savedIds = Store.getWishlist();

    return savedIds.map(function (id) {
      return products.find(function (product) {
        return product.id === id;
      });
    }).filter(Boolean);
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
  function removeProduct(productId) {
    const savedIds = Store.getWishlist();

    if (savedIds.includes(productId)) {
      Store.toggleWishlist(productId);
    }

    Store.removeWishlistSize(productId);
  }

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
      let selectedSize = Store.getWishlistSize(product.id);

      // Automatically select One size products
      if (sizes.includes('One size') && !selectedSize) {
        selectedSize = 'One size';
        Store.saveWishlistSize(product.id, selectedSize);
      }

      const hasSize = Boolean(
        selectedSize && sizes.includes(selectedSize)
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
          <img
            src="${product.image}"
            alt="${product.imageAlt || product.name}"
            class="wishlist-image"
          >
          <!-- Product Information -->
          <div class="wishlist-card-info">
            <h3>${product.name}</h3>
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
                return `
                  <option
                    value="${size}"
                    ${size === selectedSize ? 'selected' : ''}
                  >
                    ${size}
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
    if (selectedSize) {
      Store.saveWishlistSize(productId, selectedSize);
    } else {
      Store.removeWishlistSize(productId);
    }

    // Enable or disable Move to Cart button
    const card = event.target.closest('.wishlist-card');
    const addButton = card.querySelector('.wishlist-add-cart');
    addButton.disabled = !selectedSize;
    showMessage(
      selectedSize
        ? 'Size updated successfully.'
        : 'Please select a size.'
    );

    console.log('Wishlist size updated:', productId, selectedSize);
  });

  // Handle Remove and Move to Cart buttons
  wishlistGrid.addEventListener('click', function (event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const card = button.closest('.wishlist-card');
    const productId = card.dataset.productId;
    const action = button.dataset.action;

    // Remove product
    if (action === 'remove') {
      removeProduct(productId);
      showMessage('Product removed from your wishlist.');
      renderWishlist();
      return;
    }

    // Move one product to cart
    if (action === 'add-cart') {
      const size = Store.getWishlistSize(productId);
      if (!size) {
        showMessage('Please select a size first.');
        return;
      }

      addProductToCart(productId, size);
      removeProduct(productId);
      showMessage('Product moved to your cart successfully.');
      renderWishlist();
    }

  });

  // Move All to Cart
  moveAllButton.addEventListener('click', function () {
    const savedProducts = getSavedProducts();
    let movedCount = 0;
    let skippedCount = 0;
    savedProducts.forEach(function (product) {
      const sizes = product.sizes || [];
      let size = Store.getWishlistSize(product.id);

      // Handle One size products
      if (sizes.includes('One size') && !size) {
        size = 'One size';
        Store.saveWishlistSize(product.id, size);
      }

      // Skip products without a selected size
      if (!size || !sizes.includes(size)) {
        skippedCount++;
        return;
      }

      addProductToCart(product.id, size);
      removeProduct(product.id);
      movedCount++;

    });

    renderWishlist();
    if (movedCount > 0 && skippedCount > 0) {
      showMessage(
        movedCount + ' product(s) moved to cart. ' +
        skippedCount + ' product(s) still need a size.'
      );
    } else if (movedCount > 0) {
      showMessage('All selected products moved to your cart.');
    } else if (skippedCount > 0) {
      showMessage('Please select a size for your saved products first.');
    } else {
      showMessage('Your wishlist is empty.');
    }

  });

  // Sort products when dropdown changes
  wishlistSort.addEventListener('change', function () {
    renderWishlist();
  });

  // Initial render
  renderWishlist();

})();
