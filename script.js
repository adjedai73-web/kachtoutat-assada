/* ═══════════════════════════════════════════════════════════════
   KACHTOUTAT ASSADA — script.js
   Branch selection, order system, WhatsApp routing, animations
   ═══════════════════════════════════════════════════════════════ */

'use strict';

/* ── BRANCH DATA ── */
const BRANCHES = {
  rouiba: {
    name: 'رويبة',
    nameAr: 'فرع رويبة',
    phone1: '+213555000001',
    phone2: '+213555000002',
    wa1: '213555000001',
    wa2: '213555000002',
    mapsUrl: 'https://maps.google.com/?q=Rouiba,Algeria',
  },
  mostaganem: {
    name: 'مستغانم',
    nameAr: 'فرع مستغانم',
    phone1: '+213555000003',
    phone2: '+213555000004',
    wa1: '213555000003',
    wa2: '213555000004',
    mapsUrl: 'https://maps.google.com/?q=Mostaganem,Algeria',
  }
};

/* ── APP STATE ── */
const state = {
  selectedBranch: null,
  selectedProduct: null,
  selectedPrice: 0,
  quantity: 1,
};

/* ════════════════════════════════════════════
   BRANCH SELECTOR
════════════════════════════════════════════ */
function selectBranch(branchKey) {
  state.selectedBranch = branchKey || null;

  // Update card active states
  document.querySelectorAll('.branch-card').forEach(card => {
    card.classList.toggle('active', card.dataset.branch === branchKey);
  });

  // Update status bar
  const statusBar = document.getElementById('branch-status-bar');
  if (branchKey && BRANCHES[branchKey]) {
    const branch = BRANCHES[branchKey];
    statusBar.innerHTML = `
      <div class="status-icon">✅</div>
      <p>تم تحديد <strong>${branch.nameAr}</strong> — واتساب وجوجل ماب جاهزين!</p>
    `;
    statusBar.classList.add('selected');
  } else {
    statusBar.innerHTML = `
      <div class="status-icon">👆</div>
      <p>اختر فرعك من القائمة وراح نوجّهك مباشرة!</p>
    `;
    statusBar.classList.remove('selected');
  }

  // Update form branch display
  const branchDisplayText = document.getElementById('branch-display-text');
  const formBranchName = document.getElementById('form-branch-name');
  const summaryBranch = document.getElementById('summary-branch');

  if (branchKey && BRANCHES[branchKey]) {
    const b = BRANCHES[branchKey];
    branchDisplayText.textContent = b.nameAr;
    formBranchName.textContent = b.nameAr;
    summaryBranch.textContent = b.nameAr;
  } else {
    branchDisplayText.textContent = 'لم تختر فرعاً بعد';
    formBranchName.textContent = 'المحدد';
    summaryBranch.textContent = '—';
  }

  // Update floating WhatsApp button
  if (branchKey && BRANCHES[branchKey]) {
    const link = document.getElementById('float-wa-link');
    link.href = `https://wa.me/${BRANCHES[branchKey].wa1}`;
  }

  updateOrderPreview();
}

