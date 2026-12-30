import { useEffect, useRef } from 'react';

import { leaveField } from './leaveField';

type Watcher = { onclose: (() => void) | null; destroy: () => void };
type WatcherMaker = new () => Watcher;

/** Lets the back button of an Android phone close what is open, instead of leaving the page. Other phones have no such button. */
export function useBackCloses(isOpen: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const { CloseWatcher } = window as { CloseWatcher?: WatcherMaker };
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (!isOpen || !isTouch || !CloseWatcher) return;
    const watcher = new CloseWatcher();
    watcher.onclose = () => {
      leaveField();
      closeRef.current();
    };
    return () => watcher.destroy();
  }, [isOpen]);
}
