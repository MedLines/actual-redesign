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
function renderBudget(address = '/budget') {
  const source = createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });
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
  return source;
}

const budgetedFor = (name: string) =>
  screen.findByRole('textbox', { name: `Budgeted for ${name} in December` });

describe('BudgetPage', () => {
  afterEach(cleanup);

  it('changes a budget in place, works out sums, and takes it back', async () => {
    const user = userEvent.setup();
    renderBudget();
    const field = await budgetedFor('Groceries');
    await user.click(field);
    await user.keyboard('500+45{Enter}');
    await waitFor(() => expect(field).toHaveProperty('value', '545'));
    expect(document.activeElement).toBe(await budgetedFor('Eating out'));

    await user.click(await screen.findByText('Undo'));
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
    expect(screen.getByText('November', { selector: 'h2' })).toBeTruthy();
  });

  it('shows only what is overspent, and keeps it in sight once it is put right', async () => {
    const user = userEvent.setup();
    renderBudget();
    await budgetedFor('Groceries');
    await user.click(screen.getByRole('button', { name: 'Choose what shows' }));
    await user.click(
      await screen.findByRole('menuitem', { name: /^Overspent/ }),
    );
    const field = await budgetedFor('Eating out');
    await waitFor(() =>
      expect(
        screen.queryByRole('textbox', { name: /Budgeted for Groceries/ }),
      ).toBeNull(),
    );
    await user.click(field);
    await user.keyboard('300{Enter}');
    // The only row, so Enter has no next one to go to.
    await waitFor(() => expect(field).toHaveProperty('value', '300.00'));
    expect(field.isConnected).toBe(true);
  });

  it('says how much of the income a group gets', async () => {
    const user = userEvent.setup();
    renderBudget();
    const [share] = await screen.findAllByText(/^\d+% of income$/);
    if (share) await user.click(share);
    const box = await screen.findByRole('dialog', {
      name: 'Food and your income',
    });
    expect(within(box).getByText('805.00, 23%')).toBeTruthy();
  });

  it('shows a category that is added to a view, and none that is hidden from it', async () => {
    const source = renderBudget('/budget?view=overspent');
    await budgetedFor('Eating out');
    const [group] = await source.getCategoryGroups();
    const added = { name: 'Zebra', group_id: group?.id ?? '' };
    await source.createCategory(added);
    await budgetedFor('Zebra');
    await source.updateCategory('eating-out', { hidden: true });
    await waitFor(() =>
      expect(
        screen.queryByRole('textbox', { name: /Budgeted for Eating out/ }),
      ).toBeNull(),
    );
  });
});
