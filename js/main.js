/* ============================================================
   LUXE — Main JavaScript
   Navigation, Animations, Timer, FAQ, Newsletter, Search
   ============================================================ */

// ---- Sticky Navbar ----
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 60);

  // Scroll top button
  const scrollTopBtn = document.getElementById('scroll-top');
  if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
});

// ---- Mobile Nav ----
function toggleMobileNav() {
  const nav = document.getElementById('mobileNav');
  const hamburger = document.getElementById('hamburger');
  if (nav && hamburger) {
    const isOpen = nav.classList.contains('open');
    nav.classList.toggle('open', !isOpen);
    nav.style.display = isOpen ? 'none' : 'flex';
    hamburger.classList.toggle('active', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }
}

function toggleSearch() {
  const overlay = document.getElementById('search-overlay');
  if (overlay) {
    overlay.style.display = overlay.style.display === 'flex' ? 'none' : 'flex';
    if (overlay.style.display === 'flex') {
      setTimeout(() => overlay.querySelector('input')?.focus(), 100);
    }
  }
}

// ---- Intersection Observer for Animations ----
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
};

const animObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      animObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

function initAnimations() {
  document.querySelectorAll('.fade-in').forEach(el => animObserver.observe(el));
}

// ---- FAQ Toggle ----
function toggleFaq(el) {
  const item = el.closest('.faq-item');
  const allItems = document.querySelectorAll('.faq-item');

  // Close others
  allItems.forEach(i => {
    if (i !== item) i.classList.remove('open');
  });

  item.classList.toggle('open');
}

// ---- Countdown Timer ----
function initTimer() {
  const timerDays  = document.getElementById('timer-days');
  const timerHours = document.getElementById('timer-hours');
  const timerMins  = document.getElementById('timer-mins');
  const timerSecs  = document.getElementById('timer-secs');

  if (!timerDays) return;

  // Set end date: 2 days + 14 hours from now (stored in session)
  const storageKey = 'luxe_timer_end';
  let endTime = parseInt(sessionStorage.getItem(storageKey));
  if (!endTime || endTime < Date.now()) {
    endTime = Date.now() + (2 * 86400 + 14 * 3600 + 38 * 60 + 45) * 1000;
    sessionStorage.setItem(storageKey, endTime);
  }

  function tick() {
    const diff = Math.max(0, endTime - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    timerDays.textContent  = String(d).padStart(2, '0');
    timerHours.textContent = String(h).padStart(2, '0');
    timerMins.textContent  = String(m).padStart(2, '0');
    timerSecs.textContent  = String(s).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
}

// ---- Featured Products (Homepage) ----
async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  try {
    const res = await fetch('tables/products?limit=4&page=1');
    const data = await res.json();
    const products = (data.data || []).filter(p => p.featured).slice(0, 4);

    if (products.length > 0) {
      container.innerHTML = products.map(p => buildProductCard(p)).join('');
    } else {
      // Use all products if none marked featured
      const all = data.data || [];
      container.innerHTML = all.slice(0, 4).map(p => buildProductCard(p)).join('');
    }
    initAnimations();
  } catch (err) {
    console.warn('Could not load products:', err);
    container.innerHTML = '<p style="color:var(--text-muted);text-align:center;grid-column:1/-1;">Products loading...</p>';
  }
}

// ---- Newsletter ----
function handleNewsletter(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  const email = document.getElementById('newsletter-email')?.value;

  btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-check"></i>';
    btn.style.background = '#38a169';
    showToast('Welcome to LUXE! 🎉 Check your inbox for your 10% discount.', 'success');
    e.target.reset();
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  }, 1200);
}

// ---- Promo Code Copy ----
function copyPromoCode() {
  navigator.clipboard.writeText('LUXE20').then(() => {
    showToast('Promo code <strong>LUXE20</strong> copied!', 'success');
  }).catch(() => {
    showToast('Code: <strong>LUXE20</strong> — Use at checkout', 'info');
  });
}

// ---- Category Filter (navigate to shop) ----
function filterCategory(category) {
  window.location.href = `shop.html?category=${encodeURIComponent(category)}`;
}

// ---- Search ----
let allProducts = [];

async function loadSearchData() {
  try {
    const res = await fetch('tables/products?limit=100');
    const data = await res.json();
    allProducts = data.data || [];
  } catch { allProducts = []; }
}

function handleSearch(query) {
  const resultsContainer = document.getElementById('search-results');
  if (!resultsContainer) return;

  if (!query || query.length < 2) {
    resultsContainer.innerHTML = '';
    return;
  }

  const q = query.toLowerCase();
  const matches = allProducts.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    (p.description && p.description.toLowerCase().includes(q))
  ).slice(0, 5);

  if (matches.length === 0) {
    resultsContainer.innerHTML = `<p style="color:rgba(255,255,255,0.4);text-align:center;font-size:14px;padding:20px;">No products found for "<em>${query}</em>"</p>`;
    return;
  }

  resultsContainer.innerHTML = matches.map(p => `
    <a href="product.html?id=${p.id}" onclick="document.getElementById('search-overlay').style.display='none'"
      style="display:flex;align-items:center;gap:16px;padding:12px;border-radius:8px;background:rgba(255,255,255,0.06);margin-bottom:8px;text-decoration:none;transition:background 0.2s;"
      onmouseenter="this.style.background='rgba(255,255,255,0.12)'" onmouseleave="this.style.background='rgba(255,255,255,0.06)'">
      <img src="${p.image}" style="width:52px;height:52px;border-radius:6px;object-fit:cover;" />
      <div style="flex:1;">
        <p style="color:white;font-weight:600;font-size:14px;margin-bottom:2px;">${p.name}</p>
        <p style="color:rgba(255,255,255,0.4);font-size:12px;">${p.category}</p>
      </div>
      <span style="color:var(--gold-light);font-weight:700;font-size:15px;">$${p.price}</span>
    </a>
  `).join('');
}

// ---- Keyboard shortcuts ----
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    closeLightbox();
    const searchOverlay = document.getElementById('search-overlay');
    if (searchOverlay) searchOverlay.style.display = 'none';
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav?.classList.contains('open')) toggleMobileNav();
  }
});

// ---- Lightbox keyboard ----
document.getElementById('lightbox')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeLightbox();
});

// ---- DOMContentLoaded ----
document.addEventListener('DOMContentLoaded', () => {
  initAnimations();
  initTimer();
  loadFeaturedProducts();
  loadSearchData();

  // Navbar top-bar close on mobile
  const navTop = document.querySelector('.nav-top');
  if (navTop) {
    navTop.style.cursor = 'pointer';
    navTop.title = 'Click to shop the sale';
    navTop.addEventListener('click', () => window.location.href = 'shop.html');
  }
});
