import { useEffect, useRef, useState } from 'react';

/** The space kept above and below, in pixels. */
const GAP = 20;

/**
 * Where a column beside a long page sticks, so it never needs a scroll of its own: a short one stays at the top; one
 * taller than the window scrolls along with the page until its end is in view, and stays there.
 */
export default function useStickyTop<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [top, setTop] = useState(GAP);

  useEffect(() => {
    const column = ref.current;
    if (!column || typeof ResizeObserver === 'undefined') return;
    const measure = () => setTop(Math.min(GAP, window.innerHeight - column.offsetHeight - GAP));
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return { ref, top };
}
