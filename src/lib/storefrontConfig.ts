export interface HeroConfig {
  eyebrow: string;
  headline: string;
  headlineItalic: string;
  subtext: string;
  primaryCta: string;
  primaryCtaLink: string;
  secondaryCta: string;
  secondaryCtaLink: string;
  bgImage: string;
}

export interface HomepageSectionItem {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface HomepageConfig {
  announcementText: string;
  sections: HomepageSectionItem[];
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface FooterConfig {
  tagline: string;
  subTagline: string;
  contactEmail: string;
  contactPhone: string;
  whatsapp: string;
  address: string;
  copyright: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
}

export interface PaymentSettings {
  cod: {
    enabled: boolean;
    label: string;
    description: string;
    extra_fee: number | string;
  };
  bank_transfer: {
    enabled: boolean;
    label: string;
    description: string;
    bank_name: string;
    account_name: string;
    account_number: string;
    branch: string;
    instructions: string;
  };
  payhere: {
    enabled: boolean;
    label: string;
    description: string;
    merchant_id: string;
    secret: string;
    sandbox: boolean;
  };
}

export interface StorefrontConfig {
  hero: HeroConfig;
  homepage: HomepageConfig;
  navigation: NavLinkItem[];
  footer: FooterConfig;
  payments: PaymentSettings;
}

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  eyebrow: 'Ceylon Crunch — Established 2026',
  headline: 'Better Choices',
  headlineItalic: 'Begin Here.',
  subtext:
    'Quality nuts, dried fruits, dates, seeds, spices, and more — selected with care and delivered to your doorstep.',
  primaryCta: 'Shop Now',
  primaryCtaLink: '/shop',
  secondaryCta: 'Our Story',
  secondaryCtaLink: '/our-story',
  bgImage: '/hero-nuts.png',
};

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSectionItem[] = [
  {
    id: 'sec-announcement',
    name: 'Top Announcement Ribbon',
    description: 'Top banner displaying free islandwide delivery threshold',
    enabled: false,
  },
  {
    id: 'sec-hero',
    name: 'Artisan Hero Banner',
    description: 'Main visual header with headline, background image, and CTA buttons',
    enabled: true,
  },
  {
    id: 'sec-features',
    name: 'Trust & Harvest Strip',
    description: 'Freshness, quality, fast delivery, and better choices highlights',
    enabled: true,
  },
  {
    id: 'sec-category-strip',
    name: 'Category Quick Strip',
    description: 'Top horizontal category headline links',
    enabled: true,
  },
  {
    id: 'sec-bestsellers',
    name: 'Popular Picks Showcase',
    description: 'Grid of featured favourite provisions',
    enabled: true,
  },
  {
    id: 'sec-why',
    name: 'Why Ceylon Crunch',
    description: 'Three brand pillars for quality and thoughtful sourcing',
    enabled: true,
  },
  {
    id: 'sec-explore',
    name: 'Explore Collection Banner',
    description: 'Green callout banner linking to Shop All Products',
    enabled: true,
  },
  {
    id: 'sec-categories',
    name: 'Shop by Category Cards',
    description: 'Visual cards for Nuts, Dried Fruits, Seeds, Dates, Spices, Gifts & Gourmia',
    enabled: true,
  },
  {
    id: 'sec-story',
    name: 'About Ceylon Crunch',
    description: 'Brand story section linking to Our Story',
    enabled: true,
  },
  {
    id: 'sec-gifting',
    name: 'Gifting by Ceylon Crunch',
    description: 'Occasion tags and link to curated hampers',
    enabled: true,
  },
  {
    id: 'sec-connected',
    name: 'Stay Connected',
    description: 'Instagram and WhatsApp community links',
    enabled: true,
  },
  {
    id: 'sec-discover',
    name: 'Discover Your Favourites',
    description: 'Bottom storefront call-to-action card',
    enabled: true,
  },
];

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  announcementText:
    'Free island-wide delivery on orders over Rs. 5,000 · Small-Batch Freshness Guaranteed',
  sections: DEFAULT_HOMEPAGE_SECTIONS,
};

