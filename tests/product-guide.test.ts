import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_PRODUCTS, Product } from '../src/data/products.ts';
import {
  getProductGuide,
  parseNutritionBreakdown,
  formatNutritionFromRows,
  encodeGuideIntoExtendedAbout,
  decodeGuideFromExtendedAbout,
} from '../src/data/productGuides.ts';

describe('Structured Product Guide replacement', () => {
  it('resolves all 9 required sections cleanly for catalog products', () => {
    for (const prod of INITIAL_PRODUCTS) {
      const guide = getProductGuide(prod);
      assert.ok(Array.isArray(guide.healthBenefits) && guide.healthBenefits.length >= 2);
      assert.ok(guide.howToEnjoy.trim().length > 0);
      assert.ok(guide.recommendedPortion.trim().length > 0);
      assert.ok(guide.nutrition.trim().length > 0);
      assert.ok(guide.richIn.trim().length > 0);
      assert.ok(guide.storage.trim().length > 0);
      assert.ok(guide.bestFor.trim().length > 0);
      assert.ok(guide.whoItsFor.trim().length > 0);
      assert.ok(guide.goodToKnow.trim().length > 0);
    }
  });

  it('matches Walnut guide specifics and category fallback for newly added items', () => {
    const walnut: Product = {
      ...INITIAL_PRODUCTS[0],
      id: 'walnut-test',
      slug: 'walnuts',
      name: 'Walnuts',
      subtitle: 'Raw Natural Walnuts',
      category: 'nuts',
    };
    const walnutGuide = getProductGuide(walnut);
    assert.ok(walnutGuide.healthBenefits.some((b) => b.includes('ALA omega-3 fats')));
    assert.ok(walnutGuide.recommendedPortion.includes('30 g'));

    const customPeanut: Product = {
      ...INITIAL_PRODUCTS[0],
      id: 'peanut-test',
      slug: 'peanuts',
      name: 'Peanuts',
      subtitle: 'Natural Whole Peanuts',
      category: 'nuts',
    };
    const peanutGuide = getProductGuide(customPeanut);
    assert.ok(peanutGuide.goodToKnow.toLowerCase().includes('peanut'));
  });

  it('renders the 4 grouped product detail accordions in ProductDetail.tsx', () => {
    const code = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/ProductDetail.tsx'),
      'utf-8'
    );
    assert.equal(code.includes('<span>About This Product</span>'), false);
    assert.equal(code.includes('<span>Product Information</span>'), false);
    assert.equal(code.includes('Allergen Notice'), false);
    assert.equal(code.includes("product.origin.split(',')[0]"), false);
    assert.ok(code.includes("title: 'Health Benefits'"));
    assert.ok(code.includes("title: 'Usage & Serving'"));
    assert.ok(code.includes("title: 'Nutrition Information'"));
    assert.ok(code.includes("title: 'Storage & Allergen Information'"));
    assert.ok(code.includes("title: 'Delivery'"));
    assert.ok(code.includes('HEALTH BENEFITS:'));
    assert.ok(code.includes('RICH IN:'));
    assert.ok(code.includes('HOW TO ENJOY?'));
    assert.ok(code.includes('RECOMMENDED PORTION:'));
    assert.ok(code.includes('BEST FOR:'));
    assert.ok(code.includes('STORAGE:'));
    assert.ok(code.includes("WHO IT&apos;S FOR?"));
    assert.ok(code.includes('GOOD TO KNOW:'));
    assert.ok(code.includes('parseNutritionBreakdown'));
    assert.ok(code.includes('<table'));
  });

  it('parses pipe-separated nutrition values into structured rows & columns', () => {
    const cashewNutrition = parseNutritionBreakdown(
      '(per 100 g) Energy 553 kcal | Protein 18 g | Fat 44 g | Carbs 30 g | Fibre 3 g | Sugars 6 g'
    );
    assert.equal(cashewNutrition.servingLabel, 'per 100 g');
    assert.equal(cashewNutrition.rows.length, 6);
    assert.deepEqual(cashewNutrition.rows[0], { nutrient: 'Energy', amount: '553 kcal' });
    assert.deepEqual(cashewNutrition.rows[5], { nutrient: 'Sugars', amount: '6 g' });

    const spiceNutrition = parseNutritionBreakdown(
      '(per 100 g whole spice) Rich in trace manganese and polyphenols.'
    );
    assert.equal(spiceNutrition.servingLabel, 'per 100 g whole spice');
    assert.equal(spiceNutrition.rows.length, 0);
  });

  it('encodes, decodes, and applies admin-edited guide overrides through extendedAbout', () => {
    const formattedNutrition = formatNutritionFromRows('per 100 g', [
      { nutrient: 'Energy', amount: '600 kcal' },
      { nutrient: 'Protein', amount: '22 g' },
    ]);
    assert.equal(formattedNutrition, '(per 100 g) Energy 600 kcal | Protein 22 g');

    const encoded = encodeGuideIntoExtendedAbout(
      {
        healthBenefits: ['Custom benefit A', 'Custom benefit B'],
        richIn: 'Custom minerals',
        howToEnjoy: 'Custom enjoyment',
        recommendedPortion: '40 g daily',
        bestFor: 'Smoothies',
        nutrition: formattedNutrition,
        storage: 'Keep chilled',
        whoItsFor: 'Runners',
        goodToKnow: 'Contains seeds',
        hiddenSections: ['nutrition', 'storage'],
      },
      ['Legacy paragraph']
    );

    assert.equal(encoded[0], 'Legacy paragraph');
    const decoded = decodeGuideFromExtendedAbout(encoded);
    assert.ok(decoded);
    assert.deepEqual(decoded?.healthBenefits, ['Custom benefit A', 'Custom benefit B']);
    assert.deepEqual(decoded?.hiddenSections, ['nutrition', 'storage']);

    const customizedProduct: Product = {
      ...INITIAL_PRODUCTS[0],
      id: 'custom-guide-test',
      slug: 'chia-seeds',
      name: 'Chia Seeds',
      extendedAbout: encoded,
    };
    const resolved = getProductGuide(customizedProduct);
    assert.deepEqual(resolved.healthBenefits, ['Custom benefit A', 'Custom benefit B']);
    assert.equal(resolved.richIn, 'Custom minerals');
    assert.equal(resolved.nutrition, '(per 100 g) Energy 600 kcal | Protein 22 g');
    assert.equal(resolved.goodToKnow, 'Contains seeds');
    assert.deepEqual(resolved.hiddenSections, ['nutrition', 'storage']);
  });

  it('wires all 4 accordion sections and per-section Hide toggles across ProductsTab, ProductDetail, store, and supabase', () => {
    const adminCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/admin/ProductsTab.tsx'),
      'utf-8'
    );
    const detailCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/ProductDetail.tsx'),
      'utf-8'
    );
    const storeCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/store.tsx'),
      'utf-8'
    );
    const supabaseCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/supabase.ts'),
      'utf-8'
    );

    assert.ok(adminCode.includes('1. Health Benefits'));
    assert.ok(adminCode.includes('2. Usage &amp; Serving'));
    assert.ok(adminCode.includes('3. Nutrition Information'));
    assert.ok(adminCode.includes('4. Storage &amp; Allergen Information'));
    assert.ok(adminCode.includes("renderSectionHideToggle('benefits')"));
    assert.ok(adminCode.includes("renderSectionHideToggle('usage')"));
    assert.ok(adminCode.includes("renderSectionHideToggle('nutrition')"));
    assert.ok(adminCode.includes("renderSectionHideToggle('storage')"));
    assert.ok(detailCode.includes('productGuide.hiddenSections'));
    assert.ok(adminCode.includes('encodeGuideIntoExtendedAbout'));
    assert.ok(adminCode.includes('extendedAbout: encodedExtendedAbout'));
    assert.ok(storeCode.includes('extended_about: updates.extendedAbout'));
    assert.ok(supabaseCode.includes('if (updates.extended_about !== undefined) payload.extended_about = updates.extended_about;'));
  });
});
