/* ============================================================
   LUXE — Product Page JavaScript
   Loads product from API, handles gallery, variants, reviews
   ============================================================ */

let currentProduct = null;
let selectedQty = 1;
let selectedSize = '';
let selectedColor = 'Black';
let reviewRating = 0;

// ---- Load Product ----
async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    showErrorState('Product not found.');
    return;
  }

  try {
    // Try direct record fetch, fallback to search
    let product = null;
    try {
      const res = await fetch(`tables/products/${productId}`);
      if (res.ok) product = await res.json();
    } catch {}

    if (!product) {
      const res = await fetch(`tables/products?limit=100`);
      const data = await res.json();
      product = (data.data || []).find(p => p.id === productId);
    }

    if (!product) {
      showErrorState('Product not found. <a href="shop.html">Return to Shop</a>');
      return;
    }

    currentProduct = product;
    renderProduct(product);
    await loadProductReviews(product.id);
    await loadRelatedProducts(product.category, product.id);
  } catch (err) {
    console.error('Error loading product:', err);
    showErrorState('Failed to load product. Please try again.');
  }
}

function showErrorState(msg) {
  document.getElementById('product-detail-name').innerHTML = msg;
}

// ---- Render Product ----
function renderProduct(p) {
  // Breadcrumb & page title
  document.title = `${p.name} — LUXE`;
  const crumb = document.getElementById('product-breadcrumb');
  if (crumb) crumb.textContent = p.name;

  // Category & Name
  document.getElementById('product-detail-cat').textContent = p.category;
  document.getElementById('product-detail-name').textContent = p.name;

  // Rating
  document.getElementById('product-detail-stars').innerHTML = renderStars(p.rating);
  document.getElementById('product-detail-rating').textContent = p.rating.toFixed(1);
  document.getElementById('product-detail-reviews').textContent = `(${p.reviews_count} reviews)`;

  // Price
  document.getElementById('product-detail-price').textContent = formatPrice(p.price);

  const origEl = document.getElementById('product-detail-orig');
  const saveEl = document.getElementById('product-detail-save');
  if (p.original_price > p.price) {
    origEl.textContent = formatPrice(p.original_price);
    const pct = Math.round((1 - p.price / p.original_price) * 100);
    saveEl.textContent = `Save ${pct}%`;
    saveEl.style.display = 'inline-flex';
  }

  // Description
  document.getElementById('product-detail-desc').textContent = p.description;

  // Gallery
  const mainImg = document.getElementById('main-product-img');
  const images = p.images && p.images.length > 0 ? p.images : [p.image];
  mainImg.src = images[0];
  mainImg.alt = p.name;

  const thumbsContainer = document.getElementById('gallery-thumbs');
  thumbsContainer.innerHTML = images.map((url, i) => `
    <div class="gallery-thumb ${i === 0 ? 'active' : ''}" onclick="switchMainImage(this, '${url}')">
      <img src="${url}" alt="${p.name} ${i + 1}" loading="lazy" onerror="this.src='https://via.placeholder.com/80x80?text=IMG'" />
    </div>
  `).join('');

  // Size options based on category
  renderSizeOptions(p.category);

  // Wishlist toggle
  const wishlistBtn = document.getElementById('wishlist-toggle');
  if (wishlistBtn) {
    const isLiked = isWishlisted(p.id);
    wishlistBtn.classList.toggle('active', isLiked);
    wishlistBtn.querySelector('i').className = isLiked ? 'fas fa-heart' : 'far fa-heart';
  }

  // Rating summary
  renderRatingSummary(p.rating, p.reviews_count);

  // Initialize animations
  initAnimations();
}

function renderSizeOptions(category) {
  const sizeSection = document.getElementById('size-section');
  const sizeGrid = document.getElementById('size-options');
  if (!sizeSection || !sizeGrid) return;

  const sizeOptions = {
    'Fragrances': ['30ml', '50ml', '100ml', '200ml'],
    'Skincare':   ['30ml', '50ml', '75ml', '100ml'],
    'Watches':    ['38mm', '42mm', '44mm'],
    'Bags':       ['Mini', 'Small', 'Medium', 'Large'],
    'Accessories': ['XS', 'S', 'M', 'L', 'XL'],
  };

  const sizes = sizeOptions[category] || ['S', 'M', 'L', 'XL'];

  sizeGrid.innerHTML = sizes.map((s, i) => `
    <button class="size-btn ${i === 1 ? 'active' : ''}" onclick="selectSize(this, '${s}')">${s}</button>
  `).join('');

  selectedSize = sizes[1] || sizes[0];
}

// ---- Gallery ----
function switchMainImage(thumb, url) {
  const mainImg = document.getElementById('main-product-img');
  mainImg.src = url;

  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}

// ---- Variants ----
function selectSize(btn, size) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedSize = size;
}

function selectColor(btn, colorName) {
  document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedColor = colorName;
  const nameEl = document.getElementById('selected-color-name');
  if (nameEl) nameEl.textContent = colorName;
}

// ---- Quantity ----
function changeQty(delta) {
  const input = document.getElementById('qty-input');
  if (!input) return;
  selectedQty = Math.max(1, Math.min(parseInt(input.value) + delta, 10));
  input.value = selectedQty;
}

// ---- Add to Cart ----
function addCurrentToCart() {
  if (!currentProduct) return;
  const variant = `${selectedSize} · ${selectedColor}`;
  addToCart(currentProduct, selectedQty, variant);
}

