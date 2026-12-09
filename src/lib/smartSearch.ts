import { CATEGORIES, Product } from '../data/products';

export interface SmartSearchMatch {
  product: Product;
  score: number;
  matchedInName: boolean;
  correctedTerm?: string;
}

export interface SmartSearchResult {
  matches: SmartSearchMatch[];
  products: Product[];
  didYouMean: string | null;
  usedPartialFallback: boolean;
}

const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'for',
  'in',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
]);

// Bidirectional true equivalent terms (lowercase normalized stems)
const SYNONYM_GROUPS: string[][] = [
  ['peanut', 'groundnut', 'kadalai'],
  ['cashew', 'kaju', 'cadju'],
  ['cinnamon', 'kurundu'],
  ['cardamom', 'enasal'],
  ['clove', 'karabu'],
  ['pepper', 'peppercorn'],
  ['jalapeno', 'spicy', 'hot', 'chilli', 'chili'],
  ['chocolate', 'cacao', 'cocoa'],
  ['hamper', 'gift', 'basket'],
  ['gourmia', 'gourmet'],
  ['raisin', 'kismis', 'sultana'],
  ['date', 'khajoor'],
  ['honey', 'bee', 'nectar'],
  ['snack', 'snacking', 'healthy'],
];

// One-way broad term -> specific product terms (e.g. searching "berries" finds cranberries, strawberries, goji)
const BROAD_SYNONYMS: Record<string, string[]> = {
  berry: ['cranberry', 'strawberry', 'goji', 'gojiberry', 'cherry', 'blueberry', 'raisin'],
  nut: ['almond', 'cashew', 'pistachio', 'walnut', 'peanut', 'hazelnut', 'pecan', 'macadamia'],
  dried: [
    'raisin',
    'apricot',
    'fig',
    'kiwi',
    'mango',
    'papaya',
    'peach',
    'pineapple',
    'plum',
    'prune',
    'strawberry',
    'cranberry',
    'cherry',
    'banana',
  ],
  spice: ['cinnamon', 'pepper', 'cardamom', 'clove', 'rosemary'],
  seed: ['chia', 'flax', 'pumpkin', 'sunflower', 'hemp', 'quinoa', 'sesame', 'melon', 'watermelon'],
  mix: ['trail', 'blend', 'energy', 'exotic', 'club', 'fruity', 'bundle'],
};

const SYNONYM_MAP = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    let set = SYNONYM_MAP.get(term);
    if (!set) {
      set = new Set<string>();
      SYNONYM_MAP.set(term, set);
    }
    for (const peer of group) {
      if (peer !== term) set.add(peer);
    }
  }
}
for (const [broad, specifics] of Object.entries(BROAD_SYNONYMS)) {
  let set = SYNONYM_MAP.get(broad);
  if (!set) {
    set = new Set<string>();
    SYNONYM_MAP.set(broad, set);
  }
  for (const s of specifics) set.add(s);
}

/**
 * Normalize text: lowercase, strip diacritics (e.g. jalapeño -> jalapeno),
 * normalize separators into spaces, and collapse whitespace.
 */
export function normalizeText(input: string): string {
  return (input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[&/_-]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Fold common English plural endings to singular stem so
 * "cranberry", "cranberries", "almonds", "spices", "boxes" match uniformly.
 */
export function stemWord(word: string): string {
  const w = word.trim().toLowerCase();
  if (w.length <= 3) return w;

  if (w.endsWith('ies') && w.length > 4) {
    return w.slice(0, -3) + 'y';
  }
  if (w.endsWith('oes') && w.length > 4) {
    return w.slice(0, -2);
  }
  if (/(ch|sh|x|z)es$/.test(w) && w.length > 4) {
    return w.slice(0, -2);
  }
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && w.length > 3) {
    return w.slice(0, -1);
  }
  return w;
}

/**
 * Collapse consecutive repeated characters (e.g. "cranberry" -> "cranbery",
 * "cinnamon" -> "cinamon", "wallnut" -> "walnut") to forgive double-letter typos.
 */
export function collapseDoubles(word: string): string {
  return word.replace(/(.)\1+/g, '$1');
}

/**
 * Optimal string alignment (Damerau-Levenshtein) distance:
 * counts insertions, deletions, substitutions, and adjacent transpositions as cost 1.
 */
export function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );

  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1); // transposition
      }
      dp[i][j] = val;
    }
  }

  return dp[lenA][lenB];
}

