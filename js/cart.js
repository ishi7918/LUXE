/* ============================================================
   LUXE — Cart Manager
   Handles all cart operations, persisted in localStorage
   ============================================================ */

const CART_KEY = 'luxe_cart';
const WISHLIST_KEY = 'luxe_wishlist';

// ---- Helpers ----
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

function getWishlist() {
  try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; }
  catch { return []; }
}

function saveWishlist(wishlist) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  updateWishlistUI();
}

// ---- Cart Operations ----
function addToCart(product, qty = 1, variant = '') {
  const cart = getCart();
  const key = product.id + '_' + variant;
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.qty = Math.min(existing.qty + qty, 10);
  } else {
    cart.push({
      key,
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      variant: variant || 'Standard',
      qty
    });
  }

  saveCart(cart);
  showToast(`<strong>${product.name}</strong> added to your bag`, 'info');
  openCart();
}

function removeFromCart(key) {
  const cart = getCart().filter(item => item.key !== key);
  saveCart(cart);
}

function updateCartQty(key, delta) {
  const cart = getCart();
  const item = cart.find(i => i.key === key);
  if (item) {
    item.qty = Math.max(1, Math.min(item.qty + delta, 10));
    if (item.qty === 0) return removeFromCart(key);
  }
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

// ---- Wishlist Operations ----
function toggleWishlist(product) {
  const wishlist = getWishlist();
  const idx = wishlist.findIndex(w => w.id === product.id);

  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist');
    return false;
  } else {
    wishlist.push({ id: product.id, name: product.name, price: product.price, image: product.image });
    showToast(`<strong>${product.name}</strong> added to wishlist ❤️`);
    return true;
  }
}

function isWishlisted(productId) {
  return getWishlist().some(w => w.id === productId);
}

// ---- UI Updates ----
function updateCartUI() {
  const count = getCartCount();
  const total = getCartTotal();
  const cart = getCart();

  // Count badges
  document.querySelectorAll('#cart-count').forEach(el => {
    el.textContent = count;
    el.classList.toggle('visible', count > 0);
  });

  // Header text
  const headerCount = document.getElementById('cart-header-count');
  if (headerCount) headerCount.textContent = count > 0 ? `(${count} item${count > 1 ? 's' : ''})` : '';

  // Total
  const totalEl = document.getElementById('cart-total');
  if (totalEl) totalEl.textContent = formatPrice(total);

  // Shipping notice
  const shipMsg = document.getElementById('cart-ship-msg');
  if (shipMsg) {
    if (total >= 150 || total === 0) {
      shipMsg.innerHTML = '<i class="fas fa-truck"></i> 🎉 You qualify for free shipping!';
      shipMsg.style.color = 'var(--gold-dark)';
    } else {
      const diff = (150 - total).toFixed(2);
      shipMsg.innerHTML = `<i class="fas fa-truck"></i> Add <strong>$${diff}</strong> more for free shipping`;
      shipMsg.style.color = 'var(--text-secondary)';
    }
  }

  // Items list
  renderCartItems(cart);

  // Footer visibility
  const footer = document.getElementById('cart-footer');
  const emptyState = document.getElementById('cart-empty-state');
  if (footer) footer.style.display = cart.length > 0 ? 'block' : 'none';
  if (emptyState) emptyState.style.display = cart.length > 0 ? 'none' : 'block';
}

function updateWishlistUI() {
  const count = getWishlist().length;
  document.querySelectorAll('#wishlist-count').forEach(el => {
    el.textContent = count;
    el.classList.toggle('visible', count > 0);
  });
}