function buyNow() {
  if (!currentProduct) return;
  addCurrentToCart();
  setTimeout(() => window.location.href = 'checkout.html', 400);
}

// ---- Wishlist ----
function toggleWishlistProduct() {
  if (!currentProduct) return;
  const added = toggleWishlist(currentProduct);
  const btn = document.getElementById('wishlist-toggle');
  const icon = btn?.querySelector('i');
  if (btn && icon) {
    btn.classList.toggle('active', added);
    icon.className = added ? 'fas fa-heart' : 'far fa-heart';
  }
}

// ---- Rating Summary ----
function renderRatingSummary(avgRating, totalReviews) {
  const bigEl = document.getElementById('avg-rating-big');
  const starsEl = document.getElementById('avg-rating-stars');
  const countEl = document.getElementById('avg-rating-count');
  const barsEl  = document.getElementById('rating-bars');

  if (bigEl) bigEl.textContent = avgRating.toFixed(1);
  if (starsEl) starsEl.innerHTML = renderStars(avgRating);
  if (countEl) countEl.textContent = `${totalReviews} reviews`;

  // Simulated bar distribution
  if (barsEl) {
    const dist = [
      { stars: 5, pct: 62 },
      { stars: 4, pct: 24 },
      { stars: 3, pct: 9  },
      { stars: 2, pct: 3  },
      { stars: 1, pct: 2  }
    ];

    barsEl.innerHTML = dist.map(row => `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <span style="font-size:12px;font-weight:600;color:var(--text-secondary);width:12px;">${row.stars}</span>
        <i class="fas fa-star" style="color:var(--gold);font-size:12px;"></i>
        <div style="flex:1;height:8px;background:var(--border);border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${row.pct}%;background:var(--gold);border-radius:4px;transition:width 0.8s ease;"></div>
        </div>
        <span style="font-size:12px;color:var(--text-muted);width:28px;">${row.pct}%</span>
      </div>
    `).join('');
  }
}

// ---- Load Reviews ----
async function loadProductReviews(productId) {
  const container = document.getElementById('product-reviews-list');
  if (!container) return;

  try {
    const res = await fetch(`tables/reviews?limit=20`);
    const data = await res.json();
    const reviews = (data.data || []).filter(r => r.product_id === productId);

    if (reviews.length === 0) {
      container.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:40px 0;color:var(--text-muted);">
          <i class="fas fa-comment" style="font-size:40px;color:var(--border);margin-bottom:16px;display:block;"></i>
          <p>No reviews yet. Be the first to review this product!</p>
        </div>`;
      return;
    }

    container.innerHTML = reviews.map(r => `
      <div class="testimonial-card fade-in">
        <div class="testimonial-stars">${renderStars(r.rating)}</div>
        <p class="testimonial-text">"${r.comment}"</p>
        <div class="testimonial-author">
          <div class="author-avatar" style="background:var(--gold-pale);color:var(--gold-dark);">
            ${r.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <span class="author-name">${r.name}</span>
            <span class="author-title">${formatReviewDate(r.date)}</span>
          </div>
        </div>
      </div>
    `).join('');

    initAnimations();
  } catch (err) {
    console.warn('Could not load reviews:', err);
    container.innerHTML = '';
  }
}

function formatReviewDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ---- Load Related Products ----
async function loadRelatedProducts(category, currentId) {
  const container = document.getElementById('related-products');
  if (!container) return;

  try {
    const res = await fetch(`tables/products?limit=100`);
    const data = await res.json();
    const products = (data.data || [])
      .filter(p => p.id !== currentId)
      .sort((a, b) => a.category === category ? -1 : 1)
      .slice(0, 3);

    container.innerHTML = products.map(p => buildProductCard(p)).join('');
    initAnimations();
  } catch (err) {
    container.innerHTML = '';
  }
}

// ---- Review Submission ----
function setReviewRating(val) {
  reviewRating = val;
  updateReviewStars(val);
}

function hoverReviewStars(val) {
  updateReviewStars(val);
}

function resetReviewStars() {
  updateReviewStars(reviewRating);
}

function updateReviewStars(val) {
  const stars = document.querySelectorAll('#review-star-picker i');
  stars.forEach((s, i) => {
    s.className = i < val ? 'fas fa-star' : 'far fa-star';
    s.style.fontSize = '24px';
    s.style.color = 'var(--gold)';
    s.style.cursor = 'pointer';
  });
}

async function submitReview(e) {
  e.preventDefault();
  if (!currentProduct) return;

  if (reviewRating === 0) {
    showToast('Please select a rating', 'error');
    return;
  }

  const name  = document.getElementById('review-name')?.value;
  const email = document.getElementById('review-email')?.value;
  const text  = document.getElementById('review-text')?.value;

  try {
    const res = await fetch('tables/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: currentProduct.id,
        name,
        email,
        rating: reviewRating,
        comment: text,
        date: new Date().toISOString().split('T')[0]
      })
    });

    if (res.ok) {
      showToast('Thank you for your review! 🌟', 'success');
      e.target.reset();
      reviewRating = 0;
      updateReviewStars(0);
      await loadProductReviews(currentProduct.id);
    }
  } catch (err) {
    showToast('Could not submit review. Please try again.', 'error');
  }
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  loadProduct();
  // Set initial color name
  const colorNameEl = document.getElementById('selected-color-name');
  if (colorNameEl) colorNameEl.textContent = 'Black';
});
