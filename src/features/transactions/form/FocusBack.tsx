import { type RefObject, useEffect } from 'react';

/** Inside a dialog that opened from a list of choices: gives the keyboard back to the field once the dialog has gone. */
export function FocusBack({ to }: { to: RefObject<Element | null> }) {
  useEffect(
    () => () => {
      const field = to.current;
      requestAnimationFrame(() => {
        const isLost = document.activeElement === document.body;
        if (isLost && field instanceof HTMLElement) {
          field.focus({ preventScroll: true });
        }
      });
    },
    [to],
  );
  return null;
}
