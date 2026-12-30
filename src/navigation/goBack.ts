import type { NavigateFunction } from 'react-router';

/** The place in the history of the browser that is being left. */
let leaving: number | undefined;
if (typeof window !== 'undefined')
  window.addEventListener('popstate', () => {
    leaving = undefined;
  });

/**
 * Goes one step back. The browser takes a moment for it, and a second press
 * within that moment would go two steps, maybe out of the app.
 */
export function goBack(navigate: NavigateFunction): void {
  const place: number | undefined = window.history.state?.idx;
  if (place !== undefined && place === leaving) return;
  leaving = place;
  void navigate(-1);
}
