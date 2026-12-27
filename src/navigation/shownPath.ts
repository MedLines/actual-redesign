import { useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';

let next: string | null = null;
const listeners = new Set<() => void>();
const setNext = (path: string | null) => {
  if (next === path) return;
  next = path;
  for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/**
 * Goes to a page one frame after saying so. A page with a long list takes a
 * moment to draw, and until then the sidebar already answers the press.
 */
export function goSoon(href: string, go: (href: string) => void): void {
  const path = href.split(/[?#]/)[0] ?? href;
  if (path === window.location.pathname) {
    go(href);
    return;
  }
  setNext(path);
  // After the frame is drawn, and not just before.
  requestAnimationFrame(() => setTimeout(() => go(href)));
}

/** The page that is open, or on its way. For what marks the place in a list of pages. */
export function useShownPath(): string {
  const { pathname, key } = useLocation();
  useEffect(() => setNext(null), [key]);
  return useSyncExternalStore(subscribe, () => next) ?? pathname;
}
