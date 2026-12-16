/* =========================================================
   shop.js — shop.html
   Katikamu SDA Secondary School, Nakaseke

   Features:
   - Quantity steppers on every .shop-card
   - Cart persisted in localStorage
   - Floating "View Order" button (bottom-center)
   - Cart modal with itemised order + total
   - "Send via WhatsApp" / "Send via Email" opens a
     pre-filled message with the full itemised order
   - Product cards highlight (gold ring) when in cart

   TO CONFIGURE:
   - WA_NUMBER: must match whatsapp.js
   - EMAIL_TO: recipient for emailed orders
   ========================================================= */
(function () {
  'use strict';

  var grid = document.getElementById('shopGrid');
  if (!grid) return;

  /* =========================================================
     CONFIG
     ========================================================= */
  var WA_NUMBER = '256705765614';           // same as whatsapp.js
  var EMAIL_TO  = 'info@katikamusda.ac.ug';  // orders inbox
  var STORAGE_KEY = 'katikamu_shop_cart';

  /* =========================================================
     DOM REFS
     ========================================================= */
  var cards = grid.querySelectorAll('.shop-card[data-product-id]');
  var cartBtn = document.getElementById('shopCartBtn');
  var modal = document.getElementById('shopCartModal');
  var closeBtn = document.getElementById('shopCartClose');
  var itemsEl = document.getElementById('shopCartItems');
  var totalsEl = document.getElementById('shopCartTotals');
  var clearBtn = document.getElementById('shopCartClear');
  var waBtn = document.getElementById('shopCartSendWA');
  var emailBtn = document.getElementById('shopCartSendEmail');
  var nameInput = document.getElementById('shopCartName');
  var classInput = document.getElementById('shopCartClass');

  /* =========================================================
     PRODUCTS — read from the DOM (single source of truth)
     ========================================================= */
  var products = {};
  cards.forEach(function (card) {
    var id = card.getAttribute('data-product-id');
    products[id] = {
      id: id,
      name: card.getAttribute('data-name') || 'Item',
      price: parseInt(card.getAttribute('data-price'), 10) || 0
    };
  });

  /* =========================================================
     CART STATE
     ========================================================= */
  var cart = {};   // { productId: qty }

  /* Restore from localStorage */
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') cart = parsed;
    }
  } catch (e) { /* ignore — private mode / disabled storage */ }

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ }
  }

  /* =========================================================
     HELPERS
     ========================================================= */

  function formatNumber(n) {
    return n.toLocaleString('en-US');
  }

  function getQty(id) {
    return cart[id] || 0;
  }

  function getTotalCount() {
    return Object.keys(cart).reduce(function (sum, id) {
      return sum + (cart[id] || 0);
    }, 0);
  }

  function getTotalPrice() {
    return Object.keys(cart).reduce(function (sum, id) {
      var p = products[id];
      return sum + (p ? cart[id] * p.price : 0);
    }, 0);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* =========================================================
     CARD UPDATES
     ========================================================= */

  function updateCard(id) {
    var card = grid.querySelector('[data-product-id="' + id + '"]');
    if (!card) return;

    var qty = getQty(id);

    var qtyEl = card.querySelector('[data-qty]');
    if (qtyEl) qtyEl.textContent = qty;

    var decBtn = card.querySelector('[data-action="dec"]');
    if (decBtn) decBtn.disabled = (qty === 0);

    /* Highlight the card when in cart */
    card.classList.toggle('in-cart', qty > 0);
  }

  function setQty(id, qty) {
    if (qty <= 0) {
      delete cart[id];
    } else {
      cart[id] = qty;
    }
    saveCart();
    updateCard(id);
    updateCartButton();
  }

  /* =========================================================
     CART BUTTON
     ========================================================= */

  function updateCartButton() {
    if (!cartBtn) return;
    var count = getTotalCount();
    cartBtn.classList.toggle('has-items', count > 0);

    var badge = cartBtn.querySelector('.cart-count-badge');
    if (badge) badge.textContent = count;
  }

  /* =========================================================
     WIRE UP STE PPERS
     ========================================================= */

  cards.forEach(function (card) {
    var id = card.getAttribute('data-product-id');
    var incBtn = card.querySelector('[data-action="inc"]');
    var decBtn = card.querySelector('[data-action="dec"]');

    /* Initial state */
    updateCard(id);

    /* Accessibility: mention the product name in the button label */
    var productName = products[id] ? products[id].name : 'item';
    if (incBtn) incBtn.setAttribute('aria-label', 'Increase ' + productName + ' quantity');
    if (decBtn) decBtn.setAttribute('aria-label', 'Decrease ' + productName + ' quantity');

    if (incBtn) {
      incBtn.addEventListener('click', function () {
        setQty(id, getQty(id) + 1);
      });
    }
    if (decBtn) {
      decBtn.addEventListener('click', function () {
        setQty(id, Math.max(0, getQty(id) - 1));
      });
    }
  });

  /* Initial button state */
  updateCartButton();

  /* =========================================================
     MODAL — OPEN / CLOSE / RENDER
     ========================================================= */

  function openModal() {
    if (getTotalCount() === 0) return;
    renderModal();
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderModal() {
    if (!itemsEl) return;

    var ids = Object.keys(cart).filter(function (id) {
      return cart[id] > 0 && products[id];
    });

    if (ids.length === 0) {
      itemsEl.innerHTML = '<p style="color:var(--kat-gray-500);">Your order is empty.</p>';
      if (totalsEl) totalsEl.innerHTML = '';
      return;
    }

    var html = '';
    var total = 0;

    ids.forEach(function (id) {
      var p = products[id];
      var qty = cart[id];
      var subtotal = p.price * qty;
      total += subtotal;

      html +=
        '<div class="shop-cart-item">' +
          '<span class="shop-cart-item-name" title="' + escapeHtml(p.name) + '">' + escapeHtml(p.name) + '</span>' +
          '<span class="shop-cart-item-qty">× ' + qty + '</span>' +
          '<span class="shop-cart-item-price">UGX ' + formatNumber(subtotal) + '</span>' +
        '</div>';
    });

    itemsEl.innerHTML = html;

    if (totalsEl) {
      totalsEl.innerHTML =
        '<div class="shop-cart-total">' +
          '<span>Total</span>' +
          '<span>UGX ' + formatNumber(total) + '</span>' +
        '</div>';
    }
  }

  /* =========================================================
     MODAL — WIRE UP
     ========================================================= */

  if (cartBtn) cartBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!confirm('Clear your entire order?')) return;
      cart = {};
      saveCart();
      cards.forEach(function (card) {
        updateCard(card.getAttribute('data-product-id'));
      });
      updateCartButton();
      closeModal();
    });
  }

  /* =========================================================
     ORDER MESSAGE BUILDER
     ========================================================= */

  function buildOrderMessage() {
    var ids = Object.keys(cart).filter(function (id) {
      return cart[id] > 0 && products[id];
    });
    if (ids.length === 0) return '';

    var lines = [];
    lines.push('Hello Katikamu SDA SS!');
    lines.push('');
    lines.push('I would like to place the following order from the school shop:');
    lines.push('');

    var total = 0;
    ids.forEach(function (id) {
      var p = products[id];
      var qty = cart[id];
      var subtotal = p.price * qty;
      total += subtotal;
      lines.push('• ' + p.name + ' × ' + qty + ' = UGX ' + formatNumber(subtotal));
    });

    lines.push('');
    lines.push('Total: UGX ' + formatNumber(total));
    lines.push('');

    var name = nameInput && nameInput.value.trim();
    var cls = classInput && classInput.value.trim();

    if (name) lines.push('Name: ' + name);
    if (cls) lines.push('Class: ' + cls);
    if (name || cls) lines.push('');

    lines.push('Please confirm availability and payment details.');
    lines.push('Thank you!');

    return lines.join('\n');
  }

  /* =========================================================
     SEND — WhatsApp
     ========================================================= */

  if (waBtn) {
    waBtn.addEventListener('click', function () {
      var message = buildOrderMessage();
      if (!message) return;
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message);
      window.open(url, '_blank', 'noopener');
    });
  }

  /* =========================================================
     SEND — Email
     ========================================================= */

  if (emailBtn) {
    emailBtn.addEventListener('click', function () {
      var message = buildOrderMessage();
      if (!message) return;
      var subject = 'School Shop Order — Katikamu SDA SS';
      var url = 'mailto:' + EMAIL_TO
              + '?subject=' + encodeURIComponent(subject)
              + '&body=' + encodeURIComponent(message);
      window.location.href = url;
    });
  }

})();