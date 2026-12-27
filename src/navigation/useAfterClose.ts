import { useEffect, useRef } from 'react';

/**
 * Runs an action once a dialog has left the address. Closing goes one step back,
 * so what is written to the address before that would be lost.
 */
export function useAfterClose(isOpen: boolean): (action: () => void) => void {
  const waiting = useRef<() => void>(undefined);
  useEffect(() => {
    if (isOpen) return;
    waiting.current?.();
    waiting.current = undefined;
  }, [isOpen]);
  return action => {
    waiting.current = action;
  };
}
