export type Category = 'Outerwear' | 'Tops' | 'Bottoms' | 'Accessories';

export type FilterCategory = 'All' | Category;

export type Condition = 'Like new' | 'Gently worn' | 'Vintage fade';

export type AppView = 'shop' | 'sell' | 'bag';

export type SellerStudioMode = 'inventory' | 'tabbed';

export interface Product {
  id: string;
  slug?: string;
  title: string;
  price: number;
  size: string;
  condition: Condition;
  category: Category;
  image: string;
  altText?: string;
  description: string;
}

export interface PhotoOption {
  label: string;
  value: string;
}

export interface OrderConfirmation {
  ref: string;
  buyerName: string;
  buyerEmail: string;
  handoff: string;
  itemCount: number;
  total: number;
}
