import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_PRODUCTS, Product } from '../src/data/products.ts';
import {
  smartSearchProducts,
  stemWord,
  damerauLevenshtein,
} from '../src/lib/smartSearch.ts';

// Include sample custom catalog items (Peanuts & Gourmia) alongside INITIAL_PRODUCTS
const TEST_CATALOG: Product[] = [
  ...INITIAL_PRODUCTS,
  {
    id: 'prod-peanuts',
    slug: 'peanuts',
    name: 'Peanuts',
    subtitle: 'Natural Whole Peanuts',
    category: 'nuts',
    origin: 'Sri Lanka',
    rating: 4.8,
    reviewCount: 20,
    images: [],
    description: 'Whole natural peanuts rich in plant protein.',
    extendedAbout: [],
    ingredients: '100% Peanuts',
    storage: 'Cool dry place',
    shelfLife: '6 Months',
    allergenNotice: 'Contains peanuts.',
    variants: [{ id: 'peanuts-250g', weight: '250g', price: 450, stock: 25 }],
    pairsWithIds: [],
  },
  {
    id: 'prod-gourmia-jalapeno',
    slug: 'gourmia-roasted-almonds-200g-smoked-jalapeno',
    name: 'Gourmia Roasted Almonds 200g – Smoked Jalapeño',
    subtitle: 'Gourmet Flavoured Almonds',
    category: 'gourmia-products',
    origin: 'Ceylon Crunch',
    rating: 4.9,
    reviewCount: 29,
    images: [],
    description: 'Crisp slow-roasted almonds infused with smoked jalapeno seasoning.',
    extendedAbout: [],
    ingredients: 'Almonds, Smoked Jalapeno Seasoning',
    storage: 'Cool dry place',
    shelfLife: '9 Months',
    allergenNotice: 'Contains tree nuts.',
    variants: [{ id: 'gourmia-jal-200g', weight: '200g', price: 1690, stock: 20 }],
    pairsWithIds: [],
  },
];

describe('Smart Search Engine', () => {
  it('stems singular/plural English variants cleanly', () => {
    assert.equal(stemWord('cranberries'), 'cranberry');
    assert.equal(stemWord('cranberry'), 'cranberry');
    assert.equal(stemWord('almonds'), 'almond');
    assert.equal(stemWord('cashews'), 'cashew');
    assert.equal(stemWord('boxes'), 'box');
  });

  it('computes Damerau-Levenshtein distance with transpositions as cost 1', () => {
    assert.equal(damerauLevenshtein('almond', 'almodn'), 1);
    assert.equal(damerauLevenshtein('almond', 'almdon'), 2);
    assert.equal(damerauLevenshtein('cranberry', 'crnaberry'), 1);
    assert.equal(damerauLevenshtein('cranberry', 'cranbery'), 1);
  });

  it('matches "cranberry", "cranberies", and "cranbery" to Dried Cranberries', () => {
    for (const q of ['cranberry', 'cranberies', 'cranbery', 'crnaberry', 'cranb', 'cranbry']) {
      const res = smartSearchProducts(TEST_CATALOG, q);
      assert.ok(res.products.length > 0, `Expected results for "${q}"`);
      assert.equal(
        res.products[0].slug,
        'dried-cranberries',
        `Expected Dried Cranberries as top match for "${q}", got "${res.products[0].name}"`
      );
    }
  });

  it('tolerates spelling mistakes and transpositions across nuts, seeds, and Gourmia items', () => {
    const cases: Array<[string, string]> = [
      ['almdon', 'roasted-almonds'],
      ['cashw', 'roasted-cashews'],
      ['pistacio', 'roasted-pistachios'],
      ['pumkin', 'pumpkin-seeds'],
      ['peenut', 'peanuts'],
      ['gormia', 'gourmia-roasted-almonds-200g-smoked-jalapeno'],
      ['smoked jalapino', 'gourmia-roasted-almonds-200g-smoked-jalapeno'],
      ['dried cranbery', 'dried-cranberries'],
    ];

    for (const [query, expectedSlug] of cases) {
      const res = smartSearchProducts(TEST_CATALOG, query);
      assert.ok(
        res.products.some((p) => p.slug === expectedSlug),
        `Expected "${expectedSlug}" in results for "${query}", got [${res.products.map((p) => p.slug).join(', ')}]`
      );
    }
  });

  it('supports singular/plural and semantic/synonym lookups', () => {
    const berries = smartSearchProducts(TEST_CATALOG, 'berries');
    assert.ok(berries.products.some((p) => p.slug === 'dried-cranberries'));
    assert.ok(berries.products.some((p) => p.slug === 'dried-strawberries'));

    const kaju = smartSearchProducts(TEST_CATALOG, 'kaju');
    assert.ok(kaju.products.some((p) => p.slug === 'roasted-cashews'));

    const gift = smartSearchProducts(TEST_CATALOG, 'gift');
    assert.ok(gift.products.some((p) => p.slug === 'curated-hamper'));

    const groundnut = smartSearchProducts(TEST_CATALOG, 'groundnut');
    assert.ok(groundnut.products.some((p) => p.slug === 'peanuts'));
  });

  it('falls back gracefully on extra non-matching words instead of returning empty', () => {
    const res = smartSearchProducts(TEST_CATALOG, 'yummy cranbery');
    assert.ok(res.products.some((p) => p.slug === 'dried-cranberries'));
    assert.equal(res.usedPartialFallback, true);
  });

  it('returns empty for unrelated gibberish queries', () => {
    const res = smartSearchProducts(TEST_CATALOG, 'zzzzqqqq999');
    assert.equal(res.products.length, 0);
  });

  it('wires smart search & autocomplete dropdown into Header.tsx and Shop.tsx', () => {
    const headerCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/Header.tsx'),
      'utf-8'
    );
    const shopCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/Shop.tsx'),
      'utf-8'
    );

    assert.ok(headerCode.includes('smartSearchProducts'));
    assert.ok(headerCode.includes('SearchSuggestionsDropdown'));
    assert.ok(shopCode.includes('smartSearchProducts'));
    assert.ok(shopCode.includes('SearchSuggestionsDropdown'));
  });
});
