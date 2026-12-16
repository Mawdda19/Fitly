// The ONLY file that touches localStorage. Every page uses these functions.
// When the backend comes in Phase 2, we replace the insides with API calls and the pages stay the same.
const Store = (function () {
  const KEYS = {
    users: 'fitly_users',
    session: 'fitly_session',
    wishlist: 'fitly_wishlist',
    wishlistSizes: 'fitly_wishlist_sizes',
    orders: 'fitly_orders',
    cartSync: 'fitly_cart_sync'
  };

  // ----- cart (lives in the backend; this is only an in-memory copy of it) -----
  // Items look like { productId, size, qty }. Always call Store.loadCart() first,
  // then Store.getCart() returns the loaded copy.
  let cartCache = [];

  function cartApiBase() {
    return window.FITLY_API_BASE || "http://localhost:5000";
  }

  function setCartFromResponse(data, syncOtherTabs) {
    cartCache = (data.items || []).map(function (line) {
      return { productId: line.productId, size: line.size, qty: line.quantity };
    });
    window.dispatchEvent(new CustomEvent('fitly:cart'));
    if (syncOtherTabs) {
      try {
        localStorage.setItem(KEYS.cartSync, JSON.stringify({
          userId: read(KEYS.session, null),
          changedAt: Date.now() + Math.random()
        }));
      } catch (error) {
        // This tab still updates if cross-tab storage sync is unavailable.
      }
    }
    return cartCache;
  }

  window.addEventListener('storage', function (event) {
    if (event.key !== KEYS.cartSync || !event.newValue) return;
    let change;
    try {
      change = JSON.parse(event.newValue);
    } catch (error) {
      return;
    }
    if (String(change.userId) !== String(read(KEYS.session, null))) return;
    Store.loadCart().catch(function () {});
  });
  async function cartRequest(method, path, body) {
    let response;
    try {
      response = await fetch(cartApiBase() + path, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "x-user-id": read(KEYS.session, null)
        },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) {
      throw new Error("Could not reach the server. Please try again.");
    }

    const data = await response.json().catch(function () { return {}; });

    if (!response.ok) {
      throw new Error(data.error || "Cart request failed.");
    }

    return data;
  }

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  return {
    KEYS,
    read,
    write,

    // ----- users / session -----
    getUsers() {
      return read(KEYS.users, []);
    },

    saveUsers(users) {
      write(KEYS.users, users);
    },

    getSessionId() {
      return read(KEYS.session, null);
    },

    setSessionId(id) {
      write(KEYS.session, id);
    },

    isLoggedIn() {
      return !!this.getCurrentUser();
    },

    getCurrentUser() {
      const id = this.getSessionId();
      if (id === null) return null;

      return this.getUsers().find(function (u) {
        return u.id === id;
      }) || null;
    },

    logout() {
      write(KEYS.session, null);
    },

    // ----- wishlist (legacy localStorage functions) -----
    getWishlist() {
      const id = this.getSessionId();
      if (id === null) return [];

      return (read(KEYS.wishlist, {})[id]) || [];
    },

    toggleWishlist(productId) {
      const id = this.getSessionId();
      if (id === null) return [];

      const all = read(KEYS.wishlist, {});
      const list = all[id] || [];
      const i = list.indexOf(productId);

      if (i === -1) {
        list.push(productId);
      } else {
        list.splice(i, 1);
      }

      all[id] = list;
      write(KEYS.wishlist, all);

      return list;
    },

    saveWishlistSize(productId, size) {
      const id = this.getSessionId();
      if (id === null) return;

      const all = read(KEYS.wishlistSizes, {});
      const userSizes = all[id] || {};

      userSizes[productId] = size;
      all[id] = userSizes;

      write(KEYS.wishlistSizes, all);
    },

    getWishlistSize(productId) {
      const id = this.getSessionId();
      if (id === null) return null;

      const all = read(KEYS.wishlistSizes, {});

      return (all[id] && all[id][productId]) || null;
    },

    removeWishlistSize(productId) {
      const id = this.getSessionId();
      if (id === null) return;

      const all = read(KEYS.wishlistSizes, {});

      if (all[id]) {
        delete all[id][productId];
        write(KEYS.wishlistSizes, all);
      }
    },

    // ----- wishlist API -----
    async getWishlistFromAPI() {
      const response = await fetch(
        (window.FITLY_API_BASE || "http://localhost:5000") + "/api/wishlist",
        {
          headers: {
            "x-user-id": this.getSessionId()
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load wishlist.");
      }

      return data;
    },

    async addToWishlistAPI(productId, size = null) {
      const response = await fetch(
        (window.FITLY_API_BASE || "http://localhost:5000") + "/api/wishlist",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": this.getSessionId()
          },
          body: JSON.stringify({
            productId: productId,
            size: size
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add product to wishlist.");
      }

      return data;
    },

    async updateWishlistSizeAPI(productId, size) {
      const response = await fetch(
        (window.FITLY_API_BASE || "http://localhost:5000") +
          "/api/wishlist/" + encodeURIComponent(productId),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": this.getSessionId()
          },
          body: JSON.stringify({
            size: size
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update wishlist size.");
      }

      return data;
    },

    async removeFromWishlistAPI(productId) {
      const response = await fetch(
        (window.FITLY_API_BASE || "http://localhost:5000") +
          "/api/wishlist/" + encodeURIComponent(productId),
        {
          method: "DELETE",
          headers: {
            "x-user-id": this.getSessionId()
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not remove product from wishlist.");
      }

      return data;
    },

    // ----- cart API -----
    // The copy loaded by loadCart() / the last cart action (no network call).
    getCart() {
      return cartCache;
    },

    // GET /api/cart
    async loadCart() {
      if (this.getSessionId() === null) {
        cartCache = [];
        return cartCache;
      }
      return setCartFromResponse(await cartRequest("GET", "/api/cart"), false);
    },

    // POST /api/cart  (same product + size: the quantity is added)
    async addToCartAPI(productId, size, quantity = 1) {
      return setCartFromResponse(
        await cartRequest("POST", "/api/cart", {
          productId: productId,
          size: size,
          quantity: quantity
        }),
        true
      );
    },

    // PUT /api/cart/:productId  (sets the quantity of one line)
    async updateCartItemAPI(productId, size, quantity) {
      return setCartFromResponse(
        await cartRequest("PUT", "/api/cart/" + encodeURIComponent(productId), {
          size: size,
          quantity: quantity
        }),
        true
      );
    },

    // DELETE /api/cart/:productId?size=M
    async removeCartItemAPI(productId, size) {
      return setCartFromResponse(
        await cartRequest(
          "DELETE",
          "/api/cart/" + encodeURIComponent(productId) +
            "?size=" + encodeURIComponent(size)
        ),
        true
      );
    },

    // DELETE /api/cart
    async clearCartAPI() {
      return setCartFromResponse(await cartRequest("DELETE", "/api/cart"), true);
    },
    // ----- orders -----
    getOrders() {
      const id = this.getSessionId();
      if (id === null) return [];

      return read(KEYS.orders, []).filter(function (o) {
        return String(o.userId) === String(id);
      });
    },

    addOrder(order) {
      const all = read(KEYS.orders, []);
      all.push(order);

      write(KEYS.orders, all);
    }
  };
})();