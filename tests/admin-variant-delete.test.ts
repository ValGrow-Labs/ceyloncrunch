import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Admin Product Variant Deletion & Synchronization', () => {
  it('wires saveProductVariants from StoreContext to ProductsTab in Admin.tsx', () => {
    const adminCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/Admin.tsx'),
      'utf-8'
    );
    assert.ok(
      adminCode.includes('onSaveProductVariants={saveProductVariants}'),
      'Admin.tsx must pass onSaveProductVariants={saveProductVariants} to ProductsTab'
    );
  });

  it('preserves existing variant stock/originalPrice and checks save result in ProductsTab.tsx', () => {
    const productsTabCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/admin/ProductsTab.tsx'),
      'utf-8'
    );
    assert.ok(
      productsTabCode.includes('originalPrice: v.originalPrice'),
      'ProductsTab must preserve originalPrice on variant rows'
    );
    assert.ok(
      productsTabCode.includes('stock: v.stock'),
      'ProductsTab must preserve stock on existing variant rows'
    );
    assert.ok(
      productsTabCode.includes('variantRes = await onSaveProductVariants(editingProduct.id, sortedVariants)'),
      'ProductsTab must await and capture onSaveProductVariants result'
    );
    assert.ok(
      productsTabCode.includes('if (res.success && variantRes.success)'),
      'ProductsTab must require both product details and variant sync to succeed before closing form'
    );
  });

  it('checks delete/update/insert errors and passes slug in variant sync', () => {
    const storeCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/store.tsx'),
      'utf-8'
    );
    assert.ok(
      storeCode.includes('await adminSyncProductVariants(productId, sorted, prodSlug)'),
      'saveProductVariants must pass prodSlug to adminSyncProductVariants'
    );

    const supabaseCode = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/supabase.ts'),
      'utf-8'
    );
    assert.ok(
      supabaseCode.includes('const { error: deleteErr } = await supabase.from(\'product_variants\').delete().in(\'id\', toDelete)'),
      'adminSyncProductVariants must check deleteErr when removing deleted variants'
    );
  });
});
