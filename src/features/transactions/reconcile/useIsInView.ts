import { useCallback, useState } from 'react';

/** Whether an element is on screen. Give `ref` to it. */
export function useIsInView() {
  const [isInView, setIsInView] = useState(true);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      setIsInView(entry?.isIntersecting ?? true),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, isInView };
}
