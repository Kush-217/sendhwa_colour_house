/**
 * SENDHWA COLOUR HOUSE — Multi-Tenant Paint Shop SaaS Store
 * Supports independent store branches, 340+ paint SKUs grouped into families,
 * live GST billing, bulk price import, CRM, brand analytics, and SaaS plans.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'sendhwa_colour_house_saas_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createWorkspace(opts = {}) {
    const D = global.PAINT_DATA;
    const products = D.buildDefaultProducts();
    const prefix = (opts.prefix || 'SCH').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 5) || 'SCH';

    return {
      id: opts.id || 'ws-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      createdAt: new Date().toISOString(),
      products,
      cart: [],
      orders: [],
      manualCustomers: [],
      team: clone(opts.team || D.DEFAULT_TEAM),
      usingSampleRates: false,
      settings: {
        ...clone(D.DEFAULT_SETTINGS),
        storeName: opts.storeName || D.DEFAULT_SETTINGS.storeName,
        branchLabel: opts.branchLabel || D.DEFAULT_SETTINGS.branchLabel,
        invoicePrefix: prefix,
        address: opts.address || D.DEFAULT_SETTINGS.address,
        phone: opts.phone || D.DEFAULT_SETTINGS.phone,
        email: opts.email || D.DEFAULT_SETTINGS.email,
        gstin: opts.gstin || D.DEFAULT_SETTINGS.gstin,
      },
      billDraft: {
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        notes: '',
        discountType: 'percent',
        discountValue: 0,
        taxMode: D.DEFAULT_SETTINGS.taxMode,
        gstMode: D.DEFAULT_SETTINGS.defaultGstMode,
        flatGstRate: D.DEFAULT_SETTINGS.flatGstRate,
        paymentMethod: 'UPI QR',
      },
      nextInvoiceSeq: 1001,
    };
  }

  function createInitialRoot() {
    const flagship = createWorkspace({
      id: 'ws-sendhwa-main',
      storeName: 'SENDHWA COLOUR HOUSE',
      branchLabel: 'Sendhwa Flagship · MP',
      prefix: 'SCH',
    });
    return {
      activeWorkspaceId: flagship.id,
      workspaces: [flagship],
      subscription: {
        planId: 'pro',
        billingCycle: 'annual',
        status: 'Active',
        renewsOn: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
        invoices: [
          {
            id: 'SUB-2026-01',
            date: new Date().toISOString(),
            plan: 'Showroom Pro (Annual)',
            amount: 14388,
            status: 'Active',
          },
        ],
      },
      session: {
        signedIn: true,
        userName: 'Store Owner',
        email: 'owner@sendhwacolourhouse.in',
        role: 'Owner',
      },
      access: {
        mode: 'owner', // 'owner' | 'customer'
        pin: '1234',
        pinIsDefault: true,
      },
    };
  }

  function mergeOfficialImages(products) {
    const map = global.PAINT_DATA.PRODUCT_IMAGE_MAP || {};
    const getMrp = global.PAINT_DATA.getWebMrp;
    products.forEach((p) => {
      if (!p.customImage && map[p.name]) p.image = map[p.name];
      // Non-destructive upgrade: only fill unpriced (0/0) SKUs with researched Web MRPs
      if ((!p.mrp || p.mrp === 0) && (!p.price || p.price === 0) && getMrp) {
        const mrp = getMrp(p.name, p.packSize);
        if (mrp > 0) {
          p.mrp = mrp;
          p.price = mrp;
          p.rateSource = 'web-mrp';
          if (!p.stock) p.stock = 12;
        }
      }
    });
  }

  function loadRoot() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialRoot();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.workspaces) || !parsed.workspaces.length) {
        return createInitialRoot();
      }
      const fallback = createInitialRoot();
      parsed.workspaces.forEach((w) => {
        if (Array.isArray(w.products)) mergeOfficialImages(w.products);
      });
      return {
        activeWorkspaceId: parsed.workspaces.some((w) => w.id === parsed.activeWorkspaceId)
          ? parsed.activeWorkspaceId
          : parsed.workspaces[0].id,
        workspaces: parsed.workspaces,
        subscription: { ...fallback.subscription, ...(parsed.subscription || {}) },
        session: { ...fallback.session, ...(parsed.session || {}) },
        access: { ...fallback.access, ...(parsed.access || {}) },
      };
    } catch (_e) {
      return createInitialRoot();
    }
  }

  const root = loadRoot();
  const listeners = new Set();

  function activeWs() {
    let ws = root.workspaces.find((w) => w.id === root.activeWorkspaceId);
    if (!ws) { ws = root.workspaces[0]; root.activeWorkspaceId = ws.id; }
    if (!Array.isArray(ws.manualCustomers)) ws.manualCustomers = [];
    if (!Array.isArray(ws.team)) ws.team = clone(global.PAINT_DATA.DEFAULT_TEAM);
    return ws;
  }

  const api = {
    get root() { return root; },
    get ws() { return activeWs(); },
    get workspaces() { return root.workspaces; },
    get subscription() { return root.subscription; },
    get session() { return root.session; },
    get access() { return root.access || (root.access = { mode: 'owner', pin: '1234', pinIsDefault: true }); },
  };

  function isOwnerMode() {
    return api.access.mode !== 'customer';
  }

  function verifyOwnerPin(pin) {
    return String(pin || '').trim() === String(api.access.pin || '1234');
  }

  function enterCustomerMode() {
    api.access.mode = 'customer';
    emit();
  }

  function enterOwnerMode(pin) {
    if (!verifyOwnerPin(pin)) return false;
    api.access.mode = 'owner';
    emit();
    return true;
  }

  function setOwnerPin(currentPin, newPin) {
    if (!isOwnerMode()) return { ok: false, error: 'Administration Mode required.' };
    if (!verifyOwnerPin(currentPin)) return { ok: false, error: 'Current PIN is incorrect.' };
    const clean = String(newPin || '').trim();
    if (!/^\d{4,8}$/.test(clean)) return { ok: false, error: 'PIN must be 4 to 8 digits.' };
    api.access.pin = clean;
    api.access.pinIsDefault = false;
    emit();
    return { ok: true };
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function emit() {
    const ok = persist();
    listeners.forEach((fn) => fn(activeWs(), root));
    return ok;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  // ---- Plans & Workspaces ----
  function getPlan() {
    return global.PAINT_DATA.SAAS_PLANS.find((p) => p.id === root.subscription.planId)
      || global.PAINT_DATA.SAAS_PLANS[1];
  }

  function setPlan(planId, billingCycle) {
    if (!isOwnerMode()) return null;
    const plan = global.PAINT_DATA.SAAS_PLANS.find((p) => p.id === planId);
    if (!plan) return null;
    if (billingCycle) root.subscription.billingCycle = billingCycle;
    root.subscription.planId = plan.id;
    const isAnnual = root.subscription.billingCycle === 'annual';
    const amount = isAnnual ? plan.annualPrice * 12 : plan.monthlyPrice;
    root.subscription.invoices.unshift({
      id: `SUB-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 899))}`,
      date: new Date().toISOString(),
      plan: `${plan.name} (${isAnnual ? 'Annual' : 'Monthly'})`,
      amount,
      status: amount === 0 ? 'Free' : 'Paid',
    });
    emit();
    return plan;
  }

  function setBillingCycle(cycle) {
    if (!isOwnerMode()) return;
    root.subscription.billingCycle = cycle === 'monthly' ? 'monthly' : 'annual';
    emit();
  }

  function switchWorkspace(wsId) {
    if (!isOwnerMode()) return false;
    if (!root.workspaces.some((w) => w.id === wsId)) return false;
    root.activeWorkspaceId = wsId;
    emit();
    return true;
  }

  function createNewWorkspace({ storeName, branchLabel, prefix }) {
    if (!isOwnerMode()) return null;
    const ws = createWorkspace({
      storeName: storeName || 'NEW COLOUR HOUSE',
      branchLabel: branchLabel || 'Branch Counter',
      prefix: prefix || 'BR',
    });
    root.workspaces.push(ws);
    root.activeWorkspaceId = ws.id;
    emit();
    return ws;
  }

  function deleteWorkspace(wsId) {
    if (!isOwnerMode()) return false;
    if (root.workspaces.length <= 1) return false;
    root.workspaces = root.workspaces.filter((w) => w.id !== wsId);
    if (root.activeWorkspaceId === wsId) root.activeWorkspaceId = root.workspaces[0].id;
    emit();
    return true;
  }

  // ---- Auth Session ----
  function signOut() { root.session.signedIn = false; emit(); }
  function signIn({ email, userName, role }) {
    root.session.signedIn = true;
    if (email) root.session.email = email.trim();
    if (userName) root.session.userName = userName.trim();
    if (role) root.session.role = role;
    emit();
  }

  // ---- Formatters ----
  function formatMoney(amount, withDecimals = false) {
    const sym = activeWs().settings.currency || '₹';
    const num = Number(amount) || 0;
    const abs = Math.abs(num);
    const formatted = abs.toLocaleString('en-IN', {
      minimumFractionDigits: withDecimals ? 2 : 0,
      maximumFractionDigits: withDecimals ? 2 : 0,
    });
    return `${num < 0 ? '-' : ''}${sym}${formatted}`;
  }

  function formatDateShort(iso) {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  }

  function formatDateTime(iso) {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  function discountPct(mrp, price) {
    if (!mrp || mrp <= price || price <= 0) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
  }

  function getProduct(id) {
    return activeWs().products.find((p) => p.id === id) || null;
  }

  function getProductFamilies(productsList) {
    const list = productsList || activeWs().products;
    const map = new Map();
    list.forEach((p) => {
      const key = p.familyKey || `${p.brand}::${p.name}`;
      if (!map.has(key)) {
        map.set(key, {
          familyKey: key,
          brand: p.brand,
          category: p.category,
          subCategory: p.subCategory,
          name: p.name,
          base: p.base,
          image: p.image || '',
          variants: [],
        });
      }
      const fam = map.get(key);
      if (!fam.image && p.image) fam.image = p.image;
      fam.variants.push(p);
    });
    return Array.from(map.values());
  }

  // ---- Billing Engine ----
  function computeBill(customCart, customDraft) {
    const ws = activeWs();
    const cart = customCart || ws.cart;
    const draft = customDraft || ws.billDraft;
    const taxMode = draft.taxMode || 'exclusive';
    const gstMode = draft.gstMode || 'product';
    const flatRate = Math.max(0, Number(draft.flatGstRate) || 0);

    const items = cart
      .map((entry) => {
        const p = getProduct(entry.productId);
        if (!p || entry.qty <= 0) return null;
        const gstRate = gstMode === 'flat' ? flatRate : Math.max(0, Number(p.gstRate) || 0);
        const lineTotal = (Number(p.price) || 0) * entry.qty;
        return {
          productId: p.id,
          sku: p.sku,
          name: p.name,
          brand: p.brand,
          category: p.category,
          subCategory: p.subCategory,
          packSize: p.packSize,
          base: p.base,
          image: p.image,
          unitPrice: Number(p.price) || 0,
          mrp: Number(p.mrp) || 0,
          qty: entry.qty,
          gstRate,
          lineTotal,
        };
      })
      .filter(Boolean);

    const itemCount = items.reduce((s, i) => s + i.qty, 0);
    const mrpTotal = items.reduce((s, i) => s + (i.mrp > 0 ? i.mrp : i.unitPrice) * i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const catalogSavings = Math.max(0, mrpTotal - subtotal);

    let discountAmount = 0;
    const dVal = Math.max(0, Number(draft.discountValue) || 0);
    if (draft.discountType === 'flat') discountAmount = Math.min(subtotal, Math.round(dVal));
    else discountAmount = Math.round((subtotal * Math.min(100, dVal)) / 100);

    const ratio = subtotal > 0 ? discountAmount / subtotal : 0;
    let taxableTotal = 0;
    let taxTotal = 0;
    const slabMap = new Map();

    items.forEach((li) => {
      const discountedLine = li.lineTotal * (1 - ratio);
      let lineBase = 0;
      let lineTax = 0;
      if (taxMode === 'inclusive') {
        lineBase = discountedLine / (1 + li.gstRate / 100);
        lineTax = discountedLine - lineBase;
      } else {
        lineBase = discountedLine;
        lineTax = (discountedLine * li.gstRate) / 100;
      }
      taxableTotal += lineBase;
      taxTotal += lineTax;
      const cur = slabMap.get(li.gstRate) || { rate: li.gstRate, taxable: 0, tax: 0 };
      cur.taxable += lineBase;
      cur.tax += lineTax;
      slabMap.set(li.gstRate, cur);
    });

    taxableTotal = Math.round(taxableTotal * 100) / 100;
    taxTotal = Math.round(taxTotal * 100) / 100;
    const cgst = Math.round((taxTotal / 2) * 100) / 100;
    const sgst = Math.round((taxTotal - cgst) * 100) / 100;
    const taxSlabs = Array.from(slabMap.values())
      .map((s) => {
        const roundedTax = Math.round(s.tax * 100) / 100;
        const c = Math.round((roundedTax / 2) * 100) / 100;
        const sg = Math.round((roundedTax - c) * 100) / 100;
        return {
          rate: s.rate,
          halfRate: Math.round((s.rate / 2) * 100) / 100,
          taxable: Math.round(s.taxable * 100) / 100,
          tax: roundedTax,
          cgst: c,
          sgst: sg,
        };
      })
      .sort((a, b) => a.rate - b.rate);
    const rawGrand = taxMode === 'inclusive' ? subtotal - discountAmount : taxableTotal + taxTotal;
    const netTotal = Math.max(0, Math.round(rawGrand));
    const roundOff = Math.round((netTotal - rawGrand) * 100) / 100;

    return {
      items, itemCount, mrpTotal, subtotal, catalogSavings, discountAmount,
      taxableTotal, taxTotal, cgst, sgst, taxSlabs, roundOff, netTotal, taxMode, gstMode, flatGstRate: flatRate,
    };
  }

  function nextInvoicePreview() {
    const ws = activeWs();
    const prefix = (ws.settings.invoicePrefix || 'SCH').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || 'SCH';
    return `${prefix}-${new Date().getFullYear()}-${String(ws.nextInvoiceSeq).padStart(4, '0')}`;
  }

  // ---- Cart ----
  function addToCart(productId, qty = 1) {
    const p = getProduct(productId);
    if (!p) return null;
    const ws = activeWs();
    const ex = ws.cart.find((c) => c.productId === productId);
    if (ex) ex.qty += qty;
    else ws.cart.push({ productId, qty });
    emit();
    return p;
  }

  function setCartQty(productId, qty) {
    const ws = activeWs();
    const q = Math.floor(Number(qty));
    if (!Number.isFinite(q) || q <= 0) ws.cart = ws.cart.filter((c) => c.productId !== productId);
    else {
      const ex = ws.cart.find((c) => c.productId === productId);
      if (ex) ex.qty = q;
      else ws.cart.push({ productId, qty: q });
    }
    emit();
  }

  function removeFromCart(productId) {
    const ws = activeWs();
    ws.cart = ws.cart.filter((c) => c.productId !== productId);
    emit();
  }

  function clearCart() {
    const ws = activeWs();
    ws.cart = [];
    ws.billDraft.discountValue = 0;
    ws.billDraft.customerName = '';
    ws.billDraft.customerPhone = '';
    ws.billDraft.customerEmail = '';
    ws.billDraft.notes = '';
    emit();
  }

  function updateBillDraft(patch) {
    const ws = activeWs();
    if (!isOwnerMode()) {
      const safe = {};
      if ('customerName' in patch) safe.customerName = patch.customerName;
      if ('customerPhone' in patch) safe.customerPhone = patch.customerPhone;
      if ('customerEmail' in patch) safe.customerEmail = patch.customerEmail;
      if ('notes' in patch) safe.notes = patch.notes;
      if ('paymentMethod' in patch) safe.paymentMethod = patch.paymentMethod;
      ws.billDraft = { ...ws.billDraft, ...safe };
    } else {
      ws.billDraft = { ...ws.billDraft, ...patch };
    }
    emit();
  }

  // ---- Products / Price List ----
  function updateProduct(id, patch, silent = false) {
    if (!isOwnerMode()) return null;
    const ws = activeWs();
    const idx = ws.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const updated = { ...ws.products[idx], ...patch };
    if (patch.mrp !== undefined) updated.mrp = Math.max(0, Number(updated.mrp) || 0);
    if (patch.price !== undefined) updated.price = Math.max(0, Number(updated.price) || 0);
    if (patch.mrp !== undefined || patch.price !== undefined) updated.rateSource = 'custom';
    if (patch.gstRate !== undefined) updated.gstRate = Math.min(100, Math.max(0, Number(updated.gstRate) || 0));
    if (patch.stock !== undefined) updated.stock = Math.max(0, Math.floor(Number(updated.stock) || 0));
    if (patch.image !== undefined) updated.customImage = true;
    ws.products[idx] = updated;
    if (silent) persist();
    else emit();
    return updated;
  }

  function addProduct(prod) {
    if (!isOwnerMode()) return null;
    const ws = activeWs();
    const brand = prod.brand || 'Asian Paints';
    const bCode = { 'Asian Paints': 'AP', 'British Paints': 'BP', 'Esdee Paints': 'ED', 'Sundries / General': 'SG' }[brand] || 'PT';
    const record = {
      id: 'p-custom-' + Date.now(),
      familyKey: `${brand}::${prod.name.trim()}`,
      sku: (prod.sku || `${bCode}-${Date.now().toString().slice(-4)}`).toUpperCase(),
      name: prod.name.trim(),
      brand,
      category: prod.category || 'Interior Wall Paints',
      subCategory: (prod.subCategory || 'Custom').trim(),
      packSize: (prod.packSize || '1 L').trim(),
      base: (prod.base || 'Ready-Mix').trim(),
      mrp: Math.max(0, Number(prod.mrp) || 0),
      price: Math.max(0, Number(prod.price) || 0),
      gstRate: Math.min(100, Math.max(0, Number(prod.gstRate) || 18)),
      stock: Math.max(0, Math.floor(Number(prod.stock) || 0)),
      image: prod.image || '',
      customImage: !!prod.image,
    };
    ws.products.unshift(record);
    emit();
    return record;
  }

  function deleteProduct(id) {
    if (!isOwnerMode()) return false;
    const ws = activeWs();
    ws.products = ws.products.filter((p) => p.id !== id);
    ws.cart = ws.cart.filter((c) => c.productId !== id);
    emit();
    return true;
  }

  function getMissingDefaultProducts() {
    const ws = activeWs();
    const existingIds = new Set(ws.products.map((p) => p.id));
    const existingSkus = new Set(ws.products.map((p) => String(p.sku || '').toUpperCase()));
    return global.PAINT_DATA.buildDefaultProducts().filter((d) =>
      !existingIds.has(d.id) && !existingSkus.has(String(d.sku || '').toUpperCase())
    );
  }

  function restoreMissingProducts() {
    if (!isOwnerMode()) return { restored: 0, items: [] };
    const ws = activeWs();
    const missing = getMissingDefaultProducts();
    if (!missing.length) return { restored: 0, items: [] };
    ws.products = [...ws.products, ...missing];
    emit();
    return { restored: missing.length, items: missing };
  }

  function setFamilyImage(familyKey, dataUrl) {
    if (!isOwnerMode()) return false;
    const ws = activeWs();
    ws.products.forEach((p) => {
      if ((p.familyKey || `${p.brand}::${p.name}`) === familyKey) {
        p.image = dataUrl;
        p.customImage = true;
      }
    });
    emit();
    return true;
  }

  function loadSampleDemoRates() {
    if (!isOwnerMode()) return false;
    const ws = activeWs();
    const D = global.PAINT_DATA;
    ws.products.forEach((p) => {
      const webMrp = D.getWebMrp ? D.getWebMrp(p.name, p.packSize) : 0;
      if (webMrp > 0) {
        p.mrp = webMrp;
        p.price = webMrp;
        p.rateSource = 'web-mrp';
        if (!p.stock) p.stock = 12;
      } else {
        const est = D.estimateSampleRate(p);
        p.mrp = est.mrp;
        p.price = est.price;
        p.stock = est.stock;
      }
    });
    ws.usingSampleRates = false;
    emit();
    return true;
  }

  function resetRatesToZero() {
    if (!isOwnerMode()) return false;
    const ws = activeWs();
    ws.products.forEach((p) => { p.mrp = 0; p.price = 0; p.stock = 0; });
    ws.usingSampleRates = false;
    emit();
    return true;
  }

  /**
   * Bulk price updater — accepts CSV or tab-separated lines:
   * Formats supported:
   *   SKU, Price [, MRP, Stock]
   *   Product Name, Pack Size, Price [, MRP, Stock]
   */
  function bulkImportRates(rawText) {
    if (!isOwnerMode()) return { updated: 0, unmatched: [], blocked: true };
    const ws = activeWs();
    const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let updated = 0;
    let unmatched = [];

    lines.forEach((line) => {
      if (/^sku\b|^category\b|^brand\b/i.test(line)) return;
      const parts = line.includes('\t') ? line.split('\t').map((s) => s.trim()) : line.split(',').map((s) => s.trim());
      if (parts.length < 2) return;

      const bySku = ws.products.find((p) => p.sku.toLowerCase() === parts[0].toLowerCase());
      if (bySku) {
        const price = Number(parts[1].replace(/[^0-9.]/g, ''));
        if (Number.isFinite(price)) {
          bySku.price = price;
          if (parts[2]) { const mrp = Number(parts[2].replace(/[^0-9.]/g, '')); if (Number.isFinite(mrp)) bySku.mrp = mrp; }
          if (parts[3]) { const stk = Number(parts[3].replace(/[^0-9]/g, '')); if (Number.isFinite(stk)) bySku.stock = stk; }
          updated++;
        }
        return;
      }

      if (parts.length >= 3) {
        const nameQ = parts[0].toLowerCase();
        const sizeQ = parts[1].toLowerCase().replace(/\s+/g, '');
        const match = ws.products.find((p) =>
          p.name.toLowerCase() === nameQ && p.packSize.toLowerCase().replace(/\s+/g, '') === sizeQ
        ) || ws.products.find((p) =>
          p.name.toLowerCase().includes(nameQ) && p.packSize.toLowerCase().replace(/\s+/g, '') === sizeQ
        );
        if (match) {
          const price = Number(parts[2].replace(/[^0-9.]/g, ''));
          if (Number.isFinite(price)) {
            match.price = price;
            if (parts[3]) { const mrp = Number(parts[3].replace(/[^0-9.]/g, '')); if (Number.isFinite(mrp)) match.mrp = mrp; }
            if (parts[4]) { const stk = Number(parts[4].replace(/[^0-9]/g, '')); if (Number.isFinite(stk)) match.stock = stk; }
            updated++;
            return;
          }
        }
      }
      unmatched.push(line);
    });

    if (updated > 0) emit();
    return { updated, unmatched };
  }

  // ---- Checkout & Orders ----
  function completeSale() {
    if (!isOwnerMode()) return null;
    const ws = activeWs();
    const bill = computeBill();
    if (!bill.items.length) return null;

    const order = {
      id: 'ord-' + Date.now(),
      invoiceNo: nextInvoicePreview(),
      createdAt: new Date().toISOString(),
      customerName: (ws.billDraft.customerName || '').trim() || 'Walk-in Client',
      customerPhone: (ws.billDraft.customerPhone || '').trim(),
      customerEmail: (ws.billDraft.customerEmail || '').trim(),
      notes: (ws.billDraft.notes || '').trim(),
      paymentMethod: ws.billDraft.paymentMethod || 'UPI QR',
      status: 'Paid',
      taxMode: bill.taxMode,
      discountType: ws.billDraft.discountType,
      discountValue: Number(ws.billDraft.discountValue) || 0,
      subtotal: bill.subtotal,
      discountAmount: bill.discountAmount,
      taxableTotal: bill.taxableTotal,
      taxTotal: bill.taxTotal,
      cgst: bill.cgst,
      sgst: bill.sgst,
      taxSlabs: bill.taxSlabs,
      roundOff: bill.roundOff,
      netTotal: bill.netTotal,
      items: bill.items,
      isDemo: false,
    };

    bill.items.forEach((li) => {
      const p = getProduct(li.productId);
      if (p && p.stock > 0) p.stock = Math.max(0, p.stock - li.qty);
    });

    ws.orders.unshift(order);
    ws.nextInvoiceSeq += 1;
    ws.cart = [];
    ws.billDraft.discountValue = 0;
    ws.billDraft.customerName = '';
    ws.billDraft.customerPhone = '';
    ws.billDraft.customerEmail = '';
    ws.billDraft.notes = '';
    emit();
    return order;
  }

  function toggleOrderVoid(orderId) {
    if (!isOwnerMode()) return;
    const o = activeWs().orders.find((x) => x.id === orderId);
    if (!o) return;
    o.status = o.status === 'Paid' ? 'Void' : 'Paid';
    emit();
  }

  function deleteOrder(orderId) {
    if (!isOwnerMode()) return;
    const ws = activeWs();
    ws.orders = ws.orders.filter((x) => x.id !== orderId);
    emit();
  }

  function seedDemoSales() {
    if (!isOwnerMode()) return;
    const ws = activeWs();
    // Pick representative priced products (or estimate transiently)
    const D = global.PAINT_DATA;
    const picks = ['Apex Ultima', 'Royale Shyne', 'Apcolite Premium Gloss Enamel', 'SmartCare Damp Proof', 'Shingar Max Hi-Sheen Exterior', 'Tractor Emulsion / Sparkle', 'PU Master Gloss Enamel', 'Autocoat PU Classic / Glossy Topcoat', 'Trucare / White Cement Wall Putty', 'WoodTech Emporio PU'];
    const pool = ws.products.filter((p) => picks.includes(p.name) && (p.packSize === '4 L' || p.packSize === '10 L' || p.packSize === '20 L' || p.packSize === '1 L' || p.packSize === '20 kg'));
    if (!pool.length) return;

    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;
    const buyers = [
      ['Rajesh Patidar (Contractor)', '98260 11204', 'UPI QR', 0],
      ['Narmada Builders, Sendhwa', '94250 44819', 'Card', 1],
      ['Suresh Yadav', '99261 77532', 'Cash', 2],
      ['Ankita Sharma', '98930 22910', 'UPI QR', 3],
      ['Mahakal Hardware & Paints', '94251 88342', 'UPI QR', 4],
      ['Vinod Solanki', '97550 30129', 'Cash', 6],
      ['Kiran Desai', '98262 66401', 'UPI QR', 8],
      ['Patel Interiors', '94254 91022', 'Card', 11],
    ];

    const demos = buyers.map(([cust, phone, method, daysAgo], idx) => {
      const p1 = pool[idx % pool.length];
      const p2 = pool[(idx + 3) % pool.length];
      const items = [p1, p2].map((p, k) => {
        const est = p.price > 0 ? { price: p.price, mrp: p.mrp } : D.estimateSampleRate(p);
        const qty = k === 0 ? 2 : 1;
        return {
          productId: p.id, sku: p.sku, name: p.name, brand: p.brand,
          category: p.category, packSize: p.packSize, base: p.base, image: p.image,
          unitPrice: est.price, mrp: est.mrp, qty, gstRate: p.gstRate, lineTotal: est.price * qty,
        };
      });
      const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
      const taxableTotal = subtotal;
      const taxTotal = Math.round(items.reduce((s, i) => s + (i.lineTotal * i.gstRate) / 100, 0) * 100) / 100;
      const netTotal = Math.round(taxableTotal + taxTotal);
      const dt = new Date(now.getTime() - daysAgo * dayMs);
      dt.setHours(11 + (idx % 7), 15, 0, 0);
      return {
        id: 'demo-paint-' + idx + '-' + Date.now(),
        invoiceNo: `DEMO-${String(101 + idx)}`,
        createdAt: dt.toISOString(),
        customerName: cust,
        customerPhone: phone,
        customerEmail: '',
        notes: 'Sample preview sale',
        paymentMethod: method,
        status: 'Paid',
        taxMode: 'exclusive',
        discountType: 'percent',
        discountValue: 0,
        subtotal,
        discountAmount: 0,
        taxableTotal,
        taxTotal,
        cgst: Math.round((taxTotal / 2) * 100) / 100,
        sgst: Math.round((taxTotal - Math.round((taxTotal / 2) * 100) / 100) * 100) / 100,
        roundOff: Math.round((netTotal - (taxableTotal + taxTotal)) * 100) / 100,
        netTotal,
        items,
        isDemo: true,
      };
    });

    ws.orders = [...ws.orders.filter((o) => !o.isDemo), ...demos].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    emit();
  }

  function clearDemoOrders() {
    if (!isOwnerMode()) return;
    const ws = activeWs();
    ws.orders = ws.orders.filter((o) => !o.isDemo);
    emit();
  }

  // ---- Mini CRM ----
  function getCustomers() {
    const ws = activeWs();
    const map = new Map();
    (ws.manualCustomers || []).forEach((c) => {
      const key = (c.phone || c.name).toLowerCase().trim();
      if (!key) return;
      map.set(key, { name: c.name, phone: c.phone || '', email: c.email || '', orders: 0, spent: 0, lastPurchase: null, methodCounts: {}, preferredMethod: 'UPI QR' });
    });
    ws.orders.forEach((o) => {
      if (o.status !== 'Paid') return;
      const name = (o.customerName || 'Walk-in Client').trim();
      if (name.toLowerCase() === 'walk-in client' && !o.customerPhone) return;
      const key = (o.customerPhone || name).toLowerCase().replace(/\s+/g, '');
      const ex = map.get(key) || { name, phone: o.customerPhone || '', email: o.customerEmail || '', orders: 0, spent: 0, lastPurchase: o.createdAt, methodCounts: {}, preferredMethod: o.paymentMethod };
      ex.orders += 1;
      ex.spent += o.netTotal;
      if (!ex.lastPurchase || new Date(o.createdAt) > new Date(ex.lastPurchase)) ex.lastPurchase = o.createdAt;
      ex.methodCounts[o.paymentMethod] = (ex.methodCounts[o.paymentMethod] || 0) + 1;
      ex.preferredMethod = Object.entries(ex.methodCounts).sort((a, b) => b[1] - a[1])[0][0];
      map.set(key, ex);
    });
    return Array.from(map.values()).sort((a, b) => b.spent - a.spent);
  }

  function addManualCustomer({ name, phone, email }) {
    activeWs().manualCustomers.push({ id: 'cust-' + Date.now(), name: name.trim(), phone: (phone || '').trim(), email: (email || '').trim() });
    emit();
  }

  function addTeamMember({ name, email, role }) {
    if (!isOwnerMode()) return;
    activeWs().team.push({ id: 'tm-' + Date.now(), name: name.trim(), email: email.trim(), role: role || 'Billing Cashier', status: 'Invited' });
    emit();
  }

  function removeTeamMember(id) {
    if (!isOwnerMode()) return;
    const ws = activeWs();
    if (ws.team.length <= 1) return;
    ws.team = ws.team.filter((t) => t.id !== id);
    emit();
  }

  function updateSettings(patch) {
    if (!isOwnerMode()) return false;
    const ws = activeWs();
    ws.settings = { ...ws.settings, ...patch };
    return emit();
  }

  function buildUpiUri(amount, invoiceNo) {
    const s = activeWs().settings;
    const pa = (s.upiId || '').trim();
    if (!pa) return '';
    const pn = (s.upiName || s.storeName || 'Sendhwa Colour House').trim();
    const amt = Math.max(0, Number(amount) || 0).toFixed(2);
    const params = new URLSearchParams({ pa, pn, cu: 'INR', tn: `Bill ${invoiceNo || nextInvoicePreview()}` });
    if (Number(amt) > 0) params.set('am', amt);
    return `upi://pay?${params.toString()}`;
  }

  // ---- CSV & Backup ----
  function csvCell(v) {
    const s = String(v == null ? '' : v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportPriceListCSV() {
    const ws = activeWs();
    const headers = ['SKU', 'Category', 'Sub-Category', 'Brand', 'Product Name', 'Pack Size', 'Base', 'Selling Price (INR)', 'MRP (INR)', 'GST %', 'Stock'];
    const rows = ws.products.map((p) => [p.sku, p.category, p.subCategory, p.brand, p.name, p.packSize, p.base, p.price, p.mrp, p.gstRate, p.stock].map(csvCell).join(','));
    downloadFile([headers.join(','), ...rows].join('\n'), `sendhwa_paint_price_list.csv`, 'text/csv;charset=utf-8;');
  }

  function exportOrdersCSV(ordersList) {
    const list = ordersList || activeWs().orders;
    const headers = ['Invoice No', 'Date', 'Customer', 'Phone', 'Payment Method', 'Status', 'Items Qty', 'Subtotal (INR)', 'Discount (INR)', 'GST (INR)', 'Net Total (INR)'];
    const rows = list.map((o) => [o.invoiceNo, formatDateTime(o.createdAt), o.customerName, o.customerPhone || '', o.paymentMethod, o.status, (o.items || []).reduce((s, i) => s + i.qty, 0), o.subtotal, o.discountAmount, o.taxTotal, o.netTotal].map(csvCell).join(','));
    downloadFile([headers.join(','), ...rows].join('\n'), `sendhwa_paint_sales_report.csv`, 'text/csv;charset=utf-8;');
  }

  function exportBackupJSON() {
    downloadFile(JSON.stringify(root, null, 2), `sendhwa_colour_house_backup.json`, 'application/json');
  }

  function importBackupJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.workspaces) || !parsed.workspaces.length) throw new Error('Invalid backup.');
    root.workspaces = parsed.workspaces;
    root.activeWorkspaceId = parsed.workspaces.some((w) => w.id === parsed.activeWorkspaceId) ? parsed.activeWorkspaceId : parsed.workspaces[0].id;
    if (parsed.subscription) root.subscription = parsed.subscription;
    if (parsed.session) root.session = parsed.session;
    emit();
  }

  Object.assign(api, {
    subscribe, isOwnerMode, verifyOwnerPin, enterCustomerMode, enterOwnerMode, setOwnerPin,
    getPlan, setPlan, setBillingCycle, switchWorkspace, createNewWorkspace, deleteWorkspace,
    signOut, signIn, getProduct, getProductFamilies, formatMoney, formatDateShort, formatDateTime,
    discountPct, computeBill, nextInvoicePreview, addToCart, setCartQty, removeFromCart, clearCart,
    updateBillDraft, updateProduct, addProduct, deleteProduct, getMissingDefaultProducts, restoreMissingProducts, setFamilyImage, loadSampleDemoRates,
    resetRatesToZero, bulkImportRates, completeSale, toggleOrderVoid, deleteOrder, seedDemoSales,
    clearDemoOrders, getCustomers, addManualCustomer, addTeamMember, removeTeamMember, updateSettings,
    buildUpiUri, exportPriceListCSV, exportOrdersCSV, exportBackupJSON, importBackupJSON,
  });

  global.PaintStore = api;
})(window);
