# Sendhwa Colour House — Luxury Paint Retail SaaS

A full-featured, zero-dependency retail SaaS storefront, auto GST billing engine, payment QR hub, unified master price list, CRM, and sales analytics dashboard built for **Sendhwa Colour House** (Sendhwa, Madhya Pradesh).

**Live site:** https://sendhwa-colour-house.netlify.app

## Features

- **Paint Storefront:** 107 product families / **381 exact pack-size SKUs** across **11 categories** and 4 brands (**Asian Paints**, **British Paints**, **Esdee Paints**, and **Sundries / General**), with brand filter cards, search, sorting, pagination, and interactive pack-size selectors.
- **Official Product Photography:** 74 product families (274 SKUs) wired with verified official packshot URLs from `asianpaints.com`, `britishpaints.in`, and `esdeepaints.com` (with `Referrer-Policy: no-referrer` and clean brand-colored fallbacks).
- **Administration Mode ↔ Customer Mode:** PIN-protected toggle in the top bar (default PIN: `1234`, changeable in **Store Settings**). Customer Mode locks all prices, discounts, GST overrides, product edits, QR uploads, and back-office tabs.
- **Automatic GST Billing & Dynamic Tax Slabs:** Live subtotal, `%`/`₹` discount, `Exclusive`/`Inclusive` GST, per-item or flat/custom GST %, dynamic **CGST / SGST** slab breakdown (e.g., 18% GST displays `CGST @ 9%` + `SGST @ 9%`), WhatsApp bill summary copy, and printable PDF tax invoices.
- **Payment QR Hub:** Upload your own shop QR code image (PhonePe, GPay, Paytm, Bank QR — saved in `localStorage`) or configure your UPI ID for a pure-JS ISO/IEC 18004 dynamic amount-filled SVG QR code (`js/qr.js`).
- **Master Price List (All 381 SKUs):** Pre-filled with editable web-researched Indian MRPs, inline MRP/Selling/GST/Stock edits, **Bulk Paste / Import Prices**, CSV export, printable Rate Card, and **1-click Restore Missing Items**.
- **Orders Ledger, CRM & Sales Analytics:** Invoice history with view/reprint/void/delete, repeat client & contractor CRM, and interactive SVG charts (`js/charts.js`) for Revenue Trend, Brand Performance, Payment Mix, and Top Selling SKUs.
- **Multi-Branch Workspaces & SaaS Plans:** Switch or create store branch workspaces, manage team seats, switch subscription plans, and export/import full JSON backups.

## Run Locally

- **Direct:** Open `index.html` in any browser (works offline via `file://`).
- **Local Server:**

```bash
node server.js
# Open http://localhost:4173
```

## Project Structure

```text
sendhwa_colour_house/
├── index.html          # Main SaaS app shell & navigation
├── css/styles.css      # Responsive luxury design system (mobile-ready header)
├── js/
│   ├── qr.js           # Pure-JS ISO/IEC 18004 QR code SVG generator
│   ├── data.js         # 381-SKU catalog, official image map, web MRPs, plans
│   ├── store.js        # Multi-tenant state, PIN guards, GST billing, CRM
│   ├── charts.js       # Custom SVG analytics charts
│   └── app.js          # All 9 interactive SaaS views & modals
├── netlify.toml        # Netlify publish & header configuration
├── server.js           # Zero-dependency local HTTP server
└── package.json        # Project metadata & start script
```

## Deployment

Deployed on Netlify with `publish = "."` (no build step required). `.netlify/` is ignored via `.gitignore`.
