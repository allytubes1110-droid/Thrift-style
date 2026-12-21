import { useEffect } from 'react';

interface RemoveConfirmDialogProps {
  open: boolean;
  itemTitle?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RemoveConfirmDialog({
  open,
  itemTitle,
  onCancel,
  onConfirm,
}: RemoveConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="remove-dialog-title"
        aria-describedby="remove-dialog-body"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-light-on-surface shadow-lg"
      >
        <h2
          id="remove-dialog-title"
          className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface"
        >
          Remove listing?
        </h2>
        <p
          id="remove-dialog-body"
          className="mt-2 mb-5 font-body text-[14px] leading-[21px] text-light-on-surface-variant"
        >
          {itemTitle
            ? `"${itemTitle}" will be removed from the shopfront and any active bags.`
            : 'This item will be removed from the shopfront and any active bags.'}
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-[14px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap"
          >
            Keep item
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="cursor-pointer rounded-full bg-light-error px-4 py-2 font-body text-[14px] font-semibold text-light-on-error transition-opacity duration-120 hover:opacity-90 whitespace-nowrap"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
