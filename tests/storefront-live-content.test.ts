import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_NAV_LINKS,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_STOREFRONT_CONFIG,
  normalizeStorefrontConfig,
  sanitizeStorefrontConfigForPublicDb,
} from '../src/lib/storefrontConfig.ts';

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

describe('Storefront live config normalization & sanitization', () => {
  it('returns real brand defaults when normalizing empty input', () => {
    const cfg = normalizeStorefrontConfig(null);
    assert.deepEqual(cfg.hero, DEFAULT_HERO_CONFIG);
    assert.equal(cfg.homepage.announcementText, DEFAULT_HOMEPAGE_CONFIG.announcementText);
    assert.equal(cfg.homepage.sections.length, DEFAULT_HOMEPAGE_SECTIONS.length);
    assert.deepEqual(cfg.navigation, DEFAULT_NAV_LINKS);
    assert.deepEqual(cfg.footer, DEFAULT_FOOTER_CONFIG);
    assert.deepEqual(cfg.payments, DEFAULT_PAYMENT_SETTINGS);
    assert.deepEqual(cfg, DEFAULT_STOREFRONT_CONFIG);
  });

  it('merges partial section overrides while preserving reordered sections and backfilling missing IDs', () => {
    const partial = {
      hero: { ...DEFAULT_HERO_CONFIG, headline: 'Handcrafted Snacks' },
      homepage: {
        announcementText: 'Free delivery all weekend',
        sections: [
          {
            id: 'sec-bestsellers',
            name: 'Popular Picks Showcase',
            description: 'Featured',
            enabled: false,
          },
          {
            id: 'sec-hero',
            name: 'Artisan Hero Banner',
            description: 'Hero',
            enabled: true,
          },
        ],
      },
    };

    const normalized = normalizeStorefrontConfig(partial);
    assert.equal(normalized.hero.headline, 'Handcrafted Snacks');
    assert.equal(normalized.hero.primaryCta, DEFAULT_HERO_CONFIG.primaryCta);
    assert.equal(normalized.homepage.announcementText, 'Free delivery all weekend');
    assert.equal(normalized.homepage.sections[0].id, 'sec-bestsellers');
    assert.equal(normalized.homepage.sections[0].enabled, false);
    assert.equal(normalized.homepage.sections[1].id, 'sec-hero');
    assert.equal(normalized.homepage.sections.length, DEFAULT_HOMEPAGE_SECTIONS.length);
  });

  it('strips PayHere secret key before writing public storefront config', () => {
    const cfg = normalizeStorefrontConfig({
      payments: {
        ...DEFAULT_PAYMENT_SETTINGS,
        payhere: {
          ...DEFAULT_PAYMENT_SETTINGS.payhere,
          merchant_id: '123456',
          secret: 'super-secret-payhere-key',
          sandbox: false,
        },
      },
    });

    const sanitized = sanitizeStorefrontConfigForPublicDb(cfg);
    assert.equal(sanitized.payments.payhere.merchant_id, '123456');
    assert.equal(sanitized.payments.payhere.secret, '');
    assert.equal(sanitized.payments.payhere.sandbox, false);
    assert.equal(cfg.payments.payhere.secret, 'super-secret-payhere-key');
  });
});

describe('Admin tabs and Storefront consumers live wiring', () => {
  it('wires all 5 admin storefront content tabs to StoreContext instead of isolated storage or dead APIs', () => {
    const tabs = [
      'src/components/admin/HeroSectionTab.tsx',
      'src/components/admin/HomepageSectionsTab.tsx',
      'src/components/admin/NavigationTab.tsx',
      'src/components/admin/FooterTab.tsx',
      'src/components/admin/PaymentsTab.tsx',
    ];

    for (const tabPath of tabs) {
      const code = readProjectFile(tabPath);
      assert.ok(code.includes('useStore'), `${tabPath} must use useStore()`);
      assert.ok(
        code.includes('updateStorefrontConfig'),
        `${tabPath} must persist edits via updateStorefrontConfig()`
      );
    }

    const paymentsCode = readProjectFile('src/components/admin/PaymentsTab.tsx');
    assert.equal(
      paymentsCode.includes('/api/settings'),
      false,
      'PaymentsTab must not call non-existent /api/settings'
    );
  });

  it('wires Home, Header, Footer, WhatsAppButton, Checkout, and OrderConfirmed to live storefrontConfig', () => {
    const home = readProjectFile('src/pages/Home.tsx');
    assert.ok(home.includes('storefrontConfig'));
    assert.ok(home.includes('sec-announcement'));
    assert.ok(home.includes('p.isFeatured'));
    assert.ok(home.includes('hero.headline'));

    const header = readProjectFile('src/components/layout/Header.tsx');
    assert.ok(header.includes('storefrontConfig.navigation.map'));
    assert.ok(header.includes('storefrontConfig.footer.contactPhone'));

    const footer = readProjectFile('src/components/layout/Footer.tsx');
    assert.ok(footer.includes('storefrontConfig.footer'));
    assert.ok(footer.includes('footer.contactPhone'));
    assert.ok(footer.includes('footer.contactEmail'));
    assert.ok(footer.includes('footer.tiktokUrl'));

    const whatsapp = readProjectFile('src/components/layout/WhatsAppButton.tsx');
    assert.ok(whatsapp.includes('storefrontConfig.footer.whatsapp'));
    assert.ok(
      whatsapp.includes(
        'Hello, I would like to inquire about your handcrafted provisions. Please tell me about your products.'
      ),
      'WhatsAppButton must preserve the required pre-filled inquiry message'
    );

    const checkout = readProjectFile('src/pages/Checkout.tsx');
    assert.ok(checkout.includes('storefrontConfig.payments'));
    assert.ok(checkout.includes('enabledMethods'));
    assert.ok(checkout.includes('codFee'));
    assert.ok(checkout.includes('finalOrderTotal'));

    const confirmed = readProjectFile('src/pages/OrderConfirmed.tsx');
    assert.ok(confirmed.includes('storefrontConfig.payments.bank_transfer'));
    assert.ok(confirmed.includes('bankConfig.account_number'));
    assert.ok(confirmed.includes('bankConfig.instructions'));
  });
});
