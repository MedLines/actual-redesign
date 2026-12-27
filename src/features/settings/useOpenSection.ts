import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Scrolls to the section that the address names. */
export function useOpenSection(isReady: boolean) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!isReady || !hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, isReady]);
}
