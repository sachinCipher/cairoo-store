/**
 * CAIROO — Shared Product & Category Data Architecture
 * Hybrid API + Local Fallback for Seamless Offline and Server Operation
 */

const STORAGE_KEY = 'CAIROO_products_v1';

const CAIROO_CATEGORIES = {
  Boys: [
    {
      id: 'Chains',
      name: 'Chains',
      slug: 'chains',
      description: 'Surgical-grade steel chains engineered with precision and weight.',
      image: 'assets/chain.jpg'
    },
    {
      id: 'Rings',
      name: 'Rings',
      slug: 'rings',
      description: 'Architectural bands and obsidian signets crafted for understated power.',
      image: 'assets/ring.jpg'
    },
    {
      id: 'Bracelets',
      name: 'Bracelets',
      slug: 'bracelets',
      description: 'Sculpted cuffs, heavy Cuban links, and refined wristwear.',
      image: 'assets/bracelet.jpg'
    },
    {
      id: 'Studs',
      name: 'Studs',
      slug: 'studs',
      description: 'Precision-cut geometric and solitary studs with hypoallergenic backings.',
      image: 'assets/studs.jpg'
    }
  ],
  Girls: [
    {
      id: 'Chains',
      name: 'Chains',
      slug: 'chains',
      description: 'Delicate, radiant pendant chains and layered links designed for effortless elegance.',
      image: 'assets/girls-chain.jpg'
    }
  ]
};

