# LUXE — Premium E-Commerce Store

> A modern, professional, and classy luxury e-commerce website with a white, beige, black, and gold color palette. Clean, minimal design inspired by high-end fashion houses.

---

## 🌐 Live Pages

| Page | Path |
|------|------|
| **Homepage** | `index.html` |
| **Shop (All Products)** | `shop.html` |
| **Product Detail** | `product.html?id={product_id}` |
| **Checkout** | `checkout.html` |
| **About Us** | `about.html` |
| **Contact** | `contact.html` |

---

## ✅ Completed Features

### 🏠 Homepage (`index.html`)
- Elegant hero section with high-quality product imagery
- Catchy headline *"Crafted for the Extraordinary"* + dual CTAs
- Animated stat counters (12K+ clients, 350+ items, 15+ years)
- Animated scrolling marquee promo strip
- Featured Products section (dynamically loaded from API)
- 5-category grid with hover effects (Fragrances, Watches, Bags, Skincare, Accessories)
- Live countdown timer for promotional offers
- Gold-accented promo banner with copy-to-clipboard promo code
- 3-column customer testimonials
- Trust badges section (Authentic, Returns, Secure, Shipping, Gift)
- Newsletter subscription with perk highlights
- FAQ accordion section
- Comprehensive footer with social links, nav links, payment icons

### 🛍️ Shop Page (`shop.html`)
- Full product grid loaded from API
- Category pill filter buttons + sidebar category radio filters
- Price range slider filter
- Star rating filter (4+, 3+, All)
- In-Stock availability toggle
- Sort by: Featured / Price Low-High / Price High-Low / Best Rated / Newest
- Results counter
- "No products found" state with clear-filter button
- URL parameter category pre-filtering (`?category=Watches`)

### 📦 Product Detail Page (`product.html?id=...`)
- Large main product image with zoom-on-hover
- Click-to-open image lightbox
- Thumbnail gallery strip (click to switch main image)
- Product name, category, description
- Star rating with total review count
- Original price, sale price, discount percentage badge
- Size/volume variant selector (category-aware: ml, mm, mini/large, S/M/L)
- 4-color variant selector with visual swatches
- Quantity stepper (+/−, max 10)
- "Add to Bag" + "Buy Now" buttons
- Wishlist toggle heart button (persisted in localStorage)
- Guarantee strip: Authentic · 30-Day Returns · Secure Payment · Gift Wrapping
- Customer reviews loaded from API with star ratings
- Interactive 5-star review submission form
- Rating summary bar chart
- Related products section (3 cards)

### 🛒 Cart Drawer
- Slide-in cart drawer from the right side
- Live item list with images, names, variants, quantity controls
- Per-item remove button
- Subtotal calculation
- Dynamic free shipping threshold message
- Overlay/backdrop with click-to-close
- Cart count badge on navbar icon (persisted across pages)

### 💳 Checkout Page (`checkout.html`)
- 3-step progress indicator
- Contact Information form (name, email, phone)
- Shipping Address form (country select, address, city, state, ZIP)
- 3 shipping methods: Standard (Free), Express ($25), Overnight ($45)
- 5 payment methods: Credit/Debit Card, PayPal, UPI/Google Pay, Apple Pay, Klarna BNPL
- Card number auto-formatting (4-4-4-4 groups)
- Card expiry auto-formatting (MM / YY)
- Gift wrapping checkbox (+$12) with personal message textarea
- Promo code input with working codes: `LUXE20` (20%), `LUXE10` (10%), `WELCOME` (15%), `VIP30` (30%)
- Live order summary panel (sticky on desktop)
- Subtotal, shipping, tax (8%), discount, gift wrap, grand total
- Form validation before order placement
- 2.2s processing simulation → success modal with order number
- Cart cleared on successful order

### ℹ️ About Page (`about.html`)
- Full-screen dark hero with background image overlay
- Two-column brand story with stacked images and award badge
- Brand stats grid (clients, products, brands, countries)
- 4 core values section (Authenticity, Craftsmanship, Sustainability, Service)
- Team member profiles with avatar initials
- CTA banner to shop or contact

