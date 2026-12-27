import { type RefObject, useRef } from 'react';

/** What was pressed to open a dialog, so that the dialog can stand beside it. */
export function useOpener(): RefObject<Element | null> {
  return useRef(
    document.activeElement === document.body ? null : document.activeElement,
  );
}
