import { useCallback, useEffect, useRef, useState } from 'react';
import { AppView, FilterCategory, Product, SellerStudioMode } from './types';
import {
  DEFAULT_BAG,
  DEFAULT_PRODUCTS,
  STORAGE_BAG,
  STORAGE_CATALOG_SEED,
  STORAGE_CURRENCY_INR,
  STORAGE_PRODUCTS,
  normalizeProductImages,
  safeReadStorage,
  safeWriteStorage,
} from './data/products';
import {
  BagStep,
  ParsedRoute,
  SellTab,
  buildBagPath,
  buildBlogPath,
  buildProductPath,
  buildSellPath,
  buildShopPath,
  getPageSeo,
  parsePathname,
} from './lib/routes';
import { Header } from './components/Header';
import { ShopfrontView } from './components/ShopfrontView';
import { BlogView } from './components/BlogView';
import { SellView } from './components/SellView';
import { BagView } from './components/BagView';
import { ProductDetailModal } from './components/ProductDetailModal';

function loadInitialProducts(): Product[] {
  const stored = safeReadStorage<Product[] | null>(STORAGE_PRODUCTS, null);
  const seeded = safeReadStorage<boolean>(STORAGE_CATALOG_SEED, false);
  const migratedInr = safeReadStorage<boolean>(STORAGE_CURRENCY_INR, false);

  if (Array.isArray(stored) && stored.length > 0) {
    let list = normalizeProductImages(stored);
    if (!seeded) {
      const existingIds = new Set(list.map((p) => p.id));
      const newItems = DEFAULT_PRODUCTS.filter((p) => !existingIds.has(p.id));
      safeWriteStorage(STORAGE_CATALOG_SEED, true);
      list = newItems.length > 0 ? [...list, ...newItems] : list;
    }
    if (!migratedInr) {
      const defaultPriceById = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p.price]));
      list = list.map((p) => {
        const defaultPrice = defaultPriceById.get(p.id);
        if (defaultPrice !== undefined && p.price < 200) {
          return { ...p, price: defaultPrice };
        }
        if (defaultPrice === undefined && p.price < 200) {
          return { ...p, price: Math.round(p.price * 84) };
        }
        return p;
      });
      safeWriteStorage(STORAGE_CURRENCY_INR, true);
    }
    return list;
  }

  safeWriteStorage(STORAGE_CATALOG_SEED, true);
  safeWriteStorage(STORAGE_CURRENCY_INR, true);
  return DEFAULT_PRODUCTS;
}

function loadInitialBag(): string[] {
  const stored = safeReadStorage<string[] | null>(STORAGE_BAG, null);
  return Array.isArray(stored) ? stored : DEFAULT_BAG;
}

