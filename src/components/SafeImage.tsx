import { useState } from 'react';
import { safeExternalHref } from '../utils/format.ts';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackBg?: string;
  fallbackAccent?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackBg = '#F4ECE0',
  fallbackAccent = '#B8924B',
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = safeExternalHref(src);

  if (!validSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-6 text-center ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 35%, ${fallbackAccent}22, ${fallbackBg})`,
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="opacity-70"
        >
          <path
            d="M18 4L22 14L32 18L22 22L18 32L14 22L4 18L14 14L18 4Z"
            stroke={fallbackAccent}
            strokeWidth="1.2"
          />
          <circle cx="18" cy="18" r="3" fill={fallbackAccent} />
        </svg>
        {fallbackTitle && (
          <span
            className="font-editorial mt-3 text-lg font-medium"
            style={{ color: fallbackAccent }}
          >
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
    />
  );
}
