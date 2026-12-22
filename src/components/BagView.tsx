import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Mail,
  Pencil,
  Send,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { OrderConfirmation, Product } from '../types';
import {
  GmailAuthError,
  RECIPIENT_EMAIL,
  googleSignIn,
  initAuth,
  logout,
  sendOrderEmailViaGmail,
} from '../lib/gmail';
import { buildProductPath } from '../lib/routes';
import { formatInr } from '../lib/currency';
import { ProductImage } from './ProductImage';
import { GoogleSignInButton } from './GoogleSignInButton';
import { SendEmailConfirmDialog } from './SendEmailConfirmDialog';

interface BagViewProps {
  products: Product[];
  bag: string[];
  step: 1 | 2;
  onStepChange: (step: 1 | 2) => void;
  onRemoveItem: (id: string) => void;
  onClearBag: () => void;
  onBrowseShop: () => void;
  onSelectProduct: (id: string) => void;
}

export function BagView({
  products,
  bag,
  step,
  onStepChange,
  onRemoveItem,
  onClearBag,
  onBrowseShop,
  onSelectProduct,
}: BagViewProps) {
  const [isEditingBag, setIsEditingBag] = useState(false);

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerHandoff, setBuyerHandoff] = useState('Local neighborhood pickup');
  const [buyerNote, setBuyerNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const [gmailUserEmail, setGmailUserEmail] = useState<string | null>(null);
  const [hasGmailToken, setHasGmailToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingRef, setPendingRef] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser) => {
        setGmailUserEmail(signedInUser.email);
        setHasGmailToken(true);
      },
      () => {
        setGmailUserEmail(null);
        setHasGmailToken(false);
      }
    );
    return unsubscribe;
  }, []);

  const bagItems = useMemo(
    () =>
      bag
        .map((id) => products.find((p) => p.id === id))
        .filter((item): item is Product => Boolean(item)),
    [bag, products]
  );

  const total = useMemo(
    () => bagItems.reduce((sum, item) => sum + Number(item.price), 0),
    [bagItems]
  );

  const emailSubject = useMemo(
    () =>
      `Preloved Club Order Request (${bagItems.length} ${
        bagItems.length === 1 ? 'item' : 'items'
      } · ${formatInr(total)})`,
    [bagItems.length, total]
  );

  const summaryText = useMemo(() => {
    const buyer = buyerName.trim() || '[Your Name]';
    const email = buyerEmail.trim() || '[your@email.com]';
    const note = buyerNote.trim();
    const lines = bagItems.length
      ? bagItems.map(
          (item, idx) => `${idx + 1}. ${item.title} (${item.size}) — ${formatInr(item.price)}`
        )
      : ['(No items in bag)'];

    return [
      `To: Preloved Club (${RECIPIENT_EMAIL})`,
      `From: ${buyer} (${email})`,
      `Handoff: ${buyerHandoff}`,
      '',
      'Selected Items:',
      ...lines,
      `Total: ${formatInr(total)}`,
      note ? `\nNote: ${note}` : '',
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }, [bagItems, buyerEmail, buyerHandoff, buyerName, buyerNote, total]);

  const mailtoHref = useMemo(
    () =>
      `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
        emailSubject
      )}&body=${encodeURIComponent(summaryText)}`,
    [emailSubject, summaryText]
  );

  const handleCopySummary = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText).catch(() => {});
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
      if (!buyerName.trim() && user.displayName) {
        setBuyerName(user.displayName);
      }
      if (!buyerEmail.trim() && user.email) {
        setBuyerEmail(user.email);
      }
    } catch {
      setAuthNotice(
        'Google sign-in was cancelled or blocked. Please allow pop-ups and try again.'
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

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setAuthNotice(null);

    if (bagItems.length === 0) {
      setSendError('Add at least one item to your bag before sending an order request.');
      return;
    }

    if (!hasGmailToken) {
      setAuthNotice('Sign in with Google above to send this order request via Gmail.');
      return;
    }

    const ref = 'SC-' + Math.floor(1000 + Math.random() * 9000);
    setPendingRef(ref);
    setConfirmOpen(true);
  };

  const handleConfirmSendEmail = async () => {
    setIsSending(true);
    setSendError(null);
    const bodyWithRef = `Order Ref: ${pendingRef}\n\n${summaryText}`;

    try {
      await sendOrderEmailViaGmail({
        subject: `${emailSubject} [${pendingRef}]`,
        bodyText: bodyWithRef,
        replyTo: buyerEmail.trim(),
      });
      setConfirmOpen(false);
      setConfirmation({
        ref: pendingRef,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        handoff: buyerHandoff,
        itemCount: bagItems.length,
        total,
      });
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
            : 'Unable to send email through Gmail right now. You can use the email app link below instead.'
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 pb-12">
      {/* Page Title + Top Edit & Delete */}
      <section className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-light-on-surface sm:text-[32px]">
              Your bag
            </h1>
            <p className="max-w-xl font-body text-[13px] leading-[19px] text-light-on-surface-variant">
              {step === 1
                ? 'Review your thrifting bag before sending — your best thrifting finds and preloved clothes are held once confirmed.'
                : 'Complete your thrifting request to reserve these best thrifting finds and preloved clothes directly with the seller.'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onStepChange(1);
                setIsEditingBag((prev) => !prev);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap ${
                isEditingBag
                  ? 'bg-light-primary text-light-on-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              <Pencil
                className={`h-3.5 w-3.5 ${
                  isEditingBag ? 'text-light-on-primary' : 'text-light-primary-container'
                }`}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>{isEditingBag ? 'Done' : 'Edit'}</span>
            </button>

            <button
              type="button"
              disabled={bagItems.length === 0}
              onClick={() => {
                onClearBag();
                setIsEditingBag(false);
                setConfirmation(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-body text-[12px] font-semibold text-light-error transition-colors duration-120 hover:bg-light-error-container hover:text-light-on-error-container disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Step Switcher */}
        <div
          role="tablist"
          aria-label="Checkout steps"
          className="grid grid-cols-2 gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={step === 1}
            onClick={() => onStepChange(1)}
            className={`cursor-pointer rounded-full px-3 py-2 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:text-[13px] ${
              step === 1
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-transparent text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            1. Review bag
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={step === 2}
            onClick={() => onStepChange(2)}
            className={`cursor-pointer rounded-full px-3 py-2 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:text-[13px] ${
              step === 2
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-transparent text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            2. Send to seller
          </button>
        </div>
      </section>

      {/* STEP 1: Review Bag */}
      {step === 1 && (
        <section className="flex flex-col gap-3">
          {bagItems.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-8 text-center">
              <ShoppingBag
                className="h-7 w-7 text-light-on-surface-variant"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <p className="font-body text-[14px] text-light-on-surface-variant">
                Your bag is empty right now.
              </p>
              <a
                href="/shop"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onBrowseShop();
                }}
                className="cursor-pointer rounded-full bg-light-primary px-5 py-2 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap"
              >
                Browse thrifting finds
              </a>
            </div>
          ) : (
            <>
              {isEditingBag && (
                <p className="font-body text-[12px] font-medium text-light-primary-container">
                  Editing bag — tap the trash button on any piece to remove it.
                </p>
              )}

              <div className="flex flex-col gap-2.5">
                {bagItems.map((item) => (
                  <article
                    key={item.id}
                    className={`flex items-center gap-3 rounded-xl border bg-light-surface-container-lowest p-3 transition-colors duration-120 ${
                      isEditingBag ? 'border-light-primary' : 'border-light-outline-variant hover:border-light-primary/70'
                    }`}
                  >
                    <a
                      href={buildProductPath(item)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        onSelectProduct(item.id);
                      }}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.altText?.trim() || item.title}
                        className="h-16 w-16 shrink-0 rounded-lg bg-light-surface-container-low object-cover sm:h-20 sm:w-20"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-headline text-[16px] font-semibold leading-[22px] text-light-on-surface text-balance hover:text-light-primary hover:underline">
                          {item.title}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span className="font-mono text-[14px] font-semibold tabular-nums text-light-primary-container">
                            {formatInr(item.price)}
                          </span>
                          <span className="font-mono text-[12px] font-medium text-light-on-surface-variant">
                            Size {item.size}
                          </span>
                        </div>
                      </div>
                    </a>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-120 ${
                        isEditingBag
                          ? 'bg-light-error-container text-light-on-error-container hover:bg-light-error hover:text-light-on-error'
                          : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container'
                      }`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-3.5">
                <span className="font-body text-[14px] font-semibold text-light-on-surface">
                  Estimated total
                </span>
                <span className="font-mono text-[20px] font-semibold tabular-nums text-light-primary-container">
                  {formatInr(total)}
                </span>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => onStepChange(2)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-3 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap"
          >
            <span>Continue to order details</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </section>
      )}

      {/* STEP 2: Send to Seller */}
      {step === 2 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-xl border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5">
            <span className="font-body text-[13px] font-medium tabular-nums text-light-on-surface">
              {bagItems.length} {bagItems.length === 1 ? 'item' : 'items'} selected ·{' '}
              {formatInr(total)}
            </span>
            <button
              type="button"
              onClick={() => onStepChange(1)}
              className="cursor-pointer font-body text-[12px] font-semibold text-light-primary-container hover:underline whitespace-nowrap"
            >
              Edit bag
            </button>
          </div>

          <form
            onSubmit={handleSubmitOrder}
            className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5"
          >
            <div>
              <h2 className="font-headline text-[20px] font-semibold leading-[26px] tracking-[-0.1px] text-light-on-surface">
                Order request form
              </h2>
              <p className="mt-0.5 font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                Sent in plain text directly to{' '}
                <span className="font-mono text-light-secondary">{RECIPIENT_EMAIL}</span> to hold
                your finds.
              </p>
            </div>

            {/* Gmail Connection Panel */}
            <div className="flex flex-col gap-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3.5">
              {hasGmailToken ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-body text-[12px] font-semibold text-light-secondary">
                      Gmail connected
                    </p>
                    <p className="truncate font-mono text-[12px] text-light-on-surface">
                      Sending from {gmailUserEmail || 'Google account'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleSignOut}
                    className="cursor-pointer rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1 font-body text-[12px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container whitespace-nowrap"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant">
                    Sign in with Google to send this order request directly from your Gmail to{' '}
                    <span className="font-mono text-[12px] text-light-secondary">
                      {RECIPIENT_EMAIL}
                    </span>
                    .
                  </p>
                  <GoogleSignInButton
                    onClick={handleGoogleSignIn}
                    disabled={isSigningIn}
                    label={isSigningIn ? 'Connecting…' : 'Sign in with Google'}
                  />
                </div>
              )}

              {authNotice && (
                <p
                  role="alert"
                  className="flex items-start gap-1.5 font-body text-[12px] font-medium text-light-error"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{authNotice}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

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
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-body text-[12px] font-semibold text-light-on-surface">
                Handoff preference
              </span>
              <select
                value={buyerHandoff}
                onChange={(e) => setBuyerHandoff(e.target.value)}
                className="w-full cursor-pointer rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Local neighborhood pickup">Local neighborhood pickup</option>
                <option value="Tracked shipping">Tracked shipping</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-[12px] font-semibold text-light-on-surface">
                Note to seller (optional)
              </span>
              <textarea
                rows={2}
                value={buyerNote}
                onChange={(e) => setBuyerNote(e.target.value)}
                placeholder="Questions about fit, or best pickup times..."
                className="w-full resize-none rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="flex flex-col gap-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] font-medium text-light-secondary">
                  Email cart summary preview
                </span>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="cursor-pointer font-body text-[12px] font-semibold text-light-primary-container hover:underline whitespace-nowrap"
                >
                  {copied ? 'Copied!' : 'Copy text'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-[19px] text-light-on-surface">
                {summaryText}
              </pre>
            </div>

            {sendError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-light-error-container px-3.5 py-2.5 text-light-on-error-container"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-body text-[13px] leading-[19px]">{sendError}</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-0.5 sm:flex-row">
              <button
                type="submit"
                disabled={isSending || bagItems.length === 0}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-3 font-body text-[14px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap"
              >
                <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Send order request</span>
              </button>

              <a
                href={mailtoHref}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-body text-[14px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container-low whitespace-nowrap"
              >
                <Mail className="h-4 w-4 text-light-secondary" strokeWidth={2} aria-hidden="true" />
                <span>Email order to seller</span>
              </a>
            </div>
          </form>

          {confirmation && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl bg-light-secondary-container p-4 text-light-on-secondary-container"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-headline text-[16px] font-semibold leading-[22px]">
                  Order request sent to {RECIPIENT_EMAIL}
                </p>
                <p className="font-body text-[13px] leading-[19px]">
                  Request <span className="font-mono font-semibold">{confirmation.ref}</span> was
                  emailed in plain text via Gmail for {confirmation.buyerName} (
                  {confirmation.itemCount} {confirmation.itemCount === 1 ? 'item' : 'items'} ·{' '}
                  {formatInr(confirmation.total)}, {confirmation.handoff}). Seller can reply to{' '}
                  {confirmation.buyerEmail}.
                </p>
              </div>
            </div>
          )}

          <SendEmailConfirmDialog
            open={confirmOpen}
            recipient={RECIPIENT_EMAIL}
            senderEmail={gmailUserEmail}
            subject={`${emailSubject} [${pendingRef}]`}
            bodyText={`Order Ref: ${pendingRef}\n\n${summaryText}`}
            sending={isSending}
            onCancel={() => {
              if (!isSending) setConfirmOpen(false);
            }}
            onConfirm={handleConfirmSendEmail}
          />
        </section>
      )}

      {/* AEO Question & Answer Section */}
      <section
        aria-label="Bag questions and answers"
        className="mt-2 grid grid-cols-1 gap-4 border-t border-light-outline-variant/70 pt-6 md:grid-cols-2"
      >
        {step === 1 ? (
          <>
            <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
              <h2 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
                How do I hold the items in my thrifting bag?
              </h2>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                Once you check your sizes and prices here, continue to step two and email your
                plain-text order request directly to the seller to reserve these best thrifting
                finds.
              </p>
            </article>
            <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
              <h2 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
                When do I pay for these preloved clothes?
              </h2>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                Nothing is charged on this page. After reviewing your thrifting request, the seller
                replies with confirmation and handoff details for pickup or tracked shipping.
              </p>
            </article>
          </>
        ) : (
          <>
            <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
              <h2 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
                How is my thrifting order request sent?
              </h2>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                Your selected best thrifting finds and preloved clothes are formatted as clean
                plain text and sent directly to the seller via Gmail or your preferred email app.
              </p>
            </article>
            <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4">
              <h2 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
                What happens after I email the seller?
              </h2>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                You receive a confirmation reference right away, and the seller replies to your
                email address to finalize timing for local pickup or tracked shipping.
              </p>
            </article>
          </>
        )}
      </section>
    </div>
  );
}
