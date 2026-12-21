import { AppView, FilterCategory, Product, SellerStudioMode } from '../types';

export type BagStep = 1 | 2;
export type SellTab = 'add' | 'listings';

export interface ParsedRoute {
  view: AppView;
  category: FilterCategory;
  productId: string | null;
  bagStep: BagStep;
  studioMode: SellerStudioMode;
  sellTab: SellTab;
  editProductId: string | null;
  /** The canonical path representing this parsed route */
  canonicalPath: string;
}

const CATEGORY_SET = new Set<FilterCategory>([
  'Outerwear',
  'Tops',
  'Bottoms',
  'Accessories',
]);

const DUPLICATE_WORD_SUFFIXES = ['alt', 'piece', 'edition', 'find', 'extra', 'next'];

/**
 * Convert any title into a short, lowercase, hyphen-separated URL slug
 * free of underscores, special characters, and unnecessary numbers.
 */
export function slugifyTitle(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’"]/g, '')
    .replace(/[_/\\]+/g, '-')
    .replace(/[^a-z0-9\s-]/g, ' ')
    // Drop standalone numeric tokens (e.g. "90s", "2024") unless title is only digits
    .replace(/\b\d+[a-z]?\b/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const fallback = raw
    .toLowerCase()
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '');

  const base = cleaned || fallback || 'item';
  // Keep URLs concise (at most 5 words)
  const words = base.split('-').filter(Boolean);
  return words.slice(0, 5).join('-') || 'item';
}

export function getProductSlug(product: Product): string {
  if (product.slug && /^[a-z]+(-[a-z]+)*$/.test(product.slug)) {
    return product.slug;
  }
  return slugifyTitle(product.title);
}

