const products = [
  { id: 1, name: "Everyday Linen Shirt", price: 1899, image: "assets/images/products/img.jpg" },
  { id: 2, name: "Relaxed Fit Overshirt", price: 2299, image: "assets/images/products/img1.jpg" },
  { id: 3, name: "Sculpted Mini Bag", price: 1499, image: "assets/images/products/img2.jpg" },
  { id: 4, name: "Classic Cotton Tee", price: 899, image: "assets/images/products/img3.jpg" },
  { id: 5, name: "Soft Knit Co-ord", price: 2799, image: "assets/images/products/img4.jpg" },
  { id: 6, name: "Everyday Sunglasses", price: 1199, image: "assets/images/products/img5.jpg" },
  { id: 7, name: "Tailored Wide-Leg Trouser", price: 2499, image: "assets/images/products/img6.jpg" },
  { id: 8, name: "Minimal Leather Belt", price: 999, image: "assets/images/products/img7.jpg" },
];
const readCart = () => JSON.parse(localStorage.getItem("fashionCart") || "[]");
const saveCart = (cart) =>
  localStorage.setItem("fashionCart", JSON.stringify(cart));

window.changeQty = (id, amount) => {
  const cart = readCart();
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += amount;
  if (item.qty < 1) saveCart(cart.filter((entry) => entry.id !== id));
  else saveCart(cart);
  if (window.updateCartCount) window.updateCartCount();
  renderCart();
};
window.removeCartItem = (id) => {
  saveCart(readCart().filter((item) => item.id !== id));
  if (window.updateCartCount) window.updateCartCount();
  renderCart();
};

function renderCart() {
  const cart = readCart();
  const cartContent = document.getElementById("cart-content");
  const summary = document.getElementById("checkout-summary");
  if (!cartContent && !summary) return;
  const lines = cart.map((item) => ({
    ...item,
    ...(products.find((p) => p.id === item.id) || products[0]),
  }));
  const subtotal = lines.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (cartContent) {
    cartContent.innerHTML = lines.length
      ? `
            <div class="cart-layout">
                <div class="cart-items">${lines.map((item) => `<article class="cart-item"><div class="cart-thumb"><img src="${window.Fashion?.asset ? Fashion.asset(item.image) : item.image}" alt="${item.name}" /></div><div class="cart-info"><span class="eyebrow">FORMA EDIT</span><h3>${item.name}</h3><strong>${Fashion.money(item.price)}</strong></div><div class="qty-control"><button onclick="changeQty(${item.id},-1)" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button onclick="changeQty(${item.id},1)" aria-label="Increase quantity">+</button></div><button class="remove-item" onclick="removeCartItem(${item.id})">Remove</button></article>`).join("")}</div>
                <aside class="order-summary clay-panel"><span class="eyebrow">ORDER SUMMARY</span><div><span>Subtotal</span><strong>${Fashion.money(subtotal)}</strong></div><div><span>Delivery</span><strong>Free</strong></div><hr><div class="summary-total"><span>Total</span><strong>${Fashion.money(subtotal)}</strong></div><a class="button" href="checkout.html">Continue to checkout</a></aside>
            </div>`
      : `<div class="clay-panel empty-state"><span class="eyebrow">YOUR BAG</span><h2>It is beautifully empty.</h2><p class="muted">Add a few favourites and come back here.</p><a class="button" href="products.html">Explore products</a></div>`;
  }
  if (summary) {
    summary.innerHTML = `<span class="eyebrow">YOUR ORDER</span><h2>Summary</h2>${lines.length ? lines.map((item) => `<div class="summary-line"><span>${item.name} × ${item.qty}</span><strong>${Fashion.money(item.price * item.qty)}</strong></div>`).join("") : '<p class="muted">Your bag is empty.</p>'}<hr><div class="summary-total"><span>Total</span><strong>${Fashion.money(subtotal)}</strong></div>`;
  }
}
document.addEventListener("DOMContentLoaded", renderCart);
