'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Newspaper } from 'lucide-react';
import { isOptimizableImage } from '@/lib/imageHosts';

interface ArticleImageProps {
  src?: string;
  alt: string;
  sizes: string;
  /** Shown on the placeholder when the story has no image or it fails to load. */
  sourceName?: string;
  compact?: boolean;
  /** Load right away; for the main story's image, which is the page's largest. */
  eager?: boolean;
  className?: string;
}

/**
 * Fills its parent, which must be positioned and sized. Stories without a usable
 * image get a warm placeholder with the outlet's name instead of a grey box.
 */
export default function ArticleImage({ src, alt, sizes, sourceName, compact = false, eager = false, className = '' }: ArticleImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#efe6d8] via-[#e6dac7] to-[#d6c5ab] text-[#8b7355]"
      >
        <Newspaper className={compact ? 'w-7 h-7' : 'w-12 h-12 sm:w-14 sm:h-14'} strokeWidth={1.4} aria-hidden />
        {sourceName && (
          <span className={`font-display font-bold text-[#6b5a45] text-center px-3 ${compact ? 'text-[11px]' : 'text-base sm:text-lg'}`}>
            {sourceName}
          </span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      // Hosts outside the allow-list are loaded directly, not through /_next/image.
      unoptimized={!isOptimizableImage(src)}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
