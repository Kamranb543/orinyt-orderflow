/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { ManagePage } from './components/ManagePage';
import { ShopSwitcherModal } from './components/ShopSwitcherModal';
import { Storefront } from './components/Storefront';
import type { CartItem, Language, MenuItem, Restaurant } from './types/business';
import { getResolvedRestaurant, resolveShopSlug } from './utils/storage';

interface RouteState {
  path: '/' | '/manage';
  shopSlug: string;
  isDemoMode: boolean;
}

const LANG_STORAGE_KEY = 'bdo_lang_pref_v1';

function loadInitialLang(): Language {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'ar' || stored === 'en') return stored;
  } catch {
    // Ignore
  }
  return 'en';
}

function parseLocation(): RouteState {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const requestedShop = params.get('shop');
  const shopSlug = resolveShopSlug(requestedShop);
  const path = pathname === '/manage' ? '/manage' : '/';
  const isDemoMode = params.get('demo') === 'true';
  return { path, shopSlug, isDemoMode };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseLocation());
  const [lang, setLang] = useState<Language>(() => loadInitialLang());
  const [restaurant, setRestaurant] = useState<Restaurant>(() =>
    getResolvedRestaurant(parseLocation().shopSlug),
  );
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const syncFromStorage = useCallback((slug: string) => {
    const resolved = getResolvedRestaurant(slug);
    setRestaurant(resolved);
    setCart((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const menuById = new Map(resolved.menu.map((m) => [m.id, m]));
      let changed = false;
      const next: Record<string, CartItem> = {};
      for (const [id, entry] of Object.entries(prev)) {
        const latest = menuById.get(id);
        if (!latest || !latest.inStock) {
          changed = true;
          continue;
        }
        if (latest.price !== entry.item.price || latest.name !== entry.item.name) {
          changed = true;
          next[id] = { item: latest, quantity: entry.quantity };
        } else {
          next[id] = entry;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    syncFromStorage(route.shopSlug);
  }, [route.shopSlug, syncFromStorage]);

  useEffect(() => {
    const name = lang === 'ar' && restaurant.nameAr ? restaurant.nameAr : restaurant.name;
    document.title = `${name} — Direct Order`;
  }, [restaurant.name, restaurant.nameAr, lang]);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseLocation();
      setRoute(next);
      setCart({});
      setCheckoutOpen(false);
    };

    const handleOverridesUpdate = (event: Event) => {
      const custom = event as CustomEvent<{ slug?: string }>;
      if (!custom.detail?.slug || custom.detail.slug === route.shopSlug) {
        syncFromStorage(route.shopSlug);
      }
    };

    const handleStorage = () => {
      syncFromStorage(route.shopSlug);
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('bdo-overrides-updated', handleOverridesUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('bdo-overrides-updated', handleOverridesUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, [route.shopSlug, syncFromStorage]);

  const handleToggleLang = () => {
    setLang((prev) => {
      const next: Language = prev === 'en' ? 'ar' : 'en';
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const navigate = (path: '/' | '/manage', shopSlug: string) => {
    const cleanSlug = resolveShopSlug(shopSlug);
    const demoSuffix = route.isDemoMode ? '&demo=true' : '';
    const nextUrl = `${path}?shop=${encodeURIComponent(cleanSlug)}${demoSuffix}`;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    if (cleanSlug !== route.shopSlug) {
      setCart({});
      setCheckoutOpen(false);
    }
    setRoute({ path, shopSlug: cleanSlug, isDemoMode: route.isDemoMode });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddItem = (item: MenuItem) => {
    if (!item.inStock) return;
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: (existing?.quantity ?? 0) + 1,
        },
      };
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return {
        ...prev,
        [itemId]: {
          ...existing,
          quantity: nextQty,
        },
      };
    });
  };

  return (
    <>
      {route.path === '/manage' ? (
        <ManagePage
          slug={route.shopSlug}
          restaurant={restaurant}
          isDemoMode={route.isDemoMode}
          onBackToStore={() => navigate('/', route.shopSlug)}
          onOpenSwitcher={() => setSwitcherOpen(true)}
        />
      ) : (
        <>
          <Storefront
            slug={route.shopSlug}
            restaurant={restaurant}
            cart={cart}
            lang={lang}
            isDemoMode={route.isDemoMode}
            onToggleLang={handleToggleLang}
            onAddItem={handleAddItem}
            onUpdateQty={handleUpdateQty}
            onOpenCheckout={() => setCheckoutOpen(true)}
            onOpenManage={() => navigate('/manage', route.shopSlug)}
            onOpenSwitcher={() => setSwitcherOpen(true)}
          />
          <CheckoutDrawer
            isOpen={checkoutOpen}
            restaurant={restaurant}
            cart={cart}
            lang={lang}
            onClose={() => setCheckoutOpen(false)}
            onUpdateQty={handleUpdateQty}
            onClearCart={() => {
              setCart({});
              setCheckoutOpen(false);
            }}
          />
        </>
      )}

      <ShopSwitcherModal
        isOpen={switcherOpen}
        activeSlug={route.shopSlug}
        onClose={() => setSwitcherOpen(false)}
        onSelectShop={(slug) => navigate(route.path, slug)}
      />
    </>
  );
}
