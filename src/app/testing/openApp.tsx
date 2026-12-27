import { I18nextProvider } from 'react-i18next';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { configure, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { routes } from '../routes';
import { translations } from '../translations';

import { BudgetSourceProvider } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';

/** jsdom has no media queries. None fits, so it is a wide, light window. */
const noMedia = () => ({
  matches: false,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
});

type SampleOptions = Parameters<typeof createSampleBudgetSource>[0];

// The code of a page is fetched when it first opens.
configure({ asyncUtilTimeout: 8_000 });
vi.setConfig({ testTimeout: 30_000 });

/** The whole app at an address, on sample data of its own. */
export function openApp(address: string, options: SampleOptions = {}) {
  vi.stubGlobal('matchMedia', noMedia);
  const source = createSampleBudgetSource({
    storage: createMemoryStorage(),
    ...options,
  });
  const router = createMemoryRouter(routes, { initialEntries: [address] });
  render(
    <I18nextProvider i18n={translations}>
      <BudgetSourceProvider source={source}>
        <RouterProvider router={router} />
      </BudgetSourceProvider>
    </I18nextProvider>,
  );
  return { user: userEvent.setup(), source, router };
}
