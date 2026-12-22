import { useEffect } from 'react';
import { Loader2, Send, X } from 'lucide-react';

interface SendEmailConfirmDialogProps {
  open: boolean;
  recipient: string;
  senderEmail: string | null;
  subject: string;
  bodyText: string;
  sending: boolean;
  title?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SendEmailConfirmDialog({
  open,
  recipient,
  senderEmail,
  subject,
  bodyText,
  sending,
  title = 'Send this order email?',
  onCancel,
  onConfirm,
}: SendEmailConfirmDialogProps) {
  useEffect(() => {
    if (!open || sending) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, sending, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-light-on-surface/55 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!sending) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-email-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-light-on-surface shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="send-email-confirm-title"
              className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface"
            >
              {title}
            </h2>
            <p className="mt-0.5 font-body text-[13px] leading-[19px] text-light-on-surface-variant">
              This will send a plain-text email from your Gmail account.
            </p>
          </div>
          <button
            type="button"
            disabled={sending}
            aria-label="Close confirmation"
            onClick={onCancel}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-4 flex flex-col gap-1.5 rounded-lg border border-light-outline-variant/80 bg-light-surface-container-low p-3 text-[12px]">
          <div className="flex items-baseline gap-2">
            <dt className="w-16 shrink-0 font-body font-semibold text-light-secondary">From</dt>
            <dd className="min-w-0 truncate font-mono text-light-on-surface">
              {senderEmail || 'Connected Google account'}
            </dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="w-16 shrink-0 font-body font-semibold text-light-secondary">To</dt>
            <dd className="min-w-0 truncate font-mono text-light-on-surface">{recipient}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="w-16 shrink-0 font-body font-semibold text-light-secondary">Subject</dt>
            <dd className="min-w-0 font-mono text-light-on-surface">{subject}</dd>
          </div>
        </dl>

        <div className="mt-3 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3">
          <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap break-words font-mono text-[12px] leading-[19px] text-light-on-surface">
            {bodyText}
          </pre>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={sending}
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-[14px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-2 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap"
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Sending…</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Confirm &amp; send</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
