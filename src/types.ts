export type Category = 'Outerwear' | 'Tops' | 'Bottoms' | 'Accessories';

export type FilterCategory = 'All' | Category;

export type Condition = 'Like new' | 'Gently worn' | 'Vintage fade';

export type AppView = 'shop' | 'blog' | 'sell' | 'bag';

export type SellerStudioMode = 'inventory' | 'tabbed';

export interface BlogSection {
  heading: string;
  body: string;
  bullets?: string[];
  isQa?: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  topic: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  readTime: string;
  publishedDate: string;
  image: string;
  altText: string;
  relatedCategory: FilterCategory;
  relatedCategoryLabel: string;
  intro: string;
  sections: BlogSection[];
}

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
  soldOut?: boolean;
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

export type OfferStatus = 'sent' | 'email-draft';

export interface PriceOffer {
  id: string;
  ref: string;
  productId: string;
  productTitle: string;
  listedPrice: number;
  offeredPrice: number;
  buyerName: string;
  buyerEmail: string;
  note: string;
  status: OfferStatus;
  createdAt: string;
}
