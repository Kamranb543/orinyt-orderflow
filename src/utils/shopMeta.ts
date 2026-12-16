import type { BusinessesMap, Language, Restaurant } from '../types/business.ts';
import { buildDynamicRestaurant, type DynamicUrlParams } from './dynamicShop.ts';

export interface ShopPageMeta {
  title: string;
  description: string;
  siteName: string;
  image: string;
  imageAlt: string;
  url: string;
  canonicalUrl: string;
  restaurantName: string;
  areaLabel: string;
  cuisine: string;
  menuCount: number;
}

const DEFAULT_COVER_IMAGE = '/src/assets/images/cover_shawarma_grill_1797011850417.jpg';

export function resolveShopSlugFromMap(
  businesses: BusinessesMap,
  requestedSlug: string | null | undefined,
): string {
  const trimmed = requestedSlug?.trim();
  if (trimmed) {
    if (businesses[trimmed]) {
      return trimmed;
    }
    const normalized = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (normalized && businesses[normalized]) {
      return normalized;
    }
    return trimmed;
  }
  const slugs = Object.keys(businesses);
  return slugs[0] ?? 'al-noor-shawarma';
}

export function extractDynamicParams(searchParams: URLSearchParams): DynamicUrlParams {
  return {
    cat: searchParams.get('cat') ?? searchParams.get('category'),
    name: searchParams.get('name'),
    area: searchParams.get('area') ?? searchParams.get('location') ?? searchParams.get('loc'),
    whatsapp: searchParams.get('whatsapp') ?? searchParams.get('phone'),
  };
}

export function resolveRestaurantFromMap(
  businesses: BusinessesMap,
  slug: string,
  dynamicParams?: DynamicUrlParams,
): Restaurant {
  return businesses[slug] ?? buildDynamicRestaurant(slug, dynamicParams);
}

export function buildShopPageMeta(options: {
  restaurant: Restaurant;
  slug: string;
  origin: string;
  pathname?: string;
  searchParams?: URLSearchParams;
  lang?: Language;
}): ShopPageMeta {
  const { restaurant, slug, origin, pathname = '/', searchParams, lang = 'en' } = options;
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname.replace(/\/+$/, '') === '/manage' ? '/manage' : '/';
  const isManage = cleanPath === '/manage';
  const isAr = lang === 'ar';

  const displayName = isAr && restaurant.nameAr ? restaurant.nameAr : restaurant.name;
  const displayArea = isAr && restaurant.areaAr ? restaurant.areaAr : restaurant.area;
  const bahrainWord = isAr ? 'البحرين' : 'Bahrain';
  const areaLabel =
    !displayArea || displayArea === 'Bahrain' || displayArea === bahrainWord
      ? bahrainWord
      : `${displayArea}, ${bahrainWord}`;

  const title = isManage
    ? isAr
      ? `${displayName} — إدارة القائمة`
      : `${displayName} — Owner Menu Manager`
    : isAr
      ? `${displayName} — القائمة والطلب المباشر`
      : `${displayName} — Menu & Order`;

  const description = isManage
    ? `Manage live menu items, BHD prices, and printable QR ordering cards for ${displayName} (${areaLabel}).`
    : isAr
      ? `اطلب مباشرة من ${displayName} (${areaLabel}). تصفح ${restaurant.menu.length} صنفاً بالدينار البحريني للتوصيل أو الاستلام.`
      : `Order online from ${displayName} in ${areaLabel}. Browse ${restaurant.menu.length} menu items in BHD for delivery or pickup.`;

  const coverPath = restaurant.coverImage || DEFAULT_COVER_IMAGE;
  const image = /^https?:\/\//i.test(coverPath)
    ? coverPath
    : `${cleanOrigin}${coverPath.startsWith('/') ? coverPath : `/${coverPath}`}`;

  const canonicalParams = new URLSearchParams();
  const hasExplicitShop = Boolean(searchParams?.get('shop')?.trim());
  if (hasExplicitShop || isManage) {
    canonicalParams.set('shop', slug);
  }
  if (searchParams) {
    for (const key of ['cat', 'category', 'name', 'area', 'location', 'loc', 'whatsapp', 'phone']) {
      const val = searchParams.get(key);
      if (val) {
        canonicalParams.set(key, val);
      }
    }
  }
  const qs = canonicalParams.toString();
  const canonicalUrl = `${cleanOrigin}${cleanPath}${qs ? `?${qs}` : ''}`;

  return {
    title,
    description,
    siteName: displayName,
    image,
    imageAlt: `${displayName} menu cover`,
    url: canonicalUrl,
    canonicalUrl,
    restaurantName: displayName,
    areaLabel,
    cuisine: restaurant.cuisine ?? 'Restaurant',
    menuCount: restaurant.menu.length,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function replaceOrInsertHeadTag(
  headHtml: string,
  pattern: RegExp,
  replacementTag: string,
): string {
  if (pattern.test(headHtml)) {
    return headHtml.replace(pattern, replacementTag);
  }
  return `${headHtml}\n    ${replacementTag}`;
}

export function injectMetaIntoHtml(html: string, meta: ShopPageMeta): string {
  const headCloseIdx = html.indexOf('</head>');
  if (headCloseIdx === -1) return html;

  let head = html.slice(0, headCloseIdx);
  const tail = html.slice(headCloseIdx);

  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeSiteName = escapeHtml(meta.siteName);
  const safeUrl = escapeHtml(meta.canonicalUrl);
  const safeImage = escapeHtml(meta.image);
  const safeImageAlt = escapeHtml(meta.imageAlt);

  head = replaceOrInsertHeadTag(
    head,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${safeTitle}</title>`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+name=["']description["'][^>]*>/i,
    `<meta name="description" content="${safeDesc}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<link\s+rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${safeUrl}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:type["'][^>]*>/i,
    `<meta property="og:type" content="website" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:site_name["'][^>]*>/i,
    `<meta property="og:site_name" content="${safeSiteName}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" content="${safeTitle}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" content="${safeDesc}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${safeUrl}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:image["'][^>]*>/i,
    `<meta property="og:image" content="${safeImage}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+property=["']og:image:alt["'][^>]*>/i,
    `<meta property="og:image:alt" content="${safeImageAlt}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+name=["']twitter:card["'][^>]*>/i,
    `<meta name="twitter:card" content="summary_large_image" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`,
  );
  head = replaceOrInsertHeadTag(
    head,
    /<meta\s+name=["']twitter:image["'][^>]*>/i,
    `<meta name="twitter:image" content="${safeImage}" />`,
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: meta.restaurantName,
    servesCuisine: meta.cuisine,
    priceRange: 'BHD',
    url: meta.canonicalUrl,
    image: meta.image,
    address: {
      '@type': 'PostalAddress',
      addressLocality: meta.areaLabel,
      addressCountry: 'BH',
    },
  };
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  head = replaceOrInsertHeadTag(
    head,
    /<script\s+id=["']shop-jsonld["'][^>]*>[\s\S]*?<\/script>/i,
    `<script id="shop-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  );

  return `${head}\n  ${tail}`;
}
