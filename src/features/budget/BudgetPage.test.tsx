import { I18nextProvider, initReactI18next } from 'react-i18next';
import { MemoryRouter } from 'react-router';

import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createInstance } from 'i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { BudgetPage } from './BudgetPage';

import { BudgetSourceProvider } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { Toaster } from '@/design-system';
import { asReadOnly } from '@/testing/renderFeature';

const translations = createInstance();
void translations.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: { en: {} },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

/** The budget page on sample data of its own, with what the app puts around it. */
function renderBudget(address = '/budget', isReadOnly = false) {
  const sample = createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });
  const source = isReadOnly ? asReadOnly(sample) : sample;
  render(
    <I18nextProvider i18n={translations}>
      <BudgetSourceProvider source={source}>
        <MemoryRouter initialEntries={[address]}>
          <BudgetPage />
          <Toaster />
        </MemoryRouter>
      </BudgetSourceProvider>
    </I18nextProvider>,
  );
}

const budgetedFor = (name: string) =>
  screen.findByRole('textbox', { name: `Budgeted for ${name} in December` });

describe('BudgetPage', () => {
  afterEach(cleanup);

  it('only shows a budget that cannot be changed', async () => {
    renderBudget('/budget', true);
    const table = await screen.findByRole('table');
    const name = await within(table).findByText('Groceries');
    const row = name.closest<HTMLElement>('[role="row"]') ?? document.body;
    expect(within(row).getByText('520')).toBeDefined();
    expect(within(table).queryAllByRole('textbox')).toEqual([]);
    for (const action of [/^Add/, /^Cover/, /^Assign/, /^Take back/]) {
      expect(screen.queryByRole('button', { name: action })).toBeNull();
    }
  });

  it('changes a budget in place, works out sums, and takes it back', async () => {
    const user = userEvent.setup();
    renderBudget();
    const field = await budgetedFor('Groceries');
    await user.click(field);
    await user.keyboard('500+45{Enter}');
    await waitFor(() => expect(field).toHaveProperty('value', '545'));
    expect(document.activeElement).toBe(await budgetedFor('Eating out'));

    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(field).toHaveProperty('value', '520'));
  });

  it('covers an overspent category from another one', async () => {
    const user = userEvent.setup();
    renderBudget();
    await user.click(
      await screen.findByRole('button', { name: /^Eating out, balance/ }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Coffee/ }));
    expect(
      await screen.findByText('7.80 moved from Coffee to Eating out'),
    ).toBeTruthy();
  });

  it('refuses a group name that is taken', async () => {
    const user = userEvent.setup();
    renderBudget('/budget?dialog=add-category-group');
    await user.type(
      await screen.findByRole('textbox', { name: 'Name' }),
      'food{Enter}',
    );
    expect(
      await screen.findByText('That name is already used here.'),
    ).toBeTruthy();
  });

  it('asks where the money goes before it deletes a used group', async () => {
    const user = userEvent.setup();
    renderBudget();
    await user.click(await screen.findByRole('button', { name: 'Food group' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete Food?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('dialog', { name: 'Delete Food?' })).toBe(dialog);
    expect(
      screen.getByRole('button', { name: 'Food group', hidden: true }),
    ).toBeTruthy();
  });

  it('opens the category of the address', async () => {
    renderBudget('/budget?month=2026-11&category=groceries');
    expect(
      await screen.findByRole('dialog', { name: 'Groceries' }),
    ).toBeTruthy();
    expect(screen.getByText('All of November')).toBeTruthy();
  });
});
