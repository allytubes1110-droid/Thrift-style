import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types';
import { ProductImage } from './ProductImage';
import { PriceOfferPanel } from './PriceOfferPanel';
import { formatInr } from '../lib/currency';

interface ProductDetailModalProps {
  product: Product | null;
  inBag: boolean;
  onClose: () => void;
  onToggleBag: (id: string) => void;
  onGoToBag: () => void;
}

export function ProductDetailModal({
  product,
  inBag,
  onClose,
  onToggleBag,
  onGoToBag,
}: ProductDetailModalProps) {
  const [offerOpen, setOfferOpen] = useState(false);
  const confirmDialogOpenRef = useRef(false);

  useEffect(() => {
    setOfferOpen(false);
    confirmDialogOpenRef.current = false;
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmDialogOpenRef.current) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const altText = product.altText?.trim() || product.title;
  const isSoldOut = Boolean(product.soldOut);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-xl md:grid md:grid-cols-[1.2fr_1fr] md:overflow-hidden"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close item details"
          className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 text-light-on-surface shadow-sm transition-colors duration-120 hover:bg-light-surface-container-low"
        >
          <X className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
        </button>

        {/* Enlarged Image */}
        <div className="relative bg-light-surface-container-low">
          <ProductImage
            src={product.image}
            alt={altText}
            eager
            className={`h-72 w-full object-cover sm:h-96 md:h-full md:max-h-[82vh] md:min-h-[440px] ${
              isSoldOut ? 'opacity-75 grayscale-[30%]' : ''
            }`}
          />
          <span className="absolute top-3 left-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 px-3 py-1 font-mono text-[12px] font-medium leading-[16px] tracking-[0.3px] text-light-secondary">
            {product.category}
          </span>
          {isSoldOut && (
            <span className="absolute bottom-3 left-3 rounded-full bg-light-error px-3 py-1 font-mono text-[12px] font-semibold leading-[16px] text-light-on-error shadow-sm">
              Sold out
            </span>
          )}
        </div>

        {/* Item Details */}
        <div className="flex flex-col justify-between gap-5 overflow-y-auto p-5 sm:p-6 md:max-h-[82vh]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5 pr-8">
              <p className="font-mono text-[12px] font-medium text-light-secondary">
                {product.category} · {product.condition}
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="product-detail-title"
                  className="font-headline text-[24px] font-semibold leading-[30px] tracking-[-0.2px] text-light-on-surface text-balance"
                >
                  {product.title}
                </h2>
                <span
                  className={`shrink-0 font-mono text-[22px] font-semibold tabular-nums ${
                    isSoldOut
                      ? 'text-light-on-surface-variant line-through'
                      : 'text-light-primary-container'
                  }`}
                >
                  {formatInr(product.price)}
                </span>
              </div>
            </div>

            {/* Structured specs */}
            <dl className="grid grid-cols-3 gap-3 border-y border-light-outline-variant/60 py-3.5">
              <div>
                <dt className="font-body text-[12px] font-medium text-light-on-surface-variant">
                  Size
                </dt>
                <dd className="mt-0.5 font-mono text-[14px] font-semibold text-light-on-surface">
                  {product.size}
                </dd>
              </div>
              <div>
                <dt className="font-body text-[12px] font-medium text-light-on-surface-variant">
                  Condition
                </dt>
                <dd className="mt-0.5 font-mono text-[14px] font-semibold text-light-on-surface">
                  {product.condition}
                </dd>
              </div>
              <div>
                <dt className="font-body text-[12px] font-medium text-light-on-surface-variant">
                  Availability
                </dt>
                <dd
                  className={`mt-0.5 font-mono text-[14px] font-semibold ${
                    isSoldOut ? 'text-light-error' : 'text-light-secondary'
                  }`}
                >
                  {isSoldOut ? 'Sold out' : 'Available'}
                </dd>
              </div>
            </dl>

            {/* AEO Q&A Paragraph 1 */}
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-[16px] font-semibold leading-[22px] text-light-on-surface text-balance">
                Why is this piece one of our best thrifting finds?
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                {product.description} Graded {product.condition.toLowerCase()} in size{' '}
                {product.size}, it is part of our curated thrifting edit of preloved clothes.
              </p>
            </div>

            {/* AEO Q&A Paragraph 2 */}
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-[16px] font-semibold leading-[22px] text-light-on-surface text-balance">
                How do I reserve this preloved item?
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                Add this thrifting pick to your bag below, review your selections, and email the
                plain-text order request directly to the seller to arrange pickup or tracked
                shipping.
              </p>
            </div>

            {/* Alt text */}
            <div className="flex flex-col gap-1 rounded-lg border border-light-outline-variant/70 bg-light-surface-container-low p-3">
              <h3 className="font-body text-[12px] font-semibold text-light-secondary">
                Alt text
              </h3>
              <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant">
                {altText}
              </p>
            </div>
          </div>

          {/* Bag & Price Negotiation Actions */}
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSoldOut && !inBag}
              onClick={() => onToggleBag(product.id)}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 font-body text-[14px] font-semibold transition-colors duration-120 whitespace-nowrap ${
                isSoldOut && !inBag
                  ? 'cursor-not-allowed border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant opacity-80'
                  : inBag
                    ? 'cursor-pointer bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant'
                    : 'cursor-pointer bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {isSoldOut && !inBag ? (
                <span>Sold out — Unavailable</span>
              ) : (
                <>
                  {inBag ? (
                    <Check className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{inBag ? 'In bag — Remove' : 'Add to bag'}</span>
                </>
              )}
            </button>

            {isSoldOut ? (
              <p className="rounded-lg border border-light-outline-variant/80 bg-light-surface-container-low px-3.5 py-2.5 font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                This one-of-a-kind thrifting piece has already sold out and is no longer accepting
                orders or price offers.
              </p>
            ) : (
              product.price > 1 && (
                <PriceOfferPanel
                  product={product}
                  open={offerOpen}
                  onOpenChange={setOfferOpen}
                  onDialogOpenChange={(isOpen) => {
                    confirmDialogOpenRef.current = isOpen;
                  }}
                />
              )
            )}

            {inBag && (
              <a
                href="/bag"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onClose();
                  onGoToBag();
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-body text-[14px] font-semibold text-light-primary-container transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Review bag &amp; send order
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
