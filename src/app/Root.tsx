import { Outlet, ScrollRestoration } from 'react-router';

import { Formats } from './Formats';
import { LanguageOnPage } from './LanguageOnPage';
import { ThemeOnPage } from './ThemeOnPage';
import { useGo } from './useGo';

import { LinkProvider, Toaster, useIsPhone } from '@/design-system';
import { paths } from '@/navigation';

/** Each of these is one place on a phone. Someone who comes back to it finds it as it was. */
const tabs = [paths.budget(), paths.accounts(), paths.reports(), paths.more()];

/** What every page has around it, with or without an open budget. */
export function Root() {
  const go = useGo();
  const isPhone = useIsPhone();
  return (
    <LinkProvider navigate={go}>
      <Formats>
        <ThemeOnPage />
        <LanguageOnPage />
        <Outlet />
        <Toaster />
      </Formats>
      <ScrollRestoration
        getKey={({ pathname, key }) =>
          isPhone && tabs.includes(pathname) ? pathname : key
        }
      />
    </LinkProvider>
  );
}
