const FEATURED_COFFEES_URL = "/kit/catalogo.json";
const PRODUCT_IMAGE_FALLBACK = "/assets/icons/coffee-brand.svg";

function createFeaturedCoffeeCard(product) {
  const card = document.createElement("article");
  card.className = "card coffee-card";
  card.dataset.productId = String(product.id);

  const imageFrame = document.createElement("div");
  imageFrame.className = "image-placeholder";

  const image = document.createElement("img");
  image.className = "product-image";
  image.src = product.imagen;
  image.alt = product.nombre;
  image.addEventListener("error", () => {
    if (image.src.endsWith(PRODUCT_IMAGE_FALLBACK)) return;
    image.src = PRODUCT_IMAGE_FALLBACK;
  });
  imageFrame.appendChild(image);

  const content = document.createElement("div");
  content.className = "card-content";

  const origin = document.createElement("p");
  origin.className = "finca product-origin";
  origin.textContent = product.origen;

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.nombre;

  const notesLabel = document.createElement("p");
  notesLabel.className = "coffee-notes-label";
  notesLabel.textContent = "Notas de cata";

  const notes = document.createElement("p");
  notes.className = "description product-description";
  notes.textContent = product.descripcion;

  const tags = document.createElement("div");
  tags.className = "coffee-tags";
  [product.tueste, product.variantes[0]?.gramaje].filter(Boolean).forEach((value) => {
    const tag = document.createElement("span");
    tag.className = "coffee-tag";
    tag.textContent = value;
    tags.appendChild(tag);
  });

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const price = document.createElement("p");
  price.className = "price product-price";
  price.textContent = window.SITE_CONFIG.formatCurrency(product.precioCOP);

  const addButton = document.createElement("button");
  addButton.className = "btn-cart add-to-cart-btn";
  addButton.type = "button";
  addButton.dataset.productId = String(product.id);
  addButton.setAttribute("aria-label", `Agregar ${product.nombre} al carrito`);
  addButton.innerHTML = '<i class="bi bi-plus-lg" aria-hidden="true"></i>';

  footer.append(price, addButton);
  content.append(origin, name, notesLabel, notes, tags, footer);
  card.append(imageFrame, content);
  return card;
}

function showFeaturedState(container, message, retry = false) {
  const state = document.createElement("div");
  state.className = "home-state";
  state.setAttribute("role", retry ? "alert" : "status");

  const text = document.createElement("p");
  text.textContent = message;
  state.appendChild(text);

  if (retry) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Intentar de nuevo";
    button.addEventListener("click", loadFeaturedCoffees);
    state.appendChild(button);
  }

  container.replaceChildren(state);
}

async function loadFeaturedCoffees() {
  const container = document.getElementById("featured-coffees");
  if (!container) return;

  container.setAttribute("aria-busy", "true");

  try {
    const response = await fetch(FEATURED_COFFEES_URL, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error(`No se pudo cargar la selección de café (HTTP ${response.status}).`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error("El catálogo destacado debe ser una lista de productos.");
    }

    const featured = products.filter((product) =>
      product &&
      product.id !== undefined &&
      typeof product.nombre === "string" &&
      typeof product.descripcion === "string" &&
      Number.isFinite(Number(product.precioCOP)) &&
      typeof product.origen === "string" &&
      typeof product.imagen === "string" &&
      Array.isArray(product.variantes)
    ).slice(0, 3);

    if (featured.length === 0) {
      showFeaturedState(container, "No hay cafés destacados disponibles por el momento.");
      return;
    }

    container.replaceChildren(...featured.map(createFeaturedCoffeeCard));
  } catch (error) {
    console.error("[home] Error al cargar los cafés destacados:", error);
    showFeaturedState(container, "No pudimos cargar los cafés destacados. Revisa tu conexión e inténtalo de nuevo.", true);
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}

document.addEventListener("DOMContentLoaded", loadFeaturedCoffees);
