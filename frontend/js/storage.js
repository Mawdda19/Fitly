
// The ONLY file that touches localStorage. Every page uses these functions.
// When the backend comes in Phase 2, we replace the insides with API calls and the pages stay the same.
const Store = (function () {
  const KEYS = {
    users: 'fitly_users',
    session: 'fitly_session',
    wishlist: 'fitly_wishlist',
    wishlistSizes: 'fitly_wishlist_sizes',
    cart: 'fitly_cart',
    orders: 'fitly_orders'
  };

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

    // ----- cart -----
    getCart() {
      const id = this.getSessionId();
      if (id === null) return [];

      return (read(KEYS.cart, {})[id]) || [];
    },

    saveCart(items) {
      const id = this.getSessionId();
      if (id === null) return;

      const all = read(KEYS.cart, {});
      all[id] = items;

      write(KEYS.cart, all);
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
