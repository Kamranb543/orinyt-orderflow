import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Globe,
  Lock,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Store,
} from 'lucide-react';
import type { CartItem, Language, MenuItem, Restaurant } from '../types/business';
import { UI_COPY } from '../utils/i18n';
import { formatBHD } from '../utils/storage';
import { FoodThumbnail } from './FoodThumbnail';
import { ShopLogo } from './ShopLogo';

interface StorefrontProps {
  slug: string;
  restaurant: Restaurant;
  cart: Record<string, CartItem>;
  lang: Language;
  isDemoMode: boolean;
  onToggleLang: () => void;
  onAddItem: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenCheckout: () => void;
  onOpenManage: () => void;
  onOpenSwitcher: () => void;
}

export function Storefront({
  slug,
  restaurant,
  cart,
  lang,
  isDemoMode,
  onToggleLang,
  onAddItem,
  onUpdateQty,
  onOpenCheckout,
  onOpenManage,
  onOpenSwitcher,
}: StorefrontProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [coverFailed, setCoverFailed] = useState(!restaurant.coverImage);

  useEffect(() => {
    setCoverFailed(!restaurant.coverImage);
  }, [restaurant.coverImage]);

  const t = UI_COPY[lang];
  const isAr = lang === 'ar';

  const displayShopName = isAr && restaurant.nameAr ? restaurant.nameAr : restaurant.name;
  const displayArea = isAr && restaurant.areaAr ? restaurant.areaAr : restaurant.area;

  const getItemName = (item: MenuItem) => (isAr && item.nameAr ? item.nameAr : item.name);
  const getItemDesc = (item: MenuItem) =>
    isAr && item.descriptionAr ? item.descriptionAr : item.description;
  const getItemBadge = (item: MenuItem) => (isAr && item.badgeAr ? item.badgeAr : item.badge);
  const getItemCategory = (item: MenuItem) =>
    isAr && item.categoryAr ? item.categoryAr : item.category;

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    restaurant.menu.forEach((item) => {
      if (item.category && !map.has(item.category)) {
        map.set(item.category, isAr && item.categoryAr ? item.categoryAr : item.category);
      }
    });
    return [{ key: 'All', label: t.allCategories }, ...Array.from(map.entries()).map(([key, label]) => ({ key, label }))];
  }, [restaurant.menu, isAr, t.allCategories]);

  const activeCategory = categories.some((c) => c.key === selectedCategory)
    ? selectedCategory
    : 'All';

  const popularItems = useMemo(
    () => restaurant.menu.filter((item) => item.popular && item.inStock),
    [restaurant.menu],
  );

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return restaurant.menu.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.nameAr ?? '').toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.descriptionAr ?? '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [restaurant.menu, activeCategory, searchQuery]);

  const cartSummary = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    Object.values(cart).forEach(({ item, quantity }) => {
      count += quantity;
      subtotal += item.price * quantity;
    });
    return { count, subtotal };
  }, [cart]);

  const getBadgeStyle = (badge?: string) => {
    const b = (badge ?? '').toLowerCase();
    if (b.includes('spicy') || badge?.includes('حار')) {
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    }
    if (b.includes('chef') || badge?.includes('الشيف')) {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
    }
    return 'bg-amber-50 text-amber-800 border-amber-200/80';
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-[#F5F6F7] text-neutral-900 pb-28">
      {/* Top Utility Bar (Hides Switch Restaurant unless ?demo=true) */}
      <nav className="max-w-5xl mx-auto px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {isDemoMode ? (
            <button
              type="button"
              onClick={onOpenSwitcher}
              className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-900 bg-white border border-neutral-200/80 px-3 py-1.5 rounded-xl shadow-2xs transition-colors whitespace-nowrap shrink-0"
            >
              <Store className="h-3.5 w-3.5" />
              <span>{t.switchRestaurant}</span>
              <span className="hidden sm:inline text-neutral-400">·</span>
              <span className="hidden sm:inline font-mono text-[11px] text-neutral-500">
                ?shop={slug}
              </span>
            </button>
          ) : (
            <div className="text-xs font-medium text-neutral-500 truncate">
              {displayShopName}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch Language"
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-neutral-200/80 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 inline-flex items-center gap-1.5 shadow-2xs transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5 text-neutral-500" />
            <span>{isAr ? 'EN' : 'عربي'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenManage}
            className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-white/80 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{t.ownerMenu}</span>
          </button>
        </div>
      </nav>

      {/* Cover Banner + Overlapping Restaurant Hero Card */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 pt-1 pb-5">
        <div className="bg-white border border-neutral-200/80 rounded-3xl overflow-hidden shadow-xs">
          {/* Wide Cover Banner */}
          <div className="relative h-36 sm:h-48 md:h-56 w-full overflow-hidden bg-neutral-900">
            {!coverFailed && restaurant.coverImage ? (
              <img
                src={restaurant.coverImage}
                alt={`${displayShopName} cover`}
                referrerPolicy="no-referrer"
                onError={() => setCoverFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background: `linear-gradient(135deg, #141417 0%, ${restaurant.accentColor} 165%)`,
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
          </div>

          {/* Overlapping Identity & Metadata */}
          <div className="px-4 sm:px-6 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 -mt-9 sm:-mt-11 relative z-10">
              <div className="flex items-end gap-3.5 min-w-0">
                <div className="rounded-2xl ring-4 ring-white shadow-md bg-white shrink-0">
                  <ShopLogo
                    src={restaurant.logo}
                    name={restaurant.name}
                    accentColor={restaurant.accentColor}
                    size="lg"
                  />
                </div>
                <div className="pb-0.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/90 text-emerald-800 text-[11px] sm:text-xs font-semibold whitespace-nowrap shadow-2xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{t.openDirectBadge}</span>
                  </span>
                </div>
              </div>

              {/* Rating & Prep Time */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-neutral-600 sm:pb-1">
                <span className="inline-flex items-center gap-1 font-semibold text-neutral-900">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                  <span className="font-mono tabular-nums">
                    {(restaurant.rating ?? 4.8).toFixed(1)}
                  </span>
                  <span className="font-normal text-neutral-500">
                    ({restaurant.reviewCount ?? '120+'})
                  </span>
                </span>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-700 font-medium">
                  <Clock className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                  <span>{restaurant.prepTime ?? '25–35 mins'}</span>
                </span>
              </div>
            </div>

            <div className="mt-3.5 space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-neutral-900 text-balance">
                {displayShopName}
              </h1>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-neutral-600">
                <span className="inline-flex items-center gap-1 font-medium text-neutral-800">
                  <MapPin className="h-3.5 w-3.5 text-neutral-500 shrink-0" />
                  <span>
                    {displayArea === 'Bahrain' || displayArea === t.bahrain
                      ? t.bahrain
                      : `${displayArea}, ${t.bahrain}`}
                  </span>
                </span>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
                <span className="font-mono tabular-nums text-xs text-neutral-500">
                  {t.deliveryFeeLabel} {formatBHD(restaurant.deliveryFee)}
                </span>
                <span aria-hidden="true" className="text-neutral-300">
                  ·
                </span>
                <span className="text-xs text-neutral-500">{t.pickupFree}</span>
              </div>
            </div>

            {/* Search Input */}
            <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className={`h-4 w-4 text-neutral-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                    isAr ? 'right-3.5' : 'left-3.5'
                  }`}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder(displayShopName)}
                  className={`w-full py-2.5 text-sm bg-neutral-50 border border-neutral-200/80 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400 transition-colors ${
                    isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'
                  }`}
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <span>{t.cashAndBenefit}</span>
                <span aria-hidden="true">·</span>
                <span>{t.instantWhatsApp}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Popular Now Horizontal Highlights Strip */}
      {popularItems.length > 0 && !searchQuery.trim() && (
        <section aria-label={t.mostOrdered} className="max-w-5xl mx-auto pb-5">
          <div className="px-4 sm:px-6 mb-2.5 flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-orange-500 shrink-0" />
            <h2 className="text-base font-display font-bold text-neutral-900">
              {t.mostOrdered}
            </h2>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 sm:px-6 pb-1 snap-x">
            {popularItems.map((item) => {
              const qty = cart[item.id]?.quantity ?? 0;
              const badgeText = getItemBadge(item);

              return (
                <div
                  key={`pop-${item.id}`}
                  className="w-44 sm:w-52 shrink-0 snap-start bg-white border border-neutral-200/80 rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xs"
                >
                  <div className="relative">
                    <FoodThumbnail
                      src={item.image}
                      alt={getItemName(item)}
                      accentColor={restaurant.accentColor}
                      className="w-full h-28 sm:h-32 rounded-none border-0"
                    />
                    {badgeText && (
                      <span
                        className={`absolute top-2 ${
                          isAr ? 'right-2' : 'left-2'
                        } text-[10px] font-semibold px-2 py-0.5 rounded-md border backdrop-blur-xs shadow-2xs ${getBadgeStyle(
                          badgeText,
                        )}`}
                      >
                        {badgeText}
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                    <h3 className="text-xs sm:text-sm font-display font-semibold text-neutral-900 line-clamp-2 leading-snug">
                      {getItemName(item)}
                    </h3>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-neutral-900">
                        {formatBHD(item.price)}
                      </span>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddItem(item)}
                          aria-label={`${t.add} ${getItemName(item)}`}
                          className="h-9 w-9 rounded-xl text-white flex items-center justify-center shadow-xs active:scale-95 transition-transform shrink-0"
                          style={{ backgroundColor: restaurant.accentColor }}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease ${getItemName(item)}`}
                            className="h-8 w-8 flex items-center justify-center text-neutral-700 hover:bg-neutral-200/70"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center font-mono tabular-nums text-xs font-bold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase ${getItemName(item)}`}
                            className="h-8 w-8 flex items-center justify-center text-white"
                            style={{ backgroundColor: restaurant.accentColor }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Horizontal Category Filter Pills */}
      <section aria-label="Menu Categories" className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {categories.map((category) => {
            const isActive = activeCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                onClick={() => setSelectedCategory(category.key)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 transition-all min-h-[40px] ${
                  isActive
                    ? 'text-white shadow-xs'
                    : 'bg-white text-neutral-700 border border-neutral-200/80 hover:border-neutral-300 hover:text-neutral-900'
                }`}
                style={isActive ? { backgroundColor: restaurant.accentColor } : undefined}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Grid */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-display font-bold text-neutral-900">
            {activeCategory === 'All'
              ? t.fullMenu
              : categories.find((c) => c.key === activeCategory)?.label ?? activeCategory}
          </h2>
          <span className="text-xs text-neutral-500 tabular-nums">
            {filteredMenu.length} {filteredMenu.length === 1 ? t.itemSingular : t.itemPlural}
          </span>
        </div>

        {filteredMenu.length === 0 ? (
          <div className="bg-white border border-neutral-200/80 rounded-2xl p-10 text-center">
            <p className="text-sm font-medium text-neutral-700">{t.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-semibold underline underline-offset-4 text-neutral-900"
            >
              {t.showAll}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredMenu.map((item) => {
              const cartEntry = cart[item.id];
              const qty = cartEntry?.quantity ?? 0;
              const badgeText = getItemBadge(item);

              return (
                <article
                  key={item.id}
                  className={`bg-white border rounded-2xl p-3.5 sm:p-4 flex items-stretch justify-between gap-3.5 transition-all ${
                    item.inStock
                      ? 'border-neutral-200/80 hover:border-neutral-300'
                      : 'border-neutral-200/60 bg-neutral-50/75 opacity-80'
                  }`}
                >
                  {/* Left Content: Badge, Title, Description, Price & Stepper */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {badgeText && (
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${getBadgeStyle(
                              badgeText,
                            )}`}
                          >
                            {badgeText}
                          </span>
                        )}
                        {!item.inStock && (
                          <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 px-2 py-0.5 rounded-md">
                            {t.soldOut}
                          </span>
                        )}
                        {!badgeText && item.inStock && (
                          <span className="text-[11px] text-neutral-400 font-medium">
                            {getItemCategory(item)}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-display font-bold text-neutral-900 leading-snug">
                        {getItemName(item)}
                      </h3>

                      {getItemDesc(item) && (
                        <p className="text-xs text-neutral-500 leading-relaxed line-clamp-2">
                          {getItemDesc(item)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-neutral-900">
                        {formatBHD(item.price)}
                      </span>

                      {!item.inStock ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-neutral-100 text-neutral-400 text-xs font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
                        >
                          {t.unavailable}
                        </button>
                      ) : qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddItem(item)}
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1 shadow-xs active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
                          style={{ backgroundColor: restaurant.accentColor }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t.add}</span>
                        </button>
                      ) : (
                        <div
                          className="inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden"
                          aria-label={`Quantity for ${getItemName(item)}`}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${getItemName(item)}`}
                            className="min-h-[40px] min-w-[38px] flex items-center justify-center text-neutral-700 hover:bg-neutral-200/70 transition-colors"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono tabular-nums text-xs sm:text-sm font-bold text-neutral-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase quantity of ${getItemName(item)}`}
                            className="min-h-[40px] min-w-[38px] flex items-center justify-center text-white transition-opacity hover:opacity-90"
                            style={{ backgroundColor: restaurant.accentColor }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Thumbnail */}
                  <FoodThumbnail
                    src={item.image}
                    alt={getItemName(item)}
                    accentColor={restaurant.accentColor}
                    soldOut={!item.inStock}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl self-center"
                  />
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-4 text-center sm:text-start flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
        <span>
          {t.directOrderingFooter} · {displayShopName} · {displayArea}
        </span>
        <div className="flex items-center gap-4">
          {isDemoMode && (
            <button
              type="button"
              onClick={onOpenSwitcher}
              className="hover:text-neutral-700 underline underline-offset-4 transition-colors"
            >
              {t.browseAllShops}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenManage}
            className="hover:text-neutral-700 underline underline-offset-4 transition-colors"
          >
            {t.ownerPortal}
          </button>
        </div>
      </footer>

      {/* Floating Sticky Bottom Cart Bar */}
      {cartSummary.count > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-3 pt-2 bg-gradient-to-t from-[#F5F6F7] via-[#F5F6F7]/95 to-transparent pointer-events-none">
          <div className="max-w-5xl mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={onOpenCheckout}
              className="w-full h-14 px-4 sm:px-5 rounded-2xl text-white shadow-lg flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
              style={{ backgroundColor: restaurant.accentColor }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ShoppingBag className="h-4 w-4 shrink-0 opacity-95" />
                <span className="font-display font-semibold text-sm sm:text-base truncate">
                  {t.viewOrder}
                </span>
                <span aria-hidden="true" className="opacity-70">
                  •
                </span>
                <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold whitespace-nowrap">
                  {cartSummary.count}{' '}
                  {cartSummary.count === 1 ? t.itemSingular : t.itemPlural}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono tabular-nums text-sm sm:text-base font-bold">
                  {formatBHD(cartSummary.subtotal)}
                </span>
                <ChevronRight
                  className={`h-4 w-4 opacity-90 ${isAr ? 'rotate-180' : ''}`}
                />
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
