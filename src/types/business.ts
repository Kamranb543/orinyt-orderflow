export interface MenuItem {
  id: string;
  name: string;
  nameAr?: string;
  category: string;
  categoryAr?: string;
  price: number;
  description: string;
  descriptionAr?: string;
  inStock: boolean;
  image?: string;
  badge?: string;
  badgeAr?: string;
  popular?: boolean;
}

export interface Restaurant {
  name: string;
  nameAr?: string;
  logo: string;
  coverImage?: string;
  area: string;
  areaAr?: string;
  cuisine?: string;
  rating?: number;
  reviewCount?: string;
  prepTime?: string;
  whatsapp: string;
  accentColor: string;
  deliveryFee: number;
  instagramUrl?: string;
  menu: MenuItem[];
}

export type BusinessesMap = Record<string, Restaurant>;

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export type OrderType = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'benefitpay';
export type Language = 'en' | 'ar';

export interface RestaurantOverrides {
  deliveryFee?: number;
  items?: Record<
    string,
    {
      price?: number;
      inStock?: boolean;
    }
  >;
}
