const products = [
  {
    id: 1,
    name: "Everyday Linen Shirt",
    category: "Women",
    price: 1899,
    tag: "BESTSELLER",
    image: "assets/images/products/img.jpg",
  },
  {
    id: 2,
    name: "Relaxed Fit Overshirt",
    category: "Men",
    price: 2299,
    tag: "NEW",
    image: "assets/images/products/img1.jpg",
  },
  {
    id: 3,
    name: "Sculpted Mini Bag",
    category: "Accessories",
    price: 1499,
    tag: "LIMITED",
    image: "assets/images/products/img2.jpg",
  },
  {
    id: 4,
    name: "Classic Cotton Tee",
    category: "Men",
    price: 899,
    tag: "ESSENTIAL",
    image: "assets/images/products/img3.jpg",
  },
  {
    id: 5,
    name: "Soft Knit Co-ord",
    category: "Women",
    price: 2799,
    tag: "NEW",
    image: "assets/images/products/img4.jpg",
  },
  {
    id: 6,
    name: "Everyday Sunglasses",
    category: "Accessories",
    price: 1199,
    tag: "EDITORS PICK",
    image: "assets/images/products/img5.jpg",
  },
  {
    id: 7,
    name: "Tailored Wide-Leg Trouser",
    category: "Women",
    price: 2499,
    tag: "POPULAR",
    image: "assets/images/products/img6.jpg",
  },
  {
    id: 8,
    name: "Minimal Leather Belt",
    category: "Accessories",
    price: 999,
    tag: "ESSENTIAL",
    image: "assets/images/products/img7.jpg",
  },
];
function read(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function save(key, v) {
  localStorage.setItem(key, JSON.stringify(v));
}
function readProductReviews() {
  const reviews = read("fashionProductReviews");
  if (!Array.isArray(reviews)) {
    throw new Error("Saved product reviews must be a list.");
  }
  return reviews;
}
function renderProductReviews(container, productId) {
  const reviews = readProductReviews().filter(
    (review) => review.productId === productId,
  );
  container.replaceChildren();
  if (!reviews.length) {
    const emptyState = document.createElement("p");
    emptyState.className = "product-review-empty";
    emptyState.textContent = "No reviews yet. Be the first to share your thoughts.";
    container.append(emptyState);
    return;
  }

  reviews.forEach((review) => {
    const article = document.createElement("article");
    article.className = "product-review";

    const heading = document.createElement("div");
    heading.className = "product-review-heading";
    const author = document.createElement("strong");
    author.textContent = review.name;
    const date = document.createElement("time");
    date.dateTime = review.createdAt;
    date.textContent = new Date(review.createdAt).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    heading.append(author, date);

    const stars = document.createElement("div");
    stars.className = "product-review-stars";
    stars.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
    stars.setAttribute("aria-label", `Rated ${review.rating} out of 5`);

    const comment = document.createElement("p");
    comment.textContent = review.comment;
    article.append(heading, stars, comment);
    container.append(article);
  });
}
function productVisual(p, extraClass = "") {
  const src = window.Fashion?.asset ? Fashion.asset(p.image) : p.image;
  return `<div class="product-visual${extraClass ? ` ${extraClass}` : ""}"><img class="product-image" src="${src}" alt="${p.name}" /></div>`;
}
function productCard(p) {
  const detailUrl = Fashion.asset(`pages/product-details.html?id=${p.id}`);
  return `<article class="product-card"><a href="${detailUrl}">${productVisual(p)}<div class="product-info"><div class="product-meta"><span class="eyebrow">${p.tag}</span><span class="muted">${p.category}</span></div><h3>${p.name}</h3><strong>${Fashion.money(p.price)}</strong></div></a><div class="product-actions"><button class="btn-clay" onclick="addToCart(${p.id})">Add to bag</button><button class="btn-soft" aria-label="Add to wishlist" onclick="toggleWishlist(${p.id})">♡</button></div></article>`;
}
window.addToCart = function (id) {
  let cart = read("fashionCart"),
    item = cart.find((x) => x.id === id);
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });
  save("fashionCart", cart);
  updateCartCount();
  Fashion.toast("Added to your bag.");
};
window.toggleWishlist = function (id) {
  let w = read("fashionWishlist");
  w = w.includes(id) ? w.filter((x) => x !== id) : [...w, id];
  save("fashionWishlist", w);
  Fashion.toast(
    w.includes(id) ? "Saved to wishlist." : "Removed from wishlist.",
  );
};
document.addEventListener("DOMContentLoaded", () => {
  const featured = document.getElementById("featured-products");
  if (featured)
    featured.innerHTML = products.slice(0, 4).map(productCard).join("");
  const all = document.getElementById("all-products");
  if (all) {
    const search = document.getElementById("product-search"),
      cat = document.getElementById("category-filter"),
      sort = document.getElementById("sort-filter");
    const params = new URLSearchParams(location.search);
    if (params.has("category") && cat) cat.value = params.get("category");
    const render = () => {
      let list = products.filter(
        (p) =>
          (cat.value === "All" || p.category === cat.value) &&
          p.name.toLowerCase().includes(search.value.toLowerCase()),
      );
      if (sort.value === "low") list.sort((a, b) => a.price - b.price);
      if (sort.value === "high") list.sort((a, b) => b.price - a.price);
      all.innerHTML = list.length
        ? list.map(productCard).join("")
        : '<div class="empty-state clay-panel"><h2>No matching pieces found.</h2><p class="muted">Try a different search or category.</p></div>';
    };
    [search, cat, sort].forEach((x) => x.addEventListener("input", render));
    render();
  }
  const detail = document.getElementById("product-detail");
  if (detail) {
    const p =
      products.find(
        (x) => x.id === Number(new URLSearchParams(location.search).get("id")),
      ) || products[0];
    detail.innerHTML = `${productVisual(p, "clay-panel")}<div class="detail-copy"><span class="eyebrow">${p.tag} · ${p.category}</span><div class="text-font">${p.name}</div><strong class="detail-price">${Fashion.money(p.price)}</strong><p class="muted">A versatile wardrobe piece designed to bring comfort and character to your everyday rotation.</p><label class="form-label">Size</label><select class="clay-input" style="max-width:180px"><option>S</option><option selected>M</option><option>L</option><option>XL</option></select><div class="detail-actions"><button class="btn-clay" onclick="addToCart(${p.id})">Add to bag</button><button class="btn-soft" onclick="toggleWishlist(${p.id})">♡ Save</button></div><p class="muted" style="margin-top:24px;font-size:.82rem">Demo product listing.</p></div><section class="product-review-section" aria-labelledby="product-reviews-title"><div class="product-review-section-heading"><div><span class="eyebrow">YOUR TAKE</span><h2 id="product-reviews-title">Customer reviews</h2></div></div><div class="product-review-list" data-product-reviews></div><form class="product-review-form" data-product-review-form><label class="form-label" for="review-rating">Your rating</label><select class="clay-input" id="review-rating" name="rating" required><option value="">Select a rating</option><option value="5">5 - Excellent</option><option value="4">4 - Very good</option><option value="3">3 - Good</option><option value="2">2 - Fair</option><option value="1">1 - Poor</option></select><label class="form-label" for="review-comment">Your review</label><textarea class="clay-input" id="review-comment" name="comment" rows="4" minlength="5" maxlength="1000" required placeholder="What did you think of this piece?"></textarea><button class="button" type="submit">Submit review</button></form><p class="product-review-sign-in" data-review-sign-in hidden><a href="../auth/login.html">Log in</a> to share a review.</p></section>`;
    const reviewList = detail.querySelector("[data-product-reviews]");
    const reviewForm = detail.querySelector("[data-product-review-form]");
    const signInPrompt = detail.querySelector("[data-review-sign-in]");
    const session = JSON.parse(localStorage.getItem("fashionDemoSession") || "null");
    const signedIn = session && typeof session.email === "string" && typeof session.name === "string";
    reviewForm.hidden = !signedIn;
    signInPrompt.hidden = Boolean(signedIn);
    renderProductReviews(reviewList, p.id);
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!reviewForm.reportValidity()) return;

      const currentSession = JSON.parse(localStorage.getItem("fashionDemoSession") || "null");
      if (!currentSession || typeof currentSession.email !== "string" || typeof currentSession.name !== "string") {
        reviewForm.hidden = true;
        signInPrompt.hidden = false;
        return;
      }

      const values = new FormData(reviewForm);
      const reviews = readProductReviews();
      reviews.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        productId: p.id,
        productName: p.name,
        email: currentSession.email,
        name: currentSession.name,
        rating: Number(values.get("rating")),
        comment: values.get("comment").trim(),
        createdAt: new Date().toISOString(),
      });
      save("fashionProductReviews", reviews);
      renderProductReviews(reviewList, p.id);
      reviewForm.reset();
      Fashion.toast("Thanks for sharing your review.");
    });
  }
  const wish = document.getElementById("wishlist-content");
  if (wish) {
    const ids = read("fashionWishlist");
    const list = products.filter((p) => ids.includes(p.id));
    wish.innerHTML = list.length
      ? list.map(productCard).join("")
      : '<div class="clay-panel empty-state" style="grid-column:1/-1"><h2>Your wishlist is waiting.</h2><p class="muted">Save pieces you love and find them here.</p><a class="button" href="products.html">Explore products</a></div>';
  }
});
