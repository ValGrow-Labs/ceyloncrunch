export interface ProductVariant {
  id: string;
  weight: string;
  price: number;
  originalPrice?: number;
  stock: number;
}

/**
 * Parse weight string into grams for numeric sorting (e.g. '100g' -> 100, '1kg' -> 1000).
 */
export function parseWeightInGrams(weightStr: string): number {
  if (!weightStr) return 0;
  const normalized = weightStr.trim().toLowerCase();

  // 1. Check for kg e.g. "1kg", "1.5 kg", "2 kg"
  const kgMatch = normalized.match(/([\d.]+)\s*kg\b/);
  if (kgMatch) {
    const val = parseFloat(kgMatch[1]);
    if (!isNaN(val)) return val * 1000;
  }

  // 2. Check for g / grams / gms e.g. "100g", "250 g", "500 grams", "400g keepsake box"
  const gMatch = normalized.match(/([\d.]+)\s*(?:g|gm|gms|grams?)\b/);
  if (gMatch) {
    const val = parseFloat(gMatch[1]);
    if (!isNaN(val)) return val;
  }

  // 3. Check for bare number at start e.g. "100"
  const numMatch = normalized.match(/^([\d.]+)/);
  if (numMatch) {
    const val = parseFloat(numMatch[1]);
    if (!isNaN(val)) return val;
  }

  // 4. Fallback for non-weight variants (e.g. Standard, Deluxe, Royal) - sort by price or original order
  return 999999;
}

/**
 * Automatically sorts product variants in ascending weight order (100g → 250g → 500g → 1kg).
 */
export function sortVariantsByWeight<T extends { weight: string; price?: number }>(variants: T[]): T[] {
  return [...variants].sort((a, b) => {
    const gA = parseWeightInGrams(a.weight);
    const gB = parseWeightInGrams(b.weight);
    if (gA !== gB) {
      return gA - gB;
    }
    if (a.price !== undefined && b.price !== undefined) {
      return a.price - b.price;
    }
    return 0;
  });
}

export interface Review {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export type ProductCategory =
  | 'nuts'
  | 'dried-fruits'
  | 'dates'
  | 'seeds'
  | 'exotic-nuts'
  | 'spices'
  | 'gifts-hampers'
  | 'gourmia-products';

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  badge?: string;
  badgeColor?: string;
  origin: string;
  roastStyle?: string;
  rating: number;
  reviewCount: number;
  images: string[];
  description: string;
  extendedAbout: string[];
  ingredients: string;
  storage: string;
  shelfLife: string;
  allergenNotice: string;
  variants: ProductVariant[];
  pairsWithIds: string[];
  occasions?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
}

export const CATEGORIES = [
  { slug: 'all', name: 'All Products', shortName: 'All' },
  { slug: 'nuts', name: 'Nuts', shortName: 'Nuts' },
  { slug: 'dried-fruits', name: 'Dried Fruits', shortName: 'Dried Fruits' },
  { slug: 'dates', name: 'Dates', shortName: 'Dates' },
  { slug: 'seeds', name: 'Seeds & Grains', shortName: 'Seeds' },
  { slug: 'spices', name: 'Whole Spices', shortName: 'Spices' },
  { slug: 'gourmia-products', name: 'Gourmia Products', shortName: 'Gourmia' },
] as const;

export const CATALOG_DIRECTORY = [
  {
    columns: [
      {
        title: 'DRIED FRUITS',
        categorySlug: 'dried-fruits',
        items: [
          { name: 'Black Raisins', slug: 'black-raisins' },
          { name: 'Dried Apricots', slug: 'dried-apricots' },
          { name: 'Dried Figs', slug: 'dried-figs' },
          { name: 'Dried Kiwi Slices', slug: 'dried-kiwi' },
          { name: 'Dried Mango Strips', slug: 'dried-mango' },
          { name: 'Dried Pineapple Rings', slug: 'dried-pineapple' },
          { name: 'Dried Strawberries', slug: 'dried-strawberries' },
          { name: 'Tender Pitted Prunes', slug: 'pitted-prunes' },
          { name: 'Golden Raisins', slug: 'golden-raisins' },
          { name: 'Himalayan Goji Berries', slug: 'gojiberries' },
        ],
      },
    ],
  },
  {
    columns: [
      {
        title: 'SEEDS & GRAINS',
        categorySlug: 'seeds',
        items: [
          { name: 'Raw Organic Chia Seeds', slug: 'chia-seeds' },
          { name: 'Golden Flax Seeds', slug: 'flax-seeds' },
          { name: 'Black Seeds', slug: 'black-seeds' },
          { name: 'Raw AAA Pumpkin Seeds', slug: 'pumpkin-seeds' },
          { name: 'Shelled Sunflower Seeds', slug: 'sunflower-seeds' },
          { name: 'Shelled Hemp Hearts', slug: 'hemp-seeds' },
          { name: 'Pure Ceylon Moringa Powder', slug: 'moringa-powder' },
          { name: 'Whole Psyllium Husk', slug: 'psyllium-husk' },
          { name: 'Royal Quinoa Seeds', slug: 'quinoa-seeds' },
          { name: 'White Sesame Seeds', slug: 'white-sesame' },
        ],
      },
    ],
  },
] as const;

export const OCCASIONS = [
  'All',
  'Birthdays',
  'Weddings & Nikah',
  'Corporate Gifts',
  'Festive Gifting',
] as const;

function makeVariants(prefix: string, p100: number, p250: number, p500: number, p1k: number): ProductVariant[] {
  return [
    { id: `${prefix}-100g`, weight: '100g', price: p100, stock: 25 },
    { id: `${prefix}-250g`, weight: '250g', price: p250, stock: 20 },
    { id: `${prefix}-500g`, weight: '500g', price: p500, stock: 15 },
    { id: `${prefix}-1kg`, weight: '1kg', price: p1k, stock: 10 },
  ];
}

