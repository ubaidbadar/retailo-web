/**
 * What shows while a page loads: the app icon with the awning lifting and settling, the same as the boot screen in
 * index.html. It fades in late, so a quick load
 * never flashes it, and stays still with reduced motion.
 */
export default function BrandLoader() {
  return (
    <div role="status" aria-label="Loading" className="grid place-items-center motion-safe:animate-fade-in-late">
      <svg viewBox="0 0 40 40" className="size-24" aria-hidden="true">
        <rect width="40" height="40" rx="10" className="fill-primary" />
        <g className="fill-on-primary">
          <g className="origin-bottom-right [transform-box:fill-box] motion-safe:animate-lid">
            <path d="M10.5 8h19a1.5 1.5 0 0 1 1.4 1L34 16.5a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0a3.5 3.5 0 0 1-7 0L9.1 9a1.5 1.5 0 0 1 1.4-1z" />
          </g>
          <path fillRule="evenodd" d="M9 22h22v8.5a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 9 30.5zM12.5 24.5v4h7v-4zM22.5 24.5V32h5v-7.5z" />
        </g>
      </svg>
    </div>
  );
}
