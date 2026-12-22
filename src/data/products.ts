import { Category, Condition, PhotoOption, Product } from '../types';
import { slugifyTitle } from '../lib/routes';

export const STORAGE_PRODUCTS = 'secondhand_club_products_v1';
export const STORAGE_BAG = 'secondhand_club_bag_v1';
export const STORAGE_CATALOG_SEED = 'preloved_club_catalog_seed_v2';
export const STORAGE_CURRENCY_INR = 'preloved_club_inr_midrange_v3';

export const CATEGORIES: Category[] = ['Outerwear', 'Tops', 'Bottoms', 'Accessories'];

export const CONDITIONS: Condition[] = ['Like new', 'Gently worn', 'Vintage fade'];

export const PHOTO_OPTIONS: PhotoOption[] = [
  {
    label: 'Denim Jacket Photo',
    value: '/src/assets/images/trucker-denim-jacket.jpg',
  },
  {
    label: 'Ribbed Knit Cardigan Photo',
    value: '/src/assets/images/oatmeal-ribbed-cardigan.jpg',
  },
  {
    label: 'Leather Tote Photo',
    value: '/src/assets/images/cognac-leather-tote.jpg',
  },
  {
    label: 'Silk Scarf Photo',
    value: '/src/assets/images/mulberry-silk-scarf.jpg',
  },
  {
    label: 'Olive Utility Trousers Photo',
    value: '/src/assets/images/olive-utility-trousers.jpg',
  },
  {
    label: 'Stoneware Mug Photo',
    value: '/src/assets/images/speckled-stoneware-mug.jpg',
  },
  {
    label: 'Camel Wool Trench Photo',
    value: '/src/assets/images/camel-wool-trench.jpg',
  },
  {
    label: 'Rust Corduroy Jacket Photo',
    value: '/src/assets/images/rust-corduroy-jacket.jpg',
  },
  {
    label: 'Striped Poplin Shirt Photo',
    value: '/src/assets/images/striped-poplin-shirt.jpg',
  },
  {
    label: 'Plum Cashmere Crewneck Photo',
    value: '/src/assets/images/plum-cashmere-crewneck.jpg',
  },
  {
    label: 'Straight Selvedge Denim Photo',
    value: '/src/assets/images/straight-selvedge-jeans.jpg',
  },
  {
    label: 'Espresso Linen Pants Photo',
    value: '/src/assets/images/espresso-linen-pants.jpg',
  },
];