/* ════════════════════════════════════════════
   PRODUCT → ORDER
════════════════════════════════════════════ */
function addToOrder(productName, price, btn) {
  state.selectedProduct = productName;
  state.selectedPrice = price;

  // Set product in form select
  const select = document.getElementById('f-product');
  for (let opt of select.options) {
    if (opt.value === productName) {
      opt.selected = true;
      break;
    }
  }

  // Button animation
  const card = btn.closest('.product-card');
  card.classList.add('cart-pop');
  card.addEventListener('animationend', () => card.classList.remove('cart-pop'), { once: true });

  btn.classList.add('adding');
  btn.querySelector('.btn-text').textContent = '✓ تمت الإضافة';
  btn.classList.add('added');
  setTimeout(() => {
    btn.classList.remove('adding', 'added');
    btn.querySelector('.btn-text').textContent = 'أضف للطلب';
  }, 1800);

  updateOrderPreview();
  showToast(`✅ تمت إضافة "${productName}" للطلب!`, 'success');

  // Scroll to order form smoothly
  setTimeout(() => {
    document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 500);
}

/* ════════════════════════════════════════════
   QUANTITY CONTROL
════════════════════════════════════════════ */
function changeQty(delta) {
  const input = document.getElementById('f-qty');
  let val = parseInt(input.value) || 1;
  val = Math.max(1, Math.min(99, val + delta));
  input.value = val;
  state.quantity = val;
  updateOrderPreview();
}

// Listen to manual qty changes
document.addEventListener('DOMContentLoaded', () => {
  const qtyInput = document.getElementById('f-qty');
  if (qtyInput) {
    qtyInput.addEventListener('input', () => {
      state.quantity = parseInt(qtyInput.value) || 1;
      updateOrderPreview();
    });
  }

  // Watch product select change
  const productSelect = document.getElementById('f-product');
  if (productSelect) {
    productSelect.addEventListener('change', (e) => {
      state.selectedProduct = e.target.value;
      updateOrderPreview();
    });
  }

  // Init scroll effects
  initScrollEffects();
  initHeaderScroll();
  initRevealOnScroll();
});

/* ════════════════════════════════════════════
   ORDER PREVIEW (LIVE)
════════════════════════════════════════════ */
function updateOrderPreview() {
  const name    = document.getElementById('f-name')?.value || '';
  const phone   = document.getElementById('f-phone')?.value || '';
  const wilaya  = document.getElementById('f-wilaya')?.value || '';
  const address = document.getElementById('f-address')?.value || '';
  const product = document.getElementById('f-product')?.value || state.selectedProduct || '';
  const qty     = parseInt(document.getElementById('f-qty')?.value) || 1;
  const notes   = document.getElementById('f-notes')?.value || '';
  const branch  = state.selectedBranch ? BRANCHES[state.selectedBranch]?.nameAr : '—';

  // Update summary
  document.getElementById('summary-product').textContent = product || '—';
  document.getElementById('summary-qty').textContent = qty;

  const total = state.selectedPrice > 0
    ? `${(state.selectedPrice * qty).toLocaleString('ar-DZ')} دج`
    : '— دج';
  document.getElementById('summary-price').textContent = total;

  // WhatsApp message preview
  const msgLines = [
    '🍬 *طلب جديد – قشطوطة السعادة*',
    '━━━━━━━━━━━━━━━',
    `👤 الاسم: ${name || '...'}`,
    `📱 الهاتف: ${phone || '...'}`,
    `🗺️ الولاية: ${wilaya || '...'}`,
    `🏠 العنوان: ${address || '...'}`,
    `🍬 المنتج: ${product || '...'}`,
    `🔢 الكمية: ${qty}`,
    `🏪 الفرع: ${branch}`,
    notes ? `💬 ملاحظات: ${notes}` : '',
    '━━━━━━━━━━━━━━━',
    '✅ شكراً لاختياركم قشطوطة السعادة!',
  ].filter(Boolean).join('\n');

  document.getElementById('preview-message').textContent = msgLines;
}

// Live-update preview on form changes
document.addEventListener('input', (e) => {
  const ids = ['f-name', 'f-phone', 'f-wilaya', 'f-address', 'f-product', 'f-qty', 'f-notes'];
  if (ids.includes(e.target.id)) updateOrderPreview();
});
document.addEventListener('change', (e) => {
  const ids = ['f-wilaya', 'f-product'];
  if (ids.includes(e.target.id)) updateOrderPreview();
});

/* ════════════════════════════════════════════
   SUBMIT ORDER → WHATSAPP
════════════════════════════════════════════ */
function submitOrder() {
  const name    = document.getElementById('f-name').value.trim();
  const phone   = document.getElementById('f-phone').value.trim();
  const wilaya  = document.getElementById('f-wilaya').value;
  const address = document.getElementById('f-address').value.trim();
  const product = document.getElementById('f-product').value;
  const qty     = parseInt(document.getElementById('f-qty').value) || 1;
  const notes   = document.getElementById('f-notes').value.trim();

  // Validation
  if (!name)    { showToast('❌ من فضلك أدخل اسمك', 'error'); highlightField('f-name'); return; }
  if (!phone)   { showToast('❌ من فضلك أدخل رقم هاتفك', 'error'); highlightField('f-phone'); return; }
  if (!wilaya)  { showToast('❌ من فضلك اختر ولايتك', 'error'); highlightField('f-wilaya'); return; }
  if (!address) { showToast('❌ من فضلك أدخل عنوانك', 'error'); highlightField('f-address'); return; }
  if (!product) { showToast('❌ من فضلك اختر المنتج', 'error'); highlightField('f-product'); return; }

  if (!state.selectedBranch) {
    showToast('❌ من فضلك اختر الفرع أولاً', 'error');
    document.getElementById('branches').scrollIntoView({ behavior: 'smooth' });
    return;
  }

  const branch = BRANCHES[state.selectedBranch];
  const branchName = branch.nameAr;

  const message = [
    '🍬 *طلب جديد – قشطوطة السعادة*',
    '━━━━━━━━━━━━━━━',
    `👤 الاسم: ${name}`,
    `📱 الهاتف: ${phone}`,
    `🗺️ الولاية: ${wilaya}`,
    `🏠 العنوان: ${address}`,
    `🍬 المنتج: ${product}`,
    `🔢 الكمية: ${qty}`,
    `🏪 الفرع: ${branchName}`,
    notes ? `💬 ملاحظات: ${notes}` : '',
    '━━━━━━━━━━━━━━━',
    '✅ شكراً لاختياركم قشطوطة السعادة!',
  ].filter(Boolean).join('\n');

  const encodedMsg = encodeURIComponent(message);
  const waUrl = `https://wa.me/${branch.wa1}?text=${encodedMsg}`;

  showToast('✅ جاري إرسال طلبك...', 'success');
  setTimeout(() => window.open(waUrl, '_blank'), 600);
}

/* ════════════════════════════════════════════
   MOBILE NAV
════════════════════════════════════════════ */
document.getElementById('hamburger')?.addEventListener('click', toggleMobileNav);

function toggleMobileNav() {
  const ham = document.getElementById('hamburger');
  const nav = document.getElementById('mobile-nav');
  ham.classList.toggle('active');
  nav.classList.toggle('open');
}

function closeMobileNav() {
  document.getElementById('hamburger')?.classList.remove('active');
  document.getElementById('mobile-nav')?.classList.remove('open');
}

/* ════════════════════════════════════════════
   HEADER SCROLL
════════════════════════════════════════════ */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    lastY = y;
  }, { passive: true });
}