function tokenize(text: string): string[] {
  const norm = normalizeText(text);
  return norm ? norm.split(' ') : [];
}

interface TokenMatchResult {
  score: number;
  matchedTargetWord?: string;
  isFuzzy: boolean;
}

/**
 * Score how well a single query token matches a single target token (0..100).
 */
function scoreSingleTokenPair(queryToken: string, targetToken: string): TokenMatchResult {
  if (!queryToken || !targetToken) return { score: 0, isFuzzy: false };

  if (queryToken === targetToken) {
    return { score: 100, matchedTargetWord: targetToken, isFuzzy: false };
  }

  const qStem = stemWord(queryToken);
  const tStem = stemWord(targetToken);

  if (qStem === tStem) {
    return { score: 96, matchedTargetWord: targetToken, isFuzzy: false };
  }

  const qCollapsed = collapseDoubles(qStem);
  const tCollapsed = collapseDoubles(tStem);

  if (qCollapsed.length >= 3 && qCollapsed === tCollapsed) {
    return { score: 92, matchedTargetWord: targetToken, isFuzzy: true };
  }

  // Exact prefix match (autocomplete while typing incomplete words)
  if (queryToken.length >= 2 && targetToken.startsWith(queryToken)) {
    const ratio = queryToken.length / targetToken.length;
    return {
      score: Math.round(80 + ratio * 12),
      matchedTargetWord: targetToken,
      isFuzzy: false,
    };
  }
  if (qStem.length >= 3 && tStem.startsWith(qStem)) {
    const ratio = qStem.length / tStem.length;
    return {
      score: Math.round(78 + ratio * 12),
      matchedTargetWord: targetToken,
      isFuzzy: false,
    };
  }

  // Compound/substring match (e.g. "berry" inside "gojiberries" or "strawberry")
  if (qStem.length >= 4 && (targetToken.includes(qStem) || tStem.includes(qStem))) {
    return { score: 74, matchedTargetWord: targetToken, isFuzzy: false };
  }

  // Fuzzy edit-distance match on whole stem
  const minLen = Math.min(qStem.length, tStem.length);
  const maxLen = Math.max(qStem.length, tStem.length);
  if (minLen >= 3 && Math.abs(qStem.length - tStem.length) <= 2) {
    const maxDist = maxLen >= 7 ? 2 : minLen >= 6 ? 2 : 1;
    const dist = damerauLevenshtein(qStem, tStem);
    if (dist <= maxDist) {
      return {
        score: dist === 1 ? 72 : 60,
        matchedTargetWord: targetToken,
        isFuzzy: true,
      };
    }

    const collapsedDist = damerauLevenshtein(qCollapsed, tCollapsed);
    const collapsedMaxDist =
      Math.max(qCollapsed.length, tCollapsed.length) >= 7 ? 2 : Math.min(qCollapsed.length, tCollapsed.length) >= 6 ? 2 : 1;
    if (collapsedDist <= collapsedMaxDist) {
      return {
        score: collapsedDist === 1 ? 70 : 58,
        matchedTargetWord: targetToken,
        isFuzzy: true,
      };
    }
  }

  // Fuzzy prefix match for incomplete + misspelled words (e.g. "cranbry" -> "cranberries")
  if (qCollapsed.length >= 5 && tCollapsed.length > qCollapsed.length) {
    const sliceEqual = tCollapsed.slice(0, qCollapsed.length);
    const slicePlusOne = tCollapsed.slice(0, qCollapsed.length + 1);
    const distPrefix = Math.min(
      damerauLevenshtein(qCollapsed, sliceEqual),
      damerauLevenshtein(qCollapsed, slicePlusOne)
    );
    if (distPrefix <= 1) {
      return {
        score: 64,
        matchedTargetWord: targetToken,
        isFuzzy: true,
      };
    }
  }

  return { score: 0, isFuzzy: false };
}

