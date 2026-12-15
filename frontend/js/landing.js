const API_URL =
  (window.FITLY_API_BASE || "http://localhost:5000") +
  "/api/products?landing=true";

const landingItems = [
  { id: "look-01", tag: "Chic Street" },
  { id: "look-02", tag: "Blazer Edit" },
  { id: "look-03", tag: "Soirée Glam" },
  { id: "look-04", tag: "Effortless Daily" }
];

async function loadLandingProducts() {
  const grid = document.getElementById("landingProducts");

  if (!grid) return;

  try {
    grid.innerHTML =
      typeof window.FitlyLoadingContent === "function"
        ? '<div class="fitly-loading" role="status" aria-live="polite">' +
          window.FitlyLoadingContent() +
          '</div>'
        : "Loading products...";

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to load products");
    }

    const products = await response.json();

    if (!Array.isArray(products)) {
      throw new Error("Invalid products response");
    }

    grid.replaceChildren();

    const landingProducts = landingItems
      .map((item) => {
        const product = products.find(
          (product) => product.productId === item.id
        );

        return product
          ? { product, displayTag: item.tag }
          : null;
      })
      .filter(Boolean);

    if (landingProducts.length === 0) {
      grid.textContent = "No products available.";
      return;
    }

    landingProducts.forEach(({ product, displayTag }) => {
      const card = document.createElement("article");
      card.className = "visual-card";

      const image = document.createElement("img");

      image.src = new URL(
        product.image,
        new URL("pages/", window.location.href)
      ).href;

      image.alt = product.imageAlt || product.name;

      const tag = document.createElement("span");
      tag.className = "visual-tag";
      tag.textContent = displayTag;

      card.append(image, tag);
      grid.appendChild(card);
    });

  } catch (error) {
    console.error("Error loading products:", error);

    grid.innerHTML = `
      <p style="grid-column: 1 / -1; color: var(--text); text-align: center; padding: 30px;">
        Unable to load products.
      </p>
    `;
  }
}

document.addEventListener("DOMContentLoaded", loadLandingProducts);