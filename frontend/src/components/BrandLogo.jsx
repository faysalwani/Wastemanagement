import React from 'react';

/**
 * Clear Waste (CW) Monogram Brand Mark
 * Clean geometric CW monogram badge supporting both light and dark surfaces.
 */
export function BrandMark({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} flex-shrink-0`}
      role="img"
      aria-label="Clear Waste monogram logo"
    >
      <rect
        width="64"
        height="64"
        rx="14"
        className="fill-[#146C3B] dark:fill-[#1B7F46]"
      />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="13"
        className="stroke-[#0E522C] dark:stroke-[#22C55E]/50"
        strokeWidth="2"
      />
      <text
        x="32"
        y="40.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Instrument Sans', system-ui, -apple-system, sans-serif"
        fontWeight="700"
        fontSize="24"
        letterSpacing="-0.04em"
      >
        CW
      </text>
    </svg>
  );
}

export default function BrandLogo({
  showTagline = true,
  size = 'md',
  className = '',
}) {
  const markSize =
    size === 'lg' ? 'w-12 h-12' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const titleSize =
    size === 'lg'
      ? 'text-2xl'
      : size === 'sm'
      ? 'text-base'
      : 'text-lg sm:text-xl';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className={markSize} />
      <div className="flex flex-col justify-center text-left">
        <span
          className={`font-bold tracking-tight text-[var(--cw-ink)] leading-tight ${titleSize}`}
        >
          Clear Waste
        </span>
        {showTagline && (
          <span className="text-xs text-[var(--cw-ink-muted)] font-normal leading-tight mt-0.5 whitespace-nowrap">
            Smarter waste. Cleaner communities.
          </span>
        )}
      </div>
    </div>
  );
}
