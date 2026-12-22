import React, { useRef } from 'react';
import { PlusCircle, Upload } from 'lucide-react';
import { Category, Condition } from '../types';
import { CATEGORIES, CONDITIONS, PHOTO_OPTIONS } from '../data/products';

export interface ListingDraft {
  id: string;
  title: string;
  price: string;
  size: string;
  category: Category;
  condition: Condition;
  image: string;
  altText: string;
  description: string;
  soldOut: boolean;
}

interface ListingFormProps {
  draft: ListingDraft;
  onChange: (next: ListingDraft) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel: string;
  showSubmitIcon?: boolean;
  onCancel?: () => void;
  cancelLabel?: string;
}

export function ListingForm({
  draft,
  onChange,
  onSubmit,
  submitLabel,
  showSubmitIcon = false,
  onCancel,
  cancelLabel = 'Cancel',
}: ListingFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isKnownPhoto = PHOTO_OPTIONS.some((opt) => opt.value === draft.image);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...draft, image: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
      <label className="flex flex-col gap-1">
        <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
          Product title
        </span>
        <input
          type="text"
          required
          value={draft.title}
          onChange={(e) => onChange({ ...draft, title: e.target.value })}
          placeholder="e.g. Vintage Corduroy Overshirt"
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
            Price (₹)
          </span>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={draft.price}
            onChange={(e) => onChange({ ...draft, price: e.target.value })}
            placeholder="1199"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-[14px] font-semibold tabular-nums text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
            Size
          </span>
          <input
            type="text"
            required
            value={draft.size}
            onChange={(e) => onChange({ ...draft, size: e.target.value })}
            placeholder="M / 30x30"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
            Category
          </span>
          <select
            value={draft.category}
            onChange={(e) => onChange({ ...draft, category: e.target.value as Category })}
            className="w-full cursor-pointer rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
            Condition
          </span>
          <select
            value={draft.condition}
            onChange={(e) => onChange({ ...draft, condition: e.target.value as Condition })}
            className="w-full cursor-pointer rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`photo-select-${draft.id || 'new'}`}
            className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface"
          >
            Photo
          </label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1 font-body text-[12px] font-semibold text-light-primary-container hover:underline whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            Upload photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        <select
          id={`photo-select-${draft.id || 'new'}`}
          value={isKnownPhoto ? draft.image : '__custom__'}
          onChange={(e) => {
            if (e.target.value !== '__custom__') {
              onChange({ ...draft, image: e.target.value });
            }
          }}
          className="w-full cursor-pointer rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        >
          {!isKnownPhoto && <option value="__custom__">Uploaded custom photo</option>}
          {PHOTO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <label className="flex flex-col gap-1">
        <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
          Image alt text (optional)
        </span>
        <input
          type="text"
          value={draft.altText}
          onChange={(e) => onChange({ ...draft, altText: e.target.value })}
          placeholder="Brief description of what is shown in the photo..."
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
          Description
        </span>
        <textarea
          rows={3}
          required
          value={draft.description}
          onChange={(e) => onChange({ ...draft, description: e.target.value })}
          placeholder="Share fabric, measurements, fit notes, and any tiny flaws..."
          className="w-full resize-none rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] leading-[21px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        />
      </label>

      <div className="flex flex-col gap-1">
        <span className="font-body text-[12px] font-semibold leading-[16px] tracking-[0.2px] text-light-on-surface">
          Availability
        </span>
        <div
          role="group"
          aria-label="Product availability"
          className="grid grid-cols-2 gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low p-1"
        >
          <button
            type="button"
            aria-pressed={!draft.soldOut}
            onClick={() => onChange({ ...draft, soldOut: false })}
            className={`cursor-pointer rounded-full px-3 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap ${
              !draft.soldOut
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Available
          </button>
          <button
            type="button"
            aria-pressed={draft.soldOut}
            onClick={() => onChange({ ...draft, soldOut: true })}
            className={`cursor-pointer rounded-full px-3 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap ${
              draft.soldOut
                ? 'bg-light-error text-light-on-error'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Sold out
          </button>
        </div>
      </div>

      {onCancel ? (
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-[14px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-light-primary px-5 py-2 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap"
          >
            {showSubmitIcon && <PlusCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
            <span>{submitLabel}</span>
          </button>
        </div>
      ) : (
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-3 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap"
        >
          {showSubmitIcon && <PlusCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
          <span>{submitLabel}</span>
        </button>
      )}
    </form>
  );
}
