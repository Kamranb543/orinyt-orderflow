import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, Globe, Printer, QrCode } from 'lucide-react';
import type { Restaurant } from '../types/business';
import { getInitials } from '../utils/storage';
import { ShopLogo } from './ShopLogo';

interface StoreQrGeneratorProps {
  slug: string;
  restaurant: Restaurant;
}

const DOMAIN_KEY_PREFIX = 'bdo_custom_domain_v1_';

function loadCustomDomain(slug: string): string {
  try {
    return localStorage.getItem(`${DOMAIN_KEY_PREFIX}${slug}`) ?? '';
  } catch {
    return '';
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function StoreQrGenerator({ slug, restaurant }: StoreQrGeneratorProps) {
  const [customOrigin, setCustomOrigin] = useState(() => loadCustomDomain(slug));
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setCustomOrigin(loadCustomDomain(slug));
  }, [slug]);

  const activeDynamicQuery = useMemo(() => {
    const current = new URLSearchParams(window.location.search);
    const preserved = new URLSearchParams();
    preserved.set('shop', slug);
    ['cat', 'name', 'area', 'location', 'loc', 'whatsapp', 'phone'].forEach((key) => {
      const val = current.get(key);
      if (val) preserved.set(key, val);
    });
    return preserved.toString();
  }, [slug]);

  const storeUrl = useMemo(() => {
    const trimmed = customOrigin.trim().replace(/\/+$/, '');
    const base =
      trimmed && /^https?:\/\//i.test(trimmed)
        ? trimmed
        : trimmed
          ? `https://${trimmed}`
          : window.location.origin;
    return `${base}/?${activeDynamicQuery}`;
  }, [customOrigin, activeDynamicQuery]);

  const cleanDisplayUrl = useMemo(() => {
    return storeUrl.replace(/^https?:\/\//i, '');
  }, [storeUrl]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(storeUrl, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#111827',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [storeUrl]);

  const handleDomainChange = (value: string) => {
    setCustomOrigin(value);
    try {
      if (value.trim()) {
        localStorage.setItem(`${DOMAIN_KEY_PREFIX}${slug}`, value);
      } else {
        localStorage.removeItem(`${DOMAIN_KEY_PREFIX}${slug}`);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = async () => {
    if (!qrDataUrl || exporting) return;
    setExporting(true);
    try {
      const width = 1200;
      const height = 1620;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Outer subtle border
      drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 48);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#E5E7EB';
      ctx.stroke();

      // Top accent strip inside card
      ctx.save();
      drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 48);
      ctx.clip();
      ctx.fillStyle = restaurant.accentColor;
      ctx.fillRect(36, 36, width - 72, 24);
      ctx.restore();

      // Logo or initials badge
      const logoSize = 136;
      const logoX = (width - logoSize) / 2;
      const logoY = 104;
      const loadedLogo = restaurant.logo ? await loadCanvasImage(restaurant.logo) : null;

      if (loadedLogo) {
        ctx.save();
        drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 32);
        ctx.clip();
        ctx.drawImage(loadedLogo, logoX, logoY, logoSize, logoSize);
        ctx.restore();
      } else {
        drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 32);
        ctx.fillStyle = restaurant.accentColor;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 54px "Outfit", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(getInitials(restaurant.name), width / 2, logoY + logoSize / 2 + 2);
      }

      // Restaurant Name
      ctx.fillStyle = '#111827';
      ctx.font = '700 46px "Outfit", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const maxTitleWidth = width - 160;
      ctx.fillText(restaurant.name, width / 2, 304, maxTitleWidth);

      // Area subtitle
      const areaLabel =
        restaurant.area === 'Bahrain' ? 'Bahrain' : `${restaurant.area}, Bahrain`;
      ctx.fillStyle = '#6B7280';
      ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(areaLabel, width / 2, 352, maxTitleWidth);

      // QR Code Frame with accentColor border
      const qrFrameSize = 720;
      const qrFrameX = (width - qrFrameSize) / 2;
      const qrFrameY = 408;

      drawRoundedRect(ctx, qrFrameX, qrFrameY, qrFrameSize, qrFrameSize, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = restaurant.accentColor;
      ctx.stroke();

      const qrImg = await loadCanvasImage(qrDataUrl);
      if (qrImg) {
        const innerPad = 44;
        ctx.drawImage(
          qrImg,
          qrFrameX + innerPad,
          qrFrameY + innerPad,
          qrFrameSize - innerPad * 2,
          qrFrameSize - innerPad * 2,
        );
      }

      // Bilingual Call-To-Action
      ctx.fillStyle = '#111827';
      ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Scan to Order Direct on WhatsApp • 0% Commission', width / 2, 1230, width - 130);

      ctx.fillStyle = '#374151';
      ctx.font = '700 38px "IBM Plex Sans Arabic", system-ui, sans-serif';
      ctx.fillText('امسح للطلب المباشر عبر واتساب', width / 2, 1302, width - 130);

      // Divider
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(160, 1380);
      ctx.lineTo(width - 160, 1380);
      ctx.stroke();

      // Clean Footer URL
      ctx.fillStyle = '#6B7280';
      ctx.font = '500 24px "JetBrains Mono", monospace';
      ctx.fillText(cleanDisplayUrl, width / 2, 1445, width - 160);

      // Trigger PNG download
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `${slug}-order-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Branded Table / Counter Tent Card Preview */}
      <div className="lg:col-span-7 flex justify-center">
        <div className="print-qr-sheet w-full max-w-sm">
          <div className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-sm">
            {/* Accent Top Strip */}
            <div className="h-2.5 w-full" style={{ backgroundColor: restaurant.accentColor }} />

            <div className="p-6 sm:p-7 flex flex-col items-center text-center">
              <ShopLogo
                src={restaurant.logo}
                name={restaurant.name}
                accentColor={restaurant.accentColor}
                size="lg"
              />

              <h2 className="mt-3.5 text-xl font-display font-bold text-neutral-900 leading-snug">
                {restaurant.name}
              </h2>
              <p className="text-xs font-medium text-neutral-500 mt-0.5">
                {restaurant.area === 'Bahrain' ? 'Bahrain' : `${restaurant.area}, Bahrain`}
              </p>

              {/* High-Contrast QR Code framed by accentColor */}
              <div
                className="mt-5 p-3.5 bg-white rounded-2xl shadow-2xs"
                style={{ border: `3px solid ${restaurant.accentColor}` }}
              >
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code to order from ${restaurant.name}`}
                    className="w-52 h-52 sm:w-56 sm:h-56 block"
                  />
                ) : (
                  <div className="w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center bg-neutral-50 rounded-xl text-neutral-400">
                    <QrCode className="h-10 w-10" />
                  </div>
                )}
              </div>

              {/* Bilingual CTA */}
              <div className="mt-5 space-y-1.5">
                <p className="text-xs sm:text-sm font-bold text-neutral-900 leading-snug">
                  Scan to Order Direct on WhatsApp • 0% Commission
                </p>
                <p
                  dir="rtl"
                  className="text-sm sm:text-base font-bold text-neutral-700 leading-snug"
                >
                  امسح للطلب المباشر عبر واتساب
                </p>
              </div>

              {/* Clean Footer Link */}
              <div className="mt-5 pt-3.5 border-t border-neutral-100 w-full">
                <p className="font-mono text-[11px] text-neutral-500 truncate px-2">
                  {cleanDisplayUrl}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: One-Tap Owner Actions & Domain Config */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-base font-display font-bold text-neutral-900">
              Table Stand &amp; Instagram Link
            </h3>
            <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
              Download the branded counter card for printing, print directly from your browser, or copy your link for Instagram bio &amp; WhatsApp status.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!qrDataUrl || exporting}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl text-white font-display font-semibold text-sm flex items-center justify-center gap-2 shadow-xs active:scale-[0.99] transition-all disabled:opacity-50"
              style={{ backgroundColor: restaurant.accentColor }}
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>{exporting ? 'Preparing PNG...' : 'Download QR Image (PNG)'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={!qrDataUrl}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>Print Table Stand</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-neutral-500 shrink-0" />
                  <span>Copy Store Link</span>
                </>
              )}
            </button>
          </div>

          {/* Direct Store Link Readout */}
          <div className="pt-3 border-t border-neutral-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-700">Active Ordering URL</span>
              <a
                href={`/?${activeDynamicQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900 font-medium"
              >
                <span>Open</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80 font-mono text-[11px] text-neutral-700 break-all">
              {storeUrl}
            </div>
          </div>
        </div>

        {/* Optional Custom Domain Override */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="custom-domain-input"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-800"
            >
              <Globe className="h-3.5 w-3.5 text-neutral-500" />
              <span>Custom Domain (Optional)</span>
            </label>
            {customOrigin && (
              <button
                type="button"
                onClick={() => handleDomainChange('')}
                className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 underline underline-offset-2"
              >
                Reset
              </button>
            )}
          </div>
          <input
            id="custom-domain-input"
            type="url"
            value={customOrigin}
            onChange={(e) => handleDomainChange(e.target.value)}
            placeholder={window.location.origin}
            className="w-full px-3.5 py-2 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
          />
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Leave blank to use your live app domain automatically. Enter a custom domain (e.g. order.alnoor.bh) if mapped.
          </p>
        </div>
      </div>
    </div>
  );
}
