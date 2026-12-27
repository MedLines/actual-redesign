import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { PayeesPage } from './PayeesPage';

import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { asReadOnly, renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });

describe('PayeesPage', () => {
  afterEach(cleanup);

  it('only shows the payees of a budget that cannot be changed', async () => {
    renderFeature(<PayeesPage />, '/payees', asReadOnly(homeBudget()));
    expect(await screen.findByRole('button', { name: 'Lidl' })).toBeDefined();
    expect(screen.queryAllByRole('checkbox')).toEqual([]);
    expect(screen.queryByRole('textbox', { name: 'Name' })).toBeNull();
    for (const action of ['Merge', 'Add a rule', 'Delete']) {
      expect(screen.queryByRole('button', { name: action })).toBeNull();
    }
  });

  it('merges two payees into the one that is kept, and takes it back', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(<PayeesPage />, '/payees', source);
    const names = async () =>
      (await source.getPayees()).map(({ name }) => name);
    const before = await names();

    await user.click(
      await screen.findByRole('checkbox', { name: 'Select Lidl' }),
    );
    await user.click(screen.getByRole('checkbox', { name: 'Select Kiosk 9' }));
    // The notice about two names for one shop has a button to merge as well.
    await screen.findByText('2 selected');
    const buttons = screen.getAllByRole('button', { name: 'Merge' });
    await user.click(buttons.at(-1) ?? document.body);
    const dialog = await screen.findByRole('dialog');
    await user.click(
      [...dialog.querySelectorAll('button')].find(
        ({ type }) => type === 'submit',
      ) ?? document.body,
    );
    await waitFor(async () =>
      expect((await names()).length).toBe(before.length - 1),
    );

    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    await waitFor(async () => expect(await names()).toEqual(before));
  });

  it('shows only the payees that fit the search', async () => {
    const user = userEvent.setup();
    renderFeature(<PayeesPage />, '/payees', homeBudget());
    await screen.findByRole('checkbox', { name: 'Select Lidl' });
    await user.type(screen.getByRole('searchbox'), 'kiosk');
    await waitFor(() =>
      expect(
        screen.queryByRole('checkbox', { name: 'Select Lidl' }),
      ).toBeNull(),
    );
    expect(
      screen.getByRole('checkbox', { name: 'Select Kiosk 9' }),
    ).toBeTruthy();
  });

  it('keeps payees that only a rule or a part of a split has', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const unused = await source.createPayee({ name: 'Nobody' });
    const inRule = await source.createPayee({ name: 'Only in a rule' });
    const inSplit = await source.createPayee({ name: 'Only in a split' });
    await source.createRule({
      stage: null,
      conditionsOp: 'and',
      conditions: [{ field: 'payee', op: 'is', value: inRule }],
      actions: [{ op: 'set', field: 'notes', value: 'Seen' }],
    });
    await source.addTransactions('checking', [
      {
        date: '2026-12-20',
        amount: -300,
        subtransactions: [{ amount: -100, payee: inSplit }, { amount: -200 }],
      },
    ]);
    renderFeature(<PayeesPage />, '/payees', source);

    await user.click(
      await screen.findByRole('button', { name: 'Payee options' }),
    );
    await user.click(
      await screen.findByRole('menuitem', { name: /^Delete unused/ }),
    );
    const idsOf = async () => (await source.getPayees()).map(({ id }) => id);
    await waitFor(async () => expect(await idsOf()).not.toContain(unused));
    expect(await idsOf()).toEqual(expect.arrayContaining([inRule, inSplit]));
    const row = (await screen.findByText('Only in a split')).closest(
      '[role="row"]',
    );
    expect(row?.textContent).toBe('Only in a split11');
  });
});
