import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  Plus,
  ArrowLeft,
  Upload,
  X,
  Sparkles,
} from 'lucide-react';
import { Product, ProductVariant, sortVariantsByWeight, resolveAdminBadgeColor, formatRs } from '../../data/products';
import {
  ProductGuide,
  ProductGuideSectionKey,
  getProductGuide,
  parseNutritionBreakdown,
  formatNutritionFromRows,
  encodeGuideIntoExtendedAbout,
  saveProductGuideLocally,
} from '../../data/productGuides';
import { fileToOptimizedDataUrl } from '../../lib/supabase';

interface ProductsTabProps {
  products: Product[];
  onCreateProduct: (payload: {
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
  onUpdateProductDetails: (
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
  onUpdateVariant: (
    productId: string,
    variantId: string,
    price: number,
    originalPrice?: number,
    stock?: number,
    weight?: string
  ) => Promise<void>;
  onSaveProductVariants?: (
    productId: string,
    variants: Array<{ id?: string; weight: string; price: number; originalPrice?: number; stock?: number }>
  ) => Promise<{ success: boolean; error?: string }>;
  onDeleteProduct: (productId: string) => Promise<{ success: boolean; error?: string }>;
  onUploadImage: (productId: string, file: File) => Promise<{ success: boolean; url?: string; error?: string }>;
  onToggleProductVisibility?: (productId: string, isActive: boolean) => Promise<{ success: boolean; error?: string }>;
  showToast: (msg: string) => void;
  isAddModalOpen?: boolean;
  onCloseAddModal?: () => void;
}

interface VariantRow {
  id?: string;
  weight: string;
  price: string;
  originalPrice?: number;
  stock?: number;
}

export const ADMIN_PRODUCT_CATEGORIES = [
  { slug: 'nuts', name: 'Nuts' },
  { slug: 'dried-fruits', name: 'Dried Fruits' },
  { slug: 'dates', name: 'Dates' },
  { slug: 'seeds', name: 'Seeds & Grains' },
  { slug: 'exotic-nuts', name: 'Exotic Nuts' },
  { slug: 'spices', name: 'Whole Spices' },
  { slug: 'gifts-hampers', name: 'Curated Hampers' },
  { slug: 'healthy-snacks', name: 'Healthy Snacks' },
  { slug: 'honey', name: 'Honey' },
  { slug: 'tea-coffee', name: 'Tea & Coffee' },
  { slug: 'chocolates', name: 'Chocolates' },
  { slug: 'gourmia-products', name: 'Gourmia Products' },
];

export const ProductsTab: React.FC<ProductsTabProps> = ({
  products,
  onCreateProduct,
  onUpdateProductDetails,
  onUpdateVariant,
  onSaveProductVariants,
  onDeleteProduct,
  onUploadImage,
  onToggleProductVisibility,
  showToast,
  isAddModalOpen = false,
  onCloseAddModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Edit / Add View State
  const [isFormOpen, setIsFormOpen] = useState(isAddModalOpen);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handleToggleHide = async (productId: string, productName: string, currentIsActive: boolean) => {
    const newIsActive = !currentIsActive;
    if (onToggleProductVisibility) {
      await onToggleProductVisibility(productId, newIsActive);
    } else {
      showToast(newIsActive ? `"${productName}" is now visible on storefront.` : `"${productName}" is now hidden from storefront.`);
    }
  };

  // 1. Basic Info Fields
  const [name, setName] = useState('Roasted Cashews');
  const [slug, setSlug] = useState('roasted-cashews');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<string>('nuts');
  const [description, setDescription] = useState(
    'Golden-roasted to perfection, our cashews are slow-roasted in small batches over measured heat.'
  );

  // 2. Product Image
  const [imageUrl, setImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 3. Variants State
  const [variants, setVariants] = useState<VariantRow[]>([
    { weight: '100g', price: '' },
    { weight: '250g', price: '' },
    { weight: '500g', price: '' },
    { weight: '1KG', price: '' },
  ]);

  // 4. Badge & Visibility State
  const [badgeText, setBadgeText] = useState('Bestseller');
  const [badgeColor, setBadgeColor] = useState('Green (Bestseller)');
  const [rating, setRating] = useState('4.8');
  const [reviewCount, setReviewCount] = useState('142');
  const [isActive, setIsActive] = useState(true);

  // 5. Accordion Guide State (Health Benefits, Usage & Serving, Nutrition, Storage & Allergen)
  const [healthBenefitsText, setHealthBenefitsText] = useState('');
  const [richIn, setRichIn] = useState('');
  const [howToEnjoy, setHowToEnjoy] = useState('');
  const [recommendedPortion, setRecommendedPortion] = useState('');
  const [bestFor, setBestFor] = useState('');
  const [nutritionServingLabel, setNutritionServingLabel] = useState('per 100 g');
  const [nutritionRows, setNutritionRows] = useState<Array<{ nutrient: string; amount: string }>>([
    { nutrient: '', amount: '' },
  ]);
  const [nutritionSummaryText, setNutritionSummaryText] = useState('');
  const [guideStorage, setGuideStorage] = useState('');
  const [whoItsFor, setWhoItsFor] = useState('');
  const [goodToKnow, setGoodToKnow] = useState('');
  const [hiddenGuideSections, setHiddenGuideSections] = useState<ProductGuideSectionKey[]>([]);

  const isGuideSectionHidden = (key: ProductGuideSectionKey) =>
    hiddenGuideSections.includes(key);

  const toggleHiddenGuideSection = (key: ProductGuideSectionKey) => {
    setHiddenGuideSections((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const renderSectionHideToggle = (key: ProductGuideSectionKey) => {
    const hidden = isGuideSectionHidden(key);
    return (
      <label
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer select-none ${
          hidden
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
        }`}
      >
        <input
          type="checkbox"
          checked={hidden}
          onChange={() => toggleHiddenGuideSection(key)}
          className="w-3.5 h-3.5 rounded accent-rose-600 cursor-pointer"
        />
        <span>{hidden ? 'Hidden' : 'Hide'}</span>
      </label>
    );
  };

  const loadGuideIntoForm = (guide: ProductGuide) => {
    setHealthBenefitsText((guide.healthBenefits || []).join('\n'));
    setRichIn(guide.richIn || '');
    setHowToEnjoy(guide.howToEnjoy || '');
    setRecommendedPortion(guide.recommendedPortion || '');
    setBestFor(guide.bestFor || '');
    const parsedNutrition = parseNutritionBreakdown(guide.nutrition || '');
    setNutritionServingLabel(parsedNutrition.servingLabel || 'per 100 g');
    if (parsedNutrition.rows.length > 0) {
      setNutritionRows(parsedNutrition.rows);
      setNutritionSummaryText('');
    } else {
      setNutritionRows([{ nutrient: '', amount: '' }]);
      setNutritionSummaryText(parsedNutrition.rawText || '');
    }
    setGuideStorage(guide.storage || '');
    setWhoItsFor(guide.whoItsFor || '');
    setGoodToKnow(guide.goodToKnow || '');
    setHiddenGuideSections(Array.isArray(guide.hiddenSections) ? guide.hiddenSections : []);
  };

  const resetGuideForm = () => {
    setHealthBenefitsText('');
    setRichIn('');
    setHowToEnjoy('');
    setRecommendedPortion('');
    setBestFor('');
    setNutritionServingLabel('per 100 g');
    setNutritionRows([{ nutrient: '', amount: '' }]);
    setNutritionSummaryText('');
    setGuideStorage('');
    setWhoItsFor('');
    setGoodToKnow('');
    setHiddenGuideSections([]);
  };

  React.useEffect(() => {
    if (isAddModalOpen) {
      handleOpenCreate();
    }
  }, [isAddModalOpen]);

  // Categories list for filter bar
  const categories = [
    { slug: 'all', name: 'All Categories' },
    ...ADMIN_PRODUCT_CATEGORIES,
  ];

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.subtitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCat =
        categoryFilter === 'all' ||
        p.category.toLowerCase() === categoryFilter.toLowerCase();
      return matchSearch && matchCat;
    });
  }, [products, searchQuery, categoryFilter]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setName('');
    setSlug('');
    setSubtitle('');
    setCategory('nuts');
    setDescription('');
    setImageUrl('');
    setVariants([
      { weight: '100g', price: '' },
      { weight: '250g', price: '' },
      { weight: '500g', price: '' },
      { weight: '1KG', price: '' },
    ]);
    setBadgeText('Bestseller');
    setBadgeColor('Green (Bestseller)');
    setRating('4.8');
    setReviewCount('142');
    setIsActive(true);
    resetGuideForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setSlug(prod.slug || prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    setSubtitle(prod.subtitle || '');
    setCategory(prod.category || 'nuts');
    setDescription(
      prod.description ||
        'Golden-roasted to perfection, our cashews are slow-roasted in small batches over measured heat.'
    );
    const firstImg = prod.images && prod.images[0] && prod.images[0] !== '/img/product-1.jpg' ? prod.images[0] : '';
    setImageUrl(firstImg);

    if (prod.variants && prod.variants.length > 0) {
      const sorted = sortVariantsByWeight(prod.variants);
      setVariants(
        sorted.map((v) => ({
          id: v.id,
          weight: v.weight,
          price: String(v.price || ''),
          originalPrice: v.originalPrice,
          stock: v.stock,
        }))
      );
    } else {
      setVariants([
        { weight: '100g', price: '' },
        { weight: '250g', price: '' },
        { weight: '500g', price: '' },
        { weight: '1KG', price: '' },
      ]);
    }

    setBadgeText(prod.badge || '');
    setBadgeColor(resolveAdminBadgeColor(prod.badge, prod.badgeColor));
    setRating(prod.rating !== undefined && prod.rating !== null ? String(prod.rating) : '4.8');
    setReviewCount(
      prod.reviewCount !== undefined && prod.reviewCount !== null ? String(prod.reviewCount) : '0'
    );
    setIsActive(prod.isActive !== false);
    loadGuideIntoForm(getProductGuide(prod));

    setIsFormOpen(true);
  };

  // Auto-slugify on name change if not editing slug directly
  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingProduct) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      );
    }
  };

  const handleAddVariant = () => {
    setVariants([...variants, { weight: '', price: '' }]);
  };

  const WEIGHT_PRESETS = ['100g', '200g', '250g', '400g', '500g', '1KG'] as const;

  const handleAddPresetVariant = (presetWeight: string) => {
    const normalizedTarget = presetWeight.trim().toLowerCase();
    const alreadyExists = variants.some(
      (v) => v.weight.trim().toLowerCase() === normalizedTarget
    );
    if (alreadyExists) {
      showToast(`${presetWeight} variant is already in the list.`);
      return;
    }

    const emptyIdx = variants.findIndex((v) => !v.weight.trim() && !v.price.trim());
    if (emptyIdx !== -1) {
      const next = [...variants];
      next[emptyIdx] = { ...next[emptyIdx], weight: presetWeight };
      setVariants(next);
    } else {
      setVariants([...variants, { weight: presetWeight, price: '' }]);
    }
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index: number, field: 'weight' | 'price', val: string) => {
    const next = [...variants];
    next[index][field] = val;
    setVariants(next);
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    showToast('Uploading photo...');

    try {
      const prodId = editingProduct ? editingProduct.id : 'new-product';
      const res = await onUploadImage(prodId, file);
      if (res && res.success && res.url) {
        setImageUrl(res.url);
        showToast('Photo uploaded and preview updated!');
      } else {
        const dataUrl = await fileToOptimizedDataUrl(file);
        setImageUrl(dataUrl);
        showToast('Photo ready and preview updated!');
      }
    } catch {
      try {
        const dataUrl = await fileToOptimizedDataUrl(file);
        setImageUrl(dataUrl);
        showToast('Photo preview ready');
      } catch {
        showToast('Could not process photo file.');
      }
    } finally {
      setIsUploadingPhoto(false);
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required.');
      return;
    }

    const firstEnteredPrice = Number(
      variants.find((v) => v.weight && v.weight.trim() && Number(v.price) > 0)?.price
    );
    const numPrice = firstEnteredPrice || editingProduct?.variants?.[0]?.price || 1200;
    setIsSubmitting(true);

    const parsedRating =
      rating.trim() !== '' && !isNaN(Number(rating))
        ? Math.min(5, Math.max(0, Number(rating)))
        : 4.8;
    const parsedReviewCount =
      reviewCount.trim() !== '' && !isNaN(Number(reviewCount))
        ? Math.max(0, Math.round(Number(reviewCount)))
        : 0;

    const guidePayload: Partial<ProductGuide> = {
      healthBenefits: healthBenefitsText
        .split('\n')
        .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
        .filter(Boolean),
      richIn: richIn.trim(),
      howToEnjoy: howToEnjoy.trim(),
      recommendedPortion: recommendedPortion.trim(),
      bestFor: bestFor.trim(),
      nutrition: formatNutritionFromRows(
        nutritionServingLabel,
        nutritionRows,
        nutritionSummaryText
      ),
      storage: guideStorage.trim(),
      whoItsFor: whoItsFor.trim(),
      goodToKnow: goodToKnow.trim(),
      hiddenSections: hiddenGuideSections,
    };

    const hasGuideContent =
      (guidePayload.healthBenefits && guidePayload.healthBenefits.length > 0) ||
      Boolean(guidePayload.richIn) ||
      Boolean(guidePayload.howToEnjoy) ||
      Boolean(guidePayload.recommendedPortion) ||
      Boolean(guidePayload.bestFor) ||
      Boolean(guidePayload.nutrition) ||
      Boolean(guidePayload.storage) ||
      Boolean(guidePayload.whoItsFor) ||
      Boolean(guidePayload.goodToKnow) ||
      hiddenGuideSections.length > 0;

    const encodedExtendedAbout = hasGuideContent
      ? encodeGuideIntoExtendedAbout(guidePayload, editingProduct?.extendedAbout)
      : editingProduct?.extendedAbout;

    if (editingProduct) {
      if (hasGuideContent) {
        saveProductGuideLocally([editingProduct.id, editingProduct.slug, slug], guidePayload);
      }

      const res = await onUpdateProductDetails(editingProduct.id, {
        name,
        subtitle: subtitle.trim(),
        category,
        badge: badgeText.trim(),
        badgeColor,
        rating: parsedRating,
        reviewCount: parsedReviewCount,
        description,
        extendedAbout: encodedExtendedAbout,
        storage: guideStorage.trim() || undefined,
        images: imageUrl.trim() ? [imageUrl.trim()] : [],
        isActive,
      });

      // Filter and automatically sort variants by weight (100g → 250g → 500g → 1kg)
      const validVariants = variants.filter((v) => v.weight && v.weight.trim());
      const sortedVariants = sortVariantsByWeight(
        validVariants.map((v) => ({
          id: v.id,
          weight: v.weight.trim(),
          price: Number(v.price) || numPrice,
          originalPrice: v.originalPrice,
          stock: v.stock !== undefined ? v.stock : 50,
        }))
      );

      // Save and synchronize variants across Admin and customer pages
      let variantRes: { success: boolean; error?: string } = { success: true };
      if (onSaveProductVariants) {
        variantRes = await onSaveProductVariants(editingProduct.id, sortedVariants);
      } else {
        for (const v of sortedVariants) {
          if (v.id) {
            await onUpdateVariant(editingProduct.id, v.id, Number(v.price) || numPrice, undefined, undefined, v.weight);
          }
        }
      }

      setIsSubmitting(false);
      if (res.success && variantRes.success) {
        showToast(`Saved ${name} successfully!`);
        setIsFormOpen(false);
      } else {
        showToast(`Failed to update: ${res.error || variantRes.error}`);
      }
    } else {
      const validVariants = variants.filter((v) => v.weight && v.weight.trim());
      const sortedVariants = sortVariantsByWeight(
        validVariants.map((v) => ({
          weight: v.weight.trim(),
          price: Number(v.price) || numPrice,
          stock: 50,
        }))
      );

      const res = await onCreateProduct({
        name,
        subtitle: subtitle.trim(),
        category,
        badge: badgeText.trim(),
        badgeColor,
        rating: parsedRating,
        reviewCount: parsedReviewCount,
        images: imageUrl.trim() ? [imageUrl.trim()] : [],
        description: description || `${name} artisan provisions.`,
        extendedAbout: encodedExtendedAbout,
        storage: guideStorage.trim() || undefined,
        allergenNotice: goodToKnow.trim() || undefined,
        price: numPrice,
        stock: 50,
        weight: sortedVariants[0]?.weight || '250g',
        variants: sortedVariants,
      });

      setIsSubmitting(false);
      if (res.success) {
        showToast(`Created ${name} successfully!`);
        setIsFormOpen(false);
        if (onCloseAddModal) onCloseAddModal();
      } else {
        showToast(`Failed to create product: ${res.error}`);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!isDeletingId) return;
    const prod = products.find((p) => p.id === isDeletingId);
    const res = await onDeleteProduct(isDeletingId);
    setIsDeletingId(null);
    if (res.success) {
      showToast(`Deleted ${prod?.name || 'product'} from catalog.`);
    } else {
      showToast(`Delete failed: ${res.error}`);
    }
  };

  // ==========================================
  // VIEW 2: FULL PRODUCT EDIT SCREEN (Images 1-4)
  // ==========================================
  if (isFormOpen) {
    return (
      <div className="space-y-6 max-w-5xl">
        {/* Back Link */}
        <button
          type="button"
          onClick={() => {
            setIsFormOpen(false);
            if (onCloseAddModal) onCloseAddModal();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-[#1E4E35] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Products</span>
        </button>

        {/* Page Title & Slug */}
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            {editingProduct ? `Edit: ${name}` : 'Add New Product'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 font-normal">
            /{slug || 'new-product'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* CARD 1: Basic Info */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.03)] border border-stone-100 space-y-5">
            <h2 className="font-bold text-stone-900 text-base pb-3 border-b border-stone-100">
              Basic Info
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Roasted Cashews"
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#1E4E35] focus:ring-1 focus:ring-[#1E4E35] transition-all"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="roasted-cashews"
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#1E4E35] focus:ring-1 focus:ring-[#1E4E35] transition-all"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] cursor-pointer"
                >
                  {ADMIN_PRODUCT_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subtitle / Top Eyebrow */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Subtitle / Eyebrow (Above Title)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Triple-Cleaned Black Salvia Hispanica Seeds"
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#1E4E35] focus:ring-1 focus:ring-[#1E4E35] transition-all"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Golden-roasted to perfection, our cashews are slow-roasted in small batches over measured heat."
                className="w-full p-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#1E4E35] focus:ring-1 focus:ring-[#1E4E35] transition-all resize-none"
              />
            </div>
          </div>

          {/* CARD 2: Product Image */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.03)] border border-stone-100 space-y-5">
            <h2 className="font-bold text-stone-900 text-base pb-3 border-b border-stone-100">
              Product Image
            </h2>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-2">
                Product Image
              </label>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {/* Thumbnail with red delete circle badge */}
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#EADFD0] bg-[#EADFD0]/40 flex items-center justify-center">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Product preview"
                        className="w-full h-full object-cover"
                        onError={() => setImageUrl('')}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-1 text-[#1F3D2B] text-center">
                        <span className="material-symbols-outlined text-[20px] text-[#8B5E3C] leading-none mb-0.5">spa</span>
                        <span className="font-serif text-[8px] font-semibold text-[#1F3D2B] leading-tight truncate max-w-full px-0.5">
                          {name.trim() || 'Default'}
                        </span>
                      </div>
                    )}
                  </div>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                      title="Remove image"
                    >
                      <X className="w-3 h-3 stroke-[3]" />
                    </button>
                  )}
                </div>

                {/* Image Path input & upload button */}
                <div className="flex-1 w-full space-y-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Leave empty for default branded card or enter image URL"
                    className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#1E4E35] transition-all"
                  />

                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFilePicked}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingPhoto}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingPhoto ? 'Uploading...' : '↑ Upload Image'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3: Variants (Weight + Price) */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.03)] border border-stone-100 space-y-5">
            <div>
              <h2 className="font-bold text-stone-900 text-base">
                Variants (Weight + Price)
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                Each weight option has its own price (LKR).
              </p>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 p-3 sm:p-0 rounded-2xl sm:rounded-none bg-stone-50/70 sm:bg-transparent border border-stone-200/60 sm:border-0"
                >
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3 flex-1">
                    {/* Weight */}
                    <div className="w-full sm:w-64">
                      <label className="block sm:hidden text-[11px] font-semibold text-stone-500 mb-1">
                        Weight
                      </label>
                      <input
                        type="text"
                        value={v.weight}
                        onChange={(e) => handleVariantChange(idx, 'weight', e.target.value)}
                        placeholder="e.g. 250g"
                        className="w-full h-10 sm:h-11 px-3.5 sm:px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] transition-all"
                      />
                    </div>

                    {/* Price */}
                    <div className="w-full sm:w-64">
                      <label className="block sm:hidden text-[11px] font-semibold text-stone-500 mb-1">
                        Price (LKR)
                      </label>
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                        placeholder="Price (LKR)"
                        className="w-full h-10 sm:h-11 px-3.5 sm:px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#1E4E35] transition-all"
                      />
                    </div>
                  </div>

                  {/* Remove Button */}
                  <div className="flex justify-end pt-1 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="w-full sm:w-auto h-9 sm:h-auto px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs transition-colors cursor-pointer shrink-0 text-center"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Variant Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-4 py-2 rounded-xl bg-[#1E4E35] hover:bg-[#163D28] text-white font-semibold text-xs transition-all shadow-xs cursor-pointer"
              >
                + Add Variant
              </button>
              {WEIGHT_PRESETS.map((presetWeight) => {
                const isAdded = variants.some(
                  (v) => v.weight.trim().toLowerCase() === presetWeight.toLowerCase()
                );
                return (
                  <button
                    key={presetWeight}
                    type="button"
                    onClick={() => handleAddPresetVariant(presetWeight)}
                    className={`px-3.5 py-2 rounded-xl font-medium text-xs transition-colors cursor-pointer border ${
                      isAdded
                        ? 'bg-emerald-50 border-emerald-200 text-[#1E4E35]'
                        : 'bg-stone-100 hover:bg-stone-200 border-transparent text-stone-700'
                    }`}
                  >
                    + {presetWeight}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CARD 4: Badge & Visibility */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.03)] border border-stone-100 space-y-5">
            <h2 className="font-bold text-stone-900 text-base pb-3 border-b border-stone-100">
              Badge & Visibility
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Badge Text */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Badge Text
                </label>
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder="Bestseller"
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] transition-all"
                />
              </div>

              {/* Badge Colour */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Badge Colour
                </label>
                <select
                  value={badgeColor}
                  onChange={(e) => setBadgeColor(e.target.value)}
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] cursor-pointer"
                >
                  <option value="Cream (Classic)">Cream (Classic)</option>
                  <option value="Green (Bestseller)">Green (Bestseller)</option>
                  <option value="Gold (Limited)">Gold (Limited)</option>
                  <option value="Amber (Seasonal)">Amber (Seasonal)</option>
                  <option value="Red (Hot Deal)">Red (Hot Deal)</option>
                </select>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Rating (0–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  placeholder="4.8"
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] transition-all"
                />
              </div>

              {/* Review Count */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Review Count
                </label>
                <input
                  type="number"
                  value={reviewCount}
                  onChange={(e) => setReviewCount(e.target.value)}
                  placeholder="142"
                  className="w-full h-11 px-4 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] transition-all"
                />
              </div>
            </div>

            {/* Active Checkbox */}
            <div className="pt-2">
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-semibold text-stone-800 select-none">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#1E4E35] accent-[#1E4E35] focus:ring-[#1E4E35] cursor-pointer"
                />
                <span>Active (visible on store)</span>
              </label>
            </div>
          </div>

          {/* CARD 5: Accordion Product Guide */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.03)] border border-stone-100 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
              <div>
                <h2 className="font-bold text-stone-900 text-base">
                  Product Accordions (Customer Page Details)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Customize Health Benefits, Usage &amp; Serving, Nutrition Information, and Storage &amp; Allergen Information.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const sample = getProductGuide({
                    id: editingProduct?.id || 'draft',
                    slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    name: name || 'Product',
                    subtitle: subtitle || '',
                    category: category as any,
                    origin: '',
                    rating: 5,
                    reviewCount: 0,
                    images: [],
                    description: description || '',
                    extendedAbout: [],
                    ingredients: '',
                    storage: guideStorage || '',
                    shelfLife: '',
                    allergenNotice: '',
                    variants: [],
                    pairsWithIds: [],
                  });
                  loadGuideIntoForm(sample);
                  showToast('Loaded default template for this product.');
                }}
                className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Prefill Smart Template
              </button>
            </div>

            {/* 1. Health Benefits Accordion */}
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F4]/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F3D2B]">
                  1. Health Benefits
                </h3>
                {renderSectionHideToggle('benefits')}
              </div>
              <div className={`space-y-3 transition-opacity ${isGuideSectionHidden('benefits') ? 'opacity-50' : ''}`}>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Health Benefits (one bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    value={healthBenefitsText}
                    onChange={(e) => setHealthBenefitsText(e.target.value)}
                    placeholder="Rich in ALA omega-3 fats, which support heart health&#10;Studies show walnuts can help lower LDL cholesterol"
                    className="w-full p-3 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Rich In
                  </label>
                  <input
                    type="text"
                    value={richIn}
                    onChange={(e) => setRichIn(e.target.value)}
                    placeholder="e.g. ALA omega-3 (about 9 g), copper, manganese, magnesium"
                    className="w-full h-10 px-3.5 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                  />
                </div>
              </div>
            </div>

            {/* 2. Usage & Serving Accordion */}
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F4]/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F3D2B]">
                  2. Usage &amp; Serving
                </h3>
                {renderSectionHideToggle('usage')}
              </div>
              <div className={`space-y-3 transition-opacity ${isGuideSectionHidden('usage') ? 'opacity-50' : ''}`}>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    How to Enjoy?
                  </label>
                  <textarea
                    rows={2}
                    value={howToEnjoy}
                    onChange={(e) => setHowToEnjoy(e.target.value)}
                    placeholder="Eat raw as a snack. Chop over porridge, salads and yoghurt..."
                    className="w-full p-3 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] resize-y"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Recommended Portion
                    </label>
                    <input
                      type="text"
                      value={recommendedPortion}
                      onChange={(e) => setRecommendedPortion(e.target.value)}
                      placeholder="e.g. 30 g, about 7 whole walnuts (14 halves)."
                      className="w-full h-10 px-3.5 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Best For
                    </label>
                    <input
                      type="text"
                      value={bestFor}
                      onChange={(e) => setBestFor(e.target.value)}
                      placeholder="e.g. Breakfast, baking, salads, heart-friendly snacking"
                      className="w-full h-10 px-3.5 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Nutrition Information Accordion */}
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F4]/50 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F3D2B]">
                  3. Nutrition Information
                </h3>
                <div className="flex items-center gap-2">
                  {renderSectionHideToggle('nutrition')}
                  <button
                    type="button"
                    onClick={() => setNutritionRows([...nutritionRows, { nutrient: '', amount: '' }])}
                    className="px-3 py-1.5 rounded-lg bg-[#1E4E35] hover:bg-[#163C28] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    + Add Nutrient Row
                  </button>
                </div>
              </div>

              <div className={`space-y-3 transition-opacity ${isGuideSectionHidden('nutrition') ? 'opacity-50' : ''}`}>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Serving Basis Header
                  </label>
                  <input
                    type="text"
                    value={nutritionServingLabel}
                    onChange={(e) => setNutritionServingLabel(e.target.value)}
                    placeholder="per 100 g"
                    className="w-full sm:w-64 h-10 px-3.5 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                  />
                </div>

                <div className="space-y-2">
                  {nutritionRows.map((row, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={row.nutrient}
                        onChange={(e) => {
                          const next = [...nutritionRows];
                          next[rIdx] = { ...next[rIdx], nutrient: e.target.value };
                          setNutritionRows(next);
                        }}
                        placeholder="Nutrient (e.g. Energy)"
                        className="col-span-5 h-10 px-3 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                      />
                      <input
                        type="text"
                        value={row.amount}
                        onChange={(e) => {
                          const next = [...nutritionRows];
                          next[rIdx] = { ...next[rIdx], amount: e.target.value };
                          setNutritionRows(next);
                        }}
                        placeholder="Amount (e.g. 553 kcal)"
                        className="col-span-5 h-10 px-3 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = nutritionRows.filter((_, i) => i !== rIdx);
                          setNutritionRows(next.length > 0 ? next : [{ nutrient: '', amount: '' }]);
                        }}
                        aria-label="Remove nutrient row"
                        className="col-span-2 h-10 rounded-xl border border-stone-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-stone-500 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Summary Note (used if nutrient rows are empty, e.g. for Spices/Hampers)
                  </label>
                  <input
                    type="text"
                    value={nutritionSummaryText}
                    onChange={(e) => setNutritionSummaryText(e.target.value)}
                    placeholder="Optional text fallback when not using rows"
                    className="w-full h-10 px-3.5 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                  />
                </div>
              </div>
            </div>

            {/* 4. Storage & Allergen Information Accordion */}
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F4]/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F3D2B]">
                  4. Storage &amp; Allergen Information
                </h3>
                {renderSectionHideToggle('storage')}
              </div>
              <div className={`space-y-3 transition-opacity ${isGuideSectionHidden('storage') ? 'opacity-50' : ''}`}>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Storage
                  </label>
                  <textarea
                    rows={2}
                    value={guideStorage}
                    onChange={(e) => setGuideStorage(e.target.value)}
                    placeholder="Store tightly sealed in a cool, dry place..."
                    className="w-full p-3 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Who It&apos;s For?
                  </label>
                  <input
                    type="text"
                    value={whoItsFor}
                    onChange={(e) => setWhoItsFor(e.target.value)}
                    placeholder="e.g. Adults focusing on heart health and active families"
                    className="w-full h-10 px-3.5 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Good to Know (Allergens &amp; Notes)
                  </label>
                  <textarea
                    rows={2}
                    value={goodToKnow}
                    onChange={(e) => setGoodToKnow(e.target.value)}
                    placeholder="e.g. Tree-nut allergen. Naturally fresh..."
                    className="w-full p-3 bg-white rounded-xl border border-stone-200 text-stone-800 text-xs sm:text-sm focus:outline-none focus:border-[#1E4E35] resize-y"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM ACTIONS */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1E4E35] hover:bg-[#163D28] text-white font-semibold text-sm transition-all shadow-xs cursor-pointer disabled:opacity-60 text-center"
            >
              {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                if (onCloseAddModal) onCloseAddModal();
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-sm transition-colors cursor-pointer text-center"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // VIEW 1: PRODUCTS CATALOG LIST VIEW
  // ==========================================
  return (
    <div className="space-y-6">
      {/* Top Controls: Search, Filter, Add Product Button */}
      <div className="bg-white rounded-3xl border border-stone-100 p-5 sm:p-6 shadow-[0_4px_25px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row flex-1 items-stretch sm:items-center gap-2.5 sm:gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name, subtitle, tag..."
                className="w-full h-10 pl-10 pr-3.5 bg-stone-50/80 rounded-xl border border-stone-200 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-[#1E4E35]"
              />
            </div>

            {/* Category Dropdown */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto h-10 px-3 bg-stone-50/80 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 focus:bg-white focus:outline-none focus:border-[#1E4E35] cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Add Product Button */}
          <button
            onClick={handleOpenCreate}
            className="w-full sm:w-auto h-10 px-4 rounded-xl bg-[#1E4E35] hover:bg-[#163D28] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 pt-2 border-t border-stone-100">
          <span>
            Catalog holds <strong className="text-stone-900">{filteredProducts.length}</strong> items{' '}
            {categoryFilter !== 'all' && `in ${categoryFilter}`}
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      </div>

      {/* Products Table & Mobile Cards */}
      <div className="bg-white rounded-3xl border border-stone-100 shadow-[0_4px_25px_rgba(0,0,0,0.03)] overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-stone-400 space-y-1">
            <p className="text-sm font-semibold text-stone-700">No products match your criteria</p>
            <p className="text-xs text-stone-400">
              Add a new artisan item or clear your search query.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Responsive Product Cards (Hidden on screens >= md) */}
            <div className="divide-y divide-stone-100 md:hidden">
              {filteredProducts.map((prod) => {
                const lowestPrice = Math.min(...prod.variants.map((v) => v.price));
                const totalStock = prod.variants.reduce((sum, v) => sum + v.stock, 0);

                const stockStatus =
                  totalStock === 0 ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      Out of Stock
                    </span>
                  ) : totalStock <= 10 ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      Low Stock ({totalStock})
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      In Stock ({totalStock})
                    </span>
                  );

                return (
                  <div key={prod.id} className="p-4 hover:bg-stone-50/60 transition-colors space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#EADFD0] bg-[#EADFD0]/40 flex items-center justify-center shrink-0">
                        {prod.images?.[0] && prod.images[0] !== '/img/product-1.jpg' ? (
                          <img
                            src={prod.images[0]}
                            alt={prod.name}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const fallback = e.currentTarget.parentElement?.querySelector('.admin-tile-fallback');
                              if (fallback) fallback.classList.remove('hidden');
                            }}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                        <div className={`admin-tile-fallback w-full h-full flex flex-col items-center justify-center p-0.5 text-center ${prod.images?.[0] && prod.images[0] !== '/img/product-1.jpg' ? 'hidden' : ''}`}>
                          <span className="material-symbols-outlined text-[20px] text-[#8B5E3C] leading-none mb-0.5">spa</span>
                          <span className="font-serif text-[7px] font-semibold text-[#1F3D2B] leading-tight truncate max-w-full px-0.5">{prod.name}</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 font-bold text-stone-900 text-sm">
                          <span className="truncate">{prod.name}</span>
                          {prod.isFeatured && (
                            <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-stone-400 truncate mt-0.5">
                          {prod.variants.map((variant) => variant.weight).join(' · ') || 'No pack variants'}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[10px] font-medium capitalize">
                            {prod.category.replace('-', ' ')}
                          </span>
                          {stockStatus}
                          {prod.isActive === false && (
                            <span className="px-2 py-0.5 rounded-md bg-stone-200 text-stone-600 text-[10px] font-semibold">
                              Hidden
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100 text-xs">
                      <div>
                        <span className="text-stone-400 text-[10px] block">Price from</span>
                        <span className="font-bold text-stone-900">{formatRs(lowestPrice)}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(prod)}
                          className="px-3.5 py-1 rounded-xl bg-[#EBF3FE] hover:bg-[#DCE9FD] text-[#2563EB] font-bold text-xs transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleHide(prod.id, prod.name, prod.isActive !== false)}
                          className={`px-3.5 py-1 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                            prod.isActive === false
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-[#FDF3E7] hover:bg-[#FAE7D0] text-[#B45309]'
                          }`}
                        >
                          {prod.isActive === false ? 'Show' : 'Hide'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsDeletingId(prod.id)}
                          className="px-3.5 py-1 rounded-xl bg-[#FDF0ED] hover:bg-[#FCE1DC] text-[#DC2626] font-bold text-xs transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (Hidden on screens < md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-100 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">Product</th>
                    <th className="py-3.5 px-4 font-bold">Category</th>
                    <th className="py-3.5 px-4 font-bold">Price (LKR)</th>
                    <th className="py-3.5 px-4 font-bold">Total Stock</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-4 font-bold text-left">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredProducts.map((prod) => {
                    const lowestPrice = Math.min(...prod.variants.map((v) => v.price));
                    const totalStock = prod.variants.reduce((sum, v) => sum + v.stock, 0);

                    const stockStatus =
                      totalStock === 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          Out of Stock
                        </span>
                      ) : totalStock <= 10 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          Low Stock ({totalStock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          In Stock ({totalStock})
                        </span>
                      );

                    return (
                      <tr key={prod.id} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#EADFD0] bg-[#EADFD0]/40 flex items-center justify-center shrink-0">
                              {prod.images?.[0] && prod.images[0] !== '/img/product-1.jpg' ? (
                                <img
                                  src={prod.images[0]}
                                  alt={prod.name}
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fallback = e.currentTarget.parentElement?.querySelector('.admin-tile-fallback');
                                    if (fallback) fallback.classList.remove('hidden');
                                  }}
                                  className="w-full h-full object-cover"
                                />
                              ) : null}
                              <div className={`admin-tile-fallback w-full h-full flex flex-col items-center justify-center p-0.5 text-center ${prod.images?.[0] && prod.images[0] !== '/img/product-1.jpg' ? 'hidden' : ''}`}>
                                <span className="material-symbols-outlined text-[18px] text-[#8B5E3C] leading-none mb-0.5">spa</span>
                                <span className="font-serif text-[6px] font-semibold text-[#1F3D2B] leading-tight truncate max-w-full px-0.5">{prod.name}</span>
                              </div>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 font-bold text-stone-900 text-sm">
                                <span className="truncate">{prod.name}</span>
                                {prod.isFeatured && (
                                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                                )}
                              </div>
                              <div className="text-[11px] text-stone-400 truncate">
                                {prod.variants.map((variant) => variant.weight).join(' · ') || 'No pack variants'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium capitalize">
                            {prod.category.replace('-', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-stone-900">{formatRs(lowestPrice)}</div>
                          {prod.variants.length > 1 && (
                            <div className="text-[10px] text-stone-400">
                              up to {formatRs(Math.max(...prod.variants.map((v) => v.price)))}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-medium text-stone-900">
                          {totalStock} units
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {stockStatus}
                            {prod.isActive === false && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
                                Hidden
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(prod)}
                              className="px-3.5 py-1 rounded-xl bg-[#EBF3FE] hover:bg-[#DCE9FD] text-[#2563EB] font-bold text-xs transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleHide(prod.id, prod.name, prod.isActive !== false)}
                              className={`px-3.5 py-1 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                                prod.isActive === false
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-[#FDF3E7] hover:bg-[#FAE7D0] text-[#B45309]'
                              }`}
                            >
                              {prod.isActive === false ? 'Show' : 'Hide'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsDeletingId(prod.id)}
                              className="px-3.5 py-1 rounded-xl bg-[#FDF0ED] hover:bg-[#FCE1DC] text-[#DC2626] font-bold text-xs transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {isDeletingId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <h3 className="font-serif font-bold text-lg text-stone-900">Delete Product</h3>
            <p className="text-xs text-stone-500">
              Are you sure you want to permanently delete this product from the catalog? This action
              cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeletingId(null)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
