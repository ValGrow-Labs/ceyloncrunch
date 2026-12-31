import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { INITIAL_PRODUCTS, INITIAL_REVIEWS, Product, ProductVariant, Review, sortVariantsByWeight } from '../data/products';
import {
  supabase,
  isSupabaseConfigured,
  getProductsFromSupabase,
  adminUpdateVariant,
  adminUpdateVariantWeight,
  adminSyncProductVariants,
  adminUpdateVariantPrice,
  adminUpdateVariantOriginalPrice,
  adminUpdateVariantStock,
  adminUpdateProductImageUrl,
  placeOrderRpc,
  fetchAdminOrders,
  fetchCustomerOrders,
  fetchCustomerAddresses,
  saveCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
  fetchCustomerWishlist,
  addCustomerWishlistItem,
  removeCustomerWishlistItem,
  fetchCustomerProfile,
  upsertCustomerProfile,
  linkCustomerOrderRpc,
  DbCustomerAddress,
  DbOrderWithItems,
  adminUpdateOrderStatus,
  adminUpdatePaymentStatus,
  fetchAdminInquiries,
  uploadPaymentSlip,
  saveInquiryToSupabase,
  saveReviewToSupabase,
  adminCreateProduct,
  adminUpdateProductDetails,
  adminToggleProductActive,
  adminDeleteProduct,
  getSavedBadgeColor,
  saveBadgeColorLocally,
  adminFetchNewsletter,
  adminToggleNewsletterSubscriber,
  adminDeleteNewsletterSubscriber,
  fetchPublicSiteSettings,
  adminUpdateSiteSettings,
} from './supabase';
import {
  StorefrontConfig,
  DEFAULT_STOREFRONT_CONFIG,
  loadLocalStorefrontConfig,
  saveLocalStorefrontConfig,
  normalizeStorefrontConfig,
  sanitizeStorefrontConfigForPublicDb,
} from './storefrontConfig';

export interface NewsletterSubscriber {
  id: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export interface CartItem {
  id?: string;
  productId: string;
  variantId: string;
  productName: string;
  variantWeight: string;
  price: number;
  quantity: number;
  image: string;
  slug: string;
}

export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'dispatched' | 'delivered';
export type PaymentMethod = 'cod' | 'bank' | 'card';
export type PaymentStatus = 'pending' | 'received' | 'verified';

export interface OrderTimelineStep {
  status: OrderStatus;
  title: string;
  timestamp: string;
  description: string;
  location?: string;
  completed: boolean;
}

export interface Order {
  id: string; // e.g., CC-000123
  userId?: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  shippingAddress: {
    street: string;
    landmark?: string;
    city: string;
    district: string;
    postalCode?: string;
  };
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentSlipUrl?: string; // base64 / data URL
  orderNotes?: string;
  giftNote?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  waybill: string;
  estimatedArrival: string;
  timeline: OrderTimelineStep[];
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface SavedAddress {
  id: string;
  userId?: string;
  label: string; // e.g., 'Home', 'Work', 'Family'
  recipientName: string;
  phone: string;
  street: string;
  landmark?: string;
  city: string;
  district: string;
  postalCode?: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  name: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  dietaryPreferences: string[];
  loyaltyTier: 'Ceylon Patron' | 'Island Connoisseur' | 'Artisan Reserve';
  memberSince: string;
}

interface ToastMessage {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface StoreContextType {
  // Products & Stock
  products: Product[];
  isLoadingProducts: boolean;
  refreshProducts: () => Promise<void>;
  updateProductStock: (productId: string, variantId: string, newStock: number) => Promise<void>;
  updateProductVariantPrice: (productId: string, variantId: string, newPrice: number) => Promise<void>;
  updateProductVariantOriginalPrice: (productId: string, variantId: string, newOriginalPrice?: number) => Promise<void>;
  updateProductVariantWeight: (productId: string, variantId: string, newWeight: string) => Promise<void>;
  saveProductVariants: (productId: string, variants: Array<{ id?: string; weight: string; price: number; originalPrice?: number; stock?: number }>) => Promise<{ success: boolean; error?: string }>;
  updateProductVariants: (productId: string, variantUpdates: { id: string; weight?: string; price: number; originalPrice?: number; stock: number }[]) => Promise<{ success: boolean; error?: string }>;
  updateProductImage: (productId: string, newImageUrl: string) => Promise<void>;
  getProductBySlug: (slug: string) => Product | undefined;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => CartItem | undefined;
  restoreCartItem: (item: CartItem) => void;
  clearCart: () => void;
  giftNote: string;
  setGiftNote: (note: string) => void;
  cartSubtotal: number;
  deliveryFee: number;
  cartTotal: number;
  itemCount: number;

  // Orders
  orders: Order[];
  refreshOrders: () => Promise<void>;
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'waybill' | 'timeline' | 'estimatedArrival' | 'status'>) => Promise<{ success: boolean; order?: Order; error?: string }>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updateOrderPaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => Promise<void>;
  uploadOrderSlip: (orderId: string, slipDataUrl: string) => Promise<void>;
  lookupOrder: (orderNumber: string, phone: string) => Order | undefined;
  linkOrderToProfile: (order: Order) => void;

  // Patron Profile & Addresses
  patronProfile: CustomerProfile;
  updatePatronProfile: (data: Partial<CustomerProfile>) => void;
  savedAddresses: SavedAddress[];
  addSavedAddress: (address: Omit<SavedAddress, 'id'>) => SavedAddress;
  updateSavedAddress: (id: string, address: Partial<SavedAddress>) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;

  // Reviews
  reviews: Record<string, Review[]>;
  addReview: (productId: string, review: Omit<Review, 'id' | 'date'>) => void;

  // Contact Inquiries
  inquiries: ContactInquiry[];
  refreshInquiries: () => Promise<void>;
  addInquiry: (inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>) => void;

  // Toast
  toast: ToastMessage | null;
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
  hideToast: () => void;

  // Customer Session
  customerId: string | null;
  customerEmail: string | null;
  isCustomerLoggedIn: boolean;
  loginCustomer: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signupCustomer: (email: string, password: string, name?: string, phone?: string) => Promise<{ success: boolean; error?: string }>;
  logoutCustomer: () => Promise<void>;

  createProduct: (payload: {
    name: string;
    subtitle?: string;
    category: any;
    badge?: string;
    badgeColor?: string;
    rating?: number;
    reviewCount?: number;
    origin?: string;
    roastStyle?: string;
    images: string[];
    description: string;
    extendedAbout?: string[];
    ingredients?: string;
    storage?: string;
    shelfLife?: string;
    allergenNotice?: string;
    isFeatured?: boolean;
    price: number;
    originalPrice?: number;
    stock: number;
    weight?: string;
    variants?: Array<{ weight: string; price: number; originalPrice?: number; stock?: number }>;
  }) => Promise<{ success: boolean; error?: string }>;
  updateProductDetails: (
    productId: string,
    updates: {
      name?: string;
      subtitle?: string;
      category?: any;
      badge?: string;
      badgeColor?: string;
      rating?: number;
      reviewCount?: number;
      origin?: string;
      roastStyle?: string;
      description?: string;
      extendedAbout?: string[];
      ingredients?: string;
      storage?: string;
      isFeatured?: boolean;
      images?: string[];
      isActive?: boolean;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  toggleProductVisibility: (productId: string, isActive: boolean) => Promise<{ success: boolean; error?: string }>;
  deleteProduct: (productId: string) => Promise<{ success: boolean; error?: string }>;

  // Newsletter Subscribers
  subscribers: NewsletterSubscriber[];
  refreshSubscribers: () => Promise<void>;
  toggleSubscriber: (id: string, active: boolean) => Promise<void>;
  deleteSubscriber: (id: string) => Promise<void>;

  // Live Storefront Content & Payment Config
  storefrontConfig: StorefrontConfig;
  refreshStorefrontConfig: () => Promise<void>;
  updateStorefrontConfig: (
    updates: Partial<StorefrontConfig>
  ) => Promise<{ success: boolean; error?: string }>;
  resetStorefrontConfigSection: (
    section: keyof StorefrontConfig
  ) => Promise<{ success: boolean; error?: string }>;

  // Admin Session
  isAdmin: boolean;
  isAdminLoading: boolean;
  adminEmail: string | null;
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

// Initial Seed Orders (empty for live production)
const SEED_ORDERS: Order[] = [];

// Seed Inquiries (empty for live production)
const SEED_INQUIRIES: ContactInquiry[] = [];

// Helper to normalize SL phone numbers for comparison
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('94')) {
    return digits;
  }
  if (digits.startsWith('0')) {
    return '94' + digits.slice(1);
  }
  return '94' + digits;
}

const DEFAULT_CUSTOMER_PROFILE: CustomerProfile = {
  name: '',
  phone: '',
  email: '',
  city: 'Colombo',
  district: 'Colombo',
  dietaryPreferences: [],
  loyaltyTier: 'Ceylon Patron',
  memberSince: new Date().getFullYear().toString(),
};

function mapDbOrder(o: DbOrderWithItems): Order {
  return {
    id: o.id,
    userId: o.user_id || undefined,
    createdAt: o.created_at ? new Date(o.created_at).toLocaleDateString() : 'Recent',
    customer: {
      name: o.customer_name,
      phone: o.customer_phone,
      email: o.customer_email || undefined,
    },
    shippingAddress: {
      street: o.shipping_street,
      city: o.shipping_city,
      district: o.shipping_district,
      postalCode: o.shipping_postal || undefined,
      landmark: o.landmark || undefined,
    },
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    paymentSlipUrl: o.payment_slip_url || undefined,
    orderNotes: o.order_notes || undefined,
    giftNote: o.gift_note || undefined,
    subtotal: Number(o.subtotal),
    deliveryFee: Number(o.delivery_fee),
    total: Number(o.total),
    status: o.status,
    waybill: o.waybill || '',
    estimatedArrival: o.estimated_arrival || '1-2 business days',
    items: (o.items || []).map((item) => ({
      productId: item.product_id || '',
      variantId: '',
      productName: item.product_name,
      variantWeight: item.variant_weight,
      price: Number(item.price),
      quantity: item.quantity,
      image: item.image || '',
      slug: '',
    })),
    timeline: [
      {
        status: 'placed',
        title: 'Order Placed',
        timestamp: o.created_at ? new Date(o.created_at).toLocaleDateString() : 'Recorded',
        description: 'Web checkout verified & tokenized',
        completed: true,
      },
      {
        status: 'confirmed',
        title: 'Order Confirmed',
        timestamp: 'Status check',
        description: o.payment_method === 'cod' ? 'Payment due on delivery' : 'Awaiting payment verification',
        completed: ['confirmed', 'packed', 'dispatched', 'delivered'].includes(o.status),
      },
      {
        status: 'packed',
        title: 'Small-Batch Packed',
        timestamp: 'Fulfillment queue',
        description: 'Aroma-sealed foil packaging',
        completed: ['packed', 'dispatched', 'delivered'].includes(o.status),
      },
      {
        status: 'dispatched',
        title: 'Dispatched & In Transit',
        timestamp: 'Courier handover',
        description: 'Pronto Tracked Courier',
        completed: ['dispatched', 'delivered'].includes(o.status),
      },
      {
        status: 'delivered',
        title: 'Delivered',
        timestamp: 'Final destination',
        description: 'Recipient signature',
        completed: o.status === 'delivered',
      },
    ],
  };
}

function mapDbAddress(a: DbCustomerAddress): SavedAddress {
  return {
    id: a.id,
    userId: a.user_id,
    label: a.label,
    recipientName: a.recipient_name,
    phone: a.phone,
    street: a.street,
    landmark: a.landmark || undefined,
    city: a.city,
    district: a.district,
    postalCode: a.postal_code || undefined,
    isDefault: a.is_default,
  };
}

function getInitialCustomerSession(): { uid: string | null; email: string | null } {
  try {
    const cachedUid = localStorage.getItem('ceylon_crunch_active_user_id');
    const cachedEmail = localStorage.getItem('ceylon_crunch_active_user_email');
    if (cachedUid) {
      return { uid: cachedUid, email: cachedEmail || null };
    }
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          const u = parsed?.user;
          if (u?.id) {
            return { uid: u.id, email: u.email || null };
          }
        }
      }
    }
  } catch {}
  return { uid: null, email: null };
}

