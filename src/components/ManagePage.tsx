import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Delete,
  KeyRound,
  Lock,
  QrCode,
  RotateCcw,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import type { Restaurant, RestaurantOverrides } from '../types/business';
import {
  clearShopOverrides,
  DEFAULT_PIN,
  formatBHD,
  getShopOverrides,
  getShopPin,
  saveShopOverrides,
  setShopPin,
} from '../utils/storage';
import { ShopLogo } from './ShopLogo';
import { StoreQrGenerator } from './StoreQrGenerator';

interface ManagePageProps {
  slug: string;
  restaurant: Restaurant;
  isDemoMode: boolean;
  onBackToStore: () => void;
  onOpenSwitcher: () => void;
}

export function ManagePage({
  slug,
  restaurant,
  isDemoMode,
  onBackToStore,
  onOpenSwitcher,
}: ManagePageProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<'menu' | 'qr'>('menu');

  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [deliveryDraft, setDeliveryDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const [showPinEditor, setShowPinEditor] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  const activePin = useMemo(() => getShopPin(slug), [slug, showPinEditor]);

  useEffect(() => {
    setUnlocked(false);
    setPinInput('');
    setPinError('');
    setShowPinEditor(false);
  }, [slug]);

  useEffect(() => {
    const drafts: Record<string, string> = {};
    restaurant.menu.forEach((item) => {
      drafts[item.id] = item.price.toFixed(3);
    });
    setPriceDrafts(drafts);
    setDeliveryDraft(restaurant.deliveryFee.toFixed(3));
  }, [restaurant]);

  const showSavedFeedback = (text = 'Saved') => {
    setSavedNotice(text);
    window.setTimeout(() => setSavedNotice(''), 1800);
  };

  const tryUnlock = (candidate: string) => {
    if (candidate === activePin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Try again.');
      setPinInput('');
    }
  };

  const handleDigit = (digit: string) => {
    if (pinInput.length >= 8) return;
    const next = pinInput + digit;
    setPinInput(next);
    setPinError('');
    if (next.length === activePin.length && next === activePin) {
      tryUnlock(next);
    }
  };

  const handleToggleStock = (itemId: string, currentInStock: boolean) => {
    const overrides: RestaurantOverrides = getShopOverrides(slug);
    const items = { ...(overrides.items ?? {}) };
    items[itemId] = {
      ...(items[itemId] ?? {}),
      inStock: !currentInStock,
    };
    saveShopOverrides(slug, { ...overrides, items });
    showSavedFeedback(!currentInStock ? 'Marked In Stock' : 'Marked Sold Out');
  };

  const commitItemPrice = (itemId: string, rawValue: string) => {
    const parsed = parseFloat(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0) {
      const fallback = restaurant.menu.find((m) => m.id === itemId)?.price ?? 0;
      setPriceDrafts((prev) => ({ ...prev, [itemId]: fallback.toFixed(3) }));
      return;
    }
    const rounded = Number(parsed.toFixed(3));
    setPriceDrafts((prev) => ({ ...prev, [itemId]: rounded.toFixed(3) }));

    const overrides: RestaurantOverrides = getShopOverrides(slug);
    const items = { ...(overrides.items ?? {}) };
    items[itemId] = {
      ...(items[itemId] ?? {}),
      price: rounded,
    };
    saveShopOverrides(slug, { ...overrides, items });
    showSavedFeedback('Price updated');
  };

  const commitDeliveryFee = (rawValue: string) => {
    const parsed = parseFloat(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setDeliveryDraft(restaurant.deliveryFee.toFixed(3));
      return;
    }
    const rounded = Number(parsed.toFixed(3));
    setDeliveryDraft(rounded.toFixed(3));
    const overrides: RestaurantOverrides = getShopOverrides(slug);
    saveShopOverrides(slug, { ...overrides, deliveryFee: rounded });
    showSavedFeedback('Delivery fee updated');
  };

  const handleResetAll = () => {
    clearShopOverrides(slug);
    showSavedFeedback('Menu reset to defaults');
  };

  const handleSaveNewPin = () => {
    const trimmed = newPin.trim();
    if (!/^\d{4,8}$/.test(trimmed)) {
      setPinSavedMsg('PIN must be 4 to 8 digits');
      return;
    }
    setShopPin(slug, trimmed);
    setNewPin('');
    setPinSavedMsg('PIN updated');
    setTimeout(() => {
      setPinSavedMsg('');
      setShowPinEditor(false);
    }, 1200);
  };

  const inStockCount = useMemo(
    () => restaurant.menu.filter((item) => item.inStock).length,
    [restaurant.menu],
  );

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F6F7F8] text-neutral-900 flex flex-col">
        <header className="max-w-md w-full mx-auto px-4 pt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToStore}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Storefront</span>
          </button>

          {isDemoMode && (
            <button
              type="button"
              onClick={onOpenSwitcher}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Switch Shop</span>
            </button>
          )}
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-6">
          <div className="w-full max-w-sm bg-white border border-neutral-200/80 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col items-center text-center space-y-2.5">
              <ShopLogo
                src={restaurant.logo}
                name={restaurant.name}
                accentColor={restaurant.accentColor}
                size="md"
              />
              <div>
                <h1 className="text-lg font-display font-bold text-neutral-900">
                  Owner Menu Manager
                </h1>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {restaurant.name} · {restaurant.area}
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                tryUnlock(pinInput);
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="owner-pin-input" className="sr-only">
                  Enter Owner PIN
                </label>
                <input
                  id="owner-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, ''));
                    setPinError('');
                  }}
                  placeholder="Enter PIN"
                  className="w-full text-center tracking-[0.4em] font-mono text-xl font-bold py-3 px-4 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
                />
                {pinError && (
                  <p className="mt-2 text-center text-xs font-medium text-rose-600">{pinError}</p>
                )}
              </div>

              {/* Thumb-friendly numeric keypad */}
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDigit(d)}
                    className="h-12 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 active:scale-[0.97] font-mono text-lg font-semibold text-neutral-900 transition-all"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPinInput('');
                    setPinError('');
                  }}
                  className="h-12 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-500"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => handleDigit('0')}
                  className="h-12 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 active:scale-[0.97] font-mono text-lg font-semibold text-neutral-900 transition-all"
                >
                  0
                </button>
                <button
                  type="button"
                  aria-label="Backspace"
                  onClick={() => setPinInput((prev) => prev.slice(0, -1))}
                  className="h-12 rounded-xl bg-neutral-50 hover:bg-neutral-100 flex items-center justify-center text-neutral-700"
                >
                  <Delete className="h-5 w-5" />
                </button>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-95"
                style={{ backgroundColor: restaurant.accentColor }}
              >
                <Lock className="h-4 w-4" />
                <span>Unlock Manager</span>
              </button>
            </form>

            <p className="text-center text-xs text-neutral-400">
              {activePin === DEFAULT_PIN
                ? `Default demo PIN: ${DEFAULT_PIN}`
                : 'Enter your saved owner PIN'}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-neutral-900 pb-16">
      {/* Top Bar */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToStore}
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-neutral-800 hover:text-neutral-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>View Live Menu</span>
          </button>

          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                <Check className="h-3.5 w-3.5" />
                <span>{savedNotice}</span>
              </span>
            )}
            {isDemoMode && (
              <button
                type="button"
                onClick={onOpenSwitcher}
                className="min-h-[40px] px-3 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 whitespace-nowrap shrink-0"
              >
                Switch Shop
              </button>
            )}
            <button
              type="button"
              onClick={() => setUnlocked(false)}
              className="min-h-[40px] px-3 rounded-xl bg-neutral-100 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 whitespace-nowrap shrink-0"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Restaurant Summary & Controls */}
        <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <ShopLogo
                src={restaurant.logo}
                name={restaurant.name}
                accentColor={restaurant.accentColor}
                size="md"
              />
              <div>
                <h1 className="text-lg font-display font-bold text-neutral-900">
                  {restaurant.name}
                </h1>
                <p className="text-xs text-neutral-500">
                  {restaurant.area} · {inStockCount} of {restaurant.menu.length} items in stock
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPinEditor((prev) => !prev)}
                className="min-h-[40px] px-3.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 inline-flex items-center gap-1.5"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Change PIN</span>
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="min-h-[40px] px-3.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Defaults</span>
              </button>
            </div>
          </div>

          {showPinEditor && (
            <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="New 4–8 digit PIN"
                className="px-3.5 py-2 text-sm border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveNewPin}
                className="min-h-[40px] px-4 rounded-xl bg-neutral-900 text-white text-xs font-semibold"
              >
                Save PIN
              </button>
              {pinSavedMsg && <span className="text-xs font-medium text-neutral-600">{pinSavedMsg}</span>}
            </div>
          )}

          {/* Owner Section Tabs */}
          <div className="pt-3 border-t border-neutral-100 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === 'menu'
                  ? 'text-white shadow-xs'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70'
              }`}
              style={activeTab === 'menu' ? { backgroundColor: restaurant.accentColor } : undefined}
            >
              <UtensilsCrossed className="h-4 w-4 shrink-0" />
              <span>Menu &amp; Pricing</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === 'qr'
                  ? 'text-white shadow-xs'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70'
              }`}
              style={activeTab === 'qr' ? { backgroundColor: restaurant.accentColor } : undefined}
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span>Store QR &amp; Link</span>
            </button>
          </div>
        </section>

        {activeTab === 'qr' ? (
          <StoreQrGenerator slug={slug} restaurant={restaurant} />
        ) : (
          <>
            {/* Delivery Fee Live Edit */}
            <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-neutral-900">Delivery Fee</p>
                <p className="text-xs text-neutral-500">
                  Applied to Delivery orders (Pickup is always 0.000 BHD)
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="number"
                  step="0.050"
                  min="0"
                  aria-label="Delivery fee in BHD"
                  value={deliveryDraft}
                  onChange={(e) => setDeliveryDraft(e.target.value)}
                  onBlur={(e) => commitDeliveryFee(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      commitDeliveryFee((e.target as HTMLInputElement).value);
                    }
                  }}
                  className="w-24 px-3 py-2 text-right font-mono tabular-nums text-sm font-semibold border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
                />
                <span className="text-xs font-mono font-semibold text-neutral-500">BHD</span>
              </div>
            </section>

            {/* Live Menu Items List */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-display font-semibold text-neutral-700">
                  Live Menu Availability &amp; BHD Pricing
                </h2>
                <span className="text-xs text-neutral-400">Changes save automatically</span>
              </div>

              <div className="space-y-2.5">
                {restaurant.menu.map((item) => {
                  const draftVal = priceDrafts[item.id] ?? item.price.toFixed(3);
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-neutral-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs text-neutral-500">{item.category}</div>
                    <div className="text-sm sm:text-base font-semibold text-neutral-900">
                      {item.name}
                    </div>
                    <div className="text-xs text-neutral-400 font-mono tabular-nums">
                      Live price: {formatBHD(item.price)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100 shrink-0">
                    {/* BHD Price Input */}
                    <div className="flex items-center gap-1.5">
                      <label htmlFor={`price-${item.id}`} className="sr-only">
                        Price for {item.name} in BHD
                      </label>
                      <input
                        id={`price-${item.id}`}
                        type="number"
                        step="0.050"
                        min="0"
                        value={draftVal}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        onBlur={(e) => commitItemPrice(item.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            commitItemPrice(item.id, (e.target as HTMLInputElement).value);
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="w-24 px-2.5 py-2 text-right font-mono tabular-nums text-sm font-semibold border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
                      />
                      <span className="text-xs font-mono text-neutral-500">BHD</span>
                    </div>

                    {/* In Stock / Sold Out Toggle */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.inStock}
                      onClick={() => handleToggleStock(item.id, item.inStock)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                        item.inStock
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/70'
                          : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100/70'
                      }`}
                    >
                      <span
                        className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                          item.inStock ? 'bg-emerald-600 justify-end' : 'bg-rose-400 justify-start'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                      </span>
                      <span>{item.inStock ? 'In Stock' : 'Sold Out'}</span>
                    </button>
                  </div>
                </div>
                );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
