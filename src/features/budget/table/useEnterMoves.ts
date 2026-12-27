import { type KeyboardEvent, useCallback } from 'react';

const FIELD = 'data-budgeted-in';

/** Marks the field of a month, so that Enter finds the next one. */
export function budgetedIn(month: string) {
  return { [FIELD]: month };
}

/** Enter goes to the field below in the same month, and Shift and Enter to the one above. */
export function useEnterMoves(): (event: KeyboardEvent<HTMLElement>) => void {
  return useCallback(event => {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) {
      return;
    }
    const month = event.target.closest(`[${FIELD}]`)?.getAttribute(FIELD);
    if (month === null || month === undefined) return;
    const inputs = [
      ...event.currentTarget.querySelectorAll<HTMLInputElement>(
        `[${FIELD}="${month}"] input`,
      ),
    ];
    const next =
      inputs[inputs.indexOf(event.target) + (event.shiftKey ? -1 : 1)];
    // The field first saves what was typed.
    requestAnimationFrame(() => next?.focus());
  }, []);
}
