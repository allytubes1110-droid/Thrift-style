import React from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { FilterCategory, Product } from '../types';
import { buildProductPath, buildShopPath } from '../lib/routes';
import { formatInr } from '../lib/currency';
import { ProductImage } from './ProductImage';

interface ShopfrontViewProps {
  products: Product[];
  bag: string[];
  activeCategory: FilterCategory;
  onCategoryChange: (category: FilterCategory) => void;
  onToggleBag: (id: string) => void;
  onSelectProduct: (id: string) => void;
  onOpenBag: () => void;
  onOpenBlog?: () => void;
}

const FILTER_OPTIONS: { label: string; value: FilterCategory }[] = [
  { label: 'All finds', value: 'All' },
  { label: 'Outerwear', value: 'Outerwear' },
  { label: 'Tops', value: 'Tops' },
  { label: 'Bottoms', value: 'Bottoms' },
  { label: 'Accessories', value: 'Accessories' },
];

const CATEGORY_FAQS: Record<FilterCategory, { question: string; answer: string }[]> = {
  All: [
    {
      question: 'How does thrifting at Preloved Club work?',
      answer:
        'Browse our curated thrifting rack, open any piece to inspect sizing, condition, and fabric notes, and add your favorites to your bag. When you are ready, send your plain-text order request directly to the seller to reserve your best thrifting finds and preloved clothes.',
    },
    {
      question: 'Where do the best thrifting finds come from?',
      answer:
        'Every item in our preloved clothes edit is handpicked one piece at a time for fabric quality, timeless fit, and lasting wear. Each listing includes honest condition grades and clear photos so you know what to expect before requesting a hold.',
    },
  ],
  Outerwear: [
    {
      question: 'How should I choose thrifting outerwear that fits well?',
      answer:
        'Open any jacket or coat to check its size, fabric weight, and condition notes before adding it to your bag. Relaxed denim, wool, and corduroy layers give these preloved clothes room to fit comfortably over knits.',
    },
    {
      question: 'What makes these the best thrifting finds in outerwear?',
      answer:
        'Each coat and chore jacket is checked for sturdy buttons, clean linings, and authentic wear so your thrifting pickup holds up season after season.',
    },
  ],
  Tops: [
    {
      question: 'What makes our thrifting tops worth adding to your closet?',
      answer:
        'From ribbed cotton-wool cardigans to breathable poplin shirts and soft cashmere, every piece is cleaned and inspected before listing. You get natural-fiber preloved clothes with full fit details upfront.',
    },
    {
      question: 'How do I claim the best thrifting finds in tops?',
      answer:
        'Because every thrifting item is one of a kind, add the top you want to your bag and submit the plain-text order request to ask the seller for a hold.',
    },
  ],
  Bottoms: [
    {
      question: 'How do I check sizing on thrifting bottoms before requesting?',
      answer:
        'Each trouser and denim listing displays its exact waist, length, or letter size alongside fabric and rise notes. Inspect the full photo and description to make sure these preloved clothes match your preferred fit.',
    },
    {
      question: 'Why are these the best thrifting finds in bottoms?',
      answer:
        'Our bottoms edit focuses on selvedge denim, sturdy cotton twill, and heavyweight linen chosen for shape and durability—making everyday thrifting feel effortless.',
    },
  ],
  Accessories: [
    {
      question: 'How do thrifting accessories pair with preloved clothes?',
      answer:
        'Full-grain leather totes, rolled-edge silk scarves, and handmade stoneware add texture and personality to simple outfits. Each piece is photographed clearly so you can check patina, size, and glaze details.',
    },
    {
      question: 'Can I bundle the best thrifting finds in one order request?',
      answer:
        'Yes—add any accessories alongside your favorite thrifting apparel and send everything in a single email request so the seller can confirm pickup or tracked shipping together.',
    },
  ],
};