export const INITIAL_PRODUCTS: Product[] = [
  // ==========================================
  // 0. POPULAR PICKS & ARTISAN ESSENTIALS
  // ==========================================
  {
    id: 'prod-roasted-almonds',
    slug: 'roasted-almonds',
    name: 'Roasted Almonds',
    subtitle: 'Crunchy Slow-Roasted California Almonds',
    category: 'nuts',
    badge: 'Popular Pick',
    origin: 'Selected Groves',
    roastStyle: 'Slow dry-roasted with light sea salt',
    rating: 4.9,
    reviewCount: 42,
    images: ['/products/nuts/almonds.jpg'],
    description: 'Whole premium crunchy almonds, slow dry-roasted to golden perfection. Packed with plant protein, vitamin E, and wholesome dietary fibre for your daily vitality.',
    extendedAbout: [
      'Carefully selected whole kernel almonds.',
      'Evenly roasted without excess oils for a clean, rich nutty flavour.',
    ],
    ingredients: '100% Whole Roasted Almonds, Sea Salt',
    storage: 'Store in an airtight container in a cool, dry pantry.',
    shelfLife: '9 Months',
    allergenNotice: 'Contains tree nuts (almonds).',
    variants: makeVariants('roasted-almonds', 650, 1450, 2800, 5400),
    pairsWithIds: ['prod-roasted-cashews', 'prod-roasted-pistachios'],
    isFeatured: true,
  },
  {
    id: 'prod-roasted-cashews',
    slug: 'roasted-cashews',
    name: 'Puttalam Roasted Cashews',
    subtitle: 'Grade W-210 Golden Roasted Jumbo Cashews',
    category: 'nuts',
    badge: 'Popular Pick',
    origin: 'Puttalam Cashew Belt, Sri Lanka',
    roastStyle: 'Artisan slow-roasted with mineral sea salt',
    rating: 5.0,
    reviewCount: 68,
    images: ['/products/nuts/cashews.jpg'],
    description: 'Sri Lanka’s finest coastal Grade W-210 jumbo cashew nuts, slow-roasted in small batches to an alluring golden shade with a naturally sweet, buttery finish.',
    extendedAbout: [
      'Directly sourced from the saline soil of the Puttalam coastal cashew belt.',
      'No chemical bleaching or artificial glazing—100% pure artisan roast.',
    ],
    ingredients: '100% Puttalam Jumbo Cashews, Mineral Sea Salt',
    storage: 'Airtight sealed jar in cool dry environment.',
    shelfLife: '8 Months',
    allergenNotice: 'Contains tree nuts (cashews).',
    variants: makeVariants('roasted-cashews', 850, 1950, 3750, 7200),
    pairsWithIds: ['prod-roasted-almonds', 'prod-curated-hamper'],
    isFeatured: true,
  },
  {
    id: 'prod-roasted-pistachios',
    slug: 'roasted-pistachios',
    name: 'Roasted Salted Pistachios',
    subtitle: 'Naturally Opened Roasted & Lightly Salted',
    category: 'nuts',
    badge: 'Popular Pick',
    origin: 'Sun-Drenched Groves',
    roastStyle: 'In-shell gently roasted with pink mineral salt',
    rating: 4.9,
    reviewCount: 39,
    images: ['/products/nuts/pistachios.jpg'],
    description: 'Gourmet whole in-shell pistachios, naturally smile-opened on the tree, slow-roasted and lightly salted to reveal vibrant emerald-green kernels rich in potassium and antioxidants.',
    extendedAbout: [
      'Naturally tree-ripened and sun-cured for effortless shelling.',
      'Satisfying savoury crunch ideal for mindful snacking.',
    ],
    ingredients: '100% Whole In-Shell Pistachios, Mineral Salt',
    storage: 'Store tightly sealed away from direct sunlight.',
    shelfLife: '9 Months',
    allergenNotice: 'Contains tree nuts (pistachios).',
    variants: makeVariants('roasted-pistachios', 780, 1800, 3450, 6600),
    pairsWithIds: ['prod-roasted-cashews'],
    isFeatured: true,
  },
  {
    id: 'prod-curated-hamper',
    slug: 'curated-hamper',
    name: 'Curated Celebration Hamper',
    subtitle: 'Luxury Gift Basket with Artisan Nuts, Dates & Fruits',
    category: 'gifts-hampers',
    badge: 'Popular Pick',
    origin: 'Ceylon Crunch Artisan Gifting',
    roastStyle: 'Curated gift packaging with silk ribbon',
    rating: 5.0,
    reviewCount: 62,
    images: ['/products/gifting/curated-hamper.jpg'],
    description: 'An opulent gift presentation in a handwoven wicker basket adorned with satin ribbon, featuring jars of roasted jumbo cashews, Medjool dates, dried fruits, and artisan nuts.',
    extendedAbout: [
      'Perfect for weddings, corporate milestones, festive gifting, and gratitude.',
      'Includes complimentary gift card with your handwritten personalized note.',
    ],
    ingredients: 'Assorted roasted nuts, premium Medjool dates, dried fruits',
    storage: 'Store at room temperature in cool area.',
    shelfLife: '6 Months',
    allergenNotice: 'Contains various tree nuts and sesame.',
    variants: [
      { id: 'curated-hamper-standard', weight: 'Standard Wicker Basket', price: 6500, stock: 15 },
      { id: 'curated-hamper-deluxe', weight: 'Deluxe Grand Basket', price: 9800, stock: 12 },
      { id: 'curated-hamper-royal', weight: 'Royal Executive Chest', price: 14500, stock: 8 },
    ],
    pairsWithIds: ['prod-nuts-box', 'prod-roasted-cashews'],
    isFeatured: true,
  },
  {
    id: 'prod-nuts-box',
    slug: 'nuts-box',
    name: 'Signature Wooden Nuts Box',
    subtitle: '4-Section Handcrafted Wooden Gift Box with Assorted Nuts',
    category: 'gifts-hampers',
    badge: 'Popular Pick',
    origin: 'Ceylon Crunch Bespoke Gifting',
    roastStyle: 'Hand-finished wooden gift box',
    rating: 5.0,
    reviewCount: 47,
    images: ['/products/gifting/nuts-box.jpg'],
    description: 'A solid wooden presentation box with 4 partitioned compartments showcasing golden cashews, roasted almonds, cracked pistachios, and tender dried fruits with brass hardware.',
    extendedAbout: [
      'Re-usable heirloom wooden keepsake box crafted by local wood artisans.',
      'Sealed freshness compartments preserving aromatic crunch.',
    ],
    ingredients: 'Puttalam Cashews, Roasted Almonds, In-shell Pistachios, Sun-dried Fruits',
    storage: 'Cool dry storage.',
    shelfLife: '6 Months',
    allergenNotice: 'Contains tree nuts.',
    variants: [
      { id: 'nuts-box-400g', weight: '400g Keepsake Box', price: 4800, stock: 20 },
      { id: 'nuts-box-800g', weight: '800g Family Feast Box', price: 8200, stock: 15 },
    ],
    pairsWithIds: ['prod-curated-hamper'],
    isFeatured: true,
  },

  // ==========================================
  // 1. DRIED FRUITS (16 Artisan Provisions)
  // ==========================================
  {
    id: 'prod-black-raisins',
    slug: 'black-raisins',
    name: 'Black Raisins',
    subtitle: 'Naturally Sweet & Seedless · Sun-Dried',
    category: 'dried-fruits',
    badge: 'Sun-Dried',
    origin: 'Selected Mediterranean Vineyards',
    roastStyle: 'Sun-dried raw whole vine fruit',
    rating: 4.9,
    reviewCount: 24,
    images: ['/products/dried-fruits/black-raisins.jpeg'],
    description: 'Naturally sun-dried plump black raisins with rich natural sweetness, succulent texture, and high iron and antioxidant content. Excellent for soaking, daily vitality, and wholesome baking.',
    extendedAbout: [
      'Carefully harvested from sun-drenched vineyards and gently sun-dried to lock in natural sugars and dense minerals.',
      '100% seedless with a luscious chew and clean finish without artificial additives.',
    ],
    ingredients: '100% Sun-Dried Seedless Black Raisins',
    storage: 'Store in an airtight container in a cool, dry pantry.',
    shelfLife: '9 Months',
    allergenNotice: 'Processed in a facility that handles tree nuts and seeds.',
    variants: makeVariants('black-raisins', 450, 950, 1800, 3450),
    pairsWithIds: ['prod-golden-raisins', 'prod-chia-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-dried-apricots',
    slug: 'dried-apricots',
    name: 'Dried Apricots',
    subtitle: 'Tender Sun-Dried Mediterranean Apricots',
    category: 'dried-fruits',
    badge: 'High Fibre',
    origin: 'Sun-Drenched Mediterranean Orchards',
    roastStyle: 'Naturally sun-cured whole pitted fruit',
    rating: 4.8,
    reviewCount: 31,
    images: ['/products/dried-fruits/dried-apricots.jpeg'],
    description: 'Plump, golden-orange dried apricots with a delicate honeyed aroma, chewy bite, and rich vitamin A profile. A nourishing sweet snack for all ages.',
    extendedAbout: [
      'Grown in mountain valleys where hot sunny days and cool nights produce unusually sweet, plump apricots.',
      'Carefully hand-pitted and sun-dried to preserve soft, moist fruit centers.',
    ],
    ingredients: '100% Whole Dried Apricots',
    storage: 'Keep refrigerated or in cool dry storage.',
    shelfLife: '8 Months',
    allergenNotice: 'Processed in a facility that handles tree nuts.',
    variants: makeVariants('dried-apricots', 650, 1450, 2750, 5200),
    pairsWithIds: ['prod-dried-figs', 'prod-pumpkin-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-dried-banana',
    slug: 'dried-banana',
    name: 'Dried Natural Bananas',
    subtitle: 'Chewy Sun-Cured Sweet Banana Slices',
    category: 'dried-fruits',
    badge: 'Potassium Rich',
    origin: 'Ceylon Tropical Plantations',
    roastStyle: 'Dehydrated raw sweet banana coins',
    rating: 4.7,
    reviewCount: 19,
    images: ['/products/dried-fruits/dried-banana.jpeg'],
    description: 'Naturally sweet dried banana slices prepared without added sugar or artificial preservatives. Excellent energy-boosting bite for workouts, trail walks, and breakfast bowls.',
    extendedAbout: [
      'Harvested at peak ripeness from certified Sri Lankan tropical growers.',
      'Retains concentrated potassium, dietary fibre, and natural fruit sugars.',
    ],
    ingredients: '100% Ripe Dehydrated Bananas',
    storage: 'Store in an airtight container in a cool pantry.',
    shelfLife: '6 Months',
    allergenNotice: 'All-natural fruit. Packaged in a facility handling tree nuts.',
    variants: makeVariants('dried-banana', 420, 890, 1700, 3250),
    pairsWithIds: ['prod-chia-seeds', 'prod-flax-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-dried-cherries',
    slug: 'dried-cherries',
    name: 'Dried Cherries',
    subtitle: 'Tart & Sweet Ruby Red Pitted Cherries',
    category: 'dried-fruits',
    badge: 'Antioxidant Rich',
    origin: 'Montmorency Valley Orchards',
    roastStyle: 'Sun-cured and infused whole berries',
    rating: 4.9,
    reviewCount: 28,
    images: ['/products/dried-fruits/dried-cherries.jpeg'],
    description: 'Vibrant, tangy-sweet dried ruby cherries bursting with natural flavour. Perfect for breakfast cereals, artisan sourdough baking, salads, and charcuterie boards.',
    extendedAbout: [
      'Pitted carefully while fresh and gently dried to retain their intense crimson tone and juicy bite.',
      'Naturally abundant in anthocyanins and restorative plant antioxidants.',
    ],
    ingredients: 'Dried Pitted Red Cherries, Natural Fruit Juice',
    storage: 'Store in a cool dry space.',
    shelfLife: '8 Months',
    allergenNotice: 'May contain occasional pit fragments.',
    variants: makeVariants('dried-cherries', 850, 1890, 3600, 6900),
    pairsWithIds: ['prod-dried-strawberries', 'prod-pumpkin-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-dried-cranberries',
    slug: 'dried-cranberries',
    name: 'Dried Cranberries',
    subtitle: 'Gently Infused Crisp Whole Berries',
    category: 'dried-fruits',
    badge: 'Immunity Boost',
    origin: 'Highland Pure Bogs',
    roastStyle: 'Air-dried whole plump cranberries',
    rating: 4.8,
    reviewCount: 36,
    images: ['/products/dried-fruits/dried-cranberries.jpeg'],
    description: 'Vibrant crimson dried cranberries with the classic sweet-tart balance. Excellent in oatmeals, trail mixes, festive salads, and holiday baking.',
    extendedAbout: [
      'Picked from pristine cool climate bogs and gently infused to temper natural tartness.',
      'Celebrated for urinary tract and gut microbiome wellness.',
    ],
    ingredients: 'Dried Whole Cranberries, Natural Apple Juice Concentrate',
    storage: 'Store in cool pantry conditions.',
    shelfLife: '9 Months',
    allergenNotice: 'Packed in a facility handling tree nuts and seeds.',
    variants: makeVariants('dried-cranberries', 590, 1290, 2450, 4650),
    pairsWithIds: ['prod-sunflower-seeds', 'prod-pumpkin-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-dried-figs',
    slug: 'dried-figs',
    name: 'Dried Figs',
    subtitle: 'Large Golden Garland Sun-Dried Figs',
    category: 'dried-fruits',
    badge: 'Calcium & Iron',
    origin: 'Aegean Basin Terraces',
    roastStyle: 'Naturally sun-dried whole figs',
    rating: 5.0,
    reviewCount: 42,
    images: ['/products/dried-fruits/dried-figs.jpeg'],
    description: 'Soft, chewy dried figs filled with natural crunchy seeds and luscious honey sweetness. Renowned for digestive vitality and exceptional calcium density.',
    extendedAbout: [
      'Sun-dried on traditional wooden racks under Mediterranean sunshine.',
      'Eaten whole or soaked overnight in warm water for traditional morning vitality.',
    ],
    ingredients: '100% Whole Sun-Dried Figs (Anjeer)',
    storage: 'Keep sealed in cool temperatures.',
    shelfLife: '8 Months',
    allergenNotice: 'Processed in a facility handling tree nuts.',
    variants: makeVariants('dried-figs', 890, 1950, 3750, 7200),
    pairsWithIds: ['prod-dried-apricots', 'prod-black-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-dried-kiwi',
    slug: 'dried-kiwi',
    name: 'Dried Kiwi Slices',
    subtitle: 'Zesty Emerald Green Fruit Coins',
    category: 'dried-fruits',
    badge: 'Vitamin C Boost',
    origin: 'Pristine Mountain Valleys',
    roastStyle: 'Low-heat dehydrated kiwi wheels',
    rating: 4.7,
    reviewCount: 15,
    images: ['/products/dried-fruits/dried-kiwi.jpeg'],
    description: 'Bright and pleasantly tart dried kiwi rings with tiny crunchy seeds. Delicious gourmet fruit treat with remarkable vitamin C retention and striking presentation.',
    extendedAbout: [
      'Sliced evenly from fresh, fully ripened kiwifruit and low-temperature dried to retain green chlorophyll and zingy flavor.',
    ],
    ingredients: '100% Sliced Dehydrated Kiwi',
    storage: 'Store away from direct moisture.',
    shelfLife: '7 Months',
    allergenNotice: 'May contain traces of tree nuts.',
    variants: makeVariants('dried-kiwi', 550, 1190, 2250, 4250),
    pairsWithIds: ['prod-dried-pineapple', 'prod-chia-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-dried-mango',
    slug: 'dried-mango',
    name: 'Dried Mango',
    subtitle: 'Sun-Ripened Golden Sweet Dried Mango Spears',
    category: 'dried-fruits',
    badge: '100% Natural',
    origin: 'Ceylon Coastal & Dry Zone Groves',
    roastStyle: 'Solar-dehydrated mango spears',
    rating: 4.9,
    reviewCount: 47,
    images: ['/products/dried-fruits/dried-mango.jpeg'],
    description: 'Thick cut, vibrant sunshine-yellow dried mango slices packed with intense natural tropical sweetness and chewiness. Zero added sugar or colorings.',
    extendedAbout: [
      'Sourced directly from local Sri Lankan orchards during peak harvest season.',
      'Naturally full of beta-carotene, vitamin C, and wholesome fiber.',
    ],
    ingredients: '100% Ripe Mango Strips',
    storage: 'Store in an airtight jar in a cool place.',
    shelfLife: '8 Months',
    allergenNotice: 'All-natural fruit.',
    variants: makeVariants('dried-mango', 620, 1350, 2550, 4800),
    pairsWithIds: ['prod-dried-pineapple', 'prod-pumpkin-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-dried-papaya',
    slug: 'dried-papaya',
    name: 'Dried Golden Papaya Spears',
    subtitle: 'Tender Red Lady Papaya Spears',
    category: 'dried-fruits',
    badge: 'Digestive Enzymes',
    origin: 'Tropical Agro Orchards, Sri Lanka',
    roastStyle: 'Gently dehydrated papaya spears',
    rating: 4.6,
    reviewCount: 18,
    images: ['/products/dried-fruits/dried-papaya.jpeg'],
    description: 'Subtly sweet dried papaya spears rich in natural papain enzymes, beta carotene, and dietary fibre. A light, easy-to-digest tropical provision.',
    extendedAbout: [
      'Dehydrated under hygienic low-temperature conditions to preserve wholesome fruit integrity.',
    ],
    ingredients: '100% Ripe Papaya',
    storage: 'Store in a dry cool place.',
    shelfLife: '7 Months',
    allergenNotice: 'Packaged in a nut-handling environment.',
    variants: makeVariants('dried-papaya', 480, 1050, 1980, 3750),
    pairsWithIds: ['prod-dried-banana', 'prod-chia-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-dried-peach',
    slug: 'dried-peach',
    name: 'Dried Peach Halves',
    subtitle: 'Velvety Sun-Dried Stone Fruit Halves',
    category: 'dried-fruits',
    badge: 'Sweet & Tangy',
    origin: 'Highland Fruit Foothills',
    roastStyle: 'Sun-dried pitted peach halves',
    rating: 4.8,
    reviewCount: 22,
    images: ['/products/dried-fruits/dried-peach.jpeg'],
    description: 'Large, luscious dried peach halves with a deep amber hue and aromatic stone-fruit fragrance. Full of natural sweetness, provitamin A, and potassium.',
    extendedAbout: [
      'Whole peaches hand-halved and sun-cured naturally on orchard trays.',
    ],
    ingredients: '100% Sun-Dried Pitted Peaches',
    storage: 'Keep cool and dry.',
    shelfLife: '8 Months',
    allergenNotice: 'Processed in a facility handling tree nuts.',
    variants: makeVariants('dried-peach', 690, 1490, 2850, 5400),
    pairsWithIds: ['prod-dried-apricots', 'prod-pumpkin-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-dried-pineapple',
    slug: 'dried-pineapple',
    name: 'Dried Ceylon Pineapple Rings',
    subtitle: 'Mauritius Gold Pineapple Wheels',
    category: 'dried-fruits',
    badge: 'Enzyme Rich',
    origin: 'Gampaha Valley, Sri Lanka',
    roastStyle: 'Solar-cured pineapple wheels',
    rating: 4.9,
    reviewCount: 39,
    images: ['/products/dried-fruits/dried-pineapple.jpeg'],
    description: 'Dehydrated slices of famous Sri Lankan Mauritius pineapples. Tangy, concentrated sweetness with natural bromelain enzyme benefits and satisfying chewy rings.',
    extendedAbout: [
      'Grown in the fertile red soils of western Sri Lanka and sliced fresh within hours of harvest.',
    ],
    ingredients: '100% Natural Dried Pineapple',
    storage: 'Airtight container in pantry.',
    shelfLife: '6 Months',
    allergenNotice: 'All-natural fruit.',
    variants: makeVariants('dried-pineapple', 580, 1250, 2350, 4450),
    pairsWithIds: ['prod-dried-mango', 'prod-hemp-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-dried-plums',
    slug: 'dried-plums',
    name: 'Dried Plums',
    subtitle: 'Sweet & Sour Sun-Cured Heritage Plums',
    category: 'dried-fruits',
    badge: 'Traditional Taste',
    origin: 'Pristine Himalayan Foothills',
    roastStyle: 'Naturally sun-cured whole plums',
    rating: 4.7,
    reviewCount: 21,
    images: ['/products/dried-fruits/dried-plums.jpeg'],
    description: 'Plump, juicy dried plums renowned across South Asian culinary traditions for refreshing sweet-sour chutneys, stews, biryanis, or direct wholesome snacking.',
    extendedAbout: [
      'Hand-sorted for size, moisture, and classic tangy-sweet richness.',
    ],
    ingredients: 'Sun-Dried Plums (Aaloobukhaara)',
    storage: 'Cool dry storage.',
    shelfLife: '9 Months',
    allergenNotice: 'Contains natural pits. Handle with care.',
    variants: makeVariants('dried-plums', 520, 1150, 2180, 4100),
    pairsWithIds: ['prod-pitted-prunes', 'prod-black-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-dried-strawberries',
    slug: 'dried-strawberries',
    name: 'Whole Dried Strawberries',
    subtitle: 'Intensely Sweet Nuwara Eliya Mountain Strawberries',
    category: 'dried-fruits',
    badge: 'Artisan Harvest',
    origin: 'Nuwara Eliya Highlands, Sri Lanka',
    roastStyle: 'Dehydrated whole alpine berries',
    rating: 5.0,
    reviewCount: 45,
    images: ['/products/dried-fruits/dried-strawberries.jpeg'],
    description: 'Exquisite whole dried strawberries with concentrated berry perfume, gentle tartness, and luxurious ruby color. Perfect for breakfast bowls, granola, and gifting.',
    extendedAbout: [
      'Grown in the misty, cool mountains of Nuwara Eliya and gently dried to preserve their natural heart shape and aroma.',
    ],
    ingredients: 'Whole Dehydrated Strawberries',
    storage: 'Keep tightly sealed in a cool pantry.',
    shelfLife: '6 Months',
    allergenNotice: 'All-natural fruit.',
    variants: makeVariants('dried-strawberries', 950, 2100, 3980, 7600),
    pairsWithIds: ['prod-dried-cherries', 'prod-chia-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-gojiberries',
    slug: 'gojiberries',
    name: 'Himalayan Goji Berries',
    subtitle: 'Ancient Superfood Wolfberries · Sun-Dried',
    category: 'dried-fruits',
    badge: 'Superfood',
    origin: 'Tibetan Plateau Valleys',
    roastStyle: 'Sun-dried raw whole wolfberries',
    rating: 4.9,
    reviewCount: 33,
    images: ['/products/dried-fruits/gojiberries.jpeg'],
    description: 'Authentic nutrient-dense dried wolfberries with deep crimson color, gentle herbaceous sweetness, and extraordinary zeaxanthin and antioxidant levels.',
    extendedAbout: [
      'Prized for millennia in traditional herbalism for supporting eye health, stamina, and cellular longevity.',
    ],
    ingredients: '100% Raw Dried Goji Berries',
    storage: 'Cool, dark, dry conditions.',
    shelfLife: '10 Months',
    allergenNotice: 'Packaged in a facility handling tree nuts.',
    variants: makeVariants('gojiberries', 790, 1750, 3350, 6400),
    pairsWithIds: ['prod-chia-seeds', 'prod-moringa-powder'],
    isFeatured: false,
  },
  {
    id: 'prod-golden-raisins',
    slug: 'golden-raisins',
    name: 'Golden Raisins',
    subtitle: 'Honey-Sweet Seedless Golden Sultanas',
    category: 'dried-fruits',
    badge: 'Clean & Tender',
    origin: 'Valley Vineyards',
    roastStyle: 'Sun-cured seedless white grapes',
    rating: 4.8,
    reviewCount: 29,
    images: ['/products/dried-fruits/golden-raisins.jpeg'],
    description: 'Radiant golden raisins with soft, melt-in-the-mouth texture and honey-like sweetness. Essential for Sri Lankan biryanis, watalappam, yellow rice, and morning oats.',
    extendedAbout: [
      'Carefully washed, stemmed, and sorted for consistent golden colour and plumpness.',
    ],
    ingredients: '100% Seedless Golden Raisins',
    storage: 'Airtight storage.',
    shelfLife: '9 Months',
    allergenNotice: 'Packaged in a facility handling tree nuts.',
    variants: makeVariants('golden-raisins', 440, 920, 1750, 3300),
    pairsWithIds: ['prod-black-raisins', 'prod-apricot-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-pitted-prunes',
    slug: 'pitted-prunes',
    name: 'Tender Pitted Prunes',
    subtitle: 'Moist & Plump French D\'Agen Dried Plums',
    category: 'dried-fruits',
    badge: 'Digestive Health',
    origin: 'Pristine Orchard Valleys',
    roastStyle: 'Steam-tenderized pitted dried plums',
    rating: 4.9,
    reviewCount: 38,
    images: ['/products/dried-fruits/pitted-prunes.jpeg'],
    description: 'Naturally sweet, tender, stone-free pitted prunes famous for promoting gut health and gentle digestion. Rich in sorbitol, potassium, and bone-strengthening vitamin K.',
    extendedAbout: [
      'Pitted without tearing the fruit meat, leaving a plump, succulent prune ready to eat.',
    ],
    ingredients: '100% Pitted Dried Prunes',
    storage: 'Refrigerate after opening for peak freshness.',
    shelfLife: '9 Months',
    allergenNotice: 'May contain occasional pit fragments.',
    variants: makeVariants('pitted-prunes', 620, 1350, 2550, 4850),
    pairsWithIds: ['prod-dried-figs', 'prod-flax-seeds'],
    isFeatured: true,
  },

  // ==========================================
  // 2. SEEDS & SUPERFOOD GRAINS (16 Provisions)
  // ==========================================
  {
    id: 'prod-apricot-seeds',
    slug: 'apricot-seeds',
    name: 'Sweet Apricot Kernels',
    subtitle: 'Sun-Dried Natural Sweet Kernels',
    category: 'seeds',
    badge: 'Nutrient Dense',
    origin: 'Highland Mountain Orchards',
    roastStyle: 'Raw sun-dried sweet kernels',
    rating: 4.8,
    reviewCount: 20,
    images: ['/products/seeds/apricot-seeds.jpeg'],
    description: 'Crisp and almond-like sweet apricot kernels, rich in plant protein, dietary fiber, and healthy monounsaturated fatty acids. Delicious direct snack.',
    extendedAbout: [
      'Selected strictly from sweet apricot varieties with zero bitterness.',
    ],
    ingredients: '100% Sweet Apricot Kernels',
    storage: 'Airtight cool pantry.',
    shelfLife: '8 Months',
    allergenNotice: 'Contains stone-fruit kernels.',
    variants: makeVariants('apricot-seeds', 490, 1080, 2050, 3900),
    pairsWithIds: ['prod-dried-apricots', 'prod-golden-raisins'],
    isFeatured: false,
  },
  {
    id: 'prod-black-seeds',
    slug: 'black-seeds',
    name: 'Black Seeds',
    subtitle: 'Blessed Seed · High Thymoquinone & Purity Tested',
    category: 'seeds',
    badge: 'Immunity Vitality',
    origin: 'Traditional Agro Holdings',
    roastStyle: 'Cleaned raw whole seeds',
    rating: 5.0,
    reviewCount: 52,
    images: ['/products/seeds/black-seeds.jpeg'],
    description: 'Revered for centuries across Ayurvedic and prophetic medicine. Aromatic, pitch-black seeds with intense herbal pungency and scientifically verified thymoquinone potency.',
    extendedAbout: [
      'Carefully machine-cleaned and triple-sieved to remove dust and debris.',
      'Enjoy whole with honey, brewed as herbal tea, or sprinkled over artisan breads.',
    ],
    ingredients: '100% Pure Nigella Sativa Seeds (Kalonji)',
    storage: 'Cool, dark dry container.',
    shelfLife: '12 Months',
    allergenNotice: 'Pure whole spice seed.',
    variants: makeVariants('black-seeds', 380, 790, 1480, 2800),
    pairsWithIds: ['prod-chia-seeds', 'prod-moringa-powder'],
    isFeatured: true,
  },
  {
    id: 'prod-chia-seeds',
    slug: 'chia-seeds',
    name: 'Raw Organic Chia Seeds',
    subtitle: 'Triple-Cleaned Black Salvia Hispanica Seeds',
    category: 'seeds',
    badge: 'Omega-3 & Fibre',
    origin: 'South American Volcanic Soils',
    roastStyle: 'Raw unprocessed whole seeds',
    rating: 4.9,
    reviewCount: 64,
    images: ['/products/seeds/chia-seeds.jpeg'],
    description: 'Super-clean black chia seeds that swell into a rich gel. Provides immense plant omega-3s, soluble fibre, and lasting hydration for active lifestyles.',
    extendedAbout: [
      'Certified 99.9% purity seed grade with zero grit or sediment.',
      'Mix into water, smoothies, overnight puddings, or juices for sustained endurance.',
    ],
    ingredients: '100% Whole Chia Seeds',
    storage: 'Sealed in a dry, cool jar.',
    shelfLife: '12 Months',
    allergenNotice: 'Gluten-free seed.',
    variants: makeVariants('chia-seeds', 420, 890, 1680, 3150),
    pairsWithIds: ['prod-flax-seeds', 'prod-dried-mango'],
    isFeatured: true,
  },
  {
    id: 'prod-flax-seeds',
    slug: 'flax-seeds',
    name: 'Golden Flax Seeds',
    subtitle: 'Cold-Grown Lignan & Omega-3 Powerhouse',
    category: 'seeds',
    badge: 'Heart Healthy',
    origin: 'Prairie Harvest Farms',
    roastStyle: 'Cleaned raw golden seeds',
    rating: 4.8,
    reviewCount: 34,
    images: ['/products/seeds/flax-seeds.jpeg'],
    description: 'Golden flax seeds with a clean nutty aroma. Exceptionally high in ALA omega-3 and lignans. Ideal for smoothies, fresh milling, rotis, and baking.',
    extendedAbout: [
      'Golden varieties feature a milder, more delicate taste than brown flaxseeds.',
    ],
    ingredients: '100% Whole Golden Flax Seeds',
    storage: 'Store in a cool pantry or fridge.',
    shelfLife: '10 Months',
    allergenNotice: 'Gluten-free.',
    variants: makeVariants('flax-seeds', 320, 690, 1280, 2390),
    pairsWithIds: ['prod-chia-seeds', 'prod-psyllium-husk'],
    isFeatured: false,
  },
  {
    id: 'prod-hemp-seeds',
    slug: 'hemp-seeds',
    name: 'Shelled Hemp Hearts',
    subtitle: 'Raw Soft Nutty Hearts · Complete Plant Protein',
    category: 'seeds',
    badge: 'Complete Protein',
    origin: 'Canadian Organic Valleys',
    roastStyle: 'Mechanically hulled raw hemp hearts',
    rating: 5.0,
    reviewCount: 41,
    images: ['/products/seeds/hemp-seeds.jpeg'],
    description: 'Tender, creamy shelled hemp hearts containing all 9 essential amino acids with an optimal 3:1 ratio of omega-6 to omega-3 fatty acids. Soft enough to eat by the spoonful.',
    extendedAbout: [
      'Gently mechanically hulled without heat or chemical treatment to preserve live enzymes.',
    ],
    ingredients: '100% Raw Shelled Hemp Hearts',
    storage: 'Keep refrigerated after opening.',
    shelfLife: '8 Months',
    allergenNotice: 'Pure hulled seeds.',
    variants: makeVariants('hemp-seeds', 850, 1950, 3700, 7100),
    pairsWithIds: ['prod-pumpkin-seeds', 'prod-chia-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-melon-seeds',
    slug: 'melon-seeds',
    name: 'Musk Melon Seeds',
    subtitle: 'White Hulled Cantaloupe Kernels',
    category: 'seeds',
    badge: 'Cooling & Delicate',
    origin: 'Sun-Warmed Agricultural Plains',
    roastStyle: 'Naturally hulled melon kernels',
    rating: 4.7,
    reviewCount: 16,
    images: ['/products/seeds/melon-seeds.jpeg'],
    description: 'Sweet, creamy hulled musk melon seeds used in traditional royal confectionery, creamy curries, dessert gravies, and cooling summer drinks.',
    extendedAbout: [
      'Carefully washed, hulled, and sun-dried for a pure ivory white kernel.',
    ],
    ingredients: '100% Hulled Musk Melon Seeds (Magaz)',
    storage: 'Airtight jar in a cool cupboard.',
    shelfLife: '9 Months',
    allergenNotice: 'Hulled seed kernel.',
    variants: makeVariants('melon-seeds', 450, 980, 1850, 3500),
    pairsWithIds: ['prod-watermelon-seeds', 'prod-white-sesame'],
    isFeatured: false,
  },
  {
    id: 'prod-moringa-powder',
    slug: 'moringa-powder',
    name: 'Pure Ceylon Moringa Leaf Powder',
    subtitle: 'Shade-Dried Miracle Tree Supergreen',
    category: 'seeds',
    badge: 'Ceylon Green Miracle',
    origin: 'Dry Zone Groves, Sri Lanka',
    roastStyle: 'Low-temperature dehydrated and micro-milled',
    rating: 4.9,
    reviewCount: 48,
    images: ['/products/seeds/moringa-powder.jpeg'],
    description: 'Micro-milled vibrant green powder made from 100% organically grown Sri Lankan drumstick (murunga) leaves. Rich in bioavailable iron, calcium, and 46 antioxidants.',
    extendedAbout: [
      'Shade-dried immediately upon harvest to prevent heat breakdown of vitamins.',
      'Stir half a teaspoon into warm water, morning green juices, or dhal curries.',
    ],
    ingredients: '100% Pure Moringa Oleifera Leaf Powder',
    storage: 'Keep in an airtight tin away from direct sunlight.',
    shelfLife: '12 Months',
    allergenNotice: 'Pure single-origin leaf powder.',
    variants: makeVariants('moringa-powder', 490, 1100, 2050, 3900),
    pairsWithIds: ['prod-black-seeds', 'prod-chia-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-psyllium-husk',
    slug: 'psyllium-husk',
    name: 'Whole Psyllium Husk',
    subtitle: 'Pure Dietary Soluble Fiber Flakes',
    category: 'seeds',
    badge: 'Digestive Wellness',
    origin: 'Selected Agro Fields',
    roastStyle: 'Milled seed husk flakes',
    rating: 4.8,
    reviewCount: 37,
    images: ['/products/seeds/psyllium-husk.jpeg'],
    description: 'Gentle, soluble dietary fibre flakes that support smooth digestion, regular bowel movements, and gut motility when mixed with warm water, juice, or curd.',
    extendedAbout: [
      '99% grade white husk with high swelling capacity and zero grit.',
    ],
    ingredients: '100% Pure Psyllium Husk (Plantago ovata)',
    storage: 'Store in a dry pantry away from moisture.',
    shelfLife: '14 Months',
    allergenNotice: 'Drink with adequate water.',
    variants: makeVariants('psyllium-husk', 550, 1200, 2250, 4200),
    pairsWithIds: ['prod-flax-seeds', 'prod-chia-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-pumpkin-seeds',
    slug: 'pumpkin-seeds',
    name: 'Pumpkin Seeds',
    subtitle: 'Raw Organic Whole Green Pumpkin Seeds (Pepitas)',
    category: 'seeds',
    badge: 'Zinc & Magnesium',
    origin: 'Certified Organic Plantations',
    roastStyle: 'Raw hulled dark green pepitas',
    rating: 5.0,
    reviewCount: 58,
    images: ['/products/seeds/pumpkin-seeds.jpeg'],
    description: 'Crisp, whole dark-green pumpkin seed kernels without hulls. Abundant in dietary zinc, magnesium, and restorative antioxidants for restorative sleep and vitality.',
    extendedAbout: [
      'Naturally hull-less variety selected for its high oil density and sweet nutty flavor.',
    ],
    ingredients: '100% Hulled Pumpkin Seeds (Pepitas)',
    storage: 'Airtight dry glass container.',
    shelfLife: '9 Months',
    allergenNotice: 'Allergen-free natural seed.',
    variants: makeVariants('pumpkin-seeds', 540, 1190, 2250, 4250),
    pairsWithIds: ['prod-sunflower-seeds', 'prod-hemp-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-quinoa-seeds',
    slug: 'quinoa-seeds',
    name: 'Royal Organic Quinoa Seeds',
    subtitle: 'Saponin-Free Pre-Washed Andean Grains',
    category: 'seeds',
    badge: 'Gluten-Free Grain',
    origin: 'Altiplano Plateaus',
    roastStyle: 'De-saponified raw whole quinoa grain',
    rating: 4.8,
    reviewCount: 26,
    images: ['/products/seeds/quinoa-seeds.jpeg'],
    description: 'Wholesome complete-protein ancient seed grain. Pre-washed to eliminate bitterness and cooks into a light, fluffy, nutty rice alternative in 15 minutes.',
    extendedAbout: [
      'Contains all nine essential amino acids with low glycemic impact.',
    ],
    ingredients: '100% Organic Quinoa Seeds',
    storage: 'Cool dry pantry storage.',
    shelfLife: '12 Months',
    allergenNotice: 'Gluten-free.',
    variants: makeVariants('quinoa-seeds', 450, 980, 1850, 3500),
    pairsWithIds: ['prod-white-quinoa', 'prod-sunflower-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-rosemary',
    slug: 'rosemary',
    name: 'Aromatic Whole Dried Rosemary',
    subtitle: 'Mountain-Grown Needle Leaves',
    category: 'seeds',
    badge: 'Herb & Culinary',
    origin: 'Sun-Drenched Mediterranean Terraces',
    roastStyle: 'Naturally air-dried whole needle leaves',
    rating: 4.7,
    reviewCount: 17,
    images: ['/products/seeds/rosemary.jpeg'],
    description: 'Pungent, piney dried rosemary needle leaves rich in rosmarinic acid and natural botanical oils. Ideal for herbal infusions, sourdough baking, roast potatoes, and marinades.',
    extendedAbout: [
      'Hand-harvested prior to flowering for maximum essential oil density.',
    ],
    ingredients: '100% Dried Whole Rosemary Leaves',
    storage: 'Airtight spice jar away from light.',
    shelfLife: '12 Months',
    allergenNotice: 'Pure dried herb.',
    variants: makeVariants('rosemary', 390, 850, 1600, 3000),
    pairsWithIds: ['prod-black-seeds', 'prod-sesame-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-sesame-seeds',
    slug: 'sesame-seeds',
    name: 'Black Sesame Seeds',
    subtitle: 'Unpolished Natural Black Sesame',
    category: 'seeds',
    badge: 'Calcium Rich',
    origin: 'Dry Zone Organic Allotments, Sri Lanka',
    roastStyle: 'Triple-sieved raw black sesame',
    rating: 4.8,
    reviewCount: 29,
    images: ['/products/seeds/sesame-seeds.jpeg'],
    description: 'Naturally unpolished black sesame seeds with an earthy aroma and deep mineral richness. High in plant calcium, iron, and lignans for hair and bone strength.',
    extendedAbout: [
      'Grown traditionally in the dry agricultural zones of northern and eastern Sri Lanka.',
    ],
    ingredients: '100% Natural Black Sesame Seeds',
    storage: 'Sealed cool pantry.',
    shelfLife: '10 Months',
    allergenNotice: 'Contains sesame.',
    variants: makeVariants('sesame-seeds', 360, 790, 1480, 2800),
    pairsWithIds: ['prod-white-sesame', 'prod-black-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-sunflower-seeds',
    slug: 'sunflower-seeds',
    name: 'Shelled Raw Sunflower Seeds',
    subtitle: 'Tender Kernel Seeds · High Vitamin E',
    category: 'seeds',
    badge: 'Vitamin E Rich',
    origin: 'Rolling Sunflower Basins',
    roastStyle: 'Mechanically hulled raw kernel seeds',
    rating: 4.9,
    reviewCount: 43,
    images: ['/products/seeds/sunflower-seeds.jpeg'],
    description: 'Plump, grey-striped sunflower seed hearts with a pleasant buttery snap. Loaded with cellular protective vitamin E, selenium, and copper for heart health.',
    extendedAbout: [
      'Triple cleaned and screened for intact, fresh kernels without bitter shells.',
    ],
    ingredients: '100% Shelled Raw Sunflower Kernels',
    storage: 'Keep dry and cool.',
    shelfLife: '9 Months',
    allergenNotice: 'Packaged in a nut-handling environment.',
    variants: makeVariants('sunflower-seeds', 380, 820, 1550, 2950),
    pairsWithIds: ['prod-pumpkin-seeds', 'prod-flax-seeds'],
    isFeatured: true,
  },
  {
    id: 'prod-watermelon-seeds',
    slug: 'watermelon-seeds',
    name: 'Hulled Watermelon Kernels',
    subtitle: 'Crisp White Nutrient-Dense Seed Kernels',
    category: 'seeds',
    badge: 'Protein Dense',
    origin: 'Fertile River Basins',
    roastStyle: 'Hulled raw white watermelon seeds',
    rating: 4.7,
    reviewCount: 18,
    images: ['/products/seeds/watermelon-seeds.jpeg'],
    description: 'Carefully hulled watermelon seed kernels, packed with plant protein, B vitamins, and healthy unsaturated fats. Great snack or culinary thickening agent.',
    extendedAbout: [
      'Light, crunchy kernels with a delicate buttery flavor.',
    ],
    ingredients: '100% Hulled Watermelon Kernels',
    storage: 'Airtight storage.',
    shelfLife: '9 Months',
    allergenNotice: 'Pure seed kernel.',
    variants: makeVariants('watermelon-seeds', 420, 920, 1750, 3300),
    pairsWithIds: ['prod-melon-seeds', 'prod-sunflower-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-white-quinoa',
    slug: 'white-quinoa',
    name: 'Pearl White Organic Quinoa',
    subtitle: 'Delicate Fluffy Ancient Seed Grain',
    category: 'seeds',
    badge: 'Ancient Grain',
    origin: 'High Andean Terraces',
    roastStyle: 'Triple-washed raw pearl quinoa',
    rating: 4.8,
    reviewCount: 25,
    images: ['/products/seeds/white-quinoa.jpeg'],
    description: 'Mild, delicate pearl-white quinoa seeds with gentle fluffiness and subtle nutty taste. Cooks in 15 minutes as a nutritious gluten-free staple.',
    extendedAbout: [
      'The classic white variety is the fluffiest and quickest cooking of all quinoa strains.',
    ],
    ingredients: '100% Pearl White Quinoa Seeds',
    storage: 'Airtight container in dry place.',
    shelfLife: '12 Months',
    allergenNotice: 'Gluten-free seed.',
    variants: makeVariants('white-quinoa', 460, 990, 1880, 3550),
    pairsWithIds: ['prod-quinoa-seeds', 'prod-chia-seeds'],
    isFeatured: false,
  },
  {
    id: 'prod-white-sesame',
    slug: 'white-sesame',
    name: 'Natural Hulled White Sesame Seeds',
    subtitle: 'Aromatic Golden-Ivory Sweet Seeds',
    category: 'seeds',
    badge: 'Traditional Garnish',
    origin: 'Dry Zone Agro Orchards, Sri Lanka',
    roastStyle: 'Gently hulled and cleaned white seeds',
    rating: 4.9,
    reviewCount: 35,
    images: ['/products/seeds/white-sesame.jpeg'],
    description: 'Clean, aromatic white sesame seeds with pleasant sweetness when toasted. Ideal for traditional Sri Lankan sweetmeats, tahini, stir-fries, and bakery garnishing.',
    extendedAbout: [
      'Hulled gently using clean water washing without chemical bleach.',
    ],
    ingredients: '100% Natural White Sesame Seeds',
    storage: 'Dry sealed pantry.',
    shelfLife: '10 Months',
    allergenNotice: 'Contains sesame.',
    variants: makeVariants('white-sesame', 360, 780, 1460, 2750),
    pairsWithIds: ['prod-sesame-seeds', 'prod-black-seeds'],
    isFeatured: true,
  },
];

export const INITIAL_REVIEWS: Record<string, Review[]> = {};

// Helper: Calculate lowest in-stock variant price ("From Rs. X") and any applicable discount
export function getLowestPrice(product: Product): {
  price: number;
  inStock: boolean;
  originalPrice?: number;
  discountPercent?: number;
  weight?: string;
} {
  const inStockVariants = product.variants.filter((v) => v.stock > 0);
  const pool = inStockVariants.length > 0 ? inStockVariants : product.variants;
  if (!pool || pool.length === 0) {
    return { price: 0, inStock: false };
  }

  let lowestVariant = pool[0];
  for (let i = 1; i < pool.length; i++) {
    if (pool[i].price < lowestVariant.price) {
      lowestVariant = pool[i];
    }
  }

  const price = lowestVariant.price;
  const originalPrice = lowestVariant.originalPrice;
  const discountPercent =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : undefined;

  return {
    price,
    inStock: inStockVariants.length > 0,
    originalPrice: originalPrice && originalPrice > price ? originalPrice : undefined,
    discountPercent,
    weight: lowestVariant.weight,
  };
}

// Format Sri Lankan Rupee
export function formatRs(amount: number): string {
  return 'Rs. ' + amount.toLocaleString('en-US');
}

export function resolveAdminBadgeColor(badge?: string, badgeColor?: string): string {
  if (badgeColor) return badgeColor;
  if (badge === 'Harvest Fresh') return 'Green (Bestseller)';
  if (badge === 'Best Seller') return 'Gold (Limited)';
  if (badge === 'Signature') return 'Amber (Seasonal)';
  if (badge === 'Low Stock') return 'Red (Hot Deal)';
  return 'Cream (Classic)';
}

/**
 * Resolve Tailwind CSS classes for product badge pills based on explicit admin badgeColor or badge text fallback.
 */
export function getProductBadgeColorClass(
  badge?: string,
  badgeColor?: string,
  inStock = true
): string {
  if (!inStock) return 'bg-[#e4e2e1] text-[#424843]';
  const normalizedColor = (badgeColor || '').toLowerCase();
  if (normalizedColor.includes('cream')) {
    return 'bg-[#FBF7F0] text-[#1F3D2B] border border-[#EADFD0]';
  }
  if (normalizedColor.includes('green')) {
    return 'bg-[#c8ebd1] text-[#022111] border border-[#a3d9b3]';
  }
  if (normalizedColor.includes('gold')) {
    return 'bg-[#ffdeaa] text-[#271900] border border-[#f0c782]';
  }
  if (normalizedColor.includes('amber')) {
    return 'bg-[#ffdcc5] text-[#301400] border border-[#f3be9c]';
  }
  if (normalizedColor.includes('red')) {
    return 'bg-[#ffdad6] text-[#93000a] border border-[#f5b7b1]';
  }

  if (badge === 'Best Seller') return 'bg-[#ffdeaa] text-[#271900]';
  if (badge === 'Harvest Fresh') return 'bg-[#c8ebd1] text-[#022111]';
  if (badge === 'Signature') return 'bg-[#ffdcc5] text-[#301400]';
  if (badge === 'Low Stock') return 'bg-[#ffdad6] text-[#93000a]';
  return 'bg-[#FBF7F0] text-[#1F3D2B] border border-[#EADFD0]';
}
