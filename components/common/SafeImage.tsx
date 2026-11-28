'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { Leaf } from 'lucide-react';

interface SafeImageProps extends Omit<ImageProps, 'src' | 'alt'> {
  src: string;
  alt: string;
  fallbackClassName?: string;
}

export default function SafeImage({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  priority,
  loading,
  fetchPriority,
  ...props
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFE9DC] to-[#E2DAC9] dark:from-[#1A2F28] dark:to-[#13221D] text-[#193D32] dark:text-[#91A995] ${fallbackClassName} ${className}`}
      >
        <Leaf className="w-8 h-8 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium text-center px-3 opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      priority={priority}
      loading={priority ? 'eager' : loading}
      fetchPriority={priority ? 'high' : fetchPriority}
      onError={() => setHasError(true)}
      {...props}
    />
  );
}
