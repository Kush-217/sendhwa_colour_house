/**
 * Automated Verification Suite for Sendhwa Colour House SaaS
 * Run with: npm test (or node tests/verify.js)
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const jsDir = path.join(rootDir, 'js');

global.window = global;
const memStorage = {};
global.localStorage = {
  getItem: (k) => (k in memStorage ? memStorage[k] : null),
  setItem: (k, v) => { memStorage[k] = String(v); },
  removeItem: (k) => { delete memStorage[k]; },
};

vm.runInThisContext(fs.readFileSync(path.join(jsDir, 'qr.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(jsDir, 'data.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(jsDir, 'store.js'), 'utf8'));

const D = global.PAINT_DATA;
const QR = global.LuxuryQR;
const S = global.PaintStore;

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('\nSendhwa Colour House — Verification Suite\n');

test('Catalog integrity: 381 SKUs, 107 families, 11 categories, 4 brands, all MRPs set', () => {
  const prods = D.buildDefaultProducts();
  assert.strictEqual(prods.length, 381);
  assert.strictEqual(new Set(prods.map((p) => p.familyKey)).size, 107);
  assert.strictEqual(D.CATEGORIES.length, 11);
  assert.strictEqual(D.BRANDS.length, 4);
  assert.strictEqual(prods.filter((p) => p.mrp <= 0).length, 0);
});

test('ISO/IEC 18004 QR code engine: BCH format/version codes, finder & timing patterns, SVG output', () => {
  const isoM = [0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0];
  for (let m = 0; m < 8; m++) {
    assert.strictEqual(QR.bchFormatInfo(0b00, m), isoM[m]);
  }
  const isoV = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };
  for (const [v, exp] of Object.entries(isoV)) {
    assert.strictEqual(QR.bchVersionInfo(Number(v)), exp);
  }
  const uri = 'upi://pay?pa=store@okaxis&pn=Sendhwa%20Colour%20House&am=5145.00&cu=INR';
  const mat = QR.generateMatrix(uri);
  const s = mat.size;
  assert.strictEqual(mat.modules[0][0], 1);
  assert.strictEqual(mat.modules[3][3], 1);
  assert.strictEqual(mat.modules[1][1], 0);
  assert.strictEqual(mat.modules[s - 8][8], 1);
  for (let i = 8; i < s - 8; i++) {
    assert.strictEqual(mat.modules[6][i], i % 2 === 0 ? 1 : 0);
    assert.strictEqual(mat.modules[i][6], i % 2 === 0 ? 1 : 0);
  }
  const svg = QR.toSVG(uri, { size: 200 });
  assert(svg.startsWith('<svg') && svg.endsWith('</svg>'));
});

test('Bulk price import updates by product+size and by SKU', () => {
  const imp = S.bulkImportRates('Royale Shyne, 4 L, 2180, 2450, 12\nApex Ultima, 20 L, 11800, 12900, 6');
  assert.strictEqual(imp.updated, 2);
  assert.strictEqual(imp.unmatched.length, 0);
  const rs = S.ws.products.find((p) => p.name === 'Royale Shyne' && p.packSize === '4 L');
  assert.strictEqual(rs.price, 2180);
  assert.strictEqual(rs.mrp, 2450);
  assert.strictEqual(rs.stock, 12);
});

test('GST slab engine: single 18%, mixed 5%/12%/18%, inclusive mode, and flat 28%', () => {
  S.clearCart();
  const p1 = S.ws.products.find((p) => p.name === 'Royale Aspira' && p.packSize === '1 L');
  S.addToCart(p1.id, 1);
  const b18 = S.computeBill();
  assert.strictEqual(b18.taxSlabs.length, 1);
  assert.strictEqual(b18.taxSlabs[0].rate, 18);
  assert.strictEqual(b18.taxSlabs[0].halfRate, 9);

  const p2 = S.ws.products[1];
  const p3 = S.ws.products[2];
  S.updateProduct(p2.id, { gstRate: 12, price: 1000 });
  S.updateProduct(p3.id, { gstRate: 5, price: 1000 });
  S.addToCart(p2.id, 1);
  S.addToCart(p3.id, 1);
  const bMix = S.computeBill();
  assert.deepStrictEqual(bMix.taxSlabs.map((x) => x.halfRate), [2.5, 6, 9]);

  S.updateBillDraft({ taxMode: 'inclusive' });
  const bIncl = S.computeBill();
  assert.strictEqual(bIncl.netTotal, bIncl.subtotal);

  S.updateBillDraft({ taxMode: 'exclusive', gstMode: 'flat', flatGstRate: 28 });
  const b28 = S.computeBill();
  assert.strictEqual(b28.taxSlabs.length, 1);
  assert.strictEqual(b28.taxSlabs[0].halfRate, 14);
});

test('Administration Mode vs Customer Mode RBAC guards and PIN lock/rotation', () => {
  const target = S.ws.products[0];
  S.updateProduct(target.id, { price: 1500, mrp: 1700 });
  S.enterCustomerMode();
  assert.strictEqual(S.isOwnerMode(), false);
  assert.strictEqual(S.updateProduct(target.id, { price: 1 }), null);
  assert.strictEqual(S.getProduct(target.id).price, 1500);
  assert.strictEqual(S.addProduct({ name: 'Unauthorized' }), null);
  assert.strictEqual(S.deleteProduct(target.id), false);
  assert.strictEqual(S.bulkImportRates(`${target.sku}, 5`).updated, 0);
  assert.strictEqual(S.updateSettings({ storeName: 'HACKED' }), false);
  assert.strictEqual(S.setOwnerPin('1234', '9999').ok, false);
  assert.strictEqual(S.completeSale(), null);

  assert.strictEqual(S.enterOwnerMode('0000'), false);
  assert.strictEqual(S.enterOwnerMode('1234'), true);
  assert.strictEqual(S.setOwnerPin('1234', '2580').ok, true);
  S.enterCustomerMode();
  assert.strictEqual(S.enterOwnerMode('1234'), false);
  assert.strictEqual(S.enterOwnerMode('2580'), true);
});

test('Missing SKU detection, restore without losing custom prices, and branch isolation', () => {
  const deleted = S.ws.products[5];
  S.updateProduct(S.ws.products[0].id, { price: 7777 });
  S.deleteProduct(deleted.id);
  const miss = S.getMissingDefaultProducts();
  assert.strictEqual(miss.length, 1);
  assert.strictEqual(miss[0].id, deleted.id);
  const res = S.restoreMissingProducts();
  assert.strictEqual(res.restored, 1);
  assert.strictEqual(S.ws.products.length, 381);
  assert.strictEqual(S.ws.products.find((p) => p.id === S.ws.products[0].id).price, 7777);

  S.createNewWorkspace({ storeName: 'Branch Two', branchLabel: 'Indore Road', prefix: 'BR' });
  assert.strictEqual(S.workspaces.length, 2);
  assert.strictEqual(S.ws.orders.length, 0);
});

console.log(`\nAll ${passed} tests passed.\n`);
