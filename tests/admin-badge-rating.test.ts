import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getProductBadgeColorClass, resolveAdminBadgeColor } from '../src/data/products.ts';

describe('Admin Badge Colour, Rating & Review Count Sync', () => {
  it('maps admin Badge Colour options to distinct storefront styles', () => {
    assert.ok(getProductBadgeColorClass('Immunity Vitality', 'Cream (Classic)', true).includes('bg-[#FBF7F0]'));
    assert.ok(getProductBadgeColorClass('Antioxidant Rich', 'Green (Bestseller)', true).includes('bg-[#c8ebd1]'));
    assert.ok(getProductBadgeColorClass('Limited', 'Gold (Limited)', true).includes('bg-[#ffdeaa]'));
    assert.ok(getProductBadgeColorClass('Seasonal', 'Amber (Seasonal)', true).includes('bg-[#ffdcc5]'));
    assert.ok(getProductBadgeColorClass('Hot Deal', 'Red (Hot Deal)', true).includes('bg-[#ffdad6]'));
    assert.ok(getProductBadgeColorClass('Any', 'Green (Bestseller)', false).includes('bg-[#e4e2e1]'));
    assert.equal(resolveAdminBadgeColor('Immunity Vitality'), 'Cream (Classic)');
    assert.equal(resolveAdminBadgeColor('Immunity Vitality', 'Gold (Limited)'), 'Gold (Limited)');
  });

  it('sends subtitle, badgeColor, rating, and reviewCount from ProductsTab on edit and create', () => {
    const code = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/admin/ProductsTab.tsx'),
      'utf-8'
    );
    assert.ok(code.includes('subtitle: subtitle.trim(),'));
    assert.ok(code.includes("setSubtitle(prod.subtitle || '');"));
    assert.ok(code.includes('badgeColor,'));
    assert.ok(code.includes('rating: parsedRating,'));
    assert.ok(code.includes('reviewCount: parsedReviewCount,'));
    assert.ok(code.includes('<option value="Cream (Classic)">Cream (Classic)</option>'));
    assert.ok(code.includes('setBadgeColor(resolveAdminBadgeColor(prod.badge, prod.badgeColor))'));
  });

  it('wires subtitle, badgeColor, rating, and reviewCount through store and supabase', () => {
    const storeCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/store.tsx'),
      'utf-8'
    );
    const supabaseCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/supabase.ts'),
      'utf-8'
    );

    assert.ok(storeCode.includes('subtitle: updates.subtitle'));
    assert.ok(storeCode.includes('badge_color: updates.badgeColor'));
    assert.ok(storeCode.includes('rating: updates.rating'));
    assert.ok(storeCode.includes('review_count: updates.reviewCount'));
    assert.ok(supabaseCode.includes('if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle.trim() || null;'));
    assert.ok(supabaseCode.includes('payload.rating = Math.min(5, Math.max(0, Number(updates.rating)))'));
    assert.ok(supabaseCode.includes('payload.review_count = Math.max(0, Math.round(Number(updates.review_count)))'));
  });
});
