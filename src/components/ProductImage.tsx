import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function ProductImage({ src, alt, className = '', eager = false }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-light-surface-container-low via-light-surface to-light-surface-container text-light-primary-container ${className}`}
      >
        <Shirt className="h-6 w-6 opacity-70" strokeWidth={1.6} aria-hidden="true" />
        <span className="max-w-[85%] truncate px-2 text-center font-body text-[11px] font-medium text-light-on-surface-variant">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
