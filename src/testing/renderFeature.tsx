import type { ReactNode } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { MemoryRouter } from 'react-router';

import { render } from '@testing-library/react';
import { createInstance } from 'i18next';

import { type BudgetSource, BudgetSourceProvider } from '@/data';
import { Toaster } from '@/design-system';

const translations = createInstance();
void translations.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: { en: {} },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

/** The same data in a budget that cannot be changed. */
export function asReadOnly(source: BudgetSource): BudgetSource {
  return { ...source, isReadOnly: () => true, hasBanks: () => false };
}

/** Shows a page on this data, with what the app puts around it. */
export function renderFeature(
  page: ReactNode,
  address: string,
  source: BudgetSource,
) {
  render(
    <I18nextProvider i18n={translations}>
      <BudgetSourceProvider source={source}>
        <MemoryRouter initialEntries={[address]}>
          {page}
          <Toaster />
        </MemoryRouter>
      </BudgetSourceProvider>
    </I18nextProvider>,
  );
}
