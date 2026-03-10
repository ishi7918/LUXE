/* ============================================================
   LUXE — Checkout JavaScript
   Handles cart loading, totals, payment, coupon, order
   ============================================================ */

let shippingCost = 0;
let discountAmount = 0;
let giftWrapCost = 0;
const TAX_RATE = 0.08;

// ---- Load Cart into Checkout ----
function loadCheckoutCart() {
  const cart = getCart();
  const container = document.getElementById('checkout-items');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:24px;color:rgba(255,255,255,0.4);font-size:14px;">
      Your bag is empty. <a href="shop.html" style="color:var(--gold-light);">Continue shopping</a>
    </div>`;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="order-item">
      <div class="order-item-img">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/64?text=IMG'" />
        <span class="order-item-badge">${item.qty}</span>
      </div>
      <div style="flex:1;">
        <p class="order-item-name">${item.name}</p>
        <p class="order-item-variant">${item.variant}</p>
      </div>
      <span class="order-item-price">${formatPrice(item.price * item.qty)}</span>
    </div>
  `).join('');

  updateTotals();
}

function updateTotals() {
  const subtotal = getCartTotal();
  const tax = subtotal * TAX_RATE;
  const grand = subtotal + shippingCost + tax + giftWrapCost - discountAmount;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('checkout-subtotal', formatPrice(subtotal));
  set('checkout-shipping', shippingCost === 0 ? 'Free' : formatPrice(shippingCost));
  set('checkout-tax', formatPrice(tax));
  set('checkout-grand', formatPrice(Math.max(0, grand)));

  // Discount row
  const discountRow = document.getElementById('discount-row');
  if (discountRow) {
    discountRow.style.display = discountAmount > 0 ? 'flex' : 'none';
    const discEl = document.getElementById('checkout-discount');
    if (discEl) discEl.textContent = `-${formatPrice(discountAmount)}`;
  }
}

// ---- Shipping Selection ----
function selectShipping(el, type, cost) {
  shippingCost = cost;
  document.querySelectorAll('.payment-option').forEach(opt => {
    if (['ship-standard', 'ship-express', 'ship-overnight'].includes(opt.id)) {
      opt.classList.remove('selected');
    }
  });
  el.classList.add('selected');
  updateTotals();
}

// ---- Payment Selection ----
function selectPayment(el, type) {
  document.querySelectorAll('#payment-methods .payment-option').forEach(opt => {
    opt.classList.remove('selected');
  });
  el.classList.add('selected');
  el.querySelector('input').checked = true;

  // Show/hide card fields
  const cardFields = document.getElementById('card-fields');
  if (cardFields) {
    cardFields.style.display = type === 'card' ? 'block' : 'none';
  }
}

// ---- Coupon Code ----
const COUPONS = {
  'LUXE20': 0.20,
  'LUXE10': 0.10,
  'WELCOME': 0.15,
  'VIP30':  0.30,
};

let appliedCoupon = null;

function applyCoupon() {
  const code = document.getElementById('coupon-input')?.value?.trim().toUpperCase();
  if (!code) return showToast('Please enter a promo code', 'error');

  if (appliedCoupon === code) {
    return showToast('This code is already applied', 'info');
  }

  const discount = COUPONS[code];
  if (!discount) {
    showToast('Invalid promo code', 'error');
    return;
  }

  appliedCoupon = code;
  const subtotal = getCartTotal();
  discountAmount = subtotal * discount;

  // Update coupon row label
  const discountRow = document.getElementById('discount-row');
  if (discountRow) {
    const label = discountRow.querySelector('.label');
    if (label) label.textContent = `Discount (${code})`;
  }

  showToast(`🎉 Code <strong>${code}</strong> applied — ${(discount * 100).toFixed(0)}% off!`, 'success');
  updateTotals();

  const input = document.getElementById('coupon-input');
  if (input) {
    input.value = code;
    input.disabled = true;
  }
}

// ---- Gift Wrap ----
function updateGiftWrap() {
  const checked = document.getElementById('gift-wrap')?.checked;
  giftWrapCost = checked ? 12 : 0;

  const msgArea = document.getElementById('gift-message-area');
  if (msgArea) msgArea.style.display = checked ? 'block' : 'none';

  const giftRow = document.getElementById('gift-row');
  if (giftRow) giftRow.style.display = checked ? 'flex' : 'none';

  updateTotals();
}

// ---- Card Formatting ----
function formatCardNumber(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 16);
  input.value = val.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(input) {
  let val = input.value.replace(/\D/g, '').slice(0, 4);
  if (val.length >= 2) val = val.slice(0, 2) + ' / ' + val.slice(2);
  input.value = val;
}

// ---- Validation ----
function validateCheckout() {
  const required = [
    { id: 'first-name',  label: 'First Name' },
    { id: 'last-name',   label: 'Last Name' },
    { id: 'email',       label: 'Email' },
    { id: 'address',     label: 'Address' },
    { id: 'city',        label: 'City' },
    { id: 'zip',         label: 'ZIP Code' },
    { id: 'country',     label: 'Country' },
  ];

  for (const field of required) {
    const el = document.getElementById(field.id);
    if (!el || !el.value.trim()) {
      showToast(`Please enter your ${field.label}`, 'error');
      el?.focus();
      return false;
    }
  }

  // Email validation
  const email = document.getElementById('email')?.value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid email address', 'error');
    return false;
  }

  // Card validation if card selected
  const paymentSelected = document.querySelector('#payment-methods .payment-option.selected input')?.value;
  if (paymentSelected === 'card') {
    const cardNum = document.getElementById('card-number')?.value.replace(/\s/g, '');
    if (!cardNum || cardNum.length < 16) {
      showToast('Please enter a valid card number', 'error');
      return false;
    }
    const expiry = document.getElementById('card-expiry')?.value;
    if (!expiry || expiry.length < 7) {
      showToast('Please enter a valid expiry date', 'error');
      return false;
    }
    const cvv = document.getElementById('card-cvv')?.value;
    if (!cvv || cvv.length < 3) {
      showToast('Please enter a valid CVV', 'error');
      return false;
    }
  }

  return true;
}

// ---- Place Order ----
function placeOrder() {
  if (getCartTotal() === 0) {
    showToast('Your cart is empty', 'error');
    return;
  }

  if (!validateCheckout()) return;

  const btn = document.querySelector('[onclick="placeOrder()"]');
  if (btn) {
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Processing...';
    btn.disabled = true;
  }

  // Simulate payment processing
  setTimeout(() => {
    const orderNum = 'LX-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    document.getElementById('order-number').textContent = `#${orderNum}`;

    const modal = document.getElementById('order-success-modal');
    if (modal) modal.style.display = 'flex';

    clearCart();
    updateCartUI();

    if (btn) {
      btn.innerHTML = '<i class="fas fa-check"></i> Order Placed!';
      btn.style.background = '#38a169';
    }
  }, 2200);
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  loadCheckoutCart();

  // Select standard shipping by default
  const standardShip = document.getElementById('ship-standard');
  if (standardShip) standardShip.classList.add('selected');
});
