import { AppView, FilterCategory, Product, SellerStudioMode } from '../types';
import { getBlogBySlug } from '../data/blogs';
import { formatInr } from './currency';

export type BagStep = 1 | 2;
export type SellTab = 'add' | 'listings';

export interface ParsedRoute {
  view: AppView;
  category: FilterCategory;
  productId: string | null;
  blogSlug: string | null;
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

export function buildBlogPath(slug?: string | null): string {
  return slug ? `/blog/${slug}` : '/blog';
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
      blogSlug: null,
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
        blogSlug: null,
        bagStep: 1,
        studioMode: 'inventory',
        sellTab: 'add',
        editProductId: null,
        canonicalPath: buildShopPath(candidate),
      };
    }
  }

  // Blog hub and article pages: /blog, /blog/<slug>
  if (parts[0] === 'blog') {
    if (parts[1]) {
      const post = getBlogBySlug(parts[1]);
      if (post) {
        return {
          view: 'blog',
          category: 'All',
          productId: null,
          blogSlug: post.slug,
          bagStep: 1,
          studioMode: 'inventory',
          sellTab: 'add',
          editProductId: null,
          canonicalPath: buildBlogPath(post.slug),
        };
      }
    }
    return {
      view: 'blog',
      category: 'All',
      productId: null,
      blogSlug: null,
      bagStep: 1,
      studioMode: 'inventory',
      sellTab: 'add',
      editProductId: null,
      canonicalPath: '/blog',
    };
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
        blogSlug: null,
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
      blogSlug: null,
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
        blogSlug: null,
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
        blogSlug: null,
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
          blogSlug: null,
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
        blogSlug: null,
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
      blogSlug: null,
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
    blogSlug: null,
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

/**
 * Assemble a meta description that stays within 150–160 characters, preserving
 * the full product title whenever possible and ending with a clear CTA.
 */
function buildProductDescription(product: Product, mode: 'item' | 'edit'): string {
  const cleanTitle = product.title.trim().replace(/\s+/g, ' ');
  const prefix = mode === 'item' ? 'Thrifting find: ' : 'Edit thrifting: ';
  const endings =
    mode === 'item'
      ? [
          ' See full photos, condition details, fabric specs, and honest fit notes—claim this one-off piece in your bag today.',
          ' See full photos, fabric details, condition, and honest fit notes—claim this piece in your bag today.',
          ' See full photos, condition details, and honest fit notes—add this preloved find to your bag today.',
          ' See full photos, condition, and fit notes—add this preloved piece to your bag today.',
          ' See photos, condition, and fit notes—add this preloved piece to your bag today.',
          ' View photos, condition, and fit notes—claim it in your bag today.',
          ' View full details and add this find to your bag today.',
          ' View details and claim it in your bag today.',
          ' Check details and claim it today.',
        ]
      : [
          ' Refresh photos, fabric notes, condition details, and pricing—save live updates to your shopfront today.',
          ' Refresh photos, condition details, sizing, and pricing—save live updates to your shopfront today.',
          ' Refresh photos, condition, and fit notes—save live updates straight to your shopfront today.',
          ' Refresh photos, condition, and fit notes—save updates to your live shopfront today.',
          ' Update photos, condition, and pricing—save changes to your shopfront today.',
          ' Update photos, fit notes, and pricing—save changes straight to your shop.',
          ' Update details and pricing—save changes to your shop today.',
          ' Refresh details and save live updates today.',
        ];

  const makeBase = (title: string) =>
    `${prefix}${title} (${formatInr(product.price)}, size ${product.size}) at Preloved Club.`;

  // First try keeping the entire title intact and choosing the best-fitting ending
  const fullBase = makeBase(cleanTitle);
  const exactFit = endings
    .map((end) => `${fullBase}${end}`)
    .find((candidate) => candidate.length >= 150 && candidate.length <= 160);
  if (exactFit) return exactFit;

  // If the full title is unusually short, pick the longest ending (closest to 150)
  const longestWithFullTitle = `${fullBase}${endings[0]}`;
  if (longestWithFullTitle.length < 150) {
    return longestWithFullTitle;
  }

  // Otherwise, trim the title cleanly on a word boundary to fit 150–160 chars
  const preferredEnd = endings[4];
  const maxTitleLen = Math.max(8, 160 - makeBase('').length - preferredEnd.length);
  const sliced = cleanTitle.slice(0, maxTitleLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmedTitle = (lastSpace >= 8 ? sliced.slice(0, lastSpace) : sliced)
    .replace(/[\s,&:-]+$/, '')
    .trim();
  const trimmedBase = makeBase(trimmedTitle);
  return (
    endings
      .map((end) => `${trimmedBase}${end}`)
      .find((candidate) => candidate.length >= 150 && candidate.length <= 160) ||
    `${trimmedBase}${endings[endings.length - 1]}`
  );
}

export function getPageSeo(route: ParsedRoute, products: Product[]): PageSeo {
  if (route.productId) {
    const product = products.find((p) => p.id === route.productId);
    if (product) {
      return {
        title: formatSeoTitle('Thrifting Find: ', product.title, '— Shop Now'),
        description: buildProductDescription(product, 'item'),
        keywords: DEFAULT_KEYWORDS,
      };
    }
  }

  if (route.view === 'blog') {
    if (route.blogSlug) {
      const post = getBlogBySlug(route.blogSlug);
      if (post) {
        return {
          title: post.seoTitle,
          description: post.metaDescription,
          keywords: DEFAULT_KEYWORDS,
        };
      }
    }
    return {
      title: 'Thrifting Journal: Guides, Tips & Care | Preloved Club',
      description:
        'Explore our thrifting journal with guides on tips, pros and cons, starter needs, sustainability, and shopping right. Read preloved clothes guides now.',
      keywords: DEFAULT_KEYWORDS,
    };
  }

  if (route.view === 'bag') {
    if (route.bagStep === 2) {
      return {
        title: 'Thrifting Order: Reserve Your Finds Now | Preloved Club',
        description:
          'Send your thrifting order request straight to the seller via email with handoff details. Preview the plain-text summary and reserve your finds right now.',
        keywords: DEFAULT_KEYWORDS,
      };
    }
    return {
      title: 'Thrifting Bag: Review Your Saved Finds | Preloved Club',
      description:
        'Review your thrifting picks inside the Preloved Club bag, check sizes and prices, and edit items easily. Continue to reserve your preloved clothes today.',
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
          description: edited
            ? buildProductDescription(edited, 'edit')
            : 'Edit your thrifting listing at Preloved Club to keep sizing, condition, photos, and pricing accurate. Save changes straight to the live shopfront today.',
          keywords: DEFAULT_KEYWORDS,
        };
      }
      if (route.sellTab === 'listings') {
        return {
          title: 'Thrifting Listings: View Your Live Closet | Preloved Club',
          description:
            'Browse every active thrifting listing live on Preloved Club. Update pricing, refresh fit notes, or remove sold preloved clothes to keep your shop current.',
          keywords: DEFAULT_KEYWORDS,
        };
      }
      return {
        title: 'Thrifting Studio: List a New Piece Today | Preloved Club',
        description:
          'List a new thrifting item at Preloved Club with a live card preview. Add photos, condition notes, and pricing, then publish your preloved clothes today.',
        keywords: DEFAULT_KEYWORDS,
      };
    }
    return {
      title: 'Thrifting Seller Hub: Manage Your Listings | Preloved Club',
      description:
        'Manage your thrifting inventory at Preloved Club in one clean view. Edit sizes, prices, and photos or list more preloved clothes on the shopfront today.',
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
          'Browse outerwear thrifting picks at Preloved Club, from denim jackets to wool coats. Check sizing, condition, and fit notes on preloved clothes—shop today.',
      },
      Tops: {
        title: 'Thrifting Tops: Soft Knits & Crisp Shirts | Preloved Club',
        description:
          'Explore tops thrifting edits at Preloved Club with ribbed knits, cashmere, and crisp shirts. Read full notes on preloved clothes and add a favorite today.',
      },
      Bottoms: {
        title: 'Thrifting Bottoms: Denim & Tailored Pants | Preloved Club',
        description:
          'Shop bottoms thrifting staples at Preloved Club: selvedge denim, linen pants, and twill trousers. Check sizing on preloved clothes and claim yours today.',
      },
      Accessories: {
        title: 'Thrifting Accessories: Vintage Bags & Finds | Preloved Club',
        description:
          'Discover accessories thrifting finds at Preloved Club, from leather totes to silk scarves. View photos and fit details—add these unique pieces to your bag.',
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
      'Shop curated thrifting at Preloved Club with full fabric and fit notes on preloved clothes. Browse our best thrifting finds and claim your favorites today.',
    keywords: DEFAULT_KEYWORDS,
  };
}

export function getPageTitle(route: ParsedRoute, products: Product[]): string {
  return getPageSeo(route, products).title;
}
