import { useMemo, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { businessesData } from '../utils/storage';
import { ShopLogo } from './ShopLogo';

interface ShopSwitcherModalProps {
  isOpen: boolean;
  activeSlug: string;
  onClose: () => void;
  onSelectShop: (slug: string) => void;
}

const FEATURED_SLUGS = ['al-noor-shawarma', 'riffa-karak'];

export function ShopSwitcherModal({
  isOpen,
  activeSlug,
  onClose,
  onSelectShop,
}: ShopSwitcherModalProps) {
  const [query, setQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('All');

  const allShops = useMemo(() => {
    return Object.entries(businessesData).map(([slug, shop]) => ({
      slug,
      ...shop,
      isFeatured: FEATURED_SLUGS.includes(slug),
    }));
  }, []);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    allShops.forEach((s) => {
      if (s.cuisine) set.add(s.cuisine);
    });
    return ['All', ...Array.from(set)];
  }, [allShops]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allShops.filter((shop) => {
      const matchesCuisine = cuisineFilter === 'All' || shop.cuisine === cuisineFilter;
      if (!matchesCuisine) return false;
      if (!q) return true;
      return (
        shop.name.toLowerCase().includes(q) ||
        shop.area.toLowerCase().includes(q) ||
        shop.slug.toLowerCase().includes(q) ||
        (shop.cuisine ?? '').toLowerCase().includes(q)
      );
    });
  }, [allShops, cuisineFilter, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Switch Bahrain Restaurant"
    >
      <div className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-neutral-300" />
        </div>

        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold text-neutral-900">
              Bahrain Restaurants Directory
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {allShops.length} storefronts ready · Preview any URL slug with ?shop=slug
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close directory"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-4 pb-3 border-b border-neutral-100 space-y-3 bg-neutral-50/70">
          <div className="relative">
            <Search className="h-4 w-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurant name, area (e.g. Riffa, Muharraq, Adliya)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-400"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {cuisines.map((cat) => {
              const active = cuisineFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCuisineFilter(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500">
              No restaurants matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((shop) => {
              const isCurrent = shop.slug === activeSlug;
              return (
                <button
                  key={shop.slug}
                  type="button"
                  onClick={() => {
                    onSelectShop(shop.slug);
                    onClose();
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'border-neutral-900 bg-neutral-50'
                      : 'border-neutral-200/80 bg-white hover:border-neutral-300 hover:bg-neutral-50/50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <ShopLogo
                      src={shop.logo}
                      name={shop.name}
                      accentColor={shop.accentColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-neutral-900 truncate">
                          {shop.name}
                        </span>
                        {shop.isFeatured && (
                          <span className="text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md shrink-0">
                            Sample
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-neutral-500 mt-0.5 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{shop.area}</span>
                        <span aria-hidden="true">·</span>
                        <span>{shop.menu.length} items</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-neutral-400">?shop={shop.slug}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 whitespace-nowrap ${
                      isCurrent
                        ? 'bg-neutral-900 text-white'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {isCurrent ? 'Active' : 'Open'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
