console.log("Landing JS is working");

const API_URL = "http://localhost:5000/api/products";

async function loadLandingProducts() {
  const grid = document.getElementById("landingProducts");

  if (!grid) return;

  grid.textContent = "Loading products...";

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to load products");
    }

    const products = await response.json();

    grid.replaceChildren();

    if (products.length === 0) {
      grid.textContent = "No products available.";
      return;
    }

    products.slice(0, 4).forEach((product) => {
      const card = document.createElement("article");
      card.className = "visual-card";

      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.name;

      const tag = document.createElement("span");
      tag.className = "visual-tag";
      tag.textContent = product.name;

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