export const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { id: 'nav-1', label: 'Home', href: '/' },
  { id: 'nav-2', label: 'Shop', href: '/shop' },
  { id: 'nav-3', label: 'Gifting', href: '/gifting' },
  { id: 'nav-4', label: 'Our Story', href: '/our-story' },
  { id: 'nav-5', label: 'Track Order', href: '/track' },
];

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  tagline: 'A fresh selection of nuts, dates, dried fruits and more.',
  subTagline: 'Healthy Crunch for Every Home.',
  contactEmail: 'ceyloncrunch26@gmail.com',
  contactPhone: '+94 77 944 3867',
  whatsapp: '+94779443867',
  address: 'Colombo, Sri Lanka',
  copyright: '© 2026 Ceylon Crunch (Pvt) Ltd.',
  instagramUrl:
    'https://www.instagram.com/ceyloncrunch_lk?rpxt=MTFtbnNwcTU3ZTZnNQ%3D%3D&utm_source=qr',
  facebookUrl: 'https://www.facebook.com/share/1ENWdAdxez/',
  tiktokUrl: 'https://www.tiktok.com/@ceyloncrunchlk?_r=1&_t=ZS-9APNpLNJ9l8',
};

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  cod: {
    enabled: true,
    label: 'Cash on Delivery (COD)',
    description: 'Pay with cash or local LANKAQR upon parcel arrival. Zero processing fees.',
    extra_fee: 0,
  },
  bank_transfer: {
    enabled: true,
    label: 'Direct Bank Transfer',
    description:
      'Commercial Bank or Sampath Bank. Account credentials and your unique Order Reference will appear immediately on the next screen with slip upload.',
    bank_name: 'Commercial Bank / Sampath Bank',
    account_name: 'Ceylon Crunch (Pvt) Ltd',
    account_number: '1000 2489 8210',
    branch: 'Kollupitiya (Colombo 03)',
    instructions:
      'Kindly deposit the exact order total within 12 hours and upload your transfer slip below to confirm roastery dispatch.',
  },
  payhere: {
    enabled: true,
    label: 'PayHere Online Payment Gateway',
    description:
      'Secure online payment via PayHere (Central Bank of Sri Lanka approved gateway) supporting Visa, Mastercard, Amex, LankaQR, Genie & FriMi.',
    merchant_id: '',
    secret: '',
    sandbox: true,
  },
};

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  hero: DEFAULT_HERO_CONFIG,
  homepage: DEFAULT_HOMEPAGE_CONFIG,
  navigation: DEFAULT_NAV_LINKS,
  footer: DEFAULT_FOOTER_CONFIG,
  payments: DEFAULT_PAYMENT_SETTINGS,
};

export const STOREFRONT_STORAGE_KEYS = {
  full: 'ceylon_crunch_storefront_config',
  hero: 'ceylon_crunch_hero_config',
  homepage: 'ceylon_crunch_homepage_sections',
  announcement: 'ceylon_crunch_announcement_text',
  navigation: 'ceylon_crunch_nav_links',
  footer: 'ceylon_crunch_footer_config',
  payments: 'ceylon_crunch_payment_settings',
} as const;

export const STOREFRONT_UPDATED_EVENT = 'ceylon_storefront_config_updated';

function readJson<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function mergeHomepageSections(incoming?: HomepageSectionItem[]): HomepageSectionItem[] {
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return DEFAULT_HOMEPAGE_SECTIONS;
  }
  const knownIds = new Set(DEFAULT_HOMEPAGE_SECTIONS.map((s) => s.id));
  const validIncoming = incoming.filter((s) => s && knownIds.has(s.id));
  if (validIncoming.length === 0) return DEFAULT_HOMEPAGE_SECTIONS;

  const seen = new Set(validIncoming.map((s) => s.id));
  const missing = DEFAULT_HOMEPAGE_SECTIONS.filter((s) => !seen.has(s.id));
  return [...validIncoming, ...missing];
}

