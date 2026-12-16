import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { BusinessesMap } from '../src/types/business.ts';
import {
  buildShopPageMeta,
  extractDynamicParams,
  injectMetaIntoHtml,
  resolveRestaurantFromMap,
  resolveShopSlugFromMap,
} from '../src/utils/shopMeta.ts';

let cachedBusinesses: BusinessesMap | null = null;
let cachedHtmlTemplate: string | null = null;

function loadBusinesses(): BusinessesMap {
  if (cachedBusinesses) return cachedBusinesses;
  const candidate = path.join(process.cwd(), 'src/data/businesses.json');
  cachedBusinesses = JSON.parse(fs.readFileSync(candidate, 'utf-8')) as BusinessesMap;
  return cachedBusinesses;
}

function loadDistHtml(): string {
  if (cachedHtmlTemplate) return cachedHtmlTemplate;
  const candidates = [
    path.join(process.cwd(), 'dist/index.html'),
    path.join(process.cwd(), 'index.html'),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      cachedHtmlTemplate = fs.readFileSync(filePath, 'utf-8');
      return cachedHtmlTemplate;
    }
  }
  return `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Menu</title></head><body><div id="root"></div></body></html>`;
}

function getHeaderString(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const forwardedProto = getHeaderString(req.headers['x-forwarded-proto']);
  const proto = forwardedProto?.split(',')[0]?.trim() || 'https';
  const forwardedHost = getHeaderString(req.headers['x-forwarded-host']);
  const host =
    forwardedHost?.split(',')[0]?.trim() ||
    getHeaderString(req.headers.host) ||
    'localhost';
  const origin = `${proto}://${host}`;

  const parsedUrl = new URL(req.url || '/', origin);
  const routeOverride = parsedUrl.searchParams.get('__route');
  if (routeOverride) {
    parsedUrl.searchParams.delete('__route');
  }

  const businesses = loadBusinesses();
  const slug = resolveShopSlugFromMap(businesses, parsedUrl.searchParams.get('shop'));
  const dynamicParams = extractDynamicParams(parsedUrl.searchParams);
  const restaurant = resolveRestaurantFromMap(businesses, slug, dynamicParams);

  const meta = buildShopPageMeta({
    restaurant,
    slug,
    origin,
    pathname: routeOverride || parsedUrl.pathname,
    searchParams: parsedUrl.searchParams,
    lang: 'en',
  });

  const html = injectMetaIntoHtml(loadDistHtml(), meta);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.end(html);
}
