import type { SVGProps } from 'react';

/**
 * The app's symbol: a shop front with its awning. Takes the text color (fill-current). Drawn on the app icon's 40×40 grid
 * and shown through its own 28×28 box, so nested at x/y 6, size 28, it lines up. The same shapes are in index.html,
 * public/favicon.svg and ui/brand_loader.tsx; change them together.
 */
export default function StoreSymbol(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="6 6 28 28" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M10.5 8h19a1.5 1.5 0 0 1 1.4 1L34 16.5a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0L9.1 9a1.5 1.5 0 0 1 1.4-1z" />
      <path fillRule="evenodd" d="M9 22h22v8.5a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 9 30.5zM12.5 24.5v4h7v-4zM22.5 24.5V32h5v-7.5z" />
    </svg>
  );
}
