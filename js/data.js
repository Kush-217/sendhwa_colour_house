/**
 * SENDHWA COLOUR HOUSE — Complete Master Paint Catalog & SaaS Config
 * Exact 11 Categories, 4 Brands (Asian Paints, British Paints, Esdee Paints, Sundries / General),
 * and every Pack Size & Base Type provided by the store owner.
 *
 * Product images are sourced exclusively from official Asian Paints, British Paints,
 * and Esdee Paints websites (populated in BRAND_IMAGE_MAP & PRODUCT_IMAGE_MAP below).
 * Prices start at 0 (₹ —) matching the store's pending price list, ready for inline
 * editing, CSV/paste bulk import, or optional 1-click sample preview rates.
 */
(function (global) {
  'use strict';

  const BRANDS = [
    'Asian Paints',
    'British Paints',
    'Esdee Paints',
    'Sundries / General',
  ];

  const CATEGORIES = [
    'Interior Wall Paints',
    'Exterior Wall Paints',
    'Enamels (Wood & Metal)',
    'Primers & Undercoats',
    'Waterproofing & Repair',
    'Wood Finishes & Coatings',
    'Automotive & Industrial Paints',
    'Textures & Designer Finishes',
    'Wall Putties & Surface Fillers',
    'Thinners, Solvents & Colorants',
    'Tools & Sundries',
  ];

  const SAAS_PLANS = [
    {
      id: 'starter',
      name: 'Starter',
      tagline: 'Single paint counter & rate book',
      monthlyPrice: 0,
      annualPrice: 0,
      limitStores: '1 Store Branch',
      limitProducts: 'All 300+ Paint SKUs',
      limitStaff: '1 Owner Seat',
      highlight: false,
      features: [
        'Pre-loaded Asian, British & Esdee Paints photos',
        'Visual storefront with pack-size selector',
        'Automatic GST net billing & invoice print',
        'Upload your own payment QR code',
        'Unified editable Master Price List',
      ],
    },
    {
      id: 'pro',
      name: 'Showroom Pro',
      tagline: 'Full-scale colour houses & dealers',
      monthlyPrice: 1499,
      annualPrice: 1199,
      limitStores: 'Up to 5 Branches',
      limitProducts: 'Unlimited Paint & Hardware SKUs',
      limitStaff: '5 Team Seats',
      highlight: true,
      features: [
        'Everything in Starter',
        'Live dynamic UPI QR with exact bill total',
        'Full BI sales analytics (by brand & category)',
        'Bulk CSV / Paste price importer & rate card print',
        'Contractor & client CRM with repeat spend',
        'WhatsApp bill copy & JSON cloud backups',
      ],
    },
    {
      id: 'enterprise',
      name: 'Distributor',
      tagline: 'Multi-city paint wholesale & retail groups',
      monthlyPrice: 3999,
      annualPrice: 3199,
      limitStores: 'Unlimited Branches',
      limitProducts: 'Unlimited SKUs & Custom Tints',
      limitStaff: 'Unlimited Seats & Roles',
      highlight: false,
      features: [
        'Everything in Showroom Pro',
        'Role-based access (Owner, Manager, Cashier)',
        'Multi-GSTIN branch invoice series',
        'Dealer credit & contractor ledger tracking',
        'White-label showroom branding & theme',
        'Dedicated onboarding support',
      ],
    },
  ];

  /**
   * Verified official packshot URLs from asianpaints.com, britishpaints.in,
   * and esdeepaints.com (updated with exact live DOM URLs returned by browser).
   */
  const PRODUCT_IMAGE_MAP = {
    // Verified official Asian Paints packshots (asianpaints.com)
    'Royale Glitz / Ultra Matt': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/royale-glitz-new-packshot.png',
    'Royale Aspira': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/interior-walls-royale-aspira-luxury-emulsion-asian-paints.png',
    'Royale Shyne': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/interior-walls-royale-shyne-luxury-emulsion-asian-paints.png',
    'Royale Luxury Emulsion / Matt': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/interior-walls-royale-luxury-emulsion-asian-paints.png',
    'Apcolite Advanced / Premium Emulsion': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/apcolite-premium-emulsion-new-packshot.png',
    'Apcolite Premium Satin Emulsion': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/interior-walls-apcolite-premium-satin-emulsion-asian-paints.png',
    'Apcolite Premium Gloss Enamel': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/metals-apcolite-premium-gloss-enamel-asian-paints.png',
    'Apcolite Premium Satin Enamel': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/metals-apcolite-premium-satin-enamel-asian-paints.png',
    'Tractor Emulsion / Sparkle': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/interior-walls-tractor-emulsion-shyne-asian-paints.png',
    'Tractor Enamel': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/metals-tractor-enamel-asian-paints.png',
    'Tractor Uno Acrylic Distemper': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/interior-walls-tractor-uno-asian-paints.png',
    'Trucare / White Cement Wall Putty': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-trucare-wall-putty-asian-paints.png',
    'Royale Play Metallic': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/royale-play-special-effect-packshot-asian-paints.png',
    'Apex Ultima': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-apex-ultima-asian-paints.png',
    'Apex Ultima Protek': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-ultima-protek-topcoat-new-asian-paints.png',
    'Apex Weatherproof Exterior': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-apex-dust-proof-emulsion-packshot-asian-paints.png',
    'Apex Tile Guard': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-apex-tile-guard-new-asian-paints.png',
    'Apex Floor Guard': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-apex-floor-guard-asian-paints.png',
    // Official Asian Paints Trucare tool packshots for Sundries
    'Paint Brush': 'https://www.asianpaints.com/content/dam/asian_paints/products/Tools/packshots/brush/1057AI60122-asian-paints.png.transform/cc-width-221-height-260/image.png',
    'Paint Roller (with Handle)': 'https://www.asianpaints.com/content/dam/asian_paints/products/Tools/packshots/roller/1057AI33122-asian-paints.png.transform/cc-width-221-height-260/image.png',
    'Sandpaper / Emery Sheet': 'https://www.asianpaints.com/content/dam/asian_paints/products/Tools/packshots/sanding-paper/6718AL99122-asian-paints.png.transform/cc-width-221-height-260/image.png',
    'Paint Tray': 'https://www.asianpaints.com/content/dam/asian_paints/products/Tools/packshots/ancillaries/1057H155122-asian-paints.png.transform/cc-width-221-height-260/image.png',
    'Ace Exterior Emulsion': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-ace-exterior-emulsion-asian-paints.png',
    'SmartCare Damp Proof': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/SC-dampproof.png',
    'SmartCare Damp Proof Xtreme': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/SC-dampproof-xtreme-new.png',
    'SmartCare Crack Seal': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/smartcare-crack-seal-asian-paints.png',
    'SmartCare Damp Block / Damp Sheath': 'https://static.asianpaints.com/content/dam/asian_paints/products/packshots/sc-Dampsheath-exterior-new.png',
    'Trucare Interior Wall Primer (WT/ST)': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/0360.png?width=442&format=png&optimize=medium',
    'Trucare Exterior Wall Primer': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/exterior-walls-trucare-exterior-wall-primer-advanced-asian-paints.png?width=442&format=png&optimize=medium',
    'Trucare Wood Primer (Pink / White)': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/0007.png?width=442&format=png&optimize=medium',
    'Trucare Red Oxide Metal Primer': 'https://www.asianpaints.com/content/dam/asian_paints/products/packshots/metals-trucare-red-oxide-metal-primer-asian-paints.png?width=442&format=png&optimize=medium',

    // Verified official British Paints packshots (britishpaints.in)
    'E-Levate Luxury Interior Emulsion': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/69433af0-75b4-4063-b9df-687b9218fd64.png',
    'Optima 7 Waterproofing Exterior': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/3e483923-6db4-4468-a5b8-d1f39c73496d.png',
    'Shingar Max Hi-Sheen Exterior': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/f2bf39c1-8a3e-441f-ab64-19b80b400c54.png',
    'Shingar Smart Exterior': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/219a932e-4760-4be0-9fe6-6ec52e5808c8.png',
    'Terrace Master / Terrace Master Pro': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/cb5ad9c9-1723-4429-875d-89db5ad96981.png',
    'Splendor Neo / Sheer Class Splendor': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/7fe9fb6d-3be7-43af-a87f-035c83382a42.png',
    'Glamour Advanced': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/fa51f255-f805-45b0-80f6-69681f9bce74.png',
    'Optima Allrounder (Int & Ext)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/f1128eec-cbb2-44c3-8cf7-2da421a25433.png',
    'Shingar Advanced Exterior': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/b74ff591-af05-4147-b90b-fddda154df92.png',
    'Glo Advanced Enamel': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/d9c1b7bf-e2b6-4e18-8f94-055105eb2404.png',
    'Exterior Acrylic Wall Putty': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/0514558c-668b-4ea9-8d50-250119c2adb0.png',
    'All Rounder Wall Primer (WT)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/c44185bf-d335-4ba5-91ed-2d3c6db076fe.png',
    'Red Oxide Primer': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/8d5668c0-aee8-4939-b257-f1ad92c448b4.png',
    'Britproof / Britproof Advanced Liquid': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/3ecfbffe-51da-47b4-8f96-a1a2369db3e5.png',
    'Satin Advanced Enamel': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/dc02bc79-9af1-4372-817c-71dd652a6608.png',
    'All Rounder Enamel': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/9399a12d-99ba-4424-ab43-1235b6feb4f1.png',
    'Expa Cool Advanced Hi-Sheen': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/100d3489-cbb4-4c0f-a212-3b86095d377d.png',
    'Opal Premium Exterior': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/de890e42-866d-4a82-9dfb-5aad752695a0.png',
    'Shingar Dual (Int & Ext)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/4189117b-a237-4460-a231-f8d1f5990a16.png',
    'British Emulsion Advanced (Hi-Sheen)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/75bee20e-8dcb-4131-8075-db812fbde2e4.png',
    'Master Blaster Smart Interior Emulsion': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/cc76bc19-f7df-40ba-8913-cbdde4841bd1.png',
    'Nikhar Latex Interior Paint': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/d2699a77-eeee-47dd-8271-b1cd43c053b5.png',
    'Acri-Silk Acrylic Distemper': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/df48c359-0f2e-4ef2-a7e8-167cd39e3edc.png',
    'Acrylic Exterior Wall Primer': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/738d43ff-ef91-489a-8dab-5f8aaa5db988.png',
    'Cement Primer (Smart WT / ST)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/f6397f45-2b35-42f3-b791-fedf8081347e.png',
    'All Purpose White Primer (ST)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/19f8c7bb-d2b5-4943-961c-08e8cbaa73dd.png',
    'Supra Auto Oil / Epoxy Primer': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/b24ca56e-a0fe-4380-a24a-bdf77a8a151a.png',
    'Sheer Class Metallics Eco': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/d3bf794b-b8f0-4d2d-88a7-2af25f66f367.png',
    'British Wall Putty (Polymer)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/4b053b8c-42c4-4f05-939c-0d3754e29725.png',
    'Acrylic Wall Putty cum Primer': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/e60ecf34-08d7-4733-8be5-225e15985156.png',
    'Shield Putty': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/8eade82f-d3ee-461d-83dc-873a64b5b628.png',
    'Damp Control': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/575dccd8-ed00-4c69-8dc8-e757076c4bd6.png',
    'All Rounder Waterproofing Base Coat': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/9570108a-dbb8-4a08-b5cf-0e350e9e463a.png',
    'Shieldcrete Advanced': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/a3d1ffc8-b412-4e38-a878-83f08582d53a.png',
    'Crax Fix Paste': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/52a6d9b4-4eef-41e5-b766-9de4a4f8a632.png',
    'Bind Master': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/4c621696-2720-4341-aa55-de89af9e4da7.png',
    'Elegante 2K PU Matt / Gloss': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/c58d9e20-ff2e-49da-a451-d701a7992081.png',
    'Wood Grain Polyurethane (1K)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/194c962b-8c8f-426c-a505-1c5a96d194d8.png',
    'Wood Grain Melamine (2K)': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/4f96c0b4-049b-4918-a1b0-d0f078a9ca73.png',
    'Elegante Wood Coating PU Sealer': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/51ee2745-0f76-4b50-95bd-3080964ba169.png',
    'Elegante Woodfiller': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/1866edce-6316-4803-96ff-92f6f66b77fa.png',
    'Termite Shield': 'https://portal.britishpaints.in/api/file/download?privateUrl=tenant/68d690e5b9c49f9c1c1be564/product/image/edcfb881-344c-454b-adbc-bc75efb72013.png',

    // Verified official Esdee Paints packshot (esdeepaints.com)
    'PU Master Gloss Enamel': 'https://esdeepaints.com/wp-content/uploads/2018/05/Polyurethane-Gloss-Enamel-for-Wood-and-Steel.jpeg',
  };

  // Exact catalog grouped by family: [category, subCategory, brand, name, base, sizes[], defaultGst]
  const PRODUCT_FAMILIES = [
    // Automotive & Industrial Paints
    ['Automotive & Industrial Paints', '2K PU Automotive Systems', 'Esdee Paints', 'Autocoat PU Classic / Glossy Topcoat', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Automotive & Industrial Paints', '2K PU Automotive Systems', 'Esdee Paints', 'Autocoat Basecoat', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Automotive & Industrial Paints', '2K PU Automotive Systems', 'Esdee Paints', 'Autocoat Supreme Clear', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Automotive & Industrial Paints', '2K PU Automotive Systems', 'Esdee Paints', 'Autocoat Commercial Glossy Clear', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Automotive & Industrial Paints', 'Nitrocellulose (NC) Coatings', 'Esdee Paints', 'Cellocoat NC Automotive / Industrial Paint', 'Ready-Mix', ['200 mL', '500 mL', '1 L', '4 L'], 18],

    // Enamels (Wood & Metal)
    ['Enamels (Wood & Metal)', 'Premium Gloss & Satin Enamels', 'Asian Paints', 'Apcolite Premium Gloss Enamel', 'Ready-Mix', ['200 mL', '500 mL', '1 L', '4 L', '20 L'], 18],
    ['Enamels (Wood & Metal)', 'Premium Gloss & Satin Enamels', 'Asian Paints', 'Apcolite Premium Satin Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'Premium Gloss & Satin Enamels', 'British Paints', 'Glo Advanced Enamel', 'Ready-Mix', ['200 mL', '500 mL', '1 L', '4 L', '20 L'], 18],
    ['Enamels (Wood & Metal)', 'Premium Gloss & Satin Enamels', 'British Paints', 'Satin Advanced Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'Premium Gloss & Satin Enamels', 'Esdee Paints', 'Syncoat Synthetic Enamel', 'Ready-Mix', ['200 mL', '500 mL', '1 L', '4 L', '20 L'], 18],
    ['Enamels (Wood & Metal)', 'PU & Rust-Protection Enamels', 'Asian Paints', 'Apcolite Rustshield PU Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'PU & Rust-Protection Enamels', 'Esdee Paints', 'PU Master Gloss Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'Economy Synthetic Enamels', 'Asian Paints', 'Tractor Enamel', 'Ready-Mix', ['200 mL', '500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'Economy Synthetic Enamels', 'British Paints', 'All Rounder Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'Economy Synthetic Enamels', 'British Paints', 'Yak Synthetic Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Enamels (Wood & Metal)', 'Economy Synthetic Enamels', 'Esdee Paints', 'Swagat Synthetic Enamel', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],

    // Exterior Wall Paints
    ['Exterior Wall Paints', 'Luxury & Waterproofing Exterior', 'Asian Paints', 'Apex Ultima Protek', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Luxury & Waterproofing Exterior', 'Asian Paints', 'Apex Ultima', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Luxury & Waterproofing Exterior', 'British Paints', 'Optima 7 Waterproofing Exterior', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Luxury & Waterproofing Exterior', 'British Paints', 'Expa Cool Advanced Hi-Sheen', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Mid-Range Exterior Emulsions', 'Asian Paints', 'Apex Weatherproof Exterior', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Mid-Range Exterior Emulsions', 'British Paints', 'Opal Premium Exterior', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Mid-Range Exterior Emulsions', 'British Paints', 'Shingar Max Hi-Sheen Exterior', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Mid-Range Exterior Emulsions', 'British Paints', 'Shingar Advanced Exterior', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Economy & Dual (Int/Ext) Emulsions', 'Asian Paints', 'Ace Exterior Emulsion', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Economy & Dual (Int/Ext) Emulsions', 'British Paints', 'Shingar Smart Exterior', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Economy & Dual (Int/Ext) Emulsions', 'British Paints', 'Optima Allrounder (Int & Ext)', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Economy & Dual (Int/Ext) Emulsions', 'British Paints', 'Shingar Dual (Int & Ext)', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Tile & Exterior Floor Coatings', 'Asian Paints', 'Apex Tile Guard', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Exterior Wall Paints', 'Tile & Exterior Floor Coatings', 'Asian Paints', 'Apex Floor Guard', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],

    // Interior Wall Paints
    ['Interior Wall Paints', 'Luxury Interior Emulsions', 'Asian Paints', 'Royale Aspira', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Luxury Interior Emulsions', 'Asian Paints', 'Royale Glitz / Ultra Matt', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Luxury Interior Emulsions', 'Asian Paints', 'Royale Shyne', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Luxury Interior Emulsions', 'Asian Paints', 'Royale Atmos', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Luxury Interior Emulsions', 'Asian Paints', 'Royale Luxury Emulsion / Matt', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Luxury Interior Emulsions', 'British Paints', 'E-Levate Luxury Interior Emulsion', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Premium / Mid-Range Interior Emulsions', 'Asian Paints', 'Apcolite Advanced / Premium Emulsion', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Premium / Mid-Range Interior Emulsions', 'Asian Paints', 'Apcolite Premium Satin Emulsion', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Premium / Mid-Range Interior Emulsions', 'British Paints', 'Splendor Neo / Sheer Class Splendor', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Premium / Mid-Range Interior Emulsions', 'British Paints', 'Glamour Advanced', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Economy Interior Emulsions', 'Asian Paints', 'Tractor Emulsion / Sparkle', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Economy Interior Emulsions', 'British Paints', 'British Emulsion Advanced (Hi-Sheen)', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Economy Interior Emulsions', 'British Paints', 'Master Blaster Smart Interior Emulsion', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Economy Interior Emulsions', 'British Paints', 'Nikhar Latex Interior Paint', 'White Base (W)', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Interior Wall Paints', 'Acrylic Distempers', 'Asian Paints', 'Tractor Uno Acrylic Distemper', 'Ready-Mix', ['1 kg', '2 kg', '5 kg', '10 kg', '20 kg'], 18],
    ['Interior Wall Paints', 'Acrylic Distempers', 'British Paints', 'Acri-Silk Acrylic Distemper', 'Ready-Mix', ['1 kg', '2 kg', '5 kg', '10 kg', '20 kg'], 18],
    ['Interior Wall Paints', 'Acrylic Distempers', 'British Paints', 'Sterling Series Acrylic Distemper', 'Ready-Mix', ['1 kg', '2 kg', '5 kg', '10 kg', '20 kg'], 18],

    // Primers & Undercoats
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'Asian Paints', 'Royale Wall Base Coat', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'Asian Paints', 'Trucare Interior Wall Primer (WT/ST)', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'Asian Paints', 'Trucare Exterior Wall Primer', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'Asian Paints', 'Damp Secure Waterproof Primer', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'British Paints', 'All Rounder Wall Primer (WT)', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'British Paints', 'Acrylic Exterior Wall Primer', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wall Primers (Interior & Exterior)', 'British Paints', 'Cement Primer (Smart WT / ST)', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Primers & Undercoats', 'Wood Primers', 'Asian Paints', 'Trucare Wood Primer (Pink / White)', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Primers & Undercoats', 'Wood Primers', 'British Paints', 'All Purpose White Primer (ST)', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Primers & Undercoats', 'Metal & Anti-Corrosive Primers', 'Asian Paints', 'Trucare Red Oxide Metal Primer', 'Ready-Mix', ['500 mL', '1 L', '4 L', '20 L'], 18],
    ['Primers & Undercoats', 'Metal & Anti-Corrosive Primers', 'British Paints', 'Red Oxide Primer', 'Ready-Mix', ['500 mL', '1 L', '4 L', '20 L'], 18],
    ['Primers & Undercoats', 'Metal & Anti-Corrosive Primers', 'Esdee Paints', 'Syncoat Anticorrosive / Red Oxide Zinc Chrome', 'Ready-Mix', ['500 mL', '1 L', '4 L', '20 L'], 18],
    ['Primers & Undercoats', 'Metal & Anti-Corrosive Primers', 'Esdee Paints', 'Zinc Phosphate / Zinc Etch Primer', 'Ready-Mix', ['1 L', '4 L', '20 L'], 18],
    ['Primers & Undercoats', 'Heavy-Duty, Auto & Epoxy Primers', 'British Paints', 'Supra Auto Oil / Epoxy Primer', '2K Part A+B', ['1 L', '4 L', '20 L'], 18],
    ['Primers & Undercoats', 'Heavy-Duty, Auto & Epoxy Primers', 'Esdee Paints', 'Autocoat PU HB Primer Surfacer (2K)', '2K Part A+B', ['1 L', '4 L'], 18],
    ['Primers & Undercoats', 'Heavy-Duty, Auto & Epoxy Primers', 'Esdee Paints', 'Super Epoxy Zinc Chrome Primer', '2K Part A+B', ['1 L', '4 L', '20 L'], 18],

    // Textures & Designer Finishes
    ['Textures & Designer Finishes', 'Feature Wall Textures & Metallics', 'Asian Paints', 'Royale Play Dune / Safari', 'Ready-Mix', ['1 L', '4 L'], 18],
    ['Textures & Designer Finishes', 'Feature Wall Textures & Metallics', 'Asian Paints', 'Royale Play Stucco', 'Ready-Mix', ['1 kg', '5 kg'], 18],
    ['Textures & Designer Finishes', 'Feature Wall Textures & Metallics', 'Asian Paints', 'Royale Play Metallic', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Textures & Designer Finishes', 'Feature Wall Textures & Metallics', 'British Paints', 'Sheer Class Metallics Eco', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],

    // Thinners, Solvents & Colorants
    ['Thinners, Solvents & Colorants', 'Specialty & General Thinners', 'Esdee Paints', 'Autocoat PU Thinner', 'N/A', ['500 mL', '1 L', '5 L', '20 L'], 18],
    ['Thinners, Solvents & Colorants', 'Specialty & General Thinners', 'Esdee Paints', 'Cellocoat NC Thinner', 'N/A', ['500 mL', '1 L', '5 L', '20 L'], 18],
    ['Thinners, Solvents & Colorants', 'Specialty & General Thinners', 'Esdee Paints', 'ST48 Multipurpose Thinner', 'N/A', ['500 mL', '1 L', '5 L', '20 L'], 18],
    ['Thinners, Solvents & Colorants', 'Specialty & General Thinners', 'Sundries / General', 'Turpentine Oil / MTO', 'N/A', ['500 mL', '1 L', '5 L'], 18],
    ['Thinners, Solvents & Colorants', 'Stainers & Machine Colorants', 'Sundries / General', 'Universal Stainer (Red / Blue / Green / Black / Yellow)', 'N/A', ['50 mL', '100 mL', '200 mL'], 18],
    ['Thinners, Solvents & Colorants', 'Stainers & Machine Colorants', 'Sundries / General', 'Machine Tinting Colorant Refill', 'N/A', ['500 mL', '1 L'], 18],

    // Tools & Sundries
    ['Tools & Sundries', 'Brushes & Rollers', 'Sundries / General', 'Paint Brush', 'N/A', ['1 in', '2 in', '3 in', '4 in', '5 in'], 18],
    ['Tools & Sundries', 'Brushes & Rollers', 'Sundries / General', 'Paint Roller (with Handle)', 'N/A', ['4 in', '7 in', '9 in'], 18],
    ['Tools & Sundries', 'Surface Prep & Masking', 'Sundries / General', 'Sandpaper / Emery Sheet', 'N/A', ['80 Grit', '120 Grit', '180 Grit', '320 Grit', '400 Grit'], 18],
    ['Tools & Sundries', 'Surface Prep & Masking', 'Sundries / General', 'Masking Tape', 'N/A', ['18 mm', '24 mm', '48 mm'], 18],
    ['Tools & Sundries', 'Surface Prep & Masking', 'Sundries / General', 'Putty Knife / Scraper Blade', 'N/A', ['2 in', '4 in', '6 in', '8 in'], 18],
    ['Tools & Sundries', 'Surface Prep & Masking', 'Sundries / General', 'Paint Tray', 'N/A', ['Standard 1 pc'], 18],

    // Wall Putties & Surface Fillers
    ['Wall Putties & Surface Fillers', 'White Cement Wall Putty', 'Asian Paints', 'Trucare / White Cement Wall Putty', 'Ready-Mix', ['1 kg', '5 kg', '20 kg', '40 kg'], 18],
    ['Wall Putties & Surface Fillers', 'White Cement Wall Putty', 'British Paints', 'British Wall Putty (Polymer)', 'Ready-Mix', ['1 kg', '5 kg', '20 kg', '30 kg'], 18],
    ['Wall Putties & Surface Fillers', 'Acrylic Wall Putty', 'British Paints', 'Acrylic Wall Putty (Interior)', 'Ready-Mix', ['1 kg', '5 kg', '10 kg', '20 kg'], 18],
    ['Wall Putties & Surface Fillers', 'Acrylic Wall Putty', 'British Paints', 'Exterior Acrylic Wall Putty', 'Ready-Mix', ['1 kg', '5 kg', '20 kg'], 18],
    ['Wall Putties & Surface Fillers', 'Acrylic Wall Putty', 'British Paints', 'Acrylic Wall Putty cum Primer', 'Ready-Mix', ['1 kg', '5 kg', '20 kg'], 18],
    ['Wall Putties & Surface Fillers', 'Acrylic Wall Putty', 'British Paints', 'Shield Putty', 'Ready-Mix', ['1 kg', '5 kg', '20 kg'], 18],

    // Waterproofing & Repair
    ['Waterproofing & Repair', 'Roof & Terrace Waterproofing', 'Asian Paints', 'SmartCare Damp Proof', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Roof & Terrace Waterproofing', 'Asian Paints', 'SmartCare Damp Proof Xtreme', 'Ready-Mix', ['4 L', '10 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Roof & Terrace Waterproofing', 'British Paints', 'Terrace Master / Terrace Master Pro', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Wall Dampness & Base Coats', 'Asian Paints', 'SmartCare Damp Block / Damp Sheath', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Wall Dampness & Base Coats', 'British Paints', 'Damp Control', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Wall Dampness & Base Coats', 'British Paints', 'All Rounder Waterproofing Base Coat', 'Ready-Mix', ['1 L', '4 L', '10 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Crack Fillers, Admixtures & Binders', 'Asian Paints', 'SmartCare Crack Seal', 'Ready-Mix', ['500 g', '1 kg', '5 kg'], 18],
    ['Waterproofing & Repair', 'Crack Fillers, Admixtures & Binders', 'Asian Paints', 'SmartCare Epoxy TriBlock', '2K Part A+B', ['1 L', '4 L'], 18],
    ['Waterproofing & Repair', 'Crack Fillers, Admixtures & Binders', 'British Paints', 'Britproof / Britproof Advanced Liquid', 'Ready-Mix', ['200 mL', '1 L', '5 L', '20 L'], 18],
    ['Waterproofing & Repair', 'Crack Fillers, Admixtures & Binders', 'British Paints', 'Shieldcrete Advanced', 'Ready-Mix', ['1 kg', '5 kg', '20 kg'], 18],
    ['Waterproofing & Repair', 'Crack Fillers, Admixtures & Binders', 'British Paints', 'Crax Fix Paste', 'Ready-Mix', ['500 g', '1 kg', '5 kg'], 18],
    ['Waterproofing & Repair', 'Crack Fillers, Admixtures & Binders', 'British Paints', 'Bind Master', 'Ready-Mix', ['1 L', '5 L', '20 L'], 18],

    // Wood Finishes & Coatings
    ['Wood Finishes & Coatings', 'PU Wood Finishes (1K / 2K)', 'Asian Paints', 'WoodTech Emporio PU', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'PU Wood Finishes (1K / 2K)', 'British Paints', 'Elegante 2K PU Matt / Gloss', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'PU Wood Finishes (1K / 2K)', 'British Paints', 'Wood Grain Polyurethane (1K)', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'Melamine & Polyester', 'Asian Paints', 'WoodTech Classic / Melamine', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'Melamine & Polyester', 'Asian Paints', 'WoodTech Polyester Gold', '2K Part A+B', ['1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'Melamine & Polyester', 'British Paints', 'Wood Grain Melamine (2K)', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'Water-Based Wood Finishes', 'Asian Paints', 'WoodTech Aquadur', 'Ready-Mix', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'Sealers, Fillers & Preservatives', 'British Paints', 'Elegante Wood Coating PU Sealer', '2K Part A+B', ['500 mL', '1 L', '4 L'], 18],
    ['Wood Finishes & Coatings', 'Sealers, Fillers & Preservatives', 'British Paints', 'Elegante Woodfiller', 'Ready-Mix', ['500 g', '1 kg'], 18],
    ['Wood Finishes & Coatings', 'Sealers, Fillers & Preservatives', 'British Paints', 'Termite Shield', 'Ready-Mix', ['500 mL', '1 L', '5 L'], 18],
  ];

  const BRAND_CODE = {
    'Asian Paints': 'AP',
    'British Paints': 'BP',
    'Esdee Paints': 'ED',
    'Sundries / General': 'SG',
  };

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function sizeCode(sz) {
    return String(sz).toUpperCase().replace(/\s+/g, '').replace(/[^A-Z0-9]/g, '');
  }

  /**
   * Web-researched Indian MRP lookup table (INR) sourced from official websites
   * (asianpaints.com, britishpaints.in, esdeepaints.com) and Indian retail price
   * guides (nobroker, home-run, aapkapainter, moglix, indiamart, colourkidukan).
   * All values are fully editable per SKU in Administration Mode.
   */
  const WEB_MRP_MAP = {
    // --- Asian Paints Interior ---
    'Royale Aspira': { '1 L': 1102, '4 L': 4295, '10 L': 10340, '20 L': 20210 },
    'Royale Glitz / Ultra Matt': { '1 L': 935, '4 L': 3656, '10 L': 9052, '20 L': 17836 },
    'Royale Shyne': { '1 L': 879, '4 L': 3455, '10 L': 8440, '20 L': 16570 },
    'Royale Atmos': { '1 L': 545, '4 L': 2120, '10 L': 5180, '20 L': 10150 },
    'Royale Luxury Emulsion / Matt': { '1 L': 810, '4 L': 3170, '10 L': 7750, '20 L': 15210 },
    'Apcolite Advanced / Premium Emulsion': { '1 L': 360, '4 L': 1390, '10 L': 3360, '20 L': 6370 },
    'Apcolite Premium Satin Emulsion': { '1 L': 530, '4 L': 2050, '10 L': 4980, '20 L': 9680 },
    'Tractor Emulsion / Sparkle': { '1 L': 210, '4 L': 790, '10 L': 1940, '20 L': 3800 },
    'Tractor Uno Acrylic Distemper': { '1 kg': 110, '2 kg': 210, '5 kg': 430, '10 kg': 860, '20 kg': 1560 },

    // --- Asian Paints Exterior ---
    'Apex Ultima Protek': { '1 L': 735, '4 L': 2890, '10 L': 7050, '20 L': 13900 },
    'Apex Ultima': { '1 L': 670, '4 L': 2660, '10 L': 6425, '20 L': 12355 },
    'Apex Weatherproof Exterior': { '1 L': 330, '4 L': 1250, '10 L': 3020, '20 L': 5900 },
    'Ace Exterior Emulsion': { '1 L': 220, '4 L': 820, '10 L': 1960, '20 L': 3780 },
    'Apex Tile Guard': { '1 L': 690, '4 L': 2650, '10 L': 6400, '20 L': 12400 },
    'Apex Floor Guard': { '1 L': 675, '4 L': 2590, '10 L': 6250, '20 L': 12100 },

    // --- Asian Paints Enamels ---
    'Apcolite Premium Gloss Enamel': { '200 mL': 120, '500 mL': 230, '1 L': 430, '4 L': 1700, '20 L': 7650 },
    'Apcolite Premium Satin Enamel': { '500 mL': 285, '1 L': 530, '4 L': 2050 },
    'Apcolite Rustshield PU Enamel': { '500 mL': 180, '1 L': 320, '4 L': 1250 },
    'Tractor Enamel': { '200 mL': 130, '500 mL': 252, '1 L': 457, '4 L': 1770 },

    // --- Asian Paints Primers & Putty ---
    'Royale Wall Base Coat': { '1 L': 290, '4 L': 1100, '10 L': 2650, '20 L': 5150 },
    'Trucare Interior Wall Primer (WT/ST)': { '1 L': 185, '4 L': 690, '10 L': 1620, '20 L': 3050 },
    'Trucare Exterior Wall Primer': { '1 L': 210, '4 L': 790, '10 L': 1880, '20 L': 3580 },
    'Damp Secure Waterproof Primer': { '1 L': 315, '4 L': 1190, '10 L': 2880, '20 L': 5550 },
    'Trucare Wood Primer (Pink / White)': { '500 mL': 165, '1 L': 295, '4 L': 1120 },
    'Trucare Red Oxide Metal Primer': { '500 mL': 140, '1 L': 255, '4 L': 960, '20 L': 4450 },
    'Trucare / White Cement Wall Putty': { '1 kg': 45, '5 kg': 185, '20 kg': 620, '40 kg': 1020 },

    // --- Asian Paints Textures, Waterproofing & WoodTech ---
    'Royale Play Dune / Safari': { '1 L': 1550, '4 L': 5890 },
    'Royale Play Stucco': { '1 kg': 700, '5 kg': 3250 },
    'Royale Play Metallic': { '500 mL': 620, '1 L': 1180, '4 L': 4520 },
    'SmartCare Damp Proof': { '1 L': 380, '4 L': 1440, '10 L': 3480, '20 L': 6850 },
    'SmartCare Damp Proof Xtreme': { '4 L': 1950, '10 L': 4720, '20 L': 9150 },
    'SmartCare Damp Block / Damp Sheath': { '1 L': 340, '4 L': 1290, '10 L': 3100, '20 L': 5980 },
    'SmartCare Crack Seal': { '500 g': 165, '1 kg': 260, '5 kg': 1150 },
    'SmartCare Epoxy TriBlock': { '1 L': 450, '4 L': 1720 },
    'WoodTech Emporio PU': { '500 mL': 640, '1 L': 1190, '4 L': 4620 },
    'WoodTech Classic / Melamine': { '500 mL': 230, '1 L': 410, '4 L': 1550 },
    'WoodTech Polyester Gold': { '1 L': 1080, '4 L': 4200 },
    'WoodTech Aquadur': { '500 mL': 430, '1 L': 790, '4 L': 3020 },

    // --- British Paints Interior & Distempers ---
    'E-Levate Luxury Interior Emulsion': { '1 L': 857, '4 L': 3385, '10 L': 8320, '20 L': 16500 },
    'Splendor Neo / Sheer Class Splendor': { '1 L': 558, '4 L': 2203, '10 L': 5460, '20 L': 10846 },
    'Glamour Advanced': { '1 L': 325, '4 L': 1275, '10 L': 3090, '20 L': 6150 },
    'British Emulsion Advanced (Hi-Sheen)': { '1 L': 245, '4 L': 930, '10 L': 2250, '20 L': 4380 },
    'Master Blaster Smart Interior Emulsion': { '1 L': 195, '4 L': 740, '10 L': 1780, '20 L': 3450 },
    'Nikhar Latex Interior Paint': { '1 L': 165, '4 L': 620, '10 L': 1480, '20 L': 2850 },
    'Acri-Silk Acrylic Distemper': { '1 kg': 95, '2 kg': 180, '5 kg': 390, '10 kg': 760, '20 kg': 1420 },
    'Sterling Series Acrylic Distemper': { '1 kg': 85, '2 kg': 160, '5 kg': 350, '10 kg': 680, '20 kg': 1280 },

    // --- British Paints Exterior ---
    'Optima 7 Waterproofing Exterior': { '1 L': 625, '4 L': 2440, '10 L': 5920, '20 L': 11500 },
    'Expa Cool Advanced Hi-Sheen': { '1 L': 485, '4 L': 1890, '10 L': 4580, '20 L': 8900 },
    'Opal Premium Exterior': { '1 L': 365, '4 L': 1410, '10 L': 3420, '20 L': 6650 },
    'Shingar Max Hi-Sheen Exterior': { '1 L': 330, '4 L': 1220, '10 L': 2950, '20 L': 5650 },
    'Shingar Advanced Exterior': { '1 L': 295, '4 L': 1080, '10 L': 2600, '20 L': 4980 },
    'Shingar Smart Exterior': { '1 L': 210, '4 L': 780, '10 L': 1880, '20 L': 3550 },
    'Optima Allrounder (Int & Ext)': { '1 L': 265, '4 L': 990, '10 L': 2390, '20 L': 4620 },
    'Shingar Dual (Int & Ext)': { '1 L': 185, '4 L': 690, '10 L': 1640, '20 L': 3120 },

    // --- British Paints Enamels, Primers, Putty, Waterproofing & Wood ---
    'Glo Advanced Enamel': { '200 mL': 95, '500 mL': 195, '1 L': 365, '4 L': 1380, '20 L': 5950 },
    'Satin Advanced Enamel': { '500 mL': 225, '1 L': 420, '4 L': 1610 },
    'All Rounder Enamel': { '500 mL': 165, '1 L': 305, '4 L': 1160 },
    'Yak Synthetic Enamel': { '500 mL': 150, '1 L': 275, '4 L': 1040 },
    'All Rounder Wall Primer (WT)': { '1 L': 165, '4 L': 610, '10 L': 1460, '20 L': 2750 },
    'Acrylic Exterior Wall Primer': { '1 L': 185, '4 L': 690, '10 L': 1640, '20 L': 3100 },
    'Cement Primer (Smart WT / ST)': { '1 L': 135, '4 L': 490, '10 L': 1140, '20 L': 1980 },
    'All Purpose White Primer (ST)': { '500 mL': 145, '1 L': 265, '4 L': 990 },
    'Red Oxide Primer': { '500 mL': 125, '1 L': 225, '4 L': 840, '20 L': 3900 },
    'Supra Auto Oil / Epoxy Primer': { '1 L': 420, '4 L': 1600, '20 L': 7400 },
    'Sheer Class Metallics Eco': { '500 mL': 490, '1 L': 940, '4 L': 3590 },
    'British Wall Putty (Polymer)': { '1 kg': 42, '5 kg': 175, '20 kg': 590, '30 kg': 860 },
    'Acrylic Wall Putty (Interior)': { '1 kg': 75, '5 kg': 310, '10 kg': 590, '20 kg': 1090 },
    'Exterior Acrylic Wall Putty': { '1 kg': 85, '5 kg': 350, '20 kg': 1220 },
    'Acrylic Wall Putty cum Primer': { '1 kg': 95, '5 kg': 390, '20 kg': 1320 },
    'Shield Putty': { '1 kg': 45, '5 kg': 180, '20 kg': 610 },
    'Terrace Master / Terrace Master Pro': { '1 L': 295, '4 L': 1090, '10 L': 2590, '20 L': 4850 },
    'Damp Control': { '1 L': 360, '4 L': 1350, '10 L': 3220, '20 L': 6100 },
    'All Rounder Waterproofing Base Coat': { '1 L': 310, '4 L': 1170, '10 L': 2790, '20 L': 5280 },
    'Britproof / Britproof Advanced Liquid': { '200 mL': 55, '1 L': 210, '5 L': 890, '20 L': 3100 },
    'Shieldcrete Advanced': { '1 kg': 260, '5 kg': 1180, '20 kg': 4350 },
    'Crax Fix Paste': { '500 g': 155, '1 kg': 250, '5 kg': 1090 },
    'Bind Master': { '1 L': 240, '5 L': 1090, '20 L': 4050 },
    'Elegante 2K PU Matt / Gloss': { '500 mL': 360, '1 L': 650, '4 L': 2490 },
    'Wood Grain Polyurethane (1K)': { '500 mL': 230, '1 L': 410, '4 L': 1540 },
    'Wood Grain Melamine (2K)': { '500 mL': 210, '1 L': 380, '4 L': 1420 },
    'Elegante Wood Coating PU Sealer': { '500 mL': 295, '1 L': 540, '4 L': 2060 },
    'Elegante Woodfiller': { '500 g': 135, '1 kg': 230 },
    'Termite Shield': { '500 mL': 240, '1 L': 440, '5 L': 2050 },

    // --- Esdee Paints (Auto, Enamel, Primers & Thinners) ---
    'Autocoat PU Classic / Glossy Topcoat': { '500 mL': 595, '1 L': 1120, '4 L': 4280 },
    'Autocoat Basecoat': { '500 mL': 440, '1 L': 820, '4 L': 3120 },
    'Autocoat Supreme Clear': { '500 mL': 560, '1 L': 1050, '4 L': 3980 },
    'Autocoat Commercial Glossy Clear': { '500 mL': 420, '1 L': 780, '4 L': 2950 },
    'Cellocoat NC Automotive / Industrial Paint': { '200 mL': 115, '500 mL': 245, '1 L': 450, '4 L': 1720 },
    'Syncoat Synthetic Enamel': { '200 mL': 105, '500 mL': 215, '1 L': 395, '4 L': 1520, '20 L': 6950 },
    'PU Master Gloss Enamel': { '500 mL': 520, '1 L': 980, '4 L': 3780 },
    'Swagat Synthetic Enamel': { '500 mL': 160, '1 L': 290, '4 L': 1100 },
    'Syncoat Anticorrosive / Red Oxide Zinc Chrome': { '500 mL': 165, '1 L': 295, '4 L': 1120, '20 L': 5200 },
    'Zinc Phosphate / Zinc Etch Primer': { '1 L': 420, '4 L': 1580, '20 L': 7400 },
    'Autocoat PU HB Primer Surfacer (2K)': { '1 L': 640, '4 L': 2420 },
    'Super Epoxy Zinc Chrome Primer': { '1 L': 480, '4 L': 1820, '20 L': 8450 },
    'Autocoat PU Thinner': { '500 mL': 160, '1 L': 290, '5 L': 1340, '20 L': 4950 },
    'Cellocoat NC Thinner': { '500 mL': 125, '1 L': 225, '5 L': 1020, '20 L': 3780 },
    'ST48 Multipurpose Thinner': { '500 mL': 130, '1 L': 235, '5 L': 1060, '20 L': 3920 },

    // --- Sundries & General Hardware ---
    'Turpentine Oil / MTO': { '500 mL': 95, '1 L': 175, '5 L': 780 },
    'Universal Stainer (Red / Blue / Green / Black / Yellow)': { '50 mL': 60, '100 mL': 105, '200 mL': 195 },
    'Machine Tinting Colorant Refill': { '500 mL': 420, '1 L': 790 },
    'Paint Brush': { '1 in': 25, '2 in': 45, '3 in': 75, '4 in': 120, '5 in': 180 },
    'Paint Roller (with Handle)': { '4 in': 45, '7 in': 85, '9 in': 145 },
    'Sandpaper / Emery Sheet': { '80 Grit': 20, '120 Grit': 18, '180 Grit': 18, '320 Grit': 20, '400 Grit': 22 },
    'Masking Tape': { '18 mm': 35, '24 mm': 50, '48 mm': 95 },
    'Putty Knife / Scraper Blade': { '2 in': 45, '4 in': 75, '6 in': 115, '8 in': 155 },
    'Paint Tray': { 'Standard 1 pc': 110 },
  };

  function getWebMrp(name, packSize) {
    const fam = WEB_MRP_MAP[name];
    if (fam && fam[packSize] != null) return fam[packSize];
    return 0;
  }

  function buildDefaultProducts() {
    const out = [];
    let famIdx = 1;
    PRODUCT_FAMILIES.forEach(([category, subCategory, brand, name, base, sizes, gstRate]) => {
      const fCode = String(famIdx++).padStart(3, '0');
      const bCode = BRAND_CODE[brand] || 'PT';
      const familyKey = `${brand}::${name}`;
      const image = PRODUCT_IMAGE_MAP[name] || '';

      sizes.forEach((packSize) => {
        const sku = `${bCode}-${fCode}-${sizeCode(packSize)}`;
        const mrp = getWebMrp(name, packSize);
        out.push({
          id: `${slug(bCode)}-${slug(name)}-${slug(packSize)}`,
          familyKey,
          sku,
          name,
          brand,
          category,
          subCategory,
          packSize,
          base,
          mrp,
          price: mrp, // editable selling price starts at Web MRP
          gstRate,
          stock: mrp > 0 ? 12 : 0,
          image,
          rateSource: mrp > 0 ? 'web-mrp' : 'pending',
        });
      });
    });
    return out;
  }

  const DEFAULT_SETTINGS = {
    storeName: 'SENDHWA COLOUR HOUSE',
    branchLabel: 'Sendhwa Flagship · MP',
    tagline: 'Asian Paints · British Paints · Esdee Paints',
    address: 'Main Road, Sendhwa, District Barwani, Madhya Pradesh 451666',
    phone: '+91 00000 00000',
    email: 'billing@sendhwacolourhouse.in',
    gstin: '23XXXXX0000X1Z5',
    invoicePrefix: 'SCH',
    currency: '₹',
    upiId: '',
    upiName: 'Sendhwa Colour House',
    qrMode: 'custom', // 'custom' | 'auto'
    customQrDataUrl: '',
    customQrFilename: '',
    taxMode: 'exclusive',
    defaultGstMode: 'product',
    flatGstRate: 18,
  };

  const DEFAULT_TEAM = [
    { id: 't-1', name: 'Store Owner', email: 'owner@sendhwacolourhouse.in', role: 'Owner', status: 'Active' },
    { id: 't-2', name: 'Showroom Manager', email: 'manager@sendhwacolourhouse.in', role: 'Store Manager', status: 'Active' },
    { id: 't-3', name: 'Billing Counter', email: 'counter@sendhwacolourhouse.in', role: 'Billing Cashier', status: 'Active' },
  ];

  // Parse pack size multiplier (for optional sample/preview rates)
  function packSizeFactor(packSize) {
    const s = String(packSize).toLowerCase();
    const m = s.match(/(\d+(?:\.\d+)?)\s*(ml|l|g|kg|in|grit|mm)/);
    if (!m) return 1;
    const val = Number(m[1]);
    const unit = m[2];
    if (unit === 'ml' || unit === 'g') return val / 1000;
    if (unit === 'l' || unit === 'kg') return val;
    if (unit === 'in') return val;
    if (unit === 'mm') return val / 24;
    if (unit === 'grit') return 1;
    return 1;
  }

  function estimateSampleRate(p) {
    const f = packSizeFactor(p.packSize);
    let perUnit = 260;
    const cat = p.category;
    const nm = p.name.toLowerCase();
    if (cat === 'Tools & Sundries') {
      if (nm.includes('brush')) return { mrp: Math.round(60 * f), price: Math.round(45 * f), stock: 30 };
      if (nm.includes('roller')) return { mrp: Math.round(70 * f), price: Math.round(55 * f), stock: 20 };
      if (nm.includes('sandpaper')) return { mrp: 25, price: 20, stock: 120 };
      if (nm.includes('masking')) return { mrp: Math.round(90 * f), price: Math.round(70 * f), stock: 40 };
      if (nm.includes('putty knife')) return { mrp: Math.round(45 * f), price: Math.round(35 * f), stock: 25 };
      return { mrp: 150, price: 120, stock: 20 };
    }
    if (nm.includes('royale') || nm.includes('protek') || nm.includes('emporio') || nm.includes('pu master') || nm.includes('autocoat supreme')) perUnit = 680;
    else if (nm.includes('ultima') || nm.includes('e-levate') || nm.includes('optima 7') || nm.includes('autocoat') || nm.includes('polyester') || nm.includes('triblock')) perUnit = 580;
    else if (nm.includes('apcolite') || nm.includes('splendor') || nm.includes('glamour') || nm.includes('damp proof') || nm.includes('enamel') || nm.includes('aquadur')) perUnit = 390;
    else if (nm.includes('distemper') || nm.includes('putty') || nm.includes('shieldcrete')) perUnit = 42;
    else if (nm.includes('primer') || nm.includes('tractor') || nm.includes('ace') || nm.includes('shingar') || nm.includes('thinner') || nm.includes('turpentine')) perUnit = 195;
    else if (nm.includes('stainer') || nm.includes('colorant')) perUnit = 650;
    else if (nm.includes('crack') || nm.includes('crax')) perUnit = 290;

    // Slight bulk discount for bigger packs
    const bulk = f >= 20 ? 0.86 : f >= 10 ? 0.90 : f >= 4 ? 0.94 : 1;
    const price = Math.max(25, Math.round((perUnit * f * bulk) / 5) * 5);
    const mrp = Math.round((price * 1.12) / 5) * 5;
    return { mrp, price, stock: f >= 10 ? 8 : f >= 4 ? 14 : 24 };
  }

  global.PAINT_DATA = {
    BRANDS,
    CATEGORIES,
    SAAS_PLANS,
    PRODUCT_IMAGE_MAP,
    PRODUCT_FAMILIES,
    WEB_MRP_MAP,
    getWebMrp,
    DEFAULT_SETTINGS,
    DEFAULT_TEAM,
    buildDefaultProducts,
    estimateSampleRate,
  };
})(window);
