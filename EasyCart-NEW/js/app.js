// EASY CART: one JavaScript file for all five HTML pages.
// HTML uses IDs (#) for content JavaScript fills; CSS uses classes (.) for design.

// 1. Products now come from the database (see loadProducts in api.js).
let PRODUCTS = [];

// Small shortcuts used by every page.
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const page = document.body.id.replace("page-", ""); // From <body id="page-..."> in HTML.
const show = (selector, visible) => $(selector).classList.toggle("hidden", !visible);
const money = value => Number(value).toLocaleString("en-EG") + " EGP";
const productById = id => PRODUCTS.find(p => p.id === Number(id));
const niceCategory = value => value[0].toUpperCase() + value.slice(1);
const clamp = value => Math.min(10, Math.max(1, Math.trunc(Number(value)) || 1));

// 2. Save cart and wishlist in this browser (same keys as the original project).
function readList(key) {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
const getCart = () => readList("easycart-cart").filter(item => productById(item.id)).map(item => ({ id: Number(item.id), quantity: clamp(item.quantity) }));
const getWishlist = () => readList("easycart-wishlist").map(Number);
function saveCart(items) { localStorage.setItem("easycart-cart", JSON.stringify(items)); updateCount(); }
function saveWishlist(ids) { localStorage.setItem("easycart-wishlist", JSON.stringify(ids)); }
const subtotal = items => items.reduce((sum, item) => sum + productById(item.id).price * item.quantity, 0);
const delivery = amount => amount === 0 || amount >= 1000 ? 0 : 50;

// 3. JS fills the HTML #site-header and #site-footer on every page.
function showLayout() {
  const current = page === "product" ? "products" : page;
  const nav = (name, url, text) => `<a ${current === name ? 'class="active"' : ""} href="${url}">${text}</a>`;
  $("#site-header").innerHTML = `
    <div class="promo">Thoughtful finds for everyday living ✳ Free demo delivery from 1,000 EGP</div>
    <header class="site-header"><div class="container header-row">
      <a href="index.html" class="logo">easycart<span>.</span></a>
      <nav aria-label="Main menu">${nav("home", "index.html", "Home")}${nav("products", "products.html", "Shop")}${nav("checkout", "checkout.html", "Checkout")}</nav>
      <a href="cart.html" class="bag">Bag <span id="cart-count">0</span></a>
    </div></header>`;
  $("#site-footer").innerHTML = `
    <footer class="site-footer"><div class="container footer-row">
      <div><a href="index.html" class="logo">easycart<span>.</span></a><p>Good finds for the little moments that make every day better.</p></div>
      <div><strong>Quick links</strong><a href="index.html">Home</a><a href="products.html">Shop</a><a href="cart.html">Your bag</a><a href="checkout.html">Checkout</a></div>
      <div><strong>About this project</strong><p>Web programming class demo.<br>No real orders or payments.</p></div>
    </div><div class="container footer-bottom">© 2026 EasyCart · Class project ♡</div></footer>`;
  document.body.insertAdjacentHTML("beforeend", '<div id="toast" class="toast" role="status" aria-live="polite"></div>');
  updateCount();
}

function updateCount() {
  if ($("#cart-count")) $("#cart-count").textContent = getCart().reduce((n, item) => n + item.quantity, 0);
}

let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2200);
}

// 4. Creates the cards inserted into HTML .product-grid containers.
function productCard(p) {
  const liked = getWishlist().includes(p.id);
  return `<article class="product-card">
    <div class="product-photo"><a href="product.html?id=${p.id}"><img src="images/${p.image}" alt="${p.name}" loading="lazy"></a>
      <span class="product-badge">${p.badge}</span>
      <button class="heart ${liked ? "liked" : ""}" data-action="wish" data-id="${p.id}" aria-label="Toggle ${p.name} wishlist" aria-pressed="${liked}">${liked ? "♥" : "♡"}</button>
    </div>
    <div class="product-meta"><small>${niceCategory(p.category)}</small><strong>${money(p.price)}</strong></div>
    <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
    <div class="product-actions"><a href="product.html?id=${p.id}">View details</a><button data-action="add" data-id="${p.id}">+ Add to bag</button></div>
  </article>`;
}

// HTML: index.html has #featured-products.
function showHome() { $("#featured-products").innerHTML = PRODUCTS.map(productCard).join(""); }

