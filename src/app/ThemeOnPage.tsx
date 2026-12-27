import { useLayoutEffect } from 'react';

import { useDevicePreferences } from '@/data';

declare global {
  interface Window {
    /** From index.html, which needs it before the app has loaded. */
    showTheme?: (theme: string) => void;
  }
}

/** Puts the chosen theme on the page, where the colours are read from. */
export function ThemeOnPage() {
  const { data: preferences } = useDevicePreferences();
  const theme = preferences?.theme;

  useLayoutEffect(() => {
    if (theme) window.showTheme?.(theme);
  }, [theme]);

  return null;
}