const DELETED_PRODUCTS_KEY = 'ceylon_crunch_deleted_products';

export function getDeletedProductIdentifiers(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_PRODUCTS_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        return new Set(arr);
      }
    }
  } catch {}
  return new Set();
}

export function recordDeletedProductIdentifier(...identifiers: (string | undefined | null)[]): void {
  try {
    const set = getDeletedProductIdentifiers();
    let changed = false;
    for (const id of identifiers) {
      if (id && typeof id === 'string') {
        const trimmed = id.trim();
        if (trimmed && !set.has(trimmed)) {
          set.add(trimmed);
          changed = true;
        }
      }
    }
    if (changed) {
      localStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(Array.from(set)));
    }
  } catch {}
}

export function unrecordDeletedProductIdentifier(...identifiers: (string | undefined | null)[]): void {
  try {
    const set = getDeletedProductIdentifiers();
    let changed = false;
    for (const id of identifiers) {
      if (id && typeof id === 'string') {
        const trimmed = id.trim();
        if (trimmed && set.has(trimmed)) {
          set.delete(trimmed);
          changed = true;
        }
      }
    }
    if (changed) {
      localStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(Array.from(set)));
    }
  } catch {}
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Purge any stale legacy unpartitioned localStorage caches so customer data privacy is strictly protected
  try {
    localStorage.removeItem('ceylon_crunch_products_v5');
    localStorage.removeItem('ceylon_crunch_products_v4');
    localStorage.removeItem('ceylon_crunch_products_v3');
    localStorage.removeItem('ceylon_crunch_products_v2');
    localStorage.removeItem('ceylon_crunch_products');
    localStorage.removeItem('ceylon_crunch_orders');
    localStorage.removeItem('ceylon_crunch_saved_addresses');
    localStorage.removeItem('ceylon_crunch_wishlist');
    localStorage.removeItem('ceylon_crunch_patron_profile');
  } catch {}

  // Synchronous session derivation for flicker-free data persistence across page refreshes
  const initialSession = useMemo(() => getInitialCustomerSession(), []);

  // Products state (loads cached database products if available, falls back to INITIAL_PRODUCTS)
  const [products, setProducts] = useState<Product[]>(() => {
    const deletedSet = getDeletedProductIdentifiers();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const cached = localStorage.getItem('ceylon_crunch_db_products');
        if (cached) {
          const parsed = JSON.parse(cached) as Product[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.filter(
              (p) => !deletedSet.has(p.id) && !deletedSet.has(p.slug) && p.badge !== 'DELETED'
            );
          }
        }
      }
    } catch {}

    if (deletedSet.size > 0) {
      return INITIAL_PRODUCTS.filter((p) => !deletedSet.has(p.id) && !deletedSet.has(p.slug));
    }
    return INITIAL_PRODUCTS;
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [storefrontConfig, setStorefrontConfig] = useState<StorefrontConfig>(() =>
    loadLocalStorefrontConfig()
  );

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ceylon_crunch_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [giftNote, setGiftNote] = useState<string>(() => {
    try {
      return localStorage.getItem('ceylon_crunch_gift_note') || '';
    } catch {
      return '';
    }
  });

  // Customer Session Identity
  const [customerId, setCustomerId] = useState<string | null>(initialSession.uid);
  const [customerEmail, setCustomerEmail] = useState<string | null>(initialSession.email);

  // Customer Orders, Addresses, Wishlist, and Profile hydrated instantly from user-partitioned storage
  const [orders, setOrders] = useState<Order[]>(() => {
    if (initialSession.uid) {
      try {
        const saved = localStorage.getItem(`ceylon_crunch_orders_${initialSession.uid}`);
        if (saved) return JSON.parse(saved);
      } catch {}
    } else {
      try {
        const saved = localStorage.getItem('ceylon_crunch_guest_orders');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() => {
    if (initialSession.uid) {
      try {
        const saved = localStorage.getItem(`ceylon_crunch_saved_addresses_${initialSession.uid}`);
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (initialSession.uid) {
      try {
        const saved = localStorage.getItem(`ceylon_crunch_wishlist_${initialSession.uid}`);
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [];
  });

  const [patronProfile, setPatronProfile] = useState<CustomerProfile>(() => {
    if (initialSession.uid) {
      try {
        const saved = localStorage.getItem(`ceylon_crunch_patron_profile_${initialSession.uid}`);
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return DEFAULT_CUSTOMER_PROFILE;
  });

  // Reviews
  const [reviews, setReviews] = useState<Record<string, Review[]>>(() => {
    try {
      const saved = localStorage.getItem('ceylon_crunch_reviews');
      if (saved) {
        const parsed: Record<string, Review[]> = JSON.parse(saved);
        const cleaned: Record<string, Review[]> = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (Array.isArray(v)) {
            cleaned[k] = v.filter((r) => r.id !== 'rev-1');
          }
        }
        return cleaned;
      }
      return INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  // Inquiries
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() => {
    try {
      const saved = localStorage.getItem('ceylon_crunch_inquiries');
      if (saved) {
        const parsed: ContactInquiry[] = JSON.parse(saved);
        return parsed.filter((i) => i.id !== 'inq-1');
      }
      return [];
    } catch {
      return [];
    }
  });

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Admin session authenticated through Supabase Auth & public.admins table
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isAdminLoading, setIsAdminLoading] = useState<boolean>(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  // Clear customer data when signing out or unauthenticated
  const clearCustomerData = () => {
    setCustomerId(null);
    setCustomerEmail(null);
    setOrders([]);
    setSavedAddresses([]);
    setWishlist([]);
    setPatronProfile(DEFAULT_CUSTOMER_PROFILE);
    try {
      localStorage.removeItem('ceylon_crunch_active_user_id');
      localStorage.removeItem('ceylon_crunch_active_user_email');
      localStorage.removeItem('ceylon_crunch_guest_orders');
    } catch {}
  };

  // Synchronize authenticated customer's own orders, addresses, wishlist, and profile from Supabase
  const syncCustomerData = async (uid: string, userObj?: any) => {
    // 1. Instant local hydration from user-partitioned storage cache
    try {
      const cachedOrders = localStorage.getItem(`ceylon_crunch_orders_${uid}`);
      if (cachedOrders) setOrders(JSON.parse(cachedOrders));

      const cachedAddresses = localStorage.getItem(`ceylon_crunch_saved_addresses_${uid}`);
      if (cachedAddresses) setSavedAddresses(JSON.parse(cachedAddresses));

      const cachedWishlist = localStorage.getItem(`ceylon_crunch_wishlist_${uid}`);
      if (cachedWishlist) setWishlist(JSON.parse(cachedWishlist));

      const cachedProfile = localStorage.getItem(`ceylon_crunch_patron_profile_${uid}`);
      if (cachedProfile) setPatronProfile(JSON.parse(cachedProfile));
    } catch {}

    if (!isSupabaseConfigured || !supabase) return;

    // 2. Authoritative sync with Supabase (backend RLS ensures only this customer's rows are returned)
    try {
      // 2a. Orders: user-scoped query merged with any locally linked orders
      fetchCustomerOrders(uid).then((dbOrders) => {
        if (dbOrders) {
          const mapped = dbOrders.map(mapDbOrder);
          setOrders((prev) => {
            const dbIds = new Set(mapped.map((o) => o.id));
            const locallyLinked = prev.filter(
              (o) => !dbIds.has(o.id) && (o.userId === uid || (customerEmail && o.customer?.email === customerEmail))
            );
            const merged = [...mapped, ...locallyLinked];
            try {
              localStorage.setItem(`ceylon_crunch_orders_${uid}`, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      });

      // 2b. Addresses: user-scoped
      fetchCustomerAddresses(uid).then((dbAddrs) => {
        if (dbAddrs) {
          const mapped = dbAddrs.map(mapDbAddress);
          setSavedAddresses(mapped);
          try {
            localStorage.setItem(`ceylon_crunch_saved_addresses_${uid}`, JSON.stringify(mapped));
          } catch {}
        }
      });

      // 2c. Wishlist: user-scoped
      fetchCustomerWishlist(uid).then((dbWish) => {
        if (dbWish) {
          setWishlist(dbWish);
          try {
            localStorage.setItem(`ceylon_crunch_wishlist_${uid}`, JSON.stringify(dbWish));
          } catch {}
        }
      });

      // 2d. Profile
      fetchCustomerProfile().then((dbProfile) => {
        if (dbProfile) {
          setPatronProfile((prev) => {
            const updated: CustomerProfile = {
              ...prev,
              name: dbProfile.name || prev.name,
              phone: dbProfile.phone || prev.phone,
              email: dbProfile.email || prev.email,
              city: dbProfile.city || prev.city,
              district: dbProfile.district || prev.district,
              dietaryPreferences: dbProfile.dietary_preferences || prev.dietaryPreferences,
              loyaltyTier: (dbProfile.loyalty_tier as any) || prev.loyaltyTier,
            };
            try {
              localStorage.setItem(`ceylon_crunch_patron_profile_${uid}`, JSON.stringify(updated));
            } catch {}
            return updated;
          });
        } else if (userObj) {
          const meta = userObj.user_metadata || {};
          const metaName = meta.full_name || meta.name;
          const metaPhone = meta.phone;
          if (metaName || metaPhone || userObj.email) {
            setPatronProfile((prev) => {
              const updated = {
                ...prev,
                email: userObj.email || prev.email,
                ...(metaName ? { name: metaName } : {}),
                ...(metaPhone ? { phone: metaPhone } : {}),
              };
              try {
                localStorage.setItem(`ceylon_crunch_patron_profile_${uid}`, JSON.stringify(updated));
              } catch {}
              return updated;
            });
          }
        }
      });
    } catch (err) {
      console.warn('Error syncing customer data:', err);
    }
  };

  useEffect(() => {
    try {
      localStorage.removeItem('ceylon_crunch_admin_session');
    } catch {}

    const client = supabase;
    if (!client) {
      clearCustomerData();
      setIsAdmin(false);
      setIsAdminLoading(false);
      return;
    }

    let isMounted = true;

    // Check active session on initial load
    client.auth.getSession().then(async ({ data: { session } }) => {
      if (!isMounted) return;
      if (session?.user) {
        const uid = session.user.id;
        setCustomerId(uid);
        setCustomerEmail(session.user.email || null);
        try {
          localStorage.setItem('ceylon_crunch_active_user_id', uid);
          if (session.user.email) {
            localStorage.setItem('ceylon_crunch_active_user_email', session.user.email);
          }
        } catch {}

        const { data: adminRow } = await client
          .from('admins')
          .select('role')
          .eq('user_id', uid)
          .maybeSingle();

        if (isMounted) {
          const valid = !!adminRow;
          setIsAdmin(valid);
          setAdminEmail(valid ? session.user.email || null : null);
          setIsAdminLoading(false);
          // Sync customer's private data
          syncCustomerData(uid, session.user);
          // If admin, also load store-wide orders for the admin management dashboard
          if (valid) {
            fetchAdminOrders().then((adminDbOrders) => {
              if (adminDbOrders && isMounted) {
                setOrders(adminDbOrders.map(mapDbOrder));
              }
            });
          }
        }
      } else {
        if (isMounted) {
          clearCustomerData();
          setIsAdmin(false);
          setAdminEmail(null);
          setIsAdminLoading(false);
        }
      }
    });

    // Listen to session changes / expiry / sign-in / sign-out
    const { data: { subscription } } = client.auth.onAuthStateChange(async (_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        const uid = session.user.id;
        setCustomerId(uid);
        setCustomerEmail(session.user.email || null);
        try {
          localStorage.setItem('ceylon_crunch_active_user_id', uid);
          if (session.user.email) {
            localStorage.setItem('ceylon_crunch_active_user_email', session.user.email);
          }
        } catch {}

        const { data: adminRow } = await client
          .from('admins')
          .select('role')
          .eq('user_id', uid)
          .maybeSingle();

        if (isMounted) {
          const valid = !!adminRow;
          setIsAdmin(valid);
          setAdminEmail(valid ? session.user.email || null : null);
          setIsAdminLoading(false);
          // Sync customer's private data
          syncCustomerData(uid, session.user);
          if (valid) {
            fetchAdminOrders().then((adminDbOrders) => {
              if (adminDbOrders && isMounted) {
                setOrders(adminDbOrders.map(mapDbOrder));
              }
            });
          }
        }
      } else {
        if (isMounted) {
          clearCustomerData();
          setIsAdmin(false);
          setAdminEmail(null);
          setIsAdminLoading(false);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Live Refresh Products from Supabase
  const refreshProducts = async () => {
    if (!isSupabaseConfigured) {
      setIsLoadingProducts(false);
      return;
    }
    try {
      const dbProducts = await getProductsFromSupabase();
      if (dbProducts && dbProducts.length > 0) {
        const deletedSet = getDeletedProductIdentifiers();
        const mappedProducts: Product[] = dbProducts
          .filter(
            (p) =>
              p.badge !== 'DELETED' &&
              !p.name?.startsWith('[DELETED]') &&
              !deletedSet.has(p.id) &&
              !deletedSet.has(p.slug)
          )
          .map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            subtitle: p.subtitle || '',
            category: (() => {
              const raw = String(p.category || 'nuts').toLowerCase();
              if (raw === 'mixes') return 'nuts';
              if (raw === 'berries') return 'dried-fruits';
              return raw;
            })() as any,
            badge: p.badge || undefined,
            badgeColor: p.badge_color || getSavedBadgeColor(p.id, p.slug) || undefined,
            origin: p.origin,
            roastStyle: p.roast_style || undefined,
            rating: p.rating !== undefined && p.rating !== null ? Number(p.rating) : 5.0,
            reviewCount: p.review_count !== undefined && p.review_count !== null ? Number(p.review_count) : 0,
            images: (p.images || []).filter(
              (img) =>
                typeof img === 'string' &&
                img.trim().length > 0 &&
                !img.startsWith('blob:') &&
                img !== '/img/product-1.jpg' &&
                !img.includes('photo-1549488344')
            ),
            description: p.description,
            extendedAbout: p.extended_about || [],
            ingredients: p.ingredients,
            storage: p.storage,
            shelfLife: p.shelf_life,
            allergenNotice: p.allergen_notice || '',
            variants: sortVariantsByWeight((p.variants || []).map((v) => ({
              id: v.id,
              weight: v.weight,
              price: Number(v.price),
              stock: v.stock,
            }))),
            pairsWithIds: [],
            isFeatured: p.is_featured,
            isActive: p.is_active !== false,
          }));

        // Cache synced catalog into localStorage for fast offline/subsequent boots
        try {
          localStorage.setItem('ceylon_crunch_db_products', JSON.stringify(mappedProducts));
        } catch {}

        setProducts(mappedProducts);
      }
    } catch (err) {
      console.warn('Error fetching products from Supabase:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // Live Refresh Orders from Supabase (for Admin & Customer)
  const refreshOrders = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      if (isAdmin) {
        const dbOrders = await fetchAdminOrders();
        if (dbOrders) {
          setOrders(dbOrders.map(mapDbOrder));
        }
      } else if (customerId) {
        const dbOrders = await fetchCustomerOrders(customerId);
        if (dbOrders) {
          const mapped = dbOrders.map(mapDbOrder);
          setOrders(mapped);
          try {
            localStorage.setItem(`ceylon_crunch_orders_${customerId}`, JSON.stringify(mapped));
          } catch {}
        }
      }
    } catch (err) {
      console.warn('Error refreshing orders from Supabase:', err);
    }
  };

  const refreshStorefrontConfig = async () => {
    const localCfg = loadLocalStorefrontConfig();
    if (!isSupabaseConfigured || !supabase) {
      setStorefrontConfig(localCfg);
      return;
    }

    try {
      const dbSettings = await fetchPublicSiteSettings();
      if (!dbSettings) return;

      const remoteContent =
        dbSettings.storefront_content && typeof dbSettings.storefront_content === 'object'
          ? (dbSettings.storefront_content as Partial<StorefrontConfig>)
          : {};

      const merged = normalizeStorefrontConfig({
        hero: remoteContent.hero || localCfg.hero,
        homepage: {
          announcementText:
            remoteContent.homepage?.announcementText ||
            dbSettings.announcement_banner ||
            localCfg.homepage.announcementText,
          sections: remoteContent.homepage?.sections || localCfg.homepage.sections,
        },
        navigation: remoteContent.navigation || localCfg.navigation,
        footer: {
          ...localCfg.footer,
          ...(remoteContent.footer || {}),
          ...(dbSettings.contact_email ? { contactEmail: dbSettings.contact_email } : {}),
          ...(dbSettings.contact_phone ? { contactPhone: dbSettings.contact_phone } : {}),
          ...(dbSettings.whatsapp_number ? { whatsapp: dbSettings.whatsapp_number } : {}),
          ...(dbSettings.instagram_url ? { instagramUrl: dbSettings.instagram_url } : {}),
          ...(dbSettings.facebook_url ? { facebookUrl: dbSettings.facebook_url } : {}),
          ...(dbSettings.tiktok_url ? { tiktokUrl: dbSettings.tiktok_url } : {}),
        },
        payments: {
          cod: remoteContent.payments?.cod || localCfg.payments.cod,
          bank_transfer: remoteContent.payments?.bank_transfer || localCfg.payments.bank_transfer,
          payhere: {
            ...(remoteContent.payments?.payhere || localCfg.payments.payhere),
            secret: localCfg.payments.payhere.secret,
          },
        },
      });

      setStorefrontConfig(merged);
      saveLocalStorefrontConfig(merged);
    } catch (err) {
      console.warn('Error refreshing storefront settings:', err);
    }
  };

  const persistStorefrontConfig = async (
    nextConfig: StorefrontConfig
  ): Promise<{ success: boolean; error?: string }> => {
    setStorefrontConfig(nextConfig);
    saveLocalStorefrontConfig(nextConfig);

    if (!isSupabaseConfigured) {
      return { success: true };
    }

    const bank = nextConfig.payments.bank_transfer;
    const bankDetailsSummary = `${bank.bank_name} · Acc: ${bank.account_number} · ${bank.account_name} · Branch: ${bank.branch}`;

    const dbRes = await adminUpdateSiteSettings({
      announcement_banner: nextConfig.homepage.announcementText,
      contact_email: nextConfig.footer.contactEmail,
      contact_phone: nextConfig.footer.contactPhone,
      whatsapp_number: nextConfig.footer.whatsapp,
      instagram_url: nextConfig.footer.instagramUrl,
      facebook_url: nextConfig.footer.facebookUrl,
      tiktok_url: nextConfig.footer.tiktokUrl,
      bank_details: bankDetailsSummary,
      ...(nextConfig.payments.payhere.merchant_id
        ? { payhere_merchant_id: nextConfig.payments.payhere.merchant_id }
        : {}),
      ...(nextConfig.payments.payhere.secret
        ? { payhere_merchant_secret: nextConfig.payments.payhere.secret }
        : {}),
      storefront_content: sanitizeStorefrontConfigForPublicDb(nextConfig),
    });

    return dbRes;
  };

  const updateStorefrontConfig = async (
    updates: Partial<StorefrontConfig>
  ): Promise<{ success: boolean; error?: string }> => {
    const nextConfig = normalizeStorefrontConfig({
      hero: updates.hero ? { ...storefrontConfig.hero, ...updates.hero } : storefrontConfig.hero,
      homepage: updates.homepage
        ? {
            announcementText:
              updates.homepage.announcementText ?? storefrontConfig.homepage.announcementText,
            sections: updates.homepage.sections ?? storefrontConfig.homepage.sections,
          }
        : storefrontConfig.homepage,
      navigation: updates.navigation ?? storefrontConfig.navigation,
      footer: updates.footer
        ? { ...storefrontConfig.footer, ...updates.footer }
        : storefrontConfig.footer,
      payments: updates.payments
        ? {
            cod: { ...storefrontConfig.payments.cod, ...(updates.payments.cod || {}) },
            bank_transfer: {
              ...storefrontConfig.payments.bank_transfer,
              ...(updates.payments.bank_transfer || {}),
            },
            payhere: {
              ...storefrontConfig.payments.payhere,
              ...(updates.payments.payhere || {}),
            },
          }
        : storefrontConfig.payments,
    });

    return persistStorefrontConfig(nextConfig);
  };

  const resetStorefrontConfigSection = async (
    section: keyof StorefrontConfig
  ): Promise<{ success: boolean; error?: string }> => {
    const nextConfig: StorefrontConfig = {
      ...storefrontConfig,
      [section]: DEFAULT_STOREFRONT_CONFIG[section],
    };
    return persistStorefrontConfig(nextConfig);
  };

  // Live Refresh Inquiries from Supabase (for Admin)
  const refreshInquiries = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const dbInq = await fetchAdminInquiries();
      if (dbInq) {
        setInquiries(
          dbInq.map((i) => ({
            id: i.id || `inq-${Date.now()}`,
            name: i.name,
            email: i.email,
            phone: i.phone || '',
            subject: i.subject,
            message: i.message,
            createdAt: i.created_at ? new Date(i.created_at).toLocaleString() : 'Recent',
          }))
        );
      }
    } catch (err) {
      console.warn('Error refreshing inquiries from Supabase:', err);
    }
  };

  // Live load & Supabase Realtime channel for instant cross-device updates
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoadingProducts(false);
      return;
    }

    refreshProducts();
    refreshStorefrontConfig();

    const channel = supabase
      .channel('storefront-realtime-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'product_variants' },
        () => {
          refreshProducts();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          refreshProducts();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings' },
        () => {
          refreshStorefrontConfig();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          if (isAdmin || customerId) refreshOrders();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customer_addresses' },
        () => {
          if (customerId) {
            fetchCustomerAddresses(customerId).then((dbAddrs) => {
              if (dbAddrs) {
                const mapped = dbAddrs.map(mapDbAddress);
                setSavedAddresses(mapped);
                try {
                  localStorage.setItem(`ceylon_crunch_saved_addresses_${customerId}`, JSON.stringify(mapped));
                } catch {}
              }
            });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customer_wishlist' },
        () => {
          if (customerId) {
            fetchCustomerWishlist(customerId).then((dbWish) => {
              if (dbWish) {
                setWishlist(dbWish);
                try {
                  localStorage.setItem(`ceylon_crunch_wishlist_${customerId}`, JSON.stringify(dbWish));
                } catch {}
              }
            });
          }
        }
      )
      .subscribe();

    const handleFocus = () => {
      refreshProducts();
      refreshStorefrontConfig();
      if (isAdmin) {
        refreshOrders();
        refreshInquiries();
      } else if (customerId) {
        refreshOrders();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleFocus();
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('ceylon_crunch_')) {
        setStorefrontConfig(loadLocalStorefrontConfig());
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('storage', handleStorage);

    const intervalId = setInterval(() => {
      refreshProducts();
      if (isAdmin || customerId) {
        refreshOrders();
      }
    }, 30000);

    return () => {
      supabase?.removeChannel(channel);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorage);
      clearInterval(intervalId);
    };
  }, [isAdmin, customerId]);

  // When admin logs in, load orders and inquiries from Supabase
  useEffect(() => {
    if (isAdmin) {
      refreshOrders();
      refreshInquiries();
    }
  }, [isAdmin]);

  // Synchronize cart items with live database prices and stock limits
  useEffect(() => {
    if (products.length === 0) return;
    setCart((prevCart) => {
      let hasChanges = false;
      const updated = prevCart.map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        if (!prod || !variant) return item;

        const newPrice = variant.price;
        const newStock = variant.stock;
        const newQty = Math.min(item.quantity, Math.max(1, newStock));
        const newImage = prod.images[0] || item.image;
        const newName = prod.name;

        if (
          item.price !== newPrice ||
          item.image !== newImage ||
          item.productName !== newName ||
          (item.quantity > newStock && newStock > 0 && item.quantity !== newQty)
        ) {
          hasChanges = true;
          return {
            ...item,
            productName: newName,
            price: newPrice,
            image: newImage,
            quantity: newStock > 0 ? newQty : item.quantity,
          };
        }
        return item;
      });
      return hasChanges ? updated : prevCart;
    });
  }, [products]);

  // Cart & Note persistence to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('ceylon_crunch_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('ceylon_crunch_gift_note', giftNote);
    } catch (e) {
      console.error(e);
    }
  }, [giftNote]);

  useEffect(() => {
    if (customerId && !isAdmin) {
      try {
        localStorage.setItem(`ceylon_crunch_orders_${customerId}`, JSON.stringify(orders));
      } catch (e) {
        console.error(e);
      }
    } else if (!customerId && !isAdmin) {
      try {
        localStorage.setItem('ceylon_crunch_guest_orders', JSON.stringify(orders));
      } catch (e) {
        console.error(e);
      }
    }
  }, [orders, customerId, isAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem('ceylon_crunch_reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error(e);
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem('ceylon_crunch_inquiries', JSON.stringify(inquiries));
    } catch (e) {
      console.error(e);
    }
  }, [inquiries]);

  // Toast helpers
  const showToast = (message: string, actionLabel?: string, onAction?: () => void) => {
    const id = Date.now().toString();
    setToast({ id, message, actionLabel, onAction });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3800);
  };

  const hideToast = () => {
    setToast(null);
  };

  // Stock update
  const updateProductStock = async (productId: string, variantId: string, newStock: number) => {
    const safeStock = Math.max(0, Math.round(newStock));

    // Optimistic local state update
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: safeStock } : v)),
        };
      })
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdateVariantStock(variantId, safeStock);
      if (!res.success) {
        showToast(`Stock update failed: ${res.error}`);
        await refreshProducts();
      } else {
        showToast('Stock count saved to database');
      }
    }
  };

  // Price update for variant
  const updateProductVariantPrice = async (productId: string, variantId: string, newPrice: number) => {
    if (isNaN(newPrice) || newPrice < 0) return;
    const roundedPrice = Math.round(newPrice);

    // Optimistic local state update
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) => (v.id === variantId ? { ...v, price: roundedPrice } : v)),
        };
      })
    );

    // Keep active cart items synchronized with the new price
    setCart((prev) =>
      prev.map((item) =>
        item.variantId === variantId ? { ...item, price: roundedPrice } : item
      )
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdateVariantPrice(variantId, roundedPrice);
      if (!res.success) {
        showToast(`Price update failed: ${res.error}`);
        await refreshProducts();
      } else {
        showToast('Price updated & synchronized across all devices');
      }
    }
  };

  // Original / Strikethrough price update for variant (discount compare-at price)
  const updateProductVariantOriginalPrice = async (
    productId: string,
    variantId: string,
    newOriginalPrice?: number
  ) => {
    const val =
      newOriginalPrice === undefined || isNaN(newOriginalPrice)
        ? undefined
        : Math.round(newOriginalPrice);

    // Optimistic local state update
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) =>
            v.id === variantId ? { ...v, originalPrice: val } : v
          ),
        };
      })
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdateVariantOriginalPrice(variantId, val ?? null);
      if (!res.success) {
        showToast(`Original price update failed: ${res.error}`);
        await refreshProducts();
      } else {
        showToast('Discount / Original price updated');
      }
    }
  };

  // Variant weight update with automatic sorting (100g → 250g → 500g → 1kg)
  const updateProductVariantWeight = async (productId: string, variantId: string, newWeight: string) => {
    const trimmed = newWeight.trim();
    if (!trimmed) return;

    // Optimistic local state update with automatic weight sorting
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updated = p.variants.map((v) => (v.id === variantId ? { ...v, weight: trimmed } : v));
        return {
          ...p,
          variants: sortVariantsByWeight(updated),
        };
      })
    );

    // Synchronize active cart items with new weight
    setCart((prev) =>
      prev.map((item) =>
        item.variantId === variantId ? { ...item, variantWeight: trimmed } : item
      )
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdateVariantWeight(variantId, trimmed);
      if (!res.success) {
        showToast(`Weight update failed: ${res.error}`);
        await refreshProducts();
      } else {
        showToast('Weight updated & synchronized across all devices');
      }
    }
  };

  // Full synchronization of product variants (weights, prices, new variants, deleted variants)
  const saveProductVariants = async (
    productId: string,
    variantList: Array<{ id?: string; weight: string; price: number; originalPrice?: number; stock?: number }>
  ): Promise<{ success: boolean; error?: string }> => {
    const prod = products.find((p) => p.id === productId);
    const prodSlug = prod?.slug || (productId.startsWith('prod-') ? productId.replace(/^prod-/, '') : productId);
    const validVariants = variantList.filter((v) => v.weight && v.weight.trim());
    const sorted = sortVariantsByWeight(
      validVariants.map((v) => ({
        id: v.id || `temp-${Math.random().toString(36).substring(2, 9)}`,
        weight: v.weight.trim(),
        price: Math.round(v.price),
        originalPrice: v.originalPrice !== undefined ? Math.round(v.originalPrice) : undefined,
        stock: v.stock !== undefined ? Math.max(0, Math.round(v.stock)) : 50,
      }))
    );

    // Optimistically update products state with sorted variants
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: sorted,
        };
      });
      try {
        localStorage.setItem('ceylon_crunch_db_products', JSON.stringify(next));
      } catch {}
      return next;
    });

    // Sync active cart items
    setCart((prev) =>
      prev.map((item) => {
        const match = sorted.find((s) => s.id === item.variantId);
        if (match) {
          return {
            ...item,
            variantWeight: match.weight,
            price: match.price,
          };
        }
        return item;
      })
    );

    if (isSupabaseConfigured) {
      const res = await adminSyncProductVariants(productId, sorted, prodSlug);
      if (!res.success) {
        showToast(`Variant sync failed: ${res.error}`);
        await refreshProducts();
        return res;
      }
      await refreshProducts();
    }

    return { success: true };
  };

  // Batch save variants for a product
  const updateProductVariants = async (
    productId: string,
    variantUpdates: { id: string; weight?: string; price: number; originalPrice?: number; stock: number }[]
  ): Promise<{ success: boolean; error?: string }> => {
    // Optimistic local state update
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updateMap = new Map(variantUpdates.map((u) => [u.id, u]));
        const updated = p.variants.map((v) => {
          const upd = updateMap.get(v.id);
          if (!upd) return v;
          return {
            ...v,
            weight: upd.weight ? upd.weight.trim() : v.weight,
            price: Math.round(upd.price),
            originalPrice: upd.originalPrice !== undefined ? Math.round(upd.originalPrice) : undefined,
            stock: Math.max(0, Math.round(upd.stock)),
          };
        });
        return {
          ...p,
          variants: sortVariantsByWeight(updated),
        };
      })
    );

    // Sync active cart
    setCart((prev) =>
      prev.map((item) => {
        const upd = variantUpdates.find((u) => u.id === item.variantId);
        if (upd) {
          return {
            ...item,
            variantWeight: upd.weight ? upd.weight.trim() : item.variantWeight,
            price: Math.round(upd.price),
            quantity: Math.min(item.quantity, Math.max(1, Math.round(upd.stock))),
          };
        }
        return item;
      })
    );

    if (isSupabaseConfigured) {
      try {
        const promises = variantUpdates.map((v) =>
          adminUpdateVariant(v.id, {
            weight: v.weight,
            price: v.price,
            original_price: v.originalPrice ?? null,
            stock: v.stock,
          })
        );
        const results = await Promise.all(promises);
        const failed = results.find((r) => !r.success);
        if (failed) {
          await refreshProducts();
          return { success: false, error: failed.error };
        }
      } catch (err: any) {
        await refreshProducts();
        return { success: false, error: err?.message || 'Failed to update database' };
      }
    }

    return { success: true };
  };

  // Product primary image update
  const updateProductImage = async (productId: string, newImageUrl: string) => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;

    // Optimistic local state update
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const otherImages = p.images ? p.images.slice(1) : [];
        return {
          ...p,
          images: [trimmed, ...otherImages],
        };
      })
    );

    // Keep active cart items synchronized with the new image
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, image: trimmed } : item
      )
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdateProductImageUrl(productId, trimmed);
      if (!res.success) {
        showToast(`Image update failed: ${res.error}`);
        await refreshProducts();
      } else {
        showToast('Product image updated across catalog');
      }
    }
  };

  const getProductBySlug = (slug: string) => {
    return products.find((p) => p.slug === slug && (isAdmin || p.isActive !== false));
  };

  // Cart operations
  const addToCart = (product: Product, variant: ProductVariant, quantity: number) => {
    if (variant.stock <= 0) {
      showToast(`${product.name} (${variant.weight}) is currently out of stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        const targetQty = existing.quantity + quantity;
        const finalQty = Math.min(targetQty, variant.stock);
        return prev.map((item) => (item.variantId === variant.id ? { ...item, quantity: finalQty } : item));
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantWeight: variant.weight,
          price: variant.price,
          quantity: Math.min(quantity, variant.stock),
          image: product.images[0] || '',
          slug: product.slug,
        },
      ];
    });

    showToast(`Added ${product.name} (${variant.weight}) to your cart.`);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    // Check max stock
    let maxStock = 999;
    for (const p of products) {
      const v = p.variants.find((v) => v.id === variantId);
      if (v) {
        maxStock = v.stock;
        break;
      }
    }

    setCart((prev) =>
      prev.map((item) =>
        item.variantId === variantId ? { ...item, quantity: Math.min(quantity, maxStock) } : item
      )
    );
  };

  const removeFromCart = (variantId: string) => {
    const itemToRemove = cart.find((i) => i.variantId === variantId);
    if (!itemToRemove) return undefined;

    setCart((prev) => prev.filter((i) => i.variantId !== variantId));

    showToast(`Removed ${itemToRemove.productName}`, 'Undo', () => {
      restoreCartItem(itemToRemove);
    });

    return itemToRemove;
  };

  const restoreCartItem = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
    showToast(`Restored ${item.productName}`);
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cart]);

  const deliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= 5000 ? 0 : 450;
  }, [cart, cartSubtotal]);

  const cartTotal = useMemo(() => {
    return cartSubtotal + deliveryFee;
  }, [cartSubtotal, deliveryFee]);

  const itemCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  }, [cart]);

  // Create Order via Supabase atomic place_order RPC with fallback
  const createOrder = async (
    orderData: Omit<Order, 'id' | 'createdAt' | 'waybill' | 'timeline' | 'estimatedArrival' | 'status'>
  ): Promise<{ success: boolean; order?: Order; error?: string }> => {
    if (isSupabaseConfigured) {
      let effectiveUserId = customerId;
      if (!effectiveUserId && supabase) {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user?.id) {
            effectiveUserId = user.id;
          }
        } catch {}
      }

      const rpcItems = orderData.items.map((i) => ({
        variant_id: i.variantId,
        quantity: i.quantity,
      }));

      const rpcRes = await placeOrderRpc({
        customer_name: orderData.customer.name,
        customer_phone: orderData.customer.phone,
        customer_email: orderData.customer.email,
        shipping_street: orderData.shippingAddress.street,
        shipping_city: orderData.shippingAddress.city,
        shipping_district: orderData.shippingAddress.district,
        shipping_postal: orderData.shippingAddress.postalCode,
        landmark: orderData.shippingAddress.landmark,
        payment_method: orderData.paymentMethod,
        items: rpcItems,
        order_notes: orderData.orderNotes,
        gift_note: orderData.giftNote,
        user_id: effectiveUserId || undefined,
      });

      if (!rpcRes.success || !rpcRes.order_id) {
        return {
          success: false,
          error: rpcRes.error || 'Failed to place order. Please review stock availability.',
        };
      }

      const orderId = rpcRes.order_id;
      const waybill = rpcRes.waybill || `CLN-${Math.floor(10000000 + Math.random() * 90000000)}-LK`;
      const now = new Date();
      const formattedDate = `${now.getDate()} ${now.toLocaleString('default', { month: 'short' })}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

      const newOrder: Order = {
        ...orderData,
        id: orderId,
        userId: effectiveUserId || undefined,
        createdAt: formattedDate,
        status: (rpcRes.status as OrderStatus) || 'placed',
        subtotal: rpcRes.subtotal ?? orderData.subtotal,
        deliveryFee: rpcRes.delivery_fee ?? orderData.deliveryFee,
        total: rpcRes.total ?? orderData.total,
        waybill,
        estimatedArrival: 'In 1-2 business days',
        timeline: [
          {
            status: 'placed',
            title: 'Order Placed',
            timestamp: formattedDate,
            description: 'Web checkout verified & tokenized',
            completed: true,
          },
          {
            status: 'confirmed',
            title: 'Order Confirmed',
            timestamp: 'Scheduled batch check',
            description: orderData.paymentMethod === 'cod' ? 'Payment due on delivery' : 'Awaiting payment verification',
            completed: orderData.paymentMethod === 'cod',
          },
          {
            status: 'packed',
            title: 'Small-Batch Packed',
            timestamp: 'Pending queue',
            description: 'Aroma-sealed foil packaging',
            completed: false,
          },
          {
            status: 'dispatched',
            title: 'Dispatched & In Transit',
            timestamp: 'Scheduled within 24h',
            description: 'Pronto Tracked Courier handover',
            completed: false,
          },
          {
            status: 'delivered',
            title: 'Delivered',
            timestamp: 'Estimated 24-48h',
            description: 'Recipient signature at address',
            completed: false,
          },
        ],
      };

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        if (effectiveUserId) {
          try {
            localStorage.setItem(`ceylon_crunch_orders_${effectiveUserId}`, JSON.stringify(next));
          } catch {}
        } else {
          try {
            localStorage.setItem('ceylon_crunch_guest_orders', JSON.stringify(next));
          } catch {}
        }
        return next;
      });

      // Auto-populate patron profile & address if not present
      if (!patronProfile.name) {
        updatePatronProfile({
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          email: orderData.customer.email || '',
          city: orderData.shippingAddress.city,
          district: orderData.shippingAddress.district,
        });
      }
      if (savedAddresses.length === 0) {
        addSavedAddress({
          label: 'Home',
          recipientName: orderData.customer.name,
          phone: orderData.customer.phone,
          street: orderData.shippingAddress.street,
          landmark: orderData.shippingAddress.landmark,
          city: orderData.shippingAddress.city,
          district: orderData.shippingAddress.district,
          postalCode: orderData.shippingAddress.postalCode,
          isDefault: true,
        });
      }

      clearCart();
      // Instantly refresh products to reflect decremented stock in local UI
      refreshProducts();

      return { success: true, order: newOrder };
    }

    return { success: false, error: 'Database connection is not configured.' };
  };

  // Update order status (Admin)
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;

        const updatedTimeline = order.timeline.map((step) => {
          if (step.status === status) {
            return { ...step, completed: true, timestamp: 'Updated just now' };
          }
          return step;
        });

        return {
          ...order,
          status,
          timeline: updatedTimeline,
        };
      })
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdateOrderStatus(orderId, status);
      if (!res.success) {
        showToast(`Failed to update order status: ${res.error}`);
        await refreshOrders();
      }
    }
  };

  // Update order payment status (Admin)
  const updateOrderPaymentStatus = async (orderId: string, paymentStatus: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, paymentStatus } : order))
    );

    if (isSupabaseConfigured) {
      const res = await adminUpdatePaymentStatus(orderId, paymentStatus);
      if (!res.success) {
        showToast(`Failed to update payment status: ${res.error}`);
        await refreshOrders();
      }
    }
  };

  // Upload order payment slip (Customer)
  const uploadOrderSlip = async (orderId: string, slipDataUrl: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, paymentSlipUrl: slipDataUrl, paymentStatus: 'pending' } : order
      )
    );
    showToast('Payment slip uploaded successfully! Roasters notified.');

    if (isSupabaseConfigured && supabase) {
      try {
        const res = await fetch(slipDataUrl);
        const blob = await res.blob();
        const uploadedUrl = await uploadPaymentSlip(orderId, blob);
        if (uploadedUrl) {
          await supabase
            .from('orders')
            .update({
              payment_slip_url: uploadedUrl,
              payment_status: 'pending',
              updated_at: new Date().toISOString(),
            })
            .eq('id', orderId);
        }
      } catch (err) {
        console.warn('Error uploading payment slip to Supabase:', err);
      }
    }
  };

  // Lookup order
  const lookupOrder = (orderNumber: string, phone: string): Order | undefined => {
    const cleanOrderNumber = orderNumber.trim().toUpperCase().replace('#', '');
    const cleanTargetPhone = normalizePhone(phone);

    return orders.find((o) => {
      const matchId = o.id.toUpperCase() === cleanOrderNumber || o.id.toUpperCase() === `CC-${cleanOrderNumber}`;
      const matchPhone = normalizePhone(o.customer.phone) === cleanTargetPhone;
      return matchId && matchPhone;
    });
  };

  // Reviews
  const addReview = (productId: string, review: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'Just now',
    };
    setReviews((prev) => ({
      ...prev,
      [productId]: [newReview, ...(prev[productId] || [])],
    }));

    // Update product rating and review count
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const currentList = reviews[productId] || [];
        const allRatings = [newReview.rating, ...currentList.map((r) => r.rating)];
        const avg = parseFloat((allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1));
        return {
          ...p,
          rating: avg,
          reviewCount: p.reviewCount + 1,
        };
      })
    );

    showToast('Thank you! Your review has been published.');

    if (isSupabaseConfigured) {
      saveReviewToSupabase({
        product_id: productId,
        author: newReview.author,
        location: newReview.location,
        rating: newReview.rating,
        comment: newReview.comment,
        verified: newReview.verified,
        is_approved: true,
      }).catch((err) => console.warn('Supabase review sync error:', err));
    }
  };

  // Inquiries
  const addInquiry = (inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>) => {
    const newInquiry: ContactInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toLocaleString(),
    };
    setInquiries((prev) => [newInquiry, ...prev]);
    showToast('Inquiry sent! Our Colombo concierge will reply promptly.');

    if (isSupabaseConfigured) {
      saveInquiryToSupabase({
        name: newInquiry.name,
        email: newInquiry.email,
        phone: newInquiry.phone,
        subject: newInquiry.subject,
        message: newInquiry.message,
      }).catch((err) => console.warn('Supabase inquiry sync error:', err));
    }
  };

  // Newsletter state & handlers
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([
    { id: 'sub-1', email: 'kavinda.perera@gmail.com', active: true, createdAt: '2026-03-12' },
    { id: 'sub-2', email: 'nadeesha.fernando@yahoo.com', active: true, createdAt: '2026-03-18' },
    { id: 'sub-3', email: 'rashmika.silva@outlook.com', active: true, createdAt: '2026-03-24' },
    { id: 'sub-4', email: 'dilshan.jayasinghe@ceyloncrunch.lk', active: false, createdAt: '2026-04-02' },
    { id: 'sub-5', email: 'anuki.de.mel@gmail.com', active: true, createdAt: '2026-04-10' },
  ]);

  const refreshSubscribers = async () => {
    if (!isSupabaseConfigured) return;
    const dbSubs = await adminFetchNewsletter();
    if (dbSubs && dbSubs.length > 0) {
      setSubscribers(
        dbSubs.map((s) => ({
          id: s.id,
          email: s.email,
          active: s.active,
          createdAt: s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Recent',
        }))
      );
    }
  };

  const toggleSubscriber = async (id: string, active: boolean) => {
    setSubscribers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !active } : s))
    );
    if (isSupabaseConfigured) {
      await adminToggleNewsletterSubscriber(id, !active);
    }
    showToast(!active ? 'Subscriber reactivated' : 'Subscriber unsubscribed');
  };

  const deleteSubscriber = async (id: string) => {
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
    if (isSupabaseConfigured) {
      await adminDeleteNewsletterSubscriber(id);
    }
    showToast('Subscriber removed');
  };

  const createProduct = async (payload: {
    name: string;
    subtitle?: string;
    category: any;
    badge?: string;
    badgeColor?: string;
    rating?: number;
    reviewCount?: number;
    origin?: string;
    roastStyle?: string;
    images: string[];
    description: string;
    extendedAbout?: string[];
    ingredients?: string;
    storage?: string;
    shelfLife?: string;
    allergenNotice?: string;
    isFeatured?: boolean;
    price: number;
    originalPrice?: number;
    stock: number;
    weight?: string;
    variants?: Array<{ weight: string; price: number; originalPrice?: number; stock?: number }>;
  }): Promise<{ success: boolean; error?: string }> => {
    const rawVariants = payload.variants && payload.variants.length > 0
      ? payload.variants
      : [{ weight: payload.weight || '250g', price: payload.price, originalPrice: payload.originalPrice, stock: payload.stock }];

    const sortedVariants = sortVariantsByWeight(
      rawVariants.filter((v) => v.weight && v.weight.trim()).map((v) => ({
        weight: v.weight.trim(),
        price: Math.round(v.price),
        originalPrice: v.originalPrice !== undefined ? Math.round(v.originalPrice) : undefined,
        stock: v.stock !== undefined ? Math.max(0, Math.round(v.stock)) : 50,
      }))
    );

    if (isSupabaseConfigured) {
      const res = await adminCreateProduct({
        name: payload.name,
        subtitle: payload.subtitle,
        category: payload.category,
        badge: payload.badge,
        badge_color: payload.badgeColor,
        rating: payload.rating,
        review_count: payload.reviewCount,
        origin: payload.origin,
        roast_style: payload.roastStyle,
        images: payload.images,
        description: payload.description,
        extended_about: payload.extendedAbout,
        ingredients: payload.ingredients,
        storage: payload.storage,
        shelf_life: payload.shelfLife,
        allergen_notice: payload.allergenNotice,
        is_featured: payload.isFeatured,
        price: payload.price,
        original_price: payload.originalPrice,
        stock: payload.stock,
        weight: sortedVariants[0]?.weight || '250g',
        variants: sortedVariants,
      });

      if (!res.success) {
        return { success: false, error: res.error };
      }

      await refreshProducts();
      return { success: true };
    }

    // Local state fallback
    const newId = `prod-${Date.now()}`;
    const newProduct: Product = {
      id: newId,
      slug: payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(100 + Math.random() * 900),
      name: payload.name,
      subtitle: payload.subtitle || '',
      category: payload.category,
      badge: payload.badge,
      badgeColor: payload.badgeColor,
      origin: payload.origin || 'Ceylon, Sri Lanka',
      roastStyle: payload.roastStyle || 'Artisan Roasted',
      rating: payload.rating !== undefined ? payload.rating : 5.0,
      reviewCount: payload.reviewCount !== undefined ? payload.reviewCount : 0,
      images: payload.images && payload.images.length > 0
        ? payload.images.filter((img) => img && img.trim() && img !== '/img/product-1.jpg' && !img.includes('photo-1549488344'))
        : [],
      description: payload.description,
      extendedAbout: payload.extendedAbout || [],
      ingredients: payload.ingredients || '',
      storage: payload.storage || 'Store in a cool dry place',
      shelfLife: payload.shelfLife || '6 months',
      allergenNotice: payload.allergenNotice || '',
      isFeatured: payload.isFeatured || false,
      pairsWithIds: [],
      variants: sortedVariants.map((v, i) => ({
        id: `var-${Date.now()}-${i}`,
        weight: v.weight,
        price: v.price,
        originalPrice: v.originalPrice,
        stock: v.stock,
      })),
    };

    const newSlug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    unrecordDeletedProductIdentifier(newSlug, newProduct.id);

    setProducts((prev) => [newProduct, ...prev]);
    return { success: true };
  };

  const updateProductDetails = async (
    productId: string,
    updates: {
      name?: string;
      subtitle?: string;
      category?: any;
      badge?: string;
      badgeColor?: string;
      rating?: number;
      reviewCount?: number;
      origin?: string;
      roastStyle?: string;
      description?: string;
      extendedAbout?: string[];
      ingredients?: string;
      storage?: string;
      isFeatured?: boolean;
      images?: string[];
      isActive?: boolean;
    }
  ): Promise<{ success: boolean; error?: string }> => {
    const prod = products.find((p) => p.id === productId);
    const prodSlug = prod?.slug || (productId.startsWith('prod-') ? productId.replace(/^prod-/, '') : productId);

    if (updates.badgeColor !== undefined) {
      saveBadgeColorLocally([productId, prodSlug], updates.badgeColor);
    }

    // Optimistic local state update
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          name: updates.name !== undefined ? updates.name : p.name,
          subtitle: updates.subtitle !== undefined ? updates.subtitle : p.subtitle,
          category: updates.category !== undefined ? updates.category : p.category,
          badge: updates.badge !== undefined ? (updates.badge || undefined) : p.badge,
          badgeColor: updates.badgeColor !== undefined ? updates.badgeColor : p.badgeColor,
          rating: updates.rating !== undefined ? updates.rating : p.rating,
          reviewCount: updates.reviewCount !== undefined ? updates.reviewCount : p.reviewCount,
          origin: updates.origin !== undefined ? updates.origin : p.origin,
          roastStyle: updates.roastStyle !== undefined ? updates.roastStyle : p.roastStyle,
          description: updates.description !== undefined ? updates.description : p.description,
          extendedAbout: updates.extendedAbout !== undefined ? updates.extendedAbout : p.extendedAbout,
          ingredients: updates.ingredients !== undefined ? updates.ingredients : p.ingredients,
          storage: updates.storage !== undefined ? updates.storage : p.storage,
          isFeatured: updates.isFeatured !== undefined ? updates.isFeatured : p.isFeatured,
          images: updates.images !== undefined ? updates.images : p.images,
          isActive: updates.isActive !== undefined ? updates.isActive : p.isActive,
        };
      });
      try {
        localStorage.setItem('ceylon_crunch_db_products', JSON.stringify(next));
      } catch {}
      return next;
    });

    if (isSupabaseConfigured) {
      const res = await adminUpdateProductDetails(productId, {
        name: updates.name,
        subtitle: updates.subtitle,
        category: updates.category,
        badge: updates.badge,
        badge_color: updates.badgeColor,
        rating: updates.rating,
        review_count: updates.reviewCount,
        origin: updates.origin,
        roast_style: updates.roastStyle,
        description: updates.description,
        extended_about: updates.extendedAbout,
        ingredients: updates.ingredients,
        storage: updates.storage,
        is_featured: updates.isFeatured,
        images: updates.images,
        is_active: updates.isActive,
      }, prodSlug);
      if (!res.success) {
        await refreshProducts();
        return { success: false, error: res.error };
      }
    }

    return { success: true };
  };

  const toggleProductVisibility = async (
    productId: string,
    isActive: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    const prod = products.find((p) => p.id === productId);
    const prodSlug = prod?.slug || (productId.startsWith('prod-') ? productId.replace(/^prod-/, '') : productId);

    // Optimistic local state update
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isActive } : p))
    );

    if (isSupabaseConfigured) {
      const res = await adminToggleProductActive(productId, isActive, prodSlug);
      if (!res.success) {
        showToast(`Visibility update failed: ${res.error}`);
        await refreshProducts();
        return { success: false, error: res.error };
      }

      // Update cached products in localStorage
      try {
        const cached = localStorage.getItem('ceylon_crunch_db_products');
        if (cached) {
          const parsed = JSON.parse(cached) as Product[];
          const updated = parsed.map((p) => (p.id === productId ? { ...p, isActive } : p));
          localStorage.setItem('ceylon_crunch_db_products', JSON.stringify(updated));
        }
      } catch {}
    }

    showToast(
      isActive
        ? 'Product is now visible on storefront.'
        : 'Product is now hidden from storefront.'
    );
    return { success: true };
  };

  const deleteProduct = async (productId: string): Promise<{ success: boolean; error?: string }> => {
    const prod = products.find((p) => p.id === productId);
    const prodSlug = prod?.slug || (productId.startsWith('prod-') ? productId.replace(/^prod-/, '') : productId);
    const prodName = prod?.name;

    // Optimistically remove from state
    setProducts((prev) => prev.filter((p) => p.id !== productId && p.slug !== prodSlug));
    // Persist deleted identifier locally so it never resurrects from INITIAL_PRODUCTS or on refresh
    recordDeletedProductIdentifier(productId, prodSlug, prod?.id);

    if (isSupabaseConfigured) {
      const res = await adminDeleteProduct(productId, prodSlug, prodName);
      if (!res.success) {
        unrecordDeletedProductIdentifier(productId, prodSlug, prod?.id);
        await refreshProducts();
        return { success: false, error: res.error };
      }

      // Re-cache updated catalog in localStorage
      try {
        const cached = localStorage.getItem('ceylon_crunch_db_products');
        if (cached) {
          const parsed = JSON.parse(cached) as Product[];
          const updated = parsed.filter((p) => p.id !== productId && p.slug !== prodSlug);
          localStorage.setItem('ceylon_crunch_db_products', JSON.stringify(updated));
        }
      } catch {}
    }
    return { success: true };
  };

  // Admin login via Supabase Auth & public.admins table verification
  const loginAdmin = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: 'Database connection is not configured.' };
    }
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error || !data.user) {
        return { success: false, error: error?.message || 'Authentication failed' };
      }

      // Check that this user exists in public.admins
      const { data: adminRow, error: adminErr } = await supabase
        .from('admins')
        .select('role')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        setIsAdmin(false);
        setAdminEmail(null);
        return {
          success: false,
          error: 'Access denied: Your account does not have administrator privileges.',
        };
      }

      setIsAdmin(true);
      setAdminEmail(data.user.email || null);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Unexpected login error' };
    }
  };

  const logoutAdmin = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('SignOut error:', err);
      }
    }
    clearCustomerData();
    setIsAdmin(false);
    setAdminEmail(null);
  };

  // Customer Login, Signup, and Logout
  const loginCustomer = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: 'Database service is offline.' };
    }
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return { success: false, error: error.message };
      }
      if (data.user) {
        const uid = data.user.id;
        setCustomerId(uid);
        setCustomerEmail(data.user.email || null);
        try {
          localStorage.setItem('ceylon_crunch_active_user_id', uid);
          if (data.user.email) {
            localStorage.setItem('ceylon_crunch_active_user_email', data.user.email);
          }
        } catch {}

        await syncCustomerData(uid, data.user);
        return { success: true };
      }
      return { success: false, error: 'No user data received.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Login failed.' };
    }
  };

  const signupCustomer = async (
    email: string,
    password: string,
    name?: string,
    phone?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: 'Database service is offline.' };
    }
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name?.trim() || '',
            phone: phone?.trim() || '',
          },
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
      if (data.user) {
        const uid = data.user.id;
        setCustomerId(uid);
        setCustomerEmail(data.user.email || null);
        try {
          localStorage.setItem('ceylon_crunch_active_user_id', uid);
          if (data.user.email) {
            localStorage.setItem('ceylon_crunch_active_user_email', data.user.email);
          }
        } catch {}

        if (name?.trim() || phone?.trim() || data.user.email) {
          updatePatronProfile({
            email: data.user.email || undefined,
            ...(name?.trim() ? { name: name.trim() } : {}),
            ...(phone?.trim() ? { phone: phone.trim() } : {}),
          });
        }

        await syncCustomerData(uid, data.user);
        return { success: true };
      }
      return { success: false, error: 'Registration failed.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Registration failed.' };
    }
  };

  const logoutCustomer = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Customer signOut error:', err);
      }
    }
    clearCustomerData();
    setIsAdmin(false);
    setAdminEmail(null);
  };

  // Patron Profile & Address methods
  const updatePatronProfile = (data: Partial<CustomerProfile>) => {
    setPatronProfile((prev) => {
      const updated = { ...prev, ...data };
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_patron_profile_${customerId}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });

    if (isSupabaseConfigured && customerId) {
      upsertCustomerProfile({
        name: data.name,
        phone: data.phone,
        email: data.email,
        city: data.city,
        district: data.district,
        dietary_preferences: data.dietaryPreferences,
        loyalty_tier: data.loyaltyTier,
      }).catch(console.warn);
    }
  };

  const addSavedAddress = (addressData: Omit<SavedAddress, 'id'>): SavedAddress => {
    const tempId = `addr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newAddress: SavedAddress = {
      ...addressData,
      id: tempId,
      userId: customerId || undefined,
      isDefault: savedAddresses.length === 0 ? true : addressData.isDefault,
    };
    setSavedAddresses((prev) => {
      let updated = prev;
      if (newAddress.isDefault) {
        updated = prev.map((a) => ({ ...a, isDefault: false }));
      }
      const finalAddresses = [newAddress, ...updated];
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_saved_addresses_${customerId}`, JSON.stringify(finalAddresses));
        } catch {}
      }
      return finalAddresses;
    });

    if (isSupabaseConfigured && customerId) {
      saveCustomerAddress({
        user_id: customerId,
        label: newAddress.label,
        recipient_name: newAddress.recipientName,
        phone: newAddress.phone,
        street: newAddress.street,
        landmark: newAddress.landmark || null,
        city: newAddress.city,
        district: newAddress.district,
        postal_code: newAddress.postalCode || null,
        is_default: newAddress.isDefault,
      }).then((res) => {
        if (res.success && res.data) {
          setSavedAddresses((prev) => {
            const updated = prev.map((a) => (a.id === tempId ? { ...a, id: res.data!.id } : a));
            try {
              localStorage.setItem(`ceylon_crunch_saved_addresses_${customerId}`, JSON.stringify(updated));
            } catch {}
            return updated;
          });
        }
      }).catch(console.warn);
    }

    return newAddress;
  };

  const updateSavedAddress = (id: string, addressData: Partial<SavedAddress>) => {
    setSavedAddresses((prev) => {
      let updated = prev.map((a) => (a.id === id ? { ...a, ...addressData } : a));
      if (addressData.isDefault) {
        updated = updated.map((a) => (a.id === id ? { ...a, isDefault: true } : { ...a, isDefault: false }));
      }
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_saved_addresses_${customerId}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });

    if (isSupabaseConfigured && customerId) {
      updateCustomerAddress(id, {
        label: addressData.label,
        recipient_name: addressData.recipientName,
        phone: addressData.phone,
        street: addressData.street,
        landmark: addressData.landmark,
        city: addressData.city,
        district: addressData.district,
        postal_code: addressData.postalCode,
        is_default: addressData.isDefault,
      }).catch(console.warn);
    }
  };

  const deleteSavedAddress = (id: string) => {
    setSavedAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0].isDefault = true;
      }
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_saved_addresses_${customerId}`, JSON.stringify(remaining));
        } catch {}
      }
      return remaining;
    });

    if (isSupabaseConfigured && customerId) {
      deleteCustomerAddress(id).catch(console.warn);
    }
  };

  const setDefaultAddress = (id: string) => {
    setSavedAddresses((prev) => {
      const updated = prev.map((a) => ({ ...a, isDefault: a.id === id }));
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_saved_addresses_${customerId}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });

    if (isSupabaseConfigured && customerId) {
      updateCustomerAddress(id, { is_default: true }).catch(console.warn);
    }
  };

  // Wishlist methods
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_wishlist_${customerId}`, JSON.stringify(next));
        } catch {}
        if (isSupabaseConfigured) {
          if (exists) {
            removeCustomerWishlistItem(productId).catch(console.warn);
          } else {
            addCustomerWishlistItem(productId).catch(console.warn);
          }
        }
      }
      return next;
    });
  };

  const isWishlisted = (productId: string): boolean => {
    return wishlist.includes(productId);
  };

  const clearWishlist = () => {
    const oldWishlist = [...wishlist];
    setWishlist([]);
    if (customerId) {
      try {
        localStorage.removeItem(`ceylon_crunch_wishlist_${customerId}`);
      } catch {}
      if (isSupabaseConfigured) {
        for (const pid of oldWishlist) {
          removeCustomerWishlistItem(pid).catch(console.warn);
        }
      }
    }
  };

  // Link Order to Profile
  const linkOrderToProfile = (order: Order) => {
    const linkedOrder: Order = {
      ...order,
      userId: customerId || order.userId || undefined,
    };
    setOrders((prev) => {
      if (prev.some((o) => o.id === order.id)) {
        return prev.map((o) => (o.id === order.id ? { ...o, userId: customerId || o.userId } : o));
      }
      const updated = [linkedOrder, ...prev];
      if (customerId) {
        try {
          localStorage.setItem(`ceylon_crunch_orders_${customerId}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });

    if (isSupabaseConfigured && customerId && order.customer?.phone) {
      linkCustomerOrderRpc(order.id, order.customer.phone).catch(console.warn);
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        isLoadingProducts,
        refreshProducts,
        updateProductStock,
        updateProductVariantPrice,
        updateProductVariantOriginalPrice,
        updateProductVariantWeight,
        saveProductVariants,
        updateProductVariants,
        updateProductImage,
        getProductBySlug,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        restoreCartItem,
        clearCart,
        giftNote,
        setGiftNote,
        cartSubtotal,
        deliveryFee,
        cartTotal,
        itemCount,
        orders,
        refreshOrders,
        createOrder,
        updateOrderStatus,
        updateOrderPaymentStatus,
        uploadOrderSlip,
        lookupOrder,
        linkOrderToProfile,
        patronProfile,
        updatePatronProfile,
        savedAddresses,
        addSavedAddress,
        updateSavedAddress,
        deleteSavedAddress,
        setDefaultAddress,
        wishlist,
        toggleWishlist,
        isWishlisted,
        clearWishlist,
        reviews,
        addReview,
        inquiries,
        refreshInquiries,
        addInquiry,
        toast,
        showToast,
        hideToast,
        customerId,
        customerEmail,
        isCustomerLoggedIn: Boolean(customerEmail),
        loginCustomer,
        signupCustomer,
        logoutCustomer,
        createProduct,
        updateProductDetails,
        toggleProductVisibility,
        deleteProduct,
        subscribers,
        refreshSubscribers,
        toggleSubscriber,
        deleteSubscriber,
        storefrontConfig,
        refreshStorefrontConfig,
        updateStorefrontConfig,
        resetStorefrontConfigSection,
        isAdmin,
        isAdminLoading,
        adminEmail,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
};