export function ensureUniqueSlug(
  desiredTitleOrSlug: string,
  products: Product[],
  excludeId?: string
): string {
  const base = slugifyTitle(desiredTitleOrSlug);
  const used = new Set(
    products.filter((p) => p.id !== excludeId).map((p) => getProductSlug(p))
  );

  if (!used.has(base)) {
    return base;
  }

  for (const suffix of DUPLICATE_WORD_SUFFIXES) {
    const candidate = `${base}-${suffix}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }

  let letters = 'a';
  while (used.has(`${base}-${letters}`)) {
    letters = String.fromCharCode(letters.charCodeAt(0) + 1);
  }
  return `${base}-${letters}`;
}

export function buildShopPath(category: FilterCategory = 'All'): string {
  if (category === 'All') return '/shop';
  return `/shop/${category.toLowerCase()}`;
}

export function buildProductPath(product: Product): string {
  return `/item/${getProductSlug(product)}`;
}

export function buildBagPath(step: BagStep = 1): string {
  return step === 2 ? '/bag/send-order' : '/bag';
}

export function buildSellPath(
  mode: SellerStudioMode,
  tab: SellTab = 'add',
  editProduct?: Product | null
): string {
  if (mode === 'inventory') {
    return '/sell';
  }
  if (tab === 'listings') {
    return '/sell/active-listings';
  }
  if (editProduct) {
    return `/sell/edit/${getProductSlug(editProduct)}`;
  }
  return '/sell/new-item';
}

function normalizePathname(rawPath: string): string {
  const pathOnly = rawPath.split('?')[0].split('#')[0];
  const lower = pathOnly.toLowerCase().replace(/_/g, '-').replace(/\/+/g, '/');
  if (lower.length > 1 && lower.endsWith('/')) {
    return lower.slice(0, -1);
  }
  return lower || '/';
}

export function parsePathname(rawPathname: string, products: Product[]): ParsedRoute {
  const path = normalizePathname(rawPathname);
  const parts = path.split('/').filter(Boolean);

  // Home / Shopfront
  if (parts.length === 0 || (parts.length === 1 && parts[0] === 'shop')) {
    return {
      view: 'shop',
      category: 'All',
      productId: null,
      bagStep: 1,
      studioMode: 'inventory',
      sellTab: 'add',
      editProductId: null,
      canonicalPath: '/shop',
    };
  }

  // Shop categories: /shop/outerwear, /shop/tops, /shop/bottoms, /shop/accessories
  if (parts[0] === 'shop' && parts[1]) {
    const candidate = (parts[1].charAt(0).toUpperCase() + parts[1].slice(1)) as FilterCategory;
    if (CATEGORY_SET.has(candidate)) {
      return {
        view: 'shop',
        category: candidate,
        productId: null,
        bagStep: 1,
        studioMode: 'inventory',
        sellTab: 'add',
        editProductId: null,
        canonicalPath: buildShopPath(candidate),
      };
    }
  }

  // Product detail page: /item/<slug>
  if (parts[0] === 'item' && parts[1]) {
    const targetSlug = parts[1];
    const matched = products.find((p) => getProductSlug(p) === targetSlug);
    if (matched) {
      return {
        view: 'shop',
        category: 'All',
        productId: matched.id,
        bagStep: 1,
        studioMode: 'inventory',
        sellTab: 'add',
        editProductId: null,
        canonicalPath: buildProductPath(matched),
      };
    }
  }

  // Bag pages: /bag, /bag/send-order
  if (parts[0] === 'bag') {
    const isStep2 = parts[1] === 'send-order';
    return {
      view: 'bag',
      category: 'All',
      productId: null,
      bagStep: isStep2 ? 2 : 1,
      studioMode: 'inventory',
      sellTab: 'add',
      editProductId: null,
      canonicalPath: buildBagPath(isStep2 ? 2 : 1),
    };
  }

  // Sell pages: /sell, /sell/new-item, /sell/active-listings, /sell/edit/<slug>
  if (parts[0] === 'sell') {
    if (parts[1] === 'new-item') {
      return {
        view: 'sell',
        category: 'All',
        productId: null,
        bagStep: 1,
        studioMode: 'tabbed',
        sellTab: 'add',
        editProductId: null,
        canonicalPath: '/sell/new-item',
      };
    }

    if (parts[1] === 'active-listings') {
      return {
        view: 'sell',
        category: 'All',
        productId: null,
        bagStep: 1,
        studioMode: 'tabbed',
        sellTab: 'listings',
        editProductId: null,
        canonicalPath: '/sell/active-listings',
      };
    }

    if (parts[1] === 'edit' && parts[2]) {
      const target = products.find((p) => getProductSlug(p) === parts[2]);
      if (target) {
        return {
          view: 'sell',
          category: 'All',
          productId: null,
          bagStep: 1,
          studioMode: 'tabbed',
          sellTab: 'add',
          editProductId: target.id,
          canonicalPath: buildSellPath('tabbed', 'add', target),
        };
      }
      return {
        view: 'sell',
        category: 'All',
        productId: null,
        bagStep: 1,
        studioMode: 'tabbed',
        sellTab: 'listings',
        editProductId: null,
        canonicalPath: '/sell/active-listings',
      };
    }

    return {
      view: 'sell',
      category: 'All',
      productId: null,
      bagStep: 1,
      studioMode: 'inventory',
      sellTab: 'add',
      editProductId: null,
      canonicalPath: '/sell',
    };
  }

  // Clean fallback to /shop for unknown routes
  return {
    view: 'shop',
    category: 'All',
    productId: null,
    bagStep: 1,
    studioMode: 'inventory',
    sellTab: 'add',
    editProductId: null,
    canonicalPath: '/shop',
  };
}

export interface PageSeo {
  title: string;
  description: string;
  keywords: string;
}

const DEFAULT_KEYWORDS = 'thrifting, best thrifting finds, preloved clothes';
const BRAND_SUFFIX = ' | Preloved Club';

/**
 * Trim a dynamic subject cleanly on a word boundary so the final title stays
 * within 50–60 characters with the main keyword right at the start.
 */
function formatSeoTitle(prefix: string, subject: string, fallbackHook: string): string {
  const cleanSubject = subject.trim().replace(/\s+/g, ' ');
  const fixedLen = prefix.length + BRAND_SUFFIX.length;
  const maxSubjectLen = 60 - fixedLen;
  const minSubjectLen = 50 - fixedLen;

  let body = cleanSubject;

  if (body.length < minSubjectLen) {
    const withHook = `${body} ${fallbackHook}`.trim();
    body = withHook.length <= maxSubjectLen ? withHook : withHook.slice(0, maxSubjectLen).trim();
  }

  if (body.length > maxSubjectLen) {
    const sliced = body.slice(0, maxSubjectLen);
    const lastSpace = sliced.lastIndexOf(' ');
    body = (lastSpace >= minSubjectLen ? sliced.slice(0, lastSpace) : sliced).trim();
    body = body.replace(/[\s,&:-]+$/, '');
  }

  return `${prefix}${body}${BRAND_SUFFIX}`;
}

export function getPageSeo(route: ParsedRoute, products: Product[]): PageSeo {
  if (route.productId) {
    const product = products.find((p) => p.id === route.productId);
    if (product) {
      return {
        title: formatSeoTitle('Thrifting Find: ', product.title, '— Shop Now'),
        description: `Shop ${product.title} at Preloved Club. Explore curated thrifting, the best thrifting finds, and quality preloved clothes.`,
        keywords: DEFAULT_KEYWORDS,
      };
    }
  }

  if (route.view === 'bag') {
    if (route.bagStep === 2) {
      return {
        title: 'Thrifting Order: Reserve Your Finds Now | Preloved Club',
        description:
          'Send your thrifting order request at Preloved Club. Reserve the best thrifting finds and preloved clothes directly with the seller via email.',
        keywords: DEFAULT_KEYWORDS,
      };
    }
    return {
      title: 'Thrifting Bag: Review Your Saved Finds | Preloved Club',
      description:
        'Review your thrifting bag at Preloved Club before checkout. Double-check your best thrifting finds and preloved clothes before requesting.',
      keywords: DEFAULT_KEYWORDS,
    };
  }

  if (route.view === 'sell') {
    if (route.studioMode === 'tabbed') {
      if (route.editProductId) {
        const edited = products.find((p) => p.id === route.editProductId);
        return {
          title: edited
            ? formatSeoTitle('Thrifting Edit: ', edited.title, '— Update Now')
            : 'Thrifting Edit: Update Your Item Details | Preloved Club',
          description:
            'Edit your thrifting listing at Preloved Club. Refresh fit notes and pricing on your best thrifting finds and preloved clothes anytime.',
          keywords: DEFAULT_KEYWORDS,
        };
      }
      if (route.sellTab === 'listings') {
        return {
          title: 'Thrifting Listings: View Your Live Closet | Preloved Club',
          description:
            'View all active thrifting listings at Preloved Club. Update pricing and details on the best thrifting finds and preloved clothes you sell.',
          keywords: DEFAULT_KEYWORDS,
        };
      }
      return {
        title: 'Thrifting Studio: List a New Piece Today | Preloved Club',
        description:
          'Publish a new thrifting listing at Preloved Club. List your best thrifting finds and preloved clothes with live card previews and fit notes.',
        keywords: DEFAULT_KEYWORDS,
      };
    }
    return {
      title: 'Thrifting Seller Hub: Manage Your Listings | Preloved Club',
      description:
        'Manage your thrifting inventory at Preloved Club. Edit active listings or share the best thrifting finds and preloved clothes with buyers.',
      keywords: DEFAULT_KEYWORDS,
    };
  }

  if (route.category !== 'All') {
    const categoryMeta: Record<
      Exclude<FilterCategory, 'All'>,
      { title: string; description: string }
    > = {
      Outerwear: {
        title: 'Thrifting Outerwear: Cozy Coats & Jackets | Preloved Club',
        description:
          'Browse outerwear thrifting picks at Preloved Club. Find the best thrifting finds in jackets, coats, and preloved clothes built to last.',
      },
      Tops: {
        title: 'Thrifting Tops: Soft Knits & Crisp Shirts | Preloved Club',
        description:
          'Explore tops thrifting edits at Preloved Club. Shop the best thrifting finds in knitwear, shirts, and curated preloved clothes daily.',
      },
      Bottoms: {
        title: 'Thrifting Bottoms: Denim & Tailored Pants | Preloved Club',
        description:
          'Shop bottoms thrifting staples at Preloved Club. Discover the best thrifting finds in denim, trousers, and quality preloved clothes.',
      },
      Accessories: {
        title: 'Thrifting Accessories: Vintage Bags & Finds | Preloved Club',
        description:
          'Explore accessories thrifting picks at Preloved Club. Pair the best thrifting finds and vintage goods with your favorite preloved clothes.',
      },
    };
    return {
      title: categoryMeta[route.category].title,
      description: categoryMeta[route.category].description,
      keywords: DEFAULT_KEYWORDS,
    };
  }

  return {
    title: 'Thrifting Made Easy: Shop Handpicked Finds | Preloved Club',
    description:
      'Discover sustainable thrifting at Preloved Club. Shop our best thrifting finds and handpicked preloved clothes ready to send to the seller.',
    keywords: DEFAULT_KEYWORDS,
  };
}

export function getPageTitle(route: ParsedRoute, products: Product[]): string {
  return getPageSeo(route, products).title;
}
