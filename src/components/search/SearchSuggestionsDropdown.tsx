import React, { useState } from 'react';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { CATEGORIES, Product, formatRs, getLowestPrice } from '../../data/products';
import { SmartSearchResult } from '../../lib/smartSearch';

interface SearchSuggestionsDropdownProps {
  query: string;
  searchResult: SmartSearchResult;
  onSelectProduct: (product: Product) => void;
  onViewAll: () => void;
  onQuickTerm?: (term: string) => void;
  highlightedIndex: number;
  onHoverIndex?: (index: number) => void;
  maxItems?: number;
  compact?: boolean;
}

const SuggestionThumb: React.FC<{ product: Product; compact?: boolean }> = ({
  product,
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const imgSrc = product.images?.[0];
  const hasValidImg = !imgError && Boolean(imgSrc) && imgSrc !== '/img/product-1.jpg';

  return (
    <div
      className={`${
        compact ? 'w-10 h-10' : 'w-11 h-11'
      } rounded-xl overflow-hidden border border-[#EADFD0] bg-[#EADFD0]/40 flex items-center justify-center shrink-0`}
    >
      {hasValidImg ? (
        <img
          src={imgSrc}
          alt={product.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="material-symbols-outlined text-[18px] text-[#8B5E3C]">spa</span>
      )}
    </div>
  );
};

export const SearchSuggestionsDropdown: React.FC<SearchSuggestionsDropdownProps> = ({
  query,
  searchResult,
  onSelectProduct,
  onViewAll,
  onQuickTerm,
  highlightedIndex,
  onHoverIndex,
  maxItems = 6,
  compact = false,
}) => {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const totalMatches = searchResult.products.length;
  const visibleProducts = searchResult.products.slice(0, maxItems);

  return (
    <div
      role="listbox"
      aria-label="Product search suggestions"
      className="mt-2 w-full bg-white border border-[#EADFD0] rounded-2xl shadow-2xl overflow-hidden z-50"
    >
      {visibleProducts.length > 0 ? (
        <>
          <div className="px-3.5 py-2 bg-[#FBF7F0] border-b border-[#EADFD0]/80 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#6B6B6B]">
            <span className="inline-flex items-center gap-1.5 text-[#1F3D2B]">
              {searchResult.didYouMean ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#B5741E]" />
                  <span>
                    Showing matches for{' '}
                    <strong className="text-[#1F3D2B]">&ldquo;{searchResult.didYouMean}&rdquo;</strong>
                  </span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>
                    {totalMatches} {totalMatches === 1 ? 'product' : 'products'} found
                  </span>
                </>
              )}
            </span>
            <span className="hidden sm:inline text-[10px] text-[#8B5E3C]">
              Click to view product
            </span>
          </div>

          <ul className="divide-y divide-[#EADFD0]/50 max-h-[340px] overflow-y-auto">
            {visibleProducts.map((product, idx) => {
              const { price, inStock, weight } = getLowestPrice(product);
              const categoryLabel =
                CATEGORIES.find((c) => c.slug === product.category)?.name ??
                product.category.replace(/-/g, ' ');
              const isHighlighted = idx === highlightedIndex;

              return (
                <li key={product.id} role="option" aria-selected={isHighlighted}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectProduct(product);
                    }}
                    onMouseEnter={() => onHoverIndex?.(idx)}
                    className={`w-full text-left flex items-center justify-between gap-3 ${
                      compact ? 'px-3 py-2.5' : 'px-4 py-2.5'
                    } transition-colors cursor-pointer ${
                      isHighlighted ? 'bg-[#FBF7F0]' : 'hover:bg-[#FBF7F0]/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SuggestionThumb product={product} compact={compact} />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#1F3D2B] truncate">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#6B6B6B] truncate">
                          <span className="truncate">{categoryLabel}</span>
                          {weight && (
                            <>
                              <span>·</span>
                              <span>from {weight}</span>
                            </>
                          )}
                          {!inStock && (
                            <>
                              <span>·</span>
                              <span className="text-rose-600 font-medium">Out of stock</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-[#1F3D2B] tabular-nums">
                        {formatRs(price)}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#8B5E3C]" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onViewAll();
            }}
            className="w-full px-4 py-2.5 bg-[#FBF7F0]/80 hover:bg-[#EADFD0]/50 border-t border-[#EADFD0] text-xs font-bold text-[#1F3D2B] flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>
              View all {totalMatches} {totalMatches === 1 ? 'result' : 'results'} for &ldquo;
              {trimmed}&rdquo;
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#8B5E3C]" />
          </button>
        </>
      ) : (
        <div className="p-4 text-center space-y-2.5">
          <p className="text-xs font-medium text-[#424843]">
            No exact matches for &ldquo;{trimmed}&rdquo;. Try one of our popular items:
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {['Cashews', 'Cranberries', 'Almonds', 'Dates', 'Cinnamon'].map((term) => (
              <button
                key={term}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onQuickTerm?.(term);
                }}
                className="px-2.5 py-1 rounded-full bg-[#FBF7F0] hover:bg-[#EADFD0] border border-[#EADFD0] text-[11px] font-semibold text-[#1F3D2B] transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
