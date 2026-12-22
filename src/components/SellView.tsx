import React, { useEffect, useState } from 'react';
import { CheckCircle2, Package, Pencil, Plus, PlusCircle, X } from 'lucide-react';
import { Product, SellerStudioMode } from '../types';
import { PHOTO_OPTIONS } from '../data/products';
import { SellTab, buildProductPath, buildSellPath, ensureUniqueSlug } from '../lib/routes';
import { formatInr } from '../lib/currency';
import { ListingDraft, ListingForm } from './ListingForm';
import { ProductImage } from './ProductImage';
import { RemoveConfirmDialog } from './RemoveConfirmDialog';

interface SellViewProps {
  products: Product[];
  studioMode: SellerStudioMode;
  tab: SellTab;
  editProductId: string | null;
  onSellRouteChange: (mode: SellerStudioMode, tab?: SellTab, editProduct?: Product | null) => void;
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onRemoveProduct: (id: string) => void;
  onToggleSoldOut: (id: string) => void;
}

function createEmptyDraft(): ListingDraft {
  return {
    id: '',
    title: '',
    price: '',
    size: '',
    category: 'Outerwear',
    condition: 'Like new',
    image: PHOTO_OPTIONS[0].value,
    altText: '',
    description: '',
    soldOut: false,
  };
}

function productToDraft(item: Product): ListingDraft {
  return {
    id: item.id,
    title: item.title,
    price: String(item.price),
    size: item.size,
    category: item.category,
    condition: item.condition,
    image: item.image,
    altText: item.altText || '',
    description: item.description,
    soldOut: Boolean(item.soldOut),
  };
}