function getSynonymsForToken(token: string): string[] {
  const stem = stemWord(token);
  const collapsed = collapseDoubles(stem);
  const out = new Set<string>();

  for (const key of [token, stem, collapsed]) {
    const peers = SYNONYM_MAP.get(key);
    if (peers) {
      for (const p of peers) out.add(p);
    }
  }
  return Array.from(out);
}

interface IndexedField {
  text: string;
  tokens: string[];
  weight: number;
  isName?: boolean;
}

function buildProductFields(product: Product): IndexedField[] {
  const categoryLabel =
    CATEGORIES.find((c) => c.slug === product.category)?.name ??
    product.category.replace(/-/g, ' ');
  const variantText = (product.variants || []).map((v) => v.weight).join(' ');

  const rawFields: Array<{ raw: string; weight: number; isName?: boolean }> = [
    { raw: product.name, weight: 1.0, isName: true },
    { raw: `${categoryLabel} ${product.category}`, weight: 0.58 },
    { raw: `${product.subtitle || ''} ${product.badge || ''}`, weight: 0.55 },
    { raw: variantText, weight: 0.45 },
    { raw: `${product.ingredients || ''} ${product.origin || ''} ${product.roastStyle || ''}`, weight: 0.4 },
    { raw: product.description || '', weight: 0.34 },
  ];

  return rawFields
    .map((f) => ({
      text: normalizeText(f.raw),
      tokens: tokenize(f.raw),
      weight: f.weight,
      isName: f.isName,
    }))
    .filter((f) => f.tokens.length > 0);
}

function scoreProductAgainstTokens(
  product: Product,
  fields: IndexedField[],
  queryNorm: string,
  queryTokens: string[]
): {
  totalScore: number;
  matchedTokenCount: number;
  matchedInName: boolean;
  correctedWords: string[];
} {
  let matchedTokenCount = 0;
  let totalScore = 0;
  let matchedInName = false;
  const correctedWords: string[] = [];

  const nameField = fields[0];
  const nameText = nameField?.text || '';

  // Phrase / substring bonuses on product name and full combined text
  if (queryNorm.length >= 2) {
    if (nameText === queryNorm) {
      totalScore += 180;
      matchedInName = true;
    } else if (nameText.startsWith(queryNorm)) {
      totalScore += 130;
      matchedInName = true;
    } else if (nameText.includes(queryNorm)) {
      totalScore += 95;
      matchedInName = true;
    }

    // Also test spaceless compound match (e.g. "gojiberry" <-> "goji berry")
    const compactQuery = queryNorm.replace(/\s+/g, '');
    const compactName = nameText.replace(/\s+/g, '');
    if (compactQuery.length >= 4 && compactName.includes(compactQuery)) {
      totalScore += 75;
      matchedInName = true;
    }
  }

  for (const qTok of queryTokens) {
    let bestFieldScore = 0;
    let bestInName = false;
    let bestCorrected: string | undefined;

    for (const field of fields) {
      for (const tTok of field.tokens) {
        const direct = scoreSingleTokenPair(qTok, tTok);
        if (direct.score > 0) {
          const weighted = direct.score * field.weight;
          if (weighted > bestFieldScore) {
            bestFieldScore = weighted;
            bestInName = Boolean(field.isName);
            bestCorrected = direct.isFuzzy ? direct.matchedTargetWord : undefined;
          }
        }
      }
    }

    // Synonym fallback if direct/fuzzy score wasn't already a strong name match
    if (bestFieldScore < 55) {
      const synonyms = getSynonymsForToken(qTok);
      for (const syn of synonyms) {
        for (const field of fields) {
          for (const tTok of field.tokens) {
            const synMatch = scoreSingleTokenPair(syn, tTok);
            if (synMatch.score >= 78) {
              const weighted = synMatch.score * field.weight * 0.78;
              if (weighted > bestFieldScore) {
                bestFieldScore = weighted;
                bestInName = Boolean(field.isName);
              }
            }
          }
        }
      }
    }

    // Require a meaningful score so unrelated single-character noise doesn't pass
    if (bestFieldScore >= 20) {
      matchedTokenCount++;
      totalScore += bestFieldScore;
      if (bestInName) matchedInName = true;
      if (bestCorrected) correctedWords.push(bestCorrected);
    }
  }

  if (matchedTokenCount === queryTokens.length && queryTokens.length > 0) {
    totalScore += 60 + (matchedInName ? 25 : 0);
  }

  return {
    totalScore,
    matchedTokenCount,
    matchedInName,
    correctedWords,
  };
}