const LEGACY_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/thrift_denim_jacket_1797830330179.jpg': '/src/assets/images/trucker-denim-jacket.jpg',
  '/src/assets/images/thrift_knit_cardigan_1797830330139.jpg': '/src/assets/images/oatmeal-ribbed-cardigan.jpg',
  '/src/assets/images/thrift_leather_tote_1797830328821.jpg': '/src/assets/images/cognac-leather-tote.jpg',
  '/src/assets/images/thrift_silk_scarf_1797830331274.jpg': '/src/assets/images/mulberry-silk-scarf.jpg',
  '/src/assets/images/thrift_cargo_pants_1797830330606.jpg': '/src/assets/images/olive-utility-trousers.jpg',
  '/src/assets/images/thrift_ceramic_mug_1797830331564.jpg': '/src/assets/images/speckled-stoneware-mug.jpg',
  '/src/assets/images/thrift_wool_trench_1797832899106.jpg': '/src/assets/images/camel-wool-trench.jpg',
  '/src/assets/images/thrift_corduroy_jacket_1797832897681.jpg': '/src/assets/images/rust-corduroy-jacket.jpg',
  '/src/assets/images/thrift_striped_shirt_1797832900609.jpg': '/src/assets/images/striped-poplin-shirt.jpg',
  '/src/assets/images/thrift_plum_sweater_1797832900597.jpg': '/src/assets/images/plum-cashmere-crewneck.jpg',
  '/src/assets/images/thrift_straight_jeans_1797832901165.jpg': '/src/assets/images/straight-selvedge-jeans.jpg',
  '/src/assets/images/thrift_linen_pants_1797832898642.jpg': '/src/assets/images/espresso-linen-pants.jpg',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'item-1',
    slug: 'trucker-denim-jacket',
    title: '90s Trucker Denim Jacket',
    price: 1499,
    size: 'M',
    condition: 'Vintage fade',
    category: 'Outerwear',
    image: '/src/assets/images/trucker-denim-jacket.jpg',
    altText:
      'Flat-lay photo of a soft-washed indigo cotton trucker denim jacket with aged brass buttons on pale blush linen.',
    description:
      'Soft-washed indigo cotton with brass buttons and a broken-in collar. Zero rips or stains.',
  },
  {
    id: 'item-2',
    slug: 'oatmeal-ribbed-cardigan',
    title: 'Oatmeal Ribbed Cardigan',
    price: 999,
    size: 'S/M',
    condition: 'Gently worn',
    category: 'Tops',
    image: '/src/assets/images/oatmeal-ribbed-cardigan.jpg',
    altText:
      'Folded oatmeal beige chunky ribbed knit cardigan showing tortoiseshell buttons on soft rose-tinted linen.',
    description:
      'Chunky cotton-wool blend with tortoiseshell buttons. Cozy boxy fit, freshly hand-washed.',
  },
  {
    id: 'item-3',
    slug: 'cognac-leather-tote',
    title: 'Cognac Leather Tote',
    price: 1799,
    size: 'One Size',
    condition: 'Gently worn',
    category: 'Accessories',
    image: '/src/assets/images/cognac-leather-tote.jpg',
    altText:
      'Upright cognac brown full-grain leather shoulder tote bag with warm patina and brass hardware on pale travertine stone.',
    description:
      'Supple full-grain leather shoulder tote with interior zip pocket and warm natural patina.',
  },
  {
    id: 'item-4',
    slug: 'mulberry-silk-scarf',
    title: 'Mulberry Silk Neck Scarf',
    price: 699,
    size: '24" sq',
    condition: 'Like new',
    category: 'Accessories',
    image: '/src/assets/images/mulberry-silk-scarf.jpg',
    altText:
      'Draped mulberry silk square scarf in berry plum, dusty rose, and teal botanical print with hand-rolled edges on a cream ceramic tray.',
    description: 'Hand-rolled edges in berry and teal botanical print. Crisp sheen, no pulls.',
  },
  {
    id: 'item-5',
    slug: 'olive-utility-trousers',
    title: 'Olive Utility Trousers',
    price: 1199,
    size: '30x30',
    condition: 'Gently worn',
    category: 'Bottoms',
    image: '/src/assets/images/olive-utility-trousers.jpg',
    altText:
      'Flat-lay photo of vintage olive green straight-leg cotton twill utility trousers with deep patch pockets on warm off-white plaster.',
    description:
      'Relaxed straight-leg cotton twill with deep patch pockets and sturdy metal zip.',
  },
  {
    id: 'item-6',
    slug: 'speckled-stoneware-mug',
    title: 'Speckled Stoneware Mug',
    price: 499,
    size: '12 oz',
    condition: 'Like new',
    category: 'Accessories',
    image: '/src/assets/images/speckled-stoneware-mug.jpg',
    altText:
      'Wheel-thrown speckled stoneware ceramic coffee mug with cream glaze and exposed terracotta foot resting on pale linen.',
    description: 'Wheel-thrown ceramic mug with warm cream glaze and unglazed clay foot.',
    soldOut: true,
  },
  {
    id: 'item-7',
    slug: 'camel-wool-trench',
    title: 'Camel Wool Blend Trench',
    price: 2499,
    size: 'M/L',
    condition: 'Gently worn',
    category: 'Outerwear',
    image: '/src/assets/images/camel-wool-trench.jpg',
    altText:
      'Flat-lay photo of a tailored camel tan wool blend midi trench coat with tortoiseshell buttons and tie waist belt on pale blush linen.',
    description:
      'Tailored mid-weight wool blend with storm flaps, belted waist, and smooth satin lining.',
  },
  {
    id: 'item-8',
    slug: 'rust-corduroy-jacket',
    title: 'Rust Corduroy Chore Jacket',
    price: 1699,
    size: 'L',
    condition: 'Vintage fade',
    category: 'Outerwear',
    image: '/src/assets/images/rust-corduroy-jacket.jpg',
    altText:
      'Flat-lay photo of a warm rust wide-wale corduroy chore jacket with deep patch pockets and dark wood buttons on rose-cream linen.',
    description:
      'Soft wide-wale cotton corduroy in warm rust with two deep hip pockets and wood buttons.',
  },
  {
    id: 'item-9',
    slug: 'striped-poplin-shirt',
    title: 'Striped Poplin Button-Down',
    price: 899,
    size: 'M',
    condition: 'Like new',
    category: 'Tops',
    image: '/src/assets/images/striped-poplin-shirt.jpg',
    altText:
      'Folded oversized cotton poplin button-down shirt with dusty blue and cream vertical stripes and mother-of-pearl buttons on pale linen.',
    description:
      'Crisp breathable cotton poplin in fine blue-and-cream stripes with an easy relaxed drape.',
  },
  {
    id: 'item-10',
    slug: 'plum-cashmere-crewneck',
    title: 'Plum Cashmere Crewneck',
    price: 1399,
    size: 'S',
    condition: 'Gently worn',
    category: 'Tops',
    image: '/src/assets/images/plum-cashmere-crewneck.jpg',
    altText:
      'Neatly folded deep plum berry cashmere crewneck sweater with ribbed cuffs and collar on warm ivory-blush linen.',
    description:
      'Plush two-ply berry cashmere with neat ribbed trim. Lightly steamed and fuzz-free.',
  },
  {
    id: 'item-11',
    slug: 'straight-selvedge-jeans',
    title: 'Straight Selvedge Jeans',
    price: 1299,
    size: '28x30',
    condition: 'Vintage fade',
    category: 'Bottoms',
    image: '/src/assets/images/straight-selvedge-jeans.jpg',
    altText:
      'Flat-lay photo of vintage high-rise straight-leg medium-wash blue selvedge denim jeans with cuffed hems and copper rivets on off-white plaster.',
    description:
      'Classic button-fly high-rise straight jeans with soft knee fades and selvedge cuff detail.',
  },
  {
    id: 'item-12',
    slug: 'espresso-linen-pants',
    title: 'Espresso Linen Wide Pants',
    price: 1099,
    size: 'M',
    condition: 'Like new',
    category: 'Bottoms',
    image: '/src/assets/images/espresso-linen-pants.jpg',
    altText:
      'Flat-lay photo of espresso dark brown pleated wide-leg linen trousers with horn button closure on pale rose-tinted linen.',
    description:
      'Airy heavyweight linen trousers with front pleats, deep side pockets, and a fluid wide leg.',
  },
];

export const DEFAULT_BAG: string[] = ['item-1', 'item-2'];

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Migrate any previously saved remote placeholder URLs to local generated assets.
 */
export function normalizeProductImages(products: Product[]): Product[] {
  const defaultById = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p]));
  return products.map((product) => {
    const matchedDefault = defaultById.get(product.id);
    const altText = product.altText?.trim() || matchedDefault?.altText;
    const slug =
      product.slug && /^[a-z]+(-[a-z]+)*$/.test(product.slug)
        ? product.slug
        : matchedDefault?.slug || slugifyTitle(product.title);
    const mappedImage = LEGACY_IMAGE_MAP[product.image];
    if (mappedImage) {
      return { ...product, image: mappedImage, altText, slug };
    }
    const isLegacyRelative = product.image.startsWith('../../images/');
    const isRemoteAida = product.image.includes('lh3.googleusercontent.com/aida/');
    if (isLegacyRelative || isRemoteAida) {
      if (matchedDefault) {
        return { ...product, image: matchedDefault.image, altText, slug };
      }
      return {
        ...product,
        image: PHOTO_OPTIONS[0].value,
        altText,
        slug,
      };
    }
    return {
      ...product,
      altText,
      slug,
    };
  });
}