// HTML: products.html has #search, #sort, [data-category] and #shop-products.
function showShop() {
  const params = new URLSearchParams(location.search);
  const allowed = ["all", "electronics", "fashion", "beauty", "home"];
  let category = allowed.includes(params.get("category")) ? params.get("category") : "all";
  $("#search").value = params.get("q") || "";

  function refresh() {
    const query = $("#search").value.toLowerCase().trim();
    const items = PRODUCTS.filter(p => (category === "all" || p.category === category) && (p.name.toLowerCase().includes(query) || p.category.includes(query)));
    if ($("#sort").value === "low") items.sort((a, b) => a.price - b.price);
    if ($("#sort").value === "high") items.sort((a, b) => b.price - a.price);
    if ($("#sort").value === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    $("#shop-products").innerHTML = items.map(productCard).join("");
    $("#results-count").textContent = `Showing ${items.length} of ${PRODUCTS.length} products`;
    show("#no-results", items.length === 0);
    $$(".filter").forEach(b => { b.classList.toggle("selected", b.value === category); b.setAttribute("aria-pressed", b.value === category); });
  }

  $("#search").addEventListener("input", refresh);
  $("#sort").addEventListener("change", refresh);
  $$(".filter").forEach(b => b.addEventListener("click", () => { category = b.value; refresh(); }));
  $("#clear").addEventListener("click", () => { category = "all"; $("#search").value = ""; $("#sort").value = "default"; refresh(); });
  refresh();
}

// HTML: product.html has #product-detail and #related-products.
function showProduct() {
  const p = productById(new URLSearchParams(location.search).get("id") || 1);
  if (!p) {
    $("#product-detail").innerHTML = '<div class="empty"><h1>Product not found</h1><a class="btn" href="products.html">Back to shop</a></div>';
    show("#related-section", false);
    return;
  }
  document.title = p.name + " | EasyCart";
  $("#product-name").textContent = p.name;
  const liked = getWishlist().includes(p.id);
  $("#product-detail").innerHTML = `<section class="detail-grid">
    <img class="detail-photo" src="images/${p.image}" alt="${p.name}">
    <div><span class="kicker">${niceCategory(p.category).toUpperCase()} / ${p.badge.toUpperCase()}</span>
      <h1>${p.name}</h1><h2>${money(p.price)}</h2><p class="muted">${p.description}</p>
      <p>🟢 Available in our demo collection</p>
      <div class="quantity"><label for="quantity">Quantity</label><button id="minus" type="button">−</button><input id="quantity" type="number" min="1" max="10" value="1"><button id="plus" type="button">+</button></div>
      <div class="actions"><button id="detail-add" class="btn">Add to bag ↗</button><button class="heart big ${liked ? "liked" : ""}" data-action="wish" data-id="${p.id}" aria-label="Toggle wishlist" aria-pressed="${liked}">${liked ? "♥" : "♡"}</button></div>
      <p class="muted">✳ Delivery: 50 EGP, free from 1,000 EGP.<br>✳ Demo store — no real charge.</p>
    </div></section><section class="specs"><h2>Good to know</h2><ul>${p.specs.map(s => `<li>${s}</li>`).join("")}</ul></section>`;
  $("#minus").onclick = () => $("#quantity").value = clamp(Number($("#quantity").value) - 1);
  $("#plus").onclick = () => $("#quantity").value = clamp(Number($("#quantity").value) + 1);
  $("#quantity").onchange = () => $("#quantity").value = clamp($("#quantity").value);
  $("#detail-add").onclick = () => addToCart(p.id, clamp($("#quantity").value));
  $("#related-products").innerHTML = PRODUCTS.filter(item => item.id !== p.id).slice(0, 3).map(productCard).join("");
}

// 5. Cart logic: HTML buttons use data-action; CSS styles .cart-item.
function addToCart(id, number = 1) {
  const p = productById(id);
  if (!p) return;
  const items = getCart(), item = items.find(i => i.id === p.id);
  if (item) item.quantity = clamp(item.quantity + number);
  else items.push({ id: p.id, quantity: clamp(number) });
  saveCart(items);
  toast(p.name + " added to your bag ✓");
  if (page === "cart") showCart();
}

function changeCart(id, action) {
  let items = getCart();
  const item = items.find(i => i.id === Number(id));
  if (!item) return;
  if (action === "remove") items = items.filter(i => i !== item);
  if (action === "plus") item.quantity = clamp(item.quantity + 1);
  if (action === "minus") item.quantity = clamp(item.quantity - 1);
  saveCart(items);
  showCart();
}

function orderSummary(items) {
  const cost = subtotal(items), shipping = delivery(cost);
  return `<div class="summary-line"><span>Subtotal</span><strong>${money(cost)}</strong></div>
    <div class="summary-line"><span>Delivery</span><strong>${shipping ? money(shipping) : "Free"}</strong></div>
    <p class="delivery-tip">${cost >= 1000 ? "✓ You unlocked free demo delivery." : `Add ${money(1000 - cost)} more for free demo delivery.`}</p>
    <div class="summary-line total"><span>Total</span><strong>${money(cost + shipping)}</strong></div>`;
}

// HTML: cart.html has #cart-items, #cart-summary and #empty-cart.
function showCart() {
  const items = getCart();
  show("#empty-cart", items.length === 0);
  show("#cart-layout", items.length > 0);
  $("#cart-note").textContent = items.length ? `${items.reduce((n, i) => n + i.quantity, 0)} item(s) in your bag.` : "All your good finds in one place.";
  $("#cart-items").innerHTML = items.map(item => {
    const p = productById(item.id);
    return `<article class="cart-item"><a href="product.html?id=${p.id}"><img src="images/${p.image}" alt="${p.name}"></a>
      <div><small class="muted">${niceCategory(p.category)}</small><h3>${p.name}</h3><p>${money(p.price)} each</p>
        <div class="quantity"><button data-action="minus" data-id="${p.id}">−</button><span>${item.quantity}</span><button data-action="plus" data-id="${p.id}">+</button><button class="remove" data-action="remove" data-id="${p.id}">Remove</button></div>
      </div><strong>${money(p.price * item.quantity)}</strong></article>`;
  }).join("");
  $("#cart-summary").innerHTML = orderSummary(items);
}

// HTML: checkout.html has #checkout-form, #checkout-items and #confirmation.
function showCheckout() {
  const items = getCart();
  $("#checkout-items").innerHTML = items.length ? items.map(item => {
    const p = productById(item.id);
    return `<div class="checkout-item"><img src="images/${p.image}" alt=""><span>${p.name}<small>Qty: ${item.quantity}</small></span><strong>${money(p.price * item.quantity)}</strong></div>`;
  }).join("") : '<p>Your bag is empty. <a href="products.html">Browse products</a></p>';
  $("#checkout-summary").innerHTML = orderSummary(items);
  $("#place-order").disabled = items.length === 0;
}

// Validate in the browser, then let PHP validate again and save the order.
async function finishOrder(event) {
  event.preventDefault();
  const form = $("#checkout-form");
  if (!getCart().length || !validateForm(form)) return;
  $("#place-order").disabled = true;
  const result = await sendOrder({ ...Object.fromEntries(new FormData(form)), items: getCart() });
  if (!result.ok) {
    showErrors(form, result.errors || {});
    toast(result.message || "Please check the highlighted fields.");
    $("#place-order").disabled = false;
    return;
  }
  saveCart([]);
  show("#checkout-layout", false);
  show("#confirmation", true);
  $("#confirmation-text").textContent = `Order ${result.order} saved. Total: ${money(result.total)}. This is a demo: no payment or delivery.`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// 6. One click listener works for add, wishlist, cart +/- and remove buttons.
document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "add") addToCart(id);
  if (["plus", "minus", "remove"].includes(action)) changeCart(id, action);
  if (action === "wish") {
    const ids = getWishlist(), number = Number(id), liked = ids.includes(number);
    saveWishlist(liked ? ids.filter(i => i !== number) : [...ids, number]);
    $$(`[data-action="wish"][data-id="${number}"]`).forEach(b => {
      b.classList.toggle("liked", !liked);
      b.textContent = liked ? "♡" : "♥";
      b.setAttribute("aria-pressed", String(!liked));
    });
    toast(liked ? "Removed from wishlist" : "Saved to wishlist ♡");
  }
});

// 7. Load the data with AJAX, then run the code for the current page.
async function start() {
  showLayout();
  try { PRODUCTS = await loadProducts(); }
  catch { toast("Could not load products. Open the site through Apache (XAMPP)."); return; }
  updateCount();
  if (page === "home") showHome();
  if (page === "products") showShop();
  if (page === "product") showProduct();
  if (page === "cart") showCart();
  if (page === "checkout") {
    showCheckout();
    const form = $("#checkout-form");
    form.addEventListener("submit", finishOrder);
    $("#place-order").addEventListener("click", finishOrder);
    form.addEventListener("input", e => checkField(e.target));
    try { fillCities(form.elements.city, await loadCities()); }
    catch { toast("Could not load the city list."); }
  }
  window.addEventListener("pageshow", updateCount);
  window.addEventListener("storage", () => { updateCount(); if (page === "cart") showCart(); });
}
start();
