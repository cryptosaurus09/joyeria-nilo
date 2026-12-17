const products = [
  {
    id: 1,
    name: "Anillo Solitario Lumière",
    category: "anillos",
    material: "Oro amarillo 18k · Diamante 0.75ct",
    price: 1250,
    sizes: ["5", "6", "7", "8"],
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    name: "Collar Lágrima de Esmeralda",
    category: "collares",
    material: "Oro blanco 18k · Esmeralda natural",
    price: 980,
    sizes: ["40 cm", "45 cm", "50 cm"],
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Aretes Perla Celestial",
    category: "aretes",
    material: "Oro rosa 18k · Perlas de agua dulce",
    price: 420,
    sizes: ["Única"],
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    name: "Pulsera Cadena Imperial",
    category: "pulseras",
    material: "Oro amarillo 18k · Tejido italiano",
    price: 760,
    sizes: ["16 cm", "18 cm", "20 cm"],
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 5,
    name: "Anillo Alianza Aura",
    category: "anillos",
    material: "Platino 950 · Pavé de diamantes",
    price: 1490,
    sizes: ["5", "6", "7", "8", "9"],
    image: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 6,
    name: "Collar Cadena Solaris",
    category: "collares",
    material: "Oro amarillo 18k · Acabado espejo",
    price: 640,
    sizes: ["40 cm", "45 cm", "50 cm"],
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=600&q=80",
  },
];

// Cargar el carrito guardado en el navegador (o empezar vacío)
let cart = JSON.parse(localStorage.getItem("aurelia_cart")) || [];
let currentCategory = "todos";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

function saveCart() {
  localStorage.setItem("aurelia_cart", JSON.stringify(cart));
}

function renderProducts() {
  const query = searchInput.value.toLowerCase();
  const filtered = products.filter((item) => {
    const matchesCategory = currentCategory === "todos" || item.category === currentCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.material.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #666;">No se encontraron joyas con ese filtro.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="product-card">
        <img src="${item.image}" alt="${item.name}" />
        <div class="product-info">
          <span class="product-category">${item.category}</span>
          <h3>${item.name}</h3>
          <p class="product-material">${item.material}</p>
          <div class="size-selector">
            <label for="size-${item.id}">Talla/Medida:</label>
            <select id="size-${item.id}" class="size-select">
              ${item.sizes.map((s) => `<option value="${s}">${s}</option>`).join("")}
            </select>
          </div>
          <div class="product-bottom">
            <span class="product-price">$${item.price.toFixed(2)}</span>
            <button class="add-btn" onclick="addToCart(${item.id})">Añadir</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function addToCart(id, quantity = 1) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const sizeEl = document.getElementById(`size-${id}`);
  const selectedSize = sizeEl ? sizeEl.value : "Única";
  const cartKey = `${id}-${selectedSize}`;

  const existing = cart.find((item) => item.cartKey === cartKey);

  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({ ...product, size: selectedSize, cartKey, qty: quantity });
  }

  saveCart();
  updateCart();
  showNotification(`${product.name} (${selectedSize}) añadido al carrito`);
  openCart();
}

function changeQty(cartKey, delta) {
  const item = cart.find((i) => i.cartKey === cartKey);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(cartKey);
    return;
  }

  saveCart();
  updateCart();
}

function removeFromCart(cartKey) {
  cart = cart.filter((item) => item.cartKey !== cartKey);
  saveCart();
  updateCart();
}

function updateCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalItems;
  cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

  if (cart.length === 0) {
    cartItems.innerHTML = `<p style="color: #666; text-align: center;">Tu carrito está vacío.</p>`;
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span class="cart-item-meta">Talla/Medida: ${item.size}</span>
          <small>$${item.price.toFixed(2)} c/u</small>
        </div>
        <div class="cart-item-actions">
          <button class="qty-btn" onclick="changeQty('${item.cartKey}', -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.cartKey}', 1)">+</button>
          <button class="qty-btn remove-btn" onclick="removeFromCart('${item.cartKey}')" title="Eliminar">&times;</button>
        </div>
      </div>
    `
    )
    .join("");
}

function showNotification(message) {
  const toast = document.createElement("div");
  toast.className = "toast-notification";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

// Eventos
document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) return;
  alert("¡Gracias por tu pedido en Nilo! Un asesor VIP se pondrá en contacto contigo.");
  cart = [];
  saveCart();
  updateCart();
  closeCart();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);

document.getElementById("appointmentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("clientName").value;
  const date = document.getElementById("appointmentDate").value;
  document.getElementById("appointmentMessage").textContent =
    `Gracias, ${name}. Tu cita privada ha sido registrada para el ${date}.`;
  e.target.reset();
});

// Inicializar
renderProducts();
updateCart();