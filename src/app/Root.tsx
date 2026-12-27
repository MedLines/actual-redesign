import { Outlet, ScrollRestoration, useNavigate } from 'react-router';

import { Formats } from './Formats';
import { LanguageOnPage } from './LanguageOnPage';
import { ThemeOnPage } from './ThemeOnPage';

import { LinkProvider, Toaster } from '@/design-system';

/** What every page has around it, with or without an open budget. */
export function Root() {
  const navigate = useNavigate();
  return (
    <LinkProvider navigate={href => void navigate(href)}>
      <Formats>
        <ThemeOnPage />
        <LanguageOnPage />
        <Outlet />
        <Toaster />
      </Formats>
      <ScrollRestoration />
    </LinkProvider>
  );
}
