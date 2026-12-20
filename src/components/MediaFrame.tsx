import {useEffect, useState} from 'react';

interface MediaFrameProps {
  src: string;
  alt: string;
  frameLabel?: string;
  note?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  variant?: 'dark' | 'ivory';
  showPlaceholderContent?: boolean;
}

/**
 * Displays a real photograph when available in /public/assets/photos/ (or via
 * the local preview customizer). When an asset file has not been supplied yet,
 * renders a refined editorial keepsake frame so the layout stays cohesive and
 * free of broken image indicators.
 */
export function MediaFrame({
  src,
  alt,
  frameLabel,
  note,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  variant = 'dark',
  showPlaceholderContent = true,
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    const isIvory = variant === 'ivory';
    const fileName = src ? src.split('/').pop() : '';

    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden ${
          isIvory
            ? 'bg-gradient-to-br from-[#f8edf2] via-[#f2e8f6] to-[#efe3d4] text-[#3a2847]'
            : 'bg-gradient-to-br from-[#34224a] via-[#261838] to-[#3c2444] text-[#fff8f0]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        {/* Soft ambient light orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-1/4 -right-1/4 h-2/3 w-2/3 rounded-full blur-3xl"
          style={{
            background: isIvory
              ? 'radial-gradient(circle, rgba(248,200,220,0.55) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(248,200,220,0.28) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1/4 -left-1/4 h-2/3 w-2/3 rounded-full blur-3xl"
          style={{
            background: isIvory
              ? 'radial-gradient(circle, rgba(200,182,255,0.45) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(233,196,106,0.22) 0%, transparent 70%)',
          }}
        />

        {/* Delicate botanical hairline frame */}
        {showPlaceholderContent && (
          <>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-4 rounded-[inherit] border ${
                isIvory ? 'border-[#3a2847]/12' : 'border-[#fff8f0]/14'
              }`}
            />

            <div className="relative z-10 flex max-w-[82%] flex-col items-center px-4 text-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className={`mb-4 h-9 w-9 ${isIvory ? 'text-[#8c647e]/65' : 'text-[#e9c46a]/80'}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
              >
                <path d="M24 6C24 16 16 24 6 24C16 24 24 32 24 42C24 32 32 24 42 24C32 24 24 16 24 6Z" />
                <circle cx="24" cy="24" r="3.5" />
              </svg>

              {frameLabel && (
                <span
                  className={`font-editorial text-lg tracking-wide ${
                    isIvory ? 'text-[#3a2847]/85' : 'text-[#fff8f0]/90'
                  }`}
                >
                  {frameLabel}
                </span>
              )}

              {note && (
                <span
                  className={`mt-1 text-xs tracking-wide ${
                    isIvory ? 'text-[#3a2847]/55' : 'text-[#fff8f0]/55'
                  }`}
                >
                  {note}
                </span>
              )}

              {fileName && (
                <span
                  className={`mt-3 text-[11px] tracking-wide ${
                    isIvory ? 'text-[#3a2847]/42' : 'text-[#f8c8dc]/50'
                  }`}
                >
                  {fileName}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover ${imgClassName}`}
    />
  );
}
