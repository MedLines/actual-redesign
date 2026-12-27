import { type RefObject, useEffect, useRef, useState } from 'react';

/** How many rows of this height fit in an element that takes the room there is. */
export function useRoomForRows(
  rowHeight: number,
  fallback: number,
): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(fallback);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry?.contentRect.height ?? 0;
      if (height > 0) setCount(Math.max(1, Math.floor(height / rowHeight)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [rowHeight]);
  return [ref, count];
}
