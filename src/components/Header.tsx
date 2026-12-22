import React from 'react';
import { Shirt, ShoppingBag } from 'lucide-react';
import { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  bagCount: number;
  onNavigate: (view: AppView) => void;
}

export function Header({ activeView, bagCount, onNavigate }: HeaderProps) {
  const handleLinkClick = (view: AppView) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
          href="/shop"
          onClick={handleLinkClick('shop')}
          className="flex shrink-0 cursor-pointer items-center gap-2.5 text-light-on-surface transition-opacity duration-150 hover:opacity-85 whitespace-nowrap"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
            <Shirt className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="font-headline text-[16px] font-semibold tracking-tight text-light-on-surface whitespace-nowrap">
            Preloved Club
          </span>
        </a>

        <nav aria-label="Primary navigation" className="flex shrink-0 items-center gap-1 sm:gap-2">
          <a
            href="/shop"
            onClick={handleLinkClick('shop')}
            aria-current={activeView === 'shop' ? 'page' : undefined}
            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:px-4 sm:text-[13px] ${
              activeView === 'shop'
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Shop
          </a>

          <a
            href="/blog"
            onClick={handleLinkClick('blog')}
            aria-current={activeView === 'blog' ? 'page' : undefined}
            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:px-4 sm:text-[13px] ${
              activeView === 'blog'
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Blog
          </a>

          <a
            href="/sell"
            onClick={handleLinkClick('sell')}
            aria-current={activeView === 'sell' ? 'page' : undefined}
            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:px-4 sm:text-[13px] ${
              activeView === 'sell'
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Sell
          </a>

          <a
            href="/bag"
            onClick={handleLinkClick('bag')}
            aria-current={activeView === 'bag' ? 'page' : undefined}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 font-body text-[12px] font-semibold transition-colors duration-120 whitespace-nowrap sm:gap-1.5 sm:px-4 sm:text-[13px] ${
              activeView === 'bag'
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <ShoppingBag
              className={`h-3.5 w-3.5 ${
                activeView === 'bag' ? 'text-light-on-primary' : 'text-light-primary-container'
              }`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>Bag</span>
            <span className="tabular-nums">({bagCount})</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
