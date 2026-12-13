// The ONLY file that touches localStorage. Every page uses these functions.
// When the backend comes in Phase 2, we replace the insides with API calls and the pages stay the same.
const Store = (function () {
  const KEYS = {
    users: 'fitly_users',         // [{ id, name, email, password, sizes:{height,weight,bust,waist,hips}, interests:[] }]
    session: 'fitly_session',     // userId or null  (isLoggedIn)
    wishlist: 'fitly_wishlist',
    wishlistSizes: 'fitly_wishlist_sizes',  // { userId: // {productId} }
    cart: 'fitly_cart',           // { userId: [{ productId, size, qty }] }
    orders: 'fitly_orders'        // [{ id, userId, items, subtotal, shipping, discount, total, date, status }]
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  return {
    KEYS,
    read,
    write,

    // ----- users / session -----
    getUsers() { return read(KEYS.users, []); },
    saveUsers(users) { write(KEYS.users, users); },
    getSessionId() { return read(KEYS.session, null); },
    setSessionId(id) { write(KEYS.session, id); },
    isLoggedIn() { return !!this.getCurrentUser(); },
    getCurrentUser() {
      const id = this.getSessionId();
      if (id === null) return null;
      return this.getUsers().find(function (u) { return u.id === id; }) || null;
    },
    logout() { write(KEYS.session, null); },

    // ----- wishlist -----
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
      if (i === -1) list.push(productId); else list.splice(i, 1);
      all[id] = list;
      write(KEYS.wishlist, all);
      return list;
    },
    // Save or update the selected size for a wishlist product
    saveWishlistSize(productId, size) {
      const id = this.getSessionId();
      if (id === null) return;
      const all = read(KEYS.wishlistSizes, {});
      const userSizes = all[id] || {};
      userSizes[productId] = size;
      all[id] = userSizes;
      write(KEYS.wishlistSizes, all);
    }, 
    // Get the saved size for a wishlist product
    getWishlistSize(productId) {
      const id = this.getSessionId();
      if (id === null) return null;
      const all = read(KEYS.wishlistSizes, {});
      return (all[id] && all[id][productId]) || null;
    },
    // Remove the saved size when a product is removed
    removeWishlistSize(productId) {
      const id = this.getSessionId();
      if (id === null) return;
      const all = read(KEYS.wishlistSizes, {});
      if (all[id]) {
        delete all[id][productId];
        write(KEYS.wishlistSizes, all);
      }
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
      return read(KEYS.orders, []).filter(function (o) { return String(o.userId) === String(id); });
    },
    addOrder(order) {
      const all = read(KEYS.orders, []);
      all.push(order);
      write(KEYS.orders, all);
    }
  };
})();