export function ShopfrontView({
  products,
  bag,
  activeCategory,
  onCategoryChange,
  onToggleBag,
  onSelectProduct,
  onOpenBag,
  onOpenBlog,
}: ShopfrontViewProps) {
  const handleCategoryLink =
    (category: FilterCategory) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      onCategoryChange(category);
    };

  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((item) => item.category === activeCategory);

  const bagItems = bag
    .map((id) => products.find((p) => p.id === id))
    .filter((item): item is Product => Boolean(item));
  const bagTotal = bagItems.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <div className="flex flex-col gap-5 pb-28">
      {/* Intro Hero */}
      <section className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-light-on-surface text-balance sm:text-[36px] sm:leading-[42px] sm:tracking-[-0.5px]">
            Sunday rack edit
          </h1>
          <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums text-light-secondary">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>
        <p className="max-w-2xl font-body text-[14px] leading-[21px] text-light-on-surface-variant text-pretty sm:text-[15px]">
          {activeCategory === 'All'
            ? 'Curated thrifting lookbook with full fabric and fit notes. Shop our best thrifting finds and handpicked preloved clothes, then send your bag straight to the seller.'
            : `Curated ${activeCategory.toLowerCase()} thrifting with full fabric and fit notes. Explore our best thrifting finds and handpicked preloved clothes, then send your bag straight to the seller.`}
        </p>
      </section>

      {/* Category Filter Links */}
      <section
        aria-label="Filter by category"
        className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected = activeCategory === option.value;
          return (
            <a
              key={option.value}
              href={buildShopPath(option.value)}
              aria-current={isSelected ? 'page' : undefined}
              onClick={handleCategoryLink(option.value)}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] transition-colors duration-120 whitespace-nowrap sm:text-[13px] ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              {option.label}
            </a>
          );
        })}
      </section>

      {/* Editorial Lookbook Feed */}
      {filteredProducts.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-8 text-center">
          <ShoppingBag
            className="h-7 w-7 text-light-on-surface-variant"
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <p className="font-body text-[14px] text-light-on-surface-variant">
            No finds in {activeCategory} right now.
          </p>
          <a
            href="/shop"
            onClick={handleCategoryLink('All')}
            className="cursor-pointer rounded-full bg-light-primary px-5 py-2 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap"
          >
            Show all finds
          </a>
        </section>
      ) : (
        <section
          aria-label="Editorial product feed"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {filteredProducts.map((item) => {
            const inBag = bag.includes(item.id);
            const isSoldOut = Boolean(item.soldOut);

            return (
              <article
                key={item.id}
                onClick={() => onSelectProduct(item.id)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest transition-[transform,border-color] duration-150 hover:border-light-primary"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProduct(item.id);
                  }}
                  aria-label={`View enlarged details for ${item.title}${isSoldOut ? ' (Sold out)' : ''}`}
                  className="relative block w-full cursor-pointer overflow-hidden bg-light-surface-container-low text-left"
                >
                  <ProductImage
                    src={item.image}
                    alt={item.altText?.trim() || item.title}
                    className={`aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                      isSoldOut ? 'opacity-75 grayscale-[30%]' : ''
                    }`}
                  />
                  <span className="absolute top-3 left-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 px-3 py-1 font-mono text-[12px] font-medium leading-[16px] tracking-[0.3px] text-light-secondary">
                    {item.category}
                  </span>
                  {isSoldOut && (
                    <span className="absolute top-3 right-3 rounded-full bg-light-error px-3 py-1 font-mono text-[12px] font-semibold leading-[16px] text-light-on-error shadow-sm">
                      Sold out
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="font-headline text-[19px] font-semibold leading-[25px] text-light-on-surface transition-colors duration-120 group-hover:text-light-primary text-balance">
                        <a
                          href={buildProductPath(item)}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                              e.stopPropagation();
                              return;
                            }
                            e.preventDefault();
                            e.stopPropagation();
                            onSelectProduct(item.id);
                          }}
                          className="hover:underline"
                        >
                          {item.title}
                        </a>
                      </h2>
                      <span
                        className={`shrink-0 font-mono text-[18px] font-semibold leading-[24px] tabular-nums ${
                          isSoldOut ? 'text-light-on-surface-variant line-through' : 'text-light-primary-container'
                        }`}
                      >
                        {formatInr(item.price)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-2.5 py-0.5 font-mono text-[12px] font-medium leading-[16px] text-light-on-surface">
                        Size {item.size}
                      </span>
                      <span className="rounded-full bg-light-secondary-container px-2.5 py-0.5 font-mono text-[12px] font-medium leading-[16px] text-light-on-secondary-container">
                        {item.condition}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[12px] font-medium leading-[16px] ${
                          isSoldOut
                            ? 'bg-light-error-container text-light-on-error-container'
                            : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary'
                        }`}
                      >
                        {isSoldOut ? 'Sold out' : 'Available'}
                      </span>
                    </div>

                    <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant text-pretty">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-2">
                    <button
                      type="button"
                      disabled={isSoldOut && !inBag}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBag(item.id);
                      }}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 font-body text-[14px] font-semibold transition-colors duration-120 whitespace-nowrap ${
                        isSoldOut && !inBag
                          ? 'cursor-not-allowed border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant opacity-80'
                          : inBag
                            ? 'cursor-pointer bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant'
                            : 'cursor-pointer bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      }`}
                    >
                      {isSoldOut && !inBag ? (
                        <span>Sold out</span>
                      ) : (
                        <>
                          {inBag ? (
                            <Check className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                          ) : (
                            <ShoppingBag className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          )}
                          <span>{inBag ? 'In bag' : 'Add to bag'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* AEO Question & Answer Section */}
      <section
        aria-label="Frequently asked questions"
        className="mt-4 grid grid-cols-1 gap-4 border-t border-light-outline-variant/70 pt-6 md:grid-cols-2 md:gap-5"
      >
        {CATEGORY_FAQS[activeCategory].map((faq) => (
          <article
            key={faq.question}
            className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5"
          >
            <h2 className="font-headline text-[18px] font-semibold leading-[24px] tracking-[-0.1px] text-light-on-surface text-balance">
              {faq.question}
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
              {faq.answer}
            </p>
          </article>
        ))}
      </section>

      {/* Link to Thrifting Journal Blog */}
      <section className="flex flex-col items-start justify-between gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-[18px] font-semibold leading-[24px] text-light-on-surface">
            New to thrifting? Read our journal guides
          </h2>
          <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
            Explore five guides covering thrifting tips, pros and cons, starter needs,
            sustainability, and how to thrift right.
          </p>
        </div>
        <a
          href="/blog"
          onClick={(e) => {
            if (!onOpenBlog || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              return;
            }
            e.preventDefault();
            onOpenBlog();
          }}
          className="shrink-0 cursor-pointer rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-body text-[13px] font-semibold text-light-primary-container transition-colors duration-120 hover:bg-light-surface-container whitespace-nowrap"
        >
          Read thrifting journal
        </a>
      </section>

      {/* Sticky Bottom Bag Bar */}
      {bagItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-light-outline-variant bg-light-surface/95 backdrop-blur-sm">
          <div className="mx-auto max-w-6xl p-3 sm:px-6">
            <div className="flex items-center justify-between gap-3 rounded-full bg-light-primary px-4 py-2.5 text-light-on-primary shadow-md sm:px-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="font-body text-[14px] font-semibold tabular-nums whitespace-nowrap">
                  {bagItems.length} {bagItems.length === 1 ? 'item' : 'items'} · {formatInr(bagTotal)}
                </span>
              </div>
              <a
                href="/bag"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onOpenBag();
                }}
                className="shrink-0 cursor-pointer rounded-full bg-light-surface-container-lowest px-3.5 py-1.5 font-body text-[12px] font-semibold text-light-primary-container transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap sm:px-4 sm:text-[13px]"
              >
                Review bag &amp; send
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