export default function App() {
  const initialProductsRef = useRef<Product[] | null>(null);
  if (initialProductsRef.current === null) {
    initialProductsRef.current = loadInitialProducts();
  }

  const [products, setProducts] = useState<Product[]>(initialProductsRef.current);
  const [bag, setBag] = useState<string[]>(loadInitialBag);

  const [route, setRoute] = useState<ParsedRoute>(() =>
    parsePathname(window.location.pathname, initialProductsRef.current!)
  );

  // Remember the path before opening a product modal so closing returns cleanly
  const returnPathRef = useRef<string>('/shop');

  useEffect(() => {
    safeWriteStorage(STORAGE_PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    safeWriteStorage(STORAGE_BAG, bag);
  }, [bag]);

  const applySeoTags = useCallback((parsed: ParsedRoute, list: Product[]) => {
    const seo = getPageSeo(parsed, list);
    document.title = seo.title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const fullUrl = `${window.location.origin}${parsed.canonicalPath}`;
    setMeta('meta[name="description"]', 'name', 'description', seo.description);
    setMeta('meta[name="keywords"]', 'name', 'keywords', seo.keywords);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', fullUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);
  }, []);

  // Sync URL canonical path on first load (e.g. "/" -> "/shop", unknown paths -> "/shop")
  useEffect(() => {
    const parsed = parsePathname(window.location.pathname, products);
    if (window.location.pathname !== parsed.canonicalPath) {
      window.history.replaceState(null, '', parsed.canonicalPath);
    }
    applySeoTags(parsed, products);
    // Run only once on mount for canonicalization
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update page SEO tags whenever route or products change
  useEffect(() => {
    applySeoTags(route, products);
  }, [applySeoTags, route, products]);

  // Handle browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const next = parsePathname(window.location.pathname, products);
      setRoute(next);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products]);

  const navigateToPath = useCallback(
    (path: string, options?: { replace?: boolean; scrollTop?: boolean }) => {
      const next = parsePathname(path, products);
      const targetUrl = next.canonicalPath;
      if (window.location.pathname !== targetUrl) {
        if (options?.replace) {
          window.history.replaceState(null, '', targetUrl);
        } else {
          window.history.pushState(null, '', targetUrl);
        }
      }
      setRoute(next);
      if (options?.scrollTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [products]
  );

  const handleNavigateView = (view: AppView) => {
    if (view === 'shop') {
      navigateToPath('/shop', { scrollTop: true });
    } else if (view === 'blog') {
      navigateToPath('/blog', { scrollTop: true });
    } else if (view === 'sell') {
      navigateToPath('/sell', { scrollTop: true });
    } else {
      navigateToPath('/bag', { scrollTop: true });
    }
  };

  const handleOpenBlogPost = (slug: string | null) => {
    navigateToPath(buildBlogPath(slug), { scrollTop: true });
  };

  const handleCategoryChange = (category: FilterCategory) => {
    navigateToPath(buildShopPath(category));
  };

  const handleSelectProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    if (!route.productId) {
      returnPathRef.current = route.canonicalPath;
    }
    navigateToPath(buildProductPath(target));
  };

  const handleCloseProductModal = () => {
    const fallback = returnPathRef.current || '/shop';
    navigateToPath(fallback.startsWith('/item/') ? '/shop' : fallback, { replace: true });
  };

  const handleBagStepChange = (step: BagStep) => {
    navigateToPath(buildBagPath(step), { scrollTop: true });
  };

  const handleSellRouteChange = (
    mode: SellerStudioMode,
    tab: SellTab = 'add',
    editProduct?: Product | null
  ) => {
    navigateToPath(buildSellPath(mode, tab, editProduct));
  };

  const handleToggleBag = (id: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    setBag((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (target.soldOut) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleRemoveFromBag = (id: string) => {
    setBag((prev) => prev.filter((item) => item !== id));
  };

  const handleClearBag = () => {
    setBag([]);
  };

  const handleSaveProduct = (product: Product, isNew: boolean) => {
    setProducts((prev) => {
      if (isNew) {
        return [product, ...prev];
      }
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = product;
      return next;
    });
    if (product.soldOut) {
      setBag((prev) => prev.filter((item) => item !== product.id));
    }
  };

  const handleToggleSoldOut = (id: string) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, soldOut: !product.soldOut } : product
      )
    );
    const target = products.find((p) => p.id === id);
    if (target && !target.soldOut) {
      setBag((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleRemoveProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setBag((prev) => prev.filter((item) => item !== id));
    if (route.productId === id) {
      navigateToPath('/shop', { replace: true });
    } else if (route.editProductId === id) {
      navigateToPath('/sell/active-listings', { replace: true });
    }
  };

  const validBagCount = bag.filter((id) => products.some((p) => p.id === id)).length;
  const selectedProduct = route.productId
    ? products.find((p) => p.id === route.productId) ?? null
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface">
      <Header activeView={route.view} bagCount={validBagCount} onNavigate={handleNavigateView} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 sm:px-6 sm:pt-7">
        {route.view === 'shop' && (
          <ShopfrontView
            products={products}
            bag={bag}
            activeCategory={route.category}
            onCategoryChange={handleCategoryChange}
            onToggleBag={handleToggleBag}
            onSelectProduct={handleSelectProduct}
            onOpenBag={() => handleNavigateView('bag')}
            onOpenBlog={() => handleNavigateView('blog')}
          />
        )}

        {route.view === 'blog' && (
          <BlogView
            activeSlug={route.blogSlug}
            onOpenPost={handleOpenBlogPost}
            onBrowseCategory={(category) => navigateToPath(buildShopPath(category), { scrollTop: true })}
          />
        )}

        {route.view === 'sell' && (
          <SellView
            products={products}
            studioMode={route.studioMode}
            tab={route.sellTab}
            editProductId={route.editProductId}
            onSellRouteChange={handleSellRouteChange}
            onSaveProduct={handleSaveProduct}
            onRemoveProduct={handleRemoveProduct}
            onToggleSoldOut={handleToggleSoldOut}
          />
        )}

        {route.view === 'bag' && (
          <BagView
            products={products}
            bag={bag}
            step={route.bagStep}
            onStepChange={handleBagStepChange}
            onRemoveItem={handleRemoveFromBag}
            onClearBag={handleClearBag}
            onBrowseShop={() => handleNavigateView('shop')}
            onSelectProduct={handleSelectProduct}
          />
        )}
      </main>

      <ProductDetailModal
        product={selectedProduct}
        inBag={selectedProduct ? bag.includes(selectedProduct.id) : false}
        onClose={handleCloseProductModal}
        onToggleBag={handleToggleBag}
        onGoToBag={() => handleNavigateView('bag')}
      />
    </div>
  );
}