/* ════════════════════════════════════════════
   REVEAL ON SCROLL
════════════════════════════════════════════ */
function initRevealOnScroll() {
  // Add reveal class to elements
  const targets = [
    '.branch-selector-widget',
    '.product-card',
    '.map-card',
    '.contact-card',
    '.order-form-card',
    '.order-summary-wrap',
    '.section-header',
    '.hero-stats',
  ];

  targets.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      if (i > 0 && i < 5) el.classList.add(`reveal-delay-${i}`);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ════════════════════════════════════════════
   SMOOTH SCROLL
════════════════════════════════════════════ */
function initScrollEffects() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ════════════════════════════════════════════
   TOAST NOTIFICATION
════════════════════════════════════════════ */
let toastTimer = null;
function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* ════════════════════════════════════════════
   FIELD HIGHLIGHT (validation)
════════════════════════════════════════════ */
function highlightField(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.borderColor = 'var(--candy-pink)';
  el.style.boxShadow = '0 0 0 3px rgba(255,61,119,0.2)';
  el.focus();
  setTimeout(() => {
    el.style.borderColor = '';
    el.style.boxShadow = '';
  }, 2000);
}

/* ════════════════════════════════════════════
   PRODUCT CARDS → SYNC SELECT
════════════════════════════════════════════ */
// Sync prices map
const PRODUCT_PRICES = {
  'صندوق الشوكولاتة الفاخر': 1500,
  'علبة الحلويات المشكّلة': 1200,
  'حقيبة المفاجأة الحلوة': 800,
  'علبة النوغا الكلاسيكية': 950,
  'باقة الكيك المنزلي': 1800,
  'طبق العرس الفاخر': 3500,
};

document.addEventListener('DOMContentLoaded', () => {
  const productSelect = document.getElementById('f-product');
  if (productSelect) {
    productSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      state.selectedProduct = val;
      state.selectedPrice = PRODUCT_PRICES[val] || 0;
      updateOrderPreview();
    });
  }
});
