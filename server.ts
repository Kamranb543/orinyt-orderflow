import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BusinessesMap } from './src/types/business.ts';
import {
  buildShopPageMeta,
  extractDynamicParams,
  injectMetaIntoHtml,
  resolveRestaurantFromMap,
  resolveShopSlugFromMap,
} from './src/utils/shopMeta.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const businessesPath = path.resolve(__dirname, 'src/data/businesses.json');
const businessesData = JSON.parse(fs.readFileSync(businessesPath, 'utf-8')) as BusinessesMap;

const distDir = path.resolve(__dirname, 'dist');
const distIndexPath = path.resolve(distDir, 'index.html');
const devIndexPath = path.resolve(__dirname, 'index.html');

function resolveOrigin(req: Request): string {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : (forwardedProto?.split(',')[0]?.trim() || req.protocol || 'https');

  const forwardedHost = req.headers['x-forwarded-host'];
  const host = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : (forwardedHost?.split(',')[0]?.trim() || req.get('host'));

  if (host) {
    return `${proto}://${host}`;
  }
  return (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

function renderHtmlWithShopMeta(templateHtml: string, req: Request): string {
  const origin = resolveOrigin(req);
  const parsedUrl = new URL(req.originalUrl || '/', origin);
  const slug = resolveShopSlugFromMap(businessesData, parsedUrl.searchParams.get('shop'));
  const dynamicParams = extractDynamicParams(parsedUrl.searchParams);
  const restaurant = resolveRestaurantFromMap(businessesData, slug, dynamicParams);
  const meta = buildShopPageMeta({
    restaurant,
    slug,
    origin,
    pathname: parsedUrl.pathname,
    searchParams: parsedUrl.searchParams,
    lang: 'en',
  });
  return injectMetaIntoHtml(templateHtml, meta);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  const isDev =
    process.env.NODE_ENV === 'development' ||
    (!process.env.NODE_ENV && !fs.existsSync(distIndexPath));

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.get(['/', '/manage'], async (req: Request, res: Response, next) => {
      try {
        const rawTemplate = fs.readFileSync(devIndexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const html = renderHtmlWithShopMeta(transformed, req);
        res
          .status(200)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          })
          .end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next) => {
      const accept = req.headers.accept ?? '';
      if (!accept.includes('text/html') || req.path.includes('.')) {
        next();
        return;
      }
      try {
        const rawTemplate = fs.readFileSync(devIndexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const html = renderHtmlWithShopMeta(transformed, req);
        res
          .status(200)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          })
          .end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distTemplate = fs.readFileSync(distIndexPath, 'utf-8');

    app.use(
      express.static(distDir, {
        index: false,
      }),
    );

    app.get('*', (req: Request, res: Response) => {
      const html = renderHtmlWithShopMeta(distTemplate, req);
      res
        .status(200)
        .set({
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, must-revalidate',
        })
        .end(html);
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
