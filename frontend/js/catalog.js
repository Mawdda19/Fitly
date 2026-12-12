// Shared product loader. The API is the source of product data for the frontend.
(function () {
  const apiBase = window.FITLY_API_BASE || "http://localhost:5000";
  window.FITLY_API_BASE = apiBase;
  window.FitlyCatalogReady = fetch(apiBase + "/api/products")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load products (HTTP " + response.status + ").");
      return response.json();
    })
    .then(function (products) {
      if (!Array.isArray(products)) throw new Error("The products API returned an invalid response.");
      window.FitlyCatalog = products;
      return products;
    });
})();