export function SellView({
  products,
  studioMode,
  tab,
  editProductId,
  onSellRouteChange,
  onSaveProduct,
  onRemoveProduct,
  onToggleSoldOut,
}: SellViewProps) {
  // Inventory-first modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDraft, setModalDraft] = useState<ListingDraft>(createEmptyDraft);

  // Tabbed-studio draft state (synced with /sell/edit/<slug> when routed)
  const [studioDraft, setStudioDraft] = useState<ListingDraft>(createEmptyDraft);

  // Shared toast and remove dialog state
  const [toast, setToast] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<Product | null>(null);

  useEffect(() => {
    if (studioMode !== 'tabbed') return;
    if (editProductId) {
      const target = products.find((p) => p.id === editProductId);
      if (target && studioDraft.id !== target.id) {
        setStudioDraft(productToDraft(target));
      }
    } else if (studioDraft.id) {
      setStudioDraft(createEmptyDraft());
    }
  }, [editProductId, products, studioDraft.id, studioMode]);

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!modalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalOpen]);

  const commitDraft = (draft: ListingDraft): boolean => {
    const isNew = !draft.id;
    const id = draft.id || `item-${Date.now()}`;
    const title = draft.title.trim();
    const existingProduct = isNew ? undefined : products.find((p) => p.id === id);
    const slug = existingProduct?.slug
      ? ensureUniqueSlug(existingProduct.slug, products, id)
      : ensureUniqueSlug(title, products, id);
    const payload: Product = {
      id,
      slug,
      title,
      price: Math.max(1, Number(draft.price) || 1999),
      size: draft.size.trim(),
      category: draft.category,
      condition: draft.condition,
      image: draft.image,
      altText: draft.altText.trim() || undefined,
      description: draft.description.trim(),
      soldOut: draft.soldOut,
    };
    onSaveProduct(payload, isNew);
    showToast(isNew ? 'New item published to shopfront.' : 'Listing updated across shopfront.');
    return isNew;
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitDraft(modalDraft);
    setModalOpen(false);
    setModalDraft(createEmptyDraft());
  };

  const handleStudioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitDraft(studioDraft);
    setStudioDraft(createEmptyDraft());
    onSellRouteChange('tabbed', 'listings', null);
  };

  const openInventoryNew = () => {
    setModalDraft(createEmptyDraft());
    setModalOpen(true);
  };

  const openInventoryEdit = (item: Product) => {
    setModalDraft(productToDraft(item));
    setModalOpen(true);
  };

  const openStudioEdit = (item: Product) => {
    setStudioDraft(productToDraft(item));
    onSellRouteChange('tabbed', 'add', item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderListingsGrid = (onEdit: (item: Product) => void, emptyMessage: string) => {
    if (products.length === 0) {
      return (
        <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-6 text-center">
          <p className="font-body text-[14px] text-light-on-surface-variant">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3">
        {products.map((item) => (
          <article
            key={item.id}
            className="flex items-start gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3"
          >
            <ProductImage
              src={item.image}
              alt={item.altText?.trim() || item.title}
              className="h-16 w-16 shrink-0 rounded-lg bg-light-surface-container-low object-cover sm:h-20 sm:w-20"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-headline text-[16px] font-semibold leading-[22px] text-light-on-surface text-balance">
                  <a
                    href={buildProductPath(item)}
                    className="transition-colors duration-120 hover:text-light-primary hover:underline"
                  >
                    {item.title}
                  </a>
                </h3>
                <span className="shrink-0 font-mono text-[14px] font-semibold tabular-nums text-light-primary-container">
                  {formatInr(item.price)}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="font-mono text-[12px] font-medium text-light-secondary">
                  {item.size} · {item.condition}
                </p>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${
                    item.soldOut
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {item.soldOut ? 'Sold out' : 'Available'}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                {item.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {studioMode === 'tabbed' ? (
                  <a
                    href={buildSellPath('tabbed', 'add', item)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      onEdit(item);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 font-body text-[12px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container whitespace-nowrap"
                  >
                    <Pencil className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                    <span>Edit listing</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 font-body text-[12px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container whitespace-nowrap"
                  >
                    <Pencil className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onToggleSoldOut(item.id);
                    showToast(
                      item.soldOut ? 'Listing marked as available.' : 'Listing marked as sold out.'
                    );
                  }}
                  className="inline-flex cursor-pointer items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1 font-body text-[12px] font-semibold text-light-primary-container transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap"
                >
                  {item.soldOut ? 'Mark available' : 'Mark sold out'}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingRemove(item)}
                  className="inline-flex cursor-pointer items-center rounded-full border border-light-outline-variant bg-transparent px-3 py-1 font-body text-[12px] font-semibold text-light-error transition-colors duration-120 hover:bg-light-error-container hover:text-light-on-error-container whitespace-nowrap"
                >
                  Remove
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5 pb-12">
      {/* Studio Layout Switcher (switches cleanly between the two Stitch Seller screen designs) */}
      <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant/60 pb-3">
        <span className="font-body text-[12px] font-semibold text-light-on-surface-variant">
          Studio view
        </span>
        <div
          role="group"
          aria-label="Seller studio layout"
          className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low p-0.5"
        >
          <button
            type="button"
            aria-pressed={studioMode === 'inventory'}
            onClick={() => onSellRouteChange('inventory', 'add', null)}
            className={`cursor-pointer rounded-full px-3 py-1 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap ${
              studioMode === 'inventory'
                ? 'bg-light-surface-container-lowest text-light-primary-container shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Inventory first
          </button>
          <button
            type="button"
            aria-pressed={studioMode === 'tabbed'}
            onClick={() => onSellRouteChange('tabbed', 'add', null)}
            className={`cursor-pointer rounded-full px-3 py-1 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap ${
              studioMode === 'tabbed'
                ? 'bg-light-surface-container-lowest text-light-primary-container shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Tabbed studio
          </button>
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg bg-light-secondary-container px-3.5 py-2.5 text-light-on-secondary-container"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span className="font-body text-[13px] font-medium">{toast}</span>
        </div>
      )}

      {/* MODE 1: Sell — Inventory First */}
      {studioMode === 'inventory' && (
        <>
          <section className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-light-on-surface text-balance sm:text-[32px]">
                Your listings
              </h1>
              <p className="mt-1 font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                Manage your thrifting inventory — tap Edit on any piece to update details, or list
                more of the best thrifting finds and preloved clothes.
              </p>
            </div>
            <button
              type="button"
              onClick={openInventoryNew}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-light-primary px-4 py-2.5 font-body text-[12px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap sm:text-[13px]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              <span>List new item</span>
            </button>
          </section>

          <section aria-labelledby="active-listings-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="active-listings-heading"
                className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface"
              >
                Active on shopfront
              </h2>
              <span className="font-mono text-[12px] font-medium tabular-nums text-light-secondary">
                {products.length} {products.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            {renderListingsGrid(
              openInventoryEdit,
              'No active listings yet. Tap List new item above to publish your first piece.'
            )}
          </section>
        </>
      )}

      {/* MODE 2: Sell — Tabbed Studio */}
      {studioMode === 'tabbed' && (
        <>
          <section className="flex flex-col gap-3">
            <div>
              <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-light-on-surface text-balance sm:text-[32px]">
                Seller studio
              </h1>
              <p className="mt-1 font-body text-[14px] leading-[21px] text-light-on-surface-variant">
                {studioDraft.id
                  ? 'Edit this thrifting listing to keep fit notes accurate for our best thrifting finds and preloved clothes.'
                  : tab === 'listings'
                    ? 'Manage active thrifting listings and keep your best thrifting finds and preloved clothes up to date.'
                    : 'Add a thrifting piece with live preview to share the best thrifting finds and preloved clothes.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Seller workspace mode"
              className="grid max-w-md grid-cols-2 gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'add'}
                onClick={() => {
                  const currentEdit = editProductId
                    ? products.find((p) => p.id === editProductId) ?? null
                    : null;
                  onSellRouteChange('tabbed', 'add', currentEdit);
                }}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:text-[13px] ${
                  tab === 'add'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <PlusCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{studioDraft.id ? 'Edit item' : 'Add item'}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === 'listings'}
                onClick={() => onSellRouteChange('tabbed', 'listings', null)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:text-[13px] ${
                  tab === 'listings'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <Package className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span className="tabular-nums">Active ({products.length})</span>
              </button>
            </div>
          </section>

          {tab === 'add' ? (
            <section
              role="tabpanel"
              className="grid grid-cols-1 gap-4 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:gap-6"
            >
              {/* Live Shopfront Card Preview */}
              <div className="flex flex-col gap-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-3.5 sm:p-4 lg:sticky lg:top-20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-medium text-light-secondary">
                    Live shopfront preview
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Updates as you type
                  </span>
                </div>

                <article className="flex items-start gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3">
                  <ProductImage
                    src={studioDraft.image}
                    alt={
                      studioDraft.altText.trim() ||
                      studioDraft.title.trim() ||
                      'Preloved item listing preview'
                    }
                    className="h-20 w-20 shrink-0 rounded-lg bg-light-surface-container-low object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-headline text-[16px] font-semibold leading-[22px] text-light-on-surface text-balance">
                        {studioDraft.title.trim() || 'Vintage Corduroy Overshirt'}
                      </h2>
                      <span className="shrink-0 font-mono text-[14px] font-semibold tabular-nums text-light-primary-container">
                        {formatInr(Number(studioDraft.price.trim()) || 2699)}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[12px] font-medium text-light-secondary">
                      {studioDraft.size.trim() || 'M'} · {studioDraft.condition}
                    </p>
                    <p className="mt-1 line-clamp-2 font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                      {studioDraft.description.trim() ||
                        'Share fabric, measurements, fit notes, and any tiny flaws...'}
                    </p>
                  </div>
                </article>
              </div>

              {/* Fillable Form */}
              <div className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface">
                      {studioDraft.id ? 'Edit listing' : 'Item details'}
                    </h2>
                    <p className="mt-0.5 font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                      All fields are fillable and editable anytime.
                    </p>
                  </div>
                  {studioDraft.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudioDraft(createEmptyDraft());
                        onSellRouteChange('tabbed', 'add', null);
                      }}
                      className="cursor-pointer rounded-full border border-light-outline-variant px-3 py-1 font-body text-[12px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <ListingForm
                  draft={studioDraft}
                  onChange={setStudioDraft}
                  onSubmit={handleStudioSubmit}
                  submitLabel={studioDraft.id ? 'Save changes' : 'Publish listing'}
                  showSubmitIcon
                />
              </div>
            </section>
          ) : (
            <section role="tabpanel" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface">
                  Your active listings
                </h2>
                <span className="font-mono text-[12px] font-medium tabular-nums text-light-secondary">
                  {products.length} {products.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              {renderListingsGrid(
                openStudioEdit,
                'No active listings yet. Switch to Add item to publish your first piece.'
              )}
            </section>
          )}
        </>
      )}

      {/* Inventory-First Add / Edit Modal Dialog */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inventory-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-light-on-surface shadow-lg"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="inventory-modal-title"
                  className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface"
                >
                  {modalDraft.id ? 'Edit listing' : 'List a new item'}
                </h2>
                <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                  Fillable and editable anytime.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <ListingForm
              draft={modalDraft}
              onChange={setModalDraft}
              onSubmit={handleModalSubmit}
              submitLabel={modalDraft.id ? 'Save changes' : 'Publish'}
              onCancel={() => setModalOpen(false)}
              cancelLabel="Cancel"
            />
          </div>
        </div>
      )}

      {/* Remove Listing Confirmation Dialog */}
      <RemoveConfirmDialog
        open={Boolean(pendingRemove)}
        itemTitle={pendingRemove?.title}
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (pendingRemove) {
            onRemoveProduct(pendingRemove.id);
            if (studioDraft.id === pendingRemove.id) {
              setStudioDraft(createEmptyDraft());
            }
            showToast('Listing removed.');
          }
          setPendingRemove(null);
        }}
      />

      {/* AEO Question & Answer Section */}
      <section
        aria-label="Seller questions and answers"
        className="mt-2 grid grid-cols-1 gap-4 border-t border-light-outline-variant/70 pt-6 md:grid-cols-2"
      >
        <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5">
          <h2 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
            How do I list preloved clothes for thrifting?
          </h2>
          <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
            Add your item title, price, size, condition, photo, and fit notes, then publish it
            straight to the shopfront so shoppers can discover your best thrifting finds right away.
          </p>
        </article>
        <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5">
          <h2 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
            Can I edit my thrifting listings after publishing?
          </h2>
          <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
            Yes—open any live listing to update its price, sizing, alt text, or description anytime,
            and every change syncs immediately across the shopfront and bag.
          </p>
        </article>
      </section>
    </div>
  );
}
