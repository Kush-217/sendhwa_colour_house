/**
 * SENDHWA COLOUR HOUSE — Complete Paint Retail SaaS Controller
 * Asian Paints · British Paints · Esdee Paints · Sundries & General
 */
(function () {
  'use strict';

  const S = window.PaintStore;
  const D = window.PAINT_DATA;
  const C = window.LuxuryCharts;
  const QR = window.LuxuryQR;

  const VIEW_META = {
    shop: { crumb: 'Showroom · Catalog', title: 'Paint Storefront' },
    billing: { crumb: 'Showroom · POS', title: 'Billing & Cart' },
    pricelist: { crumb: 'Showroom · Pricing', title: 'Master Price List' },
    orders: { crumb: 'Operations · Ledger', title: 'Orders & Invoices' },
    customers: { crumb: 'Operations · CRM', title: 'Clients & Contractors' },
    qrhub: { crumb: 'Operations · Payments', title: 'Payment QR Hub' },
    analytics: { crumb: 'Intelligence · BI', title: 'Sales Analytics' },
    plans: { crumb: 'Account · Subscription', title: 'Plans & Billing' },
    settings: { crumb: 'Account · Workspace', title: 'Store Settings' },
  };

  const ui = {
    activeView: 'shop',
    shopBrand: 'All',
    shopCategory: 'All',
    shopSearch: '',
    shopSort: 'brand',
    shopPage: 1,
    shopPerPage: 24,
    selectedVariant: {}, // familyKey -> productId
    priceBrand: 'All',
    priceCategory: 'All',
    priceStatus: 'All', // 'All' | 'Priced' | 'Pending'
    priceSearch: '',
    pricePage: 1,
    pricePerPage: 40,
    orderSearch: '',
    orderFilterStatus: 'All',
    orderFilterMethod: 'All',
    customerSearch: '',
    analyticsRange: '30d',
    qrTestAmount: 4500,
  };

  // ---------- Helpers ----------
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function initials(name) {
    return String(name || 'SC').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'SC';
  }

  function brandClass(brand) {
    if (brand === 'Asian Paints') return 'brand-ap';
    if (brand === 'British Paints') return 'brand-bp';
    if (brand === 'Esdee Paints') return 'brand-ed';
    return 'brand-sg';
  }

  function brandShort(brand) {
    if (brand === 'Asian Paints') return 'AP';
    if (brand === 'British Paints') return 'BP';
    if (brand === 'Esdee Paints') return 'ED';
    return 'SG';
  }

  function paintPlaceholderHTML(brand, name, sub = '') {
    const cls = brandClass(brand);
    const colors = {
      'brand-ap': ['#FBF1EE', '#B53822'],
      'brand-bp': ['#EEF2FB', '#1E3F8A'],
      'brand-ed': ['#F4F0E6', '#886839'],
      'brand-sg': ['#F1F1EF', '#4B4A46'],
    }[cls];
    return `
      <div class="media-placeholder" style="background:linear-gradient(145deg,#FFFFFF 0%,${colors[0]} 100%);">
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="${colors[1]}" stroke-width="1.35" style="opacity:0.86;margin-bottom:8px;">
          <path d="M5 7h14v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V7Z"/>
          <path d="M4 7h16"/>
          <path d="M5 9c-2 0-2 5 0 5"/>
          <path d="M19 9c2 0 2 5 0 5"/>
          <path d="M9 11h6"/>
        </svg>
        <div style="font-family:var(--font-serif);font-size:17px;font-weight:600;color:${colors[1]};line-height:1.15;max-width:160px;">${esc(brandShort(brand))}</div>
        <div class="media-placeholder-cat" style="margin-top:4px;font-size:9px;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(sub || name)}</div>
      </div>
    `;
  }

  function productMediaHTML(p, fallbackSub = '') {
    if (p && p.image) {
      return `<img src="${esc(p.image)}" alt="${esc(p.brand)} ${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" data-fallback-brand="${esc(p.brand)}" data-fallback-name="${esc(p.name)}" data-fallback-sub="${esc(fallbackSub || p.category)}" onerror="window.__paintImgFallback(this)" />`;
    }
    return paintPlaceholderHTML(p ? p.brand : 'Sundries / General', p ? p.name : '', fallbackSub || (p ? p.subCategory : ''));
  }

  window.__paintImgFallback = function (img) {
    const brand = img.getAttribute('data-fallback-brand') || 'Sundries / General';
    const name = img.getAttribute('data-fallback-name') || '';
    const sub = img.getAttribute('data-fallback-sub') || '';
    const wrap = document.createElement('div');
    wrap.style.width = '100%';
    wrap.style.height = '100%';
    wrap.innerHTML = paintPlaceholderHTML(brand, name, sub);
    if (img.parentNode) img.parentNode.replaceChild(wrap.firstElementChild, img);
  };

  function thumbHTML(p, cls = 'thumb') {
    if (p && p.image) {
      return `<img src="${esc(p.image)}" alt="${esc(p.name)}" class="${cls} thumb-paint" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none';" />`;
    }
    return `<div class="${cls} thumb-placeholder">${esc(brandShort(p ? p.brand : 'SG'))}</div>`;
  }

  function toast(msg) {
    const host = document.getElementById('toast-container');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function openModal(title, bodyHtml, small = false) {
    const box = document.getElementById('modal-box');
    box.className = small ? 'modal modal-sm' : 'modal';
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('modal-backdrop').classList.add('open');
  }

  function closeModal() { document.getElementById('modal-backdrop').classList.remove('open'); }

  function openDrawer() {
    renderDrawer();
    document.getElementById('bag-drawer').classList.add('open');
    document.getElementById('drawer-backdrop').classList.add('open');
  }

  function closeDrawer() {
    document.getElementById('bag-drawer').classList.remove('open');
    document.getElementById('drawer-backdrop').classList.remove('open');
  }

  const CUSTOMER_VIEWS = ['shop', 'billing'];

  function switchView(view) {
    if (!VIEW_META[view]) return;
    if (!S.isOwnerMode() && !CUSTOMER_VIEWS.includes(view)) {
      openOwnerPinModal(view);
      return;
    }
    ui.activeView = view;
    document.querySelectorAll('.view-panel').forEach((el) => el.classList.toggle('active', el.id === `view-${view}`));
    document.querySelectorAll('.rail-link').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
    document.getElementById('topbar-crumb').textContent = S.isOwnerMode() ? VIEW_META[view].crumb : 'Customer Showroom';
    document.getElementById('topbar-title').textContent = VIEW_META[view].title;
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('open');
    renderActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openOwnerPinModal(targetView = null) {
    const isDefault = !!S.access.pinIsDefault;
    openModal('Unlock Administration Mode', `
      <form id="pin-unlock-form">
        <p style="font-size:13px;color:var(--muted);margin:0 0 16px;text-align:center;">
          Enter your Administration PIN to edit prices, add new products, apply discounts, or view analytics.
        </p>
        <input id="pin-input" class="pin-pad-input" type="password" inputmode="numeric" maxlength="8" placeholder="••••" autocomplete="off" required autofocus />
        <div class="pin-error" id="pin-error"></div>
        ${isDefault ? `<div style="font-size:11px;color:var(--gold-dark);background:var(--gold-soft);padding:7px 10px;border-radius:8px;text-align:center;margin:6px 0 14px;">Default PIN is <strong>1234</strong> — you can change it anytime in Store Settings.</div>` : ''}
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button class="btn btn-outline" type="button" id="pin-cancel" style="flex:1;">Stay in Customer Mode</button>
          <button class="btn btn-primary" type="submit" style="flex:1;">Unlock Mode</button>
        </div>
      </form>
    `, true);
    const inp = document.getElementById('pin-input');
    setTimeout(() => inp && inp.focus(), 60);
    document.getElementById('pin-cancel').onclick = closeModal;
    document.getElementById('pin-unlock-form').onsubmit = (e) => {
      e.preventDefault();
      if (S.enterOwnerMode(inp.value)) {
        closeModal();
        toast('Administration Mode unlocked — editing enabled');
        if (targetView) switchView(targetView);
      } else {
        document.getElementById('pin-error').textContent = 'Incorrect PIN. Please try again.';
        inp.value = '';
        inp.focus();
      }
    };
  }

  function switchToCustomerMode() {
    S.enterCustomerMode();
    if (!CUSTOMER_VIEWS.includes(ui.activeView)) {
      ui.activeView = 'shop';
    }
    toast('Switched to Customer Mode — prices & settings locked');
    renderAll();
  }

  function handleQrImageUpload(file) {
    if (!file || !file.type.startsWith('image/')) { toast('Please select a PNG, JPG, or WEBP QR image.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 720 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const ok = S.updateSettings({ customQrDataUrl: dataUrl, customQrFilename: file.name, qrMode: 'custom' });
        toast(ok ? 'Payment QR saved & active on every bill!' : 'Image too large — try a smaller screenshot.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function buildQrMarkup(amount, invoiceNo, sizePx = 168) {
    const s = S.ws.settings;
    if (s.qrMode === 'custom' && s.customQrDataUrl) {
      return {
        html: `<img src="${esc(s.customQrDataUrl)}" alt="Store Payment QR" style="width:${sizePx}px;height:${sizePx}px;object-fit:contain;" />`,
        label: `<strong>Your Uploaded QR</strong> · ${esc(s.customQrFilename || 'Active')}`,
      };
    }
    if (s.upiId) {
      const uri = S.buildUpiUri(amount, invoiceNo);
      try {
        return {
          html: QR.toSVG(uri, { size: sizePx, margin: 2 }),
          label: `<strong>${esc(s.upiId)}</strong> · Auto amount ${S.formatMoney(amount)}`,
          uri,
        };
      } catch (_e) {}
    }
    return {
      html: `<div class="qr-caption" style="padding:18px;">Upload your payment QR or enter your UPI ID in <strong>Payment QR Hub</strong>.</div>`,
      label: 'Awaiting your payment QR',
    };
  }

  function addOrSetRate(productId) {
    const p = S.getProduct(productId);
    if (!p) return;
    if (p.price > 0) {
      S.addToCart(p.id, 1);
      toast(`${p.name} (${p.packSize}) added to bill`);
      return;
    }
    if (!S.isOwnerMode()) {
      toast('Rate pending — please ask store staff for the price.');
      return;
    }
    openModal(`Set Price · ${p.packSize}`, `
      <form id="quick-rate-form" class="form-grid">
        <div class="field full">
          <div style="font-size:13px;font-weight:600;">${esc(p.brand)} — ${esc(p.name)}</div>
          <div style="font-size:11.5px;color:var(--muted);">${esc(p.sku)} · ${esc(p.packSize)} · ${esc(p.base)}</div>
        </div>
        <div class="field">
          <label for="qr-sell">Your Selling Price (₹)</label>
          <input id="qr-sell" class="input" type="number" min="1" step="0.5" required placeholder="e.g. 2150" autofocus />
        </div>
        <div class="field">
          <label for="qr-mrp">MRP (₹, optional)</label>
          <input id="qr-mrp" class="input" type="number" min="0" step="0.5" placeholder="e.g. 2400" />
        </div>
        <div class="field full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button class="btn btn-outline" type="button" id="qr-cancel">Cancel</button>
          <button class="btn btn-primary" type="submit">Save Price &amp; Add to Bill</button>
        </div>
      </form>
    `, true);
    document.getElementById('qr-cancel').onclick = closeModal;
    document.getElementById('quick-rate-form').onsubmit = (e) => {
      e.preventDefault();
      const sell = Math.max(0, Number(document.getElementById('qr-sell').value) || 0);
      const mrp = Math.max(0, Number(document.getElementById('qr-mrp').value) || 0);
      S.updateProduct(p.id, { price: sell, mrp: mrp || sell });
      S.addToCart(p.id, 1);
      closeModal();
      toast(`Saved ${S.formatMoney(sell)} & added ${p.name} (${p.packSize}) to bill!`);
    };
  }

  // ---------- Chrome ----------
  function renderChrome() {
    const ws = S.ws;
    const isOwner = S.isOwnerMode();
    const fams = S.getProductFamilies();
    const bill = S.computeBill();
    const plan = S.getPlan();
    const sess = S.session;

    document.body.classList.toggle('mode-customer', !isOwner);
    if (!isOwner && !CUSTOMER_VIEWS.includes(ui.activeView)) {
      ui.activeView = 'shop';
    }
    document.querySelectorAll('.view-panel').forEach((el) => el.classList.toggle('active', el.id === `view-${ui.activeView}`));
    document.querySelectorAll('.rail-link').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === ui.activeView));
    const meta = VIEW_META[ui.activeView] || VIEW_META.shop;
    document.getElementById('topbar-crumb').textContent = isOwner ? meta.crumb : 'Customer Showroom';
    document.getElementById('topbar-title').textContent = meta.title;

    const btnOwn = document.getElementById('mode-btn-owner');
    const btnCus = document.getElementById('mode-btn-customer');
    if (btnOwn && btnCus) {
      btnOwn.classList.toggle('active-owner', isOwner);
      btnCus.classList.toggle('active-customer', !isOwner);
    }

    document.getElementById('ws-monogram').textContent = initials(ws.settings.storeName);
    document.getElementById('ws-name').textContent = ws.settings.storeName;
    document.getElementById('ws-branch').textContent = isOwner ? (ws.settings.branchLabel || 'Flagship') : 'Customer Mode · View Only';

    document.getElementById('nav-count-products').textContent = fams.length;
    document.getElementById('nav-count-skus').textContent = ws.products.length;
    document.getElementById('nav-count-cart').textContent = bill.itemCount;
    document.getElementById('nav-count-orders').textContent = ws.orders.length;
    document.getElementById('header-bag-count').textContent = bill.itemCount;
    document.getElementById('header-bag-total').textContent = S.formatMoney(bill.netTotal);

    document.getElementById('sidebar-plan-name').textContent = plan.name;
    document.getElementById('sidebar-plan-sub').textContent = `${S.subscription.status} · ${S.subscription.billingCycle === 'annual' ? 'Annual' : 'Monthly'}`;

    document.getElementById('profile-avatar').textContent = isOwner ? initials(sess.userName) : 'CU';
    document.getElementById('profile-name').textContent = isOwner ? sess.userName : 'Customer Display';
    document.getElementById('profile-role').textContent = isOwner ? `${sess.role} · Edit Unlocked` : 'Prices Locked · Read-Only';
    document.getElementById('auth-screen').classList.toggle('open', !sess.signedIn);

    const pricedCount = ws.products.filter((p) => p.price > 0).length;
    document.getElementById('bell-dot').style.display = (!ws.settings.customQrDataUrl || pricedCount === 0) ? 'block' : 'none';

    const dd = document.getElementById('ws-dropdown');
    dd.innerHTML = `
      <div class="cmd-group-title" style="color:var(--rail-muted);">Store Branches</div>
      ${S.workspaces.map((w) => `
        <button class="ws-opt ${w.id === ws.id ? 'active' : ''}" data-switch-ws="${esc(w.id)}" type="button">
          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            <strong style="display:block;font-size:12.5px;">${esc(w.settings.storeName)}</strong>
            <span style="font-size:10.5px;opacity:0.7;">${esc(w.settings.branchLabel || 'Branch')} · ${w.products.length} SKUs</span>
          </span>
          ${w.id === ws.id ? '<span>●</span>' : ''}
        </button>
      `).join('')}
      <hr class="ws-opt-sep" />
      <button class="ws-opt" id="btn-open-new-ws" type="button" style="color:var(--gold-bright);">+ Create New Branch Workspace</button>
    `;
    dd.querySelectorAll('[data-switch-ws]').forEach((b) => {
      b.onclick = () => { S.switchWorkspace(b.dataset.switchWs); dd.classList.remove('open'); toast(`Switched to ${S.ws.settings.storeName}`); };
    });
    const nw = document.getElementById('btn-open-new-ws');
    if (nw) nw.onclick = () => { dd.classList.remove('open'); openNewWorkspaceModal(); };
  }

  function renderNotifications() {
    const ws = S.ws;
    const pop = document.getElementById('notif-popover');
    const priced = ws.products.filter((p) => p.price > 0).length;
    const hasQr = !!ws.settings.customQrDataUrl || !!ws.settings.upiId;
    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="font-size:13px;">Showroom Checklist</strong>
        <span class="status-chip status-gold">${esc(S.getPlan().name)}</span>
      </div>
      <div class="notif-row">
        <div style="width:8px;height:8px;border-radius:50%;background:${priced ? 'var(--ok)' : 'var(--gold)'};margin-top:5px;flex-shrink:0;"></div>
        <div>
          <strong>Pricing: ${priced} / ${ws.products.length} SKUs priced</strong>
          <div style="color:var(--muted);">${priced ? 'Edit or bulk-paste rates anytime.' : 'Paste your rates in Master Price List or load sample preview rates.'}</div>
          <button class="btn btn-ghost btn-sm" data-goto="pricelist" type="button" style="padding-left:0;">Open Price List →</button>
        </div>
      </div>
      <div class="notif-row">
        <div style="width:8px;height:8px;border-radius:50%;background:${hasQr ? 'var(--ok)' : '#C4523A'};margin-top:5px;flex-shrink:0;"></div>
        <div>
          <strong>Payment QR: ${hasQr ? 'Configured' : 'Pending Upload'}</strong>
          <div style="color:var(--muted);">${hasQr ? 'Ready for instant customer scanning.' : 'Upload your store QR screenshot or enter your UPI ID.'}</div>
          <button class="btn btn-ghost btn-sm" data-goto="qrhub" type="button" style="padding-left:0;">Open Payment QR Hub →</button>
        </div>
      </div>
    `;
    pop.querySelectorAll('[data-goto]').forEach((b) => { b.onclick = () => { pop.classList.remove('open'); switchView(b.dataset.goto); }; });
  }

  function renderGlobalSearch(query) {
    const box = document.getElementById('cmd-results');
    const q = query.trim().toLowerCase();
    if (!q) { box.classList.remove('open'); return; }
    const ws = S.ws;
    const isOwner = S.isOwnerMode();
    const prods = ws.products.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.packSize.toLowerCase().includes(q)).slice(0, 6);
    const ords = isOwner ? ws.orders.filter((o) => o.invoiceNo.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)).slice(0, 3) : [];
    if (!prods.length && !ords.length) {
      box.innerHTML = `<div style="padding:14px;text-align:center;color:var(--muted);font-size:12.5px;">No matches for "${esc(query)}"</div>`;
      box.classList.add('open');
      return;
    }
    box.innerHTML = `
      ${prods.length ? `<div class="cmd-group-title">Paint SKUs</div>` + prods.map((p) => `
        <button class="cmd-item" data-cmd-add="${esc(p.id)}" type="button">
          <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong>${esc(p.name)}</strong> <span style="color:var(--muted);font-size:11px;">· ${esc(p.packSize)} · ${esc(brandShort(p.brand))}</span></span>
          <span style="color:var(--gold-dark);font-weight:600;white-space:nowrap;">${p.price > 0 ? S.formatMoney(p.price) : (isOwner ? 'Set ₹' : 'Ask')} ${p.price > 0 || isOwner ? '+' : ''}</span>
        </button>`).join('') : ''}
      ${ords.length ? `<div class="cmd-group-title">Invoices</div>` + ords.map((o) => `
        <button class="cmd-item" data-cmd-ord="${esc(o.id)}" type="button">
          <span><strong>${esc(o.invoiceNo)}</strong> · ${esc(o.customerName)}</span>
          <strong>${S.formatMoney(o.netTotal)}</strong>
        </button>`).join('') : ''}
    `;
    box.classList.add('open');
    box.querySelectorAll('[data-cmd-add]').forEach((b) => {
      b.onclick = () => {
        box.classList.remove('open');
        document.getElementById('global-search').value = '';
        addOrSetRate(b.dataset.cmdAdd);
      };
    });
    box.querySelectorAll('[data-cmd-ord]').forEach((b) => {
      b.onclick = () => {
        box.classList.remove('open');
        document.getElementById('global-search').value = '';
        const o = S.ws.orders.find((x) => x.id === b.dataset.cmdOrd);
        if (o) openInvoiceModal(o);
      };
    });
  }

  // ---------- View 1: Paint Storefront ----------
  function renderShop() {
    const el = document.getElementById('view-shop');
    const ws = S.ws;
    const isOwner = S.isOwnerMode();
    const allFamilies = S.getProductFamilies();
    const pricedSkus = ws.products.filter((p) => p.price > 0).length;

    const brandCounts = {};
    ws.products.forEach((p) => { brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1; });
    const heroImages = allFamilies.filter((f) => f.image).slice(0, 4);

    let filtered = allFamilies.filter((f) => {
      const bOk = ui.shopBrand === 'All' || f.brand === ui.shopBrand;
      const cOk = ui.shopCategory === 'All' || f.category === ui.shopCategory;
      const q = ui.shopSearch.trim().toLowerCase();
      const qOk = !q || f.name.toLowerCase().includes(q) || f.brand.toLowerCase().includes(q) || f.category.toLowerCase().includes(q) || f.subCategory.toLowerCase().includes(q) || f.variants.some((v) => v.sku.toLowerCase().includes(q));
      return bOk && cOk && qOk;
    });

    if (ui.shopSort === 'brand') filtered.sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
    else if (ui.shopSort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (ui.shopSort === 'images') filtered.sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0));

    const totalPages = Math.max(1, Math.ceil(filtered.length / ui.shopPerPage));
    if (ui.shopPage > totalPages) ui.shopPage = 1;
    const start = (ui.shopPage - 1) * ui.shopPerPage;
    const pageItems = filtered.slice(start, start + ui.shopPerPage);

    const cartMap = Object.fromEntries(ws.cart.map((c) => [c.productId, c.qty]));

    el.innerHTML = `
      <div class="hero-banner">
        <div class="hero-content">
          <div class="eyebrow">${esc(ws.settings.storeName)} · Sendhwa</div>
          <h2 class="hero-title">Asian, British &amp; Esdee Paints — <em>billed effortlessly.</em></h2>
          <p class="hero-desc">Every product family &amp; pack size is already organized in one luxury showroom. Select pack size, add to bill, collect payment via your QR code, and manage every price from one master list.</p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="hero-billing" type="button">${isOwner ? 'Open Billing &amp; QR →' : 'View Cart &amp; Payment QR →'}</button>
            ${isOwner ? `
              <button class="btn btn-outline" id="hero-prices" type="button">Enter / Import Prices</button>
              <button class="btn btn-outline" id="hero-qr" type="button">Upload Payment QR</button>
              <button class="btn btn-outline" id="hero-customer-mode" type="button">Switch to Customer Mode</button>
            ` : `
              <button class="btn btn-outline" id="hero-unlock-owner" type="button">Administration Unlock</button>
            `}
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><strong>${allFamilies.length}</strong><span>Paint Products</span></div>
            <div class="hero-stat"><strong>${ws.products.length}</strong><span>Pack-Size SKUs</span></div>
            <div class="hero-stat"><strong>${pricedSkus}</strong><span>${isOwner ? 'Priced SKUs' : 'Available Rates'}</span></div>
          </div>
        </div>
        <div class="hero-collage">
          ${heroImages.length ? heroImages.map((f) => `<div class="hero-collage-tile"><img class="paint-tile" src="${esc(f.image)}" alt="${esc(f.name)}" referrerpolicy="no-referrer" /></div>`).join('') : ''}
        </div>
      </div>

      ${!isOwner ? `
        <div class="customer-mode-banner">
          <span><strong>Customer Showroom Mode</strong> — Browse Asian Paints, British Paints &amp; Esdee Paints, add items to your cart, and pay via QR at checkout. Prices are locked by store management.</span>
          <button class="btn btn-outline btn-sm" id="shop-unlock-banner" type="button">Administration Login</button>
        </div>
      ` : (pricedSkus === 0 ? `
        <div class="demo-banner">
          <span><strong>Your complete 381-SKU paint catalog is loaded with ₹ — (pending your rates).</strong> Edit prices anytime in Master Price List, paste from Excel, or preview with sample market rates.</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-gold btn-sm" id="shop-load-demo-rates" type="button">Preview with Sample Rates</button>
            <button class="btn btn-outline btn-sm" id="shop-open-bulk" type="button">Paste My Rates</button>
          </div>
        </div>
      ` : '')}

      <div class="brand-showcase-strip">
        ${D.BRANDS.map((b) => `
          <button class="brand-strip-card ${ui.shopBrand === b ? 'active' : ''}" data-brand-card="${esc(b)}" type="button">
            <div>
              <strong style="display:block;font-family:var(--font-serif);font-size:19px;">${esc(b)}</strong>
              <span style="font-size:11px;color:var(--muted);">${brandCounts[b] || 0} pack-size SKUs</span>
            </div>
            <span class="brand-tag ${brandClass(b)}"><span class="brand-dot"></span>${esc(brandShort(b))}</span>
          </button>
        `).join('')}
      </div>

      <div class="catalog-toolbar">
        <div class="filter-pills">
          <button class="pill ${ui.shopBrand === 'All' && ui.shopCategory === 'All' ? 'active' : ''}" id="shop-pill-all" type="button">All (${allFamilies.length})</button>
          ${D.CATEGORIES.map((c) => `<button class="pill ${ui.shopCategory === c ? 'active' : ''}" data-shop-cat="${esc(c)}" type="button">${esc(c.replace(' Paints', '').replace(' & Surface Fillers', '').replace(' & Designer Finishes', '').replace(' & Coatings', '').replace(' & Undercoats', '').replace(' & Repair', '').replace(', Solvents & Colorants', ''))}</button>`).join('')}
        </div>
        <div class="search-sort-group">
          <div class="input-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="shop-search-input" class="input input-search" type="search" placeholder="Search product, SKU, shade base..." value="${esc(ui.shopSearch)}" />
          </div>
          <select id="shop-sort-select" class="select select-pill">
            <option value="brand" ${ui.shopSort === 'brand' ? 'selected' : ''}>Sort: Brand</option>
            <option value="images" ${ui.shopSort === 'images' ? 'selected' : ''}>Sort: With Photos First</option>
            <option value="name" ${ui.shopSort === 'name' ? 'selected' : ''}>Sort: A–Z</option>
          </select>
        </div>
      </div>

      ${pageItems.length ? `
        <div class="product-grid">
          ${pageItems.map((fam) => {
            const selectedId = ui.selectedVariant[fam.familyKey] && fam.variants.some((v) => v.id === ui.selectedVariant[fam.familyKey])
              ? ui.selectedVariant[fam.familyKey]
              : fam.variants[0].id;
            const active = fam.variants.find((v) => v.id === selectedId) || fam.variants[0];
            const qty = cartMap[active.id] || 0;
            const off = S.discountPct(active.mrp, active.price);

            return `
              <article class="product-card">
                <div class="product-media" data-qv="${esc(active.id)}">
                  ${productMediaHTML(active, fam.subCategory)}
                  <div class="badge-row">
                    <span class="brand-tag ${brandClass(fam.brand)}"><span class="brand-dot"></span>${esc(fam.brand.replace(' Paints', ''))}</span>
                    ${off > 0 ? `<span class="badge badge-off">${off}% OFF</span>` : ''}
                  </div>
                  <button class="quick-view-chip" type="button" data-qv="${esc(active.id)}">Details</button>
                </div>
                <div class="product-body">
                  <div class="product-meta-top">
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(fam.subCategory)}</span>
                    <span class="product-sku">${esc(active.sku)}</span>
                  </div>
                  <h3 class="product-name" data-qv="${esc(active.id)}">${esc(fam.name)}</h3>
                  <p class="product-subtitle">Base: ${esc(active.base)} · GST ${active.gstRate}%</p>

                  <div class="pack-pills">
                    ${fam.variants.map((v) => `<button class="pack-pill ${v.id === active.id ? 'active' : ''}" data-pick-fam="${esc(fam.familyKey)}" data-pick-id="${esc(v.id)}" type="button">${esc(v.packSize)}</button>`).join('')}
                  </div>

                  <div class="price-row">
                    ${active.price > 0 ? `
                      <div>
                        <span class="price-main">${S.formatMoney(active.price)}</span>
                        ${active.mrp > active.price ? `<span class="price-mrp">${S.formatMoney(active.mrp)}</span>` : ''}
                      </div>
                      <span class="price-gst">${active.stock > 0 ? `${active.stock} in stock` : 'Stock 0'}</span>
                    ` : `
                      <span class="${isOwner ? 'price-unset' : 'price-locked-pill'}">${isOwner ? '₹ — Set Rate' : 'Ask Counter'}</span>
                      <span class="price-gst">${esc(active.packSize)}</span>
                    `}
                  </div>

                  ${qty > 0 ? `
                    <div class="stepper">
                      <button class="stepper-btn" data-dec="${esc(active.id)}" type="button">−</button>
                      <span class="stepper-val">${qty} × ${esc(active.packSize)}</span>
                      <button class="stepper-btn" data-inc="${esc(active.id)}" type="button">+</button>
                    </div>
                  ` : `
                    <button class="btn ${active.price > 0 || isOwner ? 'btn-primary' : 'btn-outline'} btn-block btn-sm" data-add="${esc(active.id)}" type="button" ${!isOwner && active.price <= 0 ? 'disabled style="opacity:0.65;cursor:not-allowed;"' : ''}>
                      ${active.price > 0 ? `+ Add ${esc(active.packSize)} to Bill` : (isOwner ? `+ Set Rate &amp; Add` : `Rate Pending at Counter`)}
                    </button>
                  `}
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <div class="pagination-bar">
          <span>Showing ${start + 1}–${Math.min(start + ui.shopPerPage, filtered.length)} of ${filtered.length} paint products</span>
          <div style="display:flex;gap:8px;align-items:center;">
            <button class="btn btn-outline btn-sm" id="shop-prev" type="button" ${ui.shopPage <= 1 ? 'disabled' : ''}>← Prev</button>
            <span>Page ${ui.shopPage} / ${totalPages}</span>
            <button class="btn btn-outline btn-sm" id="shop-next" type="button" ${ui.shopPage >= totalPages ? 'disabled' : ''}>Next →</button>
          </div>
        </div>
      ` : `<div class="card empty-state"><h3>No matching paints</h3><p>Try clearing your brand or category filter.</p><button class="btn btn-outline" id="shop-reset" type="button">Reset Filters</button></div>`}
    `;

    el.querySelector('#hero-billing').onclick = () => switchView('billing');
    const hp = el.querySelector('#hero-prices');
    if (hp) hp.onclick = () => switchView('pricelist');
    const hq = el.querySelector('#hero-qr');
    if (hq) hq.onclick = () => switchView('qrhub');
    const hcm = el.querySelector('#hero-customer-mode');
    if (hcm) hcm.onclick = () => switchToCustomerMode();
    const hu = el.querySelector('#hero-unlock-owner');
    if (hu) hu.onclick = () => openOwnerPinModal();
    const sb = el.querySelector('#shop-unlock-banner');
    if (sb) sb.onclick = () => openOwnerPinModal();
    const demoBtn = el.querySelector('#shop-load-demo-rates');
    if (demoBtn) demoBtn.onclick = () => { S.loadSampleDemoRates(); toast('Loaded sample market rates for preview (you can replace or reset anytime)'); };
    const bulkBtn = el.querySelector('#shop-open-bulk');
    if (bulkBtn) bulkBtn.onclick = () => openBulkImportModal();

    el.querySelectorAll('[data-brand-card]').forEach((b) => {
      b.onclick = () => {
        ui.shopBrand = ui.shopBrand === b.dataset.brandCard ? 'All' : b.dataset.brandCard;
        ui.shopPage = 1;
        renderShop();
      };
    });
    el.querySelector('#shop-pill-all').onclick = () => { ui.shopBrand = 'All'; ui.shopCategory = 'All'; ui.shopPage = 1; renderShop(); };
    el.querySelectorAll('[data-shop-cat]').forEach((b) => {
      b.onclick = () => { ui.shopCategory = ui.shopCategory === b.dataset.shopCat ? 'All' : b.dataset.shopCat; ui.shopPage = 1; renderShop(); };
    });
    const sr = el.querySelector('#shop-search-input');
    sr.oninput = (e) => {
      ui.shopSearch = e.target.value;
      ui.shopPage = 1;
      const pos = e.target.selectionStart;
      renderShop();
      const ref = document.getElementById('shop-search-input');
      if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
    };
    el.querySelector('#shop-sort-select').onchange = (e) => { ui.shopSort = e.target.value; ui.shopPage = 1; renderShop(); };
    el.querySelectorAll('[data-pick-fam]').forEach((b) => {
      b.onclick = () => { ui.selectedVariant[b.dataset.pickFam] = b.dataset.pickId; renderShop(); };
    });
    el.querySelectorAll('[data-add]').forEach((b) => { b.onclick = () => addOrSetRate(b.dataset.add); });
    el.querySelectorAll('[data-inc]').forEach((b) => { b.onclick = () => S.addToCart(b.dataset.inc, 1); });
    el.querySelectorAll('[data-dec]').forEach((b) => {
      b.onclick = () => {
        const entry = S.ws.cart.find((c) => c.productId === b.dataset.dec);
        if (entry) S.setCartQty(b.dataset.dec, entry.qty - 1);
      };
    });
    el.querySelectorAll('[data-qv]').forEach((b) => { b.onclick = () => openQuickView(b.dataset.qv); });
    const prev = el.querySelector('#shop-prev');
    if (prev) prev.onclick = () => { if (ui.shopPage > 1) { ui.shopPage--; renderShop(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
    const next = el.querySelector('#shop-next');
    if (next) next.onclick = () => { if (ui.shopPage < totalPages) { ui.shopPage++; renderShop(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
    const rst = el.querySelector('#shop-reset');
    if (rst) rst.onclick = () => { ui.shopBrand = 'All'; ui.shopCategory = 'All'; ui.shopSearch = ''; ui.shopPage = 1; renderShop(); };
  }

  function openQuickView(productId) {
    const p = S.getProduct(productId);
    if (!p) return;
    const isOwner = S.isOwnerMode();
    openModal(p.name, `
      <div class="qv-grid">
        <div class="qv-img" style="display:flex;align-items:center;justify-content:center;padding:18px;background:#FFF;">${productMediaHTML(p, p.subCategory)}</div>
        <div>
          <span class="brand-tag ${brandClass(p.brand)}" style="margin-bottom:10px;"><span class="brand-dot"></span>${esc(p.brand)}</span>
          <h2 style="font-family:var(--font-serif);font-size:28px;margin:0 0 6px;">${esc(p.name)}</h2>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px;">${esc(p.category)} · ${esc(p.subCategory)}</p>
          <div style="font-size:12.5px;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;background:var(--surface-soft);border-radius:10px;margin-bottom:14px;">
            <div><span style="color:var(--muted);display:block;font-size:10.5px;">SKU</span><strong>${esc(p.sku)}</strong></div>
            <div><span style="color:var(--muted);display:block;font-size:10.5px;">Pack Size</span><strong>${esc(p.packSize)}</strong></div>
            <div><span style="color:var(--muted);display:block;font-size:10.5px;">Base Type</span><strong>${esc(p.base)}</strong></div>
            <div><span style="color:var(--muted);display:block;font-size:10.5px;">GST Rate</span><strong>${p.gstRate}%</strong></div>
          </div>
          <div style="margin-bottom:14px;">
            ${p.price > 0
              ? `<span style="font-size:26px;font-weight:700;">${S.formatMoney(p.price)}</span> ${p.mrp > p.price ? `<span style="color:var(--muted);text-decoration:line-through;margin-left:8px;">${S.formatMoney(p.mrp)}</span>` : ''}`
              : `<span class="${isOwner ? 'price-unset' : 'price-locked-pill'}">${isOwner ? 'Price Pending — Edit below' : 'Ask store counter for price'}</span>`}
          </div>
          ${isOwner ? `
            <div style="background:var(--surface-soft);border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:14px;">
              <div style="font-size:10px;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold-dark);font-weight:700;margin-bottom:8px;">Administration Quick Edit</div>
              <div class="form-grid" style="gap:8px;">
                <div class="field"><label>Selling (₹)</label><input id="qv-price" class="input" type="number" min="0" value="${p.price}" /></div>
                <div class="field"><label>MRP (₹)</label><input id="qv-mrp" class="input" type="number" min="0" value="${p.mrp}" /></div>
                <div class="field"><label>GST %</label><input id="qv-gst" class="input" type="number" min="0" max="100" value="${p.gstRate}" /></div>
                <div class="field"><label>Stock</label><input id="qv-stock" class="input" type="number" min="0" value="${p.stock}" /></div>
                <div class="field full"><label>Official Image URL</label><input id="qv-img-url" class="input" type="url" placeholder="https://..." value="${esc(p.image || '')}" /></div>
              </div>
              <button class="btn btn-gold btn-sm btn-block" id="qv-save-all" type="button" style="margin-top:10px;">Save Price, Stock &amp; Image</button>
            </div>
          ` : ''}
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary" id="qv-add" type="button" style="flex:1;" ${!isOwner && p.price <= 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>${p.price > 0 ? '+ Add to Bill' : (isOwner ? '+ Set Price & Add' : 'Ask Counter')}</button>
            ${isOwner ? `<button class="btn btn-outline" id="qv-go-pl" type="button">Edit in Price List</button>` : ''}
          </div>
        </div>
      </div>
    `);
    const saveAll = document.getElementById('qv-save-all');
    if (saveAll) saveAll.onclick = () => {
      S.updateProduct(p.id, {
        price: Number(document.getElementById('qv-price').value) || 0,
        mrp: Number(document.getElementById('qv-mrp').value) || 0,
        gstRate: Number(document.getElementById('qv-gst').value) || 0,
        stock: Number(document.getElementById('qv-stock').value) || 0,
      });
      const url = document.getElementById('qv-img-url').value.trim();
      if (url !== (p.image || '')) S.setFamilyImage(p.familyKey, url);
      toast(`Updated ${p.name} (${p.packSize})!`);
      closeModal();
    };
    document.getElementById('qv-add').onclick = () => { closeModal(); addOrSetRate(p.id); };
    const goPl = document.getElementById('qv-go-pl');
    if (goPl) goPl.onclick = () => { closeModal(); ui.priceSearch = p.name; switchView('pricelist'); };
  }

  // ---------- View 2: Billing & Cart ----------
  function renderBilling() {
    const el = document.getElementById('view-billing');
    const ws = S.ws;
    const isOwner = S.isOwnerMode();
    const draft = ws.billDraft;
    const bill = S.computeBill();
    const invNo = S.nextInvoicePreview();
    const customers = isOwner ? S.getCustomers() : [];
    const qrInfo = buildQrMarkup(bill.netTotal, invNo, 168);

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">${isOwner ? 'Automatic GST Billing &amp; QR Checkout' : 'Your Cart, Net Bill &amp; QR Payment'}</h2>
          <p class="section-sub">${isOwner ? 'Every pack added calculates subtotal, discounts, CGST/SGST, net payable, and dynamic UPI QR automatically.' : 'Review your selected paints, live GST net total, and scan the QR code below to pay at the counter.'}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" id="bill-browse-btn" type="button">+ Browse Paints</button>
          ${bill.items.length ? `<button class="btn btn-danger-soft btn-sm" id="bill-clear-btn" type="button">Clear Cart</button>` : ''}
        </div>
      </div>

      ${!isOwner ? `
        <div class="customer-mode-banner">
          <span><strong>Customer Mode</strong> — Prices, discounts &amp; GST settings are locked. Show this bill &amp; scan QR to pay, or hand to staff to finalize the invoice.</span>
          <button class="btn btn-outline btn-sm" id="bill-unlock-owner" type="button">Administration Mode</button>
        </div>
      ` : ''}

      <div class="billing-grid">
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
              <div>
                <h3 class="card-title">Bill Line Items (${bill.itemCount})</h3>
                <p class="card-sub" style="margin-bottom:0;">${isOwner ? 'Quick-add any paint product &amp; pack size.' : 'Adjust quantities below.'}</p>
              </div>
              ${isOwner ? `
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <select id="bill-add-select" class="select" style="max-width:290px;">
                  ${ws.products.map((p) => `<option value="${esc(p.id)}">${esc(brandShort(p.brand))} · ${esc(p.name)} (${esc(p.packSize)}) — ${p.price > 0 ? S.formatMoney(p.price) : '₹ —'}</option>`).join('')}
                </select>
                <button class="btn btn-gold btn-sm" id="bill-add-btn" type="button">+ Add</button>
              </div>` : ''}
            </div>

            ${bill.items.length ? `
              <div class="data-table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Paint / SKU</th>
                      <th class="num">Rate</th>
                      <th style="text-align:center;">Qty</th>
                      <th class="num">GST</th>
                      <th class="num">Amount</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${bill.items.map((li) => `
                      <tr>
                        <td>
                          <div class="item-cell">
                            ${thumbHTML(li, 'thumb thumb-sm')}
                            <div>
                              <div class="item-cell-title">${esc(li.name)} <span style="color:var(--gold-dark);font-weight:500;">(${esc(li.packSize)})</span></div>
                              <div class="item-cell-sub">${esc(li.brand)} · ${esc(li.sku)}</div>
                            </div>
                          </div>
                        </td>
                        <td class="num">${S.formatMoney(li.unitPrice)}</td>
                        <td style="text-align:center;">
                          <div class="stepper stepper-light">
                            <button class="stepper-btn" data-bill-dec="${esc(li.productId)}" type="button">−</button>
                            <span class="stepper-val">${li.qty}</span>
                            <button class="stepper-btn" data-bill-inc="${esc(li.productId)}" type="button">+</button>
                          </div>
                        </td>
                        <td class="num">${isOwner
                          ? `<input class="inline-num inline-num-sm" type="number" min="0" max="100" step="0.5" data-bill-gst="${esc(li.productId)}" value="${li.gstRate}" title="Edit item GST %" />`
                          : `${li.gstRate}%`}</td>
                        <td class="num"><strong>${S.formatMoney(li.lineTotal)}</strong></td>
                        <td style="text-align:right;"><button class="btn btn-ghost btn-sm" data-bill-rm="${esc(li.productId)}" type="button">✕</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div class="empty-state">
                <h3>No items in this bill yet</h3>
                <p>Select paints from Storefront or use the quick dropdown above.</p>
                <button class="btn btn-primary btn-sm" id="bill-empty-shop" type="button">Go to Paint Storefront</button>
              </div>
            `}
          </div>

          <div class="card">
            <h3 class="card-title">Customer / Contractor, Discount &amp; GST</h3>
            <p class="card-sub">Printed directly on the tax invoice and saved to your CRM.</p>
            <div class="form-grid">
              ${customers.length ? `
                <div class="field full">
                  <label>Select Returning Client / Contractor</label>
                  <select id="bill-crm-select" class="select">
                    <option value="">— Walk-in / New Client —</option>
                    ${customers.map((c) => `<option value="${esc(c.name)}" data-phone="${esc(c.phone)}">${esc(c.name)} ${c.phone ? '· ' + esc(c.phone) : ''}</option>`).join('')}
                  </select>
                </div>` : ''}
              <div class="field"><label>Customer / Firm Name</label><input id="bill-cust-name" class="input" placeholder="e.g. Rajesh Patidar" value="${esc(draft.customerName)}" /></div>
              <div class="field"><label>Phone Number</label><input id="bill-cust-phone" class="input" placeholder="98260 00000" value="${esc(draft.customerPhone)}" /></div>
              ${isOwner ? `
              <div class="field">
                <label>Extra Discount</label>
                <div class="disc-control">
                  <input id="bill-disc-val" class="input" type="number" min="0" value="${esc(draft.discountValue)}" />
                  <div class="seg-toggle">
                    <button class="seg-btn ${draft.discountType === 'percent' ? 'active' : ''}" data-disc-type="percent" type="button">%</button>
                    <button class="seg-btn ${draft.discountType === 'flat' ? 'active' : ''}" data-disc-type="flat" type="button">₹</button>
                  </div>
                </div>
              </div>
              <div class="field">
                <label>GST Mode</label>
                <div class="disc-control">
                  <div class="seg-toggle">
                    <button class="seg-btn ${draft.taxMode === 'exclusive' ? 'active' : ''}" data-tax-mode="exclusive" type="button">Exclusive</button>
                    <button class="seg-btn ${draft.taxMode === 'inclusive' ? 'active' : ''}" data-tax-mode="inclusive" type="button">Inclusive</button>
                  </div>
                  <select id="bill-gst-mode" class="select" style="flex:1;">
                    <option value="product" ${draft.gstMode === 'product' ? 'selected' : ''}>Item GST</option>
                    <option value="flat-0" ${draft.gstMode === 'flat' && Number(draft.flatGstRate) === 0 ? 'selected' : ''}>0% GST</option>
                    <option value="flat-5" ${draft.gstMode === 'flat' && Number(draft.flatGstRate) === 5 ? 'selected' : ''}>Flat 5%</option>
                    <option value="flat-12" ${draft.gstMode === 'flat' && Number(draft.flatGstRate) === 12 ? 'selected' : ''}>Flat 12%</option>
                    <option value="flat-18" ${draft.gstMode === 'flat' && Number(draft.flatGstRate) === 18 ? 'selected' : ''}>Flat 18%</option>
                    <option value="flat-28" ${draft.gstMode === 'flat' && Number(draft.flatGstRate) === 28 ? 'selected' : ''}>Flat 28%</option>
                    <option value="flat-custom" ${draft.gstMode === 'flat' && ![0, 5, 12, 18, 28].includes(Number(draft.flatGstRate)) ? 'selected' : ''}>Custom %</option>
                  </select>
                  ${draft.gstMode === 'flat' ? `<input id="bill-flat-gst-input" class="input" type="number" min="0" max="100" step="0.5" value="${Number(draft.flatGstRate)}" style="width:74px;padding:8px 8px;text-align:right;" title="Custom flat GST %" />` : ''}
                </div>
              </div>` : ''}
              <div class="field full"><label>Tint Shade / Delivery Notes</label><input id="bill-notes" class="input" placeholder="e.g. Shade code AP-8241, site delivery by 5 PM..." value="${esc(draft.notes)}" /></div>
            </div>
          </div>
        </div>

        <aside class="invoice-card">
          <div class="invoice-header">
            <div>
              <div class="invoice-brand">${esc(ws.settings.storeName)}</div>
              <div class="invoice-brand-sub">Net Tax Bill Preview</div>
            </div>
            <div class="invoice-meta">
              <strong>${esc(invNo)}</strong>
              <span>${S.formatDateShort(new Date().toISOString())}</span>
            </div>
          </div>
          <div class="invoice-body">
            <div id="live-bill-totals">${totalsHtml(bill)}</div>
            <div style="font-size:10.5px;letter-spacing:0.12em;text-transform:uppercase;color:var(--muted);font-weight:600;margin-bottom:7px;">Payment Method</div>
            <div class="pay-methods">
              ${['UPI QR', 'Card', 'Cash'].map((m) => `<button class="pay-chip ${draft.paymentMethod === m ? 'active' : ''}" data-pay-method="${m}" type="button">${m}</button>`).join('')}
            </div>

            <div class="qr-panel">
              ${isOwner ? `
              <div class="qr-tabs">
                <button class="qr-tab ${ws.settings.qrMode === 'custom' ? 'active' : ''}" data-qr-mode="custom" type="button">My Uploaded QR</button>
                <button class="qr-tab ${ws.settings.qrMode !== 'custom' ? 'active' : ''}" data-qr-mode="auto" type="button">Auto UPI QR</button>
              </div>` : `<div style="text-align:center;font-size:10.5px;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold-dark);font-weight:700;margin-bottom:8px;">Scan to Pay</div>`}
              <div class="qr-display">
                ${isOwner && ws.settings.qrMode === 'custom' && !ws.settings.customQrDataUrl ? `
                  <label class="qr-dropzone" id="bill-qr-drop">
                    <input type="file" id="bill-qr-file" accept="image/*" hidden />
                    <strong style="display:block;margin-bottom:4px;font-size:13px;">Upload Your Shop QR Code</strong>
                    <span class="qr-caption">Click or drop PhonePe / GPay / Paytm / Bank QR image. Saved permanently!</span>
                  </label>
                ` : `
                  <div class="qr-frame" id="live-qr-frame">${qrInfo.html}</div>
                  <div class="qr-caption" id="live-qr-label">${qrInfo.label}</div>
                  ${isOwner ? `<button class="btn btn-outline btn-sm" id="bill-qr-manage" type="button">Manage QR / UPI Details</button>` : ''}
                `}
              </div>
            </div>

            <div class="bill-actions-stack">
              ${isOwner ? `
                <button class="btn btn-primary btn-block" id="btn-complete-sale" type="button" ${bill.items.length ? '' : 'disabled style="opacity:0.45;"'}>Complete Sale &amp; Save Invoice</button>
              ` : `
                <button class="btn btn-gold btn-block" id="btn-ask-staff-confirm" type="button" ${bill.items.length ? '' : 'disabled style="opacity:0.45;"'}>Admin Confirm &amp; Record Bill</button>
              `}
              <div class="bill-actions-row">
                <button class="btn btn-outline btn-sm" id="btn-print-draft" type="button" ${bill.items.length ? '' : 'disabled'}>Print / PDF Bill</button>
                <button class="btn btn-outline btn-sm" id="btn-copy-wa" type="button" ${bill.items.length ? '' : 'disabled'}>Copy WhatsApp Bill</button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;

    el.querySelector('#bill-browse-btn').onclick = () => switchView('shop');
    const buo = el.querySelector('#bill-unlock-owner'); if (buo) buo.onclick = () => openOwnerPinModal('billing');
    const es = el.querySelector('#bill-empty-shop'); if (es) es.onclick = () => switchView('shop');
    const cb = el.querySelector('#bill-clear-btn'); if (cb) cb.onclick = () => { S.clearCart(); toast('Cart cleared'); };
    const ba = el.querySelector('#bill-add-btn'); if (ba) ba.onclick = () => addOrSetRate(el.querySelector('#bill-add-select').value);
    el.querySelectorAll('[data-bill-inc]').forEach((b) => { b.onclick = () => S.addToCart(b.dataset.billInc, 1); });
    el.querySelectorAll('[data-bill-dec]').forEach((b) => {
      b.onclick = () => { const ex = S.ws.cart.find((c) => c.productId === b.dataset.billDec); if (ex) S.setCartQty(b.dataset.billDec, ex.qty - 1); };
    });
    el.querySelectorAll('[data-bill-rm]').forEach((b) => { b.onclick = () => S.removeFromCart(b.dataset.billRm); });
    el.querySelectorAll('[data-bill-gst]').forEach((inp) => {
      inp.onchange = () => {
        const rate = Math.min(100, Math.max(0, Number(inp.value) || 0));
        S.updateProduct(inp.dataset.billGst, { gstRate: rate });
        S.updateBillDraft({ gstMode: 'product' });
        toast(`Item GST updated to ${rate}%`);
      };
    });
    const crm = el.querySelector('#bill-crm-select');
    if (crm) crm.onchange = (e) => {
      const opt = e.target.selectedOptions[0];
      if (opt && opt.value) S.updateBillDraft({ customerName: opt.value, customerPhone: opt.dataset.phone || '' });
    };
    const saveDraftField = (sel, key) => {
      const inp = el.querySelector(sel);
      if (inp) inp.oninput = () => { S.ws.billDraft[key] = inp.value; try { localStorage.setItem('sendhwa_colour_house_saas_v1', JSON.stringify(S.root)); } catch (_e) {} };
    };
    saveDraftField('#bill-cust-name', 'customerName');
    saveDraftField('#bill-cust-phone', 'customerPhone');
    saveDraftField('#bill-notes', 'notes');
    const dv = el.querySelector('#bill-disc-val');
    if (dv) dv.oninput = (e) => {
      S.ws.billDraft.discountValue = Math.max(0, Number(e.target.value) || 0);
      const billNow = S.computeBill();
      const wrap = document.getElementById('live-bill-totals');
      if (wrap) wrap.innerHTML = totalsHtml(billNow);
      document.getElementById('header-bag-total').textContent = S.formatMoney(billNow.netTotal);
      if (S.ws.settings.qrMode !== 'custom' && S.ws.settings.upiId) {
        const info = buildQrMarkup(billNow.netTotal, S.nextInvoicePreview(), 168);
        const f = document.getElementById('live-qr-frame');
        if (f) f.innerHTML = info.html;
      }
    };
    el.querySelectorAll('[data-disc-type]').forEach((b) => { b.onclick = () => S.updateBillDraft({ discountType: b.dataset.discType }); });
    el.querySelectorAll('[data-tax-mode]').forEach((b) => { b.onclick = () => S.updateBillDraft({ taxMode: b.dataset.taxMode }); });
    const gm = el.querySelector('#bill-gst-mode');
    if (gm) gm.onchange = (e) => {
      const v = e.target.value;
      if (v === 'product') S.updateBillDraft({ gstMode: 'product' });
      else if (v === 'flat-custom') S.updateBillDraft({ gstMode: 'flat', flatGstRate: Number(S.ws.billDraft.flatGstRate) || 18 });
      else S.updateBillDraft({ gstMode: 'flat', flatGstRate: Number(v.split('-')[1]) });
    };
    const fg = el.querySelector('#bill-flat-gst-input');
    if (fg) fg.oninput = (e) => {
      const rate = Math.min(100, Math.max(0, Number(e.target.value) || 0));
      S.ws.billDraft.flatGstRate = rate;
      const billNow = S.computeBill();
      const wrap = document.getElementById('live-bill-totals');
      if (wrap) wrap.innerHTML = totalsHtml(billNow);
      document.getElementById('header-bag-total').textContent = S.formatMoney(billNow.netTotal);
      try { localStorage.setItem('sendhwa_colour_house_saas_v1', JSON.stringify(S.root)); } catch (_e) {}
    };
    el.querySelectorAll('[data-pay-method]').forEach((b) => { b.onclick = () => S.updateBillDraft({ paymentMethod: b.dataset.payMethod }); });
    el.querySelectorAll('[data-qr-mode]').forEach((b) => { b.onclick = () => S.updateSettings({ qrMode: b.dataset.qrMode }); });
    const fq = el.querySelector('#bill-qr-file'); if (fq) fq.onchange = (e) => handleQrImageUpload(e.target.files[0]);
    const mq = el.querySelector('#bill-qr-manage'); if (mq) mq.onclick = () => switchView('qrhub');
    const cs = el.querySelector('#btn-complete-sale');
    if (cs) cs.onclick = () => { const ord = S.completeSale(); if (ord) { toast(`Invoice ${ord.invoiceNo} saved!`); openInvoiceModal(ord, true); } };
    const asc = el.querySelector('#btn-ask-staff-confirm');
    if (asc) asc.onclick = () => openOwnerPinModal('billing');
    const pd = el.querySelector('#btn-print-draft');
    if (pd) pd.onclick = () => printOrder({ invoiceNo: S.nextInvoicePreview(), createdAt: new Date().toISOString(), customerName: S.ws.billDraft.customerName || 'Walk-in Client', customerPhone: S.ws.billDraft.customerPhone || '', notes: S.ws.billDraft.notes || '', paymentMethod: S.ws.billDraft.paymentMethod, status: 'Preview', ...S.computeBill() });
    const wa = el.querySelector('#btn-copy-wa');
    if (wa) wa.onclick = () => copyBillWhatsApp();
  }

  function formatRateNum(n) {
    const num = Number(n) || 0;
    return Number.isInteger(num) ? String(num) : String(Math.round(num * 100) / 100);
  }

  function totalsHtml(bill) {
    const slabs = Array.isArray(bill.taxSlabs) && bill.taxSlabs.length
      ? bill.taxSlabs
      : (bill.taxTotal > 0 ? [{ rate: null, halfRate: null, cgst: bill.cgst, sgst: bill.sgst, tax: bill.taxTotal }] : []);

    const taxRowsHtml = slabs.length
      ? slabs.map((s) => {
          const halfLbl = s.halfRate != null ? `${formatRateNum(s.halfRate)}%` : 'half';
          const fullLbl = s.rate != null ? ` (${formatRateNum(s.rate)}% GST)` : '';
          return `
            <div class="bill-line muted"><span>CGST @ ${halfLbl}${slabs.length > 1 ? fullLbl : ''}</span><span>${S.formatMoney(s.cgst, true)}</span></div>
            <div class="bill-line muted"><span>SGST @ ${halfLbl}${slabs.length > 1 ? fullLbl : ''}</span><span>${S.formatMoney(s.sgst, true)}</span></div>
          `;
        }).join('') + (slabs.length === 1 && slabs[0].rate != null
          ? `<div class="bill-line muted" style="font-weight:600;color:var(--ink-2);"><span>Total GST (${formatRateNum(slabs[0].rate)}%)</span><span>${S.formatMoney(bill.taxTotal, true)}</span></div>`
          : (bill.taxTotal > 0 ? `<div class="bill-line muted" style="font-weight:600;color:var(--ink-2);"><span>Total GST</span><span>${S.formatMoney(bill.taxTotal, true)}</span></div>` : ''))
      : `<div class="bill-line muted"><span>GST (0%)</span><span>${S.formatMoney(0, true)}</span></div>`;

    return `
      <div class="bill-line"><span>Subtotal (${bill.itemCount} items)</span><span>${S.formatMoney(bill.subtotal)}</span></div>
      ${bill.catalogSavings > 0 ? `<div class="bill-line saving"><span>MRP Savings</span><span>−${S.formatMoney(bill.catalogSavings)}</span></div>` : ''}
      ${bill.discountAmount > 0 ? `<div class="bill-line saving"><span>Bill Discount</span><span>−${S.formatMoney(bill.discountAmount)}</span></div>` : ''}
      <hr class="bill-divider" />
      <div class="bill-line muted"><span>Taxable Value</span><span>${S.formatMoney(bill.taxableTotal, true)}</span></div>
      ${taxRowsHtml}
      <div class="bill-net-row"><span>Net Payable</span><strong>${S.formatMoney(bill.netTotal)}</strong></div>
    `;
  }

  function copyBillWhatsApp() {
    const s = S.ws.settings;
    const b = S.computeBill();
    const gstLines = (b.taxSlabs || []).map((sl) =>
      `CGST ${formatRateNum(sl.halfRate)}%: ${S.formatMoney(sl.cgst, true)} | SGST ${formatRateNum(sl.halfRate)}%: ${S.formatMoney(sl.sgst, true)}`
    );
    const text = [
      `*${s.storeName}*`,
      `Invoice: ${S.nextInvoicePreview()}`,
      S.ws.billDraft.customerName ? `Client: ${S.ws.billDraft.customerName}` : '',
      '------------------------',
      ...b.items.map((i) => `${i.name} (${i.packSize}) x${i.qty} = ${S.formatMoney(i.lineTotal)} [${i.gstRate}% GST]`),
      '------------------------',
      `Subtotal: ${S.formatMoney(b.subtotal)}`,
      b.discountAmount ? `Discount: -${S.formatMoney(b.discountAmount)}` : '',
      ...gstLines,
      `Total GST: ${S.formatMoney(b.taxTotal, true)}`,
      `*NET TOTAL: ${S.formatMoney(b.netTotal)}*`,
      s.upiId ? `UPI ID: ${s.upiId}` : '',
      `Thank you for choosing ${s.storeName}!`,
    ].filter(Boolean).join('\n');
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Bill copied for WhatsApp!'));
  }

  // ---------- View 3: Master Price List (All 381 Exact SKUs) ----------
  function renderPriceList() {
    const el = document.getElementById('view-pricelist');
    const ws = S.ws;
    const pricedCount = ws.products.filter((p) => p.price > 0).length;
    const missingDefaults = S.getMissingDefaultProducts();
    const invVal = ws.products.reduce((s, p) => s + p.price * p.stock, 0);

    let list = ws.products.filter((p) => {
      const bOk = ui.priceBrand === 'All' || p.brand === ui.priceBrand;
      const cOk = ui.priceCategory === 'All' || p.category === ui.priceCategory;
      const sOk = ui.priceStatus === 'All' || (ui.priceStatus === 'Priced' ? p.price > 0 : p.price <= 0);
      const q = ui.priceSearch.trim().toLowerCase();
      return bOk && cOk && sOk && (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.packSize.toLowerCase().includes(q) || p.subCategory.toLowerCase().includes(q));
    });

    const totalPages = Math.max(1, Math.ceil(list.length / ui.pricePerPage));
    if (ui.pricePage > totalPages) ui.pricePage = 1;
    const start = (ui.pricePage - 1) * ui.pricePerPage;
    const pageRows = list.slice(start, start + ui.pricePerPage);

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">Master Paint Price List (${ws.products.length} SKUs)</h2>
          <p class="section-sub">Single unified rate sheet for every Asian Paints, British Paints, Esdee Paints &amp; Sundries pack size. Edit any cell inline.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-sm" id="pl-bulk-btn" type="button">Paste / Import Prices</button>
          <button class="btn btn-outline btn-sm" id="pl-export" type="button">Export CSV</button>
          <button class="btn btn-outline btn-sm" id="pl-print" type="button">Print Rate Card</button>
          <button class="btn btn-primary btn-sm" id="pl-new-btn" type="button">+ Add SKU</button>
        </div>
      </div>

      ${missingDefaults.length ? `
        <div class="demo-banner" style="background:var(--warn-soft);border-color:rgba(154,91,19,0.28);color:var(--warn);">
          <span><strong>${missingDefaults.length} original catalog ${missingDefaults.length === 1 ? 'SKU is' : 'SKUs are'} missing</strong> from your inventory (${missingDefaults.slice(0, 4).map((m) => esc(`${m.name} (${m.packSize})`)).join(', ')}${missingDefaults.length > 4 ? ', ...' : ''}).</span>
          <button class="btn btn-gold btn-sm" id="pl-restore-missing" type="button">Restore ${missingDefaults.length} Missing ${missingDefaults.length === 1 ? 'Item' : 'Items'}</button>
        </div>
      ` : ''}

      <div class="demo-banner">
        <span>${pricedCount === 0
          ? 'No prices set yet. Load web-researched MRPs, paste from Excel/WhatsApp, or edit inline below.'
          : `${pricedCount} of ${ws.products.length} SKUs priced (web-researched MRPs pre-filled — <strong>100% editable</strong> anytime in Administration Mode).`}</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" id="pl-demo-rates" type="button">Restore Web MRPs</button>
          ${pricedCount > 0 ? `<button class="btn btn-danger-soft btn-sm" id="pl-reset-rates" type="button">Reset All to ₹ —</button>` : ''}
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Total SKUs</div><div class="kpi-value">${ws.products.length}</div><div class="kpi-sub">107 product families</div></div>
        <div class="kpi-card"><div class="kpi-label">Priced SKUs</div><div class="kpi-value">${pricedCount}</div><div class="kpi-sub">${ws.products.length - pricedCount} pending rate</div></div>
        <div class="kpi-card"><div class="kpi-label">Brands</div><div class="kpi-value">4</div><div class="kpi-sub">Asian · British · Esdee · Sundries</div></div>
        <div class="kpi-card"><div class="kpi-label">Stock Value</div><div class="kpi-value">${S.formatMoney(invVal)}</div><div class="kpi-sub">Stock × selling rate</div></div>
      </div>

      <div class="catalog-toolbar">
        <div class="filter-pills">
          <select id="pl-brand-sel" class="select select-pill">
            <option value="All">All Brands</option>
            ${D.BRANDS.map((b) => `<option value="${esc(b)}" ${ui.priceBrand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
          </select>
          <select id="pl-cat-sel" class="select select-pill">
            <option value="All">All Categories</option>
            ${D.CATEGORIES.map((c) => `<option value="${esc(c)}" ${ui.priceCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <select id="pl-status-sel" class="select select-pill">
            <option value="All" ${ui.priceStatus === 'All' ? 'selected' : ''}>All Status</option>
            <option value="Priced" ${ui.priceStatus === 'Priced' ? 'selected' : ''}>Priced Only</option>
            <option value="Pending" ${ui.priceStatus === 'Pending' ? 'selected' : ''}>Pending (₹ —)</option>
          </select>
        </div>
        <input id="pl-search" class="input input-search" type="search" placeholder="Search SKU, product, pack size..." value="${esc(ui.priceSearch)}" style="padding-left:16px;" />
      </div>

      <div class="card" style="padding:10px 16px;">
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Brand / Product</th>
                <th>Category</th>
                <th>Size</th>
                <th>Base</th>
                <th class="num">MRP (₹)</th>
                <th class="num">Selling (₹)</th>
                <th class="num">GST %</th>
                <th class="num">Net Incl.</th>
                <th class="num">Stock</th>
                <th style="text-align:right;">Bill</th>
              </tr>
            </thead>
            <tbody>
              ${pageRows.map((p) => {
                const netIncl = p.price > 0 ? Math.round(p.price * (1 + p.gstRate / 100)) : 0;
                return `
                  <tr>
                    <td>
                      <div class="item-cell">
                        ${thumbHTML(p, 'thumb thumb-sm')}
                        <div>
                          <div class="item-cell-title">${esc(p.name)}</div>
                          <div class="item-cell-sub">${esc(brandShort(p.brand))} · ${esc(p.sku)}</div>
                        </div>
                      </div>
                    </td>
                    <td><span style="font-size:11.5px;color:var(--muted);">${esc(p.subCategory)}</span></td>
                    <td><strong>${esc(p.packSize)}</strong></td>
                    <td><span style="font-size:11px;color:var(--muted);">${esc(p.base)}</span></td>
                    <td class="num"><input class="inline-num" type="number" min="0" placeholder="—" data-edit="mrp" data-id="${esc(p.id)}" value="${p.mrp > 0 ? p.mrp : ''}" /></td>
                    <td class="num"><input class="inline-num" type="number" min="0" placeholder="—" data-edit="price" data-id="${esc(p.id)}" value="${p.price > 0 ? p.price : ''}" /></td>
                    <td class="num"><input class="inline-num inline-num-sm" type="number" min="0" max="100" data-edit="gstRate" data-id="${esc(p.id)}" value="${p.gstRate}" /></td>
                    <td class="num" data-net-cell="${esc(p.id)}">${netIncl > 0 ? `<strong>${S.formatMoney(netIncl)}</strong>` : '—'}</td>
                    <td class="num"><input class="inline-num inline-num-sm" type="number" min="0" data-edit="stock" data-id="${esc(p.id)}" value="${p.stock}" /></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-primary btn-sm" data-pl-add="${esc(p.id)}" type="button">+</button>
                      <button class="btn btn-ghost btn-sm" data-pl-del="${esc(p.id)}" type="button">✕</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="pagination-bar">
          <span>Showing ${list.length ? start + 1 : 0}–${Math.min(start + ui.pricePerPage, list.length)} of ${list.length} SKUs</span>
          <div style="display:flex;gap:8px;align-items:center;">
            <button class="btn btn-outline btn-sm" id="pl-prev" type="button" ${ui.pricePage <= 1 ? 'disabled' : ''}>← Prev</button>
            <span>Page ${ui.pricePage} / ${totalPages}</span>
            <button class="btn btn-outline btn-sm" id="pl-next" type="button" ${ui.pricePage >= totalPages ? 'disabled' : ''}>Next →</button>
          </div>
        </div>
      </div>
    `;

    el.querySelector('#pl-bulk-btn').onclick = () => openBulkImportModal();
    el.querySelector('#pl-export').onclick = () => { S.exportPriceListCSV(); toast('Exported 381-SKU CSV price list!'); };
    el.querySelector('#pl-print').onclick = () => printRateCard();
    el.querySelector('#pl-new-btn').onclick = () => openNewProductModal();
    el.querySelector('#pl-demo-rates').onclick = () => { if (confirm('Restore all 381 SKUs to web-researched reference MRPs?')) { S.loadSampleDemoRates(); toast('Restored web-researched MRPs (all editable)'); } };
    const rmb = el.querySelector('#pl-restore-missing');
    if (rmb) rmb.onclick = () => {
      const res = S.restoreMissingProducts();
      toast(`Restored ${res.restored} missing SKU${res.restored === 1 ? '' : 's'} — your existing custom prices stayed untouched!`);
    };
    const rr = el.querySelector('#pl-reset-rates');
    if (rr) rr.onclick = () => { if (confirm('Reset all MRP, Selling Price & Stock to ₹ — (0)?')) { S.resetRatesToZero(); toast('All rates cleared to ₹ —'); } };
    el.querySelector('#pl-brand-sel').onchange = (e) => { ui.priceBrand = e.target.value; ui.pricePage = 1; renderPriceList(); };
    el.querySelector('#pl-cat-sel').onchange = (e) => { ui.priceCategory = e.target.value; ui.pricePage = 1; renderPriceList(); };
    el.querySelector('#pl-status-sel').onchange = (e) => { ui.priceStatus = e.target.value; ui.pricePage = 1; renderPriceList(); };
    const sr = el.querySelector('#pl-search');
    sr.oninput = (e) => { ui.priceSearch = e.target.value; ui.pricePage = 1; const pos = e.target.selectionStart; renderPriceList(); const ref = document.getElementById('pl-search'); if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); } };
    el.querySelector('#pl-prev').onclick = () => { if (ui.pricePage > 1) { ui.pricePage--; renderPriceList(); } };
    el.querySelector('#pl-next').onclick = () => { if (ui.pricePage < totalPages) { ui.pricePage++; renderPriceList(); } };

    el.querySelectorAll('[data-edit]').forEach((inp) => {
      inp.onchange = () => {
        const id = inp.dataset.id;
        const field = inp.dataset.edit;
        const updated = S.updateProduct(id, { [field]: Number(inp.value) || 0 }, true);
        if (updated) {
          const cell = document.querySelector(`[data-net-cell="${id}"]`);
          const net = updated.price > 0 ? Math.round(updated.price * (1 + updated.gstRate / 100)) : 0;
          if (cell) cell.innerHTML = net > 0 ? `<strong>${S.formatMoney(net)}</strong>` : '—';
          renderChrome();
          toast(`Saved ${updated.name} (${updated.packSize})`);
        }
      };
    });
    el.querySelectorAll('[data-pl-add]').forEach((b) => { b.onclick = () => addOrSetRate(b.dataset.plAdd); });
    el.querySelectorAll('[data-pl-del]').forEach((b) => {
      b.onclick = () => {
        const p = S.getProduct(b.dataset.plDel);
        if (p && confirm(`Delete ${p.name} (${p.packSize})?`)) { S.deleteProduct(p.id); toast('SKU deleted'); }
      };
    });
  }

  function openBulkImportModal() {
    openModal('Bulk Paste / Import Prices', `
      <p style="font-size:13px;color:var(--muted);margin-top:0;">Paste lines from Excel, Google Sheets, or WhatsApp in either format:</p>
      <div style="background:var(--surface-soft);padding:10px 14px;border-radius:10px;font-family:ui-monospace,monospace;font-size:11.5px;margin-bottom:14px;">
        Royale Shyne, 4 L, 2180, 2450, 12<br/>
        Apex Ultima, 20 L, 11800, 12900, 8<br/>
        AP-017-1L, 620, 680, 20
      </div>
      <div class="field" style="margin-bottom:14px;">
        <label>Format: Product Name, Pack Size, Selling Price [, MRP, Stock] OR SKU, Price [, MRP, Stock]</label>
        <textarea id="bulk-textarea" class="textarea" rows="8" style="width:100%;font-family:ui-monospace,monospace;font-size:12px;" placeholder="Paste your paint price list rows here..."></textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-outline" type="button" id="bulk-cancel">Cancel</button>
        <button class="btn btn-primary" type="button" id="bulk-apply">Update Matching Prices</button>
      </div>
    `);
    document.getElementById('bulk-cancel').onclick = closeModal;
    document.getElementById('bulk-apply').onclick = () => {
      const res = S.bulkImportRates(document.getElementById('bulk-textarea').value);
      closeModal();
      toast(`Updated ${res.updated} SKUs${res.unmatched.length ? ` (${res.unmatched.length} unmatched)` : ''}!`);
    };
  }

  function openNewProductModal() {
    openModal('Add New Paint SKU', `
      <form id="new-prod-form" class="form-grid">
        <div class="field"><label>Brand</label><select id="np-brand" class="select">${D.BRANDS.map((b) => `<option>${esc(b)}</option>`).join('')}</select></div>
        <div class="field"><label>Category</label><select id="np-cat" class="select">${D.CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div class="field full"><label>Product Name</label><input id="np-name" class="input" required placeholder="e.g. Royale Glitz Reserve" /></div>
        <div class="field"><label>Sub-category</label><input id="np-sub" class="input" placeholder="Luxury Interior Emulsions" /></div>
        <div class="field"><label>Pack Size</label><input id="np-size" class="input" required value="4 L" /></div>
        <div class="field"><label>Base Type</label><input id="np-base" class="input" value="White Base (W)" /></div>
        <div class="field"><label>GST %</label><input id="np-gst" class="input" type="number" value="18" /></div>
        <div class="field"><label>MRP (₹)</label><input id="np-mrp" class="input" type="number" value="0" /></div>
        <div class="field"><label>Selling Price (₹)</label><input id="np-price" class="input" type="number" value="0" /></div>
        <div class="field full"><label>Stock Qty</label><input id="np-stock" class="input" type="number" value="0" /></div>
        <div class="field full"><label>Official Image URL (optional)</label><input id="np-img" class="input" type="url" placeholder="https://..." /></div>
        <div class="field full" style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-outline" type="button" id="np-cancel">Cancel</button>
          <button class="btn btn-primary" type="submit">Add to Catalog</button>
        </div>
      </form>
    `, true);
    document.getElementById('np-cancel').onclick = closeModal;
    document.getElementById('new-prod-form').onsubmit = (e) => {
      e.preventDefault();
      S.addProduct({
        brand: document.getElementById('np-brand').value,
        category: document.getElementById('np-cat').value,
        name: document.getElementById('np-name').value,
        subCategory: document.getElementById('np-sub').value,
        packSize: document.getElementById('np-size').value,
        base: document.getElementById('np-base').value,
        gstRate: document.getElementById('np-gst').value,
        mrp: document.getElementById('np-mrp').value,
        price: document.getElementById('np-price').value,
        stock: document.getElementById('np-stock').value,
        image: document.getElementById('np-img').value.trim(),
      });
      closeModal();
      toast('New paint SKU added!');
    };
  }

  // ---------- View 4: Orders & Invoices ----------
  function renderOrders() {
    const el = document.getElementById('view-orders');
    const ws = S.ws;
    const hasDemo = ws.orders.some((o) => o.isDemo);
    const list = ws.orders.filter((o) => {
      const stOk = ui.orderFilterStatus === 'All' || o.status === ui.orderFilterStatus;
      const mOk = ui.orderFilterMethod === 'All' || o.paymentMethod === ui.orderFilterMethod;
      const q = ui.orderSearch.trim().toLowerCase();
      return stOk && mOk && (!q || o.invoiceNo.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || (o.customerPhone || '').includes(q));
    });

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">Orders &amp; Invoices</h2>
          <p class="section-sub">Archive of every paint bill with GST breakup, payment method, and 1-click reprint.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-outline btn-sm" id="ord-export" type="button">Export CSV</button>
          <button class="btn btn-primary btn-sm" id="ord-new" type="button">+ New Bill</button>
        </div>
      </div>

      ${hasDemo ? `<div class="demo-banner"><span>Includes sample preview sales.</span><button class="btn btn-outline btn-sm" id="ord-clr-demo" type="button">Clear Sample Sales</button></div>` : ''}

      <div class="catalog-toolbar">
        <div class="filter-pills">
          ${['All', 'Paid', 'Void'].map((s) => `<button class="pill ${ui.orderFilterStatus === s ? 'active' : ''}" data-os="${s}" type="button">${s}</button>`).join('')}
        </div>
        <div class="search-sort-group">
          <select id="ord-m" class="select select-pill"><option value="All">All Payments</option><option value="UPI QR">UPI QR</option><option value="Card">Card</option><option value="Cash">Cash</option></select>
          <input id="ord-s" class="input input-search" type="search" placeholder="Search invoice or client..." value="${esc(ui.orderSearch)}" style="padding-left:16px;" />
        </div>
      </div>

      <div class="card" style="padding:10px 18px;">
        ${list.length ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th class="num">Items</th><th>Pay</th><th>Status</th><th class="num">Net Total</th><th style="text-align:right;">Actions</th></tr></thead>
              <tbody>
                ${list.map((o) => `
                  <tr>
                    <td><strong>${esc(o.invoiceNo)}</strong>${o.isDemo ? ' <span style="font-size:10px;color:var(--muted);">demo</span>' : ''}</td>
                    <td>${S.formatDateTime(o.createdAt)}</td>
                    <td><strong>${esc(o.customerName)}</strong><div style="font-size:11px;color:var(--muted);">${esc(o.customerPhone || '')}</div></td>
                    <td class="num">${(o.items || []).reduce((s, i) => s + i.qty, 0)}</td>
                    <td><span class="status-chip status-gold">${esc(o.paymentMethod)}</span></td>
                    <td><span class="status-chip ${o.status === 'Paid' ? 'status-paid' : 'status-void'}">${esc(o.status)}</span></td>
                    <td class="num"><strong>${S.formatMoney(o.netTotal)}</strong></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-outline btn-sm" data-ov="${esc(o.id)}" type="button">View</button>
                      <button class="btn btn-ghost btn-sm" data-ot="${esc(o.id)}" type="button">${o.status === 'Paid' ? 'Void' : 'Restore'}</button>
                      <button class="btn btn-ghost btn-sm" data-od="${esc(o.id)}" type="button">✕</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state"><h3>No invoices recorded yet</h3><p>Complete a sale in Billing &amp; Cart to generate your first live tax invoice.</p></div>`}
      </div>
    `;

    el.querySelector('#ord-export').onclick = () => { S.exportOrdersCSV(list); toast('Orders CSV exported'); };
    el.querySelector('#ord-new').onclick = () => switchView('billing');
    const cd = el.querySelector('#ord-clr-demo');
    if (cd) cd.onclick = () => { S.clearDemoOrders(); toast('Cleared sample sales'); };
    el.querySelectorAll('[data-os]').forEach((b) => { b.onclick = () => { ui.orderFilterStatus = b.dataset.os; renderOrders(); }; });
    el.querySelector('#ord-m').onchange = (e) => { ui.orderFilterMethod = e.target.value; renderOrders(); };
    el.querySelector('#ord-s').oninput = (e) => { ui.orderSearch = e.target.value; renderOrders(); };
    el.querySelectorAll('[data-ov]').forEach((b) => { b.onclick = () => { const o = S.ws.orders.find((x) => x.id === b.dataset.ov); if (o) openInvoiceModal(o); }; });
    el.querySelectorAll('[data-ot]').forEach((b) => { b.onclick = () => { S.toggleOrderVoid(b.dataset.ot); toast('Status updated'); }; });
    el.querySelectorAll('[data-od]').forEach((b) => { b.onclick = () => { if (confirm('Delete this invoice?')) S.deleteOrder(b.dataset.od); }; });
  }

  // ---------- View 5: Clients & Contractors CRM ----------
  function renderCustomers() {
    const el = document.getElementById('view-customers');
    const all = S.getCustomers();
    const list = all.filter((c) => {
      const q = ui.customerSearch.trim().toLowerCase();
      return !q || c.name.toLowerCase().includes(q) || (c.phone || '').includes(q);
    });
    const totalLTV = all.reduce((s, c) => s + c.spent, 0);

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">Clients &amp; Contractors CRM</h2>
          <p class="section-sub">Track repeat painters, builders, hardware buyers, and homeowners automatically from every bill.</p>
        </div>
        <button class="btn btn-primary btn-sm" id="crm-add" type="button">+ Add Client / Contractor</button>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Clients</div><div class="kpi-value">${all.length}</div><div class="kpi-sub">Active profiles</div></div>
        <div class="kpi-card"><div class="kpi-label">Repeat Buyers</div><div class="kpi-value">${all.filter((c) => c.orders > 1).length}</div><div class="kpi-sub">2+ paid bills</div></div>
        <div class="kpi-card"><div class="kpi-label">Lifetime Value</div><div class="kpi-value">${S.formatMoney(totalLTV)}</div><div class="kpi-sub">Total net spend</div></div>
        <div class="kpi-card"><div class="kpi-label">Avg. Spend</div><div class="kpi-value">${S.formatMoney(all.length ? Math.round(totalLTV / all.length) : 0)}</div><div class="kpi-sub">Per client</div></div>
      </div>
      <div class="card" style="padding:10px 18px;">
        ${list.length ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Client / Contractor</th><th>Phone</th><th class="num">Orders</th><th>Preferred Pay</th><th class="num">Total Spend</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${list.map((c) => `
                  <tr>
                    <td><strong>${esc(c.name)}</strong></td>
                    <td>${esc(c.phone || '—')}</td>
                    <td class="num">${c.orders}</td>
                    <td><span class="status-chip status-gold">${esc(c.preferredMethod)}</span></td>
                    <td class="num"><strong>${S.formatMoney(c.spent)}</strong></td>
                    <td style="text-align:right;"><button class="btn btn-outline btn-sm" data-cb="${esc(c.name)}" data-ph="${esc(c.phone)}" type="button">New Bill →</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state"><h3>No clients yet</h3><p>Add contractors or complete bills with customer names to build your CRM automatically.</p></div>`}
      </div>
    `;

    el.querySelector('#crm-add').onclick = () => {
      openModal('Add Client / Contractor', `
        <form id="cm-form" class="form-grid">
          <div class="field full"><label>Name / Firm</label><input id="cm-n" class="input" required placeholder="e.g. Rajesh Patidar (Contractor)" /></div>
          <div class="field"><label>Phone</label><input id="cm-p" class="input" placeholder="98260 00000" /></div>
          <div class="field"><label>Email</label><input id="cm-e" class="input" type="email" placeholder="optional" /></div>
          <div class="field full" style="display:flex;justify-content:flex-end;gap:8px;"><button class="btn btn-outline" type="button" id="cm-x">Cancel</button><button class="btn btn-primary" type="submit">Save</button></div>
        </form>
      `, true);
      document.getElementById('cm-x').onclick = closeModal;
      document.getElementById('cm-form').onsubmit = (e) => {
        e.preventDefault();
        S.addManualCustomer({ name: document.getElementById('cm-n').value, phone: document.getElementById('cm-p').value, email: document.getElementById('cm-e').value });
        closeModal();
        toast('Client saved!');
      };
    };
    el.querySelectorAll('[data-cb]').forEach((b) => {
      b.onclick = () => { S.updateBillDraft({ customerName: b.dataset.cb, customerPhone: b.dataset.ph || '' }); switchView('billing'); };
    });
  }

  // ---------- View 6: Payment QR Hub ----------
  function renderQrHub() {
    const el = document.getElementById('view-qrhub');
    const s = S.ws.settings;
    const autoUri = S.buildUpiUri(ui.qrTestAmount, 'PREVIEW');
    let autoSvg = '';
    try { autoSvg = autoUri ? QR.toSVG(autoUri, { size: 196, margin: 2 }) : ''; } catch (_e) {}

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">Payment QR &amp; UPI Hub</h2>
          <p class="section-sub">Upload your real Sendhwa shop payment QR image OR add your UPI ID for live dynamic amount-locked QR codes.</p>
        </div>
        <div class="seg-toggle">
          <button class="seg-btn ${s.qrMode === 'custom' ? 'active' : ''}" data-hm="custom" type="button">Use My QR Image</button>
          <button class="seg-btn ${s.qrMode !== 'custom' ? 'active' : ''}" data-hm="auto" type="button">Use Auto UPI QR</button>
        </div>
      </div>

      <div class="qr-hub-grid">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <h3 class="card-title">My Shop QR Code Image</h3>
            <span class="status-chip ${s.customQrDataUrl ? 'status-paid' : 'status-low'}">${s.customQrDataUrl ? 'Saved' : 'Upload Ready'}</span>
          </div>
          <p class="card-sub">Drop your PhonePe, GPay, Paytm, BharatPe, or Bank QR image. Appears on every bill &amp; invoice.</p>
          <div class="qr-display" style="padding:10px 0;">
            ${s.customQrDataUrl ? `
              <div class="qr-frame" style="min-width:220px;min-height:220px;"><img src="${esc(s.customQrDataUrl)}" style="width:196px;height:196px;object-fit:contain;" alt="Shop QR" /></div>
              <div class="qr-caption"><strong>${esc(s.customQrFilename || 'shop-qr.jpg')}</strong></div>
              <div style="display:flex;gap:8px;">
                <label class="btn btn-primary btn-sm" style="cursor:pointer;">Replace<input type="file" id="hub-rep" accept="image/*" hidden /></label>
                <button class="btn btn-danger-soft btn-sm" id="hub-rm" type="button">Remove</button>
              </div>
            ` : `
              <label class="qr-dropzone" id="hub-drop" style="padding:46px 24px;">
                <input type="file" id="hub-file" accept="image/*" hidden />
                <strong style="display:block;font-size:15px;margin-bottom:6px;">Click or Drag &amp; Drop Your Payment QR</strong>
                <span class="qr-caption">PNG / JPG / WEBP — permanently saved for your counter.</span>
              </label>
            `}
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Auto Dynamic UPI QR</h3>
          <p class="card-sub">Enter your real UPI ID to generate a scannable QR pre-filled with the exact Net Total of every bill.</p>
          <div class="form-grid" style="margin-bottom:16px;">
            <div class="field"><label>Your UPI ID</label><input id="hub-upi" class="input" placeholder="yourshop@okaxis" value="${esc(s.upiId)}" /></div>
            <div class="field"><label>Payee Name</label><input id="hub-name" class="input" placeholder="Sendhwa Colour House" value="${esc(s.upiName)}" /></div>
            <div class="field full"><label>Test Bill Amount (₹)</label><input id="hub-amt" class="input" type="number" min="1" value="${ui.qrTestAmount}" /></div>
          </div>
          <div class="qr-display">
            <div class="qr-frame" id="hub-svg" style="min-width:210px;min-height:210px;">${autoSvg || '<span class="qr-caption">Enter your UPI ID above &amp; click Save</span>'}</div>
            <button class="btn btn-primary btn-sm" id="hub-save" type="button">Save UPI Details</button>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-hm]').forEach((b) => { b.onclick = () => S.updateSettings({ qrMode: b.dataset.hm }); });
    const f1 = el.querySelector('#hub-file'); if (f1) f1.onchange = (e) => handleQrImageUpload(e.target.files[0]);
    const f2 = el.querySelector('#hub-rep'); if (f2) f2.onchange = (e) => handleQrImageUpload(e.target.files[0]);
    const rm = el.querySelector('#hub-rm'); if (rm) rm.onclick = () => { S.updateSettings({ customQrDataUrl: '', customQrFilename: '' }); toast('QR removed'); };
    el.querySelector('#hub-save').onclick = () => {
      S.updateSettings({ upiId: el.querySelector('#hub-upi').value.trim(), upiName: el.querySelector('#hub-name').value.trim(), qrMode: 'auto' });
      toast('UPI ID saved — dynamic QR active!');
    };
    el.querySelector('#hub-amt').oninput = (e) => {
      ui.qrTestAmount = Math.max(1, Number(e.target.value) || 1);
      const u = S.buildUpiUri(ui.qrTestAmount, 'PREVIEW');
      if (u) el.querySelector('#hub-svg').innerHTML = QR.toSVG(u, { size: 196, margin: 2 });
    };
  }

  // ---------- View 7: Sales Analytics (Brand & Category BI) ----------
  function renderAnalytics() {
    const el = document.getElementById('view-analytics');
    const ws = S.ws;
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const inRange = (iso) => {
      const t = new Date(iso).getTime();
      if (ui.analyticsRange === 'today') return new Date(iso).toDateString() === new Date().toDateString();
      if (ui.analyticsRange === '7d') return now - t <= 7 * dayMs;
      if (ui.analyticsRange === '30d') return now - t <= 30 * dayMs;
      return true;
    };
    const orders = ws.orders.filter((o) => o.status === 'Paid' && inRange(o.createdAt));
    const revenue = orders.reduce((s, o) => s + o.netTotal, 0);
    const gstTotal = orders.reduce((s, o) => s + (o.taxTotal || 0), 0);
    const units = orders.reduce((s, o) => s + (o.items || []).reduce((k, i) => k + i.qty, 0), 0);
    const aov = orders.length ? Math.round(revenue / orders.length) : 0;

    const dayMap = new Map();
    const brandMap = new Map();
    const prodMap = new Map();
    orders.forEach((o) => {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cur = dayMap.get(key) || { key, label: S.formatDateShort(o.createdAt), revenue: 0, orders: 0 };
      cur.revenue += o.netTotal; cur.orders += 1;
      dayMap.set(key, cur);
      (o.items || []).forEach((li) => {
        const b = li.brand || 'Other';
        const bm = brandMap.get(b) || { category: b, revenue: 0, units: 0 };
        bm.revenue += li.lineTotal; bm.units += li.qty;
        brandMap.set(b, bm);
        const pm = prodMap.get(li.productId) || { ...li, units: 0, revenue: 0 };
        pm.units += li.qty; pm.revenue += li.lineTotal;
        prodMap.set(li.productId, pm);
      });
    });

    const series = Array.from(dayMap.values()).sort((a, b) => a.key.localeCompare(b.key));
    const bSum = Array.from(brandMap.values()).reduce((s, x) => s + x.revenue, 0) || 1;
    const brandRows = Array.from(brandMap.values()).map((b) => ({ ...b, share: Math.round((b.revenue / bSum) * 100) })).sort((a, b) => b.revenue - a.revenue);
    const topProds = Array.from(prodMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
    const payRows = ['UPI QR', 'Card', 'Cash'].map((m) => {
      const r = orders.filter((o) => o.paymentMethod === m).reduce((s, o) => s + o.netTotal, 0);
      return { method: m, revenue: r, share: revenue > 0 ? Math.round((r / revenue) * 100) : 0 };
    });

    const hasDemo = ws.orders.some((o) => o.isDemo);

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">Sales Analytics &amp; Brand BI</h2>
          <p class="section-sub">Track Asian Paints vs British Paints vs Esdee Paints revenue, payment split, GST, and top movers.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="seg-toggle">
            ${[['today', 'Today'], ['7d', '7D'], ['30d', '30D'], ['all', 'All']].map(([k, l]) => `<button class="seg-btn ${ui.analyticsRange === k ? 'active' : ''}" data-ar="${k}" type="button">${l}</button>`).join('')}
          </div>
          <button class="btn btn-outline btn-sm" id="an-exp" type="button">Export CSV</button>
        </div>
      </div>

      <div class="demo-banner">
        <span>${orders.length ? (hasDemo ? 'Showing sample preview sales. Clear anytime for live-only figures.' : 'Showing 100% real recorded sales.') : 'No sales recorded yet. Complete a bill or preview the charts with sample paint orders.'}</span>
        ${hasDemo
          ? `<button class="btn btn-outline btn-sm" id="an-clr" type="button">Clear Sample Sales</button>`
          : `<button class="btn btn-gold btn-sm" id="an-seed" type="button">Preview Sample Sales</button>`}
      </div>

      <div class="kpi-grid kpi-grid-5">
        <div class="kpi-card"><div class="kpi-label">Net Revenue</div><div class="kpi-value">${S.formatMoney(revenue)}</div><div class="kpi-sub">Paid bills incl. GST</div></div>
        <div class="kpi-card"><div class="kpi-label">Total Bills</div><div class="kpi-value">${orders.length}</div><div class="kpi-sub">Selected window</div></div>
        <div class="kpi-card"><div class="kpi-label">Avg. Bill</div><div class="kpi-value">${S.formatMoney(aov)}</div><div class="kpi-sub">Net order value</div></div>
        <div class="kpi-card"><div class="kpi-label">Packs Sold</div><div class="kpi-value">${units}</div><div class="kpi-sub">Total units billed</div></div>
        <div class="kpi-card"><div class="kpi-label">GST Collected</div><div class="kpi-value">${S.formatMoney(gstTotal)}</div><div class="kpi-sub">CGST + SGST</div></div>
      </div>

      <div class="analytics-row">
        <div class="card"><h3 class="card-title">Revenue Trend</h3><p class="card-sub">Daily net paint sales.</p>${C.renderRevenueChart(series, S.formatMoney)}</div>
        <div class="card"><h3 class="card-title">Brand Performance</h3><p class="card-sub">Asian Paints vs British Paints vs Esdee Paints.</p>${C.renderCategoryBars(brandRows, S.formatMoney)}</div>
      </div>

      <div class="analytics-row-even">
        <div class="card"><h3 class="card-title">Payment Mix</h3><p class="card-sub">UPI QR vs Card vs Cash.</p>${C.renderPaymentDonut(payRows, revenue, S.formatMoney)}</div>
        <div class="card">
          <h3 class="card-title">Top Selling SKUs</h3>
          <p class="card-sub">Fastest-moving paint packs by gross revenue.</p>
          ${topProds.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Product</th><th class="num">Qty</th><th class="num">Revenue</th></tr></thead><tbody>
            ${topProds.map((p) => `<tr><td><div class="item-cell">${thumbHTML(p, 'thumb thumb-sm')}<div><div class="item-cell-title">${esc(p.name)} (${esc(p.packSize)})</div><div class="item-cell-sub">${esc(p.brand)}</div></div></div></td><td class="num">${p.units}</td><td class="num"><strong>${S.formatMoney(p.revenue)}</strong></td></tr>`).join('')}
          </tbody></table></div>` : `<div class="chart-empty">Complete a bill to see top selling paints here.</div>`}
        </div>
      </div>
    `;

    el.querySelectorAll('[data-ar]').forEach((b) => { b.onclick = () => { ui.analyticsRange = b.dataset.ar; renderAnalytics(); }; });
    el.querySelector('#an-exp').onclick = () => { S.exportOrdersCSV(orders); toast('Sales CSV exported'); };
    const sd = el.querySelector('#an-seed'); if (sd) sd.onclick = () => { S.seedDemoSales(); toast('Sample paint sales loaded for preview!'); };
    const cl = el.querySelector('#an-clr'); if (cl) cl.onclick = () => { S.clearDemoOrders(); toast('Sample sales cleared'); };
  }

  // ---------- View 8: SaaS Plans ----------
  function renderPlans() {
    const el = document.getElementById('view-plans');
    const sub = S.subscription;
    const isAnnual = sub.billingCycle === 'annual';
    el.innerHTML = `
      <div class="section-head">
        <div><h2 class="section-title">Subscription Plans</h2><p class="section-sub">Scale from one Sendhwa counter to a multi-city paint distribution network.</p></div>
        <div class="seg-toggle">
          <button class="seg-btn ${!isAnnual ? 'active' : ''}" data-cy="monthly" type="button">Monthly</button>
          <button class="seg-btn ${isAnnual ? 'active' : ''}" data-cy="annual" type="button">Annual (Save 20%)</button>
        </div>
      </div>
      <div class="plans-grid">
        ${D.SAAS_PLANS.map((p) => {
          const active = sub.planId === p.id;
          const price = isAnnual ? p.annualPrice : p.monthlyPrice;
          return `
            <div class="plan-card ${p.highlight ? 'highlight' : ''} ${active ? 'active-tier' : ''}">
              ${p.highlight ? `<div class="plan-card-badge">Recommended</div>` : ''}
              <h3 class="plan-name">${esc(p.name)}</h3>
              <p class="plan-tagline">${esc(p.tagline)}</p>
              <div class="plan-price-row"><span class="plan-price">${price === 0 ? '₹0' : S.formatMoney(price)}</span><span class="plan-per">/ month</span></div>
              <div class="plan-limits"><span>${esc(p.limitStores)}</span><span>${esc(p.limitProducts)}</span><span>${esc(p.limitStaff)}</span></div>
              <ul class="plan-features">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
              <button class="btn ${p.highlight ? 'btn-gold' : (active ? 'btn-outline' : 'btn-primary')} btn-block" data-sp="${esc(p.id)}" type="button" ${active ? 'disabled' : ''}>${active ? 'Active Plan' : `Switch to ${esc(p.name)}`}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    el.querySelectorAll('[data-cy]').forEach((b) => { b.onclick = () => S.setBillingCycle(b.dataset.cy); });
    el.querySelectorAll('[data-sp]').forEach((b) => { b.onclick = () => { const p = S.setPlan(b.dataset.sp); if (p) toast(`Switched to ${p.name}`); }; });
  }

  // ---------- View 9: Settings ----------
  function renderSettings() {
    const el = document.getElementById('view-settings');
    const ws = S.ws;
    const s = ws.settings;
    el.innerHTML = `
      <div class="section-head"><div><h2 class="section-title">Store Settings &amp; Team</h2><p class="section-sub">Update your Sendhwa showroom name, GSTIN, address, staff roles, branches, and full backup.</p></div></div>
      <div class="analytics-row-even">
        <form class="card" id="set-form">
          <h3 class="card-title">Showroom &amp; Tax Details</h3>
          <p class="card-sub">Shown on every invoice, WhatsApp bill, and printed rate card.</p>
          <div class="form-grid">
            <div class="field"><label>Shop Name</label><input id="st-n" class="input" required value="${esc(s.storeName)}" /></div>
            <div class="field"><label>Branch / City</label><input id="st-b" class="input" value="${esc(s.branchLabel || '')}" /></div>
            <div class="field"><label>Invoice Prefix</label><input id="st-px" class="input" value="${esc(s.invoicePrefix)}" /></div>
            <div class="field"><label>GSTIN</label><input id="st-g" class="input" value="${esc(s.gstin)}" /></div>
            <div class="field"><label>Phone</label><input id="st-ph" class="input" value="${esc(s.phone)}" /></div>
            <div class="field"><label>Email</label><input id="st-em" class="input" value="${esc(s.email)}" /></div>
            <div class="field full"><label>Shop Address</label><input id="st-ad" class="input" value="${esc(s.address)}" /></div>
            <div class="field full" style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" type="submit">Save Settings</button></div>
          </div>
        </form>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <h3 class="card-title" style="margin:0;">Team Seats</h3>
              <button class="btn btn-outline btn-sm" id="st-inv" type="button">+ Invite</button>
            </div>
            <table class="data-table"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>
              ${(ws.team || []).map((m) => `<tr><td><strong>${esc(m.name)}</strong><div style="font-size:11px;color:var(--muted);">${esc(m.email)}</div></td><td>${esc(m.role)}</td><td><span class="status-chip status-paid">${esc(m.status)}</span></td><td>${ws.team.length > 1 ? `<button class="btn btn-ghost btn-sm" data-tmr="${esc(m.id)}" type="button">✕</button>` : ''}</td></tr>`).join('')}
            </tbody></table>
          </div>
          <div class="card">
            <h3 class="card-title">Administration Mode Security PIN</h3>
            <p class="card-sub">Required when unlocking Administration Mode from Customer Mode. ${S.access.pinIsDefault ? 'Default PIN: <strong>1234</strong>.' : 'Custom PIN active.'}</p>
            <form id="pin-change-form" class="form-grid" style="margin-bottom:12px;">
              <div class="field"><label>Current PIN</label><input id="pc-cur" class="input" type="password" inputmode="numeric" maxlength="8" required placeholder="••••" /></div>
              <div class="field"><label>New PIN (4–8 digits)</label><input id="pc-new" class="input" type="password" inputmode="numeric" maxlength="8" required placeholder="e.g. 5678" /></div>
              <div class="field full" style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;">
                <button class="btn btn-outline btn-sm" id="st-enter-cust" type="button">Switch to Customer Mode Now</button>
                <button class="btn btn-primary btn-sm" type="submit">Update PIN</button>
              </div>
            </form>
          </div>
          <div class="card">
            <h3 class="card-title">Branches &amp; Backup</h3>
            <p class="card-sub">Keep a safe JSON copy of all prices, QR code, customers, and bills.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-gold btn-sm" id="st-nw" type="button">+ New Branch</button>
              <button class="btn btn-outline btn-sm" id="st-exp" type="button">Export JSON</button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer;">Import JSON<input id="st-imp" type="file" accept="application/json" hidden /></label>
            </div>
          </div>
        </div>
      </div>
    `;
    el.querySelector('#set-form').onsubmit = (e) => {
      e.preventDefault();
      S.updateSettings({
        storeName: document.getElementById('st-n').value.trim(),
        branchLabel: document.getElementById('st-b').value.trim(),
        invoicePrefix: document.getElementById('st-px').value.trim().toUpperCase(),
        gstin: document.getElementById('st-g').value.trim(),
        phone: document.getElementById('st-ph').value.trim(),
        email: document.getElementById('st-em').value.trim(),
        address: document.getElementById('st-ad').value.trim(),
      });
      toast('Store details saved!');
    };
    el.querySelector('#st-inv').onclick = () => {
      openModal('Invite Staff Member', `<form id="tm-f" class="form-grid"><div class="field full"><label>Name</label><input id="tm-n" class="input" required /></div><div class="field full"><label>Email</label><input id="tm-e" class="input" type="email" required /></div><div class="field full"><label>Role</label><select id="tm-r" class="select"><option>Billing Cashier</option><option>Store Manager</option><option>Owner</option></select></div><div class="field full" style="display:flex;justify-content:flex-end;gap:8px;"><button class="btn btn-outline" type="button" id="tm-c">Cancel</button><button class="btn btn-primary" type="submit">Invite</button></div></form>`, true);
      document.getElementById('tm-c').onclick = closeModal;
      document.getElementById('tm-f').onsubmit = (e) => { e.preventDefault(); S.addTeamMember({ name: document.getElementById('tm-n').value, email: document.getElementById('tm-e').value, role: document.getElementById('tm-r').value }); closeModal(); toast('Staff invited'); };
    };
    el.querySelectorAll('[data-tmr]').forEach((b) => { b.onclick = () => S.removeTeamMember(b.dataset.tmr); });
    el.querySelector('#st-nw').onclick = () => openNewWorkspaceModal();
    el.querySelector('#st-enter-cust').onclick = () => switchToCustomerMode();
    el.querySelector('#pin-change-form').onsubmit = (e) => {
      e.preventDefault();
      const res = S.setOwnerPin(document.getElementById('pc-cur').value, document.getElementById('pc-new').value);
      if (res.ok) {
        document.getElementById('pc-cur').value = '';
        document.getElementById('pc-new').value = '';
        toast('Administration PIN updated!');
        renderSettings();
      } else {
        toast(res.error);
      }
    };
    el.querySelector('#st-exp').onclick = () => { S.exportBackupJSON(); toast('Backup downloaded'); };
    el.querySelector('#st-imp').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { S.importBackupJSON(r.result); toast('Backup restored!'); } catch (_err) { toast('Invalid JSON file'); } };
      r.readAsText(f);
    };
  }

  function openNewWorkspaceModal() {
    openModal('Create New Branch', `<form id="nwf" class="form-grid"><div class="field full"><label>Store Name</label><input id="nw-n" class="input" required value="${esc(S.ws.settings.storeName)}" /></div><div class="field"><label>Branch</label><input id="nw-b" class="input" required placeholder="Indore Road Godown" /></div><div class="field"><label>Prefix</label><input id="nw-p" class="input" required value="SRG" /></div><div class="field full" style="display:flex;justify-content:flex-end;gap:8px;"><button class="btn btn-outline" type="button" id="nw-c">Cancel</button><button class="btn btn-primary" type="submit">Create</button></div></form>`, true);
    document.getElementById('nw-c').onclick = closeModal;
    document.getElementById('nwf').onsubmit = (e) => { e.preventDefault(); S.createNewWorkspace({ storeName: document.getElementById('nw-n').value, branchLabel: document.getElementById('nw-b').value, prefix: document.getElementById('nw-p').value }); closeModal(); toast('New branch created!'); };
  }

  // ---------- Drawer & Invoice Print ----------
  function renderDrawer() {
    const bill = S.computeBill();
    const body = document.getElementById('drawer-body');
    const foot = document.getElementById('drawer-foot');
    if (!bill.items.length) {
      body.innerHTML = `<div class="empty-state"><h3>Bag is empty</h3><p>Pick paints &amp; pack sizes to create an instant GST bill.</p></div>`;
      foot.innerHTML = `<button class="btn btn-primary btn-block" id="dr-shop" type="button">Browse Paints</button>`;
      foot.querySelector('#dr-shop').onclick = () => { closeDrawer(); switchView('shop'); };
      return;
    }
    body.innerHTML = bill.items.map((li) => `
      <div class="drawer-item">
        ${thumbHTML(li, 'thumb')}
        <div style="min-width:0;">
          <div style="font-weight:600;font-size:12.5px;">${esc(li.name)} (${esc(li.packSize)})</div>
          <div style="font-size:11px;color:var(--muted);">${esc(li.brand)} · ${S.formatMoney(li.unitPrice)}</div>
          <div class="stepper stepper-light" style="margin-top:6px;">
            <button class="stepper-btn" data-dr-dec="${esc(li.productId)}" type="button">−</button>
            <span class="stepper-val">${li.qty}</span>
            <button class="stepper-btn" data-dr-inc="${esc(li.productId)}" type="button">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <strong style="display:block;font-size:13px;">${S.formatMoney(li.lineTotal)}</strong>
          <button class="btn btn-ghost btn-sm" data-dr-rm="${esc(li.productId)}" type="button" style="font-size:11px;padding:2px 5px;">Remove</button>
        </div>
      </div>
    `).join('');
    foot.innerHTML = `
      <div class="bill-line"><span>Subtotal</span><span>${S.formatMoney(bill.subtotal)}</span></div>
      <div class="bill-line muted"><span>GST</span><span>${S.formatMoney(bill.taxTotal, true)}</span></div>
      <div class="bill-line" style="font-size:16px;font-weight:700;"><span>Net Total</span><span>${S.formatMoney(bill.netTotal)}</span></div>
      <button class="btn btn-primary btn-block" id="dr-go" type="button" style="margin-top:10px;">Auto-Bill &amp; Payment QR →</button>
    `;
    body.querySelectorAll('[data-dr-inc]').forEach((b) => { b.onclick = () => S.addToCart(b.dataset.drInc, 1); });
    body.querySelectorAll('[data-dr-dec]').forEach((b) => { b.onclick = () => { const ex = S.ws.cart.find((c) => c.productId === b.dataset.drDec); if (ex) S.setCartQty(b.dataset.drDec, ex.qty - 1); }; });
    body.querySelectorAll('[data-dr-rm]').forEach((b) => { b.onclick = () => S.removeFromCart(b.dataset.drRm); });
    foot.querySelector('#dr-go').onclick = () => { closeDrawer(); switchView('billing'); };
  }

  function invoiceHtml(order) {
    const s = S.ws.settings;
    const qrInfo = buildQrMarkup(order.netTotal, order.invoiceNo, 114);
    return `
      <div class="print-invoice">
        <div class="print-head">
          <div>
            <div class="print-brand">${esc(s.storeName)}</div>
            <div style="font-size:11px;color:#666;">${esc(s.address)}</div>
            <div style="font-size:11px;color:#666;">${esc(s.phone)} · GSTIN: <strong>${esc(s.gstin)}</strong></div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:10px;letter-spacing:0.14em;color:#A6834D;text-transform:uppercase;font-weight:700;">Tax Invoice</div>
            <div style="font-family:ui-monospace,monospace;font-size:15px;font-weight:700;">${esc(order.invoiceNo)}</div>
            <div style="font-size:11px;color:#666;">${S.formatDateTime(order.createdAt)}</div>
          </div>
        </div>
        <div style="margin-bottom:14px;font-size:12.5px;"><strong>Billed To:</strong> ${esc(order.customerName || 'Walk-in Client')} ${order.customerPhone ? '· ' + esc(order.customerPhone) : ''}</div>
        <table class="data-table" style="margin-bottom:16px;">
          <thead><tr><th>Product</th><th>Size</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">GST</th><th class="num">Amount</th></tr></thead>
          <tbody>${(order.items || []).map((i) => `<tr><td><strong>${esc(i.name)}</strong><div style="font-size:10px;color:#777;">${esc(i.brand || '')} · ${esc(i.sku)}</div></td><td>${esc(i.packSize || '')}</td><td class="num">${i.qty}</td><td class="num">${S.formatMoney(i.unitPrice)}</td><td class="num">${i.gstRate}%</td><td class="num"><strong>${S.formatMoney(i.lineTotal)}</strong></td></tr>`).join('')}</tbody>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;">
          <div style="text-align:center;"><div style="border:1px solid #DDD;padding:8px;border-radius:10px;display:inline-block;background:#FFF;">${qrInfo.html}</div><div style="font-size:10px;color:#666;margin-top:4px;">Scan to Pay · ${S.formatMoney(order.netTotal)}</div></div>
          <div style="min-width:240px;flex:1;max-width:300px;">${totalsHtml({ itemCount: (order.items || []).reduce((s, i) => s + i.qty, 0), catalogSavings: 0, ...order })}</div>
        </div>
      </div>
    `;
  }

  function openInvoiceModal(order, confirmed = false) {
    openModal(confirmed ? `Bill Saved · ${order.invoiceNo}` : `Invoice · ${order.invoiceNo}`, `
      ${confirmed ? `<div style="background:var(--ok-soft);color:var(--ok);padding:10px 14px;border-radius:10px;font-size:12.5px;font-weight:600;margin-bottom:14px;">Invoice recorded in Orders Ledger, CRM &amp; Sales Analytics.</div>` : ''}
      ${invoiceHtml(order)}
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px;border-top:1px solid var(--line);padding-top:14px;">
        <button class="btn btn-outline btn-sm" id="im-close" type="button">Close</button>
        <button class="btn btn-primary btn-sm" id="im-print" type="button">Print / Save PDF</button>
      </div>
    `);
    document.getElementById('im-close').onclick = closeModal;
    document.getElementById('im-print').onclick = () => printOrder(order);
  }

  function printOrder(order) { document.getElementById('print-root').innerHTML = invoiceHtml(order); window.print(); }

  function printRateCard() {
    const s = S.ws.settings;
    document.getElementById('print-root').innerHTML = `
      <div class="print-invoice">
        <div class="print-head"><div><div class="print-brand">${esc(s.storeName)}</div><div style="font-size:11px;color:#666;">Master Paint Rate Card · ${esc(s.branchLabel || '')}</div></div><div style="text-align:right;font-size:11px;color:#666;">${S.formatDateShort(new Date().toISOString())}<br/>${esc(s.phone)}</div></div>
        <table class="data-table"><thead><tr><th>Brand</th><th>Product</th><th>Size</th><th>Base</th><th class="num">MRP</th><th class="num">Selling</th><th class="num">GST</th></tr></thead><tbody>
          ${S.ws.products.map((p) => `<tr><td>${esc(p.brand)}</td><td><strong>${esc(p.name)}</strong></td><td>${esc(p.packSize)}</td><td>${esc(p.base)}</td><td class="num">${p.mrp > 0 ? S.formatMoney(p.mrp) : '—'}</td><td class="num">${p.price > 0 ? S.formatMoney(p.price) : '—'}</td><td class="num">${p.gstRate}%</td></tr>`).join('')}
        </tbody></table>
      </div>
    `;
    window.print();
  }

  function renderActiveView() {
    switch (ui.activeView) {
      case 'shop': renderShop(); break;
      case 'billing': renderBilling(); break;
      case 'pricelist': renderPriceList(); break;
      case 'orders': renderOrders(); break;
      case 'customers': renderCustomers(); break;
      case 'qrhub': renderQrHub(); break;
      case 'analytics': renderAnalytics(); break;
      case 'plans': renderPlans(); break;
      case 'settings': renderSettings(); break;
    }
  }

  function renderAll() {
    renderChrome();
    renderActiveView();
    if (document.getElementById('bag-drawer').classList.contains('open')) renderDrawer();
  }

  function bindShell() {
    document.querySelectorAll('[data-view]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    document.getElementById('open-drawer-btn').onclick = openDrawer;
    document.getElementById('close-drawer-btn').onclick = closeDrawer;
    document.getElementById('drawer-backdrop').onclick = closeDrawer;
    document.getElementById('btn-quick-bill').onclick = () => switchView('billing');
    document.getElementById('modal-close-btn').onclick = closeModal;
    document.getElementById('modal-backdrop').addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') closeModal(); });
    document.getElementById('hamburger-btn').onclick = () => { document.getElementById('sidebar').classList.toggle('open'); document.getElementById('sidebar-overlay').classList.toggle('open'); };
    document.getElementById('sidebar-overlay').onclick = () => { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-overlay').classList.remove('open'); };
    document.getElementById('mode-btn-owner').onclick = () => {
      if (S.isOwnerMode()) { toast('Already in Administration Mode'); return; }
      openOwnerPinModal();
    };
    document.getElementById('mode-btn-customer').onclick = () => {
      if (!S.isOwnerMode()) { toast('Already in Customer Mode'); return; }
      switchToCustomerMode();
    };
    document.getElementById('ws-switcher-btn').onclick = (e) => {
      if (!S.isOwnerMode()) { toast('Switch to Administration Mode to manage branches'); return; }
      e.stopPropagation();
      document.getElementById('ws-dropdown').classList.toggle('open');
      document.getElementById('notif-popover').classList.remove('open');
    };
    document.getElementById('bell-btn').onclick = (e) => { e.stopPropagation(); renderNotifications(); document.getElementById('notif-popover').classList.toggle('open'); document.getElementById('ws-dropdown').classList.remove('open'); };
    document.getElementById('global-search').addEventListener('input', (e) => renderGlobalSearch(e.target.value));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.sidebar-top')) document.getElementById('ws-dropdown').classList.remove('open');
      if (!e.target.closest('.topbar-right')) document.getElementById('notif-popover').classList.remove('open');
      if (!e.target.closest('.topbar-center')) document.getElementById('cmd-results').classList.remove('open');
    });
    document.getElementById('btn-sign-out').onclick = () => {
      document.getElementById('auth-name').value = S.session.userName;
      document.getElementById('auth-email').value = S.session.email;
      document.getElementById('auth-role').value = S.session.role;
      S.signOut();
    };
    document.getElementById('auth-form').onsubmit = (e) => {
      e.preventDefault();
      const role = document.getElementById('auth-role').value;
      const name = document.getElementById('auth-name').value;
      const email = document.getElementById('auth-email').value;
      if (role === 'Customer') {
        S.enterCustomerMode();
        ui.activeView = 'shop';
        S.signIn({ userName: name, email, role: 'Customer' });
        toast('Entered Customer Mode — prices locked');
      } else {
        const wasOwner = S.isOwnerMode();
        S.signIn({ userName: name, email, role });
        if (!wasOwner) {
          openOwnerPinModal('shop');
        } else {
          toast(`Welcome back, ${name} (Administration Mode)`);
        }
      }
    };
  }

  S.subscribe(renderAll);
  document.addEventListener('DOMContentLoaded', () => { bindShell(); renderAll(); });
})();
