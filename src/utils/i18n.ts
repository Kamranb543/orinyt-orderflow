import type { Language } from '../types/business';

export const UI_COPY: Record<
  Language,
  {
    switchRestaurant: string;
    ownerMenu: string;
    openDirectBadge: string;
    bahrain: string;
    deliveryFeeLabel: string;
    pickupFree: string;
    searchPlaceholder: (name: string) => string;
    mostOrdered: string;
    allCategories: string;
    fullMenu: string;
    itemSingular: string;
    itemPlural: string;
    add: string;
    soldOut: string;
    unavailable: string;
    noResults: string;
    showAll: string;
    viewOrder: string;
    yourOrder: string;
    clear: string;
    emptyCart: string;
    browseMenu: string;
    orderType: string;
    delivery: string;
    pickup: string;
    customerDetails: string;
    customerNamePlaceholder: string;
    blockPlaceholder: string;
    roadPlaceholder: string;
    buildingPlaceholder: string;
    flatPlaceholder: string;
    paymentMethod: string;
    cashOnDelivery: string;
    benefitPayOnDelivery: string;
    orderNotes: string;
    notesPlaceholder: string;
    subtotal: string;
    deliveryFee: string;
    pickupFee: string;
    total: string;
    sendWhatsApp: string;
    copyReceipt: string;
    copiedReceipt: string;
    receiptPrepared: string;
    requiredName: string;
    requiredField: string;
    each: string;
    directOrderingFooter: string;
    browseAllShops: string;
    ownerPortal: string;
    cashAndBenefit: string;
    instantWhatsApp: string;
  }
> = {
  en: {
    switchRestaurant: 'Switch Restaurant',
    ownerMenu: 'Owner Menu',
    openDirectBadge: 'Open • Direct Order (0% Commission)',
    bahrain: 'Bahrain',
    deliveryFeeLabel: 'Delivery',
    pickupFree: 'Pickup Free',
    searchPlaceholder: (name) => `Search ${name} menu...`,
    mostOrdered: 'Most Ordered',
    allCategories: 'All',
    fullMenu: 'Full Menu',
    itemSingular: 'item',
    itemPlural: 'items',
    add: 'Add',
    soldOut: 'Sold Out',
    unavailable: 'Unavailable',
    noResults: 'No menu items match your filter.',
    showAll: 'Show all items',
    viewOrder: 'View Order',
    yourOrder: 'Your Order',
    clear: 'Clear',
    emptyCart: 'Your cart is empty.',
    browseMenu: 'Browse Menu',
    orderType: '1. Order Type',
    delivery: 'Delivery',
    pickup: 'Pickup',
    customerDetails: '2. Customer Details',
    customerNamePlaceholder: 'Customer Name *',
    blockPlaceholder: 'Block *',
    roadPlaceholder: 'Road *',
    buildingPlaceholder: 'Building *',
    flatPlaceholder: 'Flat (Opt.)',
    paymentMethod: '3. Payment Method',
    cashOnDelivery: 'Cash on Delivery',
    benefitPayOnDelivery: 'BenefitPay on Delivery',
    orderNotes: '4. Order Notes (Optional)',
    notesPlaceholder: 'Extra garlic sauce, no pickles, call on arrival...',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee',
    pickupFee: 'Pickup Fee',
    total: 'Total',
    sendWhatsApp: 'Send Order on WhatsApp',
    copyReceipt: 'Copy formatted receipt text',
    copiedReceipt: 'Receipt copied to clipboard',
    receiptPrepared: 'WhatsApp order receipt prepared!',
    requiredName: 'Please enter your name',
    requiredField: 'Required',
    each: 'each',
    directOrderingFooter: 'Direct ordering',
    browseAllShops: 'Browse All Shops',
    ownerPortal: 'Owner Portal',
    cashAndBenefit: 'Cash & BenefitPay accepted',
    instantWhatsApp: 'Instant WhatsApp receipt',
  },
  ar: {
    switchRestaurant: 'تبديل المطعم',
    ownerMenu: 'إدارة القائمة',
    openDirectBadge: 'مفتوح • طلب مباشر (0% عمولة)',
    bahrain: 'البحرين',
    deliveryFeeLabel: 'التوصيل',
    pickupFree: 'الاستلام مجاني',
    searchPlaceholder: (name) => `ابحث في قائمة ${name}...`,
    mostOrdered: 'الأكثر طلباً',
    allCategories: 'الكل',
    fullMenu: 'القائمة الكاملة',
    itemSingular: 'صنف',
    itemPlural: 'أصناف',
    add: 'إضافة',
    soldOut: 'نفذت الكمية',
    unavailable: 'غير متوفر',
    noResults: 'لا توجد أصناف مطابقة للبحث.',
    showAll: 'عرض كل الأصناف',
    viewOrder: 'عرض الطلب',
    yourOrder: 'تفاصيل طلبك',
    clear: 'مسح',
    emptyCart: 'سلة الطلب فارغة.',
    browseMenu: 'تصفح القائمة',
    orderType: '١. نوع الطلب',
    delivery: 'توصيل',
    pickup: 'استلام من المطعم',
    customerDetails: '٢. بيانات العميل',
    customerNamePlaceholder: 'اسم العميل *',
    blockPlaceholder: 'المجمع *',
    roadPlaceholder: 'الطريق *',
    buildingPlaceholder: 'المبنى *',
    flatPlaceholder: 'الشقة (اختياري)',
    paymentMethod: '٣. طريقة الدفع',
    cashOnDelivery: 'الدفع نقداً عند الاستلام',
    benefitPayOnDelivery: 'بنفت باي عند الاستلام',
    orderNotes: '٤. ملاحظات الطلب (اختياري)',
    notesPlaceholder: 'ثوم إضافي، بدون مخلل، الاتصال عند الوصول...',
    subtotal: 'المجموع الفرعي',
    deliveryFee: 'رسوم التوصيل',
    pickupFee: 'رسوم الاستلام',
    total: 'الإجمالي',
    sendWhatsApp: 'إرسال الطلب عبر واتساب',
    copyReceipt: 'نسخ نص الفاتورة',
    copiedReceipt: 'تم نسخ الفاتورة',
    receiptPrepared: 'تم تجهيز فاتورة واتساب!',
    requiredName: 'يرجى إدخال الاسم',
    requiredField: 'مطلوب',
    each: 'للواحد',
    directOrderingFooter: 'طلب مباشر',
    browseAllShops: 'تصفح المطاعم',
    ownerPortal: 'بوابة المالك',
    cashAndBenefit: 'يقبل الدفع نقداً وبنفت باي',
    instantWhatsApp: 'فاتورة فورية عبر واتساب',
  },
};
