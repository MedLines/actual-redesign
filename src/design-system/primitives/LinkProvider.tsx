import type { ReactNode } from 'react';
import { RouterProvider } from 'react-aria-components';

type LinkProviderProps = {
  /** Goes to an address inside the app without loading the page again. */
  navigate: (href: string) => void;
  children: ReactNode;
};

/** Sends the `href` of every part through the router of the app. The app sets it once. */
export function LinkProvider({ navigate, children }: LinkProviderProps) {
  return <RouterProvider navigate={navigate}>{children}</RouterProvider>;
}
