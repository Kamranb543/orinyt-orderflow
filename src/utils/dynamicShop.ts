import type { MenuItem, Restaurant } from '../types/business';

const IMG = {
  coverShawarma: '/src/assets/images/cover_shawarma_grill_1797011850417.jpg',
  coverKarak: '/src/assets/images/cover_karak_cafe_1797011850591.jpg',
  coverBiryani: '/src/assets/images/cover_biryani_feast_1797017546772.jpg',
  coverBurger: '/src/assets/images/cover_burger_grill_1797017547785.jpg',
  coverBroasted: '/src/assets/images/cover_broasted_chicken_1797017547544.jpg',

  shawarmaWrap: '/src/assets/images/food_shawarma_wrap_1797011850173.jpg',
  grillPlatter: '/src/assets/images/food_grill_platter_1797011850700.jpg',
  karakCup: '/src/assets/images/food_karak_cup_1797011851889.jpg',
  chapatiWrap: '/src/assets/images/food_chapati_wrap_1797011852880.jpg',
  biryaniBowl: '/src/assets/images/food_biryani_bowl_1797017546413.jpg',
  smashBurger: '/src/assets/images/food_smash_burger_1797017547682.jpg',
  broastedMeal: '/src/assets/images/food_broasted_meal_1797017547541.jpg',
};

type DynamicCategoryKey =
  | 'shawarma'
  | 'karak'
  | 'biryani'
  | 'burger'
  | 'fast-food'
  | 'restaurant';

export interface DynamicUrlParams {
  cat?: string | null;
  name?: string | null;
  area?: string | null;
  whatsapp?: string | null;
}

const KNOWN_BAHRAIN_AREAS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bumm[- ]al[- ]hassam\b/i, label: 'Umm Al Hassam, Manama' },
  { pattern: /\bbu[- ]kowarah\b/i, label: 'Bu Kowarah, Riffa' },
  { pattern: /\bwest[- ]riffa\b/i, label: 'West Riffa' },
  { pattern: /\beast[- ]riffa\b/i, label: 'East Riffa' },
  { pattern: /\briffa[- ]algharbi\b/i, label: 'Riffa Algharbi' },
  { pattern: /\bisa[- ]town\b/i, label: 'Isa Town' },
  { pattern: /\bhamad[- ]town\b/i, label: 'Hamad Town' },
  { pattern: /\bzayed[- ]town\b/i, label: 'Zayed Town' },
  { pattern: /\bjid[- ]ali\b/i, label: 'Jid Ali, Isa Town' },
  { pattern: /\bhal[a]?[- ]plaza\b/i, label: 'Hala Plaza, Manama' },
  { pattern: /\bsouq[- ]waqef\b/i, label: 'Souq Waqef, Hamad Town' },
  { pattern: /\bjeblat[- ]hebshi\b/i, label: 'Jeblat Hebshi' },
  { pattern: /\bbilad[- ]al[- ]qadeem\b/i, label: 'Bilad Al Qadeem' },
  { pattern: /\bal[- ]lawzi\b/i, label: 'Al Lawzi' },
  { pattern: /\bal[- ]hidd\b/i, label: 'Al Hidd' },
  { pattern: /\badliya\b/i, label: 'Adliya, Manama' },
  { pattern: /\bjuffair\b/i, label: 'Juffair, Manama' },
  { pattern: /\bqudaibiya\b/i, label: 'Qudaibiya, Manama' },
  { pattern: /\bgudaibia\b/i, label: 'Qudaibiya, Manama' },
  { pattern: /\bsalmaniya\b/i, label: 'Salmaniya, Manama' },
  { pattern: /\bmanama\b/i, label: 'Manama' },
  { pattern: /\bmuharraq\b/i, label: 'Muharraq' },
  { pattern: /\bbusaiteen\b/i, label: 'Busaiteen' },
  { pattern: /\briffa\b/i, label: 'Riffa' },
  { pattern: /\bseef\b/i, label: 'Seef' },
  { pattern: /\barad\b/i, label: 'Arad' },
  { pattern: /\bhidd\b/i, label: 'Al Hidd' },
  { pattern: /\btubli\b/i, label: 'Tubli' },
  { pattern: /\bsaar\b/i, label: 'Saar' },
  { pattern: /\bjanabiyah\b/i, label: 'Janabiyah' },
  { pattern: /\bbudaiya\b/i, label: 'Budaiya' },
  { pattern: /\bsitra\b/i, label: 'Sitra' },
  { pattern: /\bsalmabad\b/i, label: 'Salmabad' },
  { pattern: /\bsanad\b/i, label: 'Sanad' },
  { pattern: /\bzinj\b/i, label: 'Zinj' },
  { pattern: /\baali\b/i, label: "A'ali" },
  { pattern: /\bmalkiyah\b/i, label: 'Malkiyah' },
  { pattern: /\bbarbar\b/i, label: 'Barbar' },
];

