import { useId } from 'react';

/**
 * What shows while a page loads: the app icon with the shop's shutter rolling up and down, the same as the boot screen in
 * index.html. It fades in late, so a quick load never flashes it. With reduced motion the shop simply stands open.
 */
export default function BrandLoader() {
  const front = useId();
  return (
    <div role="status" aria-label="Loading" className="grid place-items-center motion-safe:animate-fade-in-late">
      <svg viewBox="0 0 40 40" className="size-24" aria-hidden="true">
        <clipPath id={front}>
          <rect x="9" y="22" width="22" height="10" rx="1.5" />
        </clipPath>
        <rect width="40" height="40" rx="10" className="fill-primary" />
        <g className="fill-on-primary">
          <path d="M10.5 8h19a1.5 1.5 0 0 1 1.4 1L34 16.5a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0L9.1 9a1.5 1.5 0 0 1 1.4-1z" />
          <path fillRule="evenodd" d="M9 22h22v8.5a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 9 30.5zM12.5 24.5v4h7v-4zM22.5 24.5V32h5v-7.5z" />
        </g>
        <g clipPath={`url(#${front})`}>
          <g transform="translate(0 -10.5)" className="motion-safe:animate-shutter">
            <rect x="9" y="22" width="22" height="10" className="fill-on-primary" />
            <path d="M11 24h18M11 26h18M11 28h18M11 30h18" strokeWidth="0.7" className="stroke-primary" />
          </g>
        </g>
      </svg>
    </div>
  );
}