### 📞 Contact Page (`contact.html`)
- Address, phone, email, hours contact cards
- Average response time badge
- Social media link buttons
- Full contact form with subject dropdown
- Privacy policy consent checkbox
- Success state with animated confirmation
- 3-item FAQ accordion

### 🧭 Navigation (All Pages)
- Sticky navigation bar with blur backdrop
- Top announcement bar (free shipping / promo code)
- Logo with tagline on left
- Menu: Home, Shop, Categories, About, Contact
- Search button (opens full-screen overlay with live product search)
- Wishlist icon with count badge
- Cart icon with count badge
- Hamburger mobile menu with full-screen overlay
- Keyboard: `Escape` closes cart, lightbox, mobile nav

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| **Black** | `#0a0a0a` |
| **Gold** | `#c9a84c` |
| **Gold Dark** | `#a6862e` |
| **Cream** | `#faf8f4` |
| **Beige** | `#f0ebe0` |
| **Font Serif** | Playfair Display |
| **Font Sans** | Inter |
| **Transition** | `all 0.35s cubic-bezier(0.4, 0, 0.2, 1)` |

---

## 🗄️ Data Structure

### Table: `products`
| Field | Type | Description |
|-------|------|-------------|
| `id` | text | Unique product ID |
| `name` | text | Product name |
| `category` | text | Category (Fragrances, Watches, Bags, Skincare, Accessories) |
| `price` | number | Current sale price |
| `original_price` | number | Original price (for discount display) |
| `description` | rich_text | Product description |
| `image` | text | Primary image URL |
| `images` | array | Gallery image URLs |
| `rating` | number | Avg rating (0–5) |
| `reviews_count` | number | Total review count |
| `badge` | text | Bestseller / New / Sale |
| `in_stock` | bool | Availability |
| `featured` | bool | Show on homepage |

### Table: `reviews`
| Field | Type | Description |
|-------|------|-------------|
| `id` | text | Unique review ID |
| `product_id` | text | Related product |
| `name` | text | Reviewer name |
| `rating` | number | Star rating (1–5) |
| `comment` | rich_text | Review text |
| `date` | text | Review date (YYYY-MM-DD) |

---

## 📁 File Structure

```
index.html           — Homepage
shop.html            — All Products + Filters
product.html         — Product Detail (dynamic, ?id=...)
checkout.html        — Cart + Checkout + Order Summary
about.html           — Brand Story
contact.html         — Contact Form + FAQ

css/
  style.css          — Full design system (800+ rules)

js/
  cart.js            — Cart manager, toast, lightbox, wishlist
  main.js            — Nav, animations, timer, search, newsletter
  product.js         — Product page logic
  shop.js            — Shop filters & sorting
  checkout.js        — Checkout logic, payment, order
```

---

## 🔑 Working Promo Codes

| Code | Discount |
|------|----------|
| `LUXE20` | 20% off |
| `LUXE10` | 10% off |
| `WELCOME` | 15% off |
| `VIP30` | 30% off |

---

## 📱 Responsive Breakpoints

- **Desktop**: 1280px+ — Full 2-column layouts
- **Tablet**: 768–1024px — Adapted grids
- **Mobile**: <768px — Single column, hamburger menu, full-width cart

---

## 🚀 Recommended Next Steps

1. **User Authentication** — Login/Register system for order history
2. **Order History Page** — Track past purchases
3. **More Products** — Add additional products to the database
4. **Category Pages** — Dedicated pages per category with richer content
5. **Product Search** — Enhanced search with Algolia-style highlighting
6. **Email Notifications** — Order confirmation emails via EmailJS or similar
7. **Inventory Management** — Real stock counts, low-stock alerts
8. **Size Guide Modal** — Category-specific sizing information
9. **Product Comparison** — Side-by-side comparison tool
10. **Loyalty Program** — Points accumulation and VIP tiers

---

*© 2025 LUXE Premium Collection — Built with pure HTML, CSS & JavaScript*