export function formatSlugToTitle(slug: string): string {
  const words = slug
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'Bahrain Kitchen';
  const lowercaseJoiners = new Set(['and', 'of', 'in', 'the', 'al', 'on', 'wll']);
  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && lowercaseJoiners.has(lower)) {
        return lower === 'al' ? 'Al' : lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export function inferAreaFromSlug(slug: string): string {
  const spaced = slug.replace(/[-_]+/g, ' ');
  for (const entry of KNOWN_BAHRAIN_AREAS) {
    if (entry.pattern.test(spaced)) {
      return entry.label;
    }
  }
  return 'Bahrain';
}

export function normalizeCategoryKey(catRaw?: string | null): DynamicCategoryKey {
  if (!catRaw) return 'restaurant';
  const c = catRaw.trim().toLowerCase();
  if (!c) return 'restaurant';
  if (c.includes('shawarma') || c.includes('grill') || c.includes('kebab') || c.includes('kabab')) {
    return 'shawarma';
  }
  if (c.includes('karak') || c.includes('cafe') || c.includes('tea') || c.includes('chapati') || c.includes('coffee')) {
    return 'karak';
  }
  if (c.includes('biryani') || c.includes('rice') || c.includes('mandi') || c.includes('indian') || c.includes('pakistani')) {
    return 'biryani';
  }
  if (c.includes('burger') || c.includes('slider') || c.includes('smash')) {
    return 'burger';
  }
  if (c.includes('fast') || c.includes('broast') || c.includes('chicken') || c.includes('cafeteria') || c.includes('hotdog')) {
    return 'fast-food';
  }
  return 'restaurant';
}

const TEMPLATES: Record<
  DynamicCategoryKey,
  {
    cuisine: string;
    coverImage: string;
    accentColor: string;
    deliveryFee: number;
    prepTime: string;
    items: Omit<MenuItem, 'id'>[];
  }
> = {
  shawarma: {
    cuisine: 'Shawarma',
    coverImage: IMG.coverShawarma,
    accentColor: '#B45309',
    deliveryFee: 0.5,
    prepTime: '20–30 mins',
    items: [
      {
        name: 'Classic Chicken Shawarma',
        nameAr: 'شاورما دجاج كلاسيك',
        category: 'Shawarma & Wraps',
        categoryAr: 'الشاورما واللفائف',
        price: 0.8,
        description: 'Charcoal-roasted marinated chicken with garlic toum and pickles in warm bread.',
        descriptionAr: 'دجاج متبل مشوي على الفحم مع صلصة الثوم والمخلل.',
        inStock: true,
        image: IMG.shawarmaWrap,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Beef Shawarma Malgoum',
        nameAr: 'ملغوم شاورما لحم',
        category: 'Shawarma & Wraps',
        categoryAr: 'الشاورما واللفائف',
        price: 1.2,
        description: 'Sliced beef shawarma with melted cheese, tahini, and fries rolled in fresh saj.',
        descriptionAr: 'شاورما لحم مع جبن ذائب وطحينة وبطاطس في خبز الصاج.',
        inStock: true,
        image: IMG.shawarmaWrap,
        badge: "Chef's Pick",
        badgeAr: 'اختيار الشيف',
        popular: true,
      },
      {
        name: 'Arabic Shawarma Plate',
        nameAr: 'صحن شاورما عربي',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والأطباق',
        price: 2.2,
        description: 'Sliced toasted saj shawarma served with fries, pickles, and double garlic sauce.',
        descriptionAr: 'قطع شاورما صاج مع بطاطس مقرمشة ومخلل وثوم مضاعف.',
        inStock: true,
        image: IMG.grillPlatter,
        popular: true,
      },
      {
        name: 'Spicy Saroukh Shawarma',
        nameAr: 'صاروخ شاورما حار',
        category: 'Shawarma & Wraps',
        categoryAr: 'الشاورما واللفائف',
        price: 1.45,
        description: 'Extra-long toasted wrap with spiced chicken, jalapenos, and chili garlic dip.',
        descriptionAr: 'ساندويتش صاج طويل محمص مع دجاج متبل وهالبينو.',
        inStock: true,
        image: IMG.shawarmaWrap,
        badge: 'Spicy',
        badgeAr: 'حار',
      },
      {
        name: 'Sheesh Tawook Platter',
        nameAr: 'صحن شيش طاووق',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والأطباق',
        price: 3.1,
        description: 'Grilled marinated chicken skewers with flatbread, hummus, and grilled vegetables.',
        descriptionAr: 'أسياخ شيش طاووق مشوية مع خبز طازج وحمص.',
        inStock: true,
        image: IMG.grillPlatter,
      },
      {
        name: 'Crispy Fries & Garlic Dip',
        nameAr: 'بطاطس مقرمشة مع ثوم',
        category: 'Sides & Extras',
        categoryAr: 'مقبلات وإضافات',
        price: 0.7,
        description: 'Golden seasoned fries served with house garlic toum.',
        descriptionAr: 'بطاطس مقرمشة تقدم مع صلصة الثوم.',
        inStock: true,
        image: IMG.broastedMeal,
      },
    ],
  },
  karak: {
    cuisine: 'Karak Cafe',
    coverImage: IMG.coverKarak,
    accentColor: '#0F766E',
    deliveryFee: 0.3,
    prepTime: '15–25 mins',
    items: [
      {
        name: 'Original Cardamom Karak',
        nameAr: 'شاي كرك بالهيل الأصلي',
        category: 'Drinks & Tea',
        categoryAr: 'الشاي والمشروبات',
        price: 0.25,
        description: 'Slow-brewed black tea with evaporated milk and freshly crushed cardamom.',
        descriptionAr: 'شاي كرك أصلي مطهو مع الحليب والهيل الطازج.',
        inStock: true,
        image: IMG.karakCup,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Saffron Karak Cup',
        nameAr: 'كوب كرك بالزعفران',
        category: 'Drinks & Tea',
        categoryAr: 'الشاي والمشروبات',
        price: 0.4,
        description: 'Rich golden karak tea infused with pure saffron strands.',
        descriptionAr: 'كرك غني منقوع بخيوط الزعفران الفاخر.',
        inStock: true,
        image: IMG.karakCup,
        badge: "Chef's Pick",
        badgeAr: 'اختيار الشيف',
        popular: true,
      },
      {
        name: 'Oman Chips & Cheese Chapati',
        nameAr: 'شباتي جبن وبطاطس عمان',
        category: 'Sandwiches & Chapati',
        categoryAr: 'شباتي وسندويشات',
        price: 0.6,
        description: 'Flaky griddled chapati layered with spreadable cream cheese and crunchy Oman chips.',
        descriptionAr: 'خبز شباتي طازج مع جبن سائل وبطاطس عمان المقرمش.',
        inStock: true,
        image: IMG.chapatiWrap,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Egg & Cheese Samboosa Wrap',
        nameAr: 'راب بيض وجبن وسمبوسة',
        category: 'Sandwiches & Chapati',
        categoryAr: 'شباتي وسندويشات',
        price: 0.7,
        description: 'Warm flatbread stuffed with crispy samboosa, fried egg, and melted cheese.',
        descriptionAr: 'خبز محشو بسمبوسة مقرمشة وبيض وجبن.',
        inStock: true,
        image: IMG.chapatiWrap,
      },
      {
        name: 'Honey & Cream Cheese Chapati',
        nameAr: 'شباتي عسل وجبن',
        category: 'Sandwiches & Chapati',
        categoryAr: 'شباتي وسندويشات',
        price: 0.55,
        description: 'Warm griddled chapati finished with cheese and pure honey.',
        descriptionAr: 'شباتي دافئ بالجبن والعسل الطبيعي.',
        inStock: true,
        image: IMG.chapatiWrap,
      },
      {
        name: 'Karak Flask (1 Liter)',
        nameAr: 'دلة كرك (١ لتر)',
        category: 'Drinks & Tea',
        categoryAr: 'الشاي والمشروبات',
        price: 2.5,
        description: 'Insulated gathering flask serving 6–8 hot cups.',
        descriptionAr: 'دلة حافظة للحرارة تكفي ٦ إلى ٨ أكواب.',
        inStock: true,
        image: IMG.karakCup,
      },
    ],
  },
  biryani: {
    cuisine: 'Biryani',
    coverImage: IMG.coverBiryani,
    accentColor: '#9F1239',
    deliveryFee: 0.6,
    prepTime: '30–40 mins',
    items: [
      {
        name: 'Hyderabadi Chicken Dum Biryani',
        nameAr: 'برياني دجاج حيدر أبادي',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 2.2,
        description: 'Fragrant saffron basmati rice layered with spiced tender chicken and served with raita.',
        descriptionAr: 'أرز بسمتي بالزعفران مطهو على البخار مع دجاج متبل ورايتا.',
        inStock: true,
        image: IMG.biryaniBowl,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Mutton Dum Biryani',
        nameAr: 'برياني لحم غنم',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 3.0,
        description: 'Slow-cooked tender mutton pieces with caramelized onions, mint, and aromatic spices.',
        descriptionAr: 'قطع لحم طرية مطهوة ببطء مع أرز البرياني المتبل.',
        inStock: true,
        image: IMG.biryaniBowl,
        badge: "Chef's Pick",
        badgeAr: 'اختيار الشيف',
        popular: true,
      },
      {
        name: 'Chicken Tikka Biryani',
        nameAr: 'برياني دجاج تكة',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 2.6,
        description: 'Charcoal-grilled chicken tikka folded into seasoned saffron biryani rice.',
        descriptionAr: 'دجاج تكة مشوي على الفحم مع أرز البرياني بالزعفران.',
        inStock: true,
        image: IMG.biryaniBowl,
        popular: true,
      },
      {
        name: 'Fish Biryani Boneless',
        nameAr: 'برياني سمك بدون عظم',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 2.8,
        description: 'Delicate spiced boneless fish fillets cooked with long-grain basmati rice.',
        descriptionAr: 'فيليه سمك متبل مطهو مع أرز البسمتي.',
        inStock: true,
        image: IMG.biryaniBowl,
      },
      {
        name: 'Butter Chicken & Naan',
        nameAr: 'بتر تشيكن مع خبز نان',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والأطباق',
        price: 2.4,
        description: 'Creamy spiced tomato curry with tender chicken served alongside fresh tandoori naan.',
        descriptionAr: 'كاري دجاج بالزبدة مع خبز النان الطازج.',
        inStock: true,
        image: IMG.biryaniBowl,
      },
      {
        name: 'Mixed Grill Kebab Platter',
        nameAr: 'صحن مشويات مشكلة',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 3.5,
        description: 'Assorted charcoal seekh kababs, chicken tikka, and fresh mint chutney.',
        descriptionAr: 'تشكيلة كباب مشوي وتكة دجاج مع صلصة النعناع.',
        inStock: true,
        image: IMG.grillPlatter,
      },
    ],
  },
  burger: {
    cuisine: 'Burger',
    coverImage: IMG.coverBurger,
    accentColor: '#1E40AF',
    deliveryFee: 0.6,
    prepTime: '20–30 mins',
    items: [
      {
        name: 'Classic Double Smash Burger',
        nameAr: 'دبل سماش برجر كلاسيك',
        category: 'Burgers',
        categoryAr: 'البرجر',
        price: 2.4,
        description: 'Two seared beef patties with melted aged cheddar, pickles, and house sauce on brioche.',
        descriptionAr: 'شريحتا لحم سماش مع جبن شيدر ذائب ومخلل وصوص خاص في خبز بريوش.',
        inStock: true,
        image: IMG.smashBurger,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Double Smash Meal',
        nameAr: 'وجبة دبل سماش برجر',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والكومبو',
        price: 3.4,
        description: 'Double smash cheeseburger served with crispy seasoned fries and a cold drink.',
        descriptionAr: 'دبل سماش برجر مع بطاطس مقرمشة ومشروب بارد.',
        inStock: true,
        image: IMG.smashBurger,
        badge: "Chef's Pick",
        badgeAr: 'اختيار الشيف',
        popular: true,
      },
      {
        name: 'Crispy Zinger Chicken Burger',
        nameAr: 'برجر دجاج زينجر مقرمش',
        category: 'Burgers',
        categoryAr: 'البرجر',
        price: 2.0,
        description: 'Crunchy spiced chicken fillet, crisp lettuce, cheddar slice, and garlic mayo.',
        descriptionAr: 'فيليه دجاج مقرمش حار مع خس وجبن ومايونيز بالثوم.',
        inStock: true,
        image: IMG.smashBurger,
        badge: 'Spicy',
        badgeAr: 'حار',
        popular: true,
      },
      {
        name: 'Mushroom Swiss Beef Burger',
        nameAr: 'برجر لحم بالمشروم والجبن',
        category: 'Burgers',
        categoryAr: 'البرجر',
        price: 2.8,
        description: 'Juicy beef patty topped with sautéed mushrooms, Swiss cheese, and caramelized onions.',
        descriptionAr: 'برجر لحم مع مشروم مشوي وجبن سويسري وبصل مكرمل.',
        inStock: true,
        image: IMG.smashBurger,
      },
      {
        name: 'Trio Beef Sliders Box',
        nameAr: 'بوكس ٣ سلايدرز لحم',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والكومبو',
        price: 3.2,
        description: 'Three mini toasted brioche beef sliders with cheese and signature sauce.',
        descriptionAr: 'ثلاث قطع سلايدر لحم بالجبن والصوص الخاص.',
        inStock: true,
        image: IMG.smashBurger,
      },
      {
        name: 'Seasoned Crinkle Fries',
        nameAr: 'بطاطس مقرمشة متبلة',
        category: 'Sides & Extras',
        categoryAr: 'الإضافات والبطاطس',
        price: 1.2,
        description: 'Crispy golden fries served with house burger dipping sauce.',
        descriptionAr: 'بطاطس ذهبية مقرمشة مع صوص التغميس.',
        inStock: true,
        image: IMG.broastedMeal,
      },
    ],
  },
  'fast-food': {
    cuisine: 'Fast Food',
    coverImage: IMG.coverBroasted,
    accentColor: '#C2410C',
    deliveryFee: 0.5,
    prepTime: '20–30 mins',
    items: [
      {
        name: 'Broasted Chicken 4 Pcs Meal',
        nameAr: 'وجبة بروستد ٤ قطع',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والكومبو',
        price: 2.2,
        description: 'Four crispy golden broasted chicken pieces with fries, bun, and garlic dip.',
        descriptionAr: 'أربع قطع دجاج بروستد مقرمش مع بطاطس وخبز وثوم.',
        inStock: true,
        image: IMG.broastedMeal,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Broasted Chicken 8 Pcs Family Box',
        nameAr: 'بوكس عائلي بروستد ٨ قطع',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والكومبو',
        price: 4.4,
        description: 'Eight pieces of crispy broasted chicken with large fries, coleslaw, and 2 garlic dips.',
        descriptionAr: 'ثماني قطع دجاج بروستد مع بطاطس كبيرة وكول سلو وثوم.',
        inStock: true,
        image: IMG.broastedMeal,
        badge: "Chef's Pick",
        badgeAr: 'اختيار الشيف',
        popular: true,
      },
      {
        name: 'Crispy Chicken Strips (6 Pcs)',
        nameAr: 'ستريبس دجاج مقرمش (٦ قطع)',
        category: 'Signature Items',
        categoryAr: 'أصناف مميزة',
        price: 2.1,
        description: 'Tender breaded chicken breast strips served with fries and honey mustard or garlic dip.',
        descriptionAr: 'ست قطع صدور دجاج مقرمشة مع بطاطس وصوص.',
        inStock: true,
        image: IMG.broastedMeal,
        popular: true,
      },
      {
        name: 'Zinger Supreme Burger',
        nameAr: 'برجر زينجر سوبريم',
        category: 'Burgers',
        categoryAr: 'البرجر',
        price: 1.5,
        description: 'Spicy crispy chicken fillet, cheddar cheese, lettuce, and mayo in a sesame bun.',
        descriptionAr: 'فيليه دجاج حار مقرمش مع جبن وخس ومايونيز.',
        inStock: true,
        image: IMG.smashBurger,
        badge: 'Spicy',
        badgeAr: 'حار',
      },
      {
        name: 'Chicken Nuggets (8 Pcs)',
        nameAr: 'ناجتس دجاج (٨ قطع)',
        category: 'Sides & Extras',
        categoryAr: 'المقبلات والإضافات',
        price: 1.8,
        description: 'Golden bite-sized chicken nuggets with fries and ketchup.',
        descriptionAr: 'ثماني قطع ناجتس دجاج ذهبية مع بطاطس.',
        inStock: true,
        image: IMG.broastedMeal,
      },
    ],
  },
  restaurant: {
    cuisine: 'Restaurant',
    coverImage: IMG.coverShawarma,
    accentColor: '#1E293B',
    deliveryFee: 0.5,
    prepTime: '20–30 mins',
    items: [
      {
        name: 'Classic Chicken Shawarma',
        nameAr: 'شاورما دجاج كلاسيك',
        category: 'Shawarma & Wraps',
        categoryAr: 'الشاورما واللفائف',
        price: 0.8,
        description: 'Charcoal-spit marinated chicken with garlic toum and pickles in warm flatbread.',
        descriptionAr: 'شاورما دجاج مشوية على الفحم مع ثوم ومخلل.',
        inStock: true,
        image: IMG.shawarmaWrap,
        badge: 'Best Seller',
        badgeAr: 'الأكثر مبيعاً',
        popular: true,
      },
      {
        name: 'Double Smash Beef Burger',
        nameAr: 'دبل سماش برجر لحم',
        category: 'Burgers',
        categoryAr: 'البرجر',
        price: 2.4,
        description: 'Double seared beef patties with melted cheddar, pickles, and signature burger sauce.',
        descriptionAr: 'شريحتا لحم مشوي مع جبن شيدر وصوص البرجر الخاص.',
        inStock: true,
        image: IMG.smashBurger,
        badge: "Chef's Pick",
        badgeAr: 'اختيار الشيف',
        popular: true,
      },
      {
        name: 'Chicken Dum Biryani',
        nameAr: 'برياني دجاج دم',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 2.2,
        description: 'Fragrant saffron basmati rice cooked with spiced chicken and served with cooling raita.',
        descriptionAr: 'أرز برياني بالزعفران مع دجاج متبل وصلصة رايتا.',
        inStock: true,
        image: IMG.biryaniBowl,
        popular: true,
      },
      {
        name: 'Broasted Chicken 4 Pcs Meal',
        nameAr: 'وجبة بروستد ٤ قطع',
        category: 'Meals & Combos',
        categoryAr: 'الوجبات والكومبو',
        price: 2.3,
        description: 'Golden crispy broasted chicken served with seasoned fries, bun, and garlic dip.',
        descriptionAr: 'أربع قطع بروستد مقرمشة مع بطاطس وثوم.',
        inStock: true,
        image: IMG.broastedMeal,
        popular: true,
      },
      {
        name: 'Mixed Grill Platter',
        nameAr: 'صحن مشويات مشكلة',
        category: 'Biryani & Grills',
        categoryAr: 'البرياني والمشويات',
        price: 3.4,
        description: 'Charcoal-grilled tawook and beef kebab skewers with fries, hummus, and warm bread.',
        descriptionAr: 'أسياخ شيش طاووق وكباب لحم مشوية مع بطاطس وحمص.',
        inStock: true,
        image: IMG.grillPlatter,
      },
      {
        name: 'Oman Chips & Cheese Chapati',
        nameAr: 'شباتي جبن وبطاطس عمان',
        category: 'Sandwiches & Chapati',
        categoryAr: 'شباتي وسندويشات',
        price: 0.6,
        description: 'Fresh griddled chapati folded with creamy cheese and crunchy Oman chips.',
        descriptionAr: 'شباتي طازج محشو بالجبن وبطاطس عمان.',
        inStock: true,
        image: IMG.chapatiWrap,
      },
      {
        name: 'Cardamom Karak Tea',
        nameAr: 'شاي كرك بالهيل',
        category: 'Drinks & Tea',
        categoryAr: 'الشاي والمشروبات',
        price: 0.3,
        description: 'Hot slow-simmered black tea with evaporated milk and green cardamom.',
        descriptionAr: 'شاي كرك ساخن بالحليب والهيل.',
        inStock: true,
        image: IMG.karakCup,
      },
    ],
  },
};

export function buildDynamicRestaurant(
  slug: string,
  params: DynamicUrlParams = {},
): Restaurant {
  const categoryKey = normalizeCategoryKey(params.cat);
  const template = TEMPLATES[categoryKey];

  const customName = params.name?.trim();
  const displayName = customName || formatSlugToTitle(slug);

  const customArea = params.area?.trim();
  const resolvedArea = customArea || inferAreaFromSlug(slug);

  const cleanPhone = params.whatsapp?.replace(/\D/g, '');
  const whatsapp = cleanPhone && cleanPhone.length >= 8 ? cleanPhone : '97339000000';

  const menu: MenuItem[] = template.items.map((item, index) => ({
    ...item,
    id: `${slug}-dyn-${index + 1}`,
  }));

  return {
    name: displayName,
    logo: `/logos/${slug}.png`,
    coverImage: template.coverImage,
    area: resolvedArea,
    cuisine: template.cuisine,
    rating: 4.8,
    reviewCount: '100+',
    prepTime: template.prepTime,
    whatsapp,
    accentColor: template.accentColor,
    deliveryFee: template.deliveryFee,
    menu,
  };
}