const DEFAULT_PRODUCTS = [
  // --- BOYS: CHAINS ---
  {
    id: 'enzo-b-chn-01',
    sku: 'CHN-001',
    name: 'Cuban Curb Chain',
    gender: 'Boys',
    category: 'Chains',
    price: 1299,
    stock: 14,
    image: 'assets/chain.jpg',
    description: 'Forged from heavyweight 316L stainless steel with bevel-cut diamond links. Engineered for lasting luster and everyday resilience.',
    material: '316L Stainless Steel',
    finish: 'Brushed Satin Black PVD',
    sizes: '55 cm (Length), 6 mm (Width)',
    active: 1
  },
  {
    id: 'enzo-b-chn-02',
    sku: 'CHN-002',
    name: 'Obsidian Rope Chain',
    gender: 'Boys',
    category: 'Chains',
    price: 1499,
    stock: 9,
    image: 'assets/hero-chain.jpg',
    description: 'Intricately woven helical links coated in vapor-deposited matte obsidian. Features a custom engineered lobster clasp.',
    material: 'Surgical Steel & Matte Obsidian PVD',
    finish: 'Matte Obsidian',
    sizes: '60 cm (Length), 4 mm (Width)',
    active: 1
  },
  {
    id: 'enzo-b-chn-03',
    sku: 'CHN-003',
    name: 'Franco Link Chain',
    gender: 'Boys',
    category: 'Chains',
    price: 999,
    stock: 18,
    image: 'assets/chain.jpg',
    description: 'Dense four-sided chevron weave that drapes naturally without kinking. Highly polished and tarnish resistant.',
    material: '316L Stainless Steel',
    finish: 'Polished Gunmetal',
    sizes: '50 cm (Length), 3.5 mm (Width)',
    active: 1
  },

  // --- BOYS: RINGS ---
  {
    id: 'enzo-b-rng-01',
    sku: 'RNG-001',
    name: 'Onyx Sovereign Ring',
    gender: 'Boys',
    category: 'Rings',
    price: 899,
    stock: 12,
    image: 'assets/ring.jpg',
    description: 'A contemporary signet ring inlaid with a slab of natural midnight black onyx stone. Beveled edges for maximum comfort.',
    material: 'Solid Stainless Steel & Natural Onyx',
    finish: 'Satin Brushed',
    sizes: 'US 8, US 9, US 10, US 11',
    active: 1
  },
  {
    id: 'enzo-b-rng-02',
    sku: 'RNG-002',
    name: 'Carbon Stealth Band',
    gender: 'Boys',
    category: 'Rings',
    price: 799,
    stock: 15,
    image: 'assets/story-ring.jpg',
    description: 'Ultra-durable ring band with an inset carbon fiber pattern and chamfered interior edges for continuous comfort.',
    material: 'Titanium Carbide & Carbon Fiber Inlay',
    finish: 'Matte Charcoal',
    sizes: 'US 8, US 9, US 10',
    active: 1
  },
  {
    id: 'enzo-b-rng-03',
    sku: 'RNG-003',
    name: 'Spartan Signet Ring',
    gender: 'Boys',
    category: 'Rings',
    price: 1199,
    stock: 5,
    image: 'assets/ring.jpg',
    description: 'Heavyweight architectural signet featuring raw micro-textures on lateral facets and a high-buffed crest.',
    material: '316L Solid Steel',
    finish: 'Aged Silver / PVD Shadow',
    sizes: 'US 9, US 10, US 11',
    active: 1
  },

  // --- BOYS: BRACELETS ---
  {
    id: 'enzo-b-brc-01',
    sku: 'BRC-001',
    name: 'Bold Cuban Cuff',
    gender: 'Boys',
    category: 'Bracelets',
    price: 1099,
    stock: 11,
    image: 'assets/bracelet.jpg',
    description: 'A structured wrist cuff combining bold interlocking links with an integrated push-release security clasp.',
    material: '316L Stainless Steel',
    finish: 'Brushed Gunmetal',
    sizes: 'Medium (19 cm), Large (21 cm)',
    active: 1
  },
  {
    id: 'enzo-b-brc-02',
    sku: 'BRC-002',
    name: 'Matte Leather Bar Bracelet',
    gender: 'Boys',
    category: 'Bracelets',
    price: 899,
    stock: 7,
    image: 'assets/bracelet.jpg',
    description: 'Braided full-grain Italian leather strap accented with a sleek brushed stainless steel centerpiece bar.',
    material: 'Full-Grain Black Leather & Stainless Steel',
    finish: 'Matte Black',
    sizes: 'Adjustable 18 - 21 cm',
    active: 1
  },
  {
    id: 'enzo-b-brc-03',
    sku: 'BRC-003',
    name: 'Titan Link Bangle',
    gender: 'Boys',
    category: 'Bracelets',
    price: 1399,
    stock: 4,
    image: 'assets/bracelet.jpg',
    description: 'Engineered geometric links with micro-screw accents. Substantial wrist presence and zero discoloration.',
    material: 'Aircraft-Grade Titanium Alloy',
    finish: 'Satin Dark Smoke',
    sizes: 'Universal 20 cm',
    active: 1
  },

  // --- BOYS: STUDS ---
  {
    id: 'enzo-b-std-01',
    sku: 'STD-001',
    name: 'Matte Black Hex Studs',
    gender: 'Boys',
    category: 'Studs',
    price: 499,
    stock: 20,
    image: 'assets/studs.jpg',
    description: 'Minimalist hexagonal studs crafted with hypoallergenic surgical steel pins. Subtle, sharp, and timeless.',
    material: 'Hypoallergenic Surgical Steel',
    finish: 'Matte Black PVD',
    sizes: '6 mm Diameter',
    active: 1
  },
  {
    id: 'enzo-b-std-02',
    sku: 'STD-002',
    name: 'Platinum Solitaire Studs',
    gender: 'Boys',
    category: 'Studs',
    price: 699,
    stock: 16,
    image: 'assets/studs.jpg',
    description: 'Single dark-faceted cubic zirconia stone set in a 4-prong low-profile blackened setting.',
    material: 'Surgical Steel & Black Zirconia',
    finish: 'Polished Black',
    sizes: '5 mm Diameter',
    active: 1
  },
  {
    id: 'enzo-b-std-03',
    sku: 'STD-003',
    name: 'Micro Cross Studs',
    gender: 'Boys',
    category: 'Studs',
    price: 549,
    stock: 8,
    image: 'assets/studs.jpg',
    description: 'Sleek architectural cross silhouette with rounded edges to prevent snagging. Includes secure butterfly backs.',
    material: '316L Stainless Steel',
    finish: 'Brushed Silver',
    sizes: '7 mm x 5 mm',
    active: 1
  },

  // --- GIRLS: CHAINS ---
  {
    id: 'enzo-g-chn-01',
    sku: 'GCH-001',
    name: 'Celestial Pendant Chain',
    gender: 'Girls',
    category: 'Chains',
    price: 1199,
    stock: 12,
    image: 'assets/girls-chain.jpg',
    description: 'A featherlight cable chain featuring a micro-carved medallion pendant. Subtle shimmer under ambient light.',
    material: '18K White Gold Plated Stainless Steel',
    finish: 'Lustrous Platinum Sheen',
    sizes: '42 cm + 5 cm Extender',
    active: 1
  },
  {
    id: 'enzo-g-chn-02',
    sku: 'GCH-002',
    name: 'Minimalist Box Chain',
    gender: 'Girls',
    category: 'Chains',
    price: 899,
    stock: 19,
    image: 'assets/girls-chain.jpg',
    description: 'Ultra-fine 1.2 mm box link chain that catches light with every movement. Ideal for standalone wear or stacking.',
    material: '316L Stainless Steel',
    finish: 'High Polished Silver',
    sizes: '45 cm Length',
    active: 1
  },
  {
    id: 'enzo-g-chn-03',
    sku: 'GCH-003',
    name: 'Aurora Layered Chain',
    gender: 'Girls',
    category: 'Chains',
    price: 1399,
    stock: 6,
    image: 'assets/girls-chain.jpg',
    description: 'Dual-tiered chain necklace with alternating diamond-cut links and delicate cable weave. Fastened with a single clasp.',
    material: 'Surgical Steel & Rhodium Plating',
    finish: 'Brilliant Silver',
    sizes: 'Tier 1: 40 cm, Tier 2: 46 cm',
    active: 1
  },
  {
    id: 'enzo-g-chn-04',
    sku: 'GCH-004',
    name: 'Solitaire Droplet Chain',
    gender: 'Girls',
    category: 'Chains',
    price: 999,
    stock: 10,
    image: 'assets/girls-chain.jpg',
    description: 'Clean choker-length chain accented with a single suspended teardrop element. Hypoallergenic and waterproof.',
    material: '316L Stainless Steel',
    finish: 'Polished Rhodium',
    sizes: '38 cm + 5 cm Extender',
    active: 1
  }
];

/**
 * Fetch products from the backend API if available, falling back to localStorage.
 */
async function fetchProductsFromAPI(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const url = `/api/products${query ? '?' + query : ''}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        saveStoredProducts(data);
        return data;
      }
    }
  } catch (err) {
    // Backend offline or running file:// protocol
  }
  return getStoredProducts();
}

/**
 * Fetch single product by ID from API or local fallback.
 */
async function fetchSingleProduct(id) {
  try {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (err) {
    // Fallback
  }
  const all = getStoredProducts();
  return all.find(p => p.id === id) || null;
}

function getStoredProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored products:', err);
  }
  saveStoredProducts(DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
}

function saveStoredProducts(products) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error('Error saving products:', err);
  }
}

function formatINR(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
}