export function normalizeStorefrontConfig(
  partial?: Partial<StorefrontConfig> | null
): StorefrontConfig {
  const hero = { ...DEFAULT_HERO_CONFIG, ...(partial?.hero || {}) };
  const homepage: HomepageConfig = {
    announcementText:
      partial?.homepage?.announcementText ?? DEFAULT_HOMEPAGE_CONFIG.announcementText,
    sections: mergeHomepageSections(partial?.homepage?.sections),
  };
  const navigation =
    Array.isArray(partial?.navigation) && partial!.navigation!.length > 0
      ? partial!.navigation!
      : DEFAULT_NAV_LINKS;
  const footer = { ...DEFAULT_FOOTER_CONFIG, ...(partial?.footer || {}) };
  const payments: PaymentSettings = {
    cod: { ...DEFAULT_PAYMENT_SETTINGS.cod, ...(partial?.payments?.cod || {}) },
    bank_transfer: {
      ...DEFAULT_PAYMENT_SETTINGS.bank_transfer,
      ...(partial?.payments?.bank_transfer || {}),
    },
    payhere: { ...DEFAULT_PAYMENT_SETTINGS.payhere, ...(partial?.payments?.payhere || {}) },
  };

  return { hero, homepage, navigation, footer, payments };
}

export function loadLocalStorefrontConfig(): StorefrontConfig {
  const full = readJson<Partial<StorefrontConfig>>(STOREFRONT_STORAGE_KEYS.full);
  const hero = readJson<Partial<HeroConfig>>(STOREFRONT_STORAGE_KEYS.hero);
  const sections = readJson<HomepageSectionItem[]>(STOREFRONT_STORAGE_KEYS.homepage);
  const announcementText = readJson<string>(STOREFRONT_STORAGE_KEYS.announcement);
  const navigation = readJson<NavLinkItem[]>(STOREFRONT_STORAGE_KEYS.navigation);
  const footer = readJson<Partial<FooterConfig>>(STOREFRONT_STORAGE_KEYS.footer);
  const payments = readJson<Partial<PaymentSettings>>(STOREFRONT_STORAGE_KEYS.payments);

  return normalizeStorefrontConfig({
    hero: { ...(full?.hero || {}), ...(hero || {}) } as HeroConfig,
    homepage: {
      announcementText:
        announcementText ?? full?.homepage?.announcementText ?? DEFAULT_HOMEPAGE_CONFIG.announcementText,
      sections: sections || full?.homepage?.sections || DEFAULT_HOMEPAGE_SECTIONS,
    },
    navigation: navigation || full?.navigation,
    footer: { ...(full?.footer || {}), ...(footer || {}) } as FooterConfig,
    payments: {
      cod: { ...(full?.payments?.cod || {}), ...(payments?.cod || {}) } as PaymentSettings['cod'],
      bank_transfer: {
        ...(full?.payments?.bank_transfer || {}),
        ...(payments?.bank_transfer || {}),
      } as PaymentSettings['bank_transfer'],
      payhere: {
        ...(full?.payments?.payhere || {}),
        ...(payments?.payhere || {}),
      } as PaymentSettings['payhere'],
    },
  });
}

export function saveLocalStorefrontConfig(config: StorefrontConfig): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    localStorage.setItem(STOREFRONT_STORAGE_KEYS.full, JSON.stringify(config));
    localStorage.setItem(STOREFRONT_STORAGE_KEYS.hero, JSON.stringify(config.hero));
    localStorage.setItem(STOREFRONT_STORAGE_KEYS.homepage, JSON.stringify(config.homepage.sections));
    localStorage.setItem(
      STOREFRONT_STORAGE_KEYS.announcement,
      JSON.stringify(config.homepage.announcementText)
    );
    localStorage.setItem(STOREFRONT_STORAGE_KEYS.navigation, JSON.stringify(config.navigation));
    localStorage.setItem(STOREFRONT_STORAGE_KEYS.footer, JSON.stringify(config.footer));
    localStorage.setItem(STOREFRONT_STORAGE_KEYS.payments, JSON.stringify(config.payments));
  } catch {}
}

/**
 * Strip secret fields before persisting storefront_content to public_site_settings.
 */
export function sanitizeStorefrontConfigForPublicDb(
  config: StorefrontConfig
): StorefrontConfig {
  return {
    ...config,
    payments: {
      ...config.payments,
      payhere: {
        ...config.payments.payhere,
        secret: '',
      },
    },
  };
}
