import { type ReactNode, useEffect, useRef } from 'react';

/** Brings what it holds into view, once. */
export function ScrollHere({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView?.({ block: 'center' });
  }, []);
  return <div ref={ref}>{children}</div>;
}
