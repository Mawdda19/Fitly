// Shared product loader. Fetch only when a page needs product details.
(function () {
  const apiBase = window.FITLY_API_BASE || "http://localhost:5000";
  window.FITLY_API_BASE = apiBase;
  window.FitlyInventory = {
    lowStockThreshold: 3,
    getStock: function (product, size) {
      const sizes = Array.isArray(product && product.sizes) ? product.sizes : [];
      if (!size || !sizes.includes(size)) return 0;
      const stock = product.stockBySize && product.stockBySize[size];
      if (stock === undefined || stock === null || stock === '') return null;
      const quantity = Number(stock);
      return Number.isInteger(quantity) && quantity >= 0 ? quantity : null;
    },
    getAvailableSizes: function (product) {
      const sizes = Array.isArray(product && product.sizes) ? product.sizes : [];
      return sizes.filter(function (size) { return this.getStock(product, size) !== 0; }, this);
    },
    getStatus: function (product, preferredSize) {
      const sizes = Array.isArray(product && product.sizes) ? product.sizes : [];
      const available = this.getAvailableSizes(product);
      const isOneSizeOnly = sizes.length === 1 && sizes[0] === 'One size';
      if (isOneSizeOnly) {
        const stock = this.getStock(product, 'One size');
        if (stock === 0) return { out: true, lowStock: false, status: 'Out of stock' };
        if (stock !== null && stock <= this.lowStockThreshold) {
          return { out: false, lowStock: true, status: 'Only ' + stock + ' left' };
        }
        return { out: false, lowStock: false, status: 'One size' };
      }
      const preferredStock = preferredSize ? this.getStock(product, preferredSize) : null;
      const out = sizes.length === 0 || available.length === 0 || Boolean(preferredSize && preferredStock === 0);
      if (out) {
        const status = preferredSize && preferredStock === 0 && available.length > 0
          ? 'Out of stock in ' + preferredSize
          : 'Out of stock';
        return { out: true, lowStock: false, status: status };
      }
      let lowSize = preferredStock !== null && preferredStock > 0 && preferredStock <= this.lowStockThreshold
        ? preferredSize
        : available.find(function (size) {
            const quantity = this.getStock(product, size);
            return quantity !== null && quantity > 0 && quantity <= this.lowStockThreshold;
          }, this);
      if (lowSize) {
        return { out: false, lowStock: true, status: 'Only ' + this.getStock(product, lowSize) + ' left in size ' + lowSize };
      }
      if (sizes.includes('One size')) return { out: false, lowStock: false, status: 'One size' };
      if (preferredSize && available.includes(preferredSize)) {
        return { out: false, lowStock: false, status: 'Your size ' + preferredSize + ' is available' };
      }
      return { out: false, lowStock: false, status: available.length + ' sizes available' };
    }
  };
  let catalogRequest;

  window.loadFitlyCatalog = function () {
    if (!catalogRequest) {
      catalogRequest = fetch(apiBase + "/api/products")
        .then(function (response) {
          if (!response.ok) throw new Error("Could not load products (HTTP " + response.status + ").");
          return response.json();
        })
        .then(function (products) {
          if (!Array.isArray(products)) throw new Error("The products API returned an invalid response.");
          window.FitlyCatalog = products;
          return products;
        });
    }
    return catalogRequest;
  };
})();
