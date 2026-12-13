import businessesJson from '../data/businesses.json';
import type { BusinessesMap, Restaurant, RestaurantOverrides } from '../types/business';
import { buildDynamicRestaurant, type DynamicUrlParams } from './dynamicShop';

export const businessesData = businessesJson as BusinessesMap;

export const DEFAULT_PIN = '1234';

export function formatBHD(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${safe.toFixed(3)} BHD`;
}

export function getShopSlugs(): string[] {
  return Object.keys(businessesData);
}

export function resolveShopSlug(requestedSlug: string | null | undefined): string {
  const trimmed = requestedSlug?.trim();
  if (trimmed) {
    if (businessesData[trimmed]) {
      return trimmed;
    }
    const normalized = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (normalized && businessesData[normalized]) {
      return normalized;
    }
    return trimmed;
  }
  const slugs = getShopSlugs();
  return slugs[0] ?? 'al-noor-shawarma';
}

const OVERRIDE_KEY_PREFIX = 'bdo_shop_overrides_v1_';
const PIN_KEY_PREFIX = 'bdo_shop_pin_v1_';

export function getShopOverrides(slug: string): RestaurantOverrides {
  try {
    const raw = localStorage.getItem(`${OVERRIDE_KEY_PREFIX}${slug}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as RestaurantOverrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveShopOverrides(slug: string, overrides: RestaurantOverrides): void {
  try {
    localStorage.setItem(`${OVERRIDE_KEY_PREFIX}${slug}`, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent('bdo-overrides-updated', { detail: { slug } }));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearShopOverrides(slug: string): void {
  try {
    localStorage.removeItem(`${OVERRIDE_KEY_PREFIX}${slug}`);
    window.dispatchEvent(new CustomEvent('bdo-overrides-updated', { detail: { slug } }));
  } catch {
    // Ignore
  }
}

export function getResolvedRestaurant(
  slug: string,
  dynamicParams?: DynamicUrlParams,
): Restaurant {
  const base = businessesData[slug] ?? buildDynamicRestaurant(slug, dynamicParams);
  const overrides = getShopOverrides(slug);

  const deliveryFee =
    typeof overrides.deliveryFee === 'number' && Number.isFinite(overrides.deliveryFee)
      ? overrides.deliveryFee
      : base.deliveryFee;

  const menu = base.menu.map((item) => {
    const itemOverride = overrides.items?.[item.id];
    if (!itemOverride) return item;
    return {
      ...item,
      price:
        typeof itemOverride.price === 'number' && Number.isFinite(itemOverride.price)
          ? itemOverride.price
          : item.price,
      inStock:
        typeof itemOverride.inStock === 'boolean' ? itemOverride.inStock : item.inStock,
    };
  });

  return {
    ...base,
    deliveryFee,
    menu,
  };
}

export function getShopPin(slug: string): string {
  try {
    const stored = localStorage.getItem(`${PIN_KEY_PREFIX}${slug}`);
    if (stored && /^\d{4,8}$/.test(stored)) {
      return stored;
    }
  } catch {
    // Ignore
  }
  return DEFAULT_PIN;
}

export function setShopPin(slug: string, newPin: string): void {
  try {
    localStorage.setItem(`${PIN_KEY_PREFIX}${slug}`, newPin);
  } catch {
    // Ignore
  }
}

export function getInitials(name: string): string {
  const cleaned = name
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return 'BH';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return `${cleaned[0][0]}${cleaned[1][0]}`.toUpperCase();
}
