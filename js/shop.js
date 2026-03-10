/* ============================================================
   LUXE — Shop Page JavaScript
   Filtering, sorting, pagination
   ============================================================ */

let allShopProducts = [];
let filteredProducts = [];
let activeCategory = 'all';
let maxPrice = 2000;
let minRating = 0;
let inStockOnly = false;
let sortMode = 'default';

// ---- Load All Products ----
async function loadShopProducts() {
  try {
    const res = await fetch('tables/products?limit=100');
    const data = await res.json();
    allShopProducts = data.data || [];
    filteredProducts = [...allShopProducts];

    // Check for URL param
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    if (catParam) {
      activeCategory = catParam;
      const catBtn = document.getElementById(`cat-btn-${catParam}`);
      if (catBtn) {
        document.querySelectorAll('.categories-filter-btn').forEach(b => b.className = 'btn btn-outline btn-sm');
        catBtn.className = 'btn btn-secondary btn-sm';
      }
    }

    updateCategoryCounts();
    applyFilters();
  } catch (err) {
    console.error('Failed to load products:', err);
    const grid = document.getElementById('shop-products-grid');
    if (grid) grid.innerHTML = `<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:40px;">Could not load products.</p>`;
  }
}

function updateCategoryCounts() {
  const categories = ['Fragrances', 'Watches', 'Bags', 'Skincare', 'Accessories'];
  const totalEl = document.getElementById('count-all');
  if (totalEl) totalEl.textContent = allShopProducts.length;

  categories.forEach(cat => {
    const el = document.getElementById(`count-${cat}`);
    if (el) el.textContent = allShopProducts.filter(p => p.category === cat).length;
  });

  // Total count in header
  const totalHeader = document.getElementById('total-count');
  if (totalHeader) totalHeader.textContent = allShopProducts.length;
}

// ---- Filters ----
function filterShopCategory(category) {
  activeCategory = category;

  // Update pill button styles
  document.querySelectorAll('[id^="cat-btn-"]').forEach(btn => {
    btn.className = 'btn btn-outline btn-sm';
  });
  const activeBtn = document.getElementById(`cat-btn-${category === 'all' ? 'all' : category}`);
  if (activeBtn) activeBtn.className = 'btn btn-secondary btn-sm';

  applyFilters();
}

function filterByPrice(value) {
  maxPrice = parseInt(value);
  document.getElementById('price-max-label').textContent = `Up to $${value.toLocaleString()}`;
  applyFilters();
}

function filterByRating(rating) {
  minRating = rating;
  applyFilters();
}

function clearFilters() {
  activeCategory = 'all';
  maxPrice = 2000;
  minRating = 0;
  inStockOnly = false;
  sortMode = 'default';

  // Reset UI
  const priceRange = document.getElementById('price-range');
  if (priceRange) priceRange.value = 2000;
  document.getElementById('price-max-label').textContent = 'Up to $2000';
  document.getElementById('in-stock-filter').checked = false;
  document.getElementById('sort-select').value = 'default';

  document.querySelectorAll('[name="cat"]').forEach(r => r.checked = r.value === 'all');
  document.querySelectorAll('[name="rating"]').forEach(r => r.checked = r.value === '0');
  document.querySelectorAll('[id^="cat-btn-"]').forEach(btn => {
    btn.className = 'btn btn-outline btn-sm';
  });
  const allBtn = document.getElementById('cat-btn-all');
  if (allBtn) allBtn.className = 'btn btn-secondary btn-sm';

  applyFilters();
}

function applyFilters() {
  inStockOnly = document.getElementById('in-stock-filter')?.checked || false;

  filteredProducts = allShopProducts.filter(p => {
    if (activeCategory !== 'all' && p.category !== activeCategory) return false;
    if (p.price > maxPrice) return false;
    if (p.rating < minRating) return false;
    if (inStockOnly && !p.in_stock) return false;
    return true;
  });

  sortProducts(sortMode);
}

function sortProducts(mode) {
  sortMode = mode;

  const sorted = [...filteredProducts];
  if (mode === 'price-asc')   sorted.sort((a, b) => a.price - b.price);
  else if (mode === 'price-desc') sorted.sort((a, b) => b.price - a.price);
  else if (mode === 'rating') sorted.sort((a, b) => b.rating - a.rating);
  else if (mode === 'newest') sorted.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

  renderShopGrid(sorted);
}

function renderShopGrid(products) {
  const grid = document.getElementById('shop-products-grid');
  const noResults = document.getElementById('no-results');
  const resultsCount = document.getElementById('results-count');

  if (resultsCount) resultsCount.textContent = products.length;

  if (products.length === 0) {
    grid.innerHTML = '';
    noResults.style.display = 'block';
  } else {
    noResults.style.display = 'none';
    grid.innerHTML = products.map(p => buildProductCard(p)).join('');
    initAnimations();
  }
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  loadShopProducts();
  // Set all button as active by default
  const allBtn = document.getElementById('cat-btn-all');
  if (allBtn) allBtn.className = 'btn btn-secondary btn-sm';
});