function renderCartItems(cart) {
  const container = document.getElementById('cart-items-list');
  if (!container) return;

  // Keep empty state el
  const emptyState = document.getElementById('cart-empty-state');

  // Remove old cart items (not empty state)
  container.querySelectorAll('.cart-item').forEach(el => el.remove());

  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80x80?text=IMG'" />
      </div>
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-variant">${item.variant}</p>
        <div class="cart-item-bottom">
          <span class="cart-item-price">${formatPrice(item.price * item.qty)}</span>
          <div class="cart-item-qty">
            <button class="cart-qty-btn" onclick="updateCartQty('${item.key}', -1)">−</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" onclick="updateCartQty('${item.key}', 1)">+</button>
          </div>
          <button class="cart-remove" onclick="removeFromCart('${item.key}')" title="Remove">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
    `;
    container.insertBefore(el, emptyState);
  });
}

// ---- Cart Drawer ----
function openCart() {
  document.getElementById('cart-drawer')?.classList.add('open');
  document.getElementById('cart-overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
  updateCartUI();
}

function closeCart() {
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.getElementById('cart-overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ---- Toast Notifications ----
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { info: 'fa-bag-shopping', success: 'fa-check-circle', error: 'fa-times-circle' };
  const iconMap = { info: 'fas fa-shopping-bag', success: 'fas fa-check-circle', error: 'fas fa-times-circle' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="toast-icon ${iconMap[type] || 'fas fa-info-circle'}"></i>
    <span class="toast-msg">${msg}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3100);
}

// ---- Lightbox ----
function openLightbox(src) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  if (lb && img) {
    img.src = src;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  document.getElementById('lightbox')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ---- Utilities ----
function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
}

function renderStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) stars += '<i class="fas fa-star"></i>';
    else if (i - rating < 1) stars += '<i class="fas fa-star-half-alt"></i>';
    else stars += '<i class="far fa-star"></i>';
  }
  return stars;
}

function buildProductCard(p) {
  const discount = p.original_price > p.price
    ? Math.round((1 - p.price / p.original_price) * 100) : 0;
  const wishlisted = isWishlisted(p.id);

  return `
    <div class="product-card" onclick="window.location.href='product.html?id=${p.id}'">
      <div class="product-img-wrap">
        ${p.badge ? `<span class="product-badge badge-${p.badge.toLowerCase()}">${p.badge}</span>` : ''}
        <img src="${p.image}" alt="${p.name}" loading="lazy"
          onerror="this.src='https://via.placeholder.com/400x500?text=LUXE'" />
        <div class="product-actions">
          <button class="btn-icon ${wishlisted ? 'active' : ''}" title="Wishlist"
            onclick="event.stopPropagation(); handleWishlistCard(this, '${p.id}', '${p.name.replace(/'/g,"\\'")}', ${p.price}, '${p.image}')">
            <i class="${wishlisted ? 'fas' : 'far'} fa-heart"></i>
          </button>
          <button class="btn-icon" title="Quick View"
            onclick="event.stopPropagation(); window.location.href='product.html?id=${p.id}'">
            <i class="fas fa-eye"></i>
          </button>
        </div>
      </div>
      <div class="product-info">
        <p class="product-cat">${p.category}</p>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-stars">
          <div class="stars-icons">${renderStars(p.rating)}</div>
          <span class="stars-count">(${p.reviews_count})</span>
        </div>
        <div class="product-price-row">
          <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">
            <span class="price-current">${formatPrice(p.price)}</span>
            ${p.original_price > p.price ? `<span class="price-original">${formatPrice(p.original_price)}</span>
            <span class="price-discount">-${discount}%</span>` : ''}
          </div>
          <button class="btn-add-cart" title="Add to Cart"
            onclick="event.stopPropagation(); addToCart({id:'${p.id}',name:'${p.name.replace(/'/g,"\\'")}',price:${p.price},image:'${p.image}',category:'${p.category}'})">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function handleWishlistCard(btn, id, name, price, image) {
  const product = { id, name, price, image };
  const added = toggleWishlist(product);
  const icon = btn.querySelector('i');
  if (added) {
    btn.classList.add('active');
    icon.className = 'fas fa-heart';
  } else {
    btn.classList.remove('active');
    icon.className = 'far fa-heart';
  }
}

// Init on load
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  updateWishlistUI();
});
