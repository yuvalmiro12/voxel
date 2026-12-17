'use client';
import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { ImageOff } from 'lucide-react';

interface SafeImageProps extends Omit<ImageProps, 'onError'> {
  /** Optional fallback URL. If omitted, renders a styled placeholder. */
  fallbackSrc?: string;
  /** Label shown inside the placeholder when no image and no fallback. */
  placeholderLabel?: string;
}

/**
 * Drop-in <Image> wrapper that swaps to a placeholder when the URL fails.
 * Use everywhere we depend on third-party (Unsplash, CDN) image hosts
 * where 404s can occur silently.
 */
export function SafeImage({
  src,
  alt,
  fallbackSrc,
  placeholderLabel,
  ...rest
}: SafeImageProps) {
  const [errored, setErrored] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  if (errored) {
    return (
      <div
        aria-label={alt}
        role="img"
        className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center"
        style={{
          backgroundColor: 'var(--bg-tertiary)',
          color: 'var(--text-tertiary)',
        }}
      >
        <ImageOff className="w-5 h-5" aria-hidden />
        {placeholderLabel && (
          <span className="text-[10px] font-medium px-2">{placeholderLabel}</span>
        )}
      </div>
    );
  }

  return (
    <Image
      {...rest}
      src={currentSrc}
      alt={alt}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setErrored(true);
        }
      }}
    />
  );
}
