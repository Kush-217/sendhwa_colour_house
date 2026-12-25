# Sendhwa Colour House — Paint Retail SaaS & POS

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)](https://sendhwa-colour-house.netlify.app)
[![CI](https://img.shields.io/github/actions/workflow/status/Kush-217/sendhwa_colour_house/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/Kush-217/sendhwa_colour_house/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-A6834D?style=flat-square)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-141413?style=flat-square)](#tech-stack)
[![SKUs](https://img.shields.io/badge/Catalog-381%20SKUs%20%7C%20107%20Families-2D6A4F?style=flat-square)](#features)

A production-ready, zero-dependency retail SaaS platform built for **Sendhwa Colour House** (Sendhwa, Madhya Pradesh) to unify storefront browsing, multi-brand paint pricing, automatic multi-slab **GST billing**, **UPI QR payments**, **contractor CRM**, and **sales analytics** inside a single responsive application.

**[Open Live Demo →](https://sendhwa-colour-house.netlify.app)** *(Default Administration PIN: `1234` — editable in Store Settings)*

---

## Problem Solved

Indian paint dealers manage hundreds of SKUs across multiple brands (`Asian Paints`, `British Paints`, `Esdee Paints`, and hardware sundries) and pack sizes (`50 mL` to `40 kg`), often juggling paper rate cards, manual GST splits, static QR standees, and disconnected sales logs.

**Sendhwa Colour House** replaces that workflow with one fast, offline-capable web application that runs both as a **customer showroom display** and an **admin POS / analytics console**.

## Engineering Highlights

- **Pure-JS ISO/IEC 18004 QR Code Generator (`js/qr.js`):** Implemented from scratch with zero external libraries — GF(256) Reed-Solomon error correction (Level M), BCH format/version encoding, all 8 mask penalty evaluators, and crisp SVG output that dynamically embeds the exact invoice total into `upi://pay?...` links.
- **Dynamic Multi-Slab GST Billing Engine (`js/store.js`):** Handles `Exclusive` and `Inclusive` tax modes, `%`/`₹` discounts, per-item or flat/custom GST overrides, and automatically groups mixed-rate invoices into exact **CGST / SGST** slabs (e.g., `18% GST` → `CGST @ 9%` + `SGST @ 9%`; mixed `5% + 12% + 18%` invoices display separate slab breakdowns).
- **PIN-Protected Dual Mode (RBAC):** Instant toggle between **Administration Mode** (full price/MRP/GST/stock editing, bulk import, QR config, analytics, branch management) and **Customer Mode** (locked kiosk storefront & QR checkout). Guards are enforced at both the UI layer and inside `store.js` mutation methods.
- **Multi-Tenant Workspace Architecture:** Isolated branch workspaces stored in `localStorage` with independent catalogs, invoices, QR configs, team seats, and JSON backup/restore. Includes non-destructive schema migration and **1-click recovery** for accidentally deleted SKUs without overwriting custom prices.
- **Custom SVG Analytics Charts (`js/charts.js`):** Lightweight retina-crisp cubic-bezier revenue trend area chart, brand performance bars, and payment mix donut chart — zero charting libraries.
- **Responsive Mobile-First Layout (`css/styles.css`):** Reflows cleanly across desktop, tablet, and phone viewports with a two-row mobile top bar so navigation remains unobstructed at narrow widths.

## Features

| Module | Capabilities |
| :--- | :--- |
| **Paint Storefront** | 107 product families (**381 pack-size SKUs**), 11 categories, 4 brand cards, search/sort/pagination, inline pack-size pills, 74 families wired with verified official brand packshots |
| **Billing & Cart** | Live GST net bill calculation, inline per-item GST % edits, discount controls, printable PDF tax invoice, WhatsApp bill summary copy |
| **Master Price List** | Unified 381-SKU sheet with pre-filled web-researched Indian MRPs (editable), bulk paste/import from Excel or WhatsApp, CSV export, printable Rate Card, missing-SKU restore |
| **Payment QR Hub** | Upload custom PhonePe/GPay/Paytm/Bank QR image *or* generate dynamic amount-locked UPI QR codes |
| **Orders & CRM** | Searchable invoice ledger with reprint/void/delete, automatic repeat client & contractor tracking with lifetime spend |
| **Sales Analytics** | KPI cards (Revenue, Bills, AOV, Units, GST) + Revenue Trend, Brand Performance (`Asian` vs `British` vs `Esdee`), Payment Mix, Top SKUs |
| **Admin Controls** | PIN lock/rotation, multi-branch workspace switcher, team seats, subscription plan switcher, JSON backup/restore |

## Architecture

```mermaid
flowchart LR
    Data["js/data.js\n381-SKU Catalog · Official Images · Web MRPs"] --> Store["js/store.js\nMulti-Tenant State · RBAC Guards · GST Engine"]
    QR["js/qr.js\nISO/IEC 18004 QR SVG"] --> App["js/app.js\n9 Interactive SaaS Views"]
    Charts["js/charts.js\nCustom SVG BI Charts"] --> App
    Store <--> App
    Store <--> LS["localStorage\nPersistence & Backups"]
    App --> UI["index.html + css/styles.css\nResponsive Luxury UI & Print Sheets"]
```

## Quick Start

No build step or `npm install` required.

```bash
git clone https://github.com/Kush-217/sendhwa_colour_house.git
cd sendhwa_colour_house

# Run automated verification tests
npm test

# Start local server (http://localhost:4173)
npm start
```

You can also open `index.html` directly in any browser (works offline via `file://`).

## Project Structure

```text
sendhwa_colour_house/
├── .github/workflows/ci.yml   # Automated syntax & test checks on every push/PR
├── css/styles.css             # Design system, responsive mobile top bar & print styles
├── js/
│   ├── qr.js                  # Pure-JS ISO/IEC 18004 QR code SVG generator
│   ├── data.js                # 381-SKU catalog, official packshot map, web MRPs, plans
│   ├── store.js               # Multi-tenant store, PIN/RBAC guards, GST slab engine, CRM
│   ├── charts.js              # Custom SVG revenue, brand & payment visualizations
│   └── app.js                 # UI controller for all 9 SaaS views & modals
├── tests/verify.js            # Automated Node verification suite (npm test)
├── index.html                 # Application shell
├── netlify.toml               # Netlify publish & security header config
├── server.js                  # Zero-dependency local HTTP server
├── package.json               # Scripts & metadata
└── LICENSE                    # MIT License
```

## Testing & CI

Every push and pull request runs GitHub Actions CI ([ci.yml](.github/workflows/ci.yml)):
- `node --check` syntax validation across all JavaScript source and test files
- `npm test` covering catalog integrity, ISO QR BCH/matrix invariants, bulk CSV/paste imports, dynamic GST slab calculations, Administration vs Customer Mode RBAC guards, PIN rotation, missing-SKU recovery, and multi-branch workspace isolation

## Roadmap

- Cloud backend & PostgreSQL sync for multi-device counters
- Shade-card tinting calculator & paint area estimator
- ESC/POS thermal receipt printer integration
- Direct WhatsApp Cloud API invoice delivery

## License

Released under the [MIT License](LICENSE).
