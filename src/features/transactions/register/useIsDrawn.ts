import { startTransition, useEffect, useState } from 'react';

/** `false` for the first picture only, so that a long list can come in two steps. */
export function useIsDrawn(): boolean {
  const [isDrawn, setIsDrawn] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      startTransition(() => setIsDrawn(true)),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  return isDrawn;
}
