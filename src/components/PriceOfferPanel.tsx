import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  Send,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { PriceOffer, Product } from '../types';
import { safeReadStorage, safeWriteStorage } from '../data/products';
import {
  GmailAuthError,
  RECIPIENT_EMAIL,
  googleSignIn,
  initAuth,
  logout,
  sendOrderEmailViaGmail,
} from '../lib/gmail';
import { GoogleSignInButton } from './GoogleSignInButton';
import { SendEmailConfirmDialog } from './SendEmailConfirmDialog';
import { formatInr } from '../lib/currency';

const STORAGE_OFFERS = 'preloved_club_offers_v1';

interface PriceOfferPanelProps {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDialogOpenChange?: (open: boolean) => void;
}

function loadOffers(): PriceOffer[] {
  const stored = safeReadStorage<PriceOffer[] | null>(STORAGE_OFFERS, null);
  return Array.isArray(stored) ? stored : [];
}

function formatOfferDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function PriceOfferPanel({
  product,
  open,
  onOpenChange,
  onDialogOpenChange,
}: PriceOfferPanelProps) {
  const [allOffers, setAllOffers] = useState<PriceOffer[]>(loadOffers);

  const defaultSuggested = Math.max(1, Math.round(product.price * 0.85));
  const [offerAmount, setOfferAmount] = useState<string>(String(defaultSuggested));
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const [gmailUserEmail, setGmailUserEmail] = useState<string | null>(null);
  const [hasGmailToken, setHasGmailToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingRef, setPendingRef] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  // Persist offer thread across sessions
  useEffect(() => {
    safeWriteStorage(STORAGE_OFFERS, allOffers);
  }, [allOffers]);

  // Reset form draft when switching products
  useEffect(() => {
    const suggested = Math.max(1, Math.round(product.price * 0.85));
    setOfferAmount(String(suggested));
    setNote('');
    setSendError(null);
    setAuthNotice(null);
    setSentNotice(null);
    setConfirmOpen(false);
  }, [product.id, product.price]);

  useEffect(() => {
    onDialogOpenChange?.(confirmOpen);
  }, [confirmOpen, onDialogOpenChange]);

  useEffect(() => {
    if (!open) return;
    const unsubscribe = initAuth(
      (signedInUser) => {
        setGmailUserEmail(signedInUser.email);
        setHasGmailToken(true);
        setBuyerName((prev) => prev || signedInUser.displayName || '');
        setBuyerEmail((prev) => prev || signedInUser.email || '');
      },
      () => {
        setGmailUserEmail(null);
        setHasGmailToken(false);
      }
    );
    return unsubscribe;
  }, [open]);

  const productOffers = useMemo(
    () => allOffers.filter((item) => item.productId === product.id),
    [allOffers, product.id]
  );

  const latestOffer = productOffers[0] || null;

  const quickOffers = useMemo(() => {
    const candidates = [0.9, 0.85, 0.8].map((ratio) => ({
      pct: Math.round((1 - ratio) * 100),
      price: Math.max(1, Math.round(product.price * ratio)),
    }));
    // Deduplicate amounts on very low-priced items
    const seen = new Set<number>();
    return candidates.filter((entry) => {
      if (entry.price >= product.price || seen.has(entry.price)) return false;
      seen.add(entry.price);
      return true;
    });
  }, [product.price]);

  const numericOffer = Number(offerAmount);
  const isValidAmount =
    offerAmount.trim() !== '' &&
    Number.isFinite(numericOffer) &&
    numericOffer >= 1 &&
    numericOffer < product.price;
  const roundedOffer = isValidAmount ? Math.round(numericOffer) : 0;
  const discountPct =
    isValidAmount && product.price > 0
      ? Math.round(((product.price - roundedOffer) / product.price) * 100)
      : 0;
  const isLowOffer = isValidAmount && roundedOffer < product.price * 0.5;

  const emailSubject = useMemo(
    () =>
      `Preloved Club Price Offer: ${product.title} (${formatInr(
        isValidAmount ? roundedOffer : defaultSuggested
      )})`,
    [defaultSuggested, isValidAmount, product.title, roundedOffer]
  );

  const offerBodyText = useMemo(() => {
    const buyer = buyerName.trim() || '[Your Name]';
    const email = buyerEmail.trim() || '[your@email.com]';
    const amountLabel = isValidAmount
      ? `${formatInr(roundedOffer)} (${discountPct}% off)`
      : '[Offer Price]';
    const trimmedNote = note.trim();

    return [
      `To: Preloved Club (${RECIPIENT_EMAIL})`,
      `From: ${buyer} (${email})`,
      '',
      `Price Offer for: ${product.title} (Size ${product.size})`,
      `Listed Price: ${formatInr(product.price)}`,
      `Offered Price: ${amountLabel}`,
      trimmedNote ? `Message: ${trimmedNote}` : '',
      '',
      'Please reply to accept, decline, or counter this offer.',
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }, [buyerEmail, buyerName, discountPct, isValidAmount, note, product.price, product.size, product.title, roundedOffer]);

  const mailtoHref = useMemo(
    () =>
      `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
        emailSubject
      )}&body=${encodeURIComponent(offerBodyText)}`,
    [emailSubject, offerBodyText]
  );

  const saveOfferRecord = (ref: string, status: PriceOffer['status']) => {
    const record: PriceOffer = {
      id: `offer-${Date.now()}`,
      ref,
      productId: product.id,
      productTitle: product.title,
      listedPrice: product.price,
      offeredPrice: roundedOffer,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      note: note.trim(),
      status,
      createdAt: new Date().toISOString(),
    };
    setAllOffers((prev) => [record, ...prev]);
  };

  const handleCopyText = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(offerBodyText).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setSendError(null);
    try {
      const { user } = await googleSignIn();
      setGmailUserEmail(user.email);
      setHasGmailToken(true);
      if (!buyerName.trim() && user.displayName) setBuyerName(user.displayName);
      if (!buyerEmail.trim() && user.email) setBuyerEmail(user.email);
    } catch {
      setAuthNotice(
        'Google sign-in was cancelled or blocked. Allow pop-ups and try again, or use Email offer below.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setGmailUserEmail(null);
    setHasGmailToken(false);
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setAuthNotice(null);
    setSentNotice(null);

    if (!isValidAmount) {
      setSendError(
        `Enter an offer between ₹1 and ${formatInr(product.price - 1)} to negotiate.`
      );
      return;
    }

    if (!hasGmailToken) {
      setAuthNotice(
        'Sign in with Google to send this offer directly via Gmail, or click Email offer to seller.'
      );
      return;
    }

    const ref = 'OFF-' + Math.floor(1000 + Math.random() * 9000);
    setPendingRef(ref);
    setConfirmOpen(true);
  };

  const handleConfirmSend = async () => {
    setIsSending(true);
    setSendError(null);
    const bodyWithRef = `Offer Ref: ${pendingRef}\n\n${offerBodyText}`;

    try {
      await sendOrderEmailViaGmail({
        subject: `${emailSubject} [${pendingRef}]`,
        bodyText: bodyWithRef,
        replyTo: buyerEmail.trim(),
      });
      saveOfferRecord(pendingRef, 'sent');
      setConfirmOpen(false);
      setSentNotice(
        `Offer ${pendingRef} for ${formatInr(roundedOffer)} was emailed to ${RECIPIENT_EMAIL}.`
      );
      setNote('');
    } catch (error) {
      setConfirmOpen(false);
      if (error instanceof GmailAuthError) {
        setHasGmailToken(false);
        setGmailUserEmail(null);
        setAuthNotice(error.message);
      } else {
        setSendError(
          error instanceof Error
            ? error.message
            : 'Unable to send offer via Gmail right now. Use Email offer to seller instead.'
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleRemoveOffer = (offerId: string) => {
    setAllOffers((prev) => prev.filter((item) => item.id !== offerId));
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low px-5 py-2.5 font-body text-[14px] font-semibold text-light-on-surface transition-colors duration-120 hover:border-light-primary hover:bg-light-surface-container whitespace-nowrap"
      >
        <Tag className="h-4 w-4 text-light-primary-container" strokeWidth={2} aria-hidden="true" />
        <span>
          {latestOffer
            ? `Negotiate price (last offer ${formatInr(latestOffer.offeredPrice)})`
            : 'Make an offer / Negotiate'}
        </span>
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-headline text-[16px] font-semibold leading-[22px] text-light-on-surface">
            Make an offer
          </h3>
          <p className="font-body text-[12px] leading-[17px] text-light-on-surface-variant">
            Listed at{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatInr(product.price)}
            </span>
            . Send a plain-text offer to{' '}
            <span className="font-mono text-light-secondary">{RECIPIENT_EMAIL}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close offer form"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Quick Offer Presets */}
      {quickOffers.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {quickOffers.map((preset) => {
            const selected = isValidAmount && roundedOffer === preset.price;
            return (
              <button
                key={preset.pct}
                type="button"
                onClick={() => {
                  setOfferAmount(String(preset.price));
                  setSendError(null);
                }}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[12px] font-medium tabular-nums transition-colors duration-120 whitespace-nowrap ${
                  selected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                }`}
              >
                {formatInr(preset.price)} (-{preset.pct}%)
              </button>
            );
          })}
        </div>
      )}

      {/* Gmail Sign-In Row */}
      <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-2.5">
        {hasGmailToken ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate font-mono text-[11px] text-light-secondary">
              Gmail ready: {gmailUserEmail || 'Google account'}
            </p>
            <button
              type="button"
              onClick={handleGoogleSignOut}
              className="cursor-pointer font-body text-[11px] font-semibold text-light-primary-container hover:underline whitespace-nowrap"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-body text-[12px] leading-[17px] text-light-on-surface-variant">
              Connect Gmail to send directly:
            </span>
            <GoogleSignInButton
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              label={isSigningIn ? 'Connecting…' : 'Sign in with Google'}
            />
          </div>
        )}
      </div>

      <form onSubmit={handleSubmitOffer} className="flex flex-col gap-2.5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="font-body text-[12px] font-semibold text-light-on-surface">
              Your offer (₹)
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, product.price - 1)}
              step={1}
              required
              inputMode="numeric"
              value={offerAmount}
              onChange={(e) => {
                setOfferAmount(e.target.value);
                setSendError(null);
              }}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-[14px] tabular-nums text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-[12px] font-semibold text-light-on-surface">
              Your name
            </span>
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="e.g. Maya Chen"
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>

        {isValidAmount ? (
          <p
            className={`font-body text-[12px] leading-[17px] ${
              isLowOffer ? 'text-light-error' : 'text-light-secondary'
            }`}
          >
            Offering <span className="font-mono font-semibold">{formatInr(roundedOffer)}</span> (
            {discountPct}% below {formatInr(product.price)}).
            {isLowOffer ? ' Low offer — seller may counter or decline.' : ''}
          </p>
        ) : (
          offerAmount.trim() !== '' && (
            <p className="font-body text-[12px] text-light-error">
              Enter a whole rupee offer below {formatInr(product.price)}.
            </p>
          )
        )}

        <label className="flex flex-col gap-1">
          <span className="font-body text-[12px] font-semibold text-light-on-surface">
            Your email
          </span>
          <input
            type="email"
            required
            inputMode="email"
            value={buyerEmail}
            onChange={(e) => setBuyerEmail(e.target.value)}
            placeholder="maya@example.com"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-body text-[12px] font-semibold text-light-on-surface">
            Negotiation note (optional)
          </span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Can you do this price for weekend pickup?"
            className="w-full resize-none rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-[13px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        {authNotice && (
          <p
            role="alert"
            className="flex items-start gap-1.5 font-body text-[12px] font-medium text-light-error"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{authNotice}</span>
          </p>
        )}

        {sendError && (
          <p
            role="alert"
            className="flex items-start gap-1.5 rounded-lg bg-light-error-container px-3 py-2 font-body text-[12px] text-light-on-error-container"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{sendError}</span>
          </p>
        )}

        {sentNotice && (
          <p
            role="status"
            className="flex items-start gap-1.5 rounded-lg bg-light-secondary-container px-3 py-2 font-body text-[12px] font-medium text-light-on-secondary-container"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{sentNotice}</span>
          </p>
        )}

        <div className="flex flex-col gap-2 pt-0.5 sm:flex-row">
          <button
            type="submit"
            disabled={isSending || !isValidAmount}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-light-primary px-4 py-2.5 font-body text-[13px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Send offer via Gmail</span>
          </button>

          <a
            href={mailtoHref}
            onClick={() => {
              if (isValidAmount) {
                const ref = 'OFF-' + Math.floor(1000 + Math.random() * 9000);
                saveOfferRecord(ref, 'email-draft');
              }
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[13px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container whitespace-nowrap"
          >
            <Mail className="h-3.5 w-3.5 text-light-secondary" strokeWidth={2} aria-hidden="true" />
            <span>Email offer to seller</span>
          </a>
        </div>

        <button
          type="button"
          onClick={handleCopyText}
          className="self-start cursor-pointer font-body text-[12px] font-semibold text-light-primary-container hover:underline"
        >
          {copied ? 'Copied offer text!' : 'Copy offer message'}
        </button>
      </form>

      {/* Offer History Thread for this Product */}
      {productOffers.length > 0 && (
        <div className="mt-1 flex flex-col gap-2 border-t border-light-outline-variant/70 pt-3">
          <p className="font-mono text-[11px] font-medium text-light-secondary">
            Your offers on this item ({productOffers.length})
          </p>
          <div className="flex flex-col gap-2">
            {productOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col gap-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-semibold tabular-nums text-light-primary-container">
                      {formatInr(offer.offeredPrice)}
                    </span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      {offer.ref} · {formatOfferDate(offer.createdAt)}
                    </span>
                    <span className="rounded-full bg-light-secondary-container px-2 py-0.5 font-mono text-[11px] text-light-on-secondary-container">
                      {offer.status === 'sent' ? 'Sent via Gmail' : 'Opened in email'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveOffer(offer.id)}
                    aria-label={`Remove offer ${offer.ref}`}
                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-120 hover:bg-light-error-container hover:text-light-on-error-container"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                {offer.note && (
                  <p className="font-body text-[12px] leading-[17px] text-light-on-surface-variant">
                    “{offer.note}”
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const bump = Math.min(product.price - 1, offer.offeredPrice + 100);
                    setOfferAmount(String(Math.max(1, bump)));
                    setNote(
                      offer.note
                        ? `Revised from ${formatInr(offer.offeredPrice)}: ${offer.note}`
                        : `Revising my ${formatInr(offer.offeredPrice)} offer.`
                    );
                  }}
                  className="self-start cursor-pointer font-body text-[11px] font-semibold text-light-primary-container hover:underline"
                >
                  Revise offer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <SendEmailConfirmDialog
        open={confirmOpen}
        title="Send this price offer email?"
        recipient={RECIPIENT_EMAIL}
        senderEmail={gmailUserEmail}
        subject={`${emailSubject} [${pendingRef}]`}
        bodyText={`Offer Ref: ${pendingRef}\n\n${offerBodyText}`}
        sending={isSending}
        onCancel={() => {
          if (!isSending) setConfirmOpen(false);
        }}
        onConfirm={handleConfirmSend}
      />
    </div>
  );
}
