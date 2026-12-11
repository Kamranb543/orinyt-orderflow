import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import {
  Banknote,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Smartphone,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  CartItem,
  Language,
  OrderType,
  PaymentMethod,
  Restaurant,
} from '../types/business';
import { UI_COPY } from '../utils/i18n';
import { formatBHD } from '../utils/storage';

interface CheckoutDrawerProps {
  isOpen: boolean;
  restaurant: Restaurant;
  cart: Record<string, CartItem>;
  lang: Language;
  onClose: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearCart: () => void;
}

const CUSTOMER_STORAGE_KEY = 'bdo_customer_profile_v1';

interface SavedCustomer {
  name: string;
  block: string;
  road: string;
  building: string;
  flat: string;
}

function loadSavedCustomer(): SavedCustomer {
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedCustomer>;
      return {
        name: parsed.name ?? '',
        block: parsed.block ?? '',
        road: parsed.road ?? '',
        building: parsed.building ?? '',
        flat: parsed.flat ?? '',
      };
    }
  } catch {
    // Ignore
  }
  return { name: '', block: '', road: '', building: '', flat: '' };
}

export function CheckoutDrawer({
  isOpen,
  restaurant,
  cart,
  lang,
  onClose,
  onUpdateQty,
  onClearCart,
}: CheckoutDrawerProps) {
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [customerName, setCustomerName] = useState('');
  const [block, setBlock] = useState('');
  const [road, setRoad] = useState('');
  const [building, setBuilding] = useState('');
  const [flat, setFlat] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sentPreview, setSentPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = UI_COPY[lang];
  const isAr = lang === 'ar';

  const displayShopName = isAr && restaurant.nameAr ? restaurant.nameAr : restaurant.name;
  const displayArea = isAr && restaurant.areaAr ? restaurant.areaAr : restaurant.area;

  useEffect(() => {
    const saved = loadSavedCustomer();
    setCustomerName(saved.name);
    setBlock(saved.block);
    setRoad(saved.road);
    setBuilding(saved.building);
    setFlat(saved.flat);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setSentPreview(false);
      setCopied(false);
      setErrors({});
    }
  }, [isOpen]);

  const itemsList = useMemo(() => Object.values(cart), [cart]);

  const subtotal = useMemo(
    () => itemsList.reduce((acc, entry) => acc + entry.item.price * entry.quantity, 0),
    [itemsList],
  );

  const deliveryFee = orderType === 'delivery' ? restaurant.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const receiptMessage = useMemo(() => {
    const lines: string[] = [
      `*New Direct Order — ${restaurant.name}*`,
      `Area: ${restaurant.area}`,
      `Order Type: ${orderType === 'delivery' ? 'Delivery' : 'Pickup'}`,
      `Payment: ${
        paymentMethod === 'benefitpay' ? 'BenefitPay on Delivery' : 'Cash on Delivery'
      }`,
      '',
      '*Items:*',
      ...itemsList.map(
        ({ item, quantity }) =>
          `• ${quantity}x ${item.name} — ${formatBHD(item.price * quantity)}`,
      ),
      '',
      `Subtotal: ${formatBHD(subtotal)}`,
      `Delivery Fee: ${formatBHD(deliveryFee)}`,
      `*Total: ${formatBHD(total)}*`,
      '',
      `*Customer:* ${customerName.trim() || 'Guest'}`,
    ];

    if (orderType === 'delivery') {
      const addrParts = [
        block.trim() ? `Block ${block.trim()}` : '',
        road.trim() ? `Road ${road.trim()}` : '',
        building.trim() ? `Bldg ${building.trim()}` : '',
        flat.trim() ? `Flat ${flat.trim()}` : '',
      ].filter(Boolean);
      lines.push(`*Address:* ${addrParts.join(', ')}`);
    }

    if (notes.trim()) {
      lines.push(`*Notes:* ${notes.trim()}`);
    }

    return lines.join('\n');
  }, [
    restaurant.name,
    restaurant.area,
    orderType,
    paymentMethod,
    itemsList,
    subtotal,
    deliveryFee,
    total,
    customerName,
    block,
    road,
    building,
    flat,
    notes,
  ]);

  const whatsappUrl = useMemo(() => {
    const cleanPhone = restaurant.whatsapp.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(receiptMessage)}`;
  }, [restaurant.whatsapp, receiptMessage]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!customerName.trim()) {
      nextErrors.customerName = t.requiredName;
    }
    if (orderType === 'delivery') {
      if (!block.trim()) nextErrors.block = t.requiredField;
      if (!road.trim()) nextErrors.road = t.requiredField;
      if (!building.trim()) nextErrors.building = t.requiredField;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const persistCustomer = () => {
    try {
      localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({ name: customerName, block, road, building, flat }),
      );
    } catch {
      // Ignore
    }
  };

  const handleWhatsAppClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!validate()) {
      e.preventDefault();
      return;
    }
    persistCustomer();
    setSentPreview(true);
  };

  const handleCopyReceipt = async () => {
    if (!validate()) return;
    persistCustomer();
    try {
      await navigator.clipboard.writeText(receiptMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!isOpen) return null;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.yourOrder}
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-neutral-300" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg font-display font-bold text-neutral-900">{t.yourOrder}</h2>
            <p className="text-xs text-neutral-500">
              {displayShopName} · {displayArea}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {itemsList.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                aria-label={t.clear}
                className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-neutral-500 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.clear}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {itemsList.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-neutral-600">{t.emptyCart}</p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ backgroundColor: restaurant.accentColor }}
            >
              {t.browseMenu}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Itemized List */}
              <div className="space-y-2.5">
                {itemsList.map(({ item, quantity }) => {
                  const itemLabel = isAr && item.nameAr ? item.nameAr : item.name;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-neutral-100 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-neutral-900 truncate">
                          {itemLabel}
                        </p>
                        <p className="font-mono tabular-nums text-xs text-neutral-500">
                          {formatBHD(item.price)} {t.each}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Remove one ${itemLabel}`}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-neutral-700 hover:bg-neutral-200/70"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono tabular-nums text-xs font-semibold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Add one ${itemLabel}`}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-neutral-700 hover:bg-neutral-200/70"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-neutral-900 w-20 text-end">
                          {formatBHD(item.price * quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 1. Order Type */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700">
                  {t.orderType}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderType('delivery');
                      setErrors({});
                    }}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-start flex items-center gap-2.5 transition-all ${
                      orderType === 'delivery'
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                    }`}
                  >
                    <Truck className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold">{t.delivery}</div>
                      <div
                        className={`font-mono tabular-nums text-[11px] ${
                          orderType === 'delivery' ? 'text-neutral-300' : 'text-neutral-500'
                        }`}
                      >
                        +{formatBHD(restaurant.deliveryFee)}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOrderType('pickup');
                      setErrors({});
                    }}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-start flex items-center gap-2.5 transition-all ${
                      orderType === 'pickup'
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                    }`}
                  >
                    <Store className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold">{t.pickup}</div>
                      <div
                        className={`font-mono tabular-nums text-[11px] ${
                          orderType === 'pickup' ? 'text-neutral-300' : 'text-neutral-500'
                        }`}
                      >
                        0.000 BHD
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. Customer Details */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-neutral-700">
                  {t.customerDetails}
                </label>

                <div>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.customerName) {
                        setErrors((prev) => ({ ...prev, customerName: '' }));
                      }
                    }}
                    placeholder={t.customerNamePlaceholder}
                    aria-label={t.customerNamePlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 ${
                      errors.customerName ? 'border-rose-500' : 'border-neutral-200'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-rose-600">{errors.customerName}</p>
                  )}
                </div>

                {orderType === 'delivery' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={block}
                        onChange={(e) => {
                          setBlock(e.target.value);
                          if (errors.block) setErrors((p) => ({ ...p, block: '' }));
                        }}
                        placeholder={t.blockPlaceholder}
                        aria-label={t.blockPlaceholder}
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 ${
                          errors.block ? 'border-rose-500' : 'border-neutral-200'
                        }`}
                      />
                      {errors.block && (
                        <p className="mt-1 text-[11px] text-rose-600">{errors.block}</p>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={road}
                        onChange={(e) => {
                          setRoad(e.target.value);
                          if (errors.road) setErrors((p) => ({ ...p, road: '' }));
                        }}
                        placeholder={t.roadPlaceholder}
                        aria-label={t.roadPlaceholder}
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 ${
                          errors.road ? 'border-rose-500' : 'border-neutral-200'
                        }`}
                      />
                      {errors.road && (
                        <p className="mt-1 text-[11px] text-rose-600">{errors.road}</p>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        value={building}
                        onChange={(e) => {
                          setBuilding(e.target.value);
                          if (errors.building) setErrors((p) => ({ ...p, building: '' }));
                        }}
                        placeholder={t.buildingPlaceholder}
                        aria-label={t.buildingPlaceholder}
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 ${
                          errors.building ? 'border-rose-500' : 'border-neutral-200'
                        }`}
                      />
                      {errors.building && (
                        <p className="mt-1 text-[11px] text-rose-600">{errors.building}</p>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        value={flat}
                        onChange={(e) => setFlat(e.target.value)}
                        placeholder={t.flatPlaceholder}
                        aria-label={t.flatPlaceholder}
                        className="w-full px-3 py-2.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Payment Method */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700">
                  {t.paymentMethod}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-start flex items-center gap-2.5 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                    }`}
                  >
                    <Banknote className="h-4 w-4 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold">{t.cashOnDelivery}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('benefitpay')}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-start flex items-center gap-2.5 transition-all ${
                      paymentMethod === 'benefitpay'
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                    }`}
                  >
                    <Smartphone className="h-4 w-4 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold">
                      {t.benefitPayOnDelivery}
                    </span>
                  </button>
                </div>
              </div>

              {/* 4. Optional Notes */}
              <div className="space-y-1.5">
                <label htmlFor="order-notes" className="block text-xs font-semibold text-neutral-700">
                  {t.orderNotes}
                </label>
                <textarea
                  id="order-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 resize-none"
                />
              </div>

              {/* Totals Summary */}
              <div className="bg-neutral-50 border border-neutral-200/80 rounded-2xl p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between text-neutral-600">
                  <span>{t.subtotal}</span>
                  <span className="font-mono tabular-nums">{formatBHD(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-neutral-600">
                  <span>{orderType === 'delivery' ? t.deliveryFee : t.pickupFee}</span>
                  <span className="font-mono tabular-nums">{formatBHD(deliveryFee)}</span>
                </div>
                <div className="pt-2 border-t border-neutral-200 flex items-center justify-between font-bold text-neutral-900 text-base">
                  <span>{t.total}</span>
                  <span className="font-mono tabular-nums">{formatBHD(total)}</span>
                </div>
              </div>

              {sentPreview && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-900 space-y-2">
                  <div className="font-semibold">{t.receiptPrepared}</div>
                  <pre
                    dir="ltr"
                    className="whitespace-pre-wrap font-mono text-[11px] bg-white/80 p-2.5 rounded-xl border border-emerald-200/70 text-neutral-800 max-h-36 overflow-y-auto"
                  >
                    {receiptMessage}
                  </pre>
                </div>
              )}
            </div>

            {/* Pinned Bottom Action */}
            <div className="px-5 py-4 border-t border-neutral-200 bg-white space-y-2 shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-display font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all"
              >
                <MessageCircle className="h-5 w-5 shrink-0" />
                <span>
                  {t.sendWhatsApp} · {formatBHD(total)}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyReceipt}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 flex items-center justify-center gap-1.5 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{t.copiedReceipt}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.copyReceipt}</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