/**
 * Perform typo-tolerant, plural-aware smart search across products.
 * Returns ranked matches plus an optional corrected term hint when fuzzy matching was used.
 */
export function smartSearchProducts(
  products: Product[],
  rawQuery: string,
  options: { includeInactive?: boolean; limit?: number } = {}
): SmartSearchResult {
  const { includeInactive = false, limit } = options;
  const activeProducts = includeInactive
    ? products
    : products.filter((p) => p.isActive !== false);

  const queryNorm = normalizeText(rawQuery);
  if (!queryNorm) {
    const out = limit ? activeProducts.slice(0, limit) : activeProducts;
    return {
      matches: out.map((product) => ({
        product,
        score: product.isFeatured ? 10 : 1,
        matchedInName: false,
      })),
      products: out,
      didYouMean: null,
      usedPartialFallback: false,
    };
  }

  const allTokens = queryNorm.split(' ').filter(Boolean);
  const meaningfulTokens = allTokens.filter((t) => !STOPWORDS.has(t));
  const queryTokens = meaningfulTokens.length > 0 ? meaningfulTokens : allTokens;

  const fullMatches: SmartSearchMatch[] = [];
  const partialMatches: SmartSearchMatch[] = [];

  for (const product of activeProducts) {
    const fields = buildProductFields(product);
    const evaluated = scoreProductAgainstTokens(product, fields, queryNorm, queryTokens);

    if (evaluated.matchedTokenCount === 0) continue;

    const matchObj: SmartSearchMatch = {
      product,
      score: evaluated.totalScore + (product.isFeatured ? 4 : 0),
      matchedInName: evaluated.matchedInName,
      correctedTerm: evaluated.correctedWords[0],
    };

    if (evaluated.matchedTokenCount === queryTokens.length) {
      fullMatches.push(matchObj);
    } else {
      partialMatches.push(matchObj);
    }
  }

  const sortMatches = (arr: SmartSearchMatch[]) =>
    arr.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.product.rating - a.product.rating;
    });

  sortMatches(fullMatches);
  sortMatches(partialMatches);

  const usedPartialFallback = fullMatches.length === 0 && partialMatches.length > 0;
  let combined = fullMatches.length > 0 ? fullMatches : partialMatches;

  if (limit && limit > 0) {
    combined = combined.slice(0, limit);
  }

  // Determine if top match used fuzzy correction (for subtle UI hint like "Showing matches for Cranberries")
  const topMatch = combined[0];
  let didYouMean: string | null = null;
  if (topMatch && topMatch.correctedTerm) {
    const normName = normalizeText(topMatch.product.name);
    if (!normName.includes(queryNorm)) {
      didYouMean = topMatch.correctedTerm.charAt(0).toUpperCase() + topMatch.correctedTerm.slice(1);
    }
  }

  return {
    matches: combined,
    products: combined.map((m) => m.product),
    didYouMean,
    usedPartialFallback,
  };
}